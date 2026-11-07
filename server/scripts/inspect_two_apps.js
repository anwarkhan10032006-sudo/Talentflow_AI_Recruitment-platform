const mongoose = require('mongoose');

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/talentflow');
  const Application = require('../models/Application');
  const Job = require('../models/Job');

  const msApp = await Application.findById('6aec91858c1da51935d46434').populate('job');
  console.log('Microsoft App:');
  console.log({
    id: msApp._id,
    jobTitle: msApp.job?.title,
    company: msApp.job?.company,
    status: msApp.status,
    offer: msApp.offer,
    stageHistory: msApp.stageHistory
  });

  const novaApp = await Application.findById('6aec62c552bad28376752453').populate('job');
  console.log('\nNovaTech App:');
  console.log({
    id: novaApp._id,
    jobTitle: novaApp.job?.title,
    company: novaApp.job?.company,
    status: novaApp.status,
    offer: novaApp.offer,
    stageHistory: novaApp.stageHistory
  });

  await mongoose.disconnect();
}

main().catch(console.error);
