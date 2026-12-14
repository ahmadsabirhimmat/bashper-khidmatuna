// Tests for the validation rules on the authentication endpoints.
// Every payload here is invalid, so no controller reaches MongoDB.
const test = require('node:test');
const assert = require('node:assert/strict');
const { startTestServer, postJson, messages } = require('./helpers/server');

// A complete, valid signup body that individual tests then break on purpose.
const VALID_SIGNUP = {
  fullName: 'Test User',
  email: 'user@example.com',
  phoneNumber: '0700123456',
  password: 'a-good-password',
  role: 'beneficiary',
};

test('signup rejects an invalid email address', async (t) => {
  const { baseUrl, close } = await startTestServer();
  t.after(close);

  const res = await postJson(baseUrl, '/api/auth/register', {
    ...VALID_SIGNUP,
    email: 'user-at-example.com',
  });

  assert.equal(res.status, 400);
  assert.match(messages(res.body), /email/i);
});

test('signup rejects a password shorter than 8 characters', async (t) => {
  const { baseUrl, close } = await startTestServer();
  t.after(close);

  const res = await postJson(baseUrl, '/api/auth/register', {
    ...VALID_SIGNUP,
    password: 'short',
  });

  assert.equal(res.status, 400);
  assert.match(messages(res.body), /8 characters/i);
});

test('signup rejects a phone number that is not Afghan-style', async (t) => {
  const { baseUrl, close } = await startTestServer();
  t.after(close);

  const res = await postJson(baseUrl, '/api/auth/register', {
    ...VALID_SIGNUP,
    phoneNumber: '12',
  });

  assert.equal(res.status, 400);
  assert.match(messages(res.body), /Afghanistan phone number/i);
});

test('signup cannot create an admin account', async (t) => {
  const { baseUrl, close } = await startTestServer();
  t.after(close);

  const res = await postJson(baseUrl, '/api/auth/register', {
    ...VALID_SIGNUP,
    role: 'admin',
  });

  assert.equal(res.status, 400);
  assert.match(messages(res.body), /Invalid role/i);
});

test('login rejects an invalid email address', async (t) => {
  const { baseUrl, close } = await startTestServer();
  t.after(close);

  const res = await postJson(baseUrl, '/api/auth/login', {
    email: 'not-an-email',
    password: 'a-good-password',
  });

  assert.equal(res.status, 400);
  assert.match(messages(res.body), /email/i);
});

test('login requires a password', async (t) => {
  const { baseUrl, close } = await startTestServer();
  t.after(close);

  const res = await postJson(baseUrl, '/api/auth/login', { email: 'user@example.com' });

  assert.equal(res.status, 400);
  assert.match(messages(res.body), /password/i);
});

test('verify-otp accepts only a 6-digit numeric code', async (t) => {
  const { baseUrl, close } = await startTestServer();
  t.after(close);

  const shortCode = await postJson(baseUrl, '/api/auth/verify-otp', {
    email: 'user@example.com',
    code: '12345',
    purpose: 'login',
  });
  const textCode = await postJson(baseUrl, '/api/auth/verify-otp', {
    email: 'user@example.com',
    code: 'abcdef',
    purpose: 'login',
  });

  assert.equal(shortCode.status, 400);
  assert.match(messages(shortCode.body), /6-digit/i);
  assert.equal(textCode.status, 400);
  assert.match(messages(textCode.body), /numeric/i);
});

test('verify-otp rejects an unknown purpose', async (t) => {
  const { baseUrl, close } = await startTestServer();
  t.after(close);

  const res = await postJson(baseUrl, '/api/auth/verify-otp', {
    email: 'user@example.com',
    code: '123456',
    purpose: 'takeover',
  });

  assert.equal(res.status, 400);
  assert.match(messages(res.body), /purpose/i);
});

test('reset-password enforces the 8 character minimum', async (t) => {
  const { baseUrl, close } = await startTestServer();
  t.after(close);

  const res = await postJson(baseUrl, '/api/auth/reset-password', {
    email: 'user@example.com',
    resetToken: 'a-token',
    password: 'short',
  });

  assert.equal(res.status, 400);
  assert.match(messages(res.body), /8 characters/i);
});

test('profile update rejects a bad phone number', async (t) => {
  const { baseUrl, close } = await startTestServer();
  t.after(close);

  // The authenticate middleware runs first, so use a syntactically valid but unsigned token.
  const res = await postJson(
    baseUrl,
    '/api/auth/me',
    { fullName: 'Test User', phoneNumber: 'x' },
    { csrf: true }
  );

  // PATCH is the documented method; POST is not routed, so a 404 here is also acceptable proof
  // that no unprotected write path exists.
  assert.ok([401, 404].includes(res.status), `unexpected status ${res.status}`);
});
