const mongoose = require('mongoose');

async function fixCandidateEmployment() {
  await mongoose.connect('mongodb://127.0.0.1:27017/talentflow');
  require('../models/Job');
  require('../models/User');
  const Application = require('../models/Application');
  const User = require('../models/User');

  console.log('1. Fixing Microsoft Application (Frontend dev)...');
  const msApp = await Application.findById('6aec91858c1da51935d46434').populate('job');
  if (msApp) {
    msApp.status = 'Accepted';
    if (!msApp.offer) msApp.offer = {};
    msApp.offer.status = 'Accepted';
    msApp.offer.position = msApp.offer.position || 'Frontend dev';
    msApp.offer.company = 'Microsoft';
    msApp.stageHistory.push({
      stage: 'Accepted',
      note: 'Formal employment offer accepted as Frontend dev at Microsoft.',
      timestamp: new Date(),
    });
    await msApp.save();
    console.log('✅ Microsoft application status updated to Accepted.');
  }

  console.log('\n2. Updating NovaTech Solutions Application (Associate Software Engineer)...');
  const novaApp = await Application.findById('6aec62c552bad28376752453').populate('job');
  if (novaApp) {
    novaApp.status = 'Declined';
    if (!novaApp.offer) novaApp.offer = {};
    novaApp.offer.status = 'Declined';
    novaApp.offer.declineReason = 'Candidate accepted formal employment offer at Microsoft.';
    novaApp.stageHistory.push({
      stage: 'Declined',
      note: 'Offer declined: candidate accepted formal employment offer at Microsoft.',
      timestamp: new Date(),
    });
    await novaApp.save();
    console.log('✅ NovaTech application status updated to Declined (Candidate joined Microsoft).');
  }

  console.log('\n3. Verifying Anwar Khan Employee Profile...');
  const anwar = await User.findById('6aea0a6ecc28aa2d61981fde');
  if (anwar) {
    if (!anwar.roles.includes('employee')) {
      anwar.roles.push('employee');
    }
    anwar.employeeProfile = {
      ...(anwar.employeeProfile?.toObject ? anwar.employeeProfile.toObject() : anwar.employeeProfile || {}),
      organization: msApp?.job?.organization || anwar.employeeProfile?.organization,
      companyName: 'Microsoft',
      jobTitle: 'Frontend dev',
      department: 'Engineering',
      status: 'Active',
      joinedAt: msApp?.offer?.joiningDate || new Date('2026-12-01'),
      activationDate: new Date(),
      onboardingCompleted: true,
    };
    await anwar.save({ validateBeforeSave: false });
    console.log('✅ Anwar Khan employeeProfile bound strictly to Microsoft as Frontend dev.');
  }

  console.log('\nAll applications for Anwar Khan:');
  const allApps = await Application.find({ candidate: anwar._id }).populate('job');
  allApps.forEach((a) => {
    console.log({
      id: a._id,
      company: a.job?.company,
      title: a.job?.title,
      status: a.status,
      offerStatus: a.offer?.status,
    });
  });

  await mongoose.disconnect();
}

fixCandidateEmployment().catch(console.error);
