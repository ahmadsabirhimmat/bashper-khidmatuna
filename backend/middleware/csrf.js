const crypto = require('crypto');

// CSRF header
const CSRF_HEADER = 'x-csrf-token';
// token TTL in milliseconds 
const TOKEN_TTL_MS = 2 * 60 * 60 * 1000;
// safe methods
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
// get the secret
// if CSRF_SECRET is not set, use JWT_SECRET or fallback to 'dev-csrf-secret'
const getSecret = () => process.env.CSRF_SECRET || process.env.JWT_SECRET || 'dev-csrf-secret';
// create the signature by signing the payload
const sign = (payload) =>
  crypto.createHmac('sha256', getSecret()).update(payload).digest('base64url');



// create the token by signing the payload
const issueCsrfToken = () => {
  const payload = Buffer.from(
    JSON.stringify({
      n: crypto.randomBytes(16).toString('hex'),
      exp: Date.now() + TOKEN_TTL_MS,
    })
  ).toString('base64url');
  return `${payload}.${sign(payload)}`;
};

// verify the token by checking the signature
const verifyCsrfToken = (token) => {
  if (!token || typeof token !== 'string') {
    return false;
  }
  const dot = token.lastIndexOf('.');
  if (dot <= 0) {
    return false;
  }
  const payload = token.slice(0, dot);
  const signature = token.slice(dot + 1);
  const expected = sign(payload);
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !crypto.timingSafeEqual(left, right)) {
    return false;
  }
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return Number(data.exp) > Date.now();
  } catch {
    return false;
  }
};

// skip CSRF protection for safe methods
const shouldSkipCsrf = (req) => {
  if (SAFE_METHODS.has(req.method.toUpperCase())) {
    return true;
  }
  const path = req.path || '';
  return path === '/api/csrf-token' || path === '/health';
};

// CSRF protection middleware
const csrfProtection = (req, res, next) => {
  if (shouldSkipCsrf(req)) {
    return next();
  }
  const token = req.get(CSRF_HEADER) || req.get('X-CSRF-Token') || '';
  if (!verifyCsrfToken(token)) {
    return res.status(403).json({
      code: 'CSRF',
      message: 'Invalid or missing CSRF token. Refresh and try again.',
    });
  }
  return next();
};

// get the CSRF token
const getCsrfToken = (req, res) => {
  res.json({
    csrfToken: issueCsrfToken(),
    expiresIn: TOKEN_TTL_MS,
  });
};

module.exports = {
  csrfProtection,
  getCsrfToken,
  issueCsrfToken,
};
