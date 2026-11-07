const mongoose = require('mongoose');

async function fix() {
  await mongoose.connect('mongodb://localhost:27017/talentflow');
  require('../models/User');
  require('../models/Job');
  const Application = require('../models/Application');
  const Message = require('../models/Message');

  // 1. Unset rejectionFeedback from 6aec91858c1da51935d46434
  const resApp = await Application.collection.updateOne(
    { _id: new mongoose.Types.ObjectId('6aec91858c1da51935d46434') },
    { $unset: { rejectionFeedback: '' } }
  );
  console.log('Unset rejectionFeedback on 6aec91858c1da51935d46434:', resApp);

  // 2. Mark any unread rejection messages as read
  const resMsg = await Message.collection.updateMany(
    {
      recipient: new mongoose.Types.ObjectId('6aea0a6ecc28aa2d61981fde'),
      isRead: false,
      content: { $regex: 'Application Status Update — Decision' },
    },
    { $set: { isRead: true } }
  );
  console.log('Marked rejection messages read:', resMsg);

  // 3. Verify clean state
  const app = await Application.findById('6aec91858c1da51935d46434');
  console.log('APP rejectionFeedback is now:', app.rejectionFeedback);

  await mongoose.disconnect();
}
fix();
