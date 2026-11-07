const {
  semanticNormalizeAndDeduplicate,
  findCanonicalQualification,
  isAcademicDegree,
  isIssuingOrganization,
} = require('./services/ai/semanticClassifier');
const { generateHeuristicResumeAnalysis } = require('./services/ai/geminiResumeService');

console.log('============================================================');
console.log('COMPREHENSIVE COMPOSITE HEADER EXTRACTION & VERIFICATION SUITE');
console.log('============================================================\n');

let passCount = 0;
let failCount = 0;

function assert(condition, testName, details = '') {
  if (condition) {
    console.log(`✅ PASS: ${testName} ${details ? `(${details})` : ''}`);
    passCount++;
  } else {
    console.error(`❌ FAIL: ${testName} ${details ? `(${details})` : ''}`);
    failCount++;
  }
}

// -------------------------------------------------------------------------
// SUITE 1: CERTIFICATIONS & EDUCATION (Senior Auditor Profile)
// -------------------------------------------------------------------------
console.log('--- SUITE 1: CERTIFICATIONS & EDUCATION ---');
const text1 = `
David Keller
david.keller@example.com | (312) 555-0193 | Chicago, IL
CERTIFICATIONS & EDUCATION
Certified Public Accountant (CPA)
State Board of Accountancy | Active License
Certified Internal Auditor (CIA)
Institute of Internal Auditors (IIA)
Bachelor of Science in Accounting & Finance
University of Illinois | Graduated May 2021
Honors: Magna Cum Laude | GPA: 3.85/4.0
PROFESSIONAL EXPERIENCE
Senior Auditor at Grant Thornton LLP (2021 - Present)
Led Sarbanes-Oxley 404 audit evaluations.
CORE SKILLS
Internal Auditing, SOX Compliance, GAAP, Risk Assessment
`;

const res1 = generateHeuristicResumeAnalysis(text1, 'David Keller');
const edu1 = res1.extractedData.education;
const certs1 = res1.extractedData.certifications;

assert(certs1.some(c => /cpa/i.test(c.name)), 'CPA in certifications', certs1.map(c => c.name).join(', '));
assert(!edu1.some(e => /cpa/i.test(e.degree) || /cpa/i.test(e.institution)), 'CPA not in education');
assert(certs1.some(c => /cia/i.test(c.name)), 'CIA in certifications');
assert(!edu1.some(e => /cia/i.test(e.degree) || /cia/i.test(e.institution)), 'CIA not in education');
assert(edu1.some(e => /bachelor|accounting/i.test(e.degree)), 'Bachelor of Science in education');
assert(!certs1.some(c => /bachelor/i.test(c.name)), 'Bachelor of Science not in certs');
assert(edu1.some(e => /illinois/i.test(e.institution)), 'University of Illinois in education');
assert(!certs1.some(c => /illinois/i.test(c.name)), 'University of Illinois not in certs');
assert(!certs1.some(c => /state board of accountancy/i.test(c.name) && !/cpa/i.test(c.name)), 'State Board is not standalone cert');
assert(!certs1.some(c => /institute of internal auditors/i.test(c.name) && !/cia/i.test(c.name)), 'IIA is not standalone cert');
const cpaCert1 = certs1.find(c => /cpa/i.test(c.name));
assert(/state board|accountancy/i.test(cpaCert1?.issuer), 'CPA issuer correctly associated', cpaCert1?.issuer);
assert(/active/i.test(cpaCert1?.status), 'CPA license status correctly associated', cpaCert1?.status);
const deg1 = edu1.find(e => /bachelor|accounting/i.test(e.degree));
assert(/magna cum laude/i.test(deg1?.honors), 'Honors correctly attached to degree', deg1?.honors);
assert(deg1?.cgpa === 3.85, 'GPA correctly attached to degree', deg1?.cgpa);

// -------------------------------------------------------------------------
// SUITE 2: CERTIFICATIONS & ACTIVITIES (DevOps Cloud Profile)
// -------------------------------------------------------------------------
console.log('\n--- SUITE 2: CERTIFICATIONS & ACTIVITIES ---');
const text2 = `
Maya Patel
maya.patel@example.com | Bengaluru, India
CERTIFICATIONS & ACTIVITIES
AWS Certified Solutions Architect - Associate
Amazon Web Services | 2023
HashiCorp Certified: Terraform Associate
HashiCorp | 2022
Winner - Smart India Hackathon 2023 (Grand Finale First Prize)
Organized Cloud DevOps Meetup Bengaluru 2024
PROFESSIONAL EXPERIENCE
DevOps Engineer at CloudScale Systems (2022 - Present)
CORE SKILLS
AWS, Docker, Kubernetes, Terraform, CI/CD
`;

const res2 = generateHeuristicResumeAnalysis(text2, 'Maya Patel');
const certs2 = res2.extractedData.certifications;
const ach2 = res2.extractedData.achievements;

assert(certs2.some(c => /aws certified/i.test(c.name)), 'AWS cert in certifications');
assert(certs2.some(c => /terraform associate/i.test(c.name)), 'Terraform cert in certifications');
assert(!certs2.some(c => /hackathon|meetup/i.test(c.name)), 'Hackathons/activities not in certifications');
assert(ach2.some(a => /smart india hackathon/i.test(a.title)), 'Hackathon in achievements', ach2.map(a => a.title).join(' | '));
assert(ach2.some(a => /cloud devops meetup/i.test(a.title)), 'Meetup in achievements');

// -------------------------------------------------------------------------
// SUITE 3: EDUCATION & QUALIFICATIONS (Chartered Analyst Profile)
// -------------------------------------------------------------------------
console.log('\n--- SUITE 3: EDUCATION & QUALIFICATIONS ---');
const text3 = `
Vikram Sharma
vikram.sharma@example.com | Mumbai, India
EDUCATION & QUALIFICATIONS
Bachelor of Technology in Computer Science & Engineering
Indian Institute of Technology Bombay | Graduated 2022
Chartered Financial Analyst (CFA) Level II Candidate
CFA Institute
Honors: Dean's List | CGPA: 9.2/10
CORE SKILLS
Python, Financial Modeling, Algorithms, SQL
`;

const res3 = generateHeuristicResumeAnalysis(text3, 'Vikram Sharma');
const edu3 = res3.extractedData.education;
const certs3 = res3.extractedData.certifications;

assert(edu3.some(e => /bachelor|technology/i.test(e.degree)), 'B.Tech in education');
assert(edu3.some(e => /bombay/i.test(e.institution)), 'IIT Bombay in education');
assert(!certs3.some(c => /bachelor|technology/i.test(c.name)), 'B.Tech not in certs');
assert(certs3.some(c => /cfa|chartered financial analyst/i.test(c.name)), 'CFA in certifications');
assert(!edu3.some(e => /cfa|chartered financial analyst/i.test(e.degree)), 'CFA not in education');

// -------------------------------------------------------------------------
// SUITE 4: ENSURE NO INFORMATION INVENTION
// -------------------------------------------------------------------------
console.log('\n--- SUITE 4: ENSURE NO INFORMATION INVENTION ---');
const minimalText = `
Rohan Verma
rohan.verma@example.com
CORE SKILLS
JavaScript, React, Node.js
`;

const resMinimal = generateHeuristicResumeAnalysis(minimalText, 'Rohan Verma');
assert(resMinimal.extractedData.education.length === 0, 'No invented education when absent');
assert(resMinimal.extractedData.certifications.length === 0, 'No invented certifications when absent');
assert(resMinimal.extractedData.projects.length === 0, 'No invented projects when absent');
assert(resMinimal.extractedData.experience.length === 0, 'No invented experience when absent');
assert(resMinimal.extractedData.achievements.length === 0, 'No invented achievements when absent');

console.log('\n============================================================');
console.log(`TOTAL SUITE RESULTS: ${passCount} PASSED, ${failCount} FAILED`);
console.log('============================================================');

if (failCount > 0) {
  process.exit(1);
}
