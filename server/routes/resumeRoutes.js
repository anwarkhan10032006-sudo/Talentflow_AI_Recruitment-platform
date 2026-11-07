const express = require('express');
const router = express.Router();
const {
  upload,
  uploadResume,
  getActiveResume,
  getResumeVersions,
  getResumeById,
  activateResumeVersion,
  downloadResumeVersion,
  previewResumeVersion,
  deleteResume,
  getATSJobMatch,
  getSkillGapAnalysis,
  getRecommendedJobs,
} = require('../controllers/resumeController');
const { protect } = require('../middleware/auth');

router.post('/upload', protect, upload.single('resume'), uploadResume);
router.get('/active', protect, getActiveResume);
router.get('/versions', protect, getResumeVersions);
router.get('/skill-gaps', protect, getSkillGapAnalysis);
router.get('/recommendations', protect, getRecommendedJobs);
router.get('/ats-match/:jobId', protect, getATSJobMatch);

router.get('/:id/download', protect, downloadResumeVersion);
router.get('/:id/preview', protect, previewResumeVersion);
router.get('/:id', protect, getResumeById);
router.put('/:id/activate', protect, activateResumeVersion);
router.delete('/:id', protect, deleteResume);

module.exports = router;
