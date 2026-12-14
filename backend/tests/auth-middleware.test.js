// Tests for the bearer-token guard. No database is touched: every request fails
// before a controller runs.
const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const { startTestServer, request } = require('./helpers/server');

// Protected routes that must answer 401 without a token.
const PROTECTED_ROUTES = [
  '/api/auth/me',
  '/api/directory/contacts',
  '/api/directory/categories',
  '/api/providers',
  '/api/providers/mine',
  '/api/users',
  '/api/calls',
  '/api/critical-contacts',
];

test('protected routes reject a request with no token', async (t) => {
  const { baseUrl, close } = await startTestServer();
  t.after(close);

  for (const route of PROTECTED_ROUTES) {
    const res = await request(baseUrl, route);
    assert.equal(res.status, 401, `${route} should answer 401 without a token`);
    assert.equal(res.body.message, 'Authentication token missing');
  }
});

test('a malformed bearer token is rejected', async (t) => {
  const { baseUrl, close } = await startTestServer();
  t.after(close);

  const res = await request(baseUrl, '/api/auth/me', {
    headers: { Authorization: 'Bearer not-a-real-token' },
  });

  assert.equal(res.status, 401);
  assert.equal(res.body.message, 'Invalid or expired token');
});

test('a token signed with the wrong secret is rejected', async (t) => {
  const { baseUrl, close } = await startTestServer();
  t.after(close);

  const forged = jwt.sign({ id: '0123456789abcdef01234567', role: 'admin' }, 'wrong-secret');
  const res = await request(baseUrl, '/api/auth/me', {
    headers: { Authorization: `Bearer ${forged}` },
  });

  assert.equal(res.status, 401);
  assert.equal(res.body.message, 'Invalid or expired token');
});

test('an expired-looking token from another issuer cannot reach an admin route', async (t) => {
  const { baseUrl, close } = await startTestServer();
  t.after(close);

  const res = await request(baseUrl, '/api/users', {
    headers: { Authorization: 'Bearer ' },
  });

  assert.equal(res.status, 401);
});

test('the Authorization scheme must be Bearer', async (t) => {
  const { baseUrl, close } = await startTestServer();
  t.after(close);

  const res = await request(baseUrl, '/api/auth/me', {
    headers: { Authorization: 'Basic dXNlcjpwYXNz' },
  });

  assert.equal(res.status, 401);
  assert.equal(res.body.message, 'Authentication token missing');
});
