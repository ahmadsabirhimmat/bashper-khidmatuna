import { clearSession, getStoredToken } from '../utils/session';

// True when Vite is running in development mode.
const isDev = import.meta.env.DEV;
// Production API origin used when no VITE_API_URL is set outside local dev.
const PRODUCTION_API = 'https://bashperkhidmatuna-api.onrender.com';
// Default local backend URL for development when env is empty.
const fallbackDevBase = 'http://localhost:4000';
// Optional API base from env, with a trailing slash stripped if present.
const baseFromEnv = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
// Final API origin chosen from env, then local fallback, then production.
const resolvedBase = baseFromEnv || (isDev ? fallbackDevBase : PRODUCTION_API);
// Public base URL prepended to relative API and upload paths.
const API_BASE_URL = resolvedBase;

// Turns a stored image path or absolute URL into a browser-usable src against this API.
export const resolveImageUrl = (imageUrl) => {
  if (!imageUrl || typeof imageUrl !== 'string') {
    return '';
  }
  // Normalized form of the input after whitespace trim.
  const trimmed = imageUrl.trim();
  if (!trimmed) {
    return '';
  }
  if (/^data:/i.test(trimmed)) {
    return trimmed;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      // Parsed absolute URL so we can rewrite same-host /uploads/ paths to API_BASE_URL.
      const parsed = new URL(trimmed);
      if (parsed.pathname.startsWith('/uploads/')) {
        return `${API_BASE_URL}${parsed.pathname}`;
      }
    } catch {
      return trimmed;
    }
    return trimmed;
  }
  // Relative path forced to start with a slash before joining the API base.
  const pathname = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${API_BASE_URL}${pathname}`;
};
// Custom event name fired when a 401 clears the admin session.
const AUTH_EVENT = 'bk-auth-expired';
// HTTP methods that never need a CSRF token.
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

// Cached CSRF token string for mutating requests.
let csrfToken = '';
// In-flight promise so concurrent callers share one CSRF fetch.
let csrfInFlight = null;

// Returns whether this method and path require a CSRF header.
const needsCsrf = (method, path) => {
  if (SAFE_METHODS.has(String(method || 'GET').toUpperCase())) {
    return false;
  }
  return path !== '/api/csrf-token' && path !== '/health';
};

// Fetches a fresh CSRF token from the backend, coalescing parallel calls.
const fetchCsrfToken = async () => {
  if (csrfInFlight) {
    return csrfInFlight;
  }
  csrfInFlight = (async () => {
    // Raw response from the CSRF token endpoint.
    const response = await fetch(buildUrl('/api/csrf-token'), {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    // Parsed JSON body, or empty object if the response is not JSON.
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data?.csrfToken) {
      // Error describing a failed CSRF bootstrap, with HTTP status attached.
      const error = new Error(data?.message || 'Unable to start a secure session.');
      error.status = response.status;
      throw error;
    }
    csrfToken = data.csrfToken;
    return csrfToken;
  })().finally(() => {
    csrfInFlight = null;
  });
  return csrfInFlight;
};

// Ensures a CSRF token exists when the request needs one, then returns it.
const ensureCsrfToken = async (method, path) => {
  if (!needsCsrf(method, path)) {
    return '';
  }
  if (!csrfToken) {
    await fetchCsrfToken();
  }
  return csrfToken;
};

// Drops the cached CSRF token so the next mutating call refetches it.
const clearCsrfToken = () => {
  csrfToken = '';
};

// Builds an absolute request URL from a path and the configured API base.
const buildUrl = (path) => {
  // Path guaranteed to start with a leading slash.
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  if (!API_BASE_URL) {
    return normalizedPath;
  }
  try {
    return new URL(normalizedPath, API_BASE_URL).toString();
  } catch (error) {
    console.warn('Falling back to string concatenation for API URL', { error, normalizedPath });
    return `${API_BASE_URL}${normalizedPath}`;
  }
};

// Converts a query object into a URL search string, omitting empty values.
const encodeQuery = (query = {}) => {
  // Query pairs that still have a defined, non-empty value.
  const preparedEntries = Object.entries(query).filter(([, value]) => value !== undefined && value !== null && value !== '');
  if (!preparedEntries.length) {
    return '';
  }
  return `?${new URLSearchParams(preparedEntries).toString()}`;
};

// Clears local session storage and notifies listeners that auth expired.
const broadcastAuthReset = () => {
  clearSession();
  window.dispatchEvent(new CustomEvent(AUTH_EVENT));
};

// Registers a listener for auth-expired events and returns an unsubscribe function.
export const subscribeToAuthReset = (listener) => {
  window.addEventListener(AUTH_EVENT, listener);
  return () => window.removeEventListener(AUTH_EVENT, listener);
};

// Shared JSON/fetch helper that attaches auth, CSRF, and error handling for admin API calls.
export const apiRequest = async (path, { method = 'GET', headers = {}, body, query, signal, _csrfRetry } = {}) => {
  // Full request URL including optional query string.
  const url = `${buildUrl(path)}${encodeQuery(query)}`;
  // Bearer token from local storage, if the admin is signed in.
  const token = getStoredToken();

  // Fetch options assembled for this request.
  const config = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    signal,
  };

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // CSRF token value when the method requires one.
  const csrf = await ensureCsrfToken(method, path);
  if (csrf) {
    config.headers['X-CSRF-Token'] = csrf;
  }

  if (body instanceof FormData) {
    delete config.headers['Content-Type'];
    config.body = body;
  } else if (body !== undefined) {
    config.body = JSON.stringify(body);
  }

  // HTTP response from the backend, or a thrown network error below.
  let response;
  try {
    response = await fetch(url, config);
  } catch (networkFailure) {
    if (networkFailure?.name === 'AbortError') {
      throw networkFailure;
    }
    // Friendly network error wrapping the underlying fetch failure.
    const error = new Error('Unable to reach the emergency contacts API. Ensure the server is running.');
    error.cause = networkFailure;
    error.isNetworkError = true;
    throw error;
  }
  // Response Content-Type header used to decide JSON vs text parsing.
  const contentType = response.headers.get('content-type') || '';
  // Whether the body should be parsed as JSON.
  const isJson = contentType.includes('application/json');
  // Parsed response body as JSON or plain text.
  const payload = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    if (response.status === 403 && isJson && payload?.code === 'CSRF' && !_csrfRetry) {
      clearCsrfToken();
      return apiRequest(path, { method, headers, body, query, signal, _csrfRetry: true });
    }
    if (response.status === 401) {
      broadcastAuthReset();
    }
    // API error with status and optional validation details attached.
    const error = new Error((isJson && payload?.message) || payload || 'Request failed');
    error.status = response.status;
    error.details = isJson ? payload?.errors : undefined;
    throw error;
  }

  return payload;
};
