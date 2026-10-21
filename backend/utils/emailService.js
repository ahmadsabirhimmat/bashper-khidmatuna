const dns = require('dns');
const nodemailer = require('nodemailer');

// Sends the 6-digit OTP. Called from authController.issueOtp (login / register / reset).
// Order: OTP_DEV_MODE (log only) → BREVO_API_KEY → RESEND_API_KEY → Gmail SMTP.
// Render free blocks Gmail :587; use Brevo or Resend HTTPS there.

// Paid Render / local: Node 17+ prefers IPv6; force IPv4 for smtp.gmail.com.
if (typeof dns.setDefaultResultOrder === 'function') {
  dns.setDefaultResultOrder('ipv4first');
}

let cachedTransporter = null;

// Read mail env once: Gmail user/app password, or Brevo/Resend API keys.
const getMailConfig = () => {
  const user = (process.env.GMAIL_USER || process.env.EMAIL_USER || '').trim();
  const pass = (process.env.GMAIL_APP_PASSWORD || process.env.EMAIL_APP_PASSWORD || '')
    .trim()
    .replace(/\s+/g, '');
  const brevoKey = (process.env.BREVO_API_KEY || '').trim();
  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  return { user, pass, brevoKey, resendKey };
};

// True when OTP_DEV_MODE=true — print the code in the server log, do not send email.
const isOtpDevMode = () =>
  String(process.env.OTP_DEV_MODE || '').toLowerCase() === 'true';

// Which sender to use: 'dev' | 'brevo' | 'resend' | 'smtp' | 'none'.
// HTTPS (Brevo/Resend) works on Render free. SMTP (Gmail :587) is blocked on free web services.
const getMailTransport = () => {
  if (isOtpDevMode()) return 'dev';
  const { user, pass, brevoKey, resendKey } = getMailConfig();
  if (brevoKey) return 'brevo';
  if (resendKey) return 'resend';
  if (user && pass) return 'smtp';
  return 'none';
};

// Throw EMAIL_NOT_CONFIGURED before we save an OTP that the user will never receive.
const assertMailReady = () => {
  if (isOtpDevMode()) {
    return;
  }
  if (getMailTransport() === 'none') {
    const error = new Error(
      'Email is not configured. On Render free, set BREVO_API_KEY or RESEND_API_KEY (HTTPS). Gmail SMTP only works on a paid Render instance or locally.'
    );
    error.code = 'EMAIL_NOT_CONFIGURED';
    throw error;
  }
};

// One reused Nodemailer connection to smtp.gmail.com:587 (local / paid Render only).
const createTransport = () => {
  if (cachedTransporter) {
    return cachedTransporter;
  }

  const { user, pass } = getMailConfig();
  if (!user || !pass) {
    const error = new Error(
      'Gmail is not configured. Set GMAIL_USER and GMAIL_APP_PASSWORD in backend/.env'
    );
    error.code = 'EMAIL_NOT_CONFIGURED';
    throw error;
  }

  cachedTransporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    requireTLS: true,
    family: 4,
    auth: { user, pass },
    pool: true,
    maxConnections: 2,
    maxMessages: 50,
    rateDelta: 1000,
    rateLimit: 5,
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 20000,
  });

  return cachedTransporter;
};

// English phrase in the email: sign up / reset your password / sign in.
const purposeAction = (purpose) => {
  if (purpose === 'register') return 'sign up';
  if (purpose === 'reset') return 'reset your password';
  return 'sign in';
};

const DEFAULT_OTP_ORIGINS = [
  'https://bashperkhidmatuna-api.onrender.com',
  'https://bashperkhidmatuna-provider.onrender.com',
  'https://bashperkhidmatuna-admin.onrender.com',
  'http://localhost:5175',
  'http://localhost:5176',
  'http://localhost:4175',
  'http://localhost:4176',
];

// Hostnames we hide in the email so some phones can suggest autofill of the 6-digit code.
const otpAutofillHosts = () => {
  const origins = [
    ...String(process.env.CLIENT_URL || '')
      .split(',')
      .map((value) => value.trim()),
    process.env.PUBLIC_API_URL,
    process.env.RENDER_EXTERNAL_URL,
    ...DEFAULT_OTP_ORIGINS,
  ].filter(Boolean);

  const hosts = [];
  origins.forEach((origin) => {
    try {
      const host = new URL(origin).host;
      if (host && !hosts.includes(host)) {
        hosts.push(host);
      }
    } catch {
      // Ignore malformed origins.
    }
  });
  return hosts;
};

// Lines like "@localhost:5175 #482917" (hidden in HTML, visible in plain text).
const originBoundOtpLines = (code) =>
  otpAutofillHosts()
    .map((host) => `@${host} #${code}`)
    .join('\n');

// Subject + text + HTML for the OTP message. Code expires in 10 minutes (same as EmailOtp TTL).
const buildMailContent = ({ code, purpose }) => {
  const action = purposeAction(purpose);
  const subject =
    purpose === 'reset'
      ? 'Your Bashper Khidmatuna password reset code'
      : 'Your Bashper Khidmatuna verification code';
  const autofillHint = originBoundOtpLines(code);
  const text = [
    `Your verification code is ${code}.`,
    `It expires in 10 minutes. Use this code to ${action} to Bashper Khidmatuna.`,
    '',
    autofillHint,
  ].join('\n');
  const html = `
      <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #0B254A;">
        <h2>Bashper Khidmatuna</h2>
        <p>Your verification code to ${action} is:</p>
        <p style="font-size: 28px; font-weight: 700; letter-spacing: 6px;">${code}</p>
        <p>This code expires in <strong>10 minutes</strong>.</p>
        <p>If you did not request this, you can ignore this email.</p>
        <div style="display:none;max-height:0;overflow:hidden;color:transparent;font-size:1px;line-height:1px;">
          ${autofillHint}
        </div>
      </div>
    `;
  return { subject, text, html };
};

// Turn a failed Brevo/Resend HTTP status into EMAIL_AUTH_FAILED or EMAIL_HTTP_FAILED for the UI.
const throwHttpMailError = (provider, status, bodyText) => {
  const error = new Error(`${provider} email failed (${status}): ${String(bodyText || '').slice(0, 240)}`);
  error.code = status === 401 || status === 403 ? 'EMAIL_AUTH_FAILED' : 'EMAIL_HTTP_FAILED';
  throw error;
};

// Send via Brevo HTTPS API — preferred on Render free (SMTP is blocked).
const sendViaBrevo = async ({ to, subject, text, html }) => {
  const { user, brevoKey } = getMailConfig();
  const sender = (process.env.MAIL_FROM || user || '').trim();
  if (!sender) {
    const error = new Error('Set GMAIL_USER or MAIL_FROM as the verified Brevo sender email.');
    error.code = 'EMAIL_NOT_CONFIGURED';
    throw error;
  }

  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      'api-key': brevoKey,
    },
    body: JSON.stringify({
      sender: { name: 'Bashper Khidmatuna', email: sender },
      to: [{ email: to }],
      subject,
      textContent: text,
      htmlContent: html,
    }),
  });

  if (!response.ok) {
    throwHttpMailError('Brevo', response.status, await response.text());
  }
};

// Send via Resend HTTPS API (same idea as Brevo: works when SMTP cannot).
const sendViaResend = async ({ to, subject, text, html }) => {
  const { user, resendKey } = getMailConfig();
  const sender = (process.env.MAIL_FROM || user || '').trim();
  if (!sender) {
    const error = new Error('Set MAIL_FROM to a verified Resend sender (for example bashper@your-domain.com).');
    error.code = 'EMAIL_NOT_CONFIGURED';
    throw error;
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: `Bashper Khidmatuna <${sender}>`,
      to: [to],
      subject,
      text,
      html,
    }),
  });

  if (!response.ok) {
    throwHttpMailError('Resend', response.status, await response.text());
  }
};

// Send via Gmail SMTP. Use locally or on a paid Render instance, not free web services.
const sendViaSmtp = async ({ to, subject, text, html }) => {
  const { user } = getMailConfig();
  const transporter = createTransport();
  await transporter.sendMail({
    from: `"Bashper Khidmatuna" <${user}>`,
    to,
    subject,
    text,
    html,
  });
};

// Wait until the email is sent (or log the code in dev). Production login uses this so "code sent" is true.
const sendOtpEmail = async ({ to, code, purpose }) => {
  if (isOtpDevMode()) {
    console.log('────────────────────────────────────────');
    console.log(`[OTP_DEV_MODE] To: ${to}`);
    console.log(`[OTP_DEV_MODE] Purpose: ${purpose}`);
    console.log(`[OTP_DEV_MODE] Code: ${code}`);
    console.log('────────────────────────────────────────');
    return;
  }

  const { subject, text, html } = buildMailContent({ code, purpose });
  const transport = getMailTransport();
  const payload = { to, subject, text, html };

  if (transport === 'brevo') {
    await sendViaBrevo(payload);
    return;
  }
  if (transport === 'resend') {
    await sendViaResend(payload);
    return;
  }
  if (transport === 'smtp') {
    await sendViaSmtp(payload);
    return;
  }

  const error = new Error(
    'Email is not configured. On Render free, set BREVO_API_KEY or RESEND_API_KEY.'
  );
  error.code = 'EMAIL_NOT_CONFIGURED';
  throw error;
};

// Local/dev: fire-and-forget so the login HTTP response is not waiting on Gmail.
const sendOtpEmailBackground = (payload) => {
  Promise.resolve()
    .then(() => sendOtpEmail(payload))
    .catch((error) => {
      console.error('[otp-email] Background send failed:', error.message);
      if (/ECONNECTION|ETIMEDOUT|ENETUNREACH|EAUTH|Invalid login/i.test(String(error.message || ''))) {
        cachedTransporter = null;
      }
    });
};

module.exports = {
  sendOtpEmail,
  sendOtpEmailBackground,
  getMailConfig,
  getMailTransport,
  isOtpDevMode,
  assertMailReady,
};
