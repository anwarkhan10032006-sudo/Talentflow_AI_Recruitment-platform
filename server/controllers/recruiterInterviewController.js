const mongoose = require('mongoose');
const Interview = require('../models/Interview');
const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');
const Notification = require('../models/Notification');
const Message = require('../models/Message');

/**
 * Helper to get authorized job IDs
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
 * GET /api/recruiter/interviews
 * List interviews with filter, calendar dates, and summary metrics.
 */
const getRecruiterInterviews = async (req, res) => {
  try {
    const jobIds = await getAuthorizedJobIds(req);
    const { status, filter, dateFrom, dateTo } = req.query;

    const query = { job: { $in: jobIds } };

    const todayStart = new Date(new Date().setHours(0, 0, 0, 0));
    const todayEnd = new Date(new Date().setHours(23, 59, 59, 999));

    if (filter === 'today') {
      query.date = { $gte: todayStart, $lte: todayEnd };
    } else if (filter === 'upcoming') {
      query.date = { $gte: todayStart };
      query.status = 'Scheduled';
    } else if (filter === 'pending') {
      query.confirmationStatus = 'Pending';
      query.status = 'Scheduled';
    } else if (filter === 'reschedule') {
      query.confirmationStatus = 'Reschedule Requested';
      query.status = 'Scheduled';
    } else if (filter === 'feedback_pending') {
      query.status = 'Completed';
      query['evaluation.recommendation'] = 'Pending';
    }

    if (dateFrom && dateTo) {
      query.date = { $gte: new Date(dateFrom), $lte: new Date(dateTo) };
    }

    if (status && status !== 'All') {
      query.status = status;
    }

    const interviews = await Interview.find(query)
      .sort({ date: 1, startTime: 1 })
      .populate('candidate', 'fullName email avatar candidateProfile.profilePhoto candidateProfile.headline')
      .populate('job', 'title company department')
      .lean();

    // Summary Statistics
    const allJobFilter = { job: { $in: jobIds } };
    const upcomingCount = await Interview.countDocuments({
      ...allJobFilter,
      date: { $gte: todayStart },
      status: 'Scheduled',
    });
    const todayCount = await Interview.countDocuments({
      ...allJobFilter,
      date: { $gte: todayStart, $lte: todayEnd },
      status: 'Scheduled',
    });
    const pendingConfirmationCount = await Interview.countDocuments({
      ...allJobFilter,
      confirmationStatus: 'Pending',
      status: 'Scheduled',
    });
    const rescheduleRequestedCount = await Interview.countDocuments({
      ...allJobFilter,
      confirmationStatus: 'Reschedule Requested',
      status: 'Scheduled',
    });
    const completedCount = await Interview.countDocuments({
      ...allJobFilter,
      status: 'Completed',
    });
    const feedbackPendingCount = await Interview.countDocuments({
      ...allJobFilter,
      status: 'Completed',
      'evaluation.recommendation': 'Pending',
    });

    return res.status(200).json({
      success: true,
      stats: {
        upcoming: upcomingCount,
        today: todayCount,
        pendingConfirmation: pendingConfirmationCount,
        rescheduleRequested: rescheduleRequestedCount,
        completed: completedCount,
        feedbackPending: feedbackPendingCount,
      },
      interviews,
    });
  } catch (err) {
    console.error('Error in getRecruiterInterviews:', err);
    return res.status(500).json({ success: false, message: 'Failed to retrieve scheduled interviews.' });
  }
};

/**
 * POST /api/recruiter/interviews
 * Schedule an interview round with backend conflict detection
 */
const scheduleInterview = async (req, res) => {
  try {
    const jobIds = await getAuthorizedJobIds(req);
    const {
      applicationId,
      round = 'Round 1: Technical Interview',
      interviewType = 'Technical',
      date,
      startTime = '10:00 AM',
      endTime = '11:00 AM',
      timezone = 'Asia/Kolkata',
      interviewer = {},
      meetingLink = 'https://meet.talentflow.ai/tf-room',
      instructions = '',
    } = req.body;

    if (!applicationId) {
      return res.status(400).json({ success: false, message: 'Application ID is required.' });
    }
    if (!date) {
      return res.status(400).json({ success: false, message: 'Interview date is required.' });
    }

    const application = await Application.findOne({
      _id: applicationId,
      job: { $in: jobIds },
    }).populate('job', 'title company').populate('candidate', 'fullName email');

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found or unauthorized.' });
    }

    const interviewDate = new Date(date);
    const interviewerEmail = interviewer.email || req.user.email;
    const interviewerName = interviewer.name || req.user.fullName || 'Interviewer';

    // Conflict detection: check if the same interviewer already has an overlapping interview at this date & time
    const dayStart = new Date(new Date(interviewDate).setHours(0, 0, 0, 0));
    const dayEnd = new Date(new Date(interviewDate).setHours(23, 59, 59, 999));

    const existingConflict = await Interview.findOne({
      'interviewer.email': interviewerEmail,
      date: { $gte: dayStart, $lte: dayEnd },
      startTime: startTime,
      status: { $ne: 'Cancelled' },
    }).populate('candidate', 'fullName');

    if (existingConflict) {
      return res.status(409).json({
        success: false,
        message: `Scheduling conflict: ${interviewerName} already has an interview booked on ${interviewDate.toLocaleDateString()} at ${startTime} with ${existingConflict.candidate?.fullName || 'another candidate'}. Please choose a different time slot.`,
      });
    }

    // Create the Interview document
    const newInterview = await Interview.create({
      application: application._id,
      job: application.job._id,
      candidate: application.candidate._id,
      recruiter: req.user._id,
      organization: req.organizationId || null,
      round,
      interviewType,
      date: interviewDate,
      startTime,
      endTime,
      timezone,
      interviewer: {
        name: interviewerName,
        email: interviewerEmail,
        user: interviewer.userId || req.user._id,
      },
      meetingLink: meetingLink || 'https://meet.talentflow.ai/tf-room',
      instructions: instructions || 'Please join 5 minutes early with your video on.',
      confirmationStatus: 'Pending',
      status: 'Scheduled',
    });

    // Sync latest interview state with Application.interview for full Candidate Portal backward compatibility
    application.interview = {
      round,
      date: interviewDate,
      time: startTime,
      type: interviewType === 'Technical' ? 'Technical Assessment' : 'Video Call',
      interviewer: interviewerName,
      meetingLink,
      instructions,
      confirmationStatus: 'Pending',
    };

    // Check if this is explicitly a Screening call or meeting under the Screening stage
    const isScreeningCall = Boolean(
      req.body.isScreeningCall ||
      req.body.isScreeningMeeting ||
      interviewType === 'Screening' ||
      round.toLowerCase().includes('screening')
    );

    if (isScreeningCall) {
      application.screeningMeeting = {
        round,
        date: interviewDate,
        time: startTime,
        type: 'Screening',
        interviewer: interviewerName,
        meetingLink,
        instructions,
        status: 'Scheduled',
      };

      // Keep application in Screening stage (or advance from Applied/Shortlisted to Screening)
      if (['Applied', 'Shortlisted'].includes(application.status)) {
        application.status = 'Screening';
      }
      application.stageHistory.push({
        stage: application.status,
        timestamp: new Date(),
        note: `Screening call scheduled: ${round} on ${interviewDate.toLocaleDateString()} at ${startTime}.`,
      });
    } else {
      // If application status was Applied/Shortlisted/Screening, move to Interview
      if (['Applied', 'Shortlisted', 'Screening'].includes(application.status)) {
        application.status = 'Interview';
        application.stageHistory.push({
          stage: 'Interview',
          timestamp: new Date(),
          note: `Interview scheduled for ${round} on ${interviewDate.toLocaleDateString()} at ${startTime}.`,
        });
      }
    }

    await application.save();

    // Create Notification for the Candidate
    try {
      await Notification.create({
        user: application.candidate._id,
        type: 'interview_scheduled',
        title: `Interview Scheduled: ${round}`,
        message: `You have an interview scheduled for ${application.job.title} on ${interviewDate.toLocaleDateString()} at ${startTime}.`,
        link: '/candidate/applications',
      });
    } catch (_) {}

    // Socket.IO emission to candidate
    const io = req.app.get('io');
    if (io) {
      io.to(application.candidate._id.toString()).emit('interview_scheduled', {
        interviewId: newInterview._id,
        applicationId: application._id,
        jobTitle: application.job.title,
        date: interviewDate,
        startTime,
        round,
      });
    }

    return res.status(201).json({
      success: true,
      message: `Interview "${round}" scheduled successfully!`,
      interview: newInterview,
    });
  } catch (err) {
    console.error('Error scheduling interview:', err);
    return res.status(500).json({ success: false, message: 'Failed to schedule interview.' });
  }
};

/**
 * PUT /api/recruiter/interviews/:interviewId/reschedule-review
 * Review candidate rescheduling request: Approve, Decline, Propose New Time, or Cancel
 */
const reviewRescheduleRequest = async (req, res) => {
  try {
    const jobIds = await getAuthorizedJobIds(req);
    const { interviewId } = req.params;
    const { action, recruiterResponse = '', newDate, newStartTime, newEndTime } = req.body;

    const interview = await Interview.findOne({
      _id: interviewId,
      job: { $in: jobIds },
    }).populate('job', 'title company').populate('candidate', 'fullName email');

    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview not found or unauthorized.' });
    }

    const application = await Application.findById(interview.application);

    if (action === 'approve' || action === 'propose_alternative') {
      if (newDate) interview.date = new Date(newDate);
      if (newStartTime) interview.startTime = newStartTime;
      if (newEndTime) interview.endTime = newEndTime;
      interview.confirmationStatus = action === 'approve' ? 'Confirmed' : 'Rescheduled';
      interview.rescheduledAt = new Date();

      if (application && application.interview) {
        if (newDate) application.interview.date = new Date(newDate);
        if (newStartTime) application.interview.time = newStartTime;
        application.interview.confirmationStatus = action === 'approve' ? 'Confirmed' : 'Rescheduled';
        await application.save();
      }
    } else if (action === 'decline') {
      interview.confirmationStatus = 'Confirmed'; // Revert to confirmed original time
      if (application && application.interview) {
        application.interview.confirmationStatus = 'Confirmed';
        await application.save();
      }
    } else if (action === 'cancel') {
      interview.status = 'Cancelled';
      interview.confirmationStatus = 'Cancelled';
      if (application && application.interview) {
        application.interview.confirmationStatus = 'Cancelled';
        await application.save();
      }
    }

    interview.rescheduleHistory.push({
      requestedAt: new Date(),
      requestedBy: 'recruiter',
      reason: recruiterResponse || `Action: ${action}`,
      status: action === 'approve' ? 'Approved' : 'Declined',
      recruiterResponse,
      respondedAt: new Date(),
    });

    await interview.save();

    // Create Candidate Notification
    try {
      await Notification.create({
        user: interview.candidate._id,
        type: 'interview_update',
        title: `Interview Reschedule Update: ${action.toUpperCase()}`,
        message: recruiterResponse || `Your interview reschedule request was ${action}d.`,
        link: '/candidate/applications',
      });
    } catch (_) {}

    return res.status(200).json({
      success: true,
      message: `Interview status updated: ${action}`,
      interview,
    });
  } catch (err) {
    console.error('Error in reviewRescheduleRequest:', err);
    return res.status(500).json({ success: false, message: 'Failed to process reschedule review.' });
  }
};

/**
 * POST /api/recruiter/interviews/:interviewId/feedback
 * Submit interview evaluation and recommendation
 */
const submitInterviewFeedback = async (req, res) => {
  try {
    const jobIds = await getAuthorizedJobIds(req);
    const { interviewId } = req.params;
    const body = req.body || {};
    
    const technicalKnowledge = body.technicalKnowledge ?? body.scores?.technicalKnowledge ?? 3;
    const problemSolving = body.problemSolving ?? body.scores?.problemSolving ?? 3;
    const communication = body.communication ?? body.scores?.communication ?? 3;
    const practicalSkills = body.practicalSkills ?? body.scores?.practicalSkills ?? body.scores?.culturalFit ?? 3;
    const overallScore = body.overallScore ?? 75;
    
    const strengths = Array.isArray(body.strengths)
      ? body.strengths.join(', ')
      : (body.strengths || '').toString().trim();

    const areasForImprovement = Array.isArray(body.areasForImprovement || body.areasOfImprovement)
      ? (body.areasForImprovement || body.areasOfImprovement).join(', ')
      : (body.areasForImprovement || body.areasOfImprovement || '').toString().trim();

    const comments = (body.comments || body.summaryNote || '').toString().trim();
    const recommendation = body.recommendation || 'Proceed';

    const interview = await Interview.findOne({
      _id: interviewId,
      job: { $in: jobIds },
    });

    if (!interview) {
      return res.status(404).json({ success: false, message: 'Interview not found or unauthorized.' });
    }

    interview.evaluation = {
      technicalKnowledge: Number(technicalKnowledge),
      problemSolving: Number(problemSolving),
      communication: Number(communication),
      practicalSkills: Number(practicalSkills),
      overallScore: Number(overallScore),
      strengths,
      areasForImprovement,
      comments,
      recommendation,
      evaluatedBy: req.user._id,
      evaluatedAt: new Date(),
    };

    interview.status = 'Completed';
    interview.confirmationStatus = 'Completed';
    await interview.save();

    return res.status(200).json({
      success: true,
      message: 'Interview evaluation recorded successfully.',
      interview,
      evaluation: interview.evaluation,
    });
  } catch (err) {
    console.error('Error submitting feedback:', err);
    return res.status(500).json({ success: false, message: 'Failed to record interview feedback.' });
  }
};

/**
 * POST /api/recruiter/applications/:applicationId/offer
 * Extend formal job offer to candidate
 */
const extendOffer = async (req, res) => {
  try {
    const jobIds = await getAuthorizedJobIds(req);
    const { applicationId } = req.params;
    const {
      position,
      company,
      salary,
      joiningDate,
      offerDetails = '',
    } = req.body;

    const application = await Application.findOne({
      _id: applicationId,
      job: { $in: jobIds },
    }).populate('job', 'title company').populate('candidate', 'fullName email');

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found or unauthorized.' });
    }

    const isRevision = Boolean(
      application.offer &&
      (application.offer.status === 'Negotiation Requested' || application.offer.salary)
    );

    const prevHistory = Array.isArray(application.offer?.negotiationHistory)
      ? [...application.offer.negotiationHistory]
      : [];

    const effectiveSalary = salary || application.offer?.salary || 'Commensurate with experience';
    const effectiveJoiningDate = joiningDate
      ? new Date(joiningDate)
      : application.offer?.joiningDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    prevHistory.push({
      senderRole: 'recruiter',
      terms: {
        position: position || application.job.title,
        salary: effectiveSalary,
        joiningDate: effectiveJoiningDate,
      },
      message: isRevision
        ? `Recruiter updated offer terms: Salary ${effectiveSalary}, Joining Date ${new Date(effectiveJoiningDate).toLocaleDateString()}.`
        : `Initial formal offer extended: ${effectiveSalary}.`,
      timestamp: new Date(),
    });

    application.offer = {
      position: position || application.job.title,
      company: company || application.job.company,
      salary: effectiveSalary,
      offerDate: new Date(),
      joiningDate: effectiveJoiningDate,
      offerDetails: offerDetails || 'Congratulations! We are delighted to extend you an offer of employment.',
      status: 'Pending',
      negotiationHistory: prevHistory,
    };

    application.status = 'Offer';
    application.stageHistory.push({
      stage: 'Offer',
      timestamp: new Date(),
      note: isRevision
        ? `Revised employment offer extended by ${req.user.fullName || 'Recruiter'} (${effectiveSalary}).`
        : `Formal employment offer extended by ${req.user.fullName || 'Recruiter'} (${effectiveSalary}).`,
      changedBy: req.user._id,
    });

    await application.save();

    // Record offer event in shared application conversation for seamless transparency
    try {
      await Message.create({
        application: application._id,
        sender: req.user._id,
        recipient: application.candidate._id,
        senderRole: 'recruiter',
        type: 'system',
        content: isRevision
          ? `📋 **Revised Offer Extended**: ${application.job.company} updated your formal offer for **${application.offer.position}** with compensation of **${application.offer.salary}** and anticipated start date of ${new Date(application.offer.joiningDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}.`
          : `🎉 **Formal Offer Extended**: ${application.job.company} extended an official job offer for **${application.offer.position}** with compensation of **${application.offer.salary}**! Review details and respond under your Applications dashboard.`,
      });
    } catch (msgErr) {
      console.warn('Error saving offer message to conversation:', msgErr.message);
    }

    // Create Candidate Notification
    try {
      await Notification.create({
        user: application.candidate._id,
        type: 'offer_received',
        title: isRevision ? `📋 Revised Offer Received!` : `🎉 Formal Employment Offer Received!`,
        message: isRevision
          ? `${application.job.company} has updated terms for ${application.job.title} (${application.offer.salary}).`
          : `Congratulations! ${application.job.company} has extended a formal job offer for ${application.job.title}.`,
        link: '/candidate/applications',
      });
    } catch (_) {}

    // Socket.IO emission
    const io = req.app.get('io');
    if (io) {
      io.to(application.candidate._id.toString()).emit('offer_extended', {
        applicationId: application._id,
        company: application.job.company,
        position: application.job.title,
        offerDate: new Date(),
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Formal job offer extended to candidate!',
      status: application.status,
      application,
      offer: application.offer,
    });
  } catch (err) {
    console.error('Error extending offer:', err);
    return res.status(500).json({ success: false, message: 'Failed to extend job offer.' });
  }
};

module.exports = {
  getRecruiterInterviews,
  scheduleInterview,
  reviewRescheduleRequest,
  submitInterviewFeedback,
  extendOffer,
};
