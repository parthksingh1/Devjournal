import { apiClient } from './client';

export const statsApi = {
  summary: () => apiClient.get('/stats'),
};

export const publicApi = {
  profile: (username) => apiClient.get(`/public/profile/${username}`),
};
