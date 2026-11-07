const express = require('express');
const router = express.Router();
const { protect, requireEmployee } = require('../middleware/auth');
const {
  getMyTeams,
  createTeam,
  searchColleagues,
  inviteColleague,
  getMyInvitations,
  respondToInvitation,
  transferTeamLeadership,
  getTeamProjects,
  createTeamProject,
  updateTeamProject,
  getProjectTasks,
  createProjectTask,
  updateTaskStatus,
  submitTaskWork,
  reviewTaskSubmission,
  addTaskComment,
  getTeamMessages,
  postTeamMessage,
  markTeamMessagesAsRead,
  uploadMiddleware,
  uploadWorkspaceFile,
  downloadWorkspaceFile,
  askProjectArchitect,
} = require('../controllers/employeeWorkspaceController');

router.use(protect);
router.use(requireEmployee);

// Teams & Colleagues
router.get('/teams', getMyTeams);
router.post('/teams', createTeam);
router.get('/colleagues', searchColleagues);
router.post('/teams/:teamId/invite', inviteColleague);
router.get('/invitations', getMyInvitations);
router.put('/invitations/:id', respondToInvitation);
router.put('/teams/:teamId/transfer-leadership', transferTeamLeadership);

// Team Projects
router.get('/teams/:teamId/projects', getTeamProjects);
router.post('/teams/:teamId/projects', createTeamProject);
router.put('/projects/:projectId', updateTeamProject);

// Tasks
router.get('/projects/:projectId/tasks', getProjectTasks);
router.post('/projects/:projectId/tasks', createProjectTask);
router.put('/tasks/:taskId', updateTaskStatus);
router.post('/tasks/:taskId/submit', submitTaskWork);
router.post('/tasks/:taskId/review', reviewTaskSubmission);
router.post('/tasks/:taskId/comments', addTaskComment);

// Team Messages (Chat)
router.get('/teams/:teamId/messages', getTeamMessages);
router.post('/teams/:teamId/messages', postTeamMessage);
router.put('/teams/:teamId/messages/read', markTeamMessagesAsRead);

// Secure File Upload & Download
router.post('/upload', uploadMiddleware.single('file'), uploadWorkspaceFile);
router.get('/files/:fileName', downloadWorkspaceFile);

// AI Project Assistant
router.post('/projects/:projectId/ai-assistant', askProjectArchitect);

module.exports = router;
