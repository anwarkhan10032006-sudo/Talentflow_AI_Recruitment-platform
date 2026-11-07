const mongoose = require('mongoose');
const Resume = require('../models/Resume');
const User = require('../models/User');
const Job = require('../models/Job');

async function test() {
  await mongoose.connect('mongodb://127.0.0.1:27017/talentflow');
  const user = await User.findOne({ email: 'anwarkhan1003206@gmail.com' }).lean();
  console.log('User candidateProfile:', {
    skills: user?.candidateProfile?.skills,
    experienceYears: user?.candidateProfile?.experienceYears,
    education: user?.candidateProfile?.education,
  });

  const resumes = await Resume.find({ user: user._id }).lean();
  console.log('Total Resumes count:', resumes.length);
  for (const r of resumes) {
    console.log({
      id: r._id,
      name: r.originalFileName,
      version: r.version,
      active: r.isActiveVersion,
      deleted: r.isDeleted,
      skills: r.extractedData?.skills,
      experience: r.extractedData?.experience?.map((e) => ({ title: e.title, duration: e.duration, dates: e.dates })),
      totalYears: r.extractedData?.totalExperienceYears,
      education: r.extractedData?.education,
    });
  }

  const jobs = await Job.find().lean();
  console.log('Jobs:');
  jobs.forEach((j) => {
    console.log({
      id: j._id,
      title: j.title,
      requiredSkills: j.requiredSkills,
      experience: j.experience,
      minEducation: j.minEducation,
    });
  });

  await mongoose.disconnect();
}
test().catch(console.error);
