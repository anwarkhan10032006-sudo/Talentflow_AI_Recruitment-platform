import axios from 'axios';

// Axios instance with base URL pointing to /api (proxied by Vite to localhost:5000)
const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
});

// Request interceptor — attach Bearer token if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('talentflow_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid — clean up and redirect
      localStorage.removeItem('talentflow_token');
      localStorage.removeItem('talentflow_user');
      // Only redirect if not already on an auth page
      if (!window.location.pathname.startsWith('/login') && !window.location.pathname.startsWith('/register')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ─── Auth Service Methods ────────────────────────────────────────────────────

export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  switchRole: (role) => api.put('/auth/switch-role', { role }),
};

// ─── Jobs Service Methods ─────────────────────────────────────────────────────

export const jobsService = {
  getAll: (params) => api.get('/jobs', { params }),
  getOne: (id) => api.get(`/jobs/${id}`),
  create: (data) => api.post('/jobs', data),
  update: (id, data) => api.put(`/jobs/${id}`, data),
  delete: (id) => api.delete(`/jobs/${id}`),
};

// ─── Applications Service Methods ─────────────────────────────────────────────

export const applicationsService = {
  apply: (data) => api.post('/applications', data),
  getForJob: (jobId) => api.get(`/applications/job/${jobId}`),
  getMine: () => api.get('/applications/mine'),
  update: (id, data) => api.put(`/applications/${id}`, data),
};

export default api;
