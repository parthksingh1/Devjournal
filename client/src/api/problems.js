import { apiClient } from './client';

export const problemsApi = {
  list: (params) => apiClient.get('/problems', { params }),
  get: (id) => apiClient.get(`/problems/${id}`),
  create: (data) => apiClient.post('/problems', data),
  update: (id, data) => apiClient.patch(`/problems/${id}`, data),
  remove: (id) => apiClient.delete(`/problems/${id}`),
};
