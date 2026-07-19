/**
 * api/client.js — the single axios instance used by the whole app.
 *
 * WHY A SINGLE INSTANCE (not axios.get() directly in components):
 *   1. Attach the auth token to every request in one place.
 *   2. Handle 401s globally — log the user out if the token expired.
 *   3. Point every call at the right base URL (dev vs prod).
 *
 * Any component that calls the API imports from `api/*` — NEVER from axios
 * directly. This rule is worth enforcing: it keeps auth handling centralized.
 */

import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '/api';

export const apiClient = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
});

// Token storage — kept here so only one file knows the key.
const TOKEN_KEY = 'devjournal:token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

// ─── Request interceptor: attach token ───────────────────────────────────
apiClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ─── Response interceptor: normalize errors + handle 401 ─────────────────
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      setToken(null);
      // Don't redirect here — that's the router's job. Just clear the token
      // so the next protected route bounces to /login on its own.
    }
    // Reshape into a predictable error object for the UI to consume.
    const message = error.response?.data?.error || error.message || 'Something went wrong';
    const details = error.response?.data?.details;
    return Promise.reject({ message, details, status: error.response?.status });
  },
);
