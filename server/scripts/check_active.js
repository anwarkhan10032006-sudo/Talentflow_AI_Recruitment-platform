const mongoose = require('mongoose');
const Resume = require('../models/Resume');
const User = require('../models/User');

async function test() {
  await mongoose.connect('mongodb://127.0.0.1:27017/talentflow');
  const user = await User.findOne({ email: 'anwarkhan1003206@gmail.com' });
  const activeResume = await Resume.findOne({ user: user._id, isActiveVersion: true });
  console.log('Active Resume:', {
    id: activeResume?._id,
    name: activeResume?.originalFileName,
    version: activeResume?.version,
    isDeleted: activeResume?.isDeleted,
    skills: activeResume?.extractedData?.skills,
    experience: activeResume?.extractedData?.experience,
    education: activeResume?.extractedData?.education,
    totalExperienceYears: activeResume?.extractedData?.totalExperienceYears,
    analysis: activeResume?.analysis
  });
  await mongoose.disconnect();
}
test().catch(console.error);
