/**
 * api/auth.js — thin wrappers over auth endpoints.
 *
 * Each function returns a Promise of the parsed response body. Components
 * don't care about axios — they call these functions.
 */

import { apiClient } from './client';

export const authApi = {
  register: (data) => apiClient.post('/auth/register', data),
  login: (data) => apiClient.post('/auth/login', data),
  me: () => apiClient.get('/auth/me'),
};
