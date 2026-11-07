const mongoose = require('mongoose');

async function fix() {
  await mongoose.connect('mongodb://localhost:27017/talentflow');
  const Application = mongoose.model('Application', new mongoose.Schema({}, { strict: false }));
  const Message = mongoose.model('Message', new mongoose.Schema({}, { strict: false }));
  const User = mongoose.model('User', new mongoose.Schema({}, { strict: false }));

  // 1. Clean Application 6aec91858c1da51935d46434
  const app = await Application.findById('6aec91858c1da51935d46434');
  if (app) {
    app.rejectionFeedback = null;
    if (Array.isArray(app.stageHistory)) {
      app.stageHistory = app.stageHistory.filter((s) => s.stage !== 'Rejected');
    }
    app.status = 'Accepted';
    if (app.offer) {
      app.offer.status = 'Accepted';
    }
    await app.save();
    console.log('App 6aec91858c1da51935d46434 cleaned. rejectionFeedback is now:', app.rejectionFeedback);
  }

  // 2. Mark any rejection message for this application as read
  const resMsg = await Message.updateMany(
    {
      application: new mongoose.Types.ObjectId('6aec91858c1da51935d46434'),
      content: { $regex: 'Application Status Update — Decision' },
    },
    { $set: { isRead: true } }
  );
  console.log('Marked rejection messages read:', resMsg);

  // 3. Verify Anwar Khan user has employee role
  const user = await User.findById('6aea0a6ecc28aa2d61981fde');
  if (user) {
    const roles = user.roles || [];
    if (!roles.includes('employee')) {
      roles.push('employee');
      user.roles = roles;
    }
    user.activeRole = 'candidate';
    if (!user.employeeProfile) {
      user.employeeProfile = {};
    }
    user.employeeProfile.status = 'Active';
    user.employeeProfile.companyName = 'Microsoft';
    user.employeeProfile.jobTitle = 'Frontend dev';
    await user.save();
    console.log('User 6aea0a6ecc28aa2d61981fde verified with active employeeProfile & roles:', user.roles);
  }

  await mongoose.disconnect();
}
fix();
