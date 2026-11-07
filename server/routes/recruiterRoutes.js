const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { protect, requireRecruiter } = require('../middleware/auth');

// Multer storage for recruiter profile photos
const profileStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../uploads/profiles');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext) ? ext : '.jpg';
    cb(null, `recruiter-${req.user._id}-${Date.now()}${safeExt}`);
  },
});

const profileUpload = multer({
  storage: profileStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (allowed.includes(file.mimetype.toLowerCase())) {
      cb(null, true);
    } else {
      cb(new Error('Invalid image format. Supported formats: JPG, PNG, WEBP.'));
    }
  },
});

const {
  getRecruiterOverview,
  getRecruiterProfile,
  updateRecruiterProfile,
  uploadRecruiterPhoto,
  deleteRecruiterPhoto,
} = require('../controllers/recruiterController');

const {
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
} = require('../controllers/recruiterCandidateController');

const {
  getRecruiterJobs,
  getRecruiterJobById,
  createJob,
  updateJob,
  updateJobStatus,
} = require('../controllers/recruiterJobController');

const {
  getRecruiterInterviews,
  scheduleInterview,
  reviewRescheduleRequest,
  submitInterviewFeedback,
  extendOffer,
} = require('../controllers/recruiterInterviewController');

const {
  getRecruiterReports,
  exportReportsCsv,
} = require('../controllers/recruiterReportController');

const {
  getOrganization,
  updateOrganization,
  getEmployees,
  inviteEmployee,
  revokeInvitation,
  convertCandidateToEmployee,
  getTeams,
  createTeam,
  updateTeam,
} = require('../controllers/organizationController');

// All recruiter endpoints require authentication and recruiter role with organization context
router.use(protect, requireRecruiter);

// ─── 1. Overview & Profile ───────────────────────────────────────────────────
router.get('/overview', getRecruiterOverview);
router.get('/profile', getRecruiterProfile);
router.put('/profile', updateRecruiterProfile);
router.post('/profile/photo', profileUpload.single('photo'), uploadRecruiterPhoto);
router.delete('/profile/photo', deleteRecruiterPhoto);

// ─── 2. Candidates & Pipeline ─────────────────────────────────────────────────
router.get('/candidates', getCandidates);
router.get('/candidates/:applicationId', getCandidateDetail);
router.put('/applications/:applicationId/stage', updateApplicationStage);
router.post('/applications/:applicationId/notes', addRecruiterNote);
router.delete('/applications/:applicationId/notes/:noteId', deleteRecruiterNote);
router.post('/candidates/compare', compareCandidates);
router.post('/candidates/bulk-stage', bulkUpdateStage);
router.get('/candidates/:applicationId/resume/preview', previewCandidateResume);
router.get('/candidates/:applicationId/resume/download', downloadCandidateResume);
router.get('/candidates/:applicationId/rejection-resources', getRejectionResources);
router.post('/candidates/:applicationId/reject', rejectCandidateWithFeedback);

// ─── 3. Open Positions & Jobs ────────────────────────────────────────────────
router.get('/jobs', getRecruiterJobs);
router.get('/jobs/:id', getRecruiterJobById);
router.post('/jobs', createJob);
router.put('/jobs/:id', updateJob);
router.patch('/jobs/:id/status', updateJobStatus);

// ─── 4. Interviews & Offers ──────────────────────────────────────────────────
router.get('/interviews', getRecruiterInterviews);
router.post('/interviews', scheduleInterview);
router.put('/interviews/:interviewId/reschedule-review', reviewRescheduleRequest);
router.post('/interviews/:interviewId/feedback', submitInterviewFeedback);
router.post('/applications/:applicationId/offer', extendOffer);
router.post('/applications/:applicationId/convert-to-employee', convertToEmployee);
router.post('/applications/:applicationId/offboard-employee', offboardEmployee);

// ─── 5. Reports & Analytics ──────────────────────────────────────────────────
router.get('/reports', getRecruiterReports);
router.get('/reports/export/csv', exportReportsCsv);

// ─── 6. Organization & Employees ─────────────────────────────────────────────
router.get('/organization', getOrganization);
router.put('/organization', updateOrganization);
router.get('/organization/employees', getEmployees);
router.post('/organization/invitations', inviteEmployee);
router.delete('/organization/invitations/:id', revokeInvitation);
router.post('/organization/convert-candidate', convertCandidateToEmployee);
router.get('/organization/teams', getTeams);
router.post('/organization/teams', createTeam);
router.put('/organization/teams/:id', updateTeam);

module.exports = router;
