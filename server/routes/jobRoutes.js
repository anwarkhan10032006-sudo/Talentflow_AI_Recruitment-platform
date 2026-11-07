const express = require('express');
const router = express.Router();
const { getJobs, getJobById, getJobEligibility } = require('../controllers/jobController');
const { protect, optionalAuth } = require('../middleware/auth');

router.get('/', optionalAuth, getJobs);
router.get('/:id', optionalAuth, getJobById);
router.get('/:id/eligibility', protect, getJobEligibility);

module.exports = router;
