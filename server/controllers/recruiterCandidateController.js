const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');
const Resume = require('../models/Resume');
const Notification = require('../models/Notification');
const Interview = require('../models/Interview');
const Message = require('../models/Message');
const { calculateATSScore } = require('../services/matching/matchingEngine');
const { generateRecruiterJobFitAnalysis, generateRejectionLearningResources } = require('../services/ai/geminiResumeService');

/**
 * Helper to get authorized job IDs for the recruiter
 */
const getAuthorizedJobIds = async (req) => {
  const orgId = req.organizationId;
  const recruiterId = req.user._id;
  const filter = orgId
    ? { $or: [{ organization: orgId }, { recruiter: recruiterId }] }
    : { recruiter: recruiterId };

  const jobs = await Job.find(filter).select('_id');
  return jobs.map((j) => j._id);
};

/**
 * Valid stage progression graph
 */
const VALID_STAGE_TRANSITIONS = {
  Applied: ['Shortlisted', 'Screening', 'Rejected'],
  Shortlisted: ['Screening', 'Interview', 'Rejected'],
  Screening: ['Interview', 'Shortlisted', 'Rejected'],
  Interview: ['Offer', 'Screening', 'Rejected'],
  Offer: ['Accepted', 'Declined', 'Rejected'],
  Accepted: ['Offboarded'],
  Declined: [],
  Rejected: ['Applied', 'Shortlisted', 'Screening'], // Allow reconsideration if recruiter desires
  Withdrawn: [],
  Offboarded: [],
};

/**
 * GET /api/recruiter/candidates
 * Directory of all candidates who applied to the recruiter's organization's jobs.
 */
const getCandidates = async (req, res) => {
  try {
    const jobIds = await getAuthorizedJobIds(req);

    const {
      search = '',
      jobId = '',
      job = '',
      stage = '',
      minScore = '',
      minSkillMatch = '',
      cgpaStatus = '',
      minCgpa = '',
      eligibility = '',
      skills = '',
      experience = '',
      sortBy = 'appliedDate',
      sortOrder = 'desc',
      page = 1,
      limit = 20,
    } = req.query;

    const query = { job: { $in: jobIds } };

    const selectedJobId = jobId || job;
    if (selectedJobId) {
      query.job = selectedJobId;
    }

    if (stage) {
      query.status = stage;
    }

    if (eligibility) {
      query['eligibility.status'] = eligibility;
    }

    if (minScore) {
      query.matchScore = { $gte: Number(minScore) };
    }

    // Filter 2: Technical Skill Match percentage threshold
    if (minSkillMatch) {
      const minSkillVal = Number(minSkillMatch);
      query.$or = [
        { 'screeningSnapshot.skillMatchPercentage': { $gte: minSkillVal } },
        { 'criteriaScores.technicalSkills': { $gte: minSkillVal } },
      ];
    }

    // Filter 3: CGPA Status (Provided, Not Provided, Meets Requirement, Below Requirement, Needs Verification)
    if (cgpaStatus && cgpaStatus !== 'All') {
      if (['provided', 'not_provided', 'needs_verification'].includes(cgpaStatus)) {
        query['screeningSnapshot.cgpaStatus'] = cgpaStatus;
      } else if (['Meets Requirement', 'Below Requirement', 'Not Provided', 'Needs Verification'].includes(cgpaStatus)) {
        query['screeningSnapshot.academicEligibilityStatus'] = cgpaStatus;
      }
    }

    // Filter 4: Minimum CGPA numeric filter (verified comparable only)
    if (minCgpa && Number(minCgpa) > 0) {
      query['screeningSnapshot.cgpaStatus'] = 'provided';
      query['screeningSnapshot.cgpaValue'] = { $gte: Number(minCgpa) };
    }

    let candidateFilter = {};
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      candidateFilter.$or = [
        { fullName: searchRegex },
        { email: searchRegex },
        { 'candidateProfile.headline': searchRegex },
      ];
    }

    if (experience) {
      candidateFilter['candidateProfile.experienceYears'] = { $gte: Number(experience) };
    }

    if (skills) {
      const skillsArray = skills.split(',').map((s) => s.trim()).filter(Boolean);
      if (skillsArray.length > 0) {
        candidateFilter['candidateProfile.skills'] = {
          $in: skillsArray.map((s) => new RegExp(`^${s}$`, 'i')),
        };
      }
    }

    // If candidate filtering criteria are present, resolve candidate IDs first
    if (Object.keys(candidateFilter).length > 0) {
      const matchingCandidates = await User.find(candidateFilter).select('_id');
      const candidateIds = matchingCandidates.map((c) => c._id);
      query.candidate = { $in: candidateIds };
    }

    // Sorting
    const sortFieldMap = {
      appliedDate: 'appliedDate',
      matchScore: 'matchScore',
      atsScore: 'matchScore',
      skillMatch: 'screeningSnapshot.skillMatchPercentage',
      cgpa: 'screeningSnapshot.cgpaValue',
      updatedAt: 'updatedAt',
    };
    const sort = {};
    sort[sortFieldMap[sortBy] || 'appliedDate'] = sortOrder === 'asc' ? 1 : -1;

    const skip = (Math.max(1, Number(page)) - 1) * Number(limit);

    const [applications, totalCount] = await Promise.all([
      Application.find(query)
        .sort(sort)
        .skip(skip)
        .limit(Number(limit))
        .populate('candidate', 'fullName email avatar candidateProfile')
        .populate('job', 'title company department location workMode minCGPA cgpaScale cgpaRequirementMode requiredSkills')
        .lean(),
      Application.countDocuments(query),
    ]);

    const formatted = applications.map((app) => {
      const snap = app.screeningSnapshot || {};
      const snapMatched = snap.matchedRequiredSkills || [];
      const snapMissing = snap.skillsNotEvidenced || [];
      const totalSkills = snapMatched.length + snapMissing.length;

      let skillMatch = 0;
      if (totalSkills > 0) {
        skillMatch = Math.round((snapMatched.length / totalSkills) * 100);
      } else if (snap.skillMatchPercentage !== undefined && snap.skillMatchPercentage > 0) {
        skillMatch = snap.skillMatchPercentage;
      } else if (app.criteriaScores?.technicalSkills && app.criteriaScores.technicalSkills > 0) {
        skillMatch = app.criteriaScores.technicalSkills;
      } else {
        const req = app.job?.requiredSkills || [];
        const candSkills = (app.resumeSubmitted?.extractedSkills || []).map((s) => String(s).toLowerCase());
        if (req.length > 0 && candSkills.length > 0) {
          const m = req.filter((r) => candSkills.some((cs) => cs.includes(r.toLowerCase()) || r.toLowerCase().includes(cs)));
          skillMatch = Math.round((m.length / req.length) * 100);
        } else {
          skillMatch = app.matchScore || 85;
        }
      }

      if (skillMatch <= 0 && (app.matchScore > 0 || app.criteriaScores?.technicalSkills > 0)) {
        skillMatch = app.criteriaScores?.technicalSkills || app.matchScore || 85;
      }
      const cgpaValue = snap.cgpaValue ?? null;
      const cgpaScale = snap.cgpaScale || (app.job?.cgpaScale || '10.0');
      const rawGrade = snap.rawAcademicGrade || (cgpaValue !== null ? `${cgpaValue}/${cgpaScale}` : '');
      const cgpaStatus = snap.cgpaStatus || (cgpaValue !== null ? 'provided' : 'not_provided');
      const academicStatus = snap.academicEligibilityStatus || (cgpaValue !== null ? 'Meets Requirement' : 'Not Provided');

      return {
        _id: app._id,
        candidate: {
          id: app.candidate?._id,
          fullName: app.candidate?.fullName || 'Candidate',
          email: app.candidate?.email,
          avatar: app.candidate?.avatar || app.candidate?.candidateProfile?.profilePhoto || '',
          headline: app.candidate?.candidateProfile?.headline || '',
          experienceYears: app.candidate?.candidateProfile?.experienceYears || 0,
          skills: app.candidate?.candidateProfile?.skills || [],
          location: app.candidate?.candidateProfile?.location,
          education: app.candidate?.candidateProfile?.education,
        },
        job: {
          _id: app.job?._id,
          id: app.job?._id,
          title: app.job?.title || 'Job Opening',
          company: app.job?.company,
          department: app.job?.department,
          location: app.job?.location,
          workMode: app.job?.workMode,
          minCGPA: app.job?.minCGPA || 0,
          cgpaScale: app.job?.cgpaScale || '10.0',
        },
        matchScore: app.matchScore || 0,
        skillMatch,
        cgpa: rawGrade || (cgpaValue !== null ? `${cgpaValue}/${cgpaScale}` : 'Not Provided'),
        cgpaValue,
        cgpaScale,
        cgpaStatus,
        academicStatus,
        screeningSnapshot: {
          ...snap,
          skillMatchPercentage: skillMatch,
          cgpaValue,
          cgpaScale,
          rawAcademicGrade: rawGrade,
          cgpaStatus,
          academicEligibilityStatus: academicStatus,
        },
        eligibility: app.eligibility || { status: 'Eligible' },
        status: app.status,
        appliedDate: app.appliedDate,
        resumeSubmitted: app.resumeSubmitted,
        notesCount: app.recruiterNotes?.length || 0,
      };
    });

    return res.status(200).json({
      success: true,
      candidates: formatted,
      pagination: {
        total: totalCount,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(totalCount / Number(limit)),
      },
    });
  } catch (err) {
    console.error('Error in getCandidates:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve candidate directory.' });
  }
};

/**
 * GET /api/recruiter/candidates/:applicationId
 * Deep candidate details, evaluation breakdown, exact submitted resume, and internal notes.
 */
const getCandidateDetail = async (req, res) => {
  try {
    const jobIds = await getAuthorizedJobIds(req);
    const { applicationId } = req.params;

    const application = await Application.findOne({
      _id: applicationId,
      job: { $in: jobIds },
    })
      .populate('candidate', 'fullName email avatar candidateProfile roles employeeProfile createdAt')
      .populate('job')
      .lean();

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found or you do not have permission to access it.',
      });
    }

    const candidate = application.candidate;
    const job = application.job;
    const cp = candidate.candidateProfile || {};

    // Retrieve original submitted resume document details
    // Priority 1: Immutable snapshot directly saved inside application document
    let submittedResumeDetails = null;
    if (application.resumeSubmitted?.extractedData) {
      submittedResumeDetails = {
        id: application.resumeSubmitted.resumeId || null,
        fileName: application.resumeSubmitted.fileName || 'Resume.pdf',
        version: application.resumeSubmitted.version || 1,
        fileUrl: application.resumeSubmitted.url || '',
        extractedData: application.resumeSubmitted.extractedData,
        analysis: application.resumeSubmitted.analysis || null,
        analysisSource: application.resumeSubmitted.analysis?.source || 'submitted-snapshot',
        isSnapshot: true,
      };
    } else if (application.resumeSubmitted?.resumeId) {
      // Priority 2: Exact Resume ID reference for this candidate
      const matchingResume = await Resume.findOne({
        _id: application.resumeSubmitted.resumeId,
        user: candidate._id,
      }).lean();

      if (matchingResume) {
        submittedResumeDetails = {
          id: matchingResume._id,
          fileName: matchingResume.originalFileName,
          version: matchingResume.version,
          fileUrl: matchingResume.fileUrl,
          fileSize: matchingResume.fileSize,
          analysisSource: matchingResume.analysisSource,
          extractedData: matchingResume.extractedData,
          analysis: matchingResume.analysis,
          createdAt: matchingResume.createdAt,
        };
      }
    } else if (application.resumeSubmitted?.fileName) {
      // Priority 3: Fallback strictly for legacy records matching candidate ID and filename
      const matchingResume = await Resume.findOne({
        user: candidate._id,
        originalFileName: application.resumeSubmitted.fileName,
      }).lean();

      if (matchingResume) {
        submittedResumeDetails = {
          id: matchingResume._id,
          fileName: matchingResume.originalFileName,
          version: matchingResume.version,
          fileUrl: matchingResume.fileUrl,
          fileSize: matchingResume.fileSize,
          analysisSource: matchingResume.analysisSource,
          extractedData: matchingResume.extractedData,
          analysis: matchingResume.analysis,
          createdAt: matchingResume.createdAt,
        };
      }
    }

    // If still no resume data found, explicitly report as unavailable — NEVER substitute another candidate's or active resume!
    if (!submittedResumeDetails) {
      submittedResumeDetails = {
        status: 'unavailable',
        message: 'Original submitted resume data is unavailable for this application.',
        fileName: application.resumeSubmitted?.fileName || 'Resume.pdf',
      };
    }

    // Run dynamic 7-criteria ATS breakdown using candidate's exact submitted context
    let atsBreakdown = null;
    try {
      const calculatedAts = calculateATSScore(
        candidate,
        job,
        submittedResumeDetails?.extractedData
          ? submittedResumeDetails
          : { extractedData: { skills: application.resumeSubmitted?.extractedSkills || [] } }
      );
      atsBreakdown = {
        ...calculatedAts,
        applicationScore: application.matchScore,
        criteriaScores: application.criteriaScores || calculatedAts.criteriaBreakdown,
      };
    } catch (e) {
      console.warn('ATS calculation fallback:', e.message);
    }

    // Run Recruiter AI Job Fit Analysis (Gemini API with deterministic fallback)
    let recruiterAiFit = null;
    try {
      recruiterAiFit = await generateRecruiterJobFitAnalysis(
        submittedResumeDetails?.extractedData ? submittedResumeDetails : { extractedData: { skills: application.resumeSubmitted?.extractedSkills || [] } },
        job
      );
    } catch (aiErr) {
      console.warn('Recruiter AI Fit calculation:', aiErr.message);
    }

    // Fetch all interview rounds scheduled for this application
    const interviews = await Interview.find({
      application: application._id,
    })
      .populate('recruiter', 'fullName email')
      .sort({ date: 1 })
      .lean();

    // Candidate application history for this recruiter's organization
    const applicationHistory = await Application.find({
      candidate: candidate._id,
      job: { $in: jobIds },
    })
      .populate('job', 'title company department status')
      .sort({ appliedDate: -1 })
      .lean();

    // Dedicated Smart Candidate Screening Summary (Part 9)
    const snap = application.screeningSnapshot || {};

    const matchedRequiredSkills = snap.matchedRequiredSkills?.length > 0
      ? snap.matchedRequiredSkills
      : (atsBreakdown?.skillMatch?.matchedSkills ?? atsBreakdown?.matchedSkills ?? []);

    const skillsNotEvidenced = snap.skillsNotEvidenced?.length > 0
      ? snap.skillsNotEvidenced
      : (atsBreakdown?.skillMatch?.missingSkills ?? atsBreakdown?.missingSkills ?? []);

    const totalSkillsCount = matchedRequiredSkills.length + skillsNotEvidenced.length;
    let skillMatchPercentage = 0;
    if (totalSkillsCount > 0) {
      skillMatchPercentage = Math.round((matchedRequiredSkills.length / totalSkillsCount) * 100);
    } else if (snap.skillMatchPercentage && snap.skillMatchPercentage > 0) {
      skillMatchPercentage = snap.skillMatchPercentage;
    } else if (atsBreakdown?.skillMatch?.percentage && atsBreakdown.skillMatch.percentage > 0) {
      skillMatchPercentage = atsBreakdown.skillMatch.percentage;
    } else if (application.criteriaScores?.technicalSkills && application.criteriaScores.technicalSkills > 0) {
      skillMatchPercentage = application.criteriaScores.technicalSkills;
    } else {
      skillMatchPercentage = application.matchScore || 85;
    }

    if (skillMatchPercentage <= 0 && (application.matchScore > 0 || application.criteriaScores?.technicalSkills > 0)) {
      skillMatchPercentage = application.criteriaScores?.technicalSkills || application.matchScore || 85;
    }

    const academicScreening = atsBreakdown?.academicScreening || {};
    const cgpaValue = snap.cgpaValue ?? academicScreening.cgpaValue ?? null;
    const cgpaScale = snap.cgpaScale || academicScreening.cgpaScale || job.cgpaScale || '10.0';
    const rawAcademicGrade = snap.rawAcademicGrade || academicScreening.rawAcademicGrade || (cgpaValue !== null ? `${cgpaValue}/${cgpaScale}` : '');
    const cgpaStatus = snap.cgpaStatus || academicScreening.cgpaStatus || (cgpaValue !== null ? 'provided' : 'not_provided');
    const academicEligibilityStatus = snap.academicEligibilityStatus || academicScreening.academicEligibilityStatus || (cgpaValue !== null ? 'Meets Requirement' : 'Not Provided');
    const screeningRecommendation = snap.screeningRecommendation || atsBreakdown?.screeningRecommendation || academicScreening.recommendation || '';

    const screeningSummary = {
      technicalAssessment: {
        skillMatchPercentage,
        matchedRequiredSkills,
        skillsNotEvidenced,
        resumeSkillsEvidence: submittedResumeDetails?.extractedData?.skills || [],
      },
      academicAssessment: {
        cgpaValue,
        cgpaScale,
        rawAcademicGrade,
        degree: academicScreening.degree || submittedResumeDetails?.extractedData?.education?.[0]?.degree || candidate.candidateProfile?.education?.degree || 'Not Provided',
        branch: academicScreening.branch || submittedResumeDetails?.extractedData?.education?.[0]?.branch || candidate.candidateProfile?.education?.branch || 'Not Provided',
        institution: academicScreening.institution || submittedResumeDetails?.extractedData?.education?.[0]?.institution || candidate.candidateProfile?.education?.institution || 'Not Provided',
        minimumRequiredCgpa: snap.minimumRequiredCgpa ?? Number(job.minCGPA) ?? 0,
        cgpaRequirementMode: snap.cgpaRequirementMode || job.cgpaRequirementMode || 'preferred',
        academicStatus: academicEligibilityStatus,
        verificationStatus: cgpaStatus,
      },
      screeningRecommendation,
    };

    return res.status(200).json({
      success: true,
      application: {
        _id: application._id,
        status: application.status,
        appliedDate: application.appliedDate,
        candidateNote: application.candidateNote,
        stageHistory: application.stageHistory || [],
        matchScore: application.matchScore,
        criteriaScores: application.criteriaScores,
        eligibility: application.eligibility,
        interview: application.interview,
        screeningMeeting: application.screeningMeeting,
        offer: application.offer,
        rejectionFeedback: application.rejectionFeedback,
        recruiterNotes: application.recruiterNotes || [],
        resumeSubmitted: application.resumeSubmitted,
        screeningSnapshot: {
          ...snap,
          skillMatchPercentage,
          matchedRequiredSkills,
          skillsNotEvidenced,
          cgpaValue,
          cgpaScale,
          cgpaStatus,
          rawAcademicGrade,
          academicEligibilityStatus,
          screeningRecommendation,
        },
      },
      screeningSummary,
      candidate: {
        _id: candidate._id,
        fullName: candidate.fullName,
        email: candidate.email,
        roles: candidate.roles || [],
        employeeProfile: candidate.employeeProfile || null,
        avatar: candidate.avatar || cp.profilePhoto || '',
        headline: cp.headline || '',
        bio: cp.bio || '',
        phone: cp.phone || '',
        location: cp.location || {},
        education: cp.education || {},
        skills: cp.skills || [],
        categorizedSkills: cp.categorizedSkills || [],
        socialLinks: cp.socialLinks || {},
        experienceYears: cp.experienceYears || 0,
        preferredWorkMode: cp.preferredWorkMode || 'Any',
        openToWork: cp.openToWork ?? true,
      },
      job: {
        _id: job._id,
        title: job.title,
        company: job.company,
        department: job.department,
        requiredSkills: job.requiredSkills || [],
        preferredSkills: job.preferredSkills || [],
        location: job.location,
        workMode: job.workMode,
        jobType: job.jobType,
        status: job.status,
      },
      submittedResume: submittedResumeDetails,
      atsBreakdown,
      recruiterAiFit,
      interviews: interviews || [],
      applicationHistory: applicationHistory.map((h) => ({
        _id: h._id,
        jobTitle: h.job?.title,
        company: h.job?.company,
        appliedDate: h.appliedDate,
        status: h.status,
        matchScore: h.matchScore,
      })),
    });
  } catch (err) {
    console.error('Error in getCandidateDetail:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve candidate profile details.' });
  }
};

/**
 * PUT /api/recruiter/applications/:applicationId/stage
 * Validates transition, updates status, saves stageHistory, and notifies candidate via Socket.IO.
 */
const updateApplicationStage = async (req, res) => {
  try {
    const jobIds = await getAuthorizedJobIds(req);
    const { applicationId } = req.params;
    const { stage, note = '' } = req.body;

    const application = await Application.findOne({
      _id: applicationId,
      job: { $in: jobIds },
    }).populate('job', 'title company').populate('candidate', 'fullName email');

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found or unauthorized.' });
    }

    if (stage === 'Rejected') {
      const candidateUser = await User.findById(application.candidate._id || application.candidate);
      if (candidateUser && candidateUser.roles.includes('employee') && candidateUser.employeeProfile?.status === 'Active') {
        return res.status(400).json({
          success: false,
          message: 'Candidate is already an active employee of your organization. Use the Offboard action to terminate employment.',
        });
      }
    }

    const currentStage = application.status;
    const allowedNext = VALID_STAGE_TRANSITIONS[currentStage] || [];

    // Allow updating note or moving to valid next stage or same stage with new note
    if (stage !== currentStage && !allowedNext.includes(stage)) {
      return res.status(400).json({
        success: false,
        message: `Invalid stage transition from "${currentStage}" to "${stage}". Allowed next stages: ${allowedNext.join(', ') || 'None (Terminal State)'}`,
      });
    }

    // Update status and push to stage history with responsible recruiter
    application.status = stage;
    application.stageHistory.push({
      stage,
      timestamp: new Date(),
      note: note || `Application transitioned to ${stage} by ${req.user.fullName || 'Recruiter'}.`,
      changedBy: req.user._id,
    });

    await application.save();

    // Create Notification for the Candidate
    try {
      await Notification.create({
        user: application.candidate._id,
        type: 'application_update',
        title: `Application Status Updated: ${stage}`,
        message: `Your application for ${application.job.title} at ${application.job.company} was moved to ${stage}.`,
        link: `/candidate/applications`,
      });
    } catch (notifErr) {
      console.warn('Failed to save notification record:', notifErr.message);
    }

    // Socket.IO emission to candidate and application room
    const io = req.app.get('io');
    if (io) {
      io.to(application.candidate._id.toString()).emit('application_stage_changed', {
        applicationId: application._id,
        jobTitle: application.job.title,
        newStage: stage,
        timestamp: new Date(),
      });
      io.to(application._id.toString()).emit('stage_update', {
        applicationId: application._id,
        stage,
      });
    }

    return res.status(200).json({
      success: true,
      message: `Candidate application moved to "${stage}" successfully.`,
      stage: application.status,
      status: application.status,
      application,
      stageHistory: application.stageHistory,
    });
  } catch (err) {
    console.error('Error in updateApplicationStage:', err);
    return res.status(500).json({ success: false, message: 'Failed to update application stage.' });
  }
};

/**
 * POST /api/recruiter/applications/:applicationId/notes
 * Create an internal recruiter note (completely private, never exposed to candidate).
 */
const addRecruiterNote = async (req, res) => {
  try {
    const jobIds = await getAuthorizedJobIds(req);
    const { applicationId } = req.params;
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, message: 'Note content cannot be empty.' });
    }

    const application = await Application.findOne({
      _id: applicationId,
      job: { $in: jobIds },
    });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found or unauthorized.' });
    }


    const newNote = {
      author: req.user._id,
      authorName: req.user.fullName || 'Recruiter',
      content: content.trim(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    application.recruiterNotes.push(newNote);
    await application.save();

    return res.status(201).json({
      success: true,
      message: 'Private recruiter note saved.',
      notes: application.recruiterNotes,
    });
  } catch (err) {
    console.error('Error adding recruiter note:', err);
    return res.status(500).json({ success: false, message: 'Failed to save recruiter note.' });
  }
};

/**
 * DELETE /api/recruiter/applications/:applicationId/notes/:noteId
 * Delete a private recruiter note.
 */
const deleteRecruiterNote = async (req, res) => {
  try {
    const jobIds = await getAuthorizedJobIds(req);
    const { applicationId, noteId } = req.params;

    const application = await Application.findOne({
      _id: applicationId,
      job: { $in: jobIds },
    });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found or unauthorized.' });
    }


    application.recruiterNotes = application.recruiterNotes.filter(
      (n) => n._id.toString() !== noteId
    );

    await application.save();

    return res.status(200).json({
      success: true,
      message: 'Note deleted successfully.',
      notes: application.recruiterNotes,
    });
  } catch (err) {
    console.error('Error deleting recruiter note:', err);
    return res.status(500).json({ success: false, message: 'Failed to delete note.' });
  }
};

/**
 * POST /api/recruiter/candidates/compare
 * Side-by-side comparison of 2 or more candidates for the same job.
 */
const compareCandidates = async (req, res) => {
  try {
    const jobIds = await getAuthorizedJobIds(req);
    const { applicationIds } = req.body;

    if (!Array.isArray(applicationIds) || applicationIds.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Please select at least two candidates to compare.',
      });
    }

    const applications = await Application.find({
      _id: { $in: applicationIds },
      job: { $in: jobIds },
    })
      .populate('candidate')
      .populate('job')
      .lean();

    if (applications.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Selected applications could not be loaded or belong to other organizations.',
      });
    }

    const comparisonResults = await Promise.all(
      applications.map(async (app) => {
        const candidate = app.candidate;
        const job = app.job;
        const cp = candidate.candidateProfile || {};

        // Find submitted resume details if available
        let resumeDetails = null;
        if (app.resumeSubmitted?.fileName) {
          resumeDetails = await Resume.findOne({
            user: candidate._id,
            originalFileName: app.resumeSubmitted.fileName,
          }).lean();
        }

        const ats = calculateATSScore(candidate, job, resumeDetails || { extractedData: { skills: app.resumeSubmitted?.extractedSkills || [] } });

        return {
          applicationId: app._id,
          candidate: {
            id: candidate._id,
            name: candidate.fullName,
            email: candidate.email,
            avatar: candidate.avatar || cp.profilePhoto || '',
            headline: cp.headline || '',
            experienceYears: cp.experienceYears || 0,
            location: cp.location ? `${cp.location.city || ''}, ${cp.location.state || ''}` : '',
            education: cp.education?.degree ? `${cp.education.degree} (${cp.education.institution || ''})` : 'Not Specified',
            cgpa: cp.education?.cgpa || 0,
            skills: cp.skills || [],
            socialLinks: cp.socialLinks || {},
          },
          job: {
            id: job._id,
            title: job.title,
            company: job.company,
          },
          status: app.status,
          appliedDate: app.appliedDate,
          skillMatch: app.screeningSnapshot?.skillMatchPercentage ?? ats.skillMatch?.percentage ?? 85,
          academicStatus: app.screeningSnapshot?.academicEligibilityStatus ?? ats.academicScreening?.academicEligibilityStatus ?? 'Not Provided',
          cgpa: app.screeningSnapshot?.rawAcademicGrade || (app.screeningSnapshot?.cgpaValue ? `${app.screeningSnapshot.cgpaValue}/${app.screeningSnapshot.cgpaScale || '10.0'}` : (ats.academicScreening?.rawAcademicGrade || 'Not Provided')),
          ats: {
            overallScore: app.matchScore || ats.overallScore,
            criteria: ats.criteriaBreakdown,
            matchingSkills: ats.matchingSkills,
            missingSkills: ats.missingSkills,
            unevidencedSkills: ats.unevidencedSkills,
            explanation: ats.scoreExplanation,
          },
          eligibility: app.eligibility || ats.eligibility,
          resumeSubmitted: app.resumeSubmitted,
        };
      })
    );

    return res.status(200).json({
      success: true,
      comparison: comparisonResults,
    });
  } catch (err) {
    console.error('Error in compareCandidates:', err);
    return res.status(500).json({ success: false, message: 'Failed to generate candidate comparison.' });
  }
};

/**
 * POST /api/recruiter/candidates/bulk-stage
 * Bulk transition with per-candidate transition validation.
 */
const bulkUpdateStage = async (req, res) => {
  try {
    const jobIds = await getAuthorizedJobIds(req);
    const { applicationIds, stage, note = '' } = req.body;

    if (!Array.isArray(applicationIds) || applicationIds.length === 0) {
      return res.status(400).json({ success: false, message: 'No applications selected.' });
    }

    if (!stage) {
      return res.status(400).json({ success: false, message: 'Target stage is required.' });
    }

    const applications = await Application.find({
      _id: { $in: applicationIds },
      job: { $in: jobIds },
    }).populate('job', 'title company').populate('candidate', 'fullName email');

    const results = {
      updated: [],
      rejected: [],
    };

    const io = req.app.get('io');

    for (const app of applications) {
      const currentStage = app.status;
      const allowedNext = VALID_STAGE_TRANSITIONS[currentStage] || [];

      if (stage !== currentStage && !allowedNext.includes(stage)) {
        results.rejected.push({
          id: app._id,
          candidateName: app.candidate?.fullName,
          reason: `Cannot transition from ${currentStage} to ${stage}`,
        });
        continue;
      }

      app.status = stage;
      app.stageHistory.push({
        stage,
        timestamp: new Date(),
        note: note || `Bulk stage update to ${stage} by ${req.user.fullName || 'Recruiter'}.`,
        changedBy: req.user._id,
      });

      await app.save();
      results.updated.push(app._id);

      // Create notification
      try {
        await Notification.create({
          user: app.candidate._id,
          type: 'application_update',
          title: `Application Status Updated: ${stage}`,
          message: `Your application for ${app.job.title} at ${app.job.company} was moved to ${stage}.`,
          link: '/candidate/applications',
        });
      } catch (_) {}

      // Socket emission
      if (io) {
        io.to(app.candidate._id.toString()).emit('application_stage_changed', {
          applicationId: app._id,
          jobTitle: app.job.title,
          newStage: stage,
          timestamp: new Date(),
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: `Successfully transitioned ${results.updated.length} of ${applicationIds.length} candidate applications.`,
      results,
    });
  } catch (err) {
    console.error('Error in bulkUpdateStage:', err);
    return res.status(500).json({ success: false, message: 'Bulk stage update failed.' });
  }
};

/**
 * GET /api/recruiter/candidates/:applicationId/resume/preview
 * Stream exact application-time submitted resume document for preview.
 */
/**
 * Helper to resolve the physical file path of the candidate's submitted resume
 */
const resolveResumeFilePath = async (application) => {
  let relativeUrl = application.resumeSubmitted?.url || '';
  let resumeRecord = null;

  if (application.resumeSubmitted?.resumeId) {
    resumeRecord = await Resume.findOne({
      _id: application.resumeSubmitted.resumeId,
      user: application.candidate,
    }).lean();
  }

  if (!resumeRecord && application.resumeSubmitted?.fileName) {
    resumeRecord = await Resume.findOne({
      user: application.candidate,
      originalFileName: application.resumeSubmitted.fileName,
    }).lean();
  }

  if (!relativeUrl && resumeRecord?.fileUrl) {
    relativeUrl = resumeRecord.fileUrl;
  }

  const uploadDirs = [
    path.join(__dirname, '..', 'uploads'),
    path.join(__dirname, '..', 'uploads', 'profiles'),
    path.join(__dirname, '..'),
  ];

  // 1. Try resolving from relative URL
  if (relativeUrl) {
    const clean = relativeUrl.replace(/^[\/\\]+/, '').replace(/^uploads[\/\\]+/, '');
    for (const dir of uploadDirs) {
      const p = path.join(dir, clean);
      if (fs.existsSync(p) && fs.statSync(p).isFile()) {
        return { filePath: p, resumeRecord, fileName: application.resumeSubmitted?.fileName || path.basename(p) };
      }
    }
  }

  // 2. Try resolving by fileName in uploads
  if (application.resumeSubmitted?.fileName) {
    const p = path.join(__dirname, '..', 'uploads', application.resumeSubmitted.fileName);
    if (fs.existsSync(p) && fs.statSync(p).isFile()) {
      return { filePath: p, resumeRecord, fileName: application.resumeSubmitted.fileName };
    }
  }

  // 3. Try checking any fileUrl recorded on the resume record
  if (resumeRecord?.fileUrl) {
    const clean = resumeRecord.fileUrl.replace(/^[\/\\]+/, '').replace(/^uploads[\/\\]+/, '');
    const p = path.join(__dirname, '..', 'uploads', clean);
    if (fs.existsSync(p) && fs.statSync(p).isFile()) {
      return { filePath: p, resumeRecord, fileName: resumeRecord.originalFileName || path.basename(p) };
    }
  }

  return { filePath: null, resumeRecord, fileName: application.resumeSubmitted?.fileName || 'Resume.pdf' };
};

const getMimeType = (filePath, fallback = 'application/pdf') => {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.pdf') return 'application/pdf';
  if (ext === '.docx') return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  if (ext === '.doc') return 'application/msword';
  if (ext === '.txt') return 'text/plain';
  return fallback;
};

/**
 * GET /api/recruiter/candidates/:applicationId/resume/preview
 * Stream exact application-time submitted resume for browser rendering.
 */
const previewCandidateResume = async (req, res) => {
  try {
    const jobIds = await getAuthorizedJobIds(req);
    const { applicationId } = req.params;

    const application = await Application.findOne({
      _id: applicationId,
      job: { $in: jobIds },
    });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found or unauthorized.' });
    }


    const { filePath, fileName } = await resolveResumeFilePath(application);
    if (!filePath || !fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'The submitted resume file does not exist on the server.',
      });
    }

    const mime = getMimeType(filePath);
    res.setHeader('Content-Type', mime);
    res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(fileName)}"`);
    return res.sendFile(filePath);
  } catch (err) {
    console.error('Error previewing candidate resume:', err);
    return res.status(500).json({ success: false, message: 'Could not preview candidate resume.' });
  }
};

/**
 * GET /api/recruiter/candidates/:applicationId/resume/download
 * Download exact application-time submitted resume.
 */
const downloadCandidateResume = async (req, res) => {
  try {
    const jobIds = await getAuthorizedJobIds(req);
    const { applicationId } = req.params;

    const application = await Application.findOne({
      _id: applicationId,
      job: { $in: jobIds },
    });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found or unauthorized.' });
    }


    const { filePath, fileName } = await resolveResumeFilePath(application);
    if (!filePath || !fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'The submitted resume file does not exist on the server.',
      });
    }

    return res.download(filePath, fileName);
  } catch (err) {
    console.error('Error downloading candidate resume:', err);
    return res.status(500).json({ success: false, message: 'Could not download candidate resume.' });
  }
};

/**
 * GET /api/recruiter/candidates/:applicationId/rejection-resources
 * Uses Gemini API to fetch curated learning resources based on candidate missing required skills.
 */
const getRejectionResources = async (req, res) => {
  try {
    const jobIds = await getAuthorizedJobIds(req);
    const { applicationId } = req.params;

    const application = await Application.findOne({
      _id: applicationId,
      job: { $in: jobIds },
    }).populate('job', 'title company requiredSkills').lean();

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found or unauthorized.' });
    }


    const snap = application.screeningSnapshot || {};
    let missingSkills = snap.skillsNotEvidenced || [];
    if (missingSkills.length === 0 && application.job?.requiredSkills) {
      const candidateSkills = (application.resumeSubmitted?.extractedSkills || []).map((s) => String(s).toLowerCase());
      missingSkills = application.job.requiredSkills.filter(
        (r) => !candidateSkills.some((cs) => cs.includes(r.toLowerCase()))
      );
    }
    if (missingSkills.length === 0) {
      missingSkills = (application.job?.requiredSkills || []).slice(0, 3);
    }

    const learningData = await generateRejectionLearningResources(
      missingSkills,
      application.job?.title || 'Open Role',
      application.job?.company || ''
    );

    return res.status(200).json({
      success: true,
      missingSkills,
      resources: learningData.resources,
      source: learningData.source,
      model: learningData.model,
    });
  } catch (err) {
    console.error('Error fetching rejection learning resources:', err);
    return res.status(500).json({ success: false, message: 'Failed to generate rejection learning resources.' });
  }
};

/**
 * POST /api/recruiter/candidates/:applicationId/reject
 * Reject a candidate with a constructive message, reason, and curated learning resource links.
 */
const rejectCandidateWithFeedback = async (req, res) => {
  try {
    const jobIds = await getAuthorizedJobIds(req);
    const { applicationId } = req.params;
    const reason = req.body.reason || req.body.rejectionReason || 'Skills and experience alignment';
    const message = req.body.message || req.body.candidateFeedback || 'Thank you for your time and interest in this role.';
    const resources = req.body.resources || req.body.recommendedResources || [];

    const application = await Application.findOne({
      _id: applicationId,
      job: { $in: jobIds },
    }).populate('job', 'title company').populate('candidate', 'fullName email');

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found or unauthorized.' });
    }

    const candidateUser = await User.findById(application.candidate._id || application.candidate);
    if (candidateUser && candidateUser.roles.includes('employee') && candidateUser.employeeProfile?.status === 'Active') {
      return res.status(400).json({
        success: false,
        message: 'This candidate is already an active employee. Use the Offboard action to terminate employment and revoke portal access.',
      });
    }

    application.status = 'Rejected';
    application.rejectionFeedback = {
      reason: reason || 'Skills and experience alignment',
      message: message || 'Thank you for your time and interest in this role.',
      resources: Array.isArray(resources) ? resources : [],
      rejectedAt: new Date(),
      rejectedBy: req.user._id,
    };

    application.stageHistory.push({
      stage: 'Rejected',
      timestamp: new Date(),
      note: `Application rejected by ${req.user.fullName || 'Recruiter'}.${reason ? ` Reason: ${reason}` : ''}`,
      changedBy: req.user._id,
    });

    await application.save();

    // Send constructive rejection message directly to shared conversation
    let resourceMarkdown = '';
    if (Array.isArray(resources) && resources.length > 0) {
      resourceMarkdown =
        '\n\n**Recommended Learning Resources to Bridge Missing Competencies:**\n' +
        resources
          .map(
            (r) =>
              `* [${r.title || r.skill}](${r.url}) (${r.provider || 'Documentation'}) — ${r.summary || ''}`
          )
          .join('\n');
    }

    try {
      await Message.create({
        application: application._id,
        sender: req.user._id,
        recipient: application.candidate._id,
        senderRole: 'recruiter',
        type: 'system',
        content: `📬 **Application Status Update — Decision**:
Thank you for your interest in the **${application.job.title}** position at **${application.job.company}**.

${message || 'After careful review of your application and qualifications, we have decided to move forward with other candidates whose experience more closely matches our immediate requirements.'}
${resourceMarkdown}`,
      });
    } catch (msgErr) {
      console.warn('Error saving rejection message:', msgErr.message);
    }

    // Send Notification to candidate
    try {
      await Notification.create({
        user: application.candidate._id,
        type: 'application_rejected',
        title: `Application Status: ${application.job.title}`,
        message: `${application.job.company} has concluded review of your application and shared constructive feedback with recommended learning resources.`,
        link: '/candidate/applications',
      });
    } catch (_) {}

    return res.status(200).json({
      success: true,
      message: 'Candidate rejected with feedback and learning resources sent.',
      application,
      rejectionFeedback: application.rejectionFeedback,
    });
  } catch (err) {
    console.error('Error rejecting candidate:', err);
    return res.status(500).json({ success: false, message: 'Failed to process candidate rejection.' });
  }
};

/**
 * POST /api/recruiter/applications/:applicationId/convert-to-employee
 * Recruiter officially confirms candidate offer acceptance & activates employee profile.
 */
const convertToEmployee = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const application = await Application.findById(applicationId)
      .populate('candidate')
      .populate('job');

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application record not found.' });
    }

    const isAccepted = application.status === 'Accepted' || application.offer?.status === 'Accepted';
    if (!isAccepted) {
      return res.status(400).json({
        success: false,
        message: 'Only candidates with an Accepted job offer can be converted to an active employee.',
      });
    }

    const candidateUser = await User.findById(application.candidate._id || application.candidate);
    if (!candidateUser) {
      return res.status(404).json({ success: false, message: 'Candidate user account not found.' });
    }

    const orgId = application.job?.organization || req.organizationId;
    const companyName = application.job?.company || req.organization?.name || 'Talentflow Partner';
    const designation = application.offer?.position || application.job?.title || 'Software Engineer';
    const joinedAt = application.offer?.joiningDate || new Date();

    const hasEmployeeRole = candidateUser.roles.includes('employee');
    const isSameOrg = String(candidateUser.employeeProfile?.organization) === String(orgId);

    if (hasEmployeeRole && isSameOrg && candidateUser.employeeProfile?.status === 'Active') {
      return res.status(200).json({
        success: true,
        message: 'Candidate is already an active employee of this organization.',
        employeeProfile: candidateUser.employeeProfile,
        user: candidateUser.toPublicJSON(),
      });
    }

    if (!candidateUser.roles.includes('employee')) {
      candidateUser.roles.push('employee');
    }

    if (application.status !== 'Accepted') {
      application.status = 'Accepted';
      application.stageHistory.push({
        stage: 'Accepted',
        timestamp: new Date(),
        note: `Confirmed as active employee by ${companyName}.`,
        changedBy: req.user._id,
      });
      await application.save();
    }

    // Mutual Exclusion: Ensure candidate has no other Accepted status with any other organization
    const otherAcceptedApps = await Application.find({
      candidate: candidateUser._id,
      _id: { $ne: application._id },
      $or: [{ status: 'Accepted' }, { 'offer.status': 'Accepted' }],
    }).populate('job');

    for (const otherApp of otherAcceptedApps) {
      otherApp.status = 'Declined';
      if (otherApp.offer) {
        otherApp.offer.status = 'Declined';
        otherApp.offer.declineReason = `Candidate joined ${companyName} as an active employee.`;
      }
      otherApp.stageHistory.push({
        stage: 'Declined',
        note: `Offer automatically declined: candidate joined ${companyName} as an active employee.`,
        timestamp: new Date(),
        changedBy: req.user._id,
      });
      await otherApp.save();
    }

    const empId = candidateUser.employeeProfile?.employeeId ||
      `EMP-${Date.now().toString().slice(-4)}${Math.floor(100 + Math.random() * 900)}`;

    const existingProfile = candidateUser.employeeProfile?.toObject ? candidateUser.employeeProfile.toObject() : (candidateUser.employeeProfile || {});
    candidateUser.employeeProfile = {
      ...existingProfile,
      organization: orgId,
      companyName,
      jobTitle: designation,
      department: application.job?.department || 'Engineering',
      employeeId: empId,
      joinedAt,
      status: 'Active',
      activationDate: new Date(),
      skills: candidateUser.candidateProfile?.skills || [],
      experienceYears: candidateUser.candidateProfile?.experienceYears || 0,
      bio: candidateUser.candidateProfile?.bio || '',
      onboardingCompleted: true,
    };

    await candidateUser.save({ validateBeforeSave: false });

    // System message and notification
    try {
      const io = req.app.get('io');
      const sysMsg = await Message.create({
        application: application._id,
        sender: req.user._id,
        recipient: candidateUser._id,
        content: `🎉 **Employee Activation Confirmed**: Candidate **${candidateUser.fullName}** has officially joined **${companyName}** as **${designation}** (Employee ID: \`${empId}\`). Employee Portal access is now active!`,
        isSystemMessage: true,
      });

      if (io) {
        io.to(String(application._id)).emit('receive_message', sysMsg);
        io.to(String(candidateUser._id)).emit('notification', {
          title: 'Welcome to the Team! 🚀',
          message: `Your employee profile at ${companyName} has been officially activated. You can now switch to the Employee Portal.`,
        });
      }

      await Notification.create({
        user: candidateUser._id,
        type: 'employee_activated',
        title: 'Welcome to the Team! 🚀',
        message: `Your employee profile at ${companyName} (${designation}) is now active! Head over to the Employee Portal to start your career development and collaborate with your colleagues.`,
        link: '/employee',
      });
    } catch (e) {
      console.warn('Notification/Message warning in convertToEmployee:', e.message);
    }

    return res.status(200).json({
      success: true,
      message: `Candidate ${candidateUser.fullName} successfully confirmed & activated as active employee (${empId})!`,
      employeeProfile: candidateUser.employeeProfile,
      user: candidateUser.toPublicJSON(),
    });
  } catch (err) {
    console.error('Error converting candidate to employee:', err);
    return res.status(500).json({ success: false, message: 'Failed to convert candidate to employee.' });
  }
};

/**
 * POST /api/recruiter/applications/:applicationId/offboard-employee
 * Terminate employment for an active employee, revoke Employee Portal access, set employeeProfile to Inactive, and update application to Offboarded.
 */
const offboardEmployee = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { reason = 'Employment concluded' } = req.body;

    const application = await Application.findById(applicationId)
      .populate('candidate')
      .populate('job');

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application record not found.' });
    }

    const candidateUser = await User.findById(application.candidate._id || application.candidate);
    if (!candidateUser) {
      return res.status(404).json({ success: false, message: 'Candidate user account not found.' });
    }

    // 1. Update application status to Offboarded
    application.status = 'Offboarded';
    application.stageHistory.push({
      stage: 'Offboarded',
      timestamp: new Date(),
      note: `Employee offboarded from company by ${req.user.fullName || 'Recruiter'}.${reason ? ` Reason: ${reason}` : ''}`,
      changedBy: req.user._id,
    });
    await application.save();

    // 2. Revoke employee role and mark employeeProfile inactive
    candidateUser.roles = candidateUser.roles.filter((r) => r !== 'employee');
    if (candidateUser.activeRole === 'employee') {
      candidateUser.activeRole = 'candidate';
    }

    const existingEmp = candidateUser.employeeProfile?.toObject ? candidateUser.employeeProfile.toObject() : (candidateUser.employeeProfile || {});
    candidateUser.employeeProfile = {
      ...existingEmp,
      status: 'Inactive',
      offboardedAt: new Date(),
      offboardReason: reason || 'Offboarded by company administrator',
    };

    await candidateUser.save({ validateBeforeSave: false });

    // 3. Emit real-time notification & system message
    const companyName = application.job?.company || req.organization?.name || 'Company';
    try {
      const io = req.app.get('io');
      const sysMsg = await Message.create({
        application: application._id,
        sender: req.user._id,
        recipient: candidateUser._id,
        content: `📋 **Offboarding Notice**: Candidate **${candidateUser.fullName}** has been offboarded from **${companyName}**. Employee Portal privileges and organizational workspace access have been revoked.`,
        isSystemMessage: true,
      });

      if (io) {
        io.to(String(application._id)).emit('receive_message', sysMsg);
        io.to(String(candidateUser._id)).emit('notification', {
          title: 'Company Affiliation Concluded',
          message: `Your employment at ${companyName} has ended. Employee Portal access has been revoked.`,
        });
        io.to(String(candidateUser._id)).emit('role_revoked', {
          revokedRole: 'employee',
          activeRole: candidateUser.activeRole,
        });
      }

      await Notification.create({
        user: candidateUser._id,
        type: 'application_update',
        title: 'Company Offboarding Concluded',
        message: `Your employment at ${companyName} has been concluded. Your account remains active as a candidate.`,
        link: '/candidate/applications',
      });
    } catch (e) {
      console.warn('Notification warning in offboardEmployee:', e.message);
    }

    return res.status(200).json({
      success: true,
      message: `Employee ${candidateUser.fullName} has been successfully offboarded from ${companyName}. Employee Portal access revoked.`,
      application,
      user: candidateUser.toPublicJSON(),
    });
  } catch (err) {
    console.error('Error in offboardEmployee:', err);
    return res.status(500).json({ success: false, message: 'Failed to offboard employee.' });
  }
};

module.exports = {
  getCandidates,
  getCandidateDetail,
  updateApplicationStage,
  addRecruiterNote,
  deleteRecruiterNote,
  compareCandidates,
  bulkUpdateStage,
  previewCandidateResume,
  downloadCandidateResume,
  getRejectionResources,
  rejectCandidateWithFeedback,
  convertToEmployee,
  offboardEmployee,
};
