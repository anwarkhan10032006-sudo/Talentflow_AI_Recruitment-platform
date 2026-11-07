/**
 * Talentflow ATS Matching & Eligibility Engine
 * Transparent weighted evaluation across 7 criteria:
 *  - Required technical skills: 35%
 *  - Education: 15%
 *  - Projects: 15%
 *  - Experience: 10%
 *  - Eligibility: 15%
 *  - Certifications: 5%
 *  - Additional skills: 5%
 */

// Helper to normalize skill strings (lowercase, alphanumeric)
function normalize(str) {
  if (!str) return '';
  return str.toLowerCase().replace(/[^a-z0-9+#]/g, '').trim();
}

// Skill alias map for better matching across equivalent names
const SKILL_ALIASES = {
  'restapi': ['restapis', 'restful', 'restfulapi', 'restfulapis', 'rest'],
  'nodejs': ['node', 'nodejsnodejs'],
  'reactjs': ['react', 'reactjsreactjs'],
  'vuejs': ['vue'],
  'javascript': ['js', 'es6', 'es2015', 'ecmascript'],
  'typescript': ['ts'],
  'postgresql': ['postgres'],
  'mongodb': ['mongo'],
  'expressjs': ['express'],
  'nextjs': ['next'],
  'cpp': ['c', 'cplusplus'],
  'csharp': ['c#', 'dotnet'],
  'machinelearning': ['ml'],
  'deeplearning': ['dl'],
  'artificialintelligence': ['ai'],
  'naturallanguageprocessing': ['nlp'],
  'amazonwebservices': ['aws'],
  'googlecloudplatform': ['gcp'],
  'kubernetes': ['k8s', 'kubernetesadministration', 'kube'],
  'cpa': ['certifiedpublicaccountant'],
  'cia': ['certifiedinternalauditor'],
  'internalaudit': ['internalauditing', 'audit', 'auditing', 'internalauditor'],
  'accounting': ['financialaccounting', 'gaap', 'accountancy'],
  'soxcompliance': ['sox', 'sarbanesoxley', 'internalcontrols'],
  'riskassessment': ['riskmanagement', 'erm', 'enterpriseriskmanagement'],
  'continuousauditing': ['continuousmonitoring', 'auditdataanalytics', 'automatedauditing'],
  'financialreporting': ['financialreports', 'gaapreporting', 'secfiling'],
  'cicd': ['ci', 'cd', 'continuousintegration', 'continuousdeployment'],
  'oop': ['objectoriented', 'objectoriented programming'],
  'datastructures': ['dsa', 'datastructuresandalgorithms'],
  'tailwindcss': ['tailwind'],
  'html5': ['html'],
  'css3': ['css'],
};

// Check if two normalized skills are equivalent
function skillsMatch(candidateNorm, jobNorm) {
  if (!candidateNorm || !jobNorm) return false;
  if (candidateNorm === jobNorm) return true;

  // Check aliases: exact match within alias group
  for (const [key, aliases] of Object.entries(SKILL_ALIASES)) {
    const group = [key, ...aliases];
    if (group.includes(candidateNorm) && group.includes(jobNorm)) return true;
  }

  // Strict substring matching: ONLY allow when BOTH tokens are significant (>= 4 characters)
  // Never allow single-letter or 2-3 char tokens (e.g. 'c', 'js', 'ai') to match via substring
  if (candidateNorm.length >= 4 && jobNorm.length >= 4) {
    if (candidateNorm.startsWith(jobNorm) || jobNorm.startsWith(candidateNorm)) return true;
    if (candidateNorm.endsWith(jobNorm) || jobNorm.endsWith(candidateNorm)) return true;
    if (candidateNorm.includes(jobNorm) || jobNorm.includes(candidateNorm)) {
      // Must not match arbitrary substrings if length difference is massive unless common compound
      const minLen = Math.min(candidateNorm.length, jobNorm.length);
      const maxLen = Math.max(candidateNorm.length, jobNorm.length);
      if (maxLen - minLen <= 8) return true;
    }
  }

  return false;
}

/**
 * Calculate total years of experience from active resume and candidate profile
 */
function calculateExperienceYears(resume, candidate = null) {
  let maxExp = 0;

  // Baseline from candidateProfile if recorded
  if (candidate?.candidateProfile?.experienceYears) {
    maxExp = Math.max(maxExp, Number(candidate.candidateProfile.experienceYears) || 0);
  }

  if (!resume) return maxExp;

  const rawText = resume.rawText || '';

  // 1. Check explicit text statements (e.g. "with over 6 years of experience", "6+ years of experience")
  const expRegexPatterns = [
    /(?:over|more than|at least|\+)?\s*(\d+(?:\.\d+)?)\s*\+?\s*years?\s*(?:of)?\s*(?:relevant|professional|hands-on|industry|work)?\s*experience/i,
    /(\d+(?:\.\d+)?)\s*\+?\s*years?\s*(?:in|as|of)/i,
    /experience[:\s]+(\d+(?:\.\d+)?)\s*\+?\s*years?/i,
  ];
  for (const pat of expRegexPatterns) {
    const match = rawText.match(pat);
    if (match && match[1]) {
      const yrs = parseFloat(match[1]);
      if (yrs > 0 && yrs < 60) {
        maxExp = Math.max(maxExp, yrs);
      }
    }
  }

  // 2. Calculate from extracted experience entries (dates / durations)
  const expItems = resume.extractedData?.experience || [];
  let calculatedYearsFromDates = 0;

  for (const item of expItems) {
    const durStr = `${item.duration || ''} ${item.startDate || ''} ${item.endDate || ''} ${item.sourceEvidence || ''}`;
    // Look for year spans e.g. "2021 – Present" or "2018 – 2021"
    const yearRangeMatch = durStr.match(/\b(20\d{2})\b\s*[-–—to]+\s*\b(20\d{2}|present|current)\b/i);
    if (yearRangeMatch) {
      const startYear = parseInt(yearRangeMatch[1], 10);
      const endYear = /present|current/i.test(yearRangeMatch[2]) ? new Date().getFullYear() : parseInt(yearRangeMatch[2], 10);
      const diff = Math.max(0, endYear - startYear);
      calculatedYearsFromDates += diff;
    }
  }

  if (calculatedYearsFromDates > 0) {
    maxExp = Math.max(maxExp, calculatedYearsFromDates);
  } else if (expItems.length > 0) {
    // If distinct experience records exist, give credit for roles
    maxExp = Math.max(maxExp, expItems.length);
  }

  return maxExp;
}

/**
 * Check candidate eligibility against job requirements
 * Crucial rule: Missing information must be labelled "Not Provided".
 * Do NOT automatically classify missing info as failure.
 */
/**
 * Resolves candidate educational record with absolute truth:
 * If an active resume is provided, strictly use resume-extracted education!
 * Do NOT fall back to profile CGPA if the uploaded resume does not contain academic grade info.
 */
function getCandidateEducation(candidate, resume) {
  if (resume) {
    const resumeEdu = (resume?.extractedData?.education && resume.extractedData.education[0]) || null;
    const hasResumeGrade = resumeEdu?.cgpa !== null && resumeEdu?.cgpa !== undefined && resumeEdu?.cgpa > 0;
    const hasRawGrade = Boolean(resumeEdu?.rawAcademicGrade);
    const scale = resumeEdu?.gradingScale || (hasResumeGrade && resumeEdu?.cgpa <= 4.0 ? '4.0' : hasResumeGrade ? '10.0' : '');

    return {
      institution: resumeEdu?.institution || '',
      degree: resumeEdu?.degree || '',
      branch: resumeEdu?.branch || '',
      cgpa: hasResumeGrade ? resumeEdu.cgpa : null,
      gpa: resumeEdu?.gpa ?? (hasResumeGrade && resumeEdu?.cgpa <= 4.0 ? resumeEdu.cgpa : null),
      percentage: resumeEdu?.percentage ?? null,
      gradingScale: scale,
      academicStatus: resumeEdu?.academicStatus || (hasResumeGrade || hasRawGrade ? 'provided' : 'not_provided'),
      rawAcademicGrade: resumeEdu?.rawAcademicGrade || (hasResumeGrade ? `${resumeEdu.cgpa}/${scale || '10.0'}` : ''),
      backlogs: candidate?.candidateProfile?.education?.backlogs ?? 0,
      source: 'resume',
    };
  }

  const cProfileEdu = candidate?.candidateProfile?.education || {};
  const hasProfileGrade = Boolean(cProfileEdu.cgpa && cProfileEdu.cgpa > 0);
  const pScale = hasProfileGrade ? (cProfileEdu.cgpa <= 4.0 ? '4.0' : '10.0') : '';

  return {
    institution: cProfileEdu.institution || '',
    degree: cProfileEdu.degree || '',
    branch: cProfileEdu.branch || '',
    cgpa: hasProfileGrade ? cProfileEdu.cgpa : null,
    gpa: hasProfileGrade && cProfileEdu.cgpa <= 4.0 ? cProfileEdu.cgpa : null,
    percentage: null,
    gradingScale: pScale,
    academicStatus: hasProfileGrade ? 'provided' : 'not_provided',
    rawAcademicGrade: hasProfileGrade ? `${cProfileEdu.cgpa}/${pScale}` : '',
    backlogs: cProfileEdu.backlogs ?? 0,
    source: 'profile',
  };
}

/**
 * Technical Skill Match Calculator (Independent of CGPA)
 * Formula: (matchedRequiredSkills / totalRequiredSkills) * 100
 */
function calculateSkillMatch(jobRequiredSkills = [], candidateSkillsNorm = []) {
  const reqSkills = Array.isArray(jobRequiredSkills) ? jobRequiredSkills : [];
  if (reqSkills.length === 0) {
    return {
      percentage: 100,
      matchedSkills: [],
      missingSkills: [],
    };
  }

  const matchedSkills = [];
  const missingSkills = [];

  reqSkills.forEach((skill) => {
    const sNorm = normalize(skill);
    if (candidateSkillsNorm.some((cs) => skillsMatch(cs, sNorm))) {
      matchedSkills.push(skill);
    } else {
      missingSkills.push(skill);
    }
  });

  const percentage = Math.round((matchedSkills.length / reqSkills.length) * 100);
  return {
    percentage,
    matchedSkills,
    missingSkills,
  };
}

/**
 * Academic Screening Evaluator (Scale-Aware, Recruiter-Side Filter)
 * Evaluates CGPA/GPA across standard scales (10.0, 4.0, 100%)
 * NEVER blocks job applications.
 */
function evaluateAcademicScreening(candidate, job, resume = null, skillMatchPercentage = 0) {
  const edu = getCandidateEducation(candidate, resume);
  const minCGPA = Number(job?.minCGPA) || 0;
  const jobScale = job?.cgpaScale || '10.0';
  const mode = job?.cgpaRequirementMode || 'preferred'; // 'required' | 'preferred' | 'not_required'

  const candidateGrade = edu.cgpa !== null ? edu.cgpa : (edu.percentage ? edu.percentage : edu.gpa);
  const candidateScale = edu.gradingScale || (candidateGrade && candidateGrade <= 4.0 ? '4.0' : candidateGrade ? '10.0' : '');
  const rawGrade = edu.rawAcademicGrade || (candidateGrade ? `${candidateGrade}/${candidateScale}` : '');

  // Case 1: Job does not require CGPA
  if (mode === 'not_required' || minCGPA <= 0) {
    return {
      cgpaValue: candidateGrade,
      cgpaScale: candidateScale || jobScale,
      rawAcademicGrade: rawGrade,
      cgpaStatus: edu.academicStatus,
      academicEligibilityStatus: 'Not Required',
      minimumRequiredCgpa: minCGPA,
      cgpaRequirementMode: mode,
      degree: edu.degree,
      branch: edu.branch,
      institution: edu.institution,
      message: `CGPA is not required for this position. Your technical skill match is ${skillMatchPercentage}%.`,
      recommendation: `Technical match is ${skillMatchPercentage}%. Position does not require an academic CGPA threshold.`,
    };
  }

  // Case 2: Candidate has no academic grade on resume
  if (edu.academicStatus === 'not_provided' || candidateGrade === null || candidateGrade === undefined) {
    const strengthLabel = skillMatchPercentage >= 70 ? 'Strong technical match' : skillMatchPercentage >= 50 ? 'Moderate technical match' : 'Technical competency match';
    return {
      cgpaValue: null,
      cgpaScale: jobScale,
      rawAcademicGrade: '',
      cgpaStatus: 'not_provided',
      academicEligibilityStatus: 'Not Provided',
      minimumRequiredCgpa: minCGPA,
      cgpaRequirementMode: mode,
      degree: edu.degree,
      branch: edu.branch,
      institution: edu.institution,
      message: `Your resume does not contain CGPA information. However, your skills match ${skillMatchPercentage}% of this job's required competencies. You can still apply.`,
      recommendation: `${strengthLabel} (${skillMatchPercentage}%). CGPA not mentioned in the submitted resume. Academic verification recommended.`,
    };
  }

  // Case 3: Academic grade needs verification (non-standard scale)
  if (edu.academicStatus === 'needs_verification') {
    return {
      cgpaValue: candidateGrade,
      cgpaScale: candidateScale || 'unknown',
      rawAcademicGrade: rawGrade,
      cgpaStatus: 'needs_verification',
      academicEligibilityStatus: 'Needs Verification',
      minimumRequiredCgpa: minCGPA,
      cgpaRequirementMode: mode,
      degree: edu.degree,
      branch: edu.branch,
      institution: edu.institution,
      message: `Your academic grade (${rawGrade || candidateGrade}) requires verification against the job's ${minCGPA}/${jobScale} criteria. You can still apply.`,
      recommendation: `Technical match is ${skillMatchPercentage}%. Academic grading scale (${rawGrade || candidateGrade}) requires verification against requisition standard.`,
    };
  }

  // Case 4: Scale-aware comparison between candidate scale and job scale
  let comparableValue = null;
  if (candidateScale === jobScale) {
    comparableValue = candidateGrade;
  } else if (candidateScale === '4.0' && jobScale === '10.0') {
    // Documented standard conversion: (gpa / 4.0) * 10
    comparableValue = (candidateGrade / 4.0) * 10;
  } else if (candidateScale === '100' && jobScale === '10.0') {
    // Standard percentage to 10-point scale: percentage / 10
    comparableValue = candidateGrade / 10;
  } else if (candidateScale === '10.0' && jobScale === '4.0') {
    // Standard 10-point to 4.0 scale: (cgpa / 10) * 4
    comparableValue = (candidateGrade / 10) * 4;
  }

  if (comparableValue !== null) {
    if (comparableValue >= minCGPA) {
      return {
        cgpaValue: candidateGrade,
        cgpaScale: candidateScale,
        rawAcademicGrade: rawGrade,
        cgpaStatus: 'provided',
        academicEligibilityStatus: 'Meets Requirement',
        minimumRequiredCgpa: minCGPA,
        cgpaRequirementMode: mode,
        degree: edu.degree,
        branch: edu.branch,
        institution: edu.institution,
        message: `Your CGPA meets the stated academic requirement. Your skill match is ${skillMatchPercentage}%.`,
        recommendation: `Technical match is ${skillMatchPercentage}%. Verified CGPA of ${rawGrade || `${candidateGrade}/${candidateScale}`} meets the job requirement of ${minCGPA}/${jobScale}.`,
      };
    } else {
      return {
        cgpaValue: candidateGrade,
        cgpaScale: candidateScale,
        rawAcademicGrade: rawGrade,
        cgpaStatus: 'provided',
        academicEligibilityStatus: 'Below Requirement',
        minimumRequiredCgpa: minCGPA,
        cgpaRequirementMode: mode,
        degree: edu.degree,
        branch: edu.branch,
        institution: edu.institution,
        message: `Your CGPA is ${rawGrade || `${candidateGrade}/${candidateScale}`}, while this position ${mode === 'required' ? 'requires' : 'prefers'} ${minCGPA}/${jobScale}. Your skills match ${skillMatchPercentage}% of the required competencies. You can still apply.`,
        recommendation: `Technical match is ${skillMatchPercentage}%. Verified CGPA of ${rawGrade || `${candidateGrade}/${candidateScale}`} is below the job ${mode === 'required' ? 'requirement' : 'preference'} of ${minCGPA}/${jobScale}.`,
      };
    }
  }

  // Fallback if conversion scale is uncertain
  return {
    cgpaValue: candidateGrade,
    cgpaScale: candidateScale || 'unknown',
    rawAcademicGrade: rawGrade,
    cgpaStatus: 'needs_verification',
    academicEligibilityStatus: 'Needs Verification',
    minimumRequiredCgpa: minCGPA,
    cgpaRequirementMode: mode,
    degree: edu.degree,
    branch: edu.branch,
    institution: edu.institution,
    message: `Your academic grade (${rawGrade || candidateGrade}) requires verification against the job's ${minCGPA}/${jobScale} criteria. You can still apply.`,
    recommendation: `Technical match is ${skillMatchPercentage}%. Academic grading scale (${rawGrade || candidateGrade}) requires verification against requisition standard.`,
  };
}

/**
 * Check candidate eligibility against job requirements
 * CRITICAL RULE: CGPA must NEVER block job applications!
 * Preserves non-academic criteria (eligibleBranches, maxBacklogs, minExperience).
 */
function checkEligibility(candidate, job, resume = null) {
  const eduRecord = getCandidateEducation(candidate, resume);

  const missingFields = [];
  const failures = [];
  const passes = [];

  // 1. Branch / Degree check
  if (job.eligibleBranches && job.eligibleBranches.length > 0) {
    const candidateDegreeOrBranch = `${eduRecord.branch} ${eduRecord.degree}`.trim();
    if (!candidateDegreeOrBranch) {
      missingFields.push('Educational Branch');
    } else {
      const branchNorm = candidateDegreeOrBranch.toLowerCase();
      const isBranchEligible = job.eligibleBranches.some(
        (b) => b.toLowerCase().includes('any') ||
               branchNorm.includes(b.toLowerCase()) ||
               b.toLowerCase().includes(branchNorm)
      );
      if (isBranchEligible) {
        passes.push(`Branch match: ${eduRecord.branch || eduRecord.degree}`);
      } else {
        failures.push(`Branch ${eduRecord.branch || eduRecord.degree} is not in eligible list (${job.eligibleBranches.join(', ')})`);
      }
    }
  }

  // 2. Backlog criteria
  if (job.maxBacklogs !== undefined && job.maxBacklogs !== null) {
    if (eduRecord.backlogs === undefined || eduRecord.backlogs === null) {
      missingFields.push('Current Backlogs Count');
    } else if (eduRecord.backlogs <= job.maxBacklogs) {
      passes.push(`Backlogs (${eduRecord.backlogs}) within acceptable limit (<= ${job.maxBacklogs})`);
    } else {
      failures.push(`Active backlogs (${eduRecord.backlogs}) exceeds allowable limit of ${job.maxBacklogs}`);
    }
  }

  // 3. Experience criteria
  if (job.minExperience > 0) {
    const candidateExp = calculateExperienceYears(resume, candidate);
    if (candidateExp >= job.minExperience) {
      passes.push(`Experience (${candidateExp} yrs) satisfies minimum ${job.minExperience} yrs`);
    } else if (candidateExp === 0 && (!resume || !resume.extractedData)) {
      missingFields.push('Years of Experience');
    } else {
      failures.push(`Experience (${candidateExp} yrs) is under required ${job.minExperience} yrs`);
    }
  }

  // Academic screening notation (informative only, NEVER added to failures!)
  const academicScreening = evaluateAcademicScreening(candidate, job, resume, 0);
  if (academicScreening.academicEligibilityStatus === 'Meets Requirement') {
    const jobScale = job?.cgpaScale || '10.0';
    if (academicScreening.cgpaScale && academicScreening.cgpaScale !== jobScale && job.minCGPA) {
      const normalized = (academicScreening.cgpaScale === '4.0' ? (academicScreening.cgpaValue / 4.0) * 10 : academicScreening.cgpaValue).toFixed(1);
      passes.push(`CGPA ${academicScreening.cgpaValue}/${academicScreening.cgpaScale} (normalized to ${normalized}/${jobScale}) meets minimum requirement of ${job.minCGPA}`);
    } else {
      passes.push(`CGPA ${academicScreening.rawAcademicGrade || academicScreening.cgpaValue} meets minimum requirement of ${job.minCGPA}`);
    }
  } else if (academicScreening.academicEligibilityStatus === 'Below Requirement') {
    // Note: Do NOT push to failures! It is recorded as academic screening info.
  }

  // Determine overall status (ONLY hard non-CGPA failures block application)
  let status = 'Eligible';
  if (failures.length > 0) {
    status = 'Not Eligible';
  } else if (missingFields.length > 0) {
    status = 'Information Missing';
  }

  return {
    status, // 'Eligible' | 'Not Eligible' | 'Information Missing'
    passes,
    failures,
    missingFields: missingFields.map((f) => `${f} (Not Provided)`),
    details: [
      ...passes.map((p) => `✓ ${p}`),
      ...failures.map((f) => `✗ ${f}`),
      ...missingFields.map((m) => `? ${m}: Not Provided`),
    ],
  };
}

/**
 * Weighted ATS Match Calculator
 * Returns transparent score Breakdown (0 - 100)
 * Only returns a numerical Fit Score when an active extracted resume exists.
 */
function calculateATSScore(candidate, job, resume = null) {
  const eligibility = checkEligibility(candidate, job, resume);
  const reqSkills = job?.requiredSkills || [];

  // If candidate has no active resume or resume has not been extracted, do not return synthetic/fake scores
  if (!resume || !resume.extractedData) {
    const emptySkillMatch = {
      percentage: 0,
      matchedSkills: [],
      missingSkills: reqSkills,
    };
    const academicScreening = evaluateAcademicScreening(candidate, job, null, 0);

    return {
      overallScore: null,
      hasActiveResume: false,
      eligibility,
      criteriaScores: null,
      matchedSkills: [],
      missingSkills: reqSkills,
      skillMatch: emptySkillMatch,
      academicScreening,
      screeningRecommendation: academicScreening.recommendation,
      explanation: 'Upload and activate a resume in Resume & Job Fit to calculate your transparent ATS Fit Score.',
    };
  }

  const cProfile = candidate.candidateProfile || {};
  const resumeExtracted = resume.extractedData || {};

  // Extracted skills from the active resume are the SINGLE source of truth!
  // If evaluating a resume, candidateSkills comes strictly from that resume document.
  const candidateSkills = Array.from(
    new Set([
      ...(resumeExtracted.skills || []),
      ...(resume.analysis?.technicalSkills || []),
    ])
  );

  const candidateSkillsNorm = candidateSkills.map(normalize);

  // 1. Required Technical Skills (Weight: 35%) & Skill Match %
  const skillMatch = calculateSkillMatch(reqSkills, candidateSkillsNorm);
  const matchedSkills = skillMatch.matchedSkills;
  const missingSkills = skillMatch.missingSkills;
  const technicalSkillsScore = reqSkills.length > 0 ? (matchedSkills.length / reqSkills.length) * 100 : 85;

  // 2. Academic Screening (Independent dimension)
  const academicScreening = evaluateAcademicScreening(candidate, job, resume, skillMatch.percentage);

  // 3. Education Criteria (Weight: 15%)
  let educationScore = 70; // baseline
  const eduRecord = getCandidateEducation(candidate, resume);
  if (eduRecord.degree) educationScore += 15;
  if (academicScreening.academicEligibilityStatus === 'Meets Requirement') {
    educationScore += 15;
  } else if (academicScreening.academicEligibilityStatus === 'Needs Verification' || academicScreening.academicEligibilityStatus === 'Not Provided') {
    educationScore += 5;
  }
  educationScore = Math.min(100, educationScore);

  // 4. Projects (Weight: 15%)
  const projects = resumeExtracted.projects || [];
  let projectsScore = 30; // 0 projects should reflect low project depth
  if (projects.length >= 3) projectsScore = 100;
  else if (projects.length === 2) projectsScore = 85;
  else if (projects.length === 1) projectsScore = 70;

  // 5. Experience (Weight: 10%)
  const expYears = calculateExperienceYears(resume, candidate);
  let experienceScore = 70;
  if (expYears >= (job.minExperience || 0)) {
    experienceScore = 100;
  } else if (job.minExperience > 0) {
    experienceScore = Math.max(20, Math.round((expYears / job.minExperience) * 100));
  }

  // 6. Eligibility (Weight: 15%)
  let eligibilityScore = 80;
  if (eligibility.status === 'Eligible') eligibilityScore = 100;
  else if (eligibility.status === 'Information Missing') eligibilityScore = 75;
  else if (eligibility.status === 'Not Eligible') eligibilityScore = 30;

  // 7. Certifications (Weight: 5%)
  const certs = resumeExtracted.certifications || [];
  const certificationsScore = certs.length >= 2 ? 100 : certs.length === 1 ? 80 : 40;

  // 8. Additional Skills / Preferred Skills (Weight: 5%)
  const prefSkills = job.preferredSkills || [];
  let prefMatched = 0;
  prefSkills.forEach((s) => {
    if (candidateSkillsNorm.some((cs) => skillsMatch(cs, normalize(s)))) prefMatched++;
  });
  const additionalSkillsScore =
    prefSkills.length > 0 ? (prefMatched / prefSkills.length) * 100 : 70;

  // Overall 7-Criteria Weighted ATS Score (Unchanged weights)
  const overallScore = Math.round(
    technicalSkillsScore * 0.35 +
    educationScore * 0.15 +
    projectsScore * 0.15 +
    experienceScore * 0.10 +
    eligibilityScore * 0.15 +
    certificationsScore * 0.05 +
    additionalSkillsScore * 0.05
  );

  // Generate transparent explanation
  const explanation = matchedSkills.length > 0
    ? `Matched ${matchedSkills.length} of ${reqSkills.length} required technical competencies (${matchedSkills.slice(0, 3).join(', ')}).${
        missingSkills.length > 0
          ? ` Evidenced gap in: ${missingSkills.slice(0, 3).join(', ')}.`
          : ' Comprehensive skill alignment with role requisites.'
      }`
    : `None of the ${reqSkills.length} required competencies were evidenced in the active document. Key missing competencies: ${missingSkills.slice(0, 4).join(', ')}.`;

  return {
    overallScore,
    hasActiveResume: true,
    criteriaScores: {
      technicalSkills: Math.round(technicalSkillsScore),
      education: Math.round(educationScore),
      projects: Math.round(projectsScore),
      experience: Math.round(experienceScore),
      eligibility: Math.round(eligibilityScore),
      certifications: Math.round(certificationsScore),
      additionalSkills: Math.round(additionalSkillsScore),
    },
    matchedSkills,
    missingSkills,
    skillMatch, // { percentage, matchedSkills, missingSkills }
    academicScreening, // { cgpaValue, cgpaScale, cgpaStatus, academicEligibilityStatus, rawAcademicGrade, minRequiredCgpa, cgpaRequirementMode, message, recommendation }
    screeningRecommendation: academicScreening.recommendation,
    eligibility,
    explanation,
  };
}

/**
 * Skill Gap Analysis Generator
 * Compares candidate skills against market requirements without generating fake/static recommendations.
 */
function analyzeSkillGaps(candidate, targetSkills = [], candidateSkillsOverride = null) {
  const cProfile = candidate.candidateProfile || {};
  const rawSkills = candidateSkillsOverride && candidateSkillsOverride.length > 0
    ? candidateSkillsOverride
    : (cProfile.skills || []);
  const candidateSkills = rawSkills.map(normalize);

  const matched = [];
  const missing = [];

  targetSkills.forEach((skill) => {
    if (candidateSkills.some((cs) => skillsMatch(cs, normalize(skill)))) {
      matched.push(skill);
    } else {
      missing.push(skill);
    }
  });

  return {
    matchedSkills: matched,
    missingSkills: missing,
    matchPercentage: targetSkills.length > 0 ? Math.round((matched.length / targetSkills.length) * 100) : 100,
    recommendedLearningTopics: [],
    suggestedProjects: [],
    learningResources: [],
  };
}

const ATS_WEIGHTS = {
  technicalSkills: 0.35,
  education: 0.15,
  projects: 0.15,
  experience: 0.10,
  eligibility: 0.15,
  certifications: 0.05,
  additionalSkills: 0.05,
};

module.exports = {
  ATS_WEIGHTS,
  skillsMatch,
  calculateExperienceYears,
  checkEligibility,
  calculateATSScore,
  calculateSkillMatch,
  evaluateAcademicScreening,
  getCandidateEducation,
  analyzeSkillGaps,
};
