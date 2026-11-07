const express = require('express');
const router = express.Router();
const {
  applyForJob,
  getMyApplications,
  getApplicationById,
  withdrawApplication,
  respondToInterview,
  respondToOffer,
  downloadSubmittedResume,
  previewSubmittedResume,
} = require('../controllers/applicationController');
const { protect } = require('../middleware/auth');

router.post('/', protect, applyForJob);
router.get('/my', protect, getMyApplications);
router.get('/:id', protect, getApplicationById);
router.get('/:id/resume/download', protect, downloadSubmittedResume);
router.get('/:id/resume/preview', protect, previewSubmittedResume);
router.put('/:id/withdraw', protect, withdrawApplication);
router.put('/:id/interview', protect, respondToInterview);
router.put('/:id/offer', protect, respondToOffer);

module.exports = router;
