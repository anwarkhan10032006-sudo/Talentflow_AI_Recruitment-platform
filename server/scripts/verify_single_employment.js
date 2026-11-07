const mongoose = require('mongoose');

async function verify() {
  await mongoose.connect('mongodb://127.0.0.1:27017/talentflow');
  require('../models/Job');
  const Application = require('../models/Application');
  const User = require('../models/User');

  const anwar = await User.findOne({ email: 'anwarkhan1003206@gmail.com' });
  const apps = await Application.find({ candidate: anwar._id }).populate('job');

  console.log('--- ANWAR KHAN EMPLOYEE BINDING ---');
  console.log('Company:', anwar.employeeProfile?.companyName);
  console.log('Title:', anwar.employeeProfile?.jobTitle);
  console.log('Status:', anwar.employeeProfile?.status);

  console.log('\n--- APPLICATIONS STATUS AUDIT ---');
  apps.forEach((a) => {
    console.log({
      company: a.job?.company,
      title: a.job?.title,
      status: a.status,
      offerStatus: a.offer?.status,
      declineReason: a.offer?.declineReason || undefined,
    });
  });

  const acceptedCount = apps.filter((a) => a.status === 'Accepted').length;
  console.log('\nTotal Accepted Applications:', acceptedCount);
  console.log('PASS SINGLE EMPLOYMENT CHECK:', acceptedCount === 1);

  await mongoose.disconnect();
}

verify().catch(console.error);
