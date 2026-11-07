const Job = require('../models/Job');
const Application = require('../models/Application');
const SavedJob = require('../models/SavedJob');
const Resume = require('../models/Resume');
const { calculateATSScore, checkEligibility } = require('../services/matching/matchingEngine');

/**
 * GET /api/jobs
 * Query parameters: search, company, location, workMode, department, jobType, minExperience, minSalary, skill, status
 */
const getJobs = async (req, res) => {
  try {
    const {
      search,
      company,
      location,
      workMode,
      department,
      jobType,
      experience,
      salary,
      maxSalary,
      deadline,
      skills,
      status = 'Active',
    } = req.query;

    const query = { status };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { department: { $regex: search, $options: 'i' } },
        { requiredSkills: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    if (company) {
      query.company = { $regex: company, $options: 'i' };
    }

    if (location) {
      query['location.city'] = { $regex: location, $options: 'i' };
    }

    if (workMode && workMode !== 'All') {
      query.workMode = workMode;
    }

    if (department && department !== 'All') {
      query.department = { $regex: department, $options: 'i' };
    }

    if (jobType && jobType !== 'All') {
      query.jobType = jobType;
    }

    if (experience) {
      const expNum = Number(experience);
      query.minExperience = { $lte: expNum };
    }

    if (salary) {
      const minSal = Number(salary);
      query['salary.min'] = { $gte: minSal };
    }
    if (maxSalary) {
      const maxSal = Number(maxSalary);
      query['salary.max'] = { $lte: maxSal };
    }
    if (deadline) {
      // Filter jobs whose closingDate is on or after today and before the deadline (ISO date string)
      const now = new Date();
      const dl = new Date(deadline);
      query.closingDate = { $gte: now, $lte: dl };
    }

    if (skills) {
      const skillArr = skills.split(',').map((s) => new RegExp(s.trim(), 'i'));
      query.requiredSkills = { $in: skillArr };
    }

    const jobs = await Job.find(query).sort({ createdAt: -1 });

    // If candidate is logged in, attach match scores, eligibility, and applied/saved status
    let enrichedJobs = jobs.map((j) => j.toObject());

    if (req.user && req.user.roles.includes('candidate')) {
      const userApplications = await Application.find({ candidate: req.user._id }).select('job status');
      const appliedJobIds = new Map(userApplications.map((a) => [a.job.toString(), a.status]));

      const savedDocs = await SavedJob.find({ user: req.user._id }).select('job');
      const savedJobIds = new Set(savedDocs.map((s) => s.job.toString()));

      // Fetch verified active resume to calculate transparent ATS Fit Score
      const activeResume = await Resume.findOne({
        user: req.user._id,
        isActiveVersion: true,
        isDeleted: { $ne: true },
      });

      enrichedJobs = jobs.map((job) => {
        const jobObj = job.toObject();
        const ats = calculateATSScore(req.user, job, activeResume);
        jobObj.matchScore = ats.overallScore;
        jobObj.hasActiveResume = ats.hasActiveResume;
        jobObj.criteriaScores = ats.criteriaScores;
        jobObj.eligibility = ats.eligibility;
        jobObj.matchedSkills = ats.matchedSkills;
        jobObj.missingSkills = ats.missingSkills;
        jobObj.skillMatch = ats.skillMatch;
        jobObj.academicScreening = ats.academicScreening;
        jobObj.screeningRecommendation = ats.screeningRecommendation;
        jobObj.matchExplanation = ats.explanation;
        jobObj.hasApplied = appliedJobIds.has(job._id.toString());
        jobObj.applicationStatus = appliedJobIds.get(job._id.toString()) || null;
        jobObj.isSaved = savedJobIds.has(job._id.toString());
        jobObj.isAccepting = job.isAcceptingApplications();
        return jobObj;
      });
    }

    return res.status(200).json({
      success: true,
      count: enrichedJobs.length,
      jobs: enrichedJobs,
    });
  } catch (error) {
    console.error('getJobs error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/jobs/:id
 * Dedicated Job Details Page endpoint
 */
const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('organization recruiter', 'fullName email recruiterProfile');
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job requisition not found.' });
    }

    const jobObj = job.toObject();
    jobObj.isAccepting = job.isAcceptingApplications();

    if (req.user && req.user.roles.includes('candidate')) {
      const activeResume = await Resume.findOne({
        user: req.user._id,
        isActiveVersion: true,
        isDeleted: { $ne: true },
      });
      const ats = calculateATSScore(req.user, job, activeResume);
      jobObj.matchScore = ats.overallScore;
      jobObj.hasActiveResume = ats.hasActiveResume;
      jobObj.criteriaScores = ats.criteriaScores;
      jobObj.eligibility = ats.eligibility;
      jobObj.matchedSkills = ats.matchedSkills;
      jobObj.missingSkills = ats.missingSkills;
      jobObj.skillMatch = ats.skillMatch;
      jobObj.academicScreening = ats.academicScreening;
      jobObj.screeningRecommendation = ats.screeningRecommendation;
      jobObj.matchExplanation = ats.explanation;

      // Check application status
      const application = await Application.findOne({ candidate: req.user._id, job: job._id });
      jobObj.hasApplied = !!application;
      jobObj.application = application || null;

      // Check saved status
      const isSaved = await SavedJob.exists({ user: req.user._id, job: job._id });
      jobObj.isSaved = !!isSaved;
    }

    return res.status(200).json({
      success: true,
      job: jobObj,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/jobs/:id/eligibility
 * Compare candidate profile against job requirements
 */
const getJobEligibility = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }

    const activeResume = await Resume.findOne({
      user: req.user._id,
      isActiveVersion: true,
      isDeleted: { $ne: true },
    });
    const eligibility = checkEligibility(req.user, job, activeResume);
    const ats = calculateATSScore(req.user, job, activeResume);

    return res.status(200).json({
      success: true,
      jobTitle: job.title,
      company: job.company,
      eligibility,
      skillMatch: {
        score: ats.overallScore,
        hasActiveResume: ats.hasActiveResume,
        matched: ats.matchedSkills,
        missing: ats.missingSkills,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getJobs,
  getJobById,
  getJobEligibility,
};
