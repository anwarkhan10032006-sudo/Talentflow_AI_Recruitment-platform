const mongoose = require('mongoose');

async function cleanDummyData() {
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

  // 1. Locate test users
  const testUsers = await db.collection('users').find({ email: { $in: testEmails } }).toArray();
  const testUserIds = testUsers.map((u) => u._id);

  console.log(`Found ${testUsers.length} test accounts to safely remove:`);
  testUsers.forEach((u) => console.log(`  - ${u.email} (${u._id})`));

  if (testUserIds.length > 0) {
    // 2. Remove test resumes
    const resRes = await db.collection('resumes').deleteMany({ user: { $in: testUserIds } });
    console.log(`✓ Deleted ${resRes.deletedCount} test resume documents.`);

    // 3. Remove test organizations owned by test users
    const orgRes = await db.collection('organizations').deleteMany({ owner: { $in: testUserIds } });
    console.log(`✓ Deleted ${orgRes.deletedCount} test organization documents.`);

    // 4. Remove test teams owned/led by test users
    const teamRes = await db.collection('teams').deleteMany({ leader: { $in: testUserIds } });
    console.log(`✓ Deleted ${teamRes.deletedCount} test team documents.`);

    // 5. Remove test invitations
    const invRes = await db.collection('employeeinvitations').deleteMany({
      $or: [{ invitedBy: { $in: testUserIds } }, { email: { $in: testEmails } }],
    });
    console.log(`✓ Deleted ${invRes.deletedCount} test employee invitations.`);

    // 6. Delete test users
    const userRes = await db.collection('users').deleteMany({ _id: { $in: testUserIds } });
    console.log(`✓ Deleted ${userRes.deletedCount} test user accounts.`);
  }

  // 7. Verify all real accounts are completely intact
  const remainingUsers = await db.collection('users').find({}).toArray();
  console.log(`\n✅ Remaining Active Genuine Users (${remainingUsers.length}):`);
  remainingUsers.forEach((u) => console.log(`  ✓ ${u.email} (${u.fullName}, roles: ${(u.roles || []).join(', ')})`));

  await mongoose.disconnect();
}

cleanDummyData().catch((err) => {
  console.error('Clean dummy data failed:', err);
  process.exit(1);
});
