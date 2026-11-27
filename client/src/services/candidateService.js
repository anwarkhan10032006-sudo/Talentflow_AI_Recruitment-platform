import api from './api';

export const candidateService = {
  // Phase 5.1 & Profile Portfolio
  getOverview: () => api.get('/candidate/overview'),
  getProfile: () => api.get('/candidate/profile'),
  updateProfile: (data) => api.put('/candidate/profile', data),
  uploadProfilePhoto: (formData) =>
    api.post('/candidate/profile-photo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  deleteProfilePhoto: () => api.delete('/candidate/profile-photo'),

  // Phase 5.2: Find Jobs & Details
  getJobs: (params) => api.get('/jobs', { params }),
  getJobById: (id) => api.get(`/jobs/${id}`),
  getJobEligibility: (id) => api.get(`/jobs/${id}/eligibility`),

  // Phase 5.3: Applications & Timeline
  apply: (jobId, candidateNote) => api.post('/applications', { jobId, candidateNote }),
  getMyApplications: () => api.get('/applications/my'),
  getApplicationById: (id) => api.get(`/applications/${id}`),
  downloadApplicationResume: async (applicationId, originalFileName = 'Submitted_Resume.pdf') => {
    const res = await api.get(`/applications/${applicationId}/resume/download`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', originalFileName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
  previewApplicationResume: async (applicationId) => {
    const res = await api.get(`/applications/${applicationId}/resume/preview`, { responseType: 'blob' });
    const file = new Blob([res.data], { type: res.headers['content-type'] || 'application/pdf' });
    const fileURL = URL.createObjectURL(file);
    window.open(fileURL, '_blank');
  },
  withdrawApplication: (id, reason) => api.put(`/applications/${id}/withdraw`, { reason }),
  respondToInterview: (id, action, rescheduleReason) =>
    api.put(`/applications/${id}/interview`, { action, rescheduleReason }),
  respondToOffer: (id, action, payload = {}) => {
    const body = typeof payload === 'string' ? { action, declineReason: payload } : { action, ...payload };
    return api.put(`/applications/${id}/offer`, body);
  },

  // Phase 5.3: Messaging & Socket
  getMessages: (applicationId) => api.get(`/messages/application/${applicationId}`),
  sendMessage: (applicationId, content, type = 'text', documentRequest) =>
    api.post(`/messages/application/${applicationId}`, { content, type, documentRequest }),
  markMessagesRead: (applicationId) => api.put(`/messages/read/${applicationId}`),
  submitDocument: (messageId, fileUrl) =>
    api.post(`/messages/document-submit/${messageId}`, { fileUrl }),

  // Phase 5.4: Saved Jobs
  getSavedJobs: (filter = 'all') => api.get('/saved-jobs', { params: { filter } }),
  saveJob: (jobId) => api.post(`/saved-jobs/${jobId}`),
  unsaveJob: (jobId) => api.delete(`/saved-jobs/${jobId}`),

  // Phase 5.5: Resume & Job Fit
  uploadResume: (formData) =>
    api.post('/resumes/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getActiveResume: () => api.get('/resumes/active'),
  getResumeVersions: () => api.get('/resumes/versions'),
  getResumeById: (id) => api.get(`/resumes/${id}`),
  downloadResume: async (resumeId, originalFileName = 'Resume.pdf') => {
    const res = await api.get(`/resumes/${resumeId}/download`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', originalFileName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
  previewResume: async (resumeId) => {
    const res = await api.get(`/resumes/${resumeId}/preview`, { responseType: 'blob' });
    const file = new Blob([res.data], { type: res.headers['content-type'] || 'application/pdf' });
    const fileURL = URL.createObjectURL(file);
    window.open(fileURL, '_blank');
  },
  activateResumeVersion: (id) => api.put(`/resumes/${id}/activate`),
  setActiveResume: (id) => api.put(`/resumes/${id}/activate`),
  deleteResume: (id, data = {}) => api.delete(`/resumes/${id}`, { data }),
  getATSJobMatch: (jobId) => api.get(`/resumes/ats-match/${jobId}`),
  getSkillGaps: (refresh = false, jobId = null) => {
    const params = {};
    if (refresh) params.refresh = 'true';
    if (jobId) params.jobId = jobId;
    return api.get('/resumes/skill-gaps', { params });
  },
  getJobRecommendations: () => api.get('/resumes/recommendations'),
};

export default candidateService;
