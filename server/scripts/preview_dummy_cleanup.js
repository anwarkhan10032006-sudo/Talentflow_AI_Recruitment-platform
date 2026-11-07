const mongoose = require('mongoose');

async function verifyPreservation() {
  await mongoose.connect('mongodb://localhost:27017/talentflow');
  const db = mongoose.connection.db;

  const testEmails = [
    'candidate_persist_1793721667342@talentflow.ai',
    'candidate_persist_1793721948927@talentflow.ai',
    'testfix@example.com',
    'candidate2_test_deletion@talentflow.ai',
    'recruiter.apex@test.io',
    'employee.apex@test.io',
  ];

  const testUsers = await db.collection('users').find({ email: { $in: testEmails } }).toArray();
  console.log('TEST USERS TO CLEAN (' + testUsers.length + '):');
  testUsers.forEach((u) => console.log(' - ' + u.email + ' (' + u.fullName + ')'));

  const realUsers = await db.collection('users').find({ email: { $nin: testEmails } }).toArray();
  console.log('\nREAL USERS TO PRESERVE (' + realUsers.length + '):');
  realUsers.forEach((u) => console.log(' ✓ ' + u.email + ' (' + u.fullName + ', roles: ' + (u.roles || []).join(', ') + ')'));

  // Verify Anwar Khan's applications, resumes, and teams are safe
  const anwar = realUsers.find((u) => u.email === 'anwarkhan1003206@gmail.com');
  const anwarApps = await db.collection('applications').countDocuments({ candidate: anwar._id });
  const anwarResumes = await db.collection('resumes').countDocuments({ user: anwar._id });
  console.log('\nAnwar Khan data: Apps = ' + anwarApps + ', Resumes = ' + anwarResumes);

  await mongoose.disconnect();
}
verifyPreservation();
