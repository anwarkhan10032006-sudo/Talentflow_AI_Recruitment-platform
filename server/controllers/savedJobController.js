const SavedJob = require('../models/SavedJob');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Resume = require('../models/Resume');
const { calculateATSScore } = require('../services/matching/matchingEngine');

/**
 * POST /api/saved-jobs/:jobId
 * Save job to shortlist
 */
const saveJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const userId = req.user._id;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }

    const existing = await SavedJob.findOne({ user: userId, job: jobId });
    if (existing) {
      return res.status(200).json({ success: true, message: 'Job is already in your shortlist.', savedJob: existing });
    }

    const savedJob = await SavedJob.create({ user: userId, job: jobId });

    return res.status(201).json({
      success: true,
      message: 'Job saved to shortlist.',
      savedJob,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * DELETE /api/saved-jobs/:jobId
 * Remove job from shortlist
 */
const unsaveJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const userId = req.user._id;

    await SavedJob.findOneAndDelete({ user: userId, job: jobId });

    return res.status(200).json({
      success: true,
      message: 'Job removed from shortlist.',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/saved-jobs
 * Retrieve saved jobs with match score, eligibility, and application status.
 * Filters supported: filter = 'all' | 'eligible' | 'high_match' | 'closing_soon' | 'already_applied'
 */
const getSavedJobs = async (req, res) => {
  try {
    const userId = req.user._id;
    const { filter = 'all' } = req.query;

    const savedDocs = await SavedJob.find({ user: userId })
      .populate('job')
      .sort({ createdAt: -1 });

    const userApplications = await Application.find({ candidate: userId }).select('job status');
    const appliedMap = new Map(userApplications.map((a) => [a.job.toString(), a.status]));

    const activeResume = await Resume.findOne({ user: userId, isActiveVersion: true, isDeleted: { $ne: true } });

    let results = savedDocs
      .filter((s) => s.job) // filter out deleted jobs
      .map((s) => {
        const job = s.job;
        const ats = calculateATSScore(req.user, job, activeResume);
        const hasApplied = appliedMap.has(job._id.toString());
        const applicationStatus = appliedMap.get(job._id.toString()) || null;

        const isClosed = !job.isAcceptingApplications();
        const daysLeft = Math.ceil((new Date(job.closingDate) - new Date()) / (1000 * 60 * 60 * 24));
        const isClosingSoon = !isClosed && daysLeft <= 5 && daysLeft >= 0;

        return {
          savedId: s._id,
          savedAt: s.savedAt,
          job: {
            ...job.toObject(),
            isAccepting: !isClosed,
            isClosed,
            daysLeft,
          },
          matchScore: ats.overallScore,
          hasActiveResume: ats.hasActiveResume,
          eligibility: ats.eligibility,
          matchedSkills: ats.matchedSkills,
          missingSkills: ats.missingSkills,
          hasApplied,
          applicationStatus,
          isClosingSoon,
        };
      });

    // Apply filters
    if (filter === 'eligible') {
      results = results.filter((r) => r.eligibility.status === 'Eligible');
    } else if (filter === 'high_match') {
      results = results.filter((r) => r.matchScore !== null && r.matchScore >= 75);
    } else if (filter === 'closing_soon') {
      results = results.filter((r) => r.isClosingSoon);
    } else if (filter === 'already_applied') {
      results = results.filter((r) => r.hasApplied);
    } else if (filter === 'closed') {
      results = results.filter((r) => r.job.isClosed);
    }

    return res.status(200).json({
      success: true,
      count: results.length,
      savedJobs: results,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  saveJob,
  unsaveJob,
  getSavedJobs,
};
