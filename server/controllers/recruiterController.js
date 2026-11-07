const fs = require('fs');
const path = require('path');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Interview = require('../models/Interview');
const Organization = require('../models/Organization');
const User = require('../models/User');

/**
 * GET /api/recruiter/overview
 * Real recruitment metrics & live MongoDB analytics for the recruiter's organization.
 */
const getRecruiterOverview = async (req, res) => {
  try {
    const orgId = req.organizationId;
    const recruiterId = req.user._id;

    // Filter jobs for this recruiter / organization
    const jobFilter = orgId
      ? { $or: [{ organization: orgId }, { recruiter: recruiterId }] }
      : { recruiter: recruiterId };

    const jobs = await Job.find(jobFilter).select('_id title company department status applicantsCount createdAt closingDate');
    const jobIds = jobs.map((j) => j._id);

    // Application query filter: applications for these jobs
    const appFilter = { job: { $in: jobIds } };

    // 1. Statistics Cards (All from real MongoDB records)
    const activePositions = jobs.filter((j) => j.status === 'Active').length;
    const totalApplicants = await Application.countDocuments(appFilter);
    const shortlistedCandidates = await Application.countDocuments({
      ...appFilter,
      status: { $in: ['Shortlisted', 'Screening', 'Interview', 'Offer', 'Accepted'] },
    });
    const interviewsBooked = await Interview.countDocuments({
      job: { $in: jobIds },
      status: { $ne: 'Cancelled' },
    });
    const offersExtended = await Application.countDocuments({
      ...appFilter,
      status: { $in: ['Offer', 'Accepted'] },
    });

    // 2. Hiring Funnel Breakdown
    const stageCounts = await Application.aggregate([
      { $match: appFilter },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const countMap = {};
    stageCounts.forEach((s) => {
      countMap[s._id] = s.count;
    });

    const funnelStages = [
      { stage: 'Applied', count: countMap['Applied'] || 0 },
      { stage: 'Shortlisted', count: countMap['Shortlisted'] || 0 },
      { stage: 'Screening', count: countMap['Screening'] || 0 },
      { stage: 'Interview', count: countMap['Interview'] || 0 },
      { stage: 'Offer', count: countMap['Offer'] || 0 },
      { stage: 'Accepted', count: countMap['Accepted'] || 0 },
    ];

    // Compute conversion percentage relative to total applications
    const funnelWithPercentages = funnelStages.map((item, idx) => {
      const conversion = totalApplicants > 0 ? Math.round((item.count / totalApplicants) * 100) : 0;
      return {
        ...item,
        percentage: conversion,
      };
    });

    const terminalCounts = {
      rejected: countMap['Rejected'] || 0,
      declined: countMap['Declined'] || 0,
      withdrawn: countMap['Withdrawn'] || 0,
    };

    // 3. Application Velocity (Daily / Weekly / Monthly trends based on actual timestamps)
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const velocityData = await Application.aggregate([
      {
        $match: {
          ...appFilter,
          appliedDate: { $gte: thirtyDaysAgo },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$appliedDate' } },
          applications: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Fill last 14 days with real counts or 0
    const dailyTrend = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = d.toISOString().slice(0, 10);
      const found = velocityData.find((v) => v._id === dateStr);
      dailyTrend.push({
        date: dateStr,
        displayDate: d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
        count: found ? found.applications : 0,
      });
    }

    // 4. Recent Applications (with candidate photo, name, match score, eligibility, stage)
    const recentApplications = await Application.find(appFilter)
      .sort({ appliedDate: -1 })
      .limit(6)
      .populate('candidate', 'fullName email avatar candidateProfile.profilePhoto candidateProfile.headline')
      .populate('job', 'title company department location')
      .lean();

    const formattedRecentApps = recentApplications.map((app) => ({
      _id: app._id,
      candidate: {
        id: app.candidate?._id,
        name: app.candidate?.fullName || 'Candidate',
        email: app.candidate?.email,
        photo: app.candidate?.avatar || app.candidate?.candidateProfile?.profilePhoto || '',
        headline: app.candidate?.candidateProfile?.headline || '',
      },
      job: {
        id: app.job?._id,
        title: app.job?.title || 'Job Opening',
        company: app.job?.company,
        department: app.job?.department,
      },
      matchScore: app.matchScore || 0,
      eligibility: app.eligibility?.status || 'Eligible',
      status: app.status,
      appliedDate: app.appliedDate,
    }));

    // 5. Pending Actions (Action items needing recruiter attention)
    const pendingReviewCount = await Application.countDocuments({ ...appFilter, status: 'Applied' });
    const pendingScreeningCount = await Application.countDocuments({ ...appFilter, status: 'Screening' });
    const pendingInterviewConfirmations = await Interview.countDocuments({
      job: { $in: jobIds },
      confirmationStatus: 'Pending',
      status: 'Scheduled',
    });
    const pendingRescheduleRequests = await Interview.countDocuments({
      job: { $in: jobIds },
      confirmationStatus: 'Reschedule Requested',
      status: 'Scheduled',
    });
    const pendingOffers = await Application.countDocuments({
      ...appFilter,
      status: 'Offer',
      'offer.status': 'Pending',
    });

    const pendingActions = [
      {
        id: 'review',
        title: 'Applications Pending Initial Review',
        count: pendingReviewCount,
        route: '/recruiter/candidates?stage=Applied',
        severity: pendingReviewCount > 0 ? 'high' : 'normal',
      },
      {
        id: 'screening',
        title: 'Candidates in Screening Phase',
        count: pendingScreeningCount,
        route: '/recruiter/candidates?stage=Screening',
        severity: 'normal',
      },
      {
        id: 'reschedule',
        title: 'Candidate Rescheduling Requests',
        count: pendingRescheduleRequests,
        route: '/recruiter/interviews?filter=reschedule',
        severity: pendingRescheduleRequests > 0 ? 'high' : 'normal',
      },
      {
        id: 'interview_confirm',
        title: 'Interviews Awaiting Confirmation',
        count: pendingInterviewConfirmations,
        route: '/recruiter/interviews?filter=pending',
        severity: 'normal',
      },
      {
        id: 'offers_pending',
        title: 'Formal Offers Awaiting Candidate Decision',
        count: pendingOffers,
        route: '/recruiter/candidates?stage=Offer',
        severity: 'normal',
      },
    ];

    // 6. Upcoming Interviews
    const upcomingInterviews = await Interview.find({
      job: { $in: jobIds },
      date: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
      status: 'Scheduled',
    })
      .sort({ date: 1, startTime: 1 })
      .limit(5)
      .populate('candidate', 'fullName email avatar candidateProfile.profilePhoto')
      .populate('job', 'title company')
      .lean();

    // 7. Top Performing Jobs Ranked by Real Volume & Conversions
    const jobStats = await Application.aggregate([
      { $match: appFilter },
      {
        $group: {
          _id: '$job',
          totalApplicants: { $sum: 1 },
          shortlisted: {
            $sum: {
              $cond: [{ $in: ['$status', ['Shortlisted', 'Screening', 'Interview', 'Offer', 'Accepted']] }, 1, 0],
            },
          },
          offers: {
            $sum: {
              $cond: [{ $in: ['$status', ['Offer', 'Accepted']] }, 1, 0],
            },
          },
          avgMatchScore: { $avg: '$matchScore' },
        },
      },
      { $sort: { totalApplicants: -1 } },
      { $limit: 5 },
    ]);

    const topJobs = jobStats.map((stat) => {
      const jobDoc = jobs.find((j) => j._id.toString() === stat._id.toString());
      return {
        id: stat._id,
        title: jobDoc ? jobDoc.title : 'Job',
        company: jobDoc ? jobDoc.company : '',
        department: jobDoc ? jobDoc.department : '',
        status: jobDoc ? jobDoc.status : 'Active',
        totalApplicants: stat.totalApplicants,
        shortlisted: stat.shortlisted,
        offers: stat.offers,
        avgMatchScore: Math.round(stat.avgMatchScore || 0),
      };
    });

    return res.status(200).json({
      success: true,
      stats: {
        activePositions,
        totalApplicants,
        shortlistedCandidates,
        interviewsBooked,
        offersExtended,
      },
      velocity: {
        dailyTrend,
      },
      funnel: {
        stages: funnelWithPercentages,
        terminal: terminalCounts,
      },
      recentApplications: formattedRecentApps,
      pendingActions,
      upcomingInterviews,
      topJobs,
      organization: req.organization
        ? {
            id: req.organization._id,
            name: req.organization.name,
            industry: req.organization.industry,
          }
        : null,
    });
  } catch (err) {
    console.error('Error fetching recruiter overview:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve recruitment overview metrics.',
    });
  }
};

/**
 * GET /api/recruiter/profile
 * Get current recruiter's personal profile information.
 */
const getRecruiterProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    return res.status(200).json({
      success: true,
      profile: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        avatar: user.avatar || '',
        recruiterProfile: user.recruiterProfile || {},
        roles: user.roles,
        activeRole: user.activeRole,
      },
    });
  } catch (err) {
    console.error('Error in getRecruiterProfile:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve recruiter profile.' });
  }
};

/**
 * PUT /api/recruiter/profile
 * Update recruiter's personal profile details.
 */
const updateRecruiterProfile = async (req, res) => {
  try {
    const { fullName, designation, department, bio, phone, linkedin, timezone, location } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (fullName) user.fullName = fullName.trim();
    if (!user.recruiterProfile) user.recruiterProfile = {};

    if (designation !== undefined) user.recruiterProfile.designation = designation.trim();
    if (department !== undefined) user.recruiterProfile.department = department.trim();
    if (bio !== undefined) user.recruiterProfile.bio = bio.trim();
    if (phone !== undefined) user.recruiterProfile.phone = phone.trim();
    if (linkedin !== undefined) user.recruiterProfile.linkedin = linkedin.trim();
    if (timezone !== undefined) user.recruiterProfile.timezone = timezone.trim();
    if (location && typeof location === 'object') {
      user.recruiterProfile.location = {
        city: location.city?.trim() || user.recruiterProfile.location?.city || 'Bengaluru',
        state: location.state?.trim() || user.recruiterProfile.location?.state || 'Karnataka',
        country: location.country?.trim() || user.recruiterProfile.location?.country || 'India',
      };
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Recruiter profile updated successfully!',
      user: user.toPublicJSON(),
    });
  } catch (err) {
    console.error('Error in updateRecruiterProfile:', err);
    return res.status(500).json({ success: false, message: 'Failed to update recruiter profile.' });
  }
};

/**
 * POST /api/recruiter/profile/photo
 * Upload or update recruiter high-definition profile photo.
 */
const uploadRecruiterPhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No photo uploaded. Please select an image.' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // Clean up previous photo if stored locally
    const previousAvatar = user.avatar;
    if (previousAvatar && previousAvatar.startsWith('/uploads/profiles/')) {
      const oldPath = path.join(__dirname, '..', previousAvatar);
      if (fs.existsSync(oldPath)) {
        try {
          fs.unlinkSync(oldPath);
        } catch (_) {}
      }
    }

    const relativeUrl = `/uploads/profiles/${req.file.filename}`;
    user.avatar = relativeUrl;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile photo updated successfully!',
      photoUrl: relativeUrl,
      user: user.toPublicJSON(),
    });
  } catch (err) {
    console.error('Error uploading recruiter photo:', err);
    return res.status(500).json({ success: false, message: err.message || 'Failed to upload photo.' });
  }
};

/**
 * DELETE /api/recruiter/profile/photo
 * Remove recruiter profile photo.
 */
const deleteRecruiterPhoto = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const currentAvatar = user.avatar;
    if (currentAvatar && currentAvatar.startsWith('/uploads/profiles/')) {
      const photoPath = path.join(__dirname, '..', currentAvatar);
      if (fs.existsSync(photoPath)) {
        try {
          fs.unlinkSync(photoPath);
        } catch (_) {}
      }
    }

    user.avatar = '';
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile photo removed successfully.',
      user: user.toPublicJSON(),
    });
  } catch (err) {
    console.error('Error deleting recruiter photo:', err);
    return res.status(500).json({ success: false, message: 'Failed to delete photo.' });
  }
};

module.exports = {
  getRecruiterOverview,
  getRecruiterProfile,
  updateRecruiterProfile,
  uploadRecruiterPhoto,
  deleteRecruiterPhoto,
};
