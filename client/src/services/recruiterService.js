import api from './api';

export const recruiterService = {
  // ── 1. Overview & Profile
  getOverview: (params) => api.get('/recruiter/overview', { params }),
  getProfile: () => api.get('/recruiter/profile'),
  updateProfile: (data) => api.put('/recruiter/profile', data),
  uploadProfilePhoto: (formData) =>
    api.post('/recruiter/profile/photo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  deleteProfilePhoto: () => api.delete('/recruiter/profile/photo'),

  // ── 2. Candidates & Pipeline (Phase 6.2 & 6.4)
  getCandidates: (params) => api.get('/recruiter/candidates', { params }),
  getCandidateDetail: (applicationId) => api.get(`/recruiter/candidates/${applicationId}`),
  updateApplicationStage: (applicationId, stage, note) =>
    api.put(`/recruiter/applications/${applicationId}/stage`, { stage, note }),
  addRecruiterNote: (applicationId, content) =>
    api.post(`/recruiter/applications/${applicationId}/notes`, { content }),
  deleteRecruiterNote: (applicationId, noteId) =>
    api.delete(`/recruiter/applications/${applicationId}/notes/${noteId}`),
  compareCandidates: (applicationIds) =>
    api.post('/recruiter/candidates/compare', { applicationIds }),
  bulkUpdateStage: (applicationIds, stage, note) =>
    api.post('/recruiter/candidates/bulk-stage', { applicationIds, stage, note }),
  getMessages: (applicationId) => api.get(`/messages/application/${applicationId}`),
  sendMessage: (applicationId, content, type = 'text', documentRequest) =>
    api.post(`/messages/application/${applicationId}`, { content, type, documentRequest }),
  previewCandidateResume: async (applicationId) => {
    const res = await api.get(`/recruiter/candidates/${applicationId}/resume/preview`, { responseType: 'blob' });
    const file = new Blob([res.data], { type: res.headers['content-type'] || 'application/pdf' });
    const fileURL = URL.createObjectURL(file);
    window.open(fileURL, '_blank');
  },
  downloadCandidateResume: async (applicationId, originalFileName = 'Submitted_Resume.pdf') => {
    const res = await api.get(`/recruiter/candidates/${applicationId}/resume/download`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', originalFileName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
  getRejectionResources: (applicationId) => api.get(`/recruiter/candidates/${applicationId}/rejection-resources`),
  rejectCandidate: (applicationId, data) => api.post(`/recruiter/candidates/${applicationId}/reject`, data),

  // ── 3. Open Positions & Jobs (Phase 6.3)
  getJobs: (params) => api.get('/recruiter/jobs', { params }),
  getJobDetail: (id) => api.get(`/recruiter/jobs/${id}`),
  createJob: (data) => api.post('/recruiter/jobs', data),
  updateJob: (id, data) => api.put(`/recruiter/jobs/${id}`, data),
  updateJobStatus: (id, status) => api.patch(`/recruiter/jobs/${id}/status`, { status }),

  // ── 4. Interviews & Offers (Phase 6.5)
  getInterviews: (params) => api.get('/recruiter/interviews', { params }),
  scheduleInterview: (data) => api.post('/recruiter/interviews', data),
  reviewRescheduleRequest: (interviewId, action, recruiterResponse, newDate, newStartTime, newEndTime) =>
    api.put(`/recruiter/interviews/${interviewId}/reschedule-review`, {
      action,
      recruiterResponse,
      newDate,
      newStartTime,
      newEndTime,
    }),
  submitInterviewFeedback: (interviewId, feedback) =>
    api.post(`/recruiter/interviews/${interviewId}/feedback`, feedback),
  extendOffer: (applicationId, offerData) =>
    api.post(`/recruiter/applications/${applicationId}/offer`, offerData),

  // ── 5. Reports & Analytics (Phase 6.6)
  getReports: (params) => api.get('/recruiter/reports', { params }),
  exportReportsCsv: async (params) => {
    const res = await api.get('/recruiter/reports/export/csv', { params, responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `recruiter-report-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  // ── 6. Organization & Employees (Phase 6.7)
  getOrganization: () => api.get('/recruiter/organization'),
  updateOrganization: (data) => api.put('/recruiter/organization', data),
  getEmployees: () => api.get('/recruiter/organization/employees'),
  inviteEmployee: (data) => api.post('/recruiter/organization/invitations', data),
  revokeInvitation: (id) => api.delete(`/recruiter/organization/invitations/${id}`),
  convertCandidateToEmployee: (data) => api.post('/recruiter/organization/convert-candidate', data),
  convertToEmployee: (applicationId) => api.post(`/recruiter/applications/${applicationId}/convert-to-employee`),
  offboardEmployee: (applicationId, data) => api.post(`/recruiter/applications/${applicationId}/offboard-employee`, data),
  getTeams: () => api.get('/recruiter/organization/teams'),
  createTeam: (data) => api.post('/recruiter/organization/teams', data),
  updateTeam: (id, data) => api.put(`/recruiter/organization/teams/${id}`, data),
};

export default recruiterService;
