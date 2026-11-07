const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema(
  {
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: [true, 'Application reference is required'],
      index: true,
    },
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: [true, 'Job reference is required'],
      index: true,
    },
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Candidate reference is required'],
      index: true,
    },
    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Recruiter reference is required'],
      index: true,
    },
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      index: true,
    },
    round: {
      type: String,
      required: [true, 'Interview round is required'],
      trim: true,
      default: 'Round 1: Technical Assessment',
    },
    interviewType: {
      type: String,
      enum: ['Screening', 'Technical', 'HR', 'Managerial', 'Behavioral', 'Video Call', 'In-Person', 'Phone', 'Other'],
      default: 'Technical',
    },
    date: {
      type: Date,
      required: [true, 'Interview date is required'],
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
      default: '10:00 AM',
    },
    endTime: {
      type: String,
      required: [true, 'End time is required'],
      default: '11:00 AM',
    },
    timezone: {
      type: String,
      default: 'Asia/Kolkata',
    },
    interviewer: {
      name: { type: String, default: 'Engineering Lead' },
      email: { type: String, default: '' },
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    },
    meetingLink: {
      type: String,
      default: 'https://meet.talentflow.ai/tf-room',
    },
    instructions: {
      type: String,
      default: 'Please be prepared 5 minutes early with your camera and microphone enabled.',
    },
    confirmationStatus: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Reschedule Requested', 'Rescheduled', 'Completed', 'Cancelled'],
      default: 'Pending',
    },
    rescheduleReason: {
      type: String,
      default: '',
    },
    rescheduledAt: {
      type: Date,
    },
    rescheduleHistory: [
      {
        requestedAt: { type: Date, default: Date.now },
        requestedBy: { type: String, enum: ['candidate', 'recruiter'], default: 'candidate' },
        reason: { type: String, default: '' },
        status: { type: String, enum: ['Pending', 'Approved', 'Declined'], default: 'Pending' },
        recruiterResponse: { type: String, default: '' },
        respondedAt: { type: Date },
      },
    ],
    evaluation: {
      technicalKnowledge: { type: Number, min: 0, max: 5, default: 0 },
      problemSolving: { type: Number, min: 0, max: 5, default: 0 },
      communication: { type: Number, min: 0, max: 5, default: 0 },
      practicalSkills: { type: Number, min: 0, max: 5, default: 0 },
      overallScore: { type: Number, min: 0, max: 100, default: 0 },
      strengths: { type: String, default: '' },
      areasForImprovement: { type: String, default: '' },
      comments: { type: String, default: '' },
      recommendation: {
        type: String,
        enum: ['Proceed', 'Hold', 'Reject', 'Extend Offer', 'Pending'],
        default: 'Pending',
      },
      evaluatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      evaluatedAt: { type: Date },
    },
    status: {
      type: String,
      enum: ['Scheduled', 'In Progress', 'Completed', 'Cancelled'],
      default: 'Scheduled',
    },
  },
  {
    timestamps: true,
  }
);

// Index to detect scheduling conflicts for the same interviewer on the same date
interviewSchema.index({ 'interviewer.email': 1, date: 1 });
interviewSchema.index({ organization: 1, date: 1 });

module.exports = mongoose.model('Interview', interviewSchema);
