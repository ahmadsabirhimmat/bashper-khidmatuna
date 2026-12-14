// Shared helpers for the backend tests.
// The tests start the Express app from app.js on port 0 (a free random port), so no
// running server and no database are needed. Every request below is invalid input,
// a missing token, or a public route, so no controller reaches MongoDB.
const { once } = require('node:events');

// Mark the process as a test run so app.js skips request logging. This must happen
// before app.js is required, because it reads NODE_ENV at load time.
if (!process.env.NODE_ENV) {
  process.env.NODE_ENV = 'test';
}

const app = require('../../app');

// startTestServer listens on a free port and returns the base URL plus a close function.
async function startTestServer() {
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const { port } = server.address();
  return {
    baseUrl: `http://127.0.0.1:${port}`,
    close: () =>
      new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      }),
  };
}

// request calls the app and returns the status, headers, and parsed body.
async function request(baseUrl, path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, options);
  const text = await response.text();
  let body = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }
  return { status: response.status, headers: response.headers, body };
}

// getCsrfToken fetches a fresh CSRF token, which every write request needs.
async function getCsrfToken(baseUrl) {
  const { status, body } = await request(baseUrl, '/api/csrf-token');
  if (status !== 200 || !body || !body.csrfToken) {
    throw new Error(`Unable to get a CSRF token (status ${status})`);
  }
  return body.csrfToken;
}

// postJson sends a JSON body with a valid CSRF token unless csrf is false.
async function postJson(baseUrl, path, payload, { csrf = true } = {}) {
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
  if (csrf) {
    headers['X-CSRF-Token'] = await getCsrfToken(baseUrl);
  }
  return request(baseUrl, path, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
}

// messages joins every validation message in a response body into one string.
function messages(body) {
  if (!body || !Array.isArray(body.errors)) {
    return '';
  }
  return body.errors.map((item) => item.msg || '').join(' | ');
}

module.exports = { startTestServer, request, getCsrfToken, postJson, messages };
