const mongoose = require('mongoose');

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/talentflow');
  const Application = require('../models/Application');
  const User = require('../models/User');
  const Job = require('../models/Job');

  const apps = await Application.find().populate('job').populate('candidate');
  console.log(`Total applications: ${apps.length}`);
  apps.forEach((a) => {
    console.log({
      id: a._id,
      candidate: a.candidate?.fullName,
      email: a.candidate?.email,
      job: a.job?.title,
      company: a.job?.company,
      status: a.status,
      offerStatus: a.offer?.status,
    });
  });

  const users = await User.find({ roles: 'employee' });
  console.log(`\nEmployees (${users.length}):`);
  users.forEach((u) => {
    console.log({
      id: u._id,
      fullName: u.fullName,
      email: u.email,
      roles: u.roles,
      activeRole: u.activeRole,
      empProfile: u.employeeProfile,
    });
  });

  await mongoose.disconnect();
}

main().catch(console.error);
