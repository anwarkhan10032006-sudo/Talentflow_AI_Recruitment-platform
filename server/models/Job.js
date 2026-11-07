const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      default: null,
    },
    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
      default: 'Engineering',
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
    },
    responsibilities: [{ type: String }],
    requiredSkills: [{ type: String, required: true }],
    preferredSkills: [{ type: String }],
    qualifications: [{ type: String }],

    // Eligibility criteria
    eligibleBranches: [{ type: String }], // e.g. ['Computer Science', 'Information Technology', 'Electronics']
    minCGPA: { type: Number, default: 0 },
    cgpaRequirementMode: {
      type: String,
      enum: ['required', 'preferred', 'not_required'],
      default: 'preferred',
    },
    cgpaScale: {
      type: String,
      default: '10.0',
    },
    maxBacklogs: { type: Number, default: 0 },
    minExperience: { type: Number, default: 0 }, // in years
    maxExperience: { type: Number, default: 10 },

    // Compensation & Work Details
    salary: {
      min: { type: Number, default: 0 },
      max: { type: Number, default: 0 },
      currency: { type: String, default: 'INR' },
      period: { type: String, enum: ['LPA', 'Per Month', 'Per Year', 'Hourly'], default: 'LPA' },
      isNegotiable: { type: Boolean, default: false },
    },
    location: {
      city: { type: String, default: 'Bengaluru' },
      state: { type: String, default: 'Karnataka' },
      country: { type: String, default: 'India' },
    },
    workMode: {
      type: String,
      enum: ['Remote', 'Hybrid', 'Onsite'],
      default: 'Hybrid',
    },
    jobType: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Internship', 'Contract'],
      default: 'Full-time',
    },

    // Dates
    openingDate: { type: Date, default: Date.now },
    closingDate: { type: Date, required: true },
    expectedJoiningDate: { type: Date },

    status: {
      type: String,
      enum: ['Active', 'Paused', 'Closed', 'Draft'],
      default: 'Active',
    },
    applicantsCount: { type: Number, default: 0 },
  },
  {
    timestamps: true,
  }
);

// Helper method to check if job is open for applications
jobSchema.methods.isAcceptingApplications = function () {
  if (this.status !== 'Active') return false;
  if (new Date() > new Date(this.closingDate)) return false;
  return true;
};

module.exports = mongoose.model('Job', jobSchema);
