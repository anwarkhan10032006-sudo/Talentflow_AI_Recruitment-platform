import api from './api';

const employeeService = {
  // ── 1. Overview
  getOverview: () => api.get('/employee/overview'),

  // ── 2. Development
  getGoals: () => api.get('/employee/development/goals'),
  createGoal: (data) => api.post('/employee/development/goals', data),
  updateGoal: (id, data) => api.put(`/employee/development/goals/${id}`, data),
  deleteGoal: (id) => api.delete(`/employee/development/goals/${id}`),

  getPersonalProjects: () => api.get('/employee/development/projects'),
  createPersonalProject: (data) => api.post('/employee/development/projects', data),
  updatePersonalProject: (id, data) => api.put(`/employee/development/projects/${id}`, data),
  deletePersonalProject: (id) => api.delete(`/employee/development/projects/${id}`),

  getSkillMatrix: () => api.get('/employee/development/skills'),
  getDevelopmentHistory: () => api.get('/employee/development/history'),
  askCareerAssistant: (data) => api.post('/employee/development/ai-assistant', data),

  // ── 3. Learning Hub
  getLearningResources: (params) => api.get('/employee/learning/resources', { params }),
  getMyLearningProgress: () => api.get('/employee/learning/my-progress'),
  enrollInCourse: (data) => api.post('/employee/learning/enroll', data),
  updateLearningProgress: (id, data) => api.put(`/employee/learning/progress/${id}`, data),
  takeSkillAssessment: (id, data) => api.post(`/employee/learning/progress/${id}/assessment`, data),
  askLearningTutor: (data) => api.post('/employee/learning/ai-tutor', data),

  // ── 4. Workspace & Collaboration
  getMyTeams: () => api.get('/employee/workspace/teams'),
  createTeam: (data) => api.post('/employee/workspace/teams', data),
  searchColleagues: (params) => api.get('/employee/workspace/colleagues', { params }),
  inviteColleague: (teamId, data) => api.post(`/employee/workspace/teams/${teamId}/invite`, data),
  getMyInvitations: () => api.get('/employee/workspace/invitations'),
  respondToInvitation: (id, data) => api.put(`/employee/workspace/invitations/${id}`, data),
  transferTeamLeadership: (teamId, data) => api.put(`/employee/workspace/teams/${teamId}/transfer-leadership`, data),

  getTeamProjects: (teamId) => api.get(`/employee/workspace/teams/${teamId}/projects`),
  createTeamProject: (teamId, data) => api.post(`/employee/workspace/teams/${teamId}/projects`, data),
  updateTeamProject: (projectId, data) => api.put(`/employee/workspace/projects/${projectId}`, data),

  getProjectTasks: (projectId) => api.get(`/employee/workspace/projects/${projectId}/tasks`),
  createProjectTask: (projectId, data) => api.post(`/employee/workspace/projects/${projectId}/tasks`, data),
  updateTaskStatus: (taskId, data) => api.put(`/employee/workspace/tasks/${taskId}`, data),
  submitTaskWork: (taskId, data) => api.post(`/employee/workspace/tasks/${taskId}/submit`, data),
  reviewTaskSubmission: (taskId, data) => api.post(`/employee/workspace/tasks/${taskId}/review`, data),
  addTaskComment: (taskId, data) => api.post(`/employee/workspace/tasks/${taskId}/comments`, data),

  getTeamMessages: (teamId) => api.get(`/employee/workspace/teams/${teamId}/messages`),
  postTeamMessage: (teamId, data) => api.post(`/employee/workspace/teams/${teamId}/messages`, data),
  markTeamMessagesAsRead: (teamId) => api.put(`/employee/workspace/teams/${teamId}/messages/read`),
  uploadWorkspaceFile: (formData) => api.post('/employee/workspace/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  askProjectArchitect: (projectId, data) => api.post(`/employee/workspace/projects/${projectId}/ai-assistant`, data),
};

export default employeeService;
