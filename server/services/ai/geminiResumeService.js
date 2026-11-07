const {
  extractDocumentContent,
  detectFileFormat,
  normalizeDocumentText,
} = require('../resume/resumeExtractor');
const {
  semanticNormalizeAndDeduplicate,
  findCanonicalQualification,
  isAcademicDegree,
  isIssuingOrganization,
  parseAcademicGrade,
} = require('./semanticClassifier');

/**
 * Clean and parse JSON response from Gemini, safely stripping code fences
 */
function cleanJsonResponse(raw) {
  if (!raw) return null;
  let text = raw.trim();
  // Strip opening markdown code fence
  text = text.replace(/^```(?:json)?\s*/i, '');
  // Strip closing markdown code fence
  text = text.replace(/\s*```$/i, '');
  return JSON.parse(text.trim());
}

/**
 * Verified authoritative documentation catalog
 * Guarantees working, genuine URLs for dynamic learning recommendations
 */
const VERIFIED_DOCS = {
  javascript: { title: 'MDN Web Docs — JavaScript Guide', provider: 'Mozilla Developer Network', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript' },
  html: { title: 'MDN Web Docs — HTML Living Standard', provider: 'Mozilla Developer Network', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML' },
  css: { title: 'MDN Web Docs — CSS Reference', provider: 'Mozilla Developer Network', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS' },
  react: { title: 'MDN Web Docs — React & Web Development', provider: 'Mozilla Developer Network', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development' },
  webapis: { title: 'MDN Web Docs — Web APIs Reference', provider: 'Mozilla Developer Network', url: 'https://developer.mozilla.org/en-US/docs/Web/API' },
  api: { title: 'MDN Web Docs — Web APIs Reference', provider: 'Mozilla Developer Network', url: 'https://developer.mozilla.org/en-US/docs/Web/API' },
  restapi: { title: 'MDN Web Docs — RESTful API Architecture Guide', provider: 'Mozilla Developer Network', url: 'https://developer.mozilla.org/en-US/docs/Glossary/REST' },
  nodejs: { title: 'Node.js Official API Reference & Documentation', provider: 'OpenJS Foundation', url: 'https://nodejs.org/docs/latest/api/' },
  express: { title: 'Express.js Routing, Middleware & API Guide', provider: 'Express.js', url: 'https://expressjs.com/' },
  expressjs: { title: 'Express.js Routing, Middleware & API Guide', provider: 'Express.js', url: 'https://expressjs.com/' },
  mongodb: { title: 'MongoDB Manual & Aggregation Framework', provider: 'MongoDB Inc.', url: 'https://www.mongodb.com/docs/' },
  python: { title: 'Python Official Documentation & Tutorial', provider: 'Python Software Foundation', url: 'https://docs.python.org/3/' },
  docker: { title: 'Docker Official Documentation & Guides', provider: 'Docker Inc.', url: 'https://docs.docker.com/' },
  kubernetes: { title: 'Kubernetes Official Documentation & Tasks', provider: 'CNCF', url: 'https://kubernetes.io/docs/' },
  typescript: { title: 'TypeScript Official Handbook & Deep Dive', provider: 'Microsoft', url: 'https://www.typescriptlang.org/docs/' },
  nextjs: { title: 'Next.js App Router Documentation', provider: 'Vercel', url: 'https://nextjs.org/docs' },
  flask: { title: 'Flask Official Documentation & Tutorial', provider: 'Pallets Projects', url: 'https://flask.palletsprojects.com/' },
  django: { title: 'Django Official Documentation', provider: 'Django Software Foundation', url: 'https://docs.djangoproject.com/' },
  aws: { title: 'AWS Cloud Architecture & SDK Reference', provider: 'Amazon Web Services', url: 'https://docs.aws.amazon.com/' },
  gcp: { title: 'Google Cloud Platform Documentation', provider: 'Google Cloud', url: 'https://cloud.google.com/docs' },
  azure: { title: 'Microsoft Azure Cloud Documentation', provider: 'Microsoft', url: 'https://learn.microsoft.com/en-us/azure/' },
  sql: { title: 'PostgreSQL Official Documentation', provider: 'PostgreSQL Global Development Group', url: 'https://www.postgresql.org/docs/' },
  postgresql: { title: 'PostgreSQL Official Manual', provider: 'PostgreSQL Global Development Group', url: 'https://www.postgresql.org/docs/' },
  mysql: { title: 'MySQL 8.0 Reference Manual', provider: 'Oracle', url: 'https://dev.mysql.com/doc/' },
  redis: { title: 'Redis Official Documentation & Data Types', provider: 'Redis Ltd.', url: 'https://redis.io/docs/' },
  graphql: { title: 'GraphQL Official Learning Guide & Schema Spec', provider: 'GraphQL Foundation', url: 'https://graphql.org/learn/' },
  linux: { title: 'Linux Journey & System Administration', provider: 'Linux Journey', url: 'https://linuxjourney.com/' },
  git: { title: 'Pro Git Official Reference Book', provider: 'Git-SCM', url: 'https://git-scm.com/doc' },
  tailwindcss: { title: 'Tailwind CSS Documentation & Utility Reference', provider: 'Tailwind Labs', url: 'https://tailwindcss.com/docs' },
  terraform: { title: 'Terraform Official Documentation & Tutorials', provider: 'HashiCorp', url: 'https://developer.hashicorp.com/terraform/docs' },
  cicd: { title: 'GitHub Actions Continuous Integration Documentation', provider: 'GitHub', url: 'https://docs.github.com/en/actions' },
  // Finance, Accounting & Auditing Standards
  cpa: { title: 'AICPA Code of Professional Conduct & Standards', provider: 'AICPA', url: 'https://www.aicpa-cima.com/resources' },
  cia: { title: 'IIA International Professional Practices Framework (IPPF)', provider: 'Institute of Internal Auditors', url: 'https://www.theiia.org/' },
  accounting: { title: 'FASB Accounting Standards Codification (GAAP)', provider: 'Financial Accounting Standards Board', url: 'https://www.fasb.org/' },
  gaap: { title: 'FASB Accounting Standards Codification (US GAAP)', provider: 'Financial Accounting Standards Board', url: 'https://www.fasb.org/' },
  internalaudit: { title: 'Global Internal Audit Standards & Framework', provider: 'Institute of Internal Auditors', url: 'https://www.theiia.org/' },
  internalauditing: { title: 'IIA Global Internal Audit Standards & Professional Practices', provider: 'Institute of Internal Auditors (IIA)', url: 'https://www.theiia.org/' },
  auditing: { title: 'IIA Global Internal Audit Standards & Professional Practices', provider: 'Institute of Internal Auditors (IIA)', url: 'https://www.theiia.org/' },
  audit: { title: 'IIA Global Internal Audit Standards & Professional Practices', provider: 'Institute of Internal Auditors (IIA)', url: 'https://www.theiia.org/' },
  sox: { title: 'PCAOB Auditing Standards — AS 2201 (SOX Internal Controls)', provider: 'Public Company Accounting Oversight Board', url: 'https://pcaobus.org/oversight/standards' },
  soxcompliance: { title: 'PCAOB Auditing Standards — AS 2201 (SOX Internal Controls)', provider: 'Public Company Accounting Oversight Board', url: 'https://pcaobus.org/oversight/standards' },
  riskassessment: { title: 'COSO Enterprise Risk Management (ERM) Framework', provider: 'Committee of Sponsoring Organizations (COSO)', url: 'https://www.coso.org/' },
  riskmanagement: { title: 'COSO Enterprise Risk Management (ERM) Framework', provider: 'Committee of Sponsoring Organizations (COSO)', url: 'https://www.coso.org/' },
  continuousauditing: { title: 'IIA Global Practice Guide — Continuous Auditing & Monitoring', provider: 'Institute of Internal Auditors (IIA)', url: 'https://www.theiia.org/' },
  continuousmonitoring: { title: 'IIA Global Practice Guide — Continuous Auditing & Monitoring', provider: 'Institute of Internal Auditors (IIA)', url: 'https://www.theiia.org/' },
  financialreporting: { title: 'SEC & FASB Financial Reporting Codification Manual', provider: 'FASB / SEC', url: 'https://www.fasb.org/' },
  financialanalysis: { title: 'Corporate Finance & Financial Modeling Standards', provider: 'Corporate Finance Institute', url: 'https://corporatefinanceinstitute.com/resources/' },
  dataanalytics: { title: 'AICPA Guide to Audit Data Analytics & Population Testing', provider: 'AICPA & CIMA', url: 'https://www.aicpa-cima.com/resources' },
};

/**
 * Intelligent Extraction & Gemini AI Analysis
 * Strictly extracts all sections without fabricating any missing info.
 * Supports PDF (multimodal inline data + text), DOCX (markdown structure), and plain text.
 */
async function analyzeResumeWithGemini(documentContext, candidateName = 'Candidate') {
  // Normalize documentContext into a structured extraction object
  let doc = documentContext;
  if (typeof doc === 'string') {
    doc = {
      rawText: documentContext,
      format: 'txt',
      base64Data: null,
      isScanned: false,
      pageCount: 1,
      characterCount: documentContext.length,
      wordCount: documentContext.split(/\s+/).filter(Boolean).length,
      originalFileName: 'Resume',
      extractionMethod: 'plain-text-parser',
      validationPassed: documentContext.length >= 20,
    };
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey && apiKey.trim() && apiKey !== 'your_gemini_api_key_here') {
    const prompt = `
You are an expert ATS Resume Analyst and Semantic Entity Specialist for Talentflow.
Analyze the complete attached resume document and extract all information with 100% semantic accuracy.
Respond ONLY with a valid JSON object matching the schema below.

CRITICAL SEMANTIC CLASSIFICATION RULES:

1. ACADEMIC DEGREES vs PROFESSIONAL QUALIFICATIONS:
   - ACADEMIC DEGREES belong STRICTLY in "education":
     Examples: Bachelor of Science, Bachelor of Arts, B.Tech, Master of Science, MBA, Ph.D., Associate Degree, Diploma.
     NEVER place an academic degree into certifications.
   - PROFESSIONAL QUALIFICATIONS / CERTIFICATIONS / LICENSES belong STRICTLY in "certifications":
     Examples: Certified Public Accountant (CPA), Certified Internal Auditor (CIA), CFA, PMP, CKA, AWS Certified Solutions Architect, CISSP, PE, Series 7.
     NEVER place a professional certification or license into education.

2. ISSUING / LICENSING ORGANIZATIONS MUST NEVER BECOME STANDALONE CERTIFICATIONS:
   - An organization like "State Board of Accountancy", "Institute of Internal Auditors (IIA)", "Amazon Web Services", "Scrum Alliance", or "Google" is an ISSUING BODY (the "issuer" field), NOT a certification itself.
   - Do NOT create a certification entry where the name is merely an issuing organization!
   - If a license status is specified (e.g. "Active License", "Licensed in Illinois", "Credential ID 12345"), capture it in the "status" and "details" fields of that certification.

3. EDUCATIONAL INSTITUTIONS MUST NEVER BECOME CERTIFICATIONS:
   - An institution like "University of Illinois", "Stanford University", "MIT", "Harvard", "Delhi University" is an EDUCATIONAL INSTITUTION (the "institution" field of an education record), NOT a certification.
   - Keep the degree, institution, branch/major, graduation year, GPA, and academic honors together in ONE education record.

4. ACADEMIC HONOURS, GPA & SCALES:
   - Honors such as "Magna Cum Laude", "Summa Cum Laude", "Cum Laude", "Dean's List", "First Class with Distinction", and GPA scores belong in the "honors", "cgpa", "gpa", "percentage", "gradingScale", and "rawAcademicGrade" fields of the corresponding education record.
   - Do NOT create separate certification or achievement entries for degree honors when they belong to an education record.
   - Scale-aware grading: capture rawAcademicGrade (e.g. "8.2/10", "3.6/4.0", "82%", "7.8"), gradingScale ("10.0", "4.0", "100", "unknown"), and academicStatus ("provided", "not_provided", "needs_verification").
   - If NO CGPA, GPA, or percentage is explicitly stated in the resume, set cgpa: null, gpa: null, percentage: null, gradingScale: "", rawAcademicGrade: "", academicStatus: "not_provided". NEVER fabricate or assume a GPA, and never convert missing GPA to 0!

5. ENTITY RELATIONSHIP PRESERVATION:
   - Certified Public Accountant (CPA) -> issuer: "State Board of Accountancy", status: "Active License", qualificationType: "Professional Qualification"
   - Certified Internal Auditor (CIA) -> issuer: "Institute of Internal Auditors (IIA)", status: "Certified", qualificationType: "Professional Certification"
   - Bachelor of Science in Accounting & Finance -> institution: "University of Illinois", year: "May 2021", cgpa: 3.85, honors: "Magna Cum Laude"

6. DEDUPLICATION & ALIAS NORMALIZATION:
   - If the same qualification is mentioned in multiple places (e.g., "Certified Public Accountant" in summary and "CPA" in certifications), merge into ONE comprehensive record: "Certified Public Accountant (CPA)".
   - Do NOT merge two different qualifications (e.g., CPA and CIA are distinct).

7. WORK EXPERIENCE & INTERNSHIPS:
   - Extract ALL employment and internships into their respective arrays ("experience" for regular jobs, "internships" for internships).
   - For each entry, extract role, company, employmentType, duration, dates, a readable summary, specific responsibilities, technologies used, and key contributions.

8. SOURCE EVIDENCE:
   - For every extracted education record, certification, and project, include "sourceEvidence": the exact text fragment from the document confirming this record.

9. ABSOLUTE TRUTH:
   - NEVER fabricate or assume data. If a field or section has no information in the resume, return an empty array [] or empty string "".

JSON Schema:
{
  "extractedData": {
    "name": "Full name from resume",
    "email": "Email address",
    "phone": "Phone number",
    "location": "Location / City",
    "contactInfo": {
      "linkedin": "LinkedIn profile link or username if present, else empty string",
      "github": "GitHub profile link or username if present, else empty string",
      "portfolio": "Portfolio or website link if present, else empty string"
    },
    "skills": ["Skill 1", "Skill 2"],
    "education": [
      {
        "institution": "Full Institution Name (e.g. University of Illinois)",
        "degree": "Degree Title (e.g. Bachelor of Science in Accounting & Finance)",
        "branch": "Branch or Field of Study",
        "cgpa": 8.4,
        "gpa": 3.8,
        "percentage": 85,
        "gradingScale": "10.0",
        "academicStatus": "provided",
        "rawAcademicGrade": "8.4/10",
        "year": "Graduation date/year (e.g. May 2021)",
        "honors": "Academic honors (e.g. Magna Cum Laude, Dean's List) or empty string",
        "academicDetails": "Details or GPA info",
        "sourceEvidence": "Verbatim text snippet from resume"
      }
    ],
    "projects": [
      {
        "title": "Project Title",
        "description": "Project description",
        "problemSolved": "Problem solved if mentioned or empty string",
        "technologies": ["Tech 1", "Tech 2"],
        "sourceEvidence": "Verbatim text snippet from resume"
      }
    ],
    "experience": [
      {
        "role": "Job Title",
        "company": "Company Name",
        "employmentType": "Full-time / Part-time / Contract",
        "startDate": "Start date or empty string",
        "endDate": "End date or empty string",
        "duration": "Duration string",
        "summary": "Readable summary of role and responsibilities",
        "responsibilities": ["Specific responsibility"],
        "technologies": ["Tech used"],
        "contributions": ["Key outcome or contribution"],
        "sourceEvidence": "Verbatim text snippet from resume"
      }
    ],
    "internships": [
      {
        "role": "Internship Title (e.g. Web Development Intern)",
        "company": "Company / Organization Name (e.g. BrightPath Labs)",
        "employmentType": "Internship",
        "startDate": "Start date or empty string",
        "endDate": "End date or empty string",
        "duration": "Duration string",
        "summary": "Readable summary of internship responsibilities and contributions",
        "responsibilities": ["Specific responsibility"],
        "technologies": ["Tech used"],
        "contributions": ["Key outcome"],
        "description": "Full description of internship activities",
        "sourceEvidence": "Verbatim text snippet from resume"
      }
    ],
    "certifications": [
      {
        "name": "Certification or Qualification Name (e.g. Certified Public Accountant (CPA))",
        "issuer": "Issuing or Licensing Organization (e.g. State Board of Accountancy)",
        "status": "License status (e.g. Active License) or empty string",
        "qualificationType": "Professional Qualification / Professional Certification / License",
        "year": "Completion year or date",
        "expiryDate": "Expiry date if present or empty string",
        "details": "Credential details if present",
        "sourceEvidence": "Verbatim text snippet from resume"
      }
    ],
    "achievements": [
      {
        "title": "Achievement or Recognition Title",
        "recognition": "Specific award or recognition details",
        "organization": "Event or organizing entity",
        "date": "Date or year if available",
        "description": "Full description of achievement or hackathon",
        "sourceEvidence": "Verbatim text snippet from resume"
      }
    ],
    "additionalInfo": {
      "languages": ["Language 1"],
      "interests": ["Interest 1"],
      "availability": "Availability if mentioned",
      "workPreference": "Work preference if mentioned (e.g. Remote / Hybrid)"
    }
  },
  "analysis": {
    "summary": "2-3 sentence executive profile summary based ONLY on resume content",
    "technicalSkills": ["Validated skills from resume"],
    "projectsSummary": "Analysis of projects found in resume, or 'Not mentioned in uploaded resume.'",
    "educationSummary": "Summary of education from resume, or 'Not mentioned in uploaded resume.'",
    "experienceSummary": "Summary of experience and internships from resume, or 'Not mentioned in uploaded resume.'",
    "strengths": ["Strengths evidenced in resume"],
    "improvementSuggestions": ["Constructive career development suggestions based on missing items"],
    "careerReadinessScore": 85
  }
}
`;

    // Build multimodal parts for Gemini
    const parts = [];
    if (doc.format === 'pdf' && doc.base64Data) {
      parts.push({
        inlineData: {
          mimeType: 'application/pdf',
          data: doc.base64Data,
        },
      });
    }
    parts.push({
      text: prompt + '\n\nDocument Text Content:\n' + doc.rawText.slice(0, 15000),
    });

    const models = ['gemini-3.1-flash-lite', 'gemini-flash-lite-latest', 'gemini-3.8-flash', 'gemini-flash-latest'];
    for (const model of models) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey.trim()}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts }],
              generationConfig: { responseMimeType: 'application/json' },
            }),
            signal: AbortSignal.timeout(20000),
          }
        );

        if (response.ok) {
          const result = await response.json();
          const candidateResponse = result.candidates?.[0]?.content?.parts?.[0]?.text;
          if (candidateResponse) {
            const parsed = cleanJsonResponse(candidateResponse);
            if (parsed && parsed.extractedData && parsed.analysis) {
              parsed.extractedData = semanticNormalizeAndDeduplicate(parsed.extractedData, doc.rawText);
              parsed._analysisSource = 'gemini';
              parsed._model = model;
              parsed._extractionDiagnostics = {
                originalFileName: doc.originalFileName || '',
                fileFormat: doc.format || 'pdf',
                fileSize: doc.fileSize || 0,
                pageCount: doc.pageCount || 1,
                extractionMethod: doc.format === 'pdf' ? 'gemini-multimodal-pdf' : doc.extractionMethod || 'structural',
                characterCount: doc.characterCount || 0,
                wordCount: doc.wordCount || 0,
                isScannedOrImageBased: !!doc.isScanned,
                ocrApplied: !!doc.isScanned,
                validationPassed: true,
                geminiModelUsed: model,
                geminiStatus: 'SUCCESS_HTTP_200',
                extractedAt: new Date(),
              };
              console.log(`[Gemini Service] Successfully analyzed document (${doc.format}) with model: ${model}`);
              return parsed;
            }
          }
        } else {
          const errBody = await response.text();
          console.warn(`[Gemini Service] Model ${model} returned HTTP ${response.status}: ${errBody.slice(0, 150)}`);
        }
      } catch (err) {
        console.warn(`[Gemini Service] Model ${model} request failed: ${err.message}`);
      }
    }
  } else {
    console.log('[Gemini Service] GEMINI_API_KEY is not configured or empty. Using honest heuristic extraction.');
  }

  // ── Honest Heuristic Parser Fallback ──────────────────────────────────
  const result = generateHeuristicResumeAnalysis(doc.rawText, candidateName);
  result._analysisSource = 'fallback';
  result._extractionDiagnostics = {
    originalFileName: doc.originalFileName || '',
    fileFormat: doc.format || 'txt',
    fileSize: doc.fileSize || 0,
    pageCount: doc.pageCount || 1,
    extractionMethod: doc.extractionMethod || 'heuristic-rule-based',
    characterCount: doc.characterCount || doc.rawText.length,
    wordCount: doc.wordCount || doc.rawText.split(/\s+/).filter(Boolean).length,
    isScannedOrImageBased: !!doc.isScanned,
    ocrApplied: false,
    validationPassed: doc.validationPassed !== undefined ? doc.validationPassed : true,
    geminiModelUsed: 'none',
    geminiStatus: 'FALLBACK_TRIGGERED',
    extractedAt: new Date(),
  };
  return result;
}

// ─── SKILL KEYWORDS for heuristic matching ──────────────────────────────────
const SKILL_KEYWORDS = [
  'JavaScript', 'TypeScript', 'React', 'React.js', 'ReactJS', 'Node.js', 'NodeJS',
  'Express', 'Express.js', 'Python', 'Java', 'C++', 'C#', 'Go', 'Golang', 'Rust',
  'Ruby', 'PHP', 'Swift', 'Kotlin', 'Dart', 'Flutter', 'Angular', 'Vue', 'Vue.js',
  'Next.js', 'Nuxt.js', 'Svelte', 'Django', 'Flask', 'Spring Boot', 'Spring',
  'MongoDB', 'PostgreSQL', 'MySQL', 'SQLite', 'Redis', 'Cassandra', 'Firebase',
  'SQL', 'NoSQL', 'GraphQL', 'REST API', 'RESTful', 'gRPC',
  'Git', 'GitHub', 'GitLab', 'Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP',
  'Google Cloud', 'Terraform', 'Jenkins', 'CI/CD',
  'HTML', 'HTML5', 'CSS', 'CSS3', 'SCSS', 'SASS', 'Tailwind', 'Tailwind CSS',
  'Bootstrap', 'Material UI', 'Chakra UI',
  'Redux', 'Zustand', 'MobX', 'Context API',
  'Machine Learning', 'Deep Learning', 'AI', 'NLP', 'Computer Vision',
  'TensorFlow', 'PyTorch', 'Scikit-learn', 'Pandas', 'NumPy',
  'Data Structures', 'Algorithms', 'OOP', 'Design Patterns',
  'Linux', 'Unix', 'Bash', 'Shell Scripting',
  'Agile', 'Scrum', 'JIRA', 'Figma', 'Postman',
  'Selenium', 'Jest', 'Mocha', 'Cypress', 'JUnit',
  'Microservices', 'Serverless', 'WebSockets', 'Socket.IO',
  'Chart.js', 'DBMS', 'Responsive Design', 'Debugging',
  // Finance, Business, Accounting & Corporate Strategy competencies
  'Financial Modeling', 'Variance Analysis', 'FP&A', 'Risk Management', 'Corporate Valuation',
  'Capital Budgeting', 'Bloomberg Terminal', 'Advanced Excel', 'Excel', 'Tableau', 'Power BI',
  'ERP Systems', 'SAP', 'Oracle', 'Auditing', 'Internal Audit', 'Internal Controls',
  'SOX', 'GAAP', 'US GAAP', 'Financial Reporting', 'Corporate Finance', 'Equity Research',
  'Portfolio Management', 'Budgeting', 'Forecasting', 'Credit Risk', 'M&A',
];

/**
 * Section-based text extraction using heuristics.
 * ONLY extracts what is actually present in the resume text.
 * Accurately separates composite headers like "CERTIFICATIONS & ACTIVITIES".
 */
// ─── Regular Expressions & Constants for Structural Header Analysis ──────────
const DEGREE_REGEX = /\b(bachelor|master|doctor|ph\.?d|b\.?s\.?c?|b\.?a\.?|b\.?tech|m\.?tech|b\.?e\.?|m\.?s\.?|m\.?b\.?a|associate|diploma)\b/i;
const INSTITUTION_REGEX = /\b(university|college|institute\s+of\s+technology|polytechnic|school\s+of|academy)\b/i;
const HONORS_REGEX = /\b(magna cum laude|summa cum laude|cum laude|dean['’]?s list|first class with distinction|first class|distinction|valedictorian|salutatorian)\b/i;
const GENERIC_HONORS_REGEX = /\b(magna cum laude|summa cum laude|cum laude|dean['’]?s list|first class with distinction|first class|distinction|valedictorian|salutatorian|honors|honours)\b/i;
const LICENSE_STATUS_REGEX = /\b(active license|inactive license|licensed in|license active|active credential|valid thru|license #)\b/i;

const SECTION_PATTERNS = [
  { key: 'certifications_education', regex: /^(?:certifications?\s*(?:&|and)\s*education|education\s*(?:&|and)\s*certifications?)$/i },
  { key: 'certifications_activities', regex: /^(?:certifications?\s*(?:&|and)\s*(?:activities|achievements?)|(?:activities|achievements?)\s*(?:&|and)\s*certifications?)$/i },
  { key: 'skills_certifications', regex: /^(?:skills?\s*(?:&|and)\s*certifications?|certifications?\s*(?:&|and)\s*skills?)$/i },
  { key: 'education_qualifications', regex: /^(?:education\s*(?:&|and)\s*qualifications?|qualifications?\s*(?:&|and)\s*education)$/i },
  { key: 'summary', regex: /^(?:professional\s*summary|executive\s*summary|career\s*summary|summary|profile|about\s*me|objective)$/i },
  { key: 'experience', regex: /^(?:professional\s*experience|work\s*experience|employment\s*(?:history)?|work\s*history|experience)$/i },
  { key: 'internships', regex: /^(?:internship\s*experience|internships?|intern\s*history)$/i },
  { key: 'projects', regex: /^(?:projects?|personal\s*projects?|academic\s*projects?|portfolio)$/i },
  { key: 'skills', regex: /^(?:core\s*skills(?:\s*(?:&|and)\s*competencies)?|technical\s*skills|skills(?:\s*(?:&|and)\s*competencies)?|competencies|areas\s*of\s*expertise)$/i },
  { key: 'education', regex: /^(?:education|academic\s*background|academics|academic\s*qualifications?)$/i },
  { key: 'certifications', regex: /^(?:certifications?|licenses?(?:\s*(?:&|and)\s*certifications?)?|professional\s*certifications?|certificates?|training)$/i },
  { key: 'achievements', regex: /^(?:achievements?|awards?(?:\s*(?:&|and)\s*achievements?)?|honors?|recognitions?|hackathons?|activities)$/i },
  { key: 'additional', regex: /^(?:additional\s*information|personal\s*details|interests|other\s*information)$/i },
];

function matchSectionHeader(rawLine) {
  if (!rawLine) return null;
  const clean = rawLine.trim().replace(/^[#*_\-\s]+|[#*_\-\s:]+$/g, '');
  if (clean.length < 3 || clean.length > 70) return null;
  if (clean.includes('|') || /\b20\d{2}\s*[-–—]/i.test(clean)) return null;
  if (/^[•\-*]/.test(rawLine.trim())) return null;

  for (const pat of SECTION_PATTERNS) {
    if (pat.regex.test(clean)) return pat.key;
  }
  return null;
}

/**
 * Section-based text extraction using heuristics.
 * ONLY extracts what is actually present in the resume text.
 * Accurately separates composite headers like "CERTIFICATIONS & EDUCATION",
 * "CERTIFICATIONS & ACTIVITIES", and "EDUCATION & QUALIFICATIONS".
 */
function generateHeuristicResumeAnalysis(text, candidateName = 'Candidate') {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);

  // Group lines into structured section blocks
  const sections = { header: [] };
  let currentKey = 'header';

  for (const line of lines) {
    const matchedKey = matchSectionHeader(line);
    if (matchedKey) {
      currentKey = matchedKey;
      if (!sections[currentKey]) sections[currentKey] = [];
    } else {
      sections[currentKey].push(line);
    }
  }

  // ── Extract Name ──
  let extractedName = candidateName;
  const headerLines = sections['header'] || lines.slice(0, 5);
  for (const line of headerLines) {
    const clean = line.replace(/[^a-zA-Z\s.]/g, '').trim();
    if (clean.length >= 3 && clean.length <= 60 && !clean.match(/resume|curriculum|vitae|cv|objective|summary|profile|fictional/i)) {
      extractedName = clean;
      break;
    }
  }

  // ── Extract Email, Phone, Links, Location ──
  const emailMatch = text.match(/[\w.-]+@[\w.-]+\.\w+/);
  const phoneMatch = text.match(/(?:\+?\d{1,3}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,5}[-.\s]?\d{4,5}/);
  const linkedinMatch = text.match(/linkedin\.com\/in\/[\w.-]+/i);
  const githubMatch = text.match(/github\.com\/[\w.-]+/i);
  const portfolioMatch = text.match(/https?:\/\/(?:www\.)?[a-zA-Z0-9-]+\.(?:com|org|io|dev|cpa|net)\b/i);

  let locationStr = '';
  for (const line of headerLines) {
    const locMatch = line.match(/([A-Z][a-zA-Z\s]+,\s*[A-Z]{2}|Bengaluru|Bangalore|Hyderabad|Pune|Mumbai|Delhi|Chennai|Noida|Gurgaon|Chicago|New York|San Francisco|Seattle|Austin|London|Berlin)/i);
    if (locMatch) {
      locationStr = locMatch[0].trim();
      break;
    }
  }

  // ── Helper for safe skill keyword matching (supporting C++, C#, .NET, etc.) ──
  const testKeywordMatch = (sourceText, keyword) => {
    if (!sourceText || !keyword) return false;
    const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const prefix = /^\w/.test(keyword) ? '\\b' : '(?:^|\\s|[,;:(])';
    const suffix = /\w$/.test(keyword) ? '\\b' : '(?=[\\s,;:.)]|$)';
    try {
      return new RegExp(`${prefix}${escaped}${suffix}`, 'i').test(sourceText);
    } catch (e) {
      return sourceText.toLowerCase().includes(keyword.toLowerCase());
    }
  };

  // ── Extract Skills (Both Keyword Evidence and Direct Section Parsing) ──
  const skillSet = new Set(SKILL_KEYWORDS.filter((s) => testKeywordMatch(text, s)));

  // Directly parse lines from skills and composite skills_certifications sections
  const skillSectionLines = [
    ...(sections['skills'] || []),
    ...(sections['skills_certifications'] || []),
  ];

  for (const rawLine of skillSectionLines) {
    const line = rawLine.replace(/^[•\-*]\s*/, '').trim();
    if (!line || line.length < 2) continue;

    // Skip canonical qualifications or academic degrees (handled in certs/education)
    if (findCanonicalQualification(line) || isAcademicDegree(line)) continue;

    // Remove subcategory labels (e.g., "Financial & Analytical:", "Technical Tools:", "Core Skills:")
    const cleanLine = line.replace(/^[A-Za-z0-9\s&/\\()-]{2,30}:\s*/, '');

    // Split on commas, semicolons, bullets, or pipes
    const tokens = cleanLine.split(/[,;•|]/);
    for (const token of tokens) {
      const cleanToken = token.trim().replace(/^[-•*.]+|[-•*.]+$/g, '').trim();
      // Valid skill token: 2 to 45 chars, not a sentence or common filler word
      if (
        cleanToken.length >= 2 &&
        cleanToken.length <= 45 &&
        !/^(?:and|or|etc|the|with|proficient in|experience with)$/i.test(cleanToken)
      ) {
        skillSet.add(cleanToken);
      }
    }
  }

  const extractedSkills = Array.from(skillSet);

  // ── Parse Education, Certifications & Achievements ──
  const education = [];
  const certifications = [];
  const achievements = [];

  // A. Parse composite sections (CERTIFICATIONS & EDUCATION, EDUCATION & QUALIFICATIONS)
  const compositeEduCertLines = [
    ...(sections['certifications_education'] || []),
    ...(sections['education_qualifications'] || []),
  ];

  let currentEdu = null;
  let currentCert = null;

  for (const rawLine of compositeEduCertLines) {
    const line = rawLine.replace(/^[•\-*]\s*/, '').trim();
    if (!line) continue;

    // 1. Is it a canonical professional qualification (CPA, CIA, CFA, PMP, AWS, etc.)?
    const canonical = findCanonicalQualification(line);
    if (canonical) {
      currentCert = {
        name: canonical.canonical,
        issuer: '',
        status: '',
        qualificationType: canonical.type,
        year: line.match(/20\d{2}/)?.[0] || '',
        expiryDate: '',
        details: line,
        sourceEvidence: line,
      };
      certifications.push(currentCert);
      continue;
    }

    // 2. Is it an academic degree (Bachelor of Science, B.Tech, Master, etc.)?
    if (isAcademicDegree(line)) {
      if (currentEdu) education.push(currentEdu);
      const branchMatch = line.match(/\bin\s+([^,–—|]+)/i);
      currentEdu = {
        institution: '',
        degree: line,
        branch: branchMatch ? branchMatch[1].trim() : '',
        cgpa: null,
        gpa: null,
        percentage: null,
        gradingScale: '',
        academicStatus: 'not_provided',
        rawAcademicGrade: '',
        year: '',
        honors: '',
        academicDetails: '',
        sourceEvidence: line,
      };
      continue;
    }

    // 3. Is it an issuing organization or license status line for the preceding certification?
    if (isIssuingOrganization(line) || LICENSE_STATUS_REGEX.test(line)) {
      const parts = line.split(/[|–—]/);
      const issuerPart = parts.find((p) => isIssuingOrganization(p.trim())) || (isIssuingOrganization(line) ? parts[0].trim() : '');
      const statusPart = line.match(LICENSE_STATUS_REGEX)?.[0] || '';
      if (currentCert) {
        if (issuerPart && (!currentCert.issuer || currentCert.issuer === currentCert.name)) {
          currentCert.issuer = issuerPart.trim();
        }
        if (statusPart && !currentCert.status) {
          currentCert.status = statusPart.trim();
        }
        currentCert.details = (currentCert.details ? currentCert.details + ' | ' : '') + line;
        currentCert.sourceEvidence += ' | ' + line;
      }
      continue;
    }

    // 4. Is it an educational institution line?
    if (INSTITUTION_REGEX.test(line)) {
      const parts = line.split(/[|–—]/);
      const inst = parts[0].trim();
      const yearMatch = line.match(/(?:graduated\s+)?([a-z]+\s+20\d{2}|20\d{2})/i);
      if (currentEdu) {
        currentEdu.institution = inst;
        if (yearMatch && !currentEdu.year) currentEdu.year = yearMatch[1].trim();
        currentEdu.sourceEvidence += ' | ' + line;
      } else {
        currentEdu = {
          institution: inst,
          degree: '',
          branch: '',
          cgpa: null,
          gpa: null,
          percentage: null,
          gradingScale: '',
          academicStatus: 'not_provided',
          rawAcademicGrade: '',
          year: yearMatch ? yearMatch[1].trim() : '',
          honors: '',
          academicDetails: line,
          sourceEvidence: line,
        };
      }
      continue;
    }

    // 5. Is it an academic honors or GPA line?
    if (HONORS_REGEX.test(line) || GENERIC_HONORS_REGEX.test(line) || /(?:cgpa|gpa|percentage|marks)[:\s]*[0-9.]+/i.test(line)) {
      const honorMatch = line.match(HONORS_REGEX) || line.match(GENERIC_HONORS_REGEX);
      const grade = parseAcademicGrade(line);
      if (currentEdu) {
        if (honorMatch && !currentEdu.honors) {
          currentEdu.honors = honorMatch[0].split(' ').map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
        }
        if (grade) {
          currentEdu.cgpa = grade.cgpa;
          currentEdu.gpa = grade.gpa;
          currentEdu.percentage = grade.percentage;
          currentEdu.gradingScale = grade.gradingScale;
          currentEdu.academicStatus = grade.academicStatus;
          currentEdu.rawAcademicGrade = grade.rawAcademicGrade;
        }
        currentEdu.academicDetails = (currentEdu.academicDetails ? currentEdu.academicDetails + ' | ' : '') + line;
        currentEdu.sourceEvidence += ' | ' + line;
      }
      continue;
    }

    // 6. Generic certification / course item
    currentCert = {
      name: line,
      issuer: '',
      status: '',
      qualificationType: 'Certification',
      year: line.match(/20\d{2}/)?.[0] || '',
      expiryDate: '',
      details: line,
      sourceEvidence: line,
    };
    certifications.push(currentCert);
  }
  if (currentEdu) education.push(currentEdu);

  // B. Parse standalone education section if present (Supporting multiple degree records)
  if (sections['education']?.length > 0) {
    const eduLines = sections['education'];
    let curEdu = null;

    for (const rawLine of eduLines) {
      const line = rawLine.replace(/^[•\-*]\s*/, '').trim();
      if (!line || line.length < 3) continue;

      if (isAcademicDegree(line) || DEGREE_REGEX.test(line)) {
        if (curEdu) education.push(curEdu);
        const branchMatch = line.match(/\bin\s+([^,–—|]+)/i) || line.match(/,\s*([A-Za-z\s]+Concentration)/i);
        const yearMatch = line.match(/20\d{2}/);
        curEdu = {
          institution: '',
          degree: line.split(/[|–—]/)[0].trim(),
          branch: branchMatch ? branchMatch[1].trim() : '',
          cgpa: null,
          gpa: null,
          percentage: null,
          gradingScale: '',
          academicStatus: 'not_provided',
          rawAcademicGrade: '',
          year: yearMatch ? yearMatch[0] : '',
          honors: '',
          academicDetails: line,
          sourceEvidence: line,
        };
      } else if (INSTITUTION_REGEX.test(line)) {
        if (curEdu) {
          curEdu.institution = line.split(/[|–—]/)[0].trim();
          curEdu.sourceEvidence += ' | ' + line;
        } else {
          curEdu = {
            institution: line.split(/[|–—]/)[0].trim(),
            degree: '',
            branch: '',
            cgpa: null,
            gpa: null,
            percentage: null,
            gradingScale: '',
            academicStatus: 'not_provided',
            rawAcademicGrade: '',
            year: line.match(/20\d{2}/)?.[0] || '',
            honors: '',
            academicDetails: line,
            sourceEvidence: line,
          };
        }
      } else if (curEdu) {
        if (!curEdu.institution && line.length < 80) {
          curEdu.institution = line;
        }
        const grade = parseAcademicGrade(line);
        if (grade) {
          curEdu.cgpa = grade.cgpa;
          curEdu.gpa = grade.gpa;
          curEdu.percentage = grade.percentage;
          curEdu.gradingScale = grade.gradingScale;
          curEdu.academicStatus = grade.academicStatus;
          curEdu.rawAcademicGrade = grade.rawAcademicGrade;
        }
        const yearMatch = line.match(/20\d{2}/);
        if (yearMatch && !curEdu.year) curEdu.year = yearMatch[0];
        curEdu.sourceEvidence += ' | ' + line;
      }
    }
    if (curEdu) education.push(curEdu);
  }

  // C. Parse standalone certifications section if present
  if (sections['certifications']?.length > 0) {
    for (const rawLine of sections['certifications']) {
      const line = rawLine.replace(/^[•\-*]\s*/, '').trim();
      if (!line || line.length < 3) continue;

      if (isIssuingOrganization(line) || LICENSE_STATUS_REGEX.test(line)) {
        if (certifications.length > 0) {
          const lastCert = certifications[certifications.length - 1];
          if (!lastCert.issuer || lastCert.issuer === lastCert.name) {
            lastCert.issuer = line.split(/[|–—]/)[0].trim();
          }
          if (line.match(LICENSE_STATUS_REGEX) && !lastCert.status) {
            lastCert.status = line.match(LICENSE_STATUS_REGEX)[0].trim();
          }
        }
        continue;
      }

      const canonical = findCanonicalQualification(line);
      const parts = line.split(/[|–—]/);
      certifications.push({
        name: canonical ? canonical.canonical : parts[0].trim(),
        issuer: parts[1]?.trim() || '',
        status: line.match(LICENSE_STATUS_REGEX)?.[0] || '',
        qualificationType: canonical ? canonical.type : 'Certification',
        year: line.match(/20\d{2}/)?.[0] || '',
        details: line,
        sourceEvidence: line,
      });
    }
  }

  // Parse certifications from skills_certifications composite section
  if (sections['skills_certifications']?.length > 0) {
    for (const rawLine of sections['skills_certifications']) {
      const line = rawLine.replace(/^[•\-*]\s*/, '').trim();
      if (!line || line.length < 3) continue;
      const canonical = findCanonicalQualification(line);
      const isCertLine = canonical || /\b(chartered|certified|cfa|cpa|cia|pmp|license|credential|candidate)\b/i.test(line);
      if (isCertLine) {
        const parts = line.split(/[|–—]/);
        const certName = canonical ? canonical.canonical : parts[0].trim();
        if (!certifications.some((c) => c.name.toLowerCase() === certName.toLowerCase())) {
          certifications.push({
            name: certName,
            issuer: parts[1]?.trim() || (canonical ? canonical.type : ''),
            status: line.match(LICENSE_STATUS_REGEX)?.[0] || (line.includes('Candidate') ? 'Level II Candidate' : ''),
            qualificationType: canonical ? canonical.type : 'Professional Qualification',
            year: line.match(/20\d{2}/)?.[0] || '',
            details: line,
            sourceEvidence: line,
          });
        }
      }
    }
  }

  // D. Parse composite CERTIFICATIONS & ACTIVITIES
  if (sections['certifications_activities']?.length > 0) {
    const ACTIVITY_REGEX = /\b(hackathon|award|contest|competition|won|winner|runner-up|meetup|keynote|speaker|organizer|conference|event|activity|activities|volunteering)\b/i;
    let currentCertAct = null;
    for (const rawLine of sections['certifications_activities']) {
      const line = rawLine.replace(/^[•\-*]\s*/, '').trim();
      if (!line || line.length < 3) continue;

      if (ACTIVITY_REGEX.test(line)) {
        achievements.push({
          title: line,
          recognition: line,
          organization: line.includes('college') ? 'College' : 'Competition / Organization',
          date: line.match(/20\d{2}/)?.[0] || '',
          description: line,
          sourceEvidence: line,
        });
        continue;
      }

      if (isIssuingOrganization(line) || LICENSE_STATUS_REGEX.test(line)) {
        if (currentCertAct) {
          const parts = line.split(/[|–—]/);
          const issuerPart = parts.find((p) => isIssuingOrganization(p.trim())) || (isIssuingOrganization(line) ? parts[0].trim() : '');
          if (issuerPart) currentCertAct.issuer = issuerPart.trim();
          if (line.match(LICENSE_STATUS_REGEX)) currentCertAct.status = line.match(LICENSE_STATUS_REGEX)[0].trim();
          currentCertAct.details += ' | ' + line;
          currentCertAct.sourceEvidence += ' | ' + line;
        }
        continue;
      }

      const canonical = findCanonicalQualification(line);
      const parts = line.split(/[|–—]/);
      currentCertAct = {
        name: canonical ? canonical.canonical : parts[0].trim(),
        issuer: parts[1]?.trim() || '',
        status: line.match(LICENSE_STATUS_REGEX)?.[0] || '',
        qualificationType: canonical ? canonical.type : 'Certification',
        year: line.match(/20\d{2}/)?.[0] || '',
        details: line,
        sourceEvidence: line,
      };
      certifications.push(currentCertAct);
    }
  }

  // E. Parse standalone achievements section if present
  if (sections['achievements']?.length > 0) {
    for (const rawLine of sections['achievements']) {
      const line = rawLine.replace(/^[•\-*]\s*/, '').trim();
      if (!line || line.length < 4) continue;
      if (findCanonicalQualification(line) || isAcademicDegree(line)) continue;
      achievements.push({
        title: line,
        recognition: line,
        organization: line.includes('college') ? 'College' : 'Competition / Organization',
        date: line.match(/20\d{2}/)?.[0] || '',
        description: line,
        sourceEvidence: line,
      });
    }
  }

  // ── Extract Projects ──
  const projLines = sections['projects'] || [];
  const projects = [];
  if (projLines.length > 0) {
    let currentProject = null;
    for (const line of projLines) {
      if (line.length < 90 && !line.startsWith('•') && !line.startsWith('-') && !line.startsWith('*')) {
        if (currentProject) projects.push(currentProject);
        const parts = line.split(/[|–—]/);
        const title = parts[0]?.trim() || line;
        const techInLine = SKILL_KEYWORDS.filter((s) => testKeywordMatch(line, s));
        currentProject = {
          title: title.substring(0, 100),
          description: '',
          problemSolved: '',
          technologies: techInLine,
          sourceEvidence: line,
        };
      } else if (currentProject) {
        currentProject.description += (currentProject.description ? ' ' : '') + line.replace(/^[•\-*]\s*/, '');
      }
    }
    if (currentProject) projects.push(currentProject);
  }

  // ── Extract Internships ──
  const internLines = sections['internships'] || [];
  const internships = [];
  if (internLines.length > 0) {
    const roleLine = internLines[0] || '';
    const parts = roleLine.split(/[|–—]/);
    const role = parts[0]?.trim() || 'Intern';
    const company = parts[1]?.trim() || '';
    const durMatch = roleLine.match(/\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\s*\d{0,4}\s*[-–—to]+\s*(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|present|current)\w*\s*\d{0,4}/i);
    const responsibilities = internLines.slice(1).map((l) => l.replace(/^[•\-*]\s*/, '').trim()).filter(Boolean);

    internships.push({
      role,
      company,
      employmentType: 'Internship',
      duration: durMatch ? durMatch[0] : '',
      startDate: '',
      endDate: '',
      summary: responsibilities.join(' '),
      responsibilities,
      technologies: SKILL_KEYWORDS.filter((s) => testKeywordMatch(internLines.join(' '), s)),
      contributions: responsibilities.slice(0, 2),
      description: responsibilities.join(' '),
      sourceEvidence: roleLine,
    });
  }

  // ── Extract Work Experience ──
  const expLines = sections['experience'] || [];
  const experience = [];
  const TITLE_KEYWORDS = /\b(analyst|engineer|developer|architect|manager|lead|director|consultant|specialist|officer|associate|intern|administrator|executive|vice president|vp|president|head|coordinator|accountant|auditor|designer)\b/i;
  const ACTION_VERB_START = /^(?:develop|lead|perform|automated?|conduct|assist|analyz|collaborat|manag|implement|design|creat|built|maintain|spearhead|engineer|optimiz|reduc|increas|direct|coordinat|prepar|evaluat|supervis|author|deliver|support)\w*\b/i;

  if (expLines.length > 0) {
    let currentExp = null;
    for (const rawLine of expLines) {
      const line = rawLine.trim();
      if (!line) continue;

      const hasDateSpan =
        /\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|\d{4})\w*\s*[-–—to]+\s*(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|present|current|\d{4})/i.test(line);

      const isBullet = line.startsWith('•') || line.startsWith('-') || line.startsWith('*');

      // 1. If it's a date span line alone, attach to currentExp
      if (hasDateSpan && currentExp && !currentExp.duration) {
        const durMatch = line.match(/\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|\d{4})\w*\s*[-–—to]+\s*(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|present|current|\d{4})/i);
        currentExp.duration = durMatch ? durMatch[0] : line;
        currentExp.sourceEvidence += '\n' + line;
        continue;
      }

      // 2. If it's a company line following job title
      if (!isBullet && currentExp && !currentExp.company && (line.includes('—') || line.includes('|') || line.includes(',') || /corp|inc|llc|partners|group|technologies|solutions|bank/i.test(line))) {
        currentExp.company = line.split(/[|–—]/)[0].trim();
        currentExp.sourceEvidence += '\n' + line;
        continue;
      }

      // 3. New Job Title line: must have title keyword, must NOT start with action verb, must NOT end with period
      const isJobTitleLine = !isBullet && TITLE_KEYWORDS.test(line) && !ACTION_VERB_START.test(line) && !line.endsWith('.');

      if (isJobTitleLine) {
        if (currentExp) experience.push(currentExp);
        const parts = line.split(/[|–—]/);
        const durMatch = line.match(/\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|\d{4})\w*\s*[-–—to]+\s*(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|present|current|\d{4})/i);
        const role = parts[0]?.replace(/\s+(?:at|@)\s+.*/i, '').trim() || line.slice(0, 50);
        const company = parts[1]?.trim() || '';

        currentExp = {
          role,
          company,
          employmentType: 'Full-time',
          duration: durMatch ? durMatch[0] : '',
          startDate: '',
          endDate: '',
          summary: '',
          responsibilities: [],
          technologies: SKILL_KEYWORDS.filter((s) => testKeywordMatch(line, s)),
          contributions: [],
          highlights: [],
          sourceEvidence: line,
        };
      } else if (currentExp) {
        const clean = line.replace(/^[•\-*]\s*/, '').trim();
        if (clean) {
          currentExp.responsibilities.push(clean);
          currentExp.summary += (currentExp.summary ? ' ' : '') + clean;
        }
      }
    }
    if (currentExp) experience.push(currentExp);
  }

  // ── Extract Additional Info ──
  const addLines = sections['additional'] || [];
  const addText = addLines.join(' ');
  const availMatch = addText.match(/availability[:\s]*([^|.\n]+)/i);
  const prefMatch = addText.match(/preference[:\s]*([^|.\n]+)/i);

  const additionalInfo = {
    languages: addText.match(/languages?[:\s]*([^|.\n]+)/i)?.[1]?.split(/[,/]/).map((l) => l.trim()).filter(Boolean) || [],
    interests: [],
    availability: availMatch ? availMatch[1].trim() : '',
    workPreference: prefMatch ? prefMatch[1].trim() : '',
    other: addText.slice(0, 200),
  };

  // Build analysis
  const strengths = [];
  if (extractedSkills.length >= 5) strengths.push(`Competency demonstrated across ${extractedSkills.length} technical skills`);
  if (projects.length > 0) strengths.push(`Hands-on capability demonstrated via ${projects.length} documented projects`);
  if (education.length > 0 && education[0].cgpa >= 7) strengths.push(`Strong academic standing with CGPA of ${education[0].cgpa}`);
  if (internships.length > 0 || experience.length > 0) strengths.push('Practical industry internship/work experience evidenced');
  if (certifications.length > 0) strengths.push('Verified credentials and course completions validate fundamentals');

  const suggestions = [];
  if (certifications.length === 0) suggestions.push('Consider pursuing industry-standard certifications in your core stack');
  if (projects.length < 2) suggestions.push('Build production-grade full-stack applications with persistent databases');
  if (internships.length === 0 && experience.length === 0) suggestions.push('Seek out internships or open-source contributions to gain practical experience');

  let readinessScore = 40;
  readinessScore += Math.min(25, extractedSkills.length * 2.5);
  if (education.length > 0) readinessScore += 10;
  if (projects.length > 0) readinessScore += Math.min(15, projects.length * 5);
  if (experience.length > 0 || internships.length > 0) readinessScore += 10;
  if (certifications.length > 0) readinessScore += 5;
  readinessScore = Math.min(95, Math.round(readinessScore));

  const rawExtracted = {
    name: extractedName,
    email: emailMatch ? emailMatch[0] : '',
    phone: phoneMatch ? phoneMatch[0] : '',
    location: locationStr || '',
    contactInfo: {
      linkedin: linkedinMatch ? linkedinMatch[0] : '',
      github: githubMatch ? githubMatch[0] : '',
      portfolio: portfolioMatch ? portfolioMatch[0] : '',
    },
    skills: extractedSkills,
    education,
    projects,
    experience,
    internships,
    certifications,
    achievements,
    additionalInfo,
  };

  // Normalize and deduplicate semantic entities against document evidence
  const normalizedExtracted = semanticNormalizeAndDeduplicate(rawExtracted, text);

  return {
    extractedData: normalizedExtracted,
    analysis: {
      summary: `${extractedName} is a qualified professional with demonstrated skills in ${extractedSkills.slice(0, 5).join(', ') || 'technical competencies'}. ${projects.length > 0 ? `Portfolio highlights ${projects.length} key projects.` : ''}`,
      technicalSkills: extractedSkills,
      projectsSummary: projects.length > 0 ? `${projects.length} project(s) documented.` : 'Not mentioned in uploaded resume.',
      educationSummary: normalizedExtracted.education.length > 0 ? `${normalizedExtracted.education[0].degree} from ${normalizedExtracted.education[0].institution}.` : 'Not mentioned in uploaded resume.',
      experienceSummary: normalizedExtracted.internships.length > 0 || normalizedExtracted.experience.length > 0 ? 'Experience documented.' : 'Not mentioned in uploaded resume.',
      strengths,
      improvementSuggestions: suggestions,
      careerReadinessScore: readinessScore,
    },
  };
}

/**
 * Generate fully dynamic, unified AI career-development recommendations using Gemini.
 * Directly links: Recommended Learning Topics -> Suggested Portfolio Projects -> Curated Documentation.
 */
async function generateSkillGapRecommendationsWithGemini({
  candidateSkills = [],
  missingSkills = [],
  activeJobs = [],
  extractedProjects = [],
  extractedExperience = [],
  extractedInternships = [],
  extractedEducation = [],
  extractedCertifications = [],
}) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here') return null;

  try {
    const prompt = `
You are a Principal AI Career Development Strategist and Technical Recruiter for Talentflow.
Analyze this candidate's verified profile against active market job openings in Talentflow.

CANDIDATE'S VERIFIED PROFILE:
- Demonstrated Technical Skills: ${JSON.stringify(candidateSkills)}
- Documented Projects: ${JSON.stringify(extractedProjects.map((p) => ({ title: p.title, tech: p.technologies })))}
- Experience & Internships: ${JSON.stringify([...extractedExperience, ...extractedInternships].map((e) => ({ role: e.role, company: e.company, tech: e.technologies })))}
- Education: ${JSON.stringify(extractedEducation.map((e) => ({ degree: e.degree, branch: e.branch })))}
- Certifications: ${JSON.stringify(extractedCertifications.map((c) => c.name))}

ACTIVE PUBLISHED JOB REQUISITIONS:
${JSON.stringify(activeJobs.slice(0, 6).map((j) => ({ title: j.title, company: j.company, requiredSkills: j.requiredSkills, preferredSkills: j.preferredSkills })))}

IDENTIFIED SKILL GAPS (Skills required/preferred by active jobs but not demonstrated on resume):
${JSON.stringify(missingSkills)}

REQUIREMENTS FOR CAREER ROADMAP:
1. Recommended Learning Topics:
   Generate 3 to 5 prioritized learning topics addressing actual gaps.
   Classify each by category: "essential" (strictly required for top roles), "high_value" (frequently preferred), or "optional_advanced" (distinguishes top candidates).
   Provide:
   - skill: Technology or concept name
   - category: "essential" | "high_value" | "optional_advanced"
   - priorityBadge: "Essential" | "Recommended" | "Optional"
   - shortExplanation: Exactly 1 concise sentence summarizing what the candidate will learn and its core purpose.
   - targetJobRoles: Array of 1 to 3 relevant target job roles from active requisitions (e.g. ["Backend Developer", "Full Stack Developer"]).
   - whatCandidateKnows: Demonstrated foundation based on verified resume items.
   - whatKnowledgeIsMissing: Target knowledge gap to bridge.
   - suggestedSequence: Practical chronological sequence (Step 1 -> Step 2 -> Step 3).
   - impactOnReadiness: How learning this skill boosts job readiness and hireability.
   Do NOT recommend skills the candidate already demonstrated!
2. Suggested Portfolio Projects:
   Generate 2 to 3 creative, production-grade project proposals addressing the recommended topics.
   Provide:
   - title: Clear, compelling project name
   - shortDescription: 1 to 2 sentence overview of what the project builds
   - technologiesRequired: Array of 3 to 5 core technologies/tools
   - skillsDemonstrated: Array of 2 to 4 practical competencies proven
   - difficulty: "Beginner" | "Intermediate" | "Advanced"
   - problemSolved: Real-world problem or operational workflow addressed
   - mainFeatures: Array of 3 to 5 key features/endpoints
   - implementationApproach: Practical architectural and implementation approach
   - skillsDeveloped: Concrete capabilities acquired
   - relevance: How this project directly demonstrates the candidate's target skill gaps
3. Curated Learning Resources:
   Provide 3 to 5 genuine, authoritative learning resources matching the recommended learning topics.
   Prefer official documentation and authoritative standards (e.g. MDN Web Docs, Node.js Docs, Python Docs, Docker Docs, React Docs, Kubernetes Docs, GAAP/IIA/AICPA standards).
   Provide:
   - skill: Specific skill name
   - title: Authoritative resource or documentation title
   - provider: Official organization or platform (e.g. Mozilla Developer Network, OpenJS Foundation, Python Software Foundation, Docker Inc.)
   - url: Canonical documentation URL
   - shortOutcome: 1 sentence summarizing the practical takeaway
   - whyAddressesGap: 1 sentence explaining why this resource resolves the candidate's gap

Respond ONLY with valid JSON matching this schema:
{
  "recommendedLearningTopics": [
    {
      "skill": "Skill name",
      "category": "essential",
      "priorityBadge": "Essential",
      "shortExplanation": "One clear sentence explaining the skill and core objective.",
      "targetJobRoles": ["Target Role 1", "Target Role 2"],
      "whatCandidateKnows": "Demonstrated foundation from resume",
      "whatKnowledgeIsMissing": "Target knowledge gap",
      "suggestedSequence": "Step 1: Core concepts -> Step 2: Implementation -> Step 3: Production hardening",
      "impactOnReadiness": "How this strengthens candidate qualification for target roles"
    }
  ],
  "suggestedProjects": [
    {
      "title": "Project Title",
      "shortDescription": "One to two sentence overview of what this application does.",
      "technologiesRequired": ["Tech 1", "Tech 2", "Tech 3"],
      "skillsDemonstrated": ["Skill 1", "Skill 2"],
      "difficulty": "Intermediate",
      "problemSolved": "Real-world problem statement",
      "mainFeatures": ["Feature 1", "Feature 2", "Feature 3"],
      "implementationApproach": "Step-by-step engineering approach",
      "skillsDeveloped": "Specific hands-on proficiencies built",
      "relevance": "Why this addresses the candidate's identified skill gaps"
    }
  ],
  "learningResources": [
    {
      "skill": "Skill name",
      "title": "Official Guide / Documentation Title",
      "provider": "MDN Web Docs / Official Documentation",
      "url": "https://...",
      "shortOutcome": "Practical capability gained from this resource",
      "whyAddressesGap": "Why this specifically resolves the candidate's skill gap"
    }
  ]
}
`;

    const models = ['gemini-3.1-flash-lite', 'gemini-flash-lite-latest', 'gemini-3.8-flash', 'gemini-flash-latest'];
    for (const model of models) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey.trim()}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { responseMimeType: 'application/json' },
            }),
            signal: AbortSignal.timeout(15000),
          }
        );

        if (response.ok) {
          const result = await response.json();
          const content = result.candidates?.[0]?.content?.parts?.[0]?.text;
          if (content) {
            const parsed = cleanJsonResponse(content);
            if (
              parsed &&
              parsed.recommendedLearningTopics &&
              parsed.suggestedProjects &&
              parsed.learningResources
            ) {
              parsed.recommendedLearningTopics = parsed.recommendedLearningTopics.map((t) => ({
                ...t,
                priorityBadge: t.priorityBadge || (t.category === 'essential' ? 'Essential' : t.category === 'high_value' ? 'Recommended' : 'Optional'),
                shortExplanation: t.shortExplanation || t.whyRecommended || `Master core ${t.skill} concepts and production best practices.`,
                whyRecommended: t.whyRecommended || t.shortExplanation || `Recommended to strengthen capabilities in ${t.skill}.`,
                targetJobRoles: Array.isArray(t.targetJobRoles) && t.targetJobRoles.length > 0 ? t.targetJobRoles : ['Full Stack Developer', 'Software Engineer'],
                suggestedSequence: t.suggestedSequence || t.learningSequence || 'Step 1: Core Fundamentals -> Step 2: Practical Implementation -> Step 3: Production Hardening',
                learningSequence: t.learningSequence || t.suggestedSequence || 'Step 1: Core Fundamentals -> Step 2: Practical Implementation -> Step 3: Production Hardening',
                impactOnReadiness: t.impactOnReadiness || t.impactOnEligibility || 'Enhances qualifications for active market openings.',
                impactOnEligibility: t.impactOnEligibility || t.impactOnReadiness || 'Enhances qualifications for active market openings.',
              }));

              parsed.suggestedProjects = parsed.suggestedProjects.map((p) => ({
                ...p,
                shortDescription: p.shortDescription || p.description || `Build a practical application applying ${p.title}.`,
                description: p.description || p.shortDescription || `Build a practical application applying ${p.title}.`,
                difficulty: p.difficulty || 'Intermediate',
                problemSolved: p.problemSolved || 'Solves workflow automation and operational data requirements.',
                mainFeatures: Array.isArray(p.mainFeatures) && p.mainFeatures.length > 0 ? p.mainFeatures : ['Core workflow engine', 'Data validation and persistence', 'RESTful integration APIs'],
                implementationApproach: p.implementationApproach || 'Modular component-based architecture with structured database integration.',
                skillsDeveloped: p.skillsDeveloped || p.additionalSkillsDeveloped || (p.skillsDemonstrated || []).join(', ') || 'System design and API development',
                relevance: p.relevance || 'Directly exercises key technologies from recommended learning topics.',
              }));

              parsed.learningResources = parsed.learningResources.map((res) => {
                const normSkill = (res.skill || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                if (VERIFIED_DOCS[normSkill]) {
                  return {
                    ...res,
                    provider: VERIFIED_DOCS[normSkill].provider,
                    url: VERIFIED_DOCS[normSkill].url,
                    title: res.title || VERIFIED_DOCS[normSkill].title,
                    shortOutcome: res.shortOutcome || res.whatCandidateWillLearn || 'Master official API specifications and design patterns.',
                    whyAddressesGap: res.whyAddressesGap || res.whyRecommended || res.gapAddressed || 'Official source of truth directly addressing knowledge gaps.',
                  };
                }
                let validUrl = res.url;
                if (!validUrl || !validUrl.startsWith('http')) {
                  validUrl = `https://developer.mozilla.org/en-US/search?q=${encodeURIComponent(res.skill || 'programming')}`;
                }
                return {
                  ...res,
                  url: validUrl,
                  shortOutcome: res.shortOutcome || res.whatCandidateWillLearn || 'Master official specifications and architectural patterns.',
                  whyAddressesGap: res.whyAddressesGap || res.whyRecommended || res.gapAddressed || 'Directly addresses identified technical skill gaps.',
                };
              });

              parsed._source = 'gemini';
              parsed._model = model;
              parsed._timestamp = new Date();
              return parsed;
            }
          }
        }
      } catch (innerErr) {
        // try next model
      }
    }
  } catch (err) {
    console.warn('Gemini skill gap recommendations failed:', err.message);
  }
  return null;
}

/**
 * Deterministic evidence-based recruiter job fit evaluation
 */
function generateDeterministicRecruiterFit(candidateName, skills, experience, projects, education, requiredSkills, preferredSkills, jobTitle, company) {
  const normSkills = (skills || []).map((s) => String(s).toLowerCase().trim());
  const allReqs = [
    ...(requiredSkills || []).map((r) => ({ name: r, isRequired: true })),
    ...(preferredSkills || []).map((p) => ({ name: p, isRequired: false })),
  ];

  const skillsEvidenceTable = allReqs.map(({ name, isRequired }) => {
    const cleanName = String(name).toLowerCase().trim();
    // Check direct skill match
    const directMatch = normSkills.some((s) => s === cleanName || s.includes(cleanName) || cleanName.includes(s));
    
    // Check project context
    let snippet = '';
    for (const proj of projects || []) {
      const pText = `${proj.title || ''} ${(proj.techStack || []).join(' ')} ${proj.description || ''}`.toLowerCase();
      if (pText.includes(cleanName)) {
        snippet = `Demonstrated in project "${proj.title || 'Project'}": ${(proj.description || '').slice(0, 100)}`;
        break;
      }
    }
    // Check experience context
    if (!snippet) {
      for (const exp of experience || []) {
        const eText = `${exp.title || ''} ${exp.company || ''} ${(exp.responsibilities || []).join(' ')}`.toLowerCase();
        if (eText.includes(cleanName)) {
          snippet = `Utilized at ${exp.company || 'role'} as ${exp.title || 'Engineer'}`;
          break;
        }
      }
    }

    const evidenced = directMatch || Boolean(snippet);
    return {
      requirement: name,
      isRequired,
      evidencedInResume: evidenced,
      evidenceSnippet: evidenced ? (snippet || `Explicitly listed in verified technical competencies (${name})`) : 'Not evidenced in submitted resume',
      confidence: evidenced ? (snippet ? 'High' : 'Medium') : 'None',
    };
  });

  const evidencedReqs = skillsEvidenceTable.filter((r) => r.evidencedInResume);
  const unevidencedReqs = skillsEvidenceTable.filter((r) => !r.evidencedInResume);
  const matchRatio = skillsEvidenceTable.length > 0 ? Math.round((evidencedReqs.length / skillsEvidenceTable.length) * 100) : 75;

  const strengths = evidencedReqs.slice(0, 4).map((r) => ({
    title: `Validated Competency in ${r.requirement}`,
    explanation: `Candidate demonstrates verified practical capability in ${r.requirement}, aligning with the core requirements of ${jobTitle}.`,
    evidencedItem: r.evidenceSnippet,
  }));

  if (education && education.length > 0) {
    strengths.push({
      title: `Academic Foundation: ${education[0].degree || 'Degree'}`,
      explanation: `Graduated from ${education[0].institution || 'University'}${education[0].cgpa ? ` with GPA ${education[0].cgpa}` : ''}, supporting analytical foundations.`,
      evidencedItem: `${education[0].degree} — ${education[0].institution}`,
    });
  }

  const unmetOrWeakRequirements = unevidencedReqs.map((r) => ({
    requirement: r.requirement,
    impact: r.isRequired ? `Core prerequisite for ${jobTitle}; requires probing during technical assessment.` : 'Desirable capability that can be acquired on the job.',
    recommendation: `Assess candidate's conceptual familiarity with ${r.requirement} and capacity to cross-train.`,
  }));

  // Generate tailored technical questions based on requirements
  const suggestedTechnicalQuestions = allReqs.slice(0, 3).map((r) => ({
    question: `Can you walk us through how you have applied ${r.name} in a production environment or complex project, and how you handled edge cases or performance bottlenecks?`,
    targetSkill: r.name,
    whatToListenFor: `Clear articulation of architectural trade-offs, state management/concurrency, and defensive error handling with ${r.name}.`,
  }));

  // Generate behavioral questions
  const suggestedBehavioralQuestions = [
    {
      question: `Describe a situation where a critical project deadline or deliverable was at risk. How did you prioritize tasks and communicate with stakeholders?`,
      focusArea: 'Ownership & Time Management',
      whatToListenFor: 'Proactive communication, realistic scope management, and high personal accountability.',
    },
    {
      question: `Tell us about a time you received constructive feedback on your code or design during a peer review. How did you handle it?`,
      focusArea: 'Collaboration & Continuous Improvement',
      whatToListenFor: 'Humility, focus on code quality over ego, and eagerness to adopt best engineering practices.',
    },
  ];

  return {
    summary: `${candidateName} exhibits ${matchRatio >= 80 ? 'a strong' : matchRatio >= 60 ? 'a competitive' : 'a foundational'} match for the ${jobTitle} position at ${company}, evidencing ${evidencedReqs.length} of ${skillsEvidenceTable.length} evaluated technical requirements with practical project demonstrations.`,
    fitLevel: matchRatio >= 80 ? 'High' : matchRatio >= 60 ? 'Moderate' : 'Developing',
    skillsEvidenceTable,
    strengths,
    unmetOrWeakRequirements,
    suggestedTechnicalQuestions,
    suggestedBehavioralQuestions,
    source: 'deterministic-engine',
  };
}

/**
 * Intelligent Recruiter AI Job Fit Analysis
 * Compares exact candidate resume snapshot against the target job requisition.
 */
async function generateRecruiterJobFitAnalysis(resumeSnapshot, job) {
  const extracted = resumeSnapshot?.extractedData || {};
  const skills = extracted.skills || [];
  const candidateName = extracted.name || 'Candidate';
  const experience = extracted.experience || [];
  const projects = extracted.projects || [];
  const education = extracted.education || [];

  const requiredSkills = job?.requiredSkills || [];
  const preferredSkills = job?.preferredSkills || [];
  const jobTitle = job?.title || 'Open Position';
  const company = job?.company || 'Company';

  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey && apiKey.trim() && apiKey !== 'your_gemini_api_key_here') {
    try {
      const prompt = `You are a Senior Technical Recruiter and Engineering Hiring Manager evaluating a candidate for "${jobTitle}" at "${company}".
Required Skills: ${JSON.stringify(requiredSkills)}
Preferred Skills: ${JSON.stringify(preferredSkills)}
Department: ${job?.department || 'Engineering'}

Candidate Data:
Name: ${candidateName}
Skills: ${JSON.stringify(skills)}
Experience: ${JSON.stringify((experience || []).map((e) => ({ title: e.title, company: e.company, duration: e.duration, responsibilities: e.responsibilities })))}
Projects: ${JSON.stringify((projects || []).map((p) => ({ title: p.title, techStack: p.techStack, description: p.description })))}
Education: ${JSON.stringify((education || []).map((ed) => ({ degree: ed.degree, institution: ed.institution, year: ed.year })))}

Produce a rigorous hiring analysis. Return ONLY a valid JSON object matching:
{
  "summary": "2-3 sentences evaluating qualification and role alignment",
  "fitLevel": "High" | "Moderate" | "Developing",
  "skillsEvidenceTable": [
    {
      "requirement": "Skill name",
      "isRequired": true,
      "evidencedInResume": true,
      "evidenceSnippet": "Quote or context from resume",
      "confidence": "High" | "Medium" | "Low" | "None"
    }
  ],
  "strengths": [
    {
      "title": "Strength title",
      "explanation": "Why this benefits the role",
      "evidencedItem": "Evidence from resume"
    }
  ],
  "unmetOrWeakRequirements": [
    {
      "requirement": "Missing skill",
      "impact": "Impact on job duties",
      "recommendation": "Interview assessment tip"
    }
  ],
  "suggestedTechnicalQuestions": [
    {
      "question": "Probing technical question",
      "targetSkill": "Skill",
      "whatToListenFor": "Expected engineering insights"
    }
  ],
  "suggestedBehavioralQuestions": [
    {
      "question": "Behavioral question",
      "focusArea": "Collaboration / Ownership",
      "whatToListenFor": "Positive indicators"
    }
  ]
}`;

      const models = ['gemini-3.1-flash-lite', 'gemini-flash-lite-latest', 'gemini-3.8-flash', 'gemini-flash-latest'];
      for (const model of models) {
        try {
          const resp = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey.trim()}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: { responseMimeType: 'application/json' },
              }),
              signal: AbortSignal.timeout(15000),
            }
          );
          if (resp.ok) {
            const data = await resp.json();
            const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (text) {
              const parsed = cleanJsonResponse(text);
              if (parsed && Array.isArray(parsed.skillsEvidenceTable) && Array.isArray(parsed.strengths)) {
                parsed.source = 'LIVE_GEMINI';
                parsed.model = model;
                parsed.generatedAt = new Date();
                return parsed;
              }
            }
          }
        } catch (mErr) {
          // continue to next model
        }
      }
    } catch (err) {
      console.warn('Gemini recruiter fit generation failed, falling back to deterministic:', err.message);
    }
  }

  const fallback = generateDeterministicRecruiterFit(candidateName, skills, experience, projects, education, requiredSkills, preferredSkills, jobTitle, company);
  fallback.source = 'DETERMINISTIC_FALLBACK';
  fallback.generatedAt = new Date();
  return fallback;
}

/**
 * Generates curated, authoritative learning resources using Gemini API
 * for skills identified as missing during candidate evaluation.
 * Returns structured learning links from MDN Web Docs, official documentation, etc.
 */
async function generateRejectionLearningResources(missingSkills = [], targetJobTitle = 'Open Position', company = '') {
  if (!Array.isArray(missingSkills) || missingSkills.length === 0) {
    return { resources: [], source: 'empty' };
  }

  const apiKey = process.env.GEMINI_API_KEY;
  const models = ['gemini-3.1-flash-lite', 'gemini-flash-lite-latest', 'gemini-3.8-flash', 'gemini-flash-latest'];

  if (apiKey && apiKey.trim() && apiKey !== 'your_gemini_api_key_here') {
    try {
      const prompt = `You are a Senior Technical Recruiter and Career Mentor. A candidate was not selected for the role "${targetJobTitle}" because they lack evidence for the following required skills:
${JSON.stringify(missingSkills)}

Recommend 1-2 authoritative, official, high-quality learning resources (preferring MDN Web Docs for web technologies, official language/framework docs, or well-known learning portals like freeCodeCamp) for each skill.

Return ONLY a JSON object matching this schema:
{
  "resources": [
    {
      "skill": "Skill name",
      "title": "Clear resource title",
      "url": "Direct https:// URL to MDN or official documentation",
      "provider": "MDN Web Docs" | "Official Docs" | "freeCodeCamp" | "Provider Name",
      "summary": "1 sentence on what the candidate will learn to bridge this gap"
    }
  ]
}`;

      for (const model of models) {
        try {
          const resp = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey.trim()}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: { responseMimeType: 'application/json' },
              }),
              signal: AbortSignal.timeout(12000),
            }
          );
          if (resp.ok) {
            const data = await resp.json();
            const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (text) {
              const parsed = cleanJsonResponse(text);
              if (parsed && Array.isArray(parsed.resources) && parsed.resources.length > 0) {
                const validated = parsed.resources.map((item) => {
                  const norm = (item.skill || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                  if (VERIFIED_DOCS[norm]) {
                    return {
                      skill: item.skill,
                      title: VERIFIED_DOCS[norm].title,
                      url: VERIFIED_DOCS[norm].url,
                      provider: VERIFIED_DOCS[norm].provider,
                      summary: item.summary || `Official documentation for ${item.skill}.`,
                    };
                  }
                  let url = item.url;
                  if (!url || !url.startsWith('http')) {
                    url = `https://developer.mozilla.org/en-US/search?q=${encodeURIComponent(item.skill || 'web')}`;
                  }
                  return {
                    skill: item.skill,
                    title: item.title || `${item.skill} Documentation`,
                    url,
                    provider: item.provider || 'Official Documentation',
                    summary: item.summary || `Comprehensive guide for mastering ${item.skill}.`,
                  };
                });

                return {
                  resources: validated,
                  source: 'LIVE_GEMINI',
                  model,
                };
              }
            }
          }
        } catch (_) {}
      }
    } catch (err) {
      console.warn('Gemini rejection learning resources error:', err.message);
    }
  }

  // Fallback to verified catalog resources or fallback MDN links
  const fallbackResources = missingSkills.map((skill) => {
    const norm = skill.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (VERIFIED_DOCS[norm]) {
      return {
        skill,
        title: VERIFIED_DOCS[norm].title,
        url: VERIFIED_DOCS[norm].url,
        provider: VERIFIED_DOCS[norm].provider,
        summary: `Official developer guide and API documentation for ${skill}.`,
      };
    }
    return {
      skill,
      title: `${skill} Reference Guide (MDN)`,
      url: `https://developer.mozilla.org/en-US/search?q=${encodeURIComponent(skill)}`,
      provider: 'MDN Web Docs',
      summary: `In-depth documentation and practical code examples for ${skill}.`,
    };
  });

  return {
    resources: fallbackResources,
    source: 'DETERMINISTIC_FALLBACK',
    model: 'catalog-fallback',
  };
}

module.exports = {
  cleanJsonResponse,
  analyzeResumeWithGemini,
  generateHeuristicResumeAnalysis,
  generateSkillGapRecommendationsWithGemini,
  generateRecruiterJobFitAnalysis,
  generateRejectionLearningResources,
  VERIFIED_DOCS,
};
