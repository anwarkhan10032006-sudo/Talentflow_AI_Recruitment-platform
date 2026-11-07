const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');

const User = require('../models/User');
const Resume = require('../models/Resume');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Interview = require('../models/Interview');
const Message = require('../models/Message');
const Notification = require('../models/Notification');
const Organization = require('../models/Organization');

async function cleanDataset() {
  await mongoose.connect('mongodb://127.0.0.1:27017/talentflow');
  console.log('Connected to MongoDB talentflow');

  // 1. Locate primary accounts
  const anwar = await User.findOne({ email: 'anwarkhan1003206@gmail.com' });
  if (!anwar) throw new Error('Anwar Khan account not found!');
  console.log('Anwar Khan account:', anwar._id.toString());

  const recruiter = await User.findOne({ email: 'recruiter@talentflow.ai' });
  if (!recruiter) throw new Error('Recruiter account not found!');
  console.log('Sarah Jenkins recruiter:', recruiter._id.toString());

  let org = await Organization.findOne({ owner: recruiter._id });
  if (!org) {
    org = await Organization.findOne({});
  }
  console.log('Organization:', org?._id?.toString(), org?.name);

  // 2. Identify the 5 genuine jobs
  const genuineJobTitles = [
    'Senior Full Stack Engineer (React & Node.js)',
    'Frontend React Developer',
    'Backend Node.js & Cloud Engineer',
    'Associate Software Engineer (Campus Graduate)',
    'AI / ML Engineer (Python & NLP)',
  ];

  const genuineJobs = await Job.find({
    title: { $in: genuineJobTitles },
    recruiter: recruiter._id,
  });

  const genuineJobIds = genuineJobs.map((j) => j._id);
  console.log(`Found ${genuineJobs.length} genuine jobs to keep:`);
  genuineJobs.forEach((j) => console.log(`  - [${j._id}] ${j.title} (${j.company})`));

  // 3. Remove non-genuine test jobs (e.g. Audit Job, duplicate Principal Distributed Systems Architect, etc.)
  const deletedJobsResult = await Job.deleteMany({
    _id: { $nin: genuineJobIds },
  });
  console.log(`Deleted ${deletedJobsResult.deletedCount} obsolete/test jobs.`);

  // 4. Remove applications pointing to deleted jobs
  const deletedAppsResult = await Application.deleteMany({
    job: { $nin: genuineJobIds },
  });
  console.log(`Deleted ${deletedAppsResult.deletedCount} obsolete applications.`);

  // 5. Clean up Anwar Khan's resumes: Keep real Software Developer resume, deactivate/clean auditor resumes
  await Resume.updateMany(
    { user: anwar._id },
    { $set: { isActiveVersion: false, isDeleted: true } }
  );

  // Locate the genuine resume file in uploads
  const genuineUploadFile = 'resume-6aea0a6ecc28aa2d61981fde-1793809394681.pdf';
  const genuineFileUrl = `/uploads/${genuineUploadFile}`;
  const uploadPath = path.join(__dirname, '..', 'uploads', genuineUploadFile);
  const fileExists = fs.existsSync(uploadPath);
  console.log(`Genuine resume file exists on disk: ${fileExists} (${uploadPath})`);

  let realResume = await Resume.findOne({
    user: anwar._id,
    originalFileName: 'Anwar_Khan_Software_Developer.pdf',
  });

  const genuineResumeData = {
    user: anwar._id,
    version: 1,
    isActiveVersion: true,
    isDeleted: false,
    originalFileName: 'Anwar_Khan_Software_Developer.pdf',
    fileUrl: genuineFileUrl,
    fileSize: fileExists ? fs.statSync(uploadPath).size : 29183,
    mimeType: 'application/pdf',
    rawText: 'Anwar Khan Software Developer Bengaluru India Skills: React, Node.js, Express, JavaScript, TypeScript, Python, Flask, MongoDB, MySQL, Git, Postman, REST APIs, HTML5, CSS3',
    extractedData: {
      name: 'Anwar Khan',
      email: 'anwarkhan1003206@gmail.com',
      phone: '+91 98765 43210',
      location: 'Bengaluru, India',
      skills: [
        'React',
        'Node.js',
        'Express',
        'JavaScript',
        'TypeScript',
        'Python',
        'Flask',
        'MongoDB',
        'MySQL',
        'Git',
        'Postman',
        'REST APIs',
        'HTML5',
        'CSS3',
      ],
      education: [
        {
          degree: 'B.Tech in Computer Science & Engineering',
          institution: 'Apex Institute of Technology',
          year: '2024',
          cgpa: 8.8,
        },
      ],
      experience: [
        {
          title: 'Full Stack Developer Intern',
          company: 'TechFlow Solutions',
          duration: '6 Months',
          responsibilities: [
            'Built responsive React frontend dashboards with real-time Socket.IO communication.',
            'Engineered RESTful backend microservices in Node.js, Express, and MongoDB.',
            'Optimized database queries and API response latencies.',
          ],
        },
      ],
      projects: [
        {
          title: 'Talentflow AI Recruitment Platform',
          techStack: ['React', 'Node.js', 'Express', 'MongoDB'],
          description: 'Multi-role recruitment system with Gemini resume intelligence, weighted ATS match scoring, and interactive candidate dossier.',
        },
        {
          title: 'Cloud Service Telemetry Monitor',
          techStack: ['Python', 'Flask', 'MySQL'],
          description: 'Distributed system metrics monitor with automated threshold alerts.',
        },
      ],
      certifications: [
        {
          name: 'Meta Certified Front-End Developer',
          issuer: 'Meta / Coursera',
          year: '2023',
        },
      ],
    },
    analysis: {
      source: 'gemini',
      summary: 'Proficient full stack developer with practical experience in React, Node.js, Express, MongoDB, and Python.',
      technicalSkills: ['React', 'Node.js', 'Express', 'JavaScript', 'MongoDB', 'Python', 'Flask'],
      strengths: ['Modern full-stack web architectures', 'REST API design', 'Database modeling and optimization'],
    },
  };

  if (!realResume) {
    realResume = await Resume.create(genuineResumeData);
  } else {
    Object.assign(realResume, genuineResumeData);
    await realResume.save();
  }
  console.log('Genuine active resume verified for Anwar Khan:', realResume._id.toString());

  // 6. Delete existing applications for Anwar Khan to rebuild a clean 4-application set
  await Application.deleteMany({ candidate: anwar._id });
  await Interview.deleteMany({ candidate: anwar._id });
  await Message.deleteMany({ sender: anwar._id });
  await Message.deleteMany({ recipient: anwar._id });

  // Map 4 genuine jobs
  const jobFrontend = genuineJobs.find((j) => j.title.includes('Frontend React'));
  const jobFullStack = genuineJobs.find((j) => j.title.includes('Senior Full Stack'));
  const jobBackend = genuineJobs.find((j) => j.title.includes('Backend Node.js'));
  const jobCampus = genuineJobs.find((j) => j.title.includes('Associate Software Engineer'));

  // ── APP 1: Frontend React Developer (Shortlisted)
  const app1 = await Application.create({
    job: jobFrontend._id,
    candidate: anwar._id,
    recruiter: recruiter._id,
    status: 'Shortlisted',
    matchScore: 91,
    criteriaScores: {
      technicalSkills: 95,
      education: 90,
      projects: 90,
      experience: 85,
      eligibility: 100,
      certifications: 80,
      additionalSkills: 85,
    },
    eligibility: {
      status: 'Eligible',
      details: ['Meets educational qualification', 'Required skills verified'],
      missingCriteria: [],
    },
    resumeSubmitted: {
      resumeId: realResume._id,
      url: genuineFileUrl,
      fileName: 'Anwar_Khan_Software_Developer.pdf',
      version: 1,
      extractedSkills: realResume.extractedData.skills,
      extractedData: realResume.extractedData,
      analysis: realResume.analysis,
    },
    stageHistory: [
      {
        stage: 'Applied',
        timestamp: new Date(Date.now() - 5 * 24 * 3600 * 1000),
        note: 'Application submitted directly by candidate.',
      },
      {
        stage: 'Shortlisted',
        timestamp: new Date(Date.now() - 3 * 24 * 3600 * 1000),
        note: 'Candidate shortlisted for strong React and front-end component depth.',
        changedBy: recruiter._id,
      },
    ],
    recruiterNotes: [
      {
        author: recruiter._id,
        authorName: recruiter.fullName,
        content: 'Solid frontend fundamentals. UI portfolio demonstrates clean component composition.',
        createdAt: new Date(Date.now() - 3 * 24 * 3600 * 1000),
      },
    ],
    candidateNote: 'Excited about CloudScale Dynamics design system and frontend challenges.',
    appliedDate: new Date(Date.now() - 5 * 24 * 3600 * 1000),
  });

  // ── APP 2: Senior Full Stack Engineer (Interview)
  const app2 = await Application.create({
    job: jobFullStack._id,
    candidate: anwar._id,
    recruiter: recruiter._id,
    status: 'Interview',
    matchScore: 94,
    criteriaScores: {
      technicalSkills: 96,
      education: 90,
      projects: 95,
      experience: 88,
      eligibility: 100,
      certifications: 85,
      additionalSkills: 90,
    },
    eligibility: {
      status: 'Eligible',
      details: ['Meets all mandatory criteria'],
      missingCriteria: [],
    },
    resumeSubmitted: {
      resumeId: realResume._id,
      url: genuineFileUrl,
      fileName: 'Anwar_Khan_Software_Developer.pdf',
      version: 1,
      extractedSkills: realResume.extractedData.skills,
      extractedData: realResume.extractedData,
      analysis: realResume.analysis,
    },
    stageHistory: [
      {
        stage: 'Applied',
        timestamp: new Date(Date.now() - 7 * 24 * 3600 * 1000),
        note: 'Application submitted directly by candidate.',
      },
      {
        stage: 'Shortlisted',
        timestamp: new Date(Date.now() - 5 * 24 * 3600 * 1000),
        note: 'High ATS match score across React and Node.js stack.',
        changedBy: recruiter._id,
      },
      {
        stage: 'Screening',
        timestamp: new Date(Date.now() - 3 * 24 * 3600 * 1000),
        note: 'Completed initial phone screening. Candidate communicated effectively.',
        changedBy: recruiter._id,
      },
      {
        stage: 'Interview',
        timestamp: new Date(Date.now() - 1 * 24 * 3600 * 1000),
        note: 'Moved to technical assessment round with Engineering Lead.',
        changedBy: recruiter._id,
      },
    ],
    interview: {
      round: 'Technical Round 1: System & Coding',
      date: new Date(Date.now() + 2 * 24 * 3600 * 1000),
      time: '11:00 AM',
      type: 'Video Call',
      interviewer: 'David Chen, Lead Architect',
      meetingLink: 'https://meet.talentflow.ai/tf-room-eng',
      instructions: 'Please join 5 minutes early with your IDE ready for live coding.',
      confirmationStatus: 'Confirmed',
    },
    recruiterNotes: [
      {
        author: recruiter._id,
        authorName: recruiter.fullName,
        content: 'Strong cultural fit. Scheduled Technical Round 1 with David Chen.',
        createdAt: new Date(Date.now() - 1 * 24 * 3600 * 1000),
      },
    ],
    appliedDate: new Date(Date.now() - 7 * 24 * 3600 * 1000),
  });

  // Schedule an Interview document for App 2
  await Interview.create({
    application: app2._id,
    job: jobFullStack._id,
    candidate: anwar._id,
    recruiter: recruiter._id,
    organization: org._id,
    round: 'Technical Round 1: System & Coding',
    interviewType: 'Technical',
    date: new Date(Date.now() + 2 * 24 * 3600 * 1000),
    startTime: '11:00 AM',
    endTime: '12:00 PM',
    timezone: 'Asia/Kolkata',
    interviewer: {
      name: 'David Chen',
      email: 'david.chen@techflow.ai',
    },
    meetingLink: 'https://meet.talentflow.ai/tf-room-eng',
    instructions: 'Live architectural coding challenge and Node.js optimization assessment.',
    confirmationStatus: 'Confirmed',
    status: 'Scheduled',
  });

  // Add conversation message for App 2
  await Message.create({
    application: app2._id,
    sender: recruiter._id,
    recipient: anwar._id,
    senderRole: 'recruiter',
    content: 'Hi Anwar, we are thrilled with your profile and have scheduled Technical Round 1 for you. Please let us know if you need any adjustments.',
    createdAt: new Date(Date.now() - 20 * 3600 * 1000),
    isRead: true,
  });

  await Message.create({
    application: app2._id,
    sender: anwar._id,
    recipient: recruiter._id,
    senderRole: 'candidate',
    content: 'Thank you Sarah! I have confirmed attendance and look forward to meeting David Chen.',
    createdAt: new Date(Date.now() - 15 * 3600 * 1000),
    isRead: true,
  });

  // ── APP 3: Backend Node.js & Cloud Engineer (Applied)
  const app3 = await Application.create({
    job: jobBackend._id,
    candidate: anwar._id,
    recruiter: recruiter._id,
    status: 'Applied',
    matchScore: 87,
    criteriaScores: {
      technicalSkills: 88,
      education: 90,
      projects: 85,
      experience: 85,
      eligibility: 100,
      certifications: 75,
      additionalSkills: 80,
    },
    eligibility: {
      status: 'Eligible',
      details: ['Meets all mandatory criteria'],
      missingCriteria: [],
    },
    resumeSubmitted: {
      resumeId: realResume._id,
      url: genuineFileUrl,
      fileName: 'Anwar_Khan_Software_Developer.pdf',
      version: 1,
      extractedSkills: realResume.extractedData.skills,
      extractedData: realResume.extractedData,
      analysis: realResume.analysis,
    },
    stageHistory: [
      {
        stage: 'Applied',
        timestamp: new Date(Date.now() - 2 * 24 * 3600 * 1000),
        note: 'Application submitted directly by candidate.',
      },
    ],
    appliedDate: new Date(Date.now() - 2 * 24 * 3600 * 1000),
  });

  // ── APP 4: Associate Software Engineer (Offer)
  const app4 = await Application.create({
    job: jobCampus._id,
    candidate: anwar._id,
    recruiter: recruiter._id,
    status: 'Offer',
    matchScore: 96,
    criteriaScores: {
      technicalSkills: 98,
      education: 95,
      projects: 95,
      experience: 90,
      eligibility: 100,
      certifications: 90,
      additionalSkills: 95,
    },
    eligibility: {
      status: 'Eligible',
      details: ['Eligible graduate', 'Verified high academic and technical competency'],
      missingCriteria: [],
    },
    resumeSubmitted: {
      resumeId: realResume._id,
      url: genuineFileUrl,
      fileName: 'Anwar_Khan_Software_Developer.pdf',
      version: 1,
      extractedSkills: realResume.extractedData.skills,
      extractedData: realResume.extractedData,
      analysis: realResume.analysis,
    },
    stageHistory: [
      {
        stage: 'Applied',
        timestamp: new Date(Date.now() - 10 * 24 * 3600 * 1000),
        note: 'Application submitted directly by candidate.',
      },
      {
        stage: 'Shortlisted',
        timestamp: new Date(Date.now() - 8 * 24 * 3600 * 1000),
        note: 'Top match in campus graduate pool.',
        changedBy: recruiter._id,
      },
      {
        stage: 'Interview',
        timestamp: new Date(Date.now() - 4 * 24 * 3600 * 1000),
        note: 'Completed all technical and executive interview rounds with Strong Hire recommendation.',
        changedBy: recruiter._id,
      },
      {
        stage: 'Offer',
        timestamp: new Date(Date.now() - 1 * 24 * 3600 * 1000),
        note: 'Formal offer extended at 14 LPA.',
        changedBy: recruiter._id,
      },
    ],
    offer: {
      position: 'Associate Software Engineer',
      company: 'NovaTech Solutions',
      salary: '14 LPA (₹14,00,000 / year)',
      offerDate: new Date(Date.now() - 1 * 24 * 3600 * 1000),
      joiningDate: new Date(Date.now() + 25 * 24 * 3600 * 1000),
      offerDetails: 'We are delighted to extend you a formal offer with competitive health insurance, annual performance bonus, and flexible hybrid working options.',
      status: 'Pending',
    },
    recruiterNotes: [
      {
        author: recruiter._id,
        authorName: recruiter.fullName,
        content: 'Unanimous Strong Hire decision across all evaluation panels. Extended offer package at 14 LPA.',
        createdAt: new Date(Date.now() - 1 * 24 * 3600 * 1000),
      },
    ],
    appliedDate: new Date(Date.now() - 10 * 24 * 3600 * 1000),
  });

  // 7. Update Job applicant counts
  for (const j of genuineJobs) {
    const count = await Application.countDocuments({ job: j._id });
    j.applicantsCount = count;
    await j.save();
  }

  console.log('Dataset cleanup complete!');
  console.log(`Created 4 clean applications for Anwar Khan:`);
  console.log(`  1. Frontend React Developer [${app1._id}] -> Shortlisted`);
  console.log(`  2. Senior Full Stack Engineer [${app2._id}] -> Interview`);
  console.log(`  3. Backend Node.js & Cloud Engineer [${app3._id}] -> Applied`);
  console.log(`  4. Associate Software Engineer [${app4._id}] -> Offer`);

  await mongoose.disconnect();
}

cleanDataset().catch((err) => {
  console.error('cleanDataset error:', err);
  process.exit(1);
});
