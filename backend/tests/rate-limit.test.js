// Proves the rate limiters are wired, not just imported.
// The CSRF token limiter allows 80 requests per 15-minute window (middleware/rateLimit.js).
const test = require('node:test');
const assert = require('node:assert/strict');
const { startTestServer, request } = require('./helpers/server');

const CSRF_TOKEN_LIMIT = 80;

test('the CSRF token limiter answers 429 after 80 requests', async (t) => {
  const { baseUrl, close } = await startTestServer();
  t.after(close);

  let lastAllowed = 0;
  for (let index = 0; index < CSRF_TOKEN_LIMIT; index += 1) {
    const res = await request(baseUrl, '/api/csrf-token');
    assert.equal(res.status, 200, `request ${index + 1} should be allowed`);
    lastAllowed = index + 1;
  }

  const blocked = await request(baseUrl, '/api/csrf-token');

  assert.equal(lastAllowed, CSRF_TOKEN_LIMIT);
  assert.equal(blocked.status, 429);
  assert.match(blocked.body.message, /too many/i);
  assert.equal(typeof blocked.headers.get('ratelimit-policy'), 'string');
});
