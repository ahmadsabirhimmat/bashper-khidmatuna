// Tests for the CSRF token endpoint and the write protection it feeds.
const test = require('node:test');
const assert = require('node:assert/strict');
const { startTestServer, request, getCsrfToken, postJson } = require('./helpers/server');

// A body with a bad email, so validation stops the request before any database work.
const INVALID_LOGIN = { email: 'not-an-email', password: 'x' };

test('GET /api/csrf-token issues a signed token', async (t) => {
  const { baseUrl, close } = await startTestServer();
  t.after(close);

  const res = await request(baseUrl, '/api/csrf-token');

  assert.equal(res.status, 200);
  assert.equal(typeof res.body.csrfToken, 'string');
  // The token is "<payload>.<hmac>" with exactly one dot.
  assert.equal(res.body.csrfToken.split('.').length, 2);
  assert.equal(res.body.expiresIn, 2 * 60 * 60 * 1000);
});

test('two CSRF tokens are different', async (t) => {
  const { baseUrl, close } = await startTestServer();
  t.after(close);

  const first = await getCsrfToken(baseUrl);
  const second = await getCsrfToken(baseUrl);

  assert.notEqual(first, second);
});

test('a write without a CSRF token is rejected with 403', async (t) => {
  const { baseUrl, close } = await startTestServer();
  t.after(close);

  const res = await postJson(baseUrl, '/api/auth/login', INVALID_LOGIN, { csrf: false });

  assert.equal(res.status, 403);
  assert.equal(res.body.code, 'CSRF');
});

test('a write with a forged CSRF token is rejected with 403', async (t) => {
  const { baseUrl, close } = await startTestServer();
  t.after(close);

  const res = await request(baseUrl, '/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-Token': 'forged-payload.forged-signature',
    },
    body: JSON.stringify(INVALID_LOGIN),
  });

  assert.equal(res.status, 403);
  assert.equal(res.body.code, 'CSRF');
});

test('a write with a valid CSRF token passes the guard and reaches validation', async (t) => {
  const { baseUrl, close } = await startTestServer();
  t.after(close);

  const res = await postJson(baseUrl, '/api/auth/login', INVALID_LOGIN);

  // 400 comes from express-validator, which proves the CSRF guard let the request through.
  assert.equal(res.status, 400);
  assert.ok(Array.isArray(res.body.errors));
});
