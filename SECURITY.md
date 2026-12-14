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

## If a secret is exposed

1. Rotate the secret at the provider: MongoDB password, `JWT_SECRET`,
   `CSRF_SECRET`, Gmail app password, Brevo or Resend key, Google client secret.
2. Remove the secret from the working tree and commit the fix.
3. Remember that a secret in Git history stays readable after you delete the
   file. Rotating the secret is the only real fix. Rewriting history does not
   revoke a leaked key.
