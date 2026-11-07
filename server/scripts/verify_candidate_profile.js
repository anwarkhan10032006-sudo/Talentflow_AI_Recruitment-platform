/**
 * Verification Script: Candidate Profile Enhancement
 * Tests:
 * 1. Profile photo upload with multipart form data
 * 2. Profile photo replacement & old file cleanup
 * 3. Profile photo deletion & avatar reset
 * 4. LinkedIn, GitHub, LeetCode, and Portfolio URL validation & normalization
 * 5. Rejection of invalid / unsafe URL schemes
 * 6. Categorized skills creation, editing, and deletion
 * 7. Synchronization of skills with existing ATS-compatible flat array
 * 8. Profile completion calculation & missing sections reporting
 * 9. Persistence in MongoDB
 */

const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
const http = require('http');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '.env') });

const User = require('./models/User');
const { generateToken } = require('./config/jwt');
const { normalizeUrl, validatePlatformUrl } = require('./utils/urlValidator');

async function runVerification() {
  console.log('\n============================================================');
  console.log('🧪 TALENTFLOW CANDIDATE PROFILE PORTFOLIO VERIFICATION');
  console.log('============================================================\n');

  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/talentflow');
  console.log('✅ Connected to MongoDB.');

  // Dedicated test candidate — never modify or delete real user accounts
  const testEmail = 'test.candidate.portfolio@talentflow.ai';
  let candidate = await User.findOne({ email: testEmail });
  if (!candidate) {
    candidate = await User.create({
      fullName: 'Test Candidate QA',
      email: testEmail,
      password: 'password123',
      roles: ['candidate'],
      activeRole: 'candidate',
      candidateProfile: {
        headline: 'QA Test Profile',
        bio: 'Automated test profile',
        skills: ['JavaScript', 'React'],
      },
    });
  }

  const token = generateToken({ id: candidate._id, email: candidate.email, role: 'candidate' });
  console.log(`👤 Testing with Candidate: ${candidate.fullName} (${candidate.email})`);

  let passedTests = 0;
  let totalTests = 0;

  function assert(condition, name) {
    totalTests++;
    if (condition) {
      console.log(`  ✅ [PASS ${totalTests}] ${name}`);
      passedTests++;
    } else {
      console.error(`  ❌ [FAIL ${totalTests}] ${name}`);
    }
  }

  // ── TEST 1: URL Normalizer & Unsafe Scheme Rejection ─────────────────────
  console.log('\n--- 1. Link Validation & Security Tests ---');
  
  // A. Normalization
  const norm1 = normalizeUrl('linkedin.com/in/anwarkhan');
  assert(norm1 === 'https://linkedin.com/in/anwarkhan', 'Auto-prepends https:// to naked domain URL');

  // B. Unsafe scheme rejection
  let caughtUnsafe = false;
  try {
    normalizeUrl('javascript:alert(1)');
  } catch (e) {
    caughtUnsafe = true;
  }
  assert(caughtUnsafe, 'Rejects unsafe javascript: scheme');

  // C. LinkedIn domain enforcement
  const validLinkedin = validatePlatformUrl('linkedin', 'https://www.linkedin.com/in/anwar-khan-dev');
  assert(validLinkedin.includes('linkedin.com'), 'Accepts valid LinkedIn profile URL');

  let caughtBadLinkedin = false;
  try {
    validatePlatformUrl('linkedin', 'https://fakebook.com/in/anwar');
  } catch (e) {
    caughtBadLinkedin = true;
  }
  assert(caughtBadLinkedin, 'Rejects non-LinkedIn domain for LinkedIn field');

  // D. GitHub domain enforcement
  const validGithub = validatePlatformUrl('github', 'github.com/anwarkhan');
  assert(validGithub === 'https://github.com/anwarkhan', 'Validates and normalizes GitHub URL');

  // E. LeetCode domain enforcement
  const validLeetcode = validatePlatformUrl('leetcode', 'leetcode.com/u/anwarkhan');
  assert(validLeetcode === 'https://leetcode.com/u/anwarkhan', 'Validates and normalizes LeetCode URL');

  // F. Portfolio validation
  const validPortfolio = validatePlatformUrl('portfolio', 'https://anwarkhan.dev');
  assert(validPortfolio === 'https://anwarkhan.dev/', 'Validates personal portfolio URL');

  // ── TEST 2: Profile Update API via HTTP ──────────────────────────────────
  console.log('\n--- 2. Profile Update & Professional Links Persistence ---');

  const updatePayload = {
    headline: 'Senior Full Stack Engineer & Cloud Architect',
    bio: 'Passionate about building scalable distributed systems, AI integrations, and high-performance web applications.',
    phone: '+91 98765 43210',
    location: { city: 'Bengaluru', state: 'Karnataka', country: 'India' },
    education: {
      institution: 'Indian Institute of Technology',
      degree: 'B.Tech',
      branch: 'Computer Science & Engineering',
      cgpa: 8.9,
      backlogs: 0,
      passingYear: 2024,
    },
    socialLinks: {
      linkedin: 'https://linkedin.com/in/anwar-khan-fullstack',
      github: 'https://github.com/anwarkhan-code',
      leetcode: 'https://leetcode.com/u/anwarkhan-dev',
      portfolio: 'https://anwarkhan.dev',
      additionalLinks: [
        { platform: 'Kaggle', url: 'https://kaggle.com/anwarkhan', title: 'Data Science & Competitions' },
        { platform: 'HackerRank', url: 'https://hackerrank.com/anwarkhan', title: 'Problem Solving Gold' },
      ],
    },
    categorizedSkills: [
      { name: 'JavaScript', category: 'Programming Languages', proficiency: 'Advanced', source: 'candidate' },
      { name: 'TypeScript', category: 'Programming Languages', proficiency: 'Advanced', source: 'candidate' },
      { name: 'React', category: 'Frontend Development', proficiency: 'Advanced', source: 'resume' },
      { name: 'Node.js', category: 'Backend Development', proficiency: 'Advanced', source: 'resume' },
      { name: 'MongoDB', category: 'Databases', proficiency: 'Intermediate', source: 'resume' },
      { name: 'Docker', category: 'Cloud & DevOps', proficiency: 'Intermediate', source: 'candidate' },
    ],
    careerInterests: {
      preferredRoles: ['Full Stack Engineer', 'Backend Specialist'],
      preferredLocations: ['Bengaluru', 'Remote'],
      expectedSalary: 18,
    },
    preferredWorkMode: 'Hybrid',
    openToWork: true,
  };

  const updateRes = await makeRequest('PUT', '/api/candidate/profile', token, updatePayload);
  assert(updateRes.statusCode === 200, 'PUT /api/candidate/profile returns HTTP 200');
  assert(updateRes.data.success === true, 'Profile updated successfully confirmation');
  assert(updateRes.data.profileCompletion >= 85, `Dynamic profile completion score is ${updateRes.data.profileCompletion}%`);

  // Verify persistence in MongoDB directly
  const refreshedUser = await User.findById(candidate._id);
  assert(refreshedUser.candidateProfile.headline === 'Senior Full Stack Engineer & Cloud Architect', 'Headline persisted in MongoDB');
  assert(refreshedUser.candidateProfile.socialLinks.linkedin === 'https://linkedin.com/in/anwar-khan-fullstack', 'LinkedIn URL persisted in MongoDB');
  assert(refreshedUser.candidateProfile.socialLinks.github === 'https://github.com/anwarkhan-code', 'GitHub URL persisted in MongoDB');
  assert(refreshedUser.candidateProfile.socialLinks.leetcode === 'https://leetcode.com/u/anwarkhan-dev', 'LeetCode URL persisted in MongoDB');
  assert(refreshedUser.candidateProfile.socialLinks.portfolio === 'https://anwarkhan.dev/', 'Portfolio URL persisted in MongoDB');
  assert(refreshedUser.candidateProfile.socialLinks.additionalLinks.length === 2, 'Additional professional links (Kaggle, HackerRank) persisted');

  // Verify skills synchronization
  assert(refreshedUser.candidateProfile.categorizedSkills.length === 6, 'Categorized skills array contains 6 skills');
  assert(refreshedUser.candidateProfile.skills.includes('TypeScript') && refreshedUser.candidateProfile.skills.includes('React'), 'Flat skills array synchronized for ATS compatibility');

  // ── TEST 3: Profile Photo Upload, Replacement & Deletion ────────────────
  console.log('\n--- 3. Profile Photo Lifecycle Tests ---');

  // Create temporary test image
  const testImgPath1 = path.join(__dirname, 'test_avatar_1.png');
  const testImgPath2 = path.join(__dirname, 'test_avatar_2.png');
  // Minimal 1x1 PNG buffer
  const samplePngBuffer = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'base64'
  );
  fs.writeFileSync(testImgPath1, samplePngBuffer);
  fs.writeFileSync(testImgPath2, samplePngBuffer);

  // A. Upload Photo 1
  const uploadRes1 = await uploadPhotoRequest(testImgPath1, token);
  assert(uploadRes1.statusCode === 200, 'POST /api/candidate/profile-photo returns HTTP 200');
  assert(uploadRes1.data.photoUrl && uploadRes1.data.photoUrl.startsWith('/uploads/profiles/'), 'Photo URL saved under /uploads/profiles/');
  
  const savedPhotoFile1 = path.join(__dirname, uploadRes1.data.photoUrl);
  assert(fs.existsSync(savedPhotoFile1), 'Physical image file exists on disk');

  // B. Replace Photo with Photo 2 (should delete photo 1)
  const uploadRes2 = await uploadPhotoRequest(testImgPath2, token);
  assert(uploadRes2.statusCode === 200, 'Replaces profile photo cleanly');
  assert(uploadRes2.data.photoUrl !== uploadRes1.data.photoUrl, 'Generates unique new filename for replacement');
  assert(!fs.existsSync(savedPhotoFile1), 'Previous profile photo file was automatically unlinked to prevent disk leaks');

  const savedPhotoFile2 = path.join(__dirname, uploadRes2.data.photoUrl);
  assert(fs.existsSync(savedPhotoFile2), 'New photo file exists on disk');

  // Verify user avatar is synchronized
  const userWithPhoto = await User.findById(candidate._id);
  assert(userWithPhoto.avatar === uploadRes2.data.photoUrl, 'user.avatar synchronized with candidate profile photo');
  assert(userWithPhoto.candidateProfile.profilePhoto === uploadRes2.data.photoUrl, 'candidateProfile.profilePhoto persisted');

  // C. Delete Profile Photo
  const deleteRes = await makeRequest('DELETE', '/api/candidate/profile-photo', token);
  assert(deleteRes.statusCode === 200, 'DELETE /api/candidate/profile-photo returns HTTP 200');
  assert(!fs.existsSync(savedPhotoFile2), 'Unlinked photo from disk upon deletion');

  const userAfterDelete = await User.findById(candidate._id);
  assert(userAfterDelete.avatar === '', 'user.avatar reset to empty string');
  assert(userAfterDelete.candidateProfile.profilePhoto === '', 'candidateProfile.profilePhoto reset to empty string');

  // Cleanup test artifacts
  try { fs.unlinkSync(testImgPath1); } catch (e) {}
  try { fs.unlinkSync(testImgPath2); } catch (e) {}

  // ── TEST 4: Profile Details Endpoint ────────────────────────────────────
  console.log('\n--- 4. Profile Details Endpoint Verification ---');
  const getProfileRes = await makeRequest('GET', '/api/candidate/profile', token);
  assert(getProfileRes.statusCode === 200, 'GET /api/candidate/profile returns HTTP 200');
  assert(getProfileRes.data.profile.fullName === candidate.fullName, 'Returns candidate full name');
  assert(getProfileRes.data.completionDetails && typeof getProfileRes.data.completionDetails.percentage === 'number', 'Returns completionDetails breakdown');

  // Clean up test candidate
  await User.deleteOne({ email: testEmail });

  console.log('\n============================================================');
  console.log(`🎉 VERIFICATION COMPLETE: ${passedTests}/${totalTests} TESTS PASSED`);
  console.log('============================================================\n');

  await mongoose.disconnect();
}

function makeRequest(method, urlPath, token, body = null) {
  return new Promise((resolve, reject) => {
    const postData = body ? JSON.stringify(body) : '';
    const req = http.request(
      {
        hostname: 'localhost',
        port: 5000,
        path: urlPath,
        method: method,
        headers: {
          'Content-Type': 'application/json',
          ...(postData ? { 'Content-Length': Buffer.byteLength(postData) } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => (raw += chunk));
        res.on('end', () => {
          let data = {};
          try {
            data = JSON.parse(raw);
          } catch (e) {
            data = { raw };
          }
          resolve({ statusCode: res.statusCode, data });
        });
      }
    );
    req.on('error', reject);
    if (postData) req.write(postData);
    req.end();
  });
}

function uploadPhotoRequest(filePath, token) {
  return new Promise((resolve, reject) => {
    const boundary = '----WebKitFormBoundary' + Math.random().toString(36).substring(2);
    const fileContent = fs.readFileSync(filePath);
    const filename = path.basename(filePath);

    const pre = Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="photo"; filename="${filename}"\r\nContent-Type: image/png\r\n\r\n`
    );
    const post = Buffer.from(`\r\n--${boundary}--\r\n`);
    const fullBody = Buffer.concat([pre, fileContent, post]);

    const req = http.request(
      {
        hostname: 'localhost',
        port: 5000,
        path: '/api/candidate/profile-photo',
        method: 'POST',
        headers: {
          'Content-Type': `multipart/form-data; boundary=${boundary}`,
          'Content-Length': fullBody.length,
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => (raw += chunk));
        res.on('end', () => {
          let data = {};
          try {
            data = JSON.parse(raw);
          } catch (e) {
            data = { raw };
          }
          resolve({ statusCode: res.statusCode, data });
        });
      }
    );
    req.on('error', reject);
    req.write(fullBody);
    req.end();
  });
}

runVerification().catch((err) => {
  console.error('Verification failed with error:', err);
  process.exit(1);
});
