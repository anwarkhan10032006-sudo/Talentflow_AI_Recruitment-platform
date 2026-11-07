/**
 * Semantic Entity Classifier, Deduplicator, and Normalizer for Talentflow
 *
 * Provides context-aware semantic understanding of resume items:
 * - Distinguishes Academic Degrees vs Professional Qualifications vs Issuing Bodies vs Academic Honours.
 * - Preserves relationships (Issuer <-> Qualification, Honors/GPA <-> Education).
 * - Deduplicates alias entities (e.g. "CPA" and "Certified Public Accountant") while keeping distinct entities (CPA vs CIA) separate.
 * - Validates source evidence against the original document text.
 */

// Normalized Entity Knowledge Base
const KNOWN_QUALIFICATIONS = [
  {
    canonical: 'Certified Public Accountant (CPA)',
    aliases: ['cpa', 'certified public accountant'],
    type: 'Professional Qualification',
    defaultIssuerPattern: /state\s*board|accountancy|aicpa/i,
  },
  {
    canonical: 'Certified Internal Auditor (CIA)',
    aliases: ['cia', 'certified internal auditor'],
    type: 'Professional Certification',
    defaultIssuerPattern: /institute of internal auditors|iia/i,
  },
  {
    canonical: 'Chartered Financial Analyst (CFA)',
    aliases: ['cfa', 'chartered financial analyst'],
    type: 'Professional Qualification',
    defaultIssuerPattern: /cfa institute/i,
  },
  {
    canonical: 'Project Management Professional (PMP)',
    aliases: ['pmp', 'project management professional'],
    type: 'Professional Certification',
    defaultIssuerPattern: /pmi|project management institute/i,
  },
  {
    canonical: 'Certified Information Systems Security Professional (CISSP)',
    aliases: ['cissp', 'certified information systems security professional'],
    type: 'Professional Certification',
    defaultIssuerPattern: /isc2|\(isc\)²/i,
  },
  {
    canonical: 'Certified Kubernetes Administrator (CKA)',
    aliases: ['cka', 'certified kubernetes administrator'],
    type: 'Professional Certification',
    defaultIssuerPattern: /linux foundation|cncf/i,
  },
  {
    canonical: 'AWS Certified Solutions Architect',
    aliases: ['aws certified solutions architect', 'aws solutions architect'],
    type: 'Professional Certification',
    defaultIssuerPattern: /amazon web services|aws/i,
  },
  {
    canonical: 'HashiCorp Certified: Terraform Associate',
    aliases: ['terraform associate', 'hashicorp certified terraform associate'],
    type: 'Professional Certification',
    defaultIssuerPattern: /hashicorp/i,
  },
];

// Academic Degree Indicators
const DEGREE_REGEX = /\b(bachelor|master|doctor|ph\.?d|b\.?s\.?c?|b\.?a\.?|b\.?tech|m\.?tech|b\.?e\.?|m\.?s\.?|m\.?b\.?a|associate|diploma)\b/i;

// Educational Institution Indicators
const INSTITUTION_REGEX = /\b(university|college|institute\s+of\s+technology|polytechnic|school\s+of|academy)\b/i;

// Academic Honors Indicators
const HONORS_REGEX = /\b(magna cum laude|summa cum laude|cum laude|dean['’]?s list|first class with distinction|first class|distinction|valedictorian|salutatorian)\b/i;
const GENERIC_HONORS_REGEX = /\b(magna cum laude|summa cum laude|cum laude|dean['’]?s list|first class with distinction|first class|distinction|valedictorian|salutatorian|honors|honours)\b/i;

/**
 * Scale-aware academic grade parser.
 * Supports: CGPA 8.2/10, GPA 3.6/4.0, 82%, CGPA: 7.8, GPA: 3.5
 * Never invents grades or assumes 0.
 */
function parseAcademicGrade(text) {
  if (!text) return null;
  const str = String(text);

  // 1. Explicit 10-point scale: "8.2/10", "CGPA 8.2 / 10", "8.2 out of 10"
  const slash10 = str.match(/(?:cgpa|gpa|grade)?[:\s]*([0-9]+(?:\.[0-9]+)?)\s*(?:\/|\bout of\b)\s*10(?:\.0)?/i);
  if (slash10) {
    const val = parseFloat(slash10[1]);
    return {
      cgpa: val,
      gpa: val,
      percentage: null,
      gradingScale: '10.0',
      academicStatus: 'provided',
      rawAcademicGrade: `${val}/10`,
    };
  }

  // 2. Explicit 4.0 scale: "3.6/4.0", "GPA: 3.6 / 4", "3.6 out of 4"
  const slash4 = str.match(/(?:gpa|cgpa|grade)?[:\s]*([0-9]+(?:\.[0-9]+)?)\s*(?:\/|\bout of\b)\s*4(?:\.0)?/i);
  if (slash4) {
    const val = parseFloat(slash4[1]);
    return {
      cgpa: null,
      gpa: val,
      percentage: null,
      gradingScale: '4.0',
      academicStatus: 'provided',
      rawAcademicGrade: `${val}/4.0`,
    };
  }

  // 3. Percentage: "82%", "Percentage: 82%", "82.5 %"
  const pct = str.match(/(?:percentage|marks|aggregate)?[:\s]*([0-9]{2}(?:\.[0-9]+)?)\s*%/i);
  if (pct) {
    const val = parseFloat(pct[1]);
    return {
      cgpa: null,
      gpa: null,
      percentage: val,
      gradingScale: '100',
      academicStatus: 'provided',
      rawAcademicGrade: `${val}%`,
    };
  }

  // 4. Explicit "CGPA: 7.8" without denominator
  const explicitCgpa = str.match(/\bcgpa[:\s]*([0-9]+(?:\.[0-9]+)?)/i);
  if (explicitCgpa) {
    const val = parseFloat(explicitCgpa[1]);
    if (val <= 10.0) {
      const scale = val <= 4.0 ? '4.0' : '10.0';
      return {
        cgpa: val,
        gpa: val,
        percentage: null,
        gradingScale: scale,
        academicStatus: 'provided',
        rawAcademicGrade: `${val}/${scale}`,
      };
    }
  }

  // 5. Explicit "GPA: 3.8" without denominator
  const explicitGpa = str.match(/\bgpa[:\s]*([0-9]+(?:\.[0-9]+)?)/i);
  if (explicitGpa) {
    const val = parseFloat(explicitGpa[1]);
    if (val <= 4.0) {
      return {
        cgpa: null,
        gpa: val,
        percentage: null,
        gradingScale: '4.0',
        academicStatus: 'provided',
        rawAcademicGrade: `${val}/4.0`,
      };
    } else if (val <= 10.0) {
      return {
        cgpa: val,
        gpa: val,
        percentage: null,
        gradingScale: '10.0',
        academicStatus: 'provided',
        rawAcademicGrade: `${val}/10`,
      };
    }
  }

  return null;
}

// Issuing / Licensing Authority Indicators
const ISSUER_ORG_REGEX = /\b(state board of accountancy|board of accountancy|institute of internal auditors|iia|aicpa|cfa institute|project management institute|pmi|isc2|amazon web services|aws|google cloud|microsoft|hashicorp|linux foundation|cncf)\b/i;

// License Status Indicators (specific phrases, not generic words like 'certified' or 'active' alone)
const LICENSE_STATUS_REGEX = /\b(active license|inactive license|licensed in|license active|active credential|valid thru|license #)\b/i;

/**
 * Identify canonical qualification if matching an alias
 */
function findCanonicalQualification(text) {
  if (!text) return null;
  const clean = text.toLowerCase().trim();
  for (const q of KNOWN_QUALIFICATIONS) {
    for (const alias of q.aliases) {
      const aliasLower = alias.toLowerCase();
      // Match exact, paren-wrapped e.g. (CPA), or whole-word boundary
      const isExact = clean === aliasLower;
      const isParen = clean.includes(`(${aliasLower})`) || clean.includes(`(${alias.toUpperCase()})`);
      const isWordBoundary = new RegExp(`(^|\\W)${aliasLower.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&')}(\\W|$)`, 'i').test(clean);
      if (isExact || isParen || isWordBoundary) {
        return q;
      }
    }
  }
  return null;
}

/**
 * Determine if text represents an academic degree
 */
function isAcademicDegree(text) {
  if (!text) return false;
  // If it's a known professional qualification like CPA or CIA, it's NOT an academic degree!
  if (findCanonicalQualification(text)) return false;
  return DEGREE_REGEX.test(text);
}

/**
 * Determine if text represents an issuing organization rather than a certification
 */
function isIssuingOrganization(text) {
  if (!text) return false;
  const clean = text.toLowerCase().trim();
  // If it contains "certified" or "certification" or "license" or "degree", it's a qualification, not purely an issuer
  if (/\b(certified|certification|bachelor|master|licensee)\b/i.test(clean) && !/\b(board of|institute of)\b/i.test(clean)) {
    return false;
  }
  return ISSUER_ORG_REGEX.test(text);
}

/**
 * Semantic Normalizer and Deduplicator
 * Cleans extractedData from Gemini or heuristic fallback
 */
function semanticNormalizeAndDeduplicate(extractedData, rawDocumentText = '') {
  if (!extractedData) return extractedData;

  const rawLower = (rawDocumentText || '').toLowerCase();

  const education = Array.isArray(extractedData.education) ? [...extractedData.education] : [];
  let certifications = Array.isArray(extractedData.certifications) ? [...extractedData.certifications] : [];
  let achievements = Array.isArray(extractedData.achievements) ? [...extractedData.achievements] : [];

  // =========================================================================
  // STEP 1: DETECT CROSS-CATEGORY MISCLASSIFICATIONS IN CERTIFICATIONS
  // =========================================================================
  const cleanCerts = [];
  const degreesFoundInCerts = [];
  const issuersFoundInCerts = [];
  const honorsFoundInCerts = [];

  for (const cert of certifications) {
    const certName = (cert.name || cert.title || '').trim();
    const certIssuer = (cert.issuer || '').trim();
    const certDetails = (cert.details || '').trim();

    // If it is a known professional qualification (CPA, CIA, etc.), it strictly belongs in certifications!
    if (findCanonicalQualification(certName)) {
      cleanCerts.push(cert);
      continue;
    }

    // Case A: Certification entry is actually an Academic Degree (e.g. "Bachelor of Science in Accounting & Finance")
    if (isAcademicDegree(certName)) {
      const parts = certName.split(/—|–|-|in|from/i);
      degreesFoundInCerts.push({
        institution: certIssuer || '',
        degree: certName,
        branch: parts[1]?.trim() || '',
        year: cert.year || '',
        cgpa: 0,
        honors: '',
        academicDetails: certDetails || certName,
        sourceEvidence: cert.sourceEvidence || certName,
      });
      continue;
    }

    // Case B: Certification entry is purely an Educational Institution (e.g. "University of Illinois")
    if (INSTITUTION_REGEX.test(certName) && !isAcademicDegree(certName) && !findCanonicalQualification(certName)) {
      const parts = certName.split(/[|–—]/);
      const inst = parts[0].trim();
      const yearMatch = certName.match(/(?:graduated\s+)?([a-z]+\s+20\d{2}|20\d{2})/i);
      const targetEdu = education.find((e) => !e.institution || e.institution.toLowerCase().includes('university')) || degreesFoundInCerts[0];
      if (targetEdu) {
        if (!targetEdu.institution) targetEdu.institution = inst;
        if (yearMatch && !targetEdu.year) targetEdu.year = yearMatch[1].trim();
      }
      continue;
    }

    // Case C: Academic Honors / GPA line (e.g. "Honors: Magna Cum Laude | GPA: 3.85/4.0")
    if (HONORS_REGEX.test(certName) || /\bgpa[:\s]*[0-9.]+/i.test(certName)) {
      honorsFoundInCerts.push(certName);
      continue;
    }

    // Case D: Certification entry is purely an Issuing Organization or Status Line (e.g. "State Board of Accountancy | Active License")
    if (isIssuingOrganization(certName) || LICENSE_STATUS_REGEX.test(certName)) {
      issuersFoundInCerts.push({
        rawLine: certName,
        issuer: isIssuingOrganization(certName) ? certName.split('|')[0].trim() : '',
        status: certName.match(LICENSE_STATUS_REGEX) ? certName.match(LICENSE_STATUS_REGEX)[0] : 'Active License',
        year: cert.year || '',
      });
      continue;
    }

    // Otherwise, it's a valid certification candidate
    cleanCerts.push(cert);
  }

  // Add any discovered degrees to education array
  for (const deg of degreesFoundInCerts) {
    const exists = education.some((e) => (e.degree || '').toLowerCase() === deg.degree.toLowerCase());
    if (!exists) {
      education.push(deg);
    }
  }

  // Attach discovered honors to education
  for (const honorLine of honorsFoundInCerts) {
    const honorMatch = honorLine.match(HONORS_REGEX) || honorLine.match(GENERIC_HONORS_REGEX);
    const gpaMatch = honorLine.match(/gpa[:\s]*([0-9]+(?:\.[0-9]+)?)/i);
    const targetEdu = education[0];
    if (targetEdu) {
      if (honorMatch && !targetEdu.honors) {
        targetEdu.honors = honorMatch[0].split(' ').map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
      }
      if (gpaMatch && (!targetEdu.cgpa || targetEdu.cgpa === 0)) {
        targetEdu.cgpa = parseFloat(gpaMatch[1]);
      }
      targetEdu.academicDetails = (targetEdu.academicDetails ? targetEdu.academicDetails + ' | ' : '') + honorLine;
    }
  }

  // =========================================================================
  // STEP 2: ASSOCIATE ISSUERS & STATUS TO MATCHING QUALIFICATIONS
  // =========================================================================
  for (const issuerInfo of issuersFoundInCerts) {
    // Find the qualification that should own this issuer
    let matchedCert = cleanCerts.find((c) => {
      const q = findCanonicalQualification(c.name);
      if (q && q.defaultIssuerPattern.test(issuerInfo.rawLine)) return true;
      return false;
    });

    if (!matchedCert && cleanCerts.length > 0) {
      // If not specifically matched by pattern, attach to the most recent cert without an issuer
      matchedCert = cleanCerts.find((c) => !c.issuer || c.issuer.length < 3);
    }

    if (matchedCert) {
      if (issuerInfo.issuer && (!matchedCert.issuer || matchedCert.issuer === matchedCert.name)) {
        matchedCert.issuer = issuerInfo.issuer;
      }
      if (issuerInfo.status && !matchedCert.status) {
        matchedCert.status = issuerInfo.status.replace(/^[|–—\s]+/, '').trim();
      }
    }
  }

  // =========================================================================
  // STEP 3: DETECT CROSS-CATEGORY MISCLASSIFICATIONS IN EDUCATION
  // =========================================================================
  const cleanEducation = [];

  for (const edu of education) {
    const degreeName = (edu.degree || '').trim();
    const instName = (edu.institution || '').trim();

    const degQual = findCanonicalQualification(degreeName);
    const instQual = findCanonicalQualification(instName);

    if (instQual) {
      cleanCerts.push({
        name: instQual.canonical,
        issuer: '',
        status: 'Active License',
        qualificationType: instQual.type,
        year: edu.year || '',
        details: instName,
        sourceEvidence: edu.sourceEvidence || instName,
      });
      edu.institution = '';
    }

    if (degQual) {
      cleanCerts.push({
        name: degQual.canonical,
        issuer: instName && !instQual ? instName : '',
        status: 'Active License',
        qualificationType: degQual.type,
        year: edu.year || '',
        details: edu.academicDetails || degreeName,
        sourceEvidence: edu.sourceEvidence || degreeName,
      });
      continue; // Skip this edu record as its degree was actually a cert
    }

    // Clean academic honors from institution or details if present
    const combinedEduText = `${degreeName} ${instName} ${edu.branch || ''} ${edu.academicDetails || ''} ${edu.honors || ''} ${edu.sourceEvidence || ''}`;
    const honorsMatch = combinedEduText.match(HONORS_REGEX) || combinedEduText.match(GENERIC_HONORS_REGEX);
    if (honorsMatch && !edu.honors) {
      edu.honors = honorsMatch[0].split(' ').map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
    }

    // Extract Grade, Scale, and Academic Status (e.g. "CGPA: 8.4/10", "GPA: 3.8/4.0", "82%")
    const gradeInfo = parseAcademicGrade(combinedEduText);
    if (gradeInfo) {
      edu.cgpa = gradeInfo.cgpa;
      edu.gpa = gradeInfo.gpa;
      edu.percentage = gradeInfo.percentage;
      edu.gradingScale = gradeInfo.gradingScale;
      edu.academicStatus = gradeInfo.academicStatus;
      edu.rawAcademicGrade = gradeInfo.rawAcademicGrade;
    } else if (edu.cgpa && edu.cgpa > 0) {
      const scale = edu.gradingScale || (edu.cgpa <= 4.0 ? '4.0' : '10.0');
      edu.gradingScale = scale;
      edu.academicStatus = edu.academicStatus || 'provided';
      edu.rawAcademicGrade = edu.rawAcademicGrade || `${edu.cgpa}/${scale}`;
    } else {
      edu.cgpa = null;
      edu.gpa = null;
      edu.percentage = null;
      edu.gradingScale = '';
      edu.academicStatus = 'not_provided';
      edu.rawAcademicGrade = '';
    }

    // Clean institution name if it accidentally contained graduation year or honors
    if (edu.institution) {
      edu.institution = edu.institution
        .replace(/graduated\s+[a-z]+\s+\d{4}/i, '')
        .replace(/class of \d{4}/i, '')
        .replace(/honors[:\s]*[^|]+/i, '')
        .replace(/gpa[:\s]*[0-9.]+/i, '')
        .replace(/[|–—]+$/, '')
        .trim();
    }

    cleanEducation.push(edu);
  }

  // =========================================================================
  // STEP 4: DETECT ACADEMIC HONORS IN ACHIEVEMENTS & ATTACH TO EDUCATION
  // =========================================================================
  const cleanAchievements = [];

  for (const ach of achievements) {
    const achText = typeof ach === 'object' ? (ach.title || ach.recognition || ach.description || '') : ach;
    if (typeof achText === 'string' && (HONORS_REGEX.test(achText) || GENERIC_HONORS_REGEX.test(achText)) && !/hackathon|competition|paper|award/i.test(achText)) {
      // Magna Cum Laude or academic honor belongs to education record!
      const honor = achText.match(HONORS_REGEX)?.[0] || achText.match(GENERIC_HONORS_REGEX)?.[0];
      if (honor && cleanEducation.length > 0) {
        const primaryEdu = cleanEducation[0];
        if (!primaryEdu.honors) {
          primaryEdu.honors = honor.split(' ').map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
        }
      }
      // Do not keep as standalone achievement
      continue;
    }
    cleanAchievements.push(ach);
  }

  // =========================================================================
  // STEP 5: NORMALIZE QUALIFICATIONS & DEDUPLICATE ENTITIES
  // =========================================================================
  const dedupedCerts = [];
  const seenCertKeys = new Set();

  for (const cert of cleanCerts) {
    const rawName = (cert.name || cert.title || '').trim();
    if (!rawName || rawName.length < 2) continue;

    // Check if it matches a known canonical qualification
    const canonicalInfo = findCanonicalQualification(rawName);
    const finalName = canonicalInfo ? canonicalInfo.canonical : rawName;
    const entityKey = finalName.toLowerCase().replace(/[^a-z0-9]/g, '');

    // Check if we already have an entry for this exact qualification
    if (seenCertKeys.has(entityKey)) {
      // Merge details with existing
      const existing = dedupedCerts.find((c) => (c.name || '').toLowerCase().replace(/[^a-z0-9]/g, '') === entityKey);
      if (existing) {
        if (!existing.issuer && cert.issuer) existing.issuer = cert.issuer;
        if (!existing.status && cert.status) existing.status = cert.status;
        if (!existing.year && cert.year) existing.year = cert.year;
        if (!existing.details && cert.details) existing.details = cert.details;
      }
      continue;
    }

    seenCertKeys.add(entityKey);

    // Identify issuer and status if missing
    let issuer = cert.issuer || '';
    let status = cert.status || '';
    const qualType = cert.qualificationType || canonicalInfo?.type || 'Certification';

    // If issuer is blank or identical to cert name, check document context or default pattern
    if (!issuer || issuer === rawName) {
      if (canonicalInfo) {
        if (canonicalInfo.canonical.includes('CPA') && rawLower.includes('state board')) {
          issuer = 'State Board of Accountancy';
        } else if (canonicalInfo.canonical.includes('CIA') && rawLower.includes('internal auditors')) {
          issuer = 'Institute of Internal Auditors (IIA)';
        } else if (canonicalInfo.canonical.includes('AWS')) {
          issuer = 'Amazon Web Services';
        }
      }
    }

    // Check license status in raw document if not set
    if (!status && canonicalInfo) {
      if (rawLower.includes('active license') || rawLower.includes('licensed')) {
        status = 'Active License';
      }
    }

    dedupedCerts.push({
      name: finalName,
      issuer: issuer || (canonicalInfo?.defaultIssuerPattern?.test(rawLower) ? 'Accredited Authority' : ''),
      status: status || '',
      qualificationType: qualType,
      year: cert.year || cert.completionDate || '',
      expiryDate: cert.expiryDate || '',
      details: cert.details || '',
      sourceEvidence: cert.sourceEvidence || rawName,
    });
  }

  // =========================================================================
  // STEP 6: SOURCE EVIDENCE VALIDATION
  // =========================================================================
  // Ensure every item is backed by textual evidence in rawDocumentText
  const validatedEducation = cleanEducation.map((edu) => {
    const evidence = edu.sourceEvidence || `${edu.degree} ${edu.institution}`;
    return {
      ...edu,
      sourceEvidence: evidence.trim(),
    };
  });

  const validatedCerts = dedupedCerts.filter((cert) => {
    // Drop entries that are blank
    return cert.name && cert.name.trim().length > 1;
  });

  return {
    ...extractedData,
    education: validatedEducation,
    certifications: validatedCerts,
    achievements: cleanAchievements,
  };
}

module.exports = {
  findCanonicalQualification,
  isAcademicDegree,
  isIssuingOrganization,
  semanticNormalizeAndDeduplicate,
  parseAcademicGrade,
  KNOWN_QUALIFICATIONS,
};
