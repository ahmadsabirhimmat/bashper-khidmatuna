# Security Policy

## Supported versions

Only the current `main` branch is supported. The project has no released
version tags, so security fixes land on `main`.

## Reporting a vulnerability

Do not open a public issue for a security problem.

Send a private report to <bashperkhidmatuna@gmail.com> with:

- A description of the problem.
- Steps to reproduce it.
- The affected part: mobile app, provider website, admin dashboard, or API.
- The possible impact.

Please give the maintainer a reasonable time to fix the problem before you
publish it.

## Security model (as implemented)

- **Passwords** are hashed with bcrypt (`backend/models/User.js`, 8 rounds).
- **Login** is two steps: password check, then a six-digit email code (OTP).
  The OTP is stored as a SHA-256 hash and expires after 10 minutes, with a
  maximum of 5 attempts.
- **Sessions** use a JSON Web Token signed with `JWT_SECRET`. The payload holds
  only the user id and role.
- **Roles** are re-read from MongoDB on every request, so a role change takes
  effect on the next request.
- **CSRF** protection requires an `X-CSRF-Token` header on every non-GET
  request. The token is an HMAC signed with `CSRF_SECRET` or `JWT_SECRET`.
- **Rate limits** apply per IP address in 15-minute windows: 400 general
  requests, 80 writes, 20 auth attempts, 12 OTP attempts, 80 CSRF tokens.
- **Uploads** accept images only, with a 5 MB limit, and are stored in MongoDB
  as binary data.
- **Secrets** are read from environment variables. `.env` files are ignored by
  Git.

## Known limitations

These are real limits of the current code. Please consider them before
deploying a fork:

1. **Session tokens do not expire.** `generateToken` signs the JWT without
   `expiresIn`. A stolen token stays valid until the user clears app data.
   There is no server-side token revocation.
2. **Browser sessions use `localStorage`.** The admin and provider sites keep
   the JWT in `localStorage`, so any cross-site scripting on those origins can
   read it.
3. **Content Security Policy is disabled** in Helmet on the API. This is safe
   for a JSON API, but it means the header is not a second line of defence.
4. **No automated dependency audit** runs in CI. There is no CI workflow in the
   repository yet.
5. **The public admin bootstrap uses `ADMIN_PASSWORD`.** It is read only when
   the first admin is created. Keep it out of source control and change the
   password after the first login.
6. **`OTP_DEV_MODE=true` prints codes to the server log.** Never enable it in
   production.

## Proposed hardening (reviewed, not implemented)

These two changes are reviewed and written down here, but the code is unchanged.
Both need the maintainer's approval before they land, because each one changes
behaviour that deployed clients depend on.

### 1. Session token expiry and revocation

Current state: `authController.generateToken` signs `{ id, role }` with no
`expiresIn`. A token works until the user clears app data. There is no server
side way to end a session, and no `POST /logout`.

Proposed, backward compatible, in three steps:

**Step 1 — add claims, do not enforce them.**

- Add `expiresIn` to the session token, for example 30 days.
- Add two claims: `v` (a token version number) and `iat`.
- Add `tokenVersion` to the `User` schema with `default: 0`.
- `authenticate` reads `payload.v` and compares it with `user.tokenVersion`.
  A missing claim counts as `0`. Old tokens without `v` keep working, so no
  user is signed out on deploy.

**Step 2 — make the client handle a 401.**

The admin site already clears its session on 401 (`admin/src/api/http.js`).
The provider site does not, and the mobile app shows an error. Both must return
the user to the sign-in screen before tokens start to expire, or users will be
stuck on a screen that cannot load data.

**Step 3 — enforce and add logout.**

- Cut the lifetime to 7 days, then check mobile and web crash reports.
- Add `POST /api/auth/logout` (new endpoint, no existing route changes) that
  increments `tokenVersion`. The current token and every other token for that
  account stop working on the next request.
- Add an admin control to bump `tokenVersion` for a suspended account.

Why this order: the claim, the client 401 handling, and the shorter lifetime
can ship without breaking an installed app. Enforcing a short lifetime before
the clients handle 401 would lock users out mid-session.

A refresh-token design is the longer-term answer. It adds a second secret and a
revocation table, so it is out of scope for this step.

### 2. Content Security Policy

Current state: `helmet({ contentSecurityPolicy: false })` in `backend/app.js`.
This is correct for the API, which returns JSON and images only. A CSP header
on a JSON response protects nothing, and turning it on risks blocking the photo
responses.

The pages that need a policy are the admin and provider single-page apps. They
are served by Render's static hosting, not by the API, so the policy belongs in
a response header on those sites (Render static site headers) or in a `<meta>`
tag in `admin/index.html` and `provider/index.html`.

Recommended policy for the admin and provider sites, where `API_ORIGIN` is the
public API host such as `https://bashperkhidmatuna-api.onrender.com`:

```text
default-src 'self';
script-src 'self';
style-src 'self' 'unsafe-inline';
img-src 'self' data: API_ORIGIN;
font-src 'self' data:;
connect-src 'self' API_ORIGIN;
object-src 'none';
base-uri 'self';
form-action 'self';
frame-ancestors 'none';
```

Why each line:

- `script-src 'self'`: Vite emits one bundled script. No inline script is used.
- `style-src 'unsafe-inline'`: React writes `style` attributes, and Tailwind 4
  loads a built file. The attribute case needs `'unsafe-inline'`.
- `img-src ... API_ORIGIN`: listing photos come from the API host. Bare
  `/uploads/...` paths resolve to `'self'` on the web apps, but the mobile app and
  older cached records can hold absolute API URLs.
- `connect-src ... API_ORIGIN`: every `fetch` goes to the API host.
- `form-action 'self'`: the sign-in forms post with `fetch`, not a form submit.
- Google sign-in opens a full-page redirect to `accounts.google.com` and comes
  back to the API. A top-level navigation is not limited by `connect-src`, so
  the policy does not need a Google entry.
- `frame-ancestors 'none'`: nothing should embed the dashboard.

Test it with the browser console open before enforcing. A wrong policy shows as
blocked-resource messages, and the usual first victim is a photo or the Google
button.

## If a secret is exposed

1. Rotate the secret at the provider: MongoDB password, `JWT_SECRET`,
   `CSRF_SECRET`, Gmail app password, Brevo or Resend key, Google client secret.
2. Remove the secret from the working tree and commit the fix.
3. Remember that a secret in Git history stays readable after you delete the
   file. Rotating the secret is the only real fix. Rewriting history does not
   revoke a leaked key.
