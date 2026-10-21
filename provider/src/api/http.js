// This file is the only place that talks to the server with fetch.
// Other api files call apiRequest. Pages call resolveImageUrl when they show a photo.

import { getAuthToken } from '../utils/authStorage';

// isDev is true while Vite is running the local dev server, and false in a production build.
const isDev = import.meta.env.DEV;
const PRODUCTION_API = 'https://bashperkhidmatuna-api.onrender.com';
// fromEnv is VITE_API_URL with a trailing slash removed, or an empty string when the variable is unset.
const fromEnv = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
export const API_BASE_URL = fromEnv || (isDev ? 'http://localhost:4000' : PRODUCTION_API);

// resolveImageUrl turns a stored image path into an address an img tag can load.
// imageUrl may be a data URL, a full http URL, or a path such as /uploads/photo.jpg.
// An empty or non-string value becomes an empty string.
export const resolveImageUrl = (imageUrl) => {
  if (!imageUrl || typeof imageUrl !== 'string') {
    return '';
  }
  // trimmed drops spaces so a blank path is treated as missing.
  const trimmed = imageUrl.trim();
  if (!trimmed) {
    return '';
  }
  // A data URL is already a complete image. Leave it unchanged.
  if (/^data:/i.test(trimmed)) {
    return trimmed;
  }
  // An absolute URL is kept, except /uploads/ links, which are pointed at the current API host.
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      // parsed splits the URL so we can look at the path alone.
      const parsed = new URL(trimmed);
      if (parsed.pathname.startsWith('/uploads/')) {
        return `${API_BASE_URL}${parsed.pathname}`;
      }
    } catch {
      // A string that looks like a URL but cannot be parsed is returned as the caller sent it.
      return trimmed;
    }
    return trimmed;
  }
  // pathname is the relative path with exactly one leading slash.
  const pathname = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${API_BASE_URL}${pathname}`;
};

// buildUrl joins the API host and a path with exactly one slash between them.
// path is something like /api/providers or api/providers.
const buildUrl = (path) => {
  if (!path.startsWith('/')) {
    return `${API_BASE_URL}/${path}`;
  }
  return `${API_BASE_URL}${path}`;
};

// encodeQuery turns a filters object into ?key=value&key2=value2.
// query values that are undefined, null, or an empty string are left out.
// The result is an empty string when nothing is worth sending.
const encodeQuery = (query = {}) => {
  // filtered is the list of pairs that have a real value.
  const filtered = Object.entries(query).filter(([, value]) => value !== undefined && value !== null && value !== '');
  if (!filtered.length) {
    return '';
  }
  return `?${new URLSearchParams(filtered).toString()}`;
};

// SAFE_METHODS never change data, so they do not need a CSRF token.
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

// -------------------------------------------------------------------------------------------------------------------
// csrfToken is the token from the last successful GET /api/csrf-token. Empty means we still need to fetch one.
let csrfToken = '';
// csrfInFlight is the promise of a token request that has not finished. It stops two writes from fetching two tokens at once.
let csrfInFlight = null;

// needsCsrf is true for writes such as POST, PUT, PATCH, and DELETE.
// method is the HTTP verb. path is the API path. The token endpoint and /health never need a token.
const needsCsrf = (method, path) => {
  if (SAFE_METHODS.has(String(method || 'GET').toUpperCase())) {
    return false;
  }
  return path !== '/api/csrf-token' && path !== '/health';
};

// fetchCsrfToken asks the server for a new CSRF token and stores it in csrfToken.
// If a fetch is already running, this returns that same promise instead of starting another one.
const fetchCsrfToken = async () => {
  if (csrfInFlight) {
    return csrfInFlight;
  }
  csrfInFlight = (async () => {
    // response is the raw reply from GET /api/csrf-token.
    const response = await fetch(buildUrl('/api/csrf-token'), {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    // data is the JSON body, or an empty object if the body is not JSON.
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data?.csrfToken) {
      // error carries the server message and the HTTP status for the caller to show.
      const error = new Error(data?.message || 'Unable to start a secure session.');
      error.status = response.status;
      throw error;
    }
    csrfToken = data.csrfToken;
    return csrfToken;
  })().finally(() => {
    // Clear the in-flight promise whether the fetch succeeded or failed, so the next call can try again.
    csrfInFlight = null;
  });
  return csrfInFlight;
};

// ensureCsrfToken returns the token a write must send, or an empty string when this call does not need one.
// method and path are the same values apiRequest is about to send.
const ensureCsrfToken = async (method, path) => {
  if (!needsCsrf(method, path)) {
    return '';
  }
  if (!csrfToken) {
    await fetchCsrfToken();
  }
  return csrfToken;
};

// clearCsrfToken forgets the cached token. The next write fetches a fresh one.
// This runs after the server rejects a token with a CSRF error.
const clearCsrfToken = () => {
  csrfToken = '';
};
// -------------------------------------------------------------------------------------------------------------------


// -------------------------------------------------------------------------------------------------------------------
// API Requests
// apiRequest sends one API call and returns the parsed JSON, or text when the server did not send JSON.
// path is the API path, such as /api/providers.
// method defaults to GET. headers are extra headers. body is a plain object or FormData.
// query becomes the URL query string. signal lets a page cancel the request when it unmounts.
// _csrfRetry is internal. It is true on the single retry after a CSRF failure so we do not loop forever.
export const apiRequest = async (
  path,
  { method = 'GET', headers = {}, body, query, signal, _csrfRetry } = {}
) => {
  // url is the full address, including any query string.
  const url = `${buildUrl(path)}${encodeQuery(query)}`;
  // token is the saved login JWT, or an empty string when the visitor is signed out.
  const token = getAuthToken();

  // config is the options object passed to fetch.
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

  // csrf is the token for this write, or an empty string for a safe read.
  const csrf = await ensureCsrfToken(method, path);
  if (csrf) {
    config.headers['X-CSRF-Token'] = csrf;
  }

  if (body instanceof FormData) {
    // The browser must set the multipart boundary itself, so the JSON content type is removed.
    delete config.headers['Content-Type'];
    config.body = body;
  } else if (body !== undefined) {
    config.body = JSON.stringify(body);
  }

  // response is the raw HTTP reply.
  const response = await fetch(url, config);

  // contentType decides whether the body is read as JSON or as plain text.
  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  // data is the parsed body. On failure it is also where the error message is read from.
  const data = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    // A CSRF 403 is retried once with a new token. _csrfRetry stops a second retry.
    if (response.status === 403 && isJson && data?.code === 'CSRF' && !_csrfRetry) {
      clearCsrfToken();
      return apiRequest(path, { method, headers, body, query, signal, _csrfRetry: true });
    }

    // message is the text shown on the page. It prefers the server message, then validation errors, then the raw text.
    let message = 'Request failed';
    if (isJson) {
      if (typeof data?.message === 'string' && data.message.trim()) {
        message = data.message;
      } else if (Array.isArray(data?.errors) && data.errors.length) {
        message = data.errors
          .map((item) => item.msg || item.message)
          .filter(Boolean)
          .join('. ');
      }
    } else if (typeof data === 'string' && data.trim()) {
      message = data;
    }
    // error is thrown to the page. status is the HTTP code. details is the validation list when the server sent one.
    const error = new Error(message || 'Request failed');
    error.status = response.status;
    error.details = isJson ? data?.errors : undefined;
    throw error;
  }

  return data;
};
