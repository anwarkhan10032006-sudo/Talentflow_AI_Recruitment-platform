const path = require('path');
const fs = require('fs');
const Application = require('../models/Application');
const Job = require('../models/Job');
const Resume = require('../models/Resume');
const Notification = require('../models/Notification');
const Message = require('../models/Message');
const { calculateATSScore, checkEligibility } = require('../services/matching/matchingEngine');

/**
 * POST /api/applications
 * Apply directly for a job.
 * Enforces:
 * - Deadline check (automatically stops applications after deadline)
 * - Duplicate prevention (prevents duplicate applications)
 * - Transparent weighted ATS scoring snapshot
 * - Eligibility evaluation
 * - Increments applicantsCount
 */
const applyForJob = async (req, res) => {
  try {
    const { jobId, candidateNote } = req.body;
    const candidateId = req.user._id;

    if (!jobId) {
      return res.status(400).json({ success: false, message: 'Job ID is required.' });
    }

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }

    // Deadline validation
    if (!job.isAcceptingApplications()) {
      return res.status(400).json({
        success: false,
        message: 'This job requisition has closed or the deadline has passed. Applications are no longer accepted.',
      });
    }

    // Check duplicate
    const existing = await Application.findOne({ job: jobId, candidate: candidateId });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'You have already submitted an application for this position.',
        applicationId: existing._id,
      });
    }

    // Get active resume if available
    const activeResume = await Resume.findOne({ user: candidateId, isActiveVersion: true, isDeleted: { $ne: true } });
    if (!activeResume) {
      return res.status(400).json({
        success: false,
        message: 'An active resume is required to apply for positions. Please upload a resume first.',
      });
    }

    // Calculate ATS match & eligibility snapshot
    const ats = calculateATSScore(req.user, job, activeResume);

    // Backend eligibility enforcement — reject Not Eligible candidates
    if (ats.eligibility.status === 'Not Eligible') {
      return res.status(403).json({
        success: false,
        message: 'You do not meet the mandatory eligibility requirements for this position.',
        eligibility: ats.eligibility,
      });
    }

    const application = new Application({
      job: job._id,
      candidate: candidateId,
      recruiter: job.recruiter,
      status: 'Applied',
      stageHistory: [
        {
          stage: 'Applied',
          timestamp: new Date(),
          note: 'Application submitted directly by candidate.',
        },
      ],
      matchScore: ats.overallScore,
      criteriaScores: ats.criteriaScores,
      eligibility: {
        status: ats.eligibility.status,
        details: ats.eligibility.details,
        missingCriteria: ats.eligibility.missingFields,
      },
      // Immutable screening snapshot captured at application submission
      screeningSnapshot: {
        skillMatchPercentage: ats.skillMatch?.percentage ?? 0,
        matchedRequiredSkills: ats.skillMatch?.matchedSkills ?? [],
        skillsNotEvidenced: ats.skillMatch?.missingSkills ?? [],
        cgpaValue: ats.academicScreening?.cgpaValue ?? null,
        cgpaScale: ats.academicScreening?.cgpaScale || (job.cgpaScale || '10.0'),
        cgpaStatus: ats.academicScreening?.cgpaStatus || 'not_provided',
        rawAcademicGrade: ats.academicScreening?.rawAcademicGrade || '',
        minimumRequiredCgpa: Number(job.minCGPA) || 0,
        cgpaRequirementMode: job.cgpaRequirementMode || 'preferred',
        academicEligibilityStatus: ats.academicScreening?.academicEligibilityStatus || 'Not Provided',
        overallEligibilityStatus: ats.eligibility.status,
        screeningRecommendation: ats.screeningRecommendation || '',
        evaluatedResumeId: activeResume._id,
        evaluatedJobId: job._id,
        evaluatedAt: new Date(),
      },
      resumeSubmitted: {
        resumeId: activeResume?._id || null,
        url: activeResume?.fileUrl || req.user.candidateProfile?.resumeUrl || '',
        fileName: activeResume?.originalFileName || 'Resume.pdf',
        version: activeResume?.version || 1,
        extractedSkills: activeResume?.extractedData?.skills || req.user.candidateProfile?.skills || [],
        extractedData: activeResume?.extractedData || null,
        analysis: activeResume?.analysis || null,
      },
      candidateNote: candidateNote || '',
      appliedDate: new Date(),
    });

    await application.save();

    // Increment applicantsCount on Job
    job.applicantsCount = (job.applicantsCount || 0) + 1;
    await job.save();

    return res.status(201).json({
      success: true,
      message: 'Application submitted successfully!',
      application,
    });
  } catch (error) {
    console.error('applyForJob error:', error);
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Duplicate application detected. You have already applied for this job.',
      });
    }
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/applications/my
 * Get all applications submitted by current candidate
 * Synchronizes live transparent ATS Fit Score with current active resume
 */
const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ candidate: req.user._id })
      .populate('job')
      .populate('recruiter', 'fullName email')
      .sort({ appliedDate: -1 });

    const activeResume = await Resume.findOne({
      user: req.user._id,
      isActiveVersion: true,
      isDeleted: { $ne: true },
    });

    const enrichedApplications = applications.map((app) => {
      const appObj = app.toObject();
      if (app.job) {
        // Use stored snapshot score and criteria to preserve application integrity
        if (app.matchScore !== undefined && app.matchScore !== null && app.criteriaScores?.technicalSkills !== undefined) {
          appObj.matchScore = app.matchScore;
          appObj.hasActiveResume = true;
          appObj.criteriaScores = app.criteriaScores;
          appObj.eligibility = app.eligibility;
        } else {
          const ats = calculateATSScore(req.user, app.job, activeResume);
          appObj.matchScore = ats.overallScore;
          appObj.hasActiveResume = ats.hasActiveResume;
          appObj.criteriaScores = ats.criteriaScores;
          appObj.eligibility = ats.eligibility;
          appObj.matchedSkills = ats.matchedSkills;
          appObj.missingSkills = ats.missingSkills;
        }
      }
      return appObj;
    });

    return res.status(200).json({
      success: true,
      count: enrichedApplications.length,
      applications: enrichedApplications,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/applications/:id
 * Get full application details
 * Computes live Fit Score against candidate active resume
 */
const getApplicationById = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('job')
      .populate('candidate', 'fullName email candidateProfile')
      .populate('recruiter', 'fullName email recruiterProfile');

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    // Verify authorized user
    const isCandidate = application.candidate._id.toString() === req.user._id.toString();
    const isRecruiter = application.recruiter._id.toString() === req.user._id.toString();

    if (!isCandidate && !isRecruiter) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    const appObj = application.toObject();

    // If candidate is viewing their application, compute live Fit Score against their active resume
    if (isCandidate && application.job) {
      const activeResume = await Resume.findOne({
        user: req.user._id,
        isActiveVersion: true,
        isDeleted: { $ne: true },
      });
      const ats = calculateATSScore(req.user, application.job, activeResume);
      appObj.matchScore = ats.overallScore;
      appObj.hasActiveResume = ats.hasActiveResume;
      appObj.criteriaScores = ats.criteriaScores;
      appObj.eligibility = ats.eligibility;
      appObj.matchedSkills = ats.matchedSkills;
      appObj.missingSkills = ats.missingSkills;
    }

    return res.status(200).json({
      success: true,
      application: appObj,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * PUT /api/applications/:id/withdraw
 * Candidate withdraws application
 */
const withdrawApplication = async (req, res) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      candidate: req.user._id,
    });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    if (['Accepted', 'Declined', 'Withdrawn'].includes(application.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot withdraw application in '${application.status}' state.`,
      });
    }

    application.updateStage('Withdrawn', req.body.reason || 'Withdrawn by candidate.');
    await application.save();

    return res.status(200).json({
      success: true,
      message: 'Application withdrawn successfully.',
      application,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * PUT /api/applications/:id/interview
 * Candidate confirms or requests rescheduling of scheduled interview
 */
const respondToInterview = async (req, res) => {
  try {
    const { action, rescheduleReason } = req.body; // action: 'confirm' | 'reschedule'
    const application = await Application.findOne({
      _id: req.params.id,
      candidate: req.user._id,
    });

    if (!application || !application.interview) {
      return res.status(404).json({ success: false, message: 'Interview details not found.' });
    }

    if (action === 'confirm') {
      application.interview.confirmationStatus = 'Confirmed';
      application.stageHistory.push({
        stage: application.status,
        timestamp: new Date(),
        note: 'Candidate confirmed interview attendance.',
      });
    } else if (action === 'reschedule') {
      application.interview.confirmationStatus = 'Reschedule Requested';
      application.interview.rescheduleReason = rescheduleReason || 'Candidate requested alternate schedule.';
      application.interview.rescheduledAt = new Date();
      application.stageHistory.push({
        stage: application.status,
        timestamp: new Date(),
        note: `Candidate requested reschedule: ${rescheduleReason || 'No reason specified'}`,
      });
    } else {
      return res.status(400).json({ success: false, message: "Invalid action. Must be 'confirm' or 'reschedule'." });
    }

    await application.save();

    return res.status(200).json({
      success: true,
      message: action === 'confirm' ? 'Interview attendance confirmed!' : 'Reschedule request sent to recruiter.',
      interview: application.interview,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * PUT /api/applications/:id/offer
 * Candidate accepts, declines, or requests adjustments (negotiates) employment offer
 */
const respondToOffer = async (req, res) => {
  try {
    const { action, declineReason, counterSalary, counterJoiningDate, counterNotes } = req.body;
    const application = await Application.findOne({
      _id: req.params.id,
      candidate: req.user._id,
    });

    if (!application || !application.offer) {
      return res.status(404).json({ success: false, message: 'Offer details not found for this application.' });
    }

    if (!['Pending', 'Negotiation Requested'].includes(application.offer.status)) {
      return res.status(400).json({
        success: false,
        message: `Offer cannot be updated in current state: ${application.offer.status}`,
      });
    }

    if (action === 'accept') {
      await application.populate('job');
      const acceptedCompany = application.job?.company || application.offer?.company || 'Organization';
      const acceptedPosition = application.offer?.position || application.job?.title || 'Employee';

      application.offer.status = 'Accepted';
      application.offer.responseDate = new Date();
      application.status = 'Accepted';
      application.updateStage('Accepted', `Candidate accepted the formal employment offer for ${acceptedPosition} at ${acceptedCompany}.`);

      // ── Enforce Single Exclusive Employment: Automatically decline any other accepted or pending offers
      const otherApps = await Application.find({
        candidate: req.user._id,
        _id: { $ne: application._id },
      }).populate('job');

      for (const otherApp of otherApps) {
        let changed = false;
        if (otherApp.offer && ['Pending', 'Negotiation Requested', 'Accepted'].includes(otherApp.offer.status)) {
          otherApp.offer.status = 'Declined';
          otherApp.offer.responseDate = new Date();
          otherApp.offer.declineReason = `Candidate accepted formal employment offer at ${acceptedCompany}.`;
          otherApp.status = 'Declined';
          otherApp.updateStage('Declined', `Offer automatically declined: candidate accepted formal employment offer at ${acceptedCompany}.`);
          changed = true;
        } else if (otherApp.status === 'Accepted') {
          otherApp.status = 'Declined';
          otherApp.updateStage('Declined', `Candidate accepted formal employment offer at ${acceptedCompany}.`);
          changed = true;
        }

        if (changed) {
          await otherApp.save();
          try {
            await Message.create({
              application: otherApp._id,
              sender: req.user._id,
              recipient: otherApp.recruiter,
              senderRole: 'candidate',
              type: 'system',
              content: `ℹ️ **Candidate Accepted Other Offer**: The candidate has accepted an employment offer at **${acceptedCompany}** and their application with your organization has been concluded.`,
            });
            await Notification.create({
              user: otherApp.recruiter,
              type: 'offer_declined',
              title: 'Offer Concluded',
              message: `${req.user.fullName || 'Candidate'} accepted an employment offer with ${acceptedCompany}.`,
              link: `/recruiter/candidates/${otherApp._id}`,
            });
          } catch (_) {}
        }
      }

      // ── Bind Candidate's Employee Profile Exclusively to this Organization
      const candidateUser = await User.findById(req.user._id);
      if (candidateUser) {
        if (!candidateUser.roles.includes('employee')) {
          candidateUser.roles.push('employee');
        }
        const existingEmp = candidateUser.employeeProfile?.toObject ? candidateUser.employeeProfile.toObject() : (candidateUser.employeeProfile || {});
        candidateUser.employeeProfile = {
          ...existingEmp,
          organization: application.job?.organization || null,
          companyName: acceptedCompany,
          jobTitle: acceptedPosition,
          department: application.job?.department || 'Engineering',
          employeeId: candidateUser.employeeProfile?.employeeId || `EMP-${Date.now().toString().slice(-4)}${Math.floor(100 + Math.random() * 900)}`,
          status: 'Active',
          joinedAt: application.offer.joiningDate || new Date(),
          activationDate: new Date(),
          onboardingCompleted: true,
        };
        await candidateUser.save({ validateBeforeSave: false });
      }

      try {
        await Message.create({
          application: application._id,
          sender: req.user._id,
          recipient: application.recruiter,
          senderRole: 'candidate',
          type: 'system',
          content: `🎉 **Offer Accepted**: The candidate has accepted the formal employment offer for **${application.offer.position}**!`,
        });
      } catch (_) {}

      try {
        await Notification.create({
          user: application.recruiter,
          type: 'offer_accepted',
          title: 'Offer Accepted! 🎉',
          message: `${req.user.fullName || 'Candidate'} has accepted the employment offer.`,
          link: `/recruiter/candidates/${application._id}`,
        });
      } catch (_) {}

    } else if (action === 'decline') {
      application.offer.status = 'Declined';
      application.offer.responseDate = new Date();
      application.offer.declineReason = declineReason || 'Declined by candidate.';
      application.updateStage('Declined', `Candidate declined offer: ${declineReason || 'Personal preferences'}`);

      try {
        await Message.create({
          application: application._id,
          sender: req.user._id,
          recipient: application.recruiter,
          senderRole: 'candidate',
          type: 'system',
          content: `❌ **Offer Declined**: The candidate declined the offer for ${application.offer.position}.${declineReason ? ` Reason: "${declineReason}"` : ''}`,
        });
      } catch (_) {}

      try {
        await Notification.create({
          user: application.recruiter,
          type: 'offer_declined',
          title: 'Offer Declined',
          message: `${req.user.fullName || 'Candidate'} has declined the employment offer.`,
          link: `/recruiter/candidates/${application._id}`,
        });
      } catch (_) {}

    } else if (action === 'negotiate' || action === 'request_changes') {
      const history = Array.isArray(application.offer.negotiationHistory)
        ? [...application.offer.negotiationHistory]
        : [];

      history.push({
        senderRole: 'candidate',
        terms: {
          requestedSalary: counterSalary || '',
          requestedJoiningDate: counterJoiningDate ? new Date(counterJoiningDate) : null,
        },
        message: counterNotes || 'Candidate requested adjustments to offer terms.',
        timestamp: new Date(),
      });

      application.offer.status = 'Negotiation Requested';
      application.offer.responseDate = new Date();
      application.offer.candidateCounterTerms = {
        requestedSalary: counterSalary || '',
        requestedJoiningDate: counterJoiningDate ? new Date(counterJoiningDate) : null,
        notes: counterNotes || '',
        submittedAt: new Date(),
      };
      application.offer.negotiationHistory = history;

      application.updateStage('Offer', `Candidate requested offer terms revision: ${counterSalary ? `Target: ${counterSalary}` : ''} ${counterNotes ? `(${counterNotes})` : ''}`);

      try {
        await Message.create({
          application: application._id,
          sender: req.user._id,
          recipient: application.recruiter,
          senderRole: 'candidate',
          type: 'system',
          content: `💬 **Offer Negotiation Requested**: The candidate proposed adjustments: ${counterSalary ? `Target Compensation: **${counterSalary}**` : ''} ${counterNotes ? `\n*Candidate Note*: "${counterNotes}"` : ''}. Review and submit revised terms from the Candidate Dossier.`,
        });
      } catch (_) {}

      try {
        await Notification.create({
          user: application.recruiter,
          type: 'offer_negotiation',
          title: 'Offer Adjustments Requested',
          message: `${req.user.fullName || 'Candidate'} requested revisions to the job offer terms (${counterSalary || 'Terms'}).`,
          link: `/recruiter/candidates/${application._id}`,
        });
      } catch (_) {}

    } else {
      return res.status(400).json({ success: false, message: "Action must be 'accept', 'decline', or 'negotiate'." });
    }

    await application.save();

    return res.status(200).json({
      success: true,
      message: action === 'accept'
        ? 'Congratulations! Offer accepted.'
        : action === 'decline'
        ? 'Offer declined.'
        : 'Offer change request submitted to recruiter.',
      application,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/applications/:id/resume/download
 * Secure download of the specific resume version submitted with this application
 */
const downloadSubmittedResume = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    // Verify authorized user: must be the candidate or recruiter
    const isCandidate = application.candidate.toString() === req.user._id.toString();
    const isRecruiter =
      (application.recruiter && application.recruiter.toString() === req.user._id.toString()) ||
      req.user.roles?.includes('recruiter');

    if (!isCandidate && !isRecruiter) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    const fileUrl = application.resumeSubmitted?.url;
    if (!fileUrl) {
      return res.status(404).json({ success: false, message: 'No resume associated with this application.' });
    }

    const uploadsDir = path.join(__dirname, '../uploads');
    const fileName = path.basename(fileUrl);
    const filePath = path.join(uploadsDir, fileName);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: 'Submitted resume file not found on server.' });
    }

    const origName = application.resumeSubmitted?.fileName || 'Submitted_Resume.pdf';
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(origName)}"`);
    res.setHeader('Content-Type', 'application/octet-stream');
    return res.sendFile(filePath);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/applications/:id/resume/preview
 * Secure in-browser preview of the specific resume version submitted with this application
 */
const previewSubmittedResume = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    const isCandidate = application.candidate.toString() === req.user._id.toString();
    const isRecruiter =
      (application.recruiter && application.recruiter.toString() === req.user._id.toString()) ||
      req.user.roles?.includes('recruiter');

    if (!isCandidate && !isRecruiter) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    const fileUrl = application.resumeSubmitted?.url;
    if (!fileUrl) {
      return res.status(404).json({ success: false, message: 'No resume associated with this application.' });
    }

    const uploadsDir = path.join(__dirname, '../uploads');
    const fileName = path.basename(fileUrl);
    const filePath = path.join(uploadsDir, fileName);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: 'Submitted resume file not found on server.' });
    }

    const origName = application.resumeSubmitted?.fileName || 'Submitted_Resume.pdf';
    const isPdf = origName.toLowerCase().endsWith('.pdf') || fileName.toLowerCase().endsWith('.pdf');
    res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(origName)}"`);
    res.setHeader('Content-Type', isPdf ? 'application/pdf' : 'application/octet-stream');
    return res.sendFile(filePath);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  applyForJob,
  getMyApplications,
  getApplicationById,
  withdrawApplication,
  respondToInterview,
  respondToOffer,
  downloadSubmittedResume,
  previewSubmittedResume,
};
