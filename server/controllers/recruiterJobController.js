const Job = require('../models/Job');
const Application = require('../models/Application');
const Interview = require('../models/Interview');

/**
 * GET /api/recruiter/jobs
 * List all jobs for recruiter's organization with real pipeline metrics
 */
const getRecruiterJobs = async (req, res) => {
  try {
    const orgId = req.organizationId;
    const recruiterId = req.user._id;

    const query = orgId
      ? { $or: [{ organization: orgId }, { recruiter: recruiterId }] }
      : { recruiter: recruiterId };

    const { status, search, department } = req.query;

    if (status && status !== 'All') {
      query.status = status;
    }

    if (department && department !== 'All') {
      query.department = department;
    }

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [{ title: searchRegex }, { company: searchRegex }, { department: searchRegex }];
    }

    const jobs = await Job.find(query).sort({ createdAt: -1 }).lean();

    // Aggregate real metrics per job
    const jobIds = jobs.map((j) => j._id);

    const appStats = await Application.aggregate([
      { $match: { job: { $in: jobIds } } },
      {
        $group: {
          _id: '$job',
          total: { $sum: 1 },
          eligible: {
            $sum: { $cond: [{ $eq: ['$eligibility.status', 'Eligible'] }, 1, 0] },
          },
          shortlisted: {
            $sum: {
              $cond: [{ $in: ['$status', ['Shortlisted', 'Screening', 'Interview', 'Offer', 'Accepted']] }, 1, 0],
            },
          },
          interviews: {
            $sum: { $cond: [{ $eq: ['$status', 'Interview'] }, 1, 0] },
          },
          offers: {
            $sum: { $cond: [{ $in: ['$status', ['Offer', 'Accepted']] }, 1, 0] },
          },
        },
      },
    ]);

    const statsMap = {};
    appStats.forEach((s) => {
      statsMap[s._id.toString()] = s;
    });

    const formattedJobs = jobs.map((job) => {
      const s = statsMap[job._id.toString()] || {
        total: job.applicantsCount || 0,
        eligible: 0,
        shortlisted: 0,
        interviews: 0,
        offers: 0,
      };

      return {
        ...job,
        stats: {
          totalApplicants: s.total,
          eligibleApplicants: s.eligible,
          shortlisted: s.shortlisted,
          interviews: s.interviews,
          offers: s.offers,
        },
      };
    });

    return res.status(200).json({
      success: true,
      jobs: formattedJobs,
    });
  } catch (err) {
    console.error('Error in getRecruiterJobs:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch job postings.' });
  }
};

/**
 * GET /api/recruiter/jobs/:id
 * Individual job management details, applicant pipeline, and ATS rankings.
 */
const getRecruiterJobById = async (req, res) => {
  try {
    const orgId = req.organizationId;
    const recruiterId = req.user._id;

    const job = await Job.findOne({
      _id: req.params.id,
      $or: [{ organization: orgId }, { recruiter: recruiterId }],
    }).lean();

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job posting not found or unauthorized.' });
    }

    // Get all applications for this job with candidate details
    const applications = await Application.find({ job: job._id })
      .populate('candidate', 'fullName email avatar candidateProfile')
      .sort({ matchScore: -1, appliedDate: -1 })
      .lean();

    // Map into stage buckets for Kanban pipeline
    const pipeline = {
      Applied: [],
      Shortlisted: [],
      Screening: [],
      Interview: [],
      Offer: [],
      Accepted: [],
      Rejected: [],
      Withdrawn: [],
    };

    applications.forEach((app) => {
      const stage = app.status || 'Applied';
      if (pipeline[stage]) {
        pipeline[stage].push({
          _id: app._id,
          candidate: {
            id: app.candidate?._id,
            fullName: app.candidate?.fullName || 'Candidate',
            email: app.candidate?.email,
            avatar: app.candidate?.avatar || app.candidate?.candidateProfile?.profilePhoto || '',
            headline: app.candidate?.candidateProfile?.headline || '',
            experienceYears: app.candidate?.candidateProfile?.experienceYears || 0,
            skills: app.candidate?.candidateProfile?.skills || [],
          },
          matchScore: app.matchScore || 0,
          criteriaScores: app.criteriaScores,
          eligibility: app.eligibility,
          appliedDate: app.appliedDate,
          resumeSubmitted: app.resumeSubmitted,
          notesCount: app.recruiterNotes?.length || 0,
        });
      }
    });

    return res.status(200).json({
      success: true,
      job,
      pipeline,
      totalApplicants: applications.length,
    });
  } catch (err) {
    console.error('Error in getRecruiterJobById:', err);
    return res.status(500).json({ success: false, message: 'Failed to load job details.' });
  }
};

/**
 * POST /api/recruiter/jobs
 * Create a new job requisition associated with recruiter & organization.
 */
const createJob = async (req, res) => {
  try {
    const org = req.organization;
    const recruiter = req.user;

    const {
      title,
      company,
      department,
      description,
      responsibilities = [],
      requiredSkills = [],
      preferredSkills = [],
      qualifications = [],
      eligibleBranches = [],
      minCGPA = 0,
      maxBacklogs = 0,
      minExperience = 0,
      maxExperience = 10,
      salary = {},
      location = {},
      workMode = 'Hybrid',
      jobType = 'Full-time',
      openingDate = new Date(),
      closingDate,
      expectedJoiningDate,
      status = 'Active',
    } = req.body;

    // Validate required fields
    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Job title is required.' });
    }
    if (!description || !description.trim()) {
      return res.status(400).json({ success: false, message: 'Job description is required.' });
    }
    if (!closingDate) {
      return res.status(400).json({ success: false, message: 'Application closing date is required.' });
    }

    const companyName = company?.trim() || org?.name || recruiter?.recruiterProfile?.companyName || 'TalentFlow Partner';

    const newJob = await Job.create({
      title: title.trim(),
      company: companyName,
      organization: org?._id || null,
      recruiter: recruiter._id,
      department: department?.trim() || 'Engineering',
      description: description.trim(),
      responsibilities: Array.isArray(responsibilities) ? responsibilities.filter(Boolean) : [],
      requiredSkills: Array.isArray(requiredSkills) ? requiredSkills.filter(Boolean) : (requiredSkills ? requiredSkills.split(',').map((s) => s.trim()) : ['General']),
      preferredSkills: Array.isArray(preferredSkills) ? preferredSkills.filter(Boolean) : (preferredSkills ? preferredSkills.split(',').map((s) => s.trim()) : []),
      qualifications: Array.isArray(qualifications) ? qualifications.filter(Boolean) : [],
      eligibleBranches: Array.isArray(eligibleBranches) ? eligibleBranches.filter(Boolean) : [],
      minCGPA: Number(minCGPA) || 0,
      cgpaRequirementMode: req.body.cgpaRequirementMode || 'preferred',
      cgpaScale: req.body.cgpaScale || '10.0',
      maxBacklogs: Number(maxBacklogs) || 0,
      minExperience: Number(minExperience) || 0,
      maxExperience: Number(maxExperience) || 10,
      salary: {
        min: Number(salary.min) || 0,
        max: Number(salary.max) || 0,
        currency: salary.currency || 'INR',
        period: salary.period || 'LPA',
        isNegotiable: !!salary.isNegotiable,
      },
      location: {
        city: location.city || 'Bengaluru',
        state: location.state || 'Karnataka',
        country: location.country || 'India',
      },
      workMode,
      jobType,
      openingDate: openingDate || new Date(),
      closingDate: new Date(closingDate),
      expectedJoiningDate: expectedJoiningDate ? new Date(expectedJoiningDate) : undefined,
      status,
      applicantsCount: 0,
    });

    return res.status(201).json({
      success: true,
      message: `Job position "${newJob.title}" created successfully!`,
      job: newJob,
    });
  } catch (err) {
    console.error('Error creating job:', err);
    return res.status(500).json({ success: false, message: err.message || 'Failed to create job posting.' });
  }
};

/**
 * PUT /api/recruiter/jobs/:id
 * Edit an existing job position
 */
const updateJob = async (req, res) => {
  try {
    const orgId = req.organizationId;
    const recruiterId = req.user._id;

    const job = await Job.findOne({
      _id: req.params.id,
      $or: [{ organization: orgId }, { recruiter: recruiterId }],
    });

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job posting not found or unauthorized.' });
    }

    const updatableFields = [
      'title',
      'company',
      'department',
      'description',
      'responsibilities',
      'requiredSkills',
      'preferredSkills',
      'qualifications',
      'eligibleBranches',
      'minCGPA',
      'cgpaRequirementMode',
      'cgpaScale',
      'maxBacklogs',
      'minExperience',
      'maxExperience',
      'salary',
      'location',
      'workMode',
      'jobType',
      'closingDate',
      'expectedJoiningDate',
      'status',
    ];

    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        job[field] = req.body[field];
      }
    });

    await job.save();

    return res.status(200).json({
      success: true,
      message: `Job "${job.title}" updated successfully!`,
      job,
    });
  } catch (err) {
    console.error('Error updating job:', err);
    return res.status(500).json({ success: false, message: 'Failed to update job posting.' });
  }
};

/**
 * PATCH /api/recruiter/jobs/:id/status
 * Quickly publish, pause, close, or reopen a job requisition.
 */
const updateJobStatus = async (req, res) => {
  try {
    const orgId = req.organizationId;
    const recruiterId = req.user._id;
    const { status } = req.body;

    const allowedStatuses = ['Active', 'Paused', 'Closed', 'Draft'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status "${status}". Allowed statuses: ${allowedStatuses.join(', ')}`,
      });
    }

    const job = await Job.findOne({
      _id: req.params.id,
      $or: [{ organization: orgId }, { recruiter: recruiterId }],
    });

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job posting not found or unauthorized.' });
    }

    job.status = status;
    await job.save();

    return res.status(200).json({
      success: true,
      message: `Job status changed to "${status}".`,
      job: {
        id: job._id,
        title: job.title,
        status: job.status,
      },
    });
  } catch (err) {
    console.error('Error updating job status:', err);
    return res.status(500).json({ success: false, message: 'Failed to update job status.' });
  }
};

module.exports = {
  getRecruiterJobs,
  getRecruiterJobById,
  createJob,
  updateJob,
  updateJobStatus,
};
