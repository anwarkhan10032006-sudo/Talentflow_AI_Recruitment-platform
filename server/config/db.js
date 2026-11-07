const mongoose = require('mongoose');

let mongoMemoryServer = null;

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/talentflow';

    console.log(`Connecting to MongoDB at: ${mongoUri.replace(/:[^:@]+@/, ':****@')}`);

    try {
      await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 2500,
      });
      console.log('✅ Connected to MongoDB successfully.');
      return;
    } catch (err) {
      console.error('❌ Failed to connect to MongoDB at', mongoUri, '- ensure the database service is running.', err.message);
      process.exit(1);
    }
  } catch (error) {
    console.error('❌ Failed to connect to any MongoDB instance:', error.message);
    process.exit(1);
  }
};

const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    if (mongoMemoryServer) {
      await mongoMemoryServer.stop();
    }
  } catch (error) {
    console.error('Error disconnecting MongoDB:', error);
  }
};

module.exports = { connectDB, disconnectDB };
