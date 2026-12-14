// Tests for the public health endpoint and the API index route.
const test = require('node:test');
const assert = require('node:assert/strict');
const { startTestServer, request } = require('./helpers/server');

// The only transports the email helper can report.
const KNOWN_TRANSPORTS = ['dev', 'brevo', 'resend', 'smtp', 'none'];

// Secret names that must never appear in a public response.
const SECRET_KEYS = [
  'JWT_SECRET',
  'MONGO_URI',
  'GMAIL_APP_PASSWORD',
  'BREVO_API_KEY',
  'RESEND_API_KEY',
  'GOOGLE_CLIENT_SECRET',
  'ADMIN_PASSWORD',
];

test('GET /health reports the API status', async (t) => {
  const { baseUrl, close } = await startTestServer();
  t.after(close);

  const res = await request(baseUrl, '/health');

  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'ok');
  assert.equal(res.body.service, 'emergency-contacts');
  assert.equal(typeof res.body.mailConfigured, 'boolean');
  assert.equal(typeof res.body.otpDevMode, 'boolean');
  assert.ok(
    KNOWN_TRANSPORTS.includes(res.body.mailTransport),
    `unexpected mailTransport: ${res.body.mailTransport}`
  );
  // mailConfigured must follow the transport, never claim mail works when it does not.
  assert.equal(res.body.mailConfigured, res.body.mailTransport !== 'none');
});

test('GET /health does not cache and does not leak secrets', async (t) => {
  const { baseUrl, close } = await startTestServer();
  t.after(close);

  const res = await request(baseUrl, '/health');
  const serialized = JSON.stringify(res.body);

  assert.equal(res.headers.get('cache-control'), 'no-store');
  for (const key of SECRET_KEYS) {
    const value = process.env[key];
    if (typeof value === 'string' && value.length > 3) {
      assert.equal(serialized.includes(value), false, `the /health response leaked ${key}`);
    }
  }
});

test('OTP_DEV_MODE=true switches the reported transport to dev', async (t) => {
  const previous = process.env.OTP_DEV_MODE;
  process.env.OTP_DEV_MODE = 'true';
  t.after(() => {
    if (previous === undefined) {
      delete process.env.OTP_DEV_MODE;
    } else {
      process.env.OTP_DEV_MODE = previous;
    }
  });

  const { baseUrl, close } = await startTestServer();
  t.after(close);

  const res = await request(baseUrl, '/health');

  assert.equal(res.status, 200);
  assert.equal(res.body.otpDevMode, true);
  assert.equal(res.body.mailTransport, 'dev');
  assert.equal(res.body.mailConfigured, true);
});

test('GET / returns the API index', async (t) => {
  const { baseUrl, close } = await startTestServer();
  t.after(close);

  const res = await request(baseUrl, '/');

  assert.equal(res.status, 200);
  assert.equal(res.body.name, 'Bashper Khidmatuna API');
  assert.equal(typeof res.body.version, 'string');
  assert.deepEqual(Object.keys(res.body.endpoints).sort(), [
    'auth',
    'calls',
    'criticalContacts',
    'csrf',
    'directory',
    'policy',
    'providers',
    'site',
    'users',
  ]);
});

test('an unknown path returns a JSON 404', async (t) => {
  const { baseUrl, close } = await startTestServer();
  t.after(close);

  const res = await request(baseUrl, '/api/not-a-real-route');

  assert.equal(res.status, 404);
  assert.equal(typeof res.body.message, 'string');
  assert.ok(res.body.message.length > 0);
});
