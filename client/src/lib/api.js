import axios from 'axios';

import { clearToken, getToken, notifyUnauthorized } from './session.js';

/**
 * Single HTTP boundary for the app.
 *
 * Every network call goes through this instance, so the base URL, the auth
 * header, and the error shape are each defined exactly once. Components never
 * touch axios or fetch directly.
 */
const BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

/** Endpoints where a 401 is an expected answer, not a dead session. */
const CREDENTIAL_ENDPOINTS = ['/auth/login', '/auth/register'];

export class ApiError extends Error {
  constructor(message, { status, code } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

const client = axios.create({
  baseURL: `${BASE_URL}/api`,
  // Generous: a cold Groq call plus PDF parsing can legitimately take a while.
  timeout: 60_000,
});

/**
 * Request interceptor — attach the bearer token.
 *
 * Reading from storage per request (rather than caching it at module load)
 * means a login or logout in another tab is picked up immediately.
 */
client.interceptors.request.use((config) => {
  const token = getToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

/**
 * Response interceptor — unwrap the envelope, normalize every failure.
 *
 * Success returns `response.data` directly, so callers work with
 * `{ success, data, pagination }` instead of the axios wrapper.
 */
client.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (axios.isCancel(error)) {
      return Promise.reject(new ApiError('Request cancelled.', { code: 'CANCELLED' }));
    }

    if (error.code === 'ECONNABORTED') {
      return Promise.reject(
        new ApiError('That took too long and timed out. Please try again.', { code: 'TIMEOUT' }),
      );
    }

    const { response, config } = error;

    if (!response) {
      return Promise.reject(
        new ApiError('Could not reach the server. Check that the API is running and try again.', {
          code: 'NETWORK_ERROR',
        }),
      );
    }

    const status = response.status;
    const payload = response.data;

    /**
     * A 401 anywhere except the credential endpoints means our stored token is
     * no longer good — expired, revoked, or the account was deleted. Drop it
     * and let the auth context tear the session down, so the user is not left
     * clicking through a UI that will fail every request.
     *
     * Login and register are excluded: a 401 there just means "wrong password",
     * and logging the user out over it would be nonsense.
     */
    const isCredentialCall = CREDENTIAL_ENDPOINTS.some((path) => config?.url?.includes(path));

    if (status === 401 && !isCredentialCall) {
      clearToken();
      notifyUnauthorized();
    }

    return Promise.reject(
      new ApiError(payload?.error?.message || `Request failed (${status})`, {
        status,
        code: payload?.error?.code,
      }),
    );
  },
);

/* ------------------------------------------------------------------ auth -- */

export function registerUser({ name, email, password }) {
  return client.post('/auth/register', { name, email, password });
}

export function loginUser({ email, password }) {
  return client.post('/auth/login', { email, password });
}

export function fetchCurrentUser() {
  return client.get('/auth/me');
}

/* -------------------------------------------------------------- analysis -- */

/**
 * @param {{ file: File, jobDescription: string, jobTitle?: string, signal?: AbortSignal }} input
 */
export function analyzeResume({ file, jobDescription, jobTitle = '', signal }) {
  const formData = new FormData();
  formData.append('resume', file);
  formData.append('jobDescription', jobDescription);
  formData.append('jobTitle', jobTitle);

  // No explicit Content-Type: axios must set the multipart boundary itself.
  return client.post('/analyze', formData, { signal });
}

export function fetchHistory({
  search = '',
  sort = 'newest',
  minScore,
  maxScore,
  page = 1,
  limit = 12,
} = {}) {
  return client.get('/history', {
    params: {
      sort,
      page,
      limit,
      ...(search ? { search } : {}),
      ...(Number.isFinite(minScore) ? { minScore } : {}),
      ...(Number.isFinite(maxScore) ? { maxScore } : {}),
    },
  });
}

export function fetchStats() {
  return client.get('/history/stats');
}

export function fetchAnalysis(id) {
  return client.get(`/history/${id}`);
}

export function deleteAnalysis(id) {
  return client.delete(`/history/${id}`);
}
