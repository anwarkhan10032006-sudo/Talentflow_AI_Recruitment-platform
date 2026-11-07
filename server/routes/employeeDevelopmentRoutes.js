const express = require('express');
const router = express.Router();
const { protect, requireEmployee } = require('../middleware/auth');
const {
  getGoals,
  createGoal,
  updateGoal,
  deleteGoal,
  getPersonalProjects,
  createPersonalProject,
  updatePersonalProject,
  deletePersonalProject,
  getSkillMatrix,
  getDevelopmentHistory,
  askCareerAssistant,
} = require('../controllers/employeeDevelopmentController');

router.use(protect);
router.use(requireEmployee);

// Goals
router.get('/goals', getGoals);
router.post('/goals', createGoal);
router.put('/goals/:id', updateGoal);
router.delete('/goals/:id', deleteGoal);

// Personal Projects
router.get('/projects', getPersonalProjects);
router.post('/projects', createPersonalProject);
router.put('/projects/:id', updatePersonalProject);
router.delete('/projects/:id', deletePersonalProject);

// Skill Matrix & History
router.get('/skills', getSkillMatrix);
router.get('/history', getDevelopmentHistory);

// AI Career Assistant
router.post('/ai-assistant', askCareerAssistant);

module.exports = router;
