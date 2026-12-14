# Contributing to Bashper Khidmatuna

Thank you for your interest. This project is an emergency services directory
for Kandahar, Afghanistan. Data accuracy matters here: a wrong number can
delay help. Please keep that in mind in every change.

## Ways to help

- Report a wrong, closed, or missing service listing as a bug.
- Report a bug in the mobile app, the provider website, or the admin dashboard.
- Improve translations (English, Pashto, Dari).
- Improve accessibility, performance, or code quality.
- Send documentation fixes.

## Reporting a bug

Open an issue at
<https://github.com/ahmadsabirhimmat/bashper-khidmatuna/issues> and include:

- What you expected.
- What happened.
- Steps to reproduce.
- Which app: mobile, provider, admin, or backend.
- Screenshots or log lines, with secrets removed.

For a security problem, do not open an issue. Follow [SECURITY.md](SECURITY.md).

## Development workflow

1. Fork the repository and clone your fork.
2. Create a branch from `main`:

   ```bash
   git checkout -b fix/provider-form-validation
   ```

3. Make your change. Keep the diff small and focused on one topic.
4. Test your change locally. See the setup steps in [README.md](README.md).
5. Run the checks that apply:

   ```bash
   cd admin && npm run lint && npm run build
   cd ../provider && npm run lint && npm run build
   cd ../mobileProject && npm run lint
   ```

6. Commit with a clear message. Use the imperative mood:

   ```text
   fix(provider): reject phone numbers shorter than 8 digits
   ```

7. Push to your fork and open a pull request against `main`.

## Pull request rules

- Explain the problem and the fix in the description.
- Link the related issue, if there is one.
- Do not commit `.env` files, keys, tokens, or database connection strings.
- Do not add a dependency without a clear reason.
- Do not change the public API contract, the database schema, or the
  authentication flow without discussing it in an issue first.
- Keep the three applications consistent. If a change affects a shared
  field such as `serviceType` or `district`, update the backend data files
  first: `backend/data/serviceTypes.js`.

## Code style

- The backend uses CommonJS (`require`) and two-space indentation.
- The admin and provider apps use ES modules and React function components.
- The mobile app uses TypeScript and Expo Router.
- Match the style of the file you edit. Do not reformat whole files.

## Translations

- Mobile phrases live in `mobileProject/src/utils/constants.ts`
  (the `translations` object).
- Admin phrases live in `admin/src/i18n/messages.js`.
- Provider phrases use `translate(en, ps, dr)` in the pages.
- Legal text lives in MongoDB and is edited from the admin dashboard.

## Service data

- Service types and Kandahar districts are defined once in
  `backend/data/serviceTypes.js`.
- Emergency hotlines (119 and 102) are defined in
  `backend/data/criticalContacts.js` and in
  `mobileProject/src/utils/constants.ts` for offline use.

## Questions

Open an issue with the `question` label, or write to
<bashperkhidmatuna@gmail.com>.
