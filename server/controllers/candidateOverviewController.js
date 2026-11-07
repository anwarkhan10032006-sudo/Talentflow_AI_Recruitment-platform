const path = require('path');
const fs = require('fs');
const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Resume = require('../models/Resume');
const Message = require('../models/Message');
const { calculateATSScore, analyzeSkillGaps } = require('../services/matching/matchingEngine');
const { validatePlatformUrl } = require('../utils/urlValidator');

const SKILL_CATEGORY_MAP = {
  javascript: 'Programming Languages',
  typescript: 'Programming Languages',
  python: 'Programming Languages',
  java: 'Programming Languages',
  'c++': 'Programming Languages',
  c: 'Programming Languages',
  'c#': 'Programming Languages',
  go: 'Programming Languages',
  golang: 'Programming Languages',
  rust: 'Programming Languages',
  ruby: 'Programming Languages',
  php: 'Programming Languages',
  swift: 'Programming Languages',
  kotlin: 'Programming Languages',
  scala: 'Programming Languages',
  r: 'Programming Languages',
  dart: 'Programming Languages',
  sql: 'Databases',
  html: 'Frontend Development',
  html5: 'Frontend Development',
  css: 'Frontend Development',
  css3: 'Frontend Development',
  react: 'Frontend Development',
  'react.js': 'Frontend Development',
  'react js': 'Frontend Development',
  'react native': 'Frontend Development',
  vue: 'Frontend Development',
  'vue.js': 'Frontend Development',
  angular: 'Frontend Development',
  'next.js': 'Frontend Development',
  nextjs: 'Frontend Development',
  tailwind: 'Frontend Development',
  'tailwind css': 'Frontend Development',
  redux: 'Frontend Development',
  svelte: 'Frontend Development',
  bootstrap: 'Frontend Development',
  sass: 'Frontend Development',
  'node.js': 'Backend Development',
  nodejs: 'Backend Development',
  node: 'Backend Development',
  express: 'Backend Development',
  'express.js': 'Backend Development',
  django: 'Backend Development',
  flask: 'Backend Development',
  fastapi: 'Backend Development',
  'spring boot': 'Backend Development',
  spring: 'Backend Development',
  'asp.net': 'Backend Development',
  graphql: 'Backend Development',
  'rest api': 'Backend Development',
  'rest apis': 'Backend Development',
  rest: 'Backend Development',
  microservices: 'Backend Development',
  mongodb: 'Databases',
  postgresql: 'Databases',
  postgres: 'Databases',
  mysql: 'Databases',
  redis: 'Databases',
  sqlite: 'Databases',
  oracle: 'Databases',
  dynamodb: 'Databases',
  prisma: 'Databases',
  mongoose: 'Databases',
  aws: 'Cloud & DevOps',
  azure: 'Cloud & DevOps',
  gcp: 'Cloud & DevOps',
  'google cloud': 'Cloud & DevOps',
  docker: 'Cloud & DevOps',
  kubernetes: 'Cloud & DevOps',
  'ci/cd': 'Cloud & DevOps',
  linux: 'Cloud & DevOps',
  terraform: 'Cloud & DevOps',
  nginx: 'Cloud & DevOps',
  git: 'Tools & Technologies',
  github: 'Tools & Technologies',
  postman: 'Tools & Technologies',
  jira: 'Tools & Technologies',
  figma: 'Tools & Technologies',
  vite: 'Tools & Technologies',
  webpack: 'Tools & Technologies',
  jest: 'Tools & Technologies',
};

function categorizeSkill(skillName) {
  const normalized = (skillName || '').toLowerCase().trim();
  return SKILL_CATEGORY_MAP[normalized] || 'Other Skills';
}

/**
 * GET /api/candidate/overview
 * Real-time personalized dashboard aggregating all Candidate Phase 5.1 data directly from MongoDB.
 */
const getCandidateOverview = async (req, res) => {
  try {
    const candidateId = req.user._id;

    // 1. Fetch fresh candidate data & calculate Profile Completion %
    const candidate = await User.findById(candidateId);
    const profileCompletion = candidate.calculateProfileCompletion();

    // 2. Application Statistics from MongoDB
    const [totalApps, shortlistedCount, screeningCount, interviewCount, offerCount] = await Promise.all([
      Application.countDocuments({ candidate: candidateId }),
      Application.countDocuments({ candidate: candidateId, status: 'Shortlisted' }),
      Application.countDocuments({ candidate: candidateId, status: 'Screening' }),
      Application.countDocuments({ candidate: candidateId, status: 'Interview' }),
      Application.countDocuments({ candidate: candidateId, status: { $in: ['Offer', 'Accepted'] } }),
    ]);

    const stats = {
      total: totalApps,
      shortlisted: shortlistedCount,
      screening: screeningCount,
      interviews: interviewCount,
      offers: offerCount,
    };

    // 3. Recommended Jobs (matched against skills, education, experience, career interests, eligibility, location)
    const activeJobs = await Job.find({ status: 'Active' });
    const activeResume = await Resume.findOne({ user: candidateId, isActiveVersion: true, isDeleted: { $ne: true } });

    const cProfile = candidate.candidateProfile || {};
    const preferredLocs = (cProfile.careerInterests?.preferredLocations || []).map((l) => l.toLowerCase());
    const preferredRoles = (cProfile.careerInterests?.preferredRoles || []).map((r) => r.toLowerCase());

    const recommendedJobs = activeJobs
      .map((job) => {
        const ats = calculateATSScore(candidate, job, activeResume);

        const reasons = [ats.explanation];

        if (preferredLocs.includes(job.location.city.toLowerCase())) {
          reasons.push(`Matches location preference: ${job.location.city}`);
        }
        if (preferredRoles.some((r) => job.title.toLowerCase().includes(r))) {
          reasons.push(`Matches target career role interest`);
        }

        // Single Source of Truth: Use transparent ATS overallScore directly without artificial bonus
        const finalScore = ats.overallScore;

        return {
          job: {
            _id: job._id,
            title: job.title,
            company: job.company,
            department: job.department,
            location: job.location,
            workMode: job.workMode,
            jobType: job.jobType,
            salary: job.salary,
            closingDate: job.closingDate,
            requiredSkills: job.requiredSkills,
            isAccepting: job.isAcceptingApplications(),
          },
          matchScore: finalScore,
          hasActiveResume: ats.hasActiveResume,
          eligibility: ats.eligibility,
          matchedSkills: ats.matchedSkills,
          missingSkills: ats.missingSkills,
          reasons,
        };
      })
      .sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0))
      .slice(0, 4);

    // 4. Career Progress & Skill Gaps
    const allPlatformSkills = Array.from(
      new Set(activeJobs.flatMap((j) => j.requiredSkills || []))
    );
    const resumeSkills = activeResume?.extractedData?.skills || candidate.candidateProfile?.skills || [];
    const gapAnalysis = analyzeSkillGaps(candidate, allPlatformSkills, resumeSkills);

    const careerProgress = {
      resumeAnalysisSummary: activeResume?.analysis?.summary || 'No active resume uploaded. Upload and activate your resume in Resume & Job Fit to unlock AI ATS scoring and career readiness insights.',
      careerReadinessScore: activeResume ? Math.round(activeResume.readinessScore || activeResume.analysis?.careerReadinessScore || 0) : null,
      identifiedSkills: activeResume?.extractedData?.skills || candidate.candidateProfile?.skills || [],
      skillGaps: gapAnalysis.missingSkills.slice(0, 5),
      recommendedLearningTopics: gapAnalysis.recommendedLearningTopics.slice(0, 4),
      hasActiveResume: !!activeResume,
      strengths: activeResume?.analysis?.strengths || [
        'Complete full profile and upload current resume to unlock personalized ATS scoring',
      ],
      improvementSuggestions: activeResume?.analysis?.improvementSuggestions || [
        'Upload your latest resume in PDF or DOCX format for transparent AI ATS matching',
      ],
    };

    // 5. Upcoming Activities (Interviews, screening invitations, recruiter messages, stage updates)
    const upcomingInterviews = await Application.find({
      candidate: candidateId,
      status: 'Interview',
      'interview.confirmationStatus': { $in: ['Pending', 'Confirmed', 'Reschedule Requested'] },
    })
      .populate('job', 'title company')
      .populate('recruiter', 'fullName')
      .sort({ 'interview.date': 1 });

    const screeningInvitations = await Application.find({
      candidate: candidateId,
      status: 'Screening',
    })
      .populate('job', 'title company')
      .populate('recruiter', 'fullName')
      .sort({ updatedAt: -1 });

    const recentStageUpdates = await Application.find({ candidate: candidateId })
      .populate('job', 'title company')
      .sort({ updatedAt: -1 })
      .limit(3);

    const unreadMessagesRaw = await Message.find({
      recipient: candidateId,
      isRead: false,
    })
      .populate('sender', 'fullName')
      .populate({
        path: 'application',
        populate: { path: 'job', select: 'title company' },
      })
      .sort({ createdAt: -1 })
      .limit(8);

    // Filter out obsolete rejection messages and messages from invalid/accepted applications
    const unreadMessages = unreadMessagesRaw
      .filter((msg) => {
        if (!msg.application) return false;
        if (msg.application?.status === 'Accepted') return false;
        if (msg.content?.includes('Application Status Update — Decision')) return false;
        return true;
      })
      .slice(0, 4);

    const upcomingActivities = [
      ...upcomingInterviews.map((app) => ({
        id: `int-${app._id}`,
        type: 'interview',
        title: `Interview: ${app.interview?.round || 'Technical Round'}`,
        subtitle: `${app.job?.title} at ${app.job?.company}`,
        time: app.interview?.date
          ? `${new Date(app.interview.date).toLocaleDateString()} at ${app.interview.time}`
          : 'Schedule pending confirmation',
        status: app.interview?.confirmationStatus || 'Pending',
        meetingLink: app.interview?.meetingLink,
        applicationId: app._id,
      })),
      ...screeningInvitations.map((app) => ({
        id: `scr-${app._id}`,
        type: 'screening',
        title: `Screening Invitation: ${app.screening?.type || 'Initial Technical Screening'}`,
        subtitle: `${app.job?.title} at ${app.job?.company}`,
        time: app.screening?.date
          ? `${new Date(app.screening.date).toLocaleDateString()}`
          : 'Screening scheduled',
        status: app.status,
        meetingLink: app.screening?.link,
        applicationId: app._id,
      })),
      ...unreadMessages.map((msg) => ({
        id: `msg-${msg._id}`,
        type: 'message',
        title: `New message from ${msg.sender?.fullName || 'Recruiter'}`,
        subtitle: msg.application?.job?.title ? `${msg.application.job.title}` : 'Direct recruitment inquiry',
        content: msg.content,
        time: new Date(msg.createdAt).toLocaleDateString(),
        applicationId: msg.application?._id,
      })),
      ...recentStageUpdates.map((app) => ({
        id: `app-${app._id}`,
        type: 'update',
        title: `Application Status: ${app.status}`,
        subtitle: `${app.job?.title} at ${app.job?.company}`,
        time: new Date(app.updatedAt).toLocaleDateString(),
        applicationId: app._id,
      })),
    ].slice(0, 6);

    return res.status(200).json({
      success: true,
      overview: {
        candidateName: candidate.fullName,
        profileCompletion,
        stats,
        recommendedJobs,
        careerProgress,
        upcomingActivities,
      },
    });
  } catch (error) {
    console.error('getCandidateOverview error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/candidate/profile
 * Get authenticated candidate's complete profile with completion breakdown
 */
const getCandidateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const cp = user.candidateProfile || {};

    // Auto-sync avatar and candidateProfile.profilePhoto if either is set
    const photo = user.avatar || cp.profilePhoto || '';
    if (photo && (!user.avatar || !cp.profilePhoto)) {
      user.avatar = photo;
      if (!user.candidateProfile) user.candidateProfile = {};
      user.candidateProfile.profilePhoto = photo;
      await user.save();
    }

    // Auto-populate categorizedSkills from existing flat skills if empty
    if ((!cp.categorizedSkills || cp.categorizedSkills.length === 0) && cp.skills?.length > 0) {
      cp.categorizedSkills = cp.skills.map((s) => ({
        name: s,
        category: categorizeSkill(s),
        proficiency: 'Intermediate',
        source: 'resume',
      }));
      await user.save();
    }

    const completionDetails = user.getProfileCompletionDetails();

    return res.status(200).json({
      success: true,
      profile: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        avatar: user.avatar || cp.profilePhoto || '',
        candidateProfile: cp,
      },
      completionDetails,
      profileCompletion: completionDetails.percentage,
    });
  } catch (error) {
    console.error('getCandidateProfile error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * POST /api/candidate/profile-photo
 * Upload and store candidate profile photograph securely
 */
const uploadProfilePhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No photo provided. Supported formats: JPG, JPEG, PNG, WEBP (Max 5MB).',
      });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // Safely remove prior custom uploaded photo if present in server/uploads/profiles/
    const oldPhoto = user.candidateProfile?.profilePhoto || user.avatar;
    if (oldPhoto && oldPhoto.startsWith('/uploads/profiles/')) {
      const oldPath = path.join(__dirname, '..', oldPhoto);
      if (fs.existsSync(oldPath)) {
        try {
          fs.unlinkSync(oldPath);
        } catch (e) {
          /* ignore unlinking error */
        }
      }
    }

    const relativeUrl = `/uploads/profiles/${req.file.filename}`;
    user.avatar = relativeUrl;
    if (!user.candidateProfile) user.candidateProfile = {};
    user.candidateProfile.profilePhoto = relativeUrl;

    await user.save();

    const completionDetails = user.getProfileCompletionDetails();

    return res.status(200).json({
      success: true,
      message: 'Profile photo updated successfully.',
      photoUrl: relativeUrl,
      user: user.toPublicJSON(),
      completionDetails,
      profileCompletion: completionDetails.percentage,
    });
  } catch (error) {
    console.error('uploadProfilePhoto error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * DELETE /api/candidate/profile-photo
 * Remove candidate profile photograph
 */
const deleteProfilePhoto = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const currentPhoto = user.candidateProfile?.profilePhoto || user.avatar;
    if (currentPhoto && currentPhoto.startsWith('/uploads/profiles/')) {
      const photoPath = path.join(__dirname, '..', currentPhoto);
      if (fs.existsSync(photoPath)) {
        try {
          fs.unlinkSync(photoPath);
        } catch (e) {
          /* ignore */
        }
      }
    }

    user.avatar = '';
    if (user.candidateProfile) {
      user.candidateProfile.profilePhoto = '';
    }

    await user.save();

    const completionDetails = user.getProfileCompletionDetails();

    return res.status(200).json({
      success: true,
      message: 'Profile photo removed successfully.',
      user: user.toPublicJSON(),
      completionDetails,
      profileCompletion: completionDetails.percentage,
    });
  } catch (error) {
    console.error('deleteProfilePhoto error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * PUT /api/candidate/profile
 * Update candidate profile details, professional links, and categorized skills
 */
const updateCandidateProfile = async (req, res) => {
  try {
    const {
      headline,
      bio,
      phone,
      skills,
      categorizedSkills,
      socialLinks,
      experienceYears,
      location,
      education,
      careerInterests,
      preferredWorkMode,
      openToWork,
      profilePhoto,
    } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (!user.candidateProfile) {
      user.candidateProfile = {};
    }

    if (profilePhoto !== undefined) {
      const pPhoto = String(profilePhoto || '').trim();
      user.avatar = pPhoto;
      user.candidateProfile.profilePhoto = pPhoto;
    } else {
      // Ensure existing avatar / candidateProfile.profilePhoto remain synced
      const existingPhoto = user.avatar || user.candidateProfile.profilePhoto || '';
      if (existingPhoto) {
        user.avatar = existingPhoto;
        user.candidateProfile.profilePhoto = existingPhoto;
      }
    }

    if (headline !== undefined) user.candidateProfile.headline = String(headline || '').trim();
    if (bio !== undefined) user.candidateProfile.bio = String(bio || '').trim();
    if (phone !== undefined) user.candidateProfile.phone = String(phone || '').trim();

    // ── Validate and Update Professional Links ────────────────────────────────
    if (socialLinks !== undefined) {
      const validatedLinks = {
        linkedin: '',
        github: '',
        leetcode: '',
        portfolio: '',
        additionalLinks: [],
      };

      if (socialLinks.linkedin && socialLinks.linkedin.trim()) {
        validatedLinks.linkedin = validatePlatformUrl('linkedin', socialLinks.linkedin);
      }
      if (socialLinks.github && socialLinks.github.trim()) {
        validatedLinks.github = validatePlatformUrl('github', socialLinks.github);
      }
      if (socialLinks.leetcode && socialLinks.leetcode.trim()) {
        validatedLinks.leetcode = validatePlatformUrl('leetcode', socialLinks.leetcode);
      }
      if (socialLinks.portfolio && socialLinks.portfolio.trim()) {
        validatedLinks.portfolio = validatePlatformUrl('portfolio', socialLinks.portfolio);
      }

      if (Array.isArray(socialLinks.additionalLinks)) {
        for (const item of socialLinks.additionalLinks) {
          if (item && item.url && item.url.trim()) {
            const validUrl = validatePlatformUrl(item.platform || 'other', item.url);
            validatedLinks.additionalLinks.push({
              platform: item.platform || 'Other',
              url: validUrl,
              title: item.title ? String(item.title).trim() : item.platform || 'Link',
            });
          }
        }
      }

      user.candidateProfile.socialLinks = validatedLinks;
    }

    // ── Validate and Synchronize Skills ───────────────────────────────────────
    const validCategories = [
      'Programming Languages',
      'Frontend Development',
      'Backend Development',
      'Databases',
      'Cloud & DevOps',
      'Tools & Technologies',
      'Other Skills',
    ];
    const validProficiencies = ['Beginner', 'Intermediate', 'Advanced', ''];

    if (Array.isArray(categorizedSkills)) {
      const sanitizedCategorized = categorizedSkills
        .filter((s) => s && s.name && s.name.trim())
        .map((s) => ({
          name: s.name.trim(),
          category: validCategories.includes(s.category) ? s.category : categorizeSkill(s.name),
          proficiency: validProficiencies.includes(s.proficiency) ? s.proficiency : '',
          source: s.source === 'resume' ? 'resume' : 'candidate',
        }));

      user.candidateProfile.categorizedSkills = sanitizedCategorized;
      user.candidateProfile.skills = Array.from(new Set(sanitizedCategorized.map((s) => s.name)));
    } else if (Array.isArray(skills)) {
      user.candidateProfile.skills = Array.from(new Set(skills.map((s) => String(s).trim()).filter(Boolean)));
      user.candidateProfile.categorizedSkills = user.candidateProfile.skills.map((s) => ({
        name: s,
        category: categorizeSkill(s),
        proficiency: 'Intermediate',
        source: 'candidate',
      }));
    }

    if (experienceYears !== undefined) user.candidateProfile.experienceYears = Number(experienceYears) || 0;
    if (location !== undefined) user.candidateProfile.location = location;
    if (education !== undefined) user.candidateProfile.education = education;
    if (careerInterests !== undefined) user.candidateProfile.careerInterests = careerInterests;
    if (preferredWorkMode !== undefined) user.candidateProfile.preferredWorkMode = preferredWorkMode;
    if (openToWork !== undefined) user.candidateProfile.openToWork = Boolean(openToWork);

    await user.save();

    const completionDetails = user.getProfileCompletionDetails();

    return res.status(200).json({
      success: true,
      message: 'Candidate profile updated successfully.',
      user: user.toPublicJSON(),
      completionDetails,
      profileCompletion: completionDetails.percentage,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  getCandidateOverview,
  getCandidateProfile,
  uploadProfilePhoto,
  deleteProfilePhoto,
  updateCandidateProfile,
};
