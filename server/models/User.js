const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Education schema for candidate
const educationSchema = new mongoose.Schema({
  institution: { type: String, default: '' },
  degree: { type: String, default: '' },
  branch: { type: String, default: '' },
  cgpa: { type: Number, default: 0 },
  backlogs: { type: Number, default: 0 },
  passingYear: { type: Number, default: new Date().getFullYear() },
}, { _id: false });

// Sub-schemas for per-role profile data
const candidateProfileSchema = new mongoose.Schema({
  profilePhoto: { type: String, default: '' },
  headline: { type: String, default: '' },
  bio: { type: String, default: '' },
  skills: [{ type: String }],
  categorizedSkills: [
    {
      name: { type: String, required: true },
      category: {
        type: String,
        enum: [
          'Programming Languages',
          'Frontend Development',
          'Backend Development',
          'Databases',
          'Cloud & DevOps',
          'Tools & Technologies',
          'Other Skills',
        ],
        default: 'Other Skills',
      },
      proficiency: {
        type: String,
        enum: ['Beginner', 'Intermediate', 'Advanced', ''],
        default: '',
      },
      source: {
        type: String,
        enum: ['resume', 'candidate'],
        default: 'candidate',
      },
    },
  ],
  socialLinks: {
    linkedin: { type: String, default: '' },
    github: { type: String, default: '' },
    leetcode: { type: String, default: '' },
    portfolio: { type: String, default: '' },
    additionalLinks: [
      {
        platform: { type: String, default: 'Other' },
        url: { type: String, default: '' },
        title: { type: String, default: '' },
      },
    ],
  },
  experienceYears: { type: Number, default: 0 },
  phone: { type: String, default: '' },
  location: {
    city: { type: String, default: 'Bengaluru' },
    state: { type: String, default: 'Karnataka' },
    country: { type: String, default: 'India' },
  },
  education: {
    type: educationSchema,
    default: () => ({}),
  },
  careerInterests: {
    preferredRoles: [{ type: String }],
    preferredLocations: [{ type: String }],
    expectedSalary: { type: Number, default: 0 },
  },
  resumeText: { type: String, default: '' },
  resumeUrl: { type: String, default: '' },
  openToWork: { type: Boolean, default: true },
  preferredWorkMode: {
    type: String,
    enum: ['Remote', 'Hybrid', 'Onsite', 'Any'],
    default: 'Any',
  },
  savedJobs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Job' }],
}, { _id: false });

const recruiterProfileSchema = new mongoose.Schema({
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    default: null,
  },
  designation: { type: String, default: 'Talent Acquisition Partner' },
  department: { type: String, default: 'Talent Acquisition' },
  bio: { type: String, default: '' },
  phone: { type: String, default: '' },
  linkedin: { type: String, default: '' },
  timezone: { type: String, default: 'Asia/Kolkata (IST)' },
  companyName: { type: String, default: '' },
  companyWebsite: { type: String, default: '' },
  companySize: { type: String, default: '' },
  industry: { type: String, default: 'Technology' },
  location: {
    city: { type: String, default: 'Bengaluru' },
    state: { type: String, default: 'Karnataka' },
    country: { type: String, default: 'India' },
  },
}, { _id: false });

const employeeProfileSchema = new mongoose.Schema({
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    default: null, // Independent employee does not belong to an organization
  },
  jobTitle: { type: String, default: 'Software Engineer' },
  department: { type: String, default: 'Engineering' },
  companyName: { type: String, default: '' },
  bio: { type: String, default: '' },
  skills: [{ type: String }],
  experienceYears: { type: Number, default: 0 },
  employeeId: { type: String, default: '' },
  joinedAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['Active', 'Onboarding', 'Inactive'], default: 'Active' },
  activationDate: { type: Date, default: Date.now },
  offboardedAt: { type: Date, default: null },
  offboardReason: { type: String, default: '' },
  mentor: { type: String, default: '' },
  level: { type: String, default: 'Mid-Level' },
  targetLevel: { type: String, default: 'Senior Engineer' },
  onboardingCompleted: { type: Boolean, default: false },
  completedChecklist: [{ type: String }],
}, { _id: false });

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Never returned in queries by default
    },
    // Multi-role support: a user can be candidate AND recruiter AND employee
    roles: {
      type: [String],
      enum: ['candidate', 'recruiter', 'employee', 'admin'],
      default: ['candidate'],
    },
    // Active role context for the current session
    activeRole: {
      type: String,
      enum: ['candidate', 'recruiter', 'employee', 'admin'],
      default: 'candidate',
    },
    avatar: { type: String, default: '' },
    isVerified: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },

    // Per-role profile data
    candidateProfile: {
      type: candidateProfileSchema,
      default: () => ({}),
    },
    recruiterProfile: {
      type: recruiterProfileSchema,
      default: () => ({}),
    },
    employeeProfile: {
      type: employeeProfileSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// Compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Safe public serialization (strips password)
userSchema.methods.toPublicJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

// Calculate candidate profile completion percentage dynamically
userSchema.methods.calculateProfileCompletion = function () {
  const details = this.getProfileCompletionDetails();
  return details.percentage;
};

// Returns granular completion score & actionable list of missing items
userSchema.methods.getProfileCompletionDetails = function () {
  if (!this.roles.includes('candidate')) {
    return { percentage: 0, missingSections: [] };
  }
  const p = this.candidateProfile || {};
  let totalScore = 0;
  const missingSections = [];

  // 16 equally-distributed inputs (6.25% each = 100%)
  // 1. Profile photograph
  if (this.avatar || p.profilePhoto) totalScore += 6.25;
  else missingSections.push('Profile photograph');

  // 2. Professional headline
  if (p.headline && p.headline.trim().length > 0) totalScore += 6.25;
  else missingSections.push('Professional headline');

  // 3. Phone number
  if (p.phone && p.phone.trim().length > 0) totalScore += 6.25;
  else missingSections.push('Phone number');

  // 4. Current location
  if (p.location?.city && p.location.city.trim().length > 0) totalScore += 6.25;
  else missingSections.push('Current location');

  // 5. Preferred work mode
  if (p.preferredWorkMode && p.preferredWorkMode.trim().length > 0) totalScore += 6.25;
  else missingSections.push('Preferred work mode');

  // 6. Biography
  if (p.bio && p.bio.trim().length > 0) totalScore += 6.25;
  else missingSections.push('Short biography');

  // 7. Academic institution
  if (p.education?.institution && p.education.institution.trim().length > 0) totalScore += 6.25;
  else missingSections.push('Institution / College name');

  // 8. Degree
  if (p.education?.degree && p.education.degree.trim().length > 0) totalScore += 6.25;
  else missingSections.push('Degree');

  // 9. Academic branch
  if (p.education?.branch && p.education.branch.trim().length > 0) totalScore += 6.25;
  else missingSections.push('Academic branch');

  // 10. CGPA
  if (p.education?.cgpa !== undefined && p.education?.cgpa !== null && p.education.cgpa !== '' && Number(p.education.cgpa) > 0) totalScore += 6.25;
  else missingSections.push('CGPA');

  // 11. Passing year
  if (p.education?.passingYear !== undefined && p.education?.passingYear !== null && p.education.passingYear !== '' && Number(p.education.passingYear) > 0) totalScore += 6.25;
  else missingSections.push('Passing year');

  // 12. Technical skills (at least 1)
  const skillCount =
    (p.categorizedSkills?.length || 0) > 0
      ? p.categorizedSkills.length
      : (p.skills?.length || 0);

  if (skillCount > 0) totalScore += 6.25;
  else missingSections.push('Add technical skills');

  // 13. Career role preferences
  if (p.careerInterests?.preferredRoles?.length > 0) totalScore += 6.25;
  else missingSections.push('Target career roles');

  // 14. LinkedIn URL
  const sl = p.socialLinks || {};
  if (sl.linkedin && sl.linkedin.trim().length > 0) totalScore += 6.25;
  else missingSections.push('LinkedIn profile URL');

  // 15. GitHub URL
  if (sl.github && sl.github.trim().length > 0) totalScore += 6.25;
  else missingSections.push('GitHub profile URL');

  // 16. LeetCode, Portfolio, or Additional links
  if (
    (sl.leetcode && sl.leetcode.trim().length > 0) ||
    (sl.portfolio && sl.portfolio.trim().length > 0) ||
    (sl.additionalLinks && sl.additionalLinks.length > 0)
  ) {
    totalScore += 6.25;
  } else {
    missingSections.push('LeetCode, Portfolio, or other professional links');
  }

  return {
    percentage: Math.min(100, Math.round(totalScore)),
    missingSections,
  };
};

// Add a new role without duplicating
userSchema.methods.addRole = async function (role) {
  if (!this.roles.includes(role)) {
    this.roles.push(role);
    await this.save();
  }
};

module.exports = mongoose.model('User', userSchema);
