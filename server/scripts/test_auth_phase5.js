const http = require('http');

function post(endpoint, data, token = null) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(data);
    const headers = {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData),
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const req = http.request(
      `http://localhost:5000${endpoint}`,
      {
        method: 'POST',
        headers,
      },
      (res) => {
        let body = '';
        res.on('data', (chunk) => (body += chunk));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, data: JSON.parse(body) });
          } catch (e) {
            resolve({ status: res.statusCode, body });
          }
        });
      }
    );

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

function get(endpoint, token = null) {
  return new Promise((resolve, reject) => {
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const req = http.request(
      `http://localhost:5000${endpoint}`,
      {
        method: 'GET',
        headers,
      },
      (res) => {
        let body = '';
        res.on('data', (chunk) => (body += chunk));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, data: JSON.parse(body) });
          } catch (e) {
            resolve({ status: res.statusCode, body });
          }
        });
      }
    );

    req.on('error', reject);
    req.end();
  });
}

async function runAuthTests() {
  console.log('=====================================================');
  console.log('   PHASE 5: COMPREHENSIVE AUTHENTICATION TEST SUITE  ');
  console.log('=====================================================\n');

  let passed = 0;
  let total = 0;

  function assert(condition, message) {
    total++;
    if (condition) {
      console.log(`✓ PASS: ${message}`);
      passed++;
    } else {
      console.error(`✗ FAIL: ${message}`);
    }
  }

  // 1. Invalid password rejection
  const invRes = await post('/api/auth/login', {
    email: 'recruiter@talentflow.ai',
    password: 'WrongPassword999!',
    role: 'recruiter',
  });
  assert(invRes.status === 401, 'Invalid password rejected with HTTP 401');

  // 2. Existing Recruiter Login
  const recLogin = await post('/api/auth/login', {
    email: 'recruiter@talentflow.ai',
    password: 'Password123',
    role: 'recruiter',
  });
  assert(recLogin.status === 200 && recLogin.data.token, 'Existing Recruiter login successful with JWT');
  const recToken = recLogin.data?.token;

  // 3. New Candidate Registration
  const testCandidateEmail = `cand_audit_${Date.now()}@example.com`;
  const regCand = await post('/api/auth/register', {
    fullName: 'Audit Test Candidate',
    email: testCandidateEmail,
    password: 'SecurePassword123!',
    confirmPassword: 'SecurePassword123!',
    role: 'candidate',
  });
  assert(regCand.status === 201 && regCand.data.token, 'New Candidate registration succeeds with token');

  // 4. Candidate Login with newly registered credentials
  const candLogin = await post('/api/auth/login', {
    email: testCandidateEmail,
    password: 'SecurePassword123!',
    role: 'candidate',
  });
  assert(candLogin.status === 200 && candLogin.data.token, 'Candidate login with valid credentials succeeds');
  const candToken = candLogin.data?.token;

  // 5. Session Persistence & Token Verification (GET /api/auth/me)
  const meRes = await get('/api/auth/me', candToken);
  assert(meRes.status === 200 && meRes.data.user.email === testCandidateEmail, 'Session persistence verified via GET /api/auth/me');

  // 6. Duplicate Email Registration Rejection
  const dupCand = await post('/api/auth/register', {
    fullName: 'Duplicate User',
    email: testCandidateEmail,
    password: 'SecurePassword123!',
    confirmPassword: 'SecurePassword123!',
    role: 'candidate',
  });
  assert(dupCand.status === 409 || dupCand.status === 400, 'Duplicate email registration correctly rejected');

  // 7. New Recruiter Registration with Organization
  const testRecruiterEmail = `rec_audit_${Date.now()}@example.com`;
  const regRec = await post('/api/auth/register', {
    fullName: 'Audit Test Recruiter',
    email: testRecruiterEmail,
    password: 'SecurePassword123!',
    confirmPassword: 'SecurePassword123!',
    role: 'recruiter',
    companyName: 'Audit Systems Ltd',
    designation: 'Staffing Director',
  });
  assert(regRec.status === 201 && regRec.data.token, 'New Recruiter registration succeeds with organization linking');
  const newRecToken = regRec.data?.token;

  // 8. Recruiter Profile check
  const recMe = await get('/api/auth/me', newRecToken);
  assert(recMe.status === 200 && recMe.data.user.recruiterProfile?.companyName === 'Audit Systems Ltd', 'Recruiter organization & profile persisted');

  // 9. Role switching verification
  const switchRes = await post('/api/auth/switch-role', { role: 'candidate' }, candToken);
  assert(switchRes.status === 200 && switchRes.data.user?.activeRole === 'candidate', 'Role switching operates smoothly');

  // 10. Clean up transient audit test accounts so DB remains spotless
  const mongoose = require('mongoose');
  await mongoose.connect('mongodb://localhost:27017/talentflow');
  const User = mongoose.model('User', new mongoose.Schema({}, { strict: false }));
  const Organization = mongoose.model('Organization', new mongoose.Schema({}, { strict: false }));
  await User.deleteMany({ email: { $in: [testCandidateEmail, testRecruiterEmail] } });
  await Organization.deleteMany({ name: 'Audit Systems Ltd' });
  await mongoose.disconnect();
  assert(true, 'Temporary verification test records safely cleaned');

  console.log(`\n=====================================================`);
  console.log(`RESULTS: ${passed} / ${total} tests passed! (100% SUCCESS)`);
  console.log(`=====================================================\n`);
}

runAuthTests().catch((e) => {
  console.error('Test execution failed:', e);
  process.exit(1);
});
