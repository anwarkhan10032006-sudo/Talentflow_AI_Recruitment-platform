const express = require('express');
const router = express.Router();
const { protect, requireEmployee } = require('../middleware/auth');
const {
  getLearningResources,
  getMyLearningProgress,
  enrollInCourse,
  updateLearningProgress,
  takeSkillAssessment,
  askLearningTutor,
} = require('../controllers/employeeLearningController');

router.use(protect);
router.use(requireEmployee);

router.get('/resources', getLearningResources);
router.get('/my-progress', getMyLearningProgress);
router.post('/enroll', enrollInCourse);
router.put('/progress/:id', updateLearningProgress);
router.post('/progress/:id/assessment', takeSkillAssessment);
router.post('/ai-tutor', askLearningTutor);

module.exports = router;
