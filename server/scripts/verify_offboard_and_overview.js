const mongoose = require('mongoose');

async function test() {
  await mongoose.connect('mongodb://localhost:27017/talentflow');
  require('../models/User');
  require('../models/Job');
  const Application = require('../models/Application');
  const Message = require('../models/Message');

  const app = await Application.findById('6aec91858c1da51935d46434')
    .populate('candidate', 'fullName email avatar candidateProfile roles employeeProfile createdAt')
    .populate('job');
  
  console.log('CANDIDATE ROLES:', app.candidate.roles);
  console.log('EMPLOYEE PROFILE STATUS:', app.candidate.employeeProfile ? app.candidate.employeeProfile.status : null);
  console.log('APP STATUS:', app.status);
  console.log('APP REJECTION FEEDBACK:', app.rejectionFeedback);
  
  const isOffboarded = app.status === 'Offboarded';
  const isEmployee = !isOffboarded && Boolean(
    (app.candidate && app.candidate.roles && app.candidate.roles.includes('employee') && app.candidate.employeeProfile && app.candidate.employeeProfile.status === 'Active') ||
    (app.candidate && app.candidate.employeeProfile && app.candidate.employeeProfile.status === 'Active') ||
    app.status === 'Accepted'
  );
  
  console.log('IS EMPLOYEE EVALUATION:', isEmployee);
  console.log('BUTTON SHOWN IN DOSSIER:', isEmployee ? 'Offboard' : 'Reject Candidate');

  // Verify Candidate Overview upcomingActivities
  const unreadMessagesRaw = await Message.find({
    recipient: app.candidate._id,
    isRead: false,
  })
    .populate('sender', 'fullName')
    .populate({
      path: 'application',
      populate: { path: 'job', select: 'title company' },
    })
    .sort({ createdAt: -1 })
    .limit(8);

  const filteredMessages = unreadMessagesRaw
    .filter((msg) => {
      if (msg.application?.status === 'Accepted' && msg.content?.includes('Application Status Update — Decision')) {
        return false;
      }
      return true;
    })
    .slice(0, 4);

  console.log('UNREAD REJECTION MESSAGES SURFACED IN OVERVIEW:', filteredMessages.filter(m => m.content?.includes('Application Status Update — Decision')).length);

  await mongoose.disconnect();
}
test();
