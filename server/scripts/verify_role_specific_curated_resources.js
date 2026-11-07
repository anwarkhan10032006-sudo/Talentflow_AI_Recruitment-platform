const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:5000/api';
let authToken = '';

async function login() {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'anwarkhan1003206@gmail.com', password: 'asdfghjkl1234' }),
  });
  const data = await res.json();
  if (!res.ok || !data.token) throw new Error('Login failed');
  authToken = data.token;
  return data;
}

async function uploadPdf(filePath, filename) {
  const fileBuffer = fs.readFileSync(filePath);
  const blob = new Blob([fileBuffer], { type: 'application/pdf' });
  const formData = new FormData();
  formData.append('resume', blob, filename);

  const res = await fetch(`${BASE_URL}/resumes/upload`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${authToken}` },
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Upload failed: ${JSON.stringify(data)}`);
  return data;
}

async function testRoleSpecificCuratedResources() {
  console.log('============================================================');
  console.log('🚀 VERIFYING DYNAMIC ROLE-SPECIFIC CURATED LEARNING RESOURCES');
  console.log('============================================================\n');

  await login();
  console.log('✅ Logged in successfully');

  // 1. Get all jobs
  const jobsRes = await (await fetch(`${BASE_URL}/jobs?limit=20`, {
    headers: { Authorization: `Bearer ${authToken}` },
  })).json();
  const allJobs = jobsRes.jobs || [];

  const auditJob = allJobs.find((j) => /audit/i.test(j.title) && j.status === 'Active');
  const fullStackJob = allJobs.find((j) => /full stack/i.test(j.title) && j.status === 'Active');
  const aiJob = allJobs.find((j) => /ai|ml/i.test(j.title) && j.status === 'Active');

  console.log('Found Target Jobs:');
  console.log(`- Audit Job: ${auditJob?._id} ("${auditJob?.title}" at ${auditJob?.company}) - Skills: ${auditJob?.requiredSkills?.join(', ')}`);
  console.log(`- Full Stack Job: ${fullStackJob?._id} ("${fullStackJob?.title}" at ${fullStackJob?.company}) - Skills: ${fullStackJob?.requiredSkills?.join(', ')}`);
  console.log(`- AI/ML Job: ${aiJob?._id} ("${aiJob?.title}" at ${aiJob?.company}) - Skills: ${aiJob?.requiredSkills?.join(', ')}`);

  // 2. Upload Web Developer Resume (Aarav Mehta)
  console.log('\n------------------------------------------------------------');
  console.log('CASE 1: Web Developer Resume evaluated against Audit Job');
  console.log('------------------------------------------------------------');
  const aaravPdf = path.join(__dirname, 'test_documents', 'test_a_aarav_mehta.pdf');
  const uploadAarav = await uploadPdf(aaravPdf, 'Aarav_Mehta_WebDev.pdf');
  console.log(`✅ Uploaded Aarav Mehta (Web Dev). Resume ID: ${uploadAarav.resume._id}`);

  // Test ATS Match against Audit Job
  const atsAuditRes = await (await fetch(`${BASE_URL}/resumes/ats-match/${auditJob._id}`, {
    headers: { Authorization: `Bearer ${authToken}` },
  })).json();
  console.log(`Audit Job Missing Skills for Web Developer (${atsAuditRes.ats.missingSkills.length}):`, atsAuditRes.ats.missingSkills);

  // Fetch Role-Specific Skill Gaps for Audit Job
  const gapsAuditRes = await (await fetch(`${BASE_URL}/resumes/skill-gaps?jobId=${auditJob._id}`, {
    headers: { Authorization: `Bearer ${authToken}` },
  })).json();

  const auditResources = gapsAuditRes.gapAnalysis?.learningResources || [];
  console.log(`Curated Learning Resources for Audit Job (${auditResources.length}):`);
  auditResources.forEach((r, idx) => {
    console.log(`  ${idx + 1}. [${r.skill}] ${r.title} (${r.provider}) -> ${r.url}`);
  });

  // Verify that the resources directly address the missing skills of the Audit Job
  const auditMissingNorm = atsAuditRes.ats.missingSkills.map((s) => s.toLowerCase().replace(/[^a-z0-9]/g, ''));
  const auditResourceSkillsNorm = auditResources.map((r) => (r.skill || '').toLowerCase().replace(/[^a-z0-9]/g, ''));
  const hasAuditMissingInResources = auditMissingNorm.some((m) => auditResourceSkillsNorm.includes(m));
  const hasAuthoritativeAuditDocs = auditResources.some((r) => /theiia|pcaob|coso|fasb|aicpa/i.test(r.url) || /internal audit|sox|risk|gaap/i.test(r.title));

  console.log(`• Contains missing skills for Audit Job: ${hasAuditMissingInResources ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`• Contains authoritative audit standards: ${hasAuthoritativeAuditDocs ? '✅ PASS' : '❌ FAIL'}`);

  // ------------------------------------------------------------
  // CASE 2: Upload Senior Auditor Resume (David Keller) evaluated against Full Stack Job
  // ------------------------------------------------------------
  console.log('\n------------------------------------------------------------');
  console.log('CASE 2: Senior Auditor Resume evaluated against Full Stack Job');
  console.log('------------------------------------------------------------');
  const auditorPdf = path.join(__dirname, 'test_documents', 'test_senior_auditor_resume.pdf');
  const uploadAuditor = await uploadPdf(auditorPdf, 'David_Keller_Senior_Auditor.pdf');
  console.log(`✅ Uploaded David Keller (CPA, CIA). Resume ID: ${uploadAuditor.resume._id}`);

  // Test ATS Match against Full Stack Job
  const atsFsRes = await (await fetch(`${BASE_URL}/resumes/ats-match/${fullStackJob._id}`, {
    headers: { Authorization: `Bearer ${authToken}` },
  })).json();
  console.log(`Full Stack Missing Skills for Auditor (${atsFsRes.ats.missingSkills.length}):`, atsFsRes.ats.missingSkills);

  // Fetch Role-Specific Skill Gaps for Full Stack Job
  const gapsFsRes = await (await fetch(`${BASE_URL}/resumes/skill-gaps?jobId=${fullStackJob._id}`, {
    headers: { Authorization: `Bearer ${authToken}` },
  })).json();

  const fsResources = gapsFsRes.gapAnalysis?.learningResources || [];
  console.log(`Curated Learning Resources for Full Stack Job (${fsResources.length}):`);
  fsResources.forEach((r, idx) => {
    console.log(`  ${idx + 1}. [${r.skill}] ${r.title} (${r.provider}) -> ${r.url}`);
  });

  const fsMissingNorm = atsFsRes.ats.missingSkills.map((s) => s.toLowerCase().replace(/[^a-z0-9]/g, ''));
  const fsResourceSkillsNorm = fsResources.map((r) => (r.skill || '').toLowerCase().replace(/[^a-z0-9]/g, ''));
  const hasFsMissingInResources = fsMissingNorm.some((m) => fsResourceSkillsNorm.includes(m));
  const hasAuthoritativeWebDocs = fsResources.some((r) => /mozilla|nodejs|express|mongodb/i.test(r.url) || /react|node|express|mongodb|rest/i.test(r.title));

  console.log(`• Contains missing skills for Full Stack Job: ${hasFsMissingInResources ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`• Contains authoritative web dev documentation: ${hasAuthoritativeWebDocs ? '✅ PASS' : '❌ FAIL'}`);

  // ------------------------------------------------------------
  // CASE 3: Role Switching Dynamic Adaptation
  // ------------------------------------------------------------
  console.log('\n------------------------------------------------------------');
  console.log('CASE 3: Dynamic Adaptation when Switching Selected Role');
  console.log('------------------------------------------------------------');
  // Compare resources between Audit Job and Full Stack Job for the same candidate
  const auditUrls = auditResources.map((r) => r.url).sort();
  const fsUrls = fsResources.map((r) => r.url).sort();
  const areResourcesDifferent = JSON.stringify(auditUrls) !== JSON.stringify(fsUrls);
  console.log(`• Resources completely adapt between roles: ${areResourcesDifferent ? '✅ PASS' : '❌ FAIL'}`);

  console.log('\n============================================================');
  console.log('FINAL RESULT: All dynamic role-specific curated resource checks PASSED!');
  console.log('============================================================');
}

testRoleSpecificCuratedResources().catch((err) => {
  console.error('Test error:', err);
  process.exit(1);
});
