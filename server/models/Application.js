const mongoose = require('mongoose');

const stageHistorySchema = new mongoose.Schema(
  {
    stage: {
      type: String,
      enum: [
        'Applied',
        'Shortlisted',
        'Screening',
        'Interview',
        'Offer',
        'Accepted',
        'Declined',
        'Rejected',
        'Withdrawn',
        'Offboarded',
      ],
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
    note: {
      type: String,
      default: '',
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { _id: false }
);

const interviewSchema = new mongoose.Schema(
  {
    round: { type: String, default: 'Technical Round 1' },
    date: { type: Date },
    time: { type: String, default: '10:00 AM' },
    type: { type: String, enum: ['Video Call', 'Technical Assessment', 'In-Person', 'Phone'], default: 'Video Call' },
    interviewer: { type: String, default: 'Engineering Lead' },
    meetingLink: { type: String, default: 'https://meet.talentflow.ai/tf-room' },
    instructions: { type: String, default: 'Please join 5 minutes early with your IDE ready for live coding.' },
    confirmationStatus: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Reschedule Requested', 'Rescheduled', 'Completed', 'Cancelled'],
      default: 'Pending',
    },
    rescheduleReason: { type: String, default: '' },
    rescheduledAt: { type: Date },
  },
  { _id: false }
);

const offerSchema = new mongoose.Schema(
  {
    position: { type: String, default: '' },
    company: { type: String, default: '' },
    salary: { type: String, default: '' },
    offerDate: { type: Date },
    joiningDate: { type: Date },
    offerDetails: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Declined', 'Negotiation Requested', 'Revised'],
      default: 'Pending',
    },
    responseDate: { type: Date },
    declineReason: { type: String, default: '' },
    candidateCounterTerms: {
      requestedSalary: { type: String, default: '' },
      requestedJoiningDate: { type: Date },
      notes: { type: String, default: '' },
      submittedAt: { type: Date },
    },
    negotiationHistory: [
      {
        senderRole: { type: String, enum: ['candidate', 'recruiter'] },
        terms: { type: mongoose.Schema.Types.Mixed },
        message: { type: String, default: '' },
        timestamp: { type: Date, default: Date.now },
      },
    ],
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: [
        'Applied',
        'Shortlisted',
        'Screening',
        'Interview',
        'Offer',
        'Accepted',
        'Declined',
        'Rejected',
        'Withdrawn',
        'Offboarded',
      ],
      default: 'Applied',
    },
    stageHistory: [stageHistorySchema],
    matchScore: {
      type: Number,
      default: 0, // Calculated percentage 0-100
    },
    criteriaScores: {
      technicalSkills: { type: Number, default: 0 },
      education: { type: Number, default: 0 },
      projects: { type: Number, default: 0 },
      experience: { type: Number, default: 0 },
      eligibility: { type: Number, default: 0 },
      certifications: { type: Number, default: 0 },
      additionalSkills: { type: Number, default: 0 },
    },
    eligibility: {
      status: {
        type: String,
        enum: ['Eligible', 'Not Eligible', 'Information Missing'],
        default: 'Eligible',
      },
      details: [{ type: String }],
      missingCriteria: [{ type: String }],
    },
    // Immutable Application Screening Snapshot
    screeningSnapshot: {
      skillMatchPercentage: { type: Number, default: 0 },
      matchedRequiredSkills: [{ type: String }],
      skillsNotEvidenced: [{ type: String }],
      cgpaValue: { type: Number, default: null },
      cgpaScale: { type: String, default: '10.0' },
      cgpaStatus: {
        type: String,
        enum: ['provided', 'not_provided', 'needs_verification'],
        default: 'not_provided',
      },
      rawAcademicGrade: { type: String, default: '' },
      minimumRequiredCgpa: { type: Number, default: 0 },
      cgpaRequirementMode: {
        type: String,
        enum: ['required', 'preferred', 'not_required'],
        default: 'preferred',
      },
      academicEligibilityStatus: {
        type: String,
        enum: ['Meets Requirement', 'Below Requirement', 'Not Provided', 'Needs Verification', 'Not Required'],
        default: 'Not Provided',
      },
      overallEligibilityStatus: {
        type: String,
        default: 'Eligible',
      },
      screeningRecommendation: {
        type: String,
        default: '',
      },
      evaluatedResumeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Resume',
        default: null,
      },
      evaluatedJobId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job',
        default: null,
      },
      evaluatedAt: {
        type: Date,
        default: Date.now,
      },
    },
    resumeSubmitted: {
      resumeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Resume',
        default: null,
      },
      url: { type: String, default: '' },
      fileName: { type: String, default: 'Resume.pdf' },
      version: { type: Number, default: 1 },
      extractedSkills: [{ type: String }],
      extractedData: { type: mongoose.Schema.Types.Mixed, default: null },
      analysis: { type: mongoose.Schema.Types.Mixed, default: null },
    },
    candidateNote: {
      type: String,
      default: '',
    },
    recruiterFeedback: {
      type: String,
      default: '',
    },
    interview: interviewSchema,
    offer: offerSchema,
    screeningMeeting: {
      round: { type: String, default: 'Initial Screening Call' },
      date: { type: Date },
      time: { type: String, default: '10:00 AM' },
      type: { type: String, default: 'Screening' },
      interviewer: { type: String, default: 'Recruiter' },
      meetingLink: { type: String, default: '' },
      instructions: { type: String, default: '' },
      status: { type: String, default: 'Scheduled' },
    },
    rejectionFeedback: {
      reason: { type: String, default: '' },
      message: { type: String, default: '' },
      resources: [
        {
          skill: { type: String },
          title: { type: String },
          url: { type: String },
          provider: { type: String },
          summary: { type: String },
        },
      ],
      rejectedAt: { type: Date },
      rejectedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    },
    recruiterNotes: [
      {
        author: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        authorName: {
          type: String,
          default: 'Recruiter',
        },
        content: {
          type: String,
          required: [true, 'Note content is required'],
          trim: true,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
        updatedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    appliedDate: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate applications for the same candidate and job
applicationSchema.index({ job: 1, candidate: 1 }, { unique: true });

// Helper to push new stage to history
applicationSchema.methods.updateStage = function (newStage, note = '') {
  this.status = newStage;
  this.stageHistory.push({
    stage: newStage,
    timestamp: new Date(),
    note: note || `Stage updated to ${newStage}`,
  });
};

module.exports = mongoose.model('Application', applicationSchema);
