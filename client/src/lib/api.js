/**
 * Single HTTP boundary for the app.
 *
 * Every network call goes through here so error shape, base URL and JSON
 * handling are defined exactly once. Components never touch `fetch` directly —
 * which is what will make adding auth headers (Phase 2) a one-line change.
 */
const BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

const url = (path) => `${BASE_URL}/api${path}`;

export class ApiError extends Error {
  constructor(message, { status, code } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

async function handleResponse(response) {
  let payload = null;

  try {
    payload = await response.json();
  } catch {
    // Non-JSON response (proxy error, gateway timeout, HTML error page).
  }

  if (!response.ok) {
    throw new ApiError(payload?.error?.message || `Request failed (${response.status})`, {
      status: response.status,
      code: payload?.error?.code,
    });
  }

  return payload;
}

/** Turns a network-level failure into the same ApiError shape as an HTTP error. */
async function request(path, options = {}) {
  try {
    const response = await fetch(url(path), options);
    return await handleResponse(response);
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(
      'Could not reach the server. Check that the API is running and try again.',
      { code: 'NETWORK_ERROR' },
    );
  }
}

/**
 * @param {{ file: File, jobDescription: string, jobTitle?: string, signal?: AbortSignal }} input
 */
export function analyzeResume({ file, jobDescription, jobTitle = '', signal }) {
  const formData = new FormData();
  formData.append('resume', file);
  formData.append('jobDescription', jobDescription);
  formData.append('jobTitle', jobTitle);

  // No Content-Type header — the browser must set the multipart boundary.
  return request('/analyze', { method: 'POST', body: formData, signal });
}

export function fetchHistory({ search = '', sort = 'newest', minScore, maxScore, page = 1, limit = 12 } = {}) {
  const params = new URLSearchParams({ sort, page: String(page), limit: String(limit) });
  if (search) params.set('search', search);
  if (Number.isFinite(minScore)) params.set('minScore', String(minScore));
  if (Number.isFinite(maxScore)) params.set('maxScore', String(maxScore));

  return request(`/history?${params.toString()}`);
}

export function fetchStats() {
  return request('/history/stats');
}

export function fetchAnalysis(id) {
  return request(`/history/${id}`);
}

export function deleteAnalysis(id) {
  return request(`/history/${id}`, { method: 'DELETE' });
}
