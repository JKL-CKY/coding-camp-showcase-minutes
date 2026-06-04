import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
});

export const projectsApi = {
  getAll: () => api.get('/projects'),
  get: (id) => api.get(`/projects/${id}`),
  create: (data) => api.post('/projects', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  update: (id, data) => api.put(`/projects/${id}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  delete: (id) => api.delete(`/projects/${id}`),
  getPresentations: (projectId) => api.get(`/projects/${projectId}/presentations`),
  addPresentation: (projectId, data) => api.post(`/projects/${projectId}/presentations`, data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
};

export const presentationsApi = {
  get: (id) => api.get(`/presentations/${id}`),
  process: (id) => api.post(`/presentations/${id}/process`),
  generateFeedback: (id, data) => api.post(`/presentations/${id}/generate-feedback`, data),
  addComment: (id, data) => api.post(`/presentations/${id}/comments`, data),
  sendEmail: (id) => api.post(`/presentations/${id}/send-email`),
};

export default api;
