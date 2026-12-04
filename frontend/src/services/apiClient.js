const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || '/api/v1';

let cachedCsrfToken = null;

export class ApiError extends Error {
  constructor(status, code, message, details = null) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function setCsrfToken(token) {
  cachedCsrfToken = token || null;
}

export async function fetchCsrfToken() {
  const res = await fetch(`${API_BASE_URL}/auth/csrf`, {
    method: 'GET',
    credentials: 'include',
  });
  if (!res.ok) {
    throw new ApiError(res.status, 'CSRF_FETCH_FAILED', 'Unable to initialize security token.');
  }
  const json = await res.json();
  cachedCsrfToken = json.csrfToken;
  return cachedCsrfToken;
}

export async function apiRequest(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const isStateChanging = ['POST', 'PATCH', 'PUT', 'DELETE'].includes(method);

  if (isStateChanging && !cachedCsrfToken) {
    await fetchCsrfToken();
  }

  const headers = new Headers(options.headers || {});
  if (isStateChanging && cachedCsrfToken) {
    headers.set('X-CSRF-Token', cachedCsrfToken);
  }
  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      method,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new ApiError(
      0,
      'NETWORK_UNAVAILABLE',
      'Backend API server is unreachable. Please ensure the server is running.'
    );
  }

  let payload = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = await response.json();
  }

  if (!response.ok) {
    const errObj = payload?.error || {};
    throw new ApiError(
      response.status,
      errObj.code || (response.status === 503 ? 'DATABASE_UNAVAILABLE' : 'API_ERROR'),
      errObj.message || `Request failed with status ${response.status}`,
      errObj.details || null
    );
  }

  return payload;
}

export function getApiBaseUrl() {
  return API_BASE_URL;
}
