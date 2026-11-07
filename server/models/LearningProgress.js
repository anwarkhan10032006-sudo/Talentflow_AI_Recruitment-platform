const mongoose = require('mongoose');

const learningProgressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      index: true,
    },
    resourceId: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    provider: {
      type: String,
      enum: [
        'freeCodeCamp',
        'Coursera',
        'Khan Academy',
        'Microsoft Learn',
        'Google Cloud Skills Boost',
        'MDN Web Docs',
        'Official Docs',
        'Other',
      ],
      default: 'freeCodeCamp',
    },
    topic: {
      type: String,
      default: 'Software Engineering',
    },
    skill: {
      type: String,
      default: 'General',
    },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Intermediate',
    },
    duration: {
      type: String,
      default: '10 hours',
    },
    url: {
      type: String,
      required: true,
    },
    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    status: {
      type: String,
      enum: ['Not Started', 'In Progress', 'Completed'],
      default: 'In Progress',
    },
    hoursLogged: {
      type: Number,
      default: 0,
    },
    assessmentScore: {
      type: Number,
      default: 0,
    },
    assessmentPassed: {
      type: Boolean,
      default: false,
    },
    assessmentDate: {
      type: Date,
    },
    notes: {
      type: String,
      default: '',
    },
    completedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

learningProgressSchema.index({ user: 1, resourceId: 1 }, { unique: true });

module.exports = mongoose.model('LearningProgress', learningProgressSchema);
