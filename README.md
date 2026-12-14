# Bashper Khidmatuna

**Emergency and essential services directory for Afghanistan, starting with
Kandahar province.**

Bashper Khidmatuna helps people in Kandahar find and call the services they
need during an emergency: police, ambulance, hospitals, clinics, pharmacies,
fire and rescue teams, and aid organisations. Citizens use an Android app,
service providers submit their own listings through a website, and an
administrator approves every listing before citizens can see it.

Three user roles, one API, one database.

---

## Table of contents

- [Introduction](#introduction)
- [Project objectives](#project-objectives)
- [Features](#features)
- [Technology stack](#technology-stack)
- [Architecture](#architecture)
- [Repository structure](#repository-structure)
- [Screenshots](#screenshots)
- [Installation and setup](#installation-and-setup)
- [Testing and CI](#testing-and-ci)
- [Environment variables](#environment-variables)
- [API documentation](#api-documentation)
- [Security](#security)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)
- [Maintainer](#maintainer)
- [Project status](#project-status)

---

## Introduction

In an emergency, the first problem is often not the emergency itself. It is
finding a working phone number. In Kandahar, service numbers are spread across
paper lists, social media posts, and word of mouth. Some numbers are out of
date, some belong to closed clinics, and some are wrong.

Bashper Khidmatuna puts that information in one place:

- **Citizens** open the app, pick a category or search, and tap **Call now**.
  The call goes through the normal phone dialer. The app never records audio.
- **Service providers** (a hospital, a clinic, a pharmacy, a police station, an
  NGO) create an account and submit a listing with their name, phone number,
  district, and an optional photo.
- **The administrator** reviews each submission and approves or rejects it.
  A listing that is not approved never appears to a citizen.

The first version covers **Kandahar province**: 17 districts and 8 service
categories. The data model and the app are not limited to Kandahar, so other
provinces can be added later.

The app works in **English, Pashto, and Dari**. It ships the police (119) and
ambulance (102) numbers inside the app, so those two lines are available
without an internet connection and without signing in.

## Project objectives

1. Give people in Kandahar one trusted place to find emergency and essential
   service numbers.
2. Make sure the numbers are checked. A human administrator approves every
   listing, and approved listings record when they were last verified.
3. Keep the two most important numbers (119 and 102) available offline.
4. Let service providers keep their own listing current instead of waiting for
   someone else to update it.
5. Work in the languages people actually use: English, Pashto, and Dari.
6. Keep the running cost low, so the directory can stay free for citizens.

## Features

Every feature below exists in the source code. Planned work is listed in
[Project status](#project-status), not here.

### Customer mobile app (`mobileProject/`)

- Home screen with 8 service category tiles: police, ambulance, fire
  department, hospitals, pharmacies, clinics, NGOs and aid, search and rescue.
- Emergency block with **119** (police) and **102** (ambulance), usable without
  an account or an internet connection.
- Directory list per category, with district filter chips for the 17 Kandahar
  districts.
- Search by organisation name, local name, description, location, district, or
  phone number. The search waits 300 ms after typing and needs at least two
  characters.
- Contact detail screen with phone, alternate phone, district, availability,
  description, and photo.
- **Call now** opens the real phone dialer with `tel:`. The app also sends an
  optional call record to the API.
- Send SMS, copy the number, and share the contact with the Android share
  sheet.
- Favourites, stored on the device per account.
- "Sort by my location" reads the device location once, maps it to a district
  name, and moves listings from that district to the top. No map and no
  background location.
- Account creation, email verification, password sign-in, password reset, and
  Google sign-in.
- Profile edit for name and phone number. Email is fixed.
- Account deletion from inside the app.
- Light and dark theme.
- Three languages with a live language switch.
- Offline behaviour: the critical hotlines are bundled; the last directory
  response is cached, and the app falls back to the cache when a request fails.
- Pull-to-refresh on the directory screens.
- In-app update prompt when Google Play has a newer version.
- About screen with live directory counts (approved services, hospitals,
  pharmacies, districts covered, critical lines) and an emergency disclaimer.
- Privacy policy and terms of use pages.

### Provider website (`provider/`)

- Sign up, sign in, email verification, and password reset.
- Google sign-in.
- Dashboard list of the provider's own listings with status
  (pending, approved, rejected).
- Create a listing: organisation name in English and in Pashto/Dari, service
  type, phone, alternate phone, email, location, district, availability,
  description, and a photo.
- Edit a listing and remove or replace the photo.
- Delete a listing.
- Profile page.
- About, contact, privacy, and terms pages.
- Public static pages for Google Play: `/privacy`, `/terms`, and
  `/delete-account`.

### Admin dashboard (`admin/`)

- Admin sign-in with password, email code, and Google sign-in. An admin account
  cannot be created through the public sign-up form.
- Overview page with metrics.
- Provider review: list every listing, filter by status, service type, or
  search text, and set a listing to **approved**, **rejected**, or **pending**.
- Mobile user list with search and delete.
- Call log: who tapped which number, when, and from which district. The admin
  can clear the whole log.
- Critical contacts management (create, edit, delete the always-available
  hotlines).
- Support contact page editor.
- Content management for privacy policy, terms of use, and the Benawa
  University text, in all three languages.
- Language switch (English, Pashto, Dari) and light and dark theme.

### Backend and API (`backend/`)

- REST JSON API on Express 5.
- Eight route groups: auth, providers, directory, calls, users,
  critical contacts, policy, and site contact.
- Request validation with `express-validator` on every write route.
- Central error handler and a JSON 404 handler.
- Health check at `/health` that reports the mail transport without showing
  secrets.
- Photo upload with `multer` (images only, 5 MB limit), stored in MongoDB and
  served from `/uploads/:filename`.
- Seeded data at boot: the first admin account, the 119 and 102 hotlines, the
  default privacy policy, terms, Benawa text, and the support contact page.
- Three mail transports for the verification code: Brevo HTTPS, Resend HTTPS,
  and Gmail SMTP, plus a development mode that prints the code to the server
  log.

### Authentication and authorisation

- Password sign-in with bcrypt hashing.
- Two-step login: password, then a six-digit email code. No session token is
  issued before the code is verified.
- One code is valid for 10 minutes and allows 5 attempts. Codes are stored as
  SHA-256 hashes, never as plain digits.
- Password reset with a separate short-lived reset token (10 minutes). The
  reset token is not a login token.
- JSON Web Token sessions, signed with `JWT_SECRET`.
- Three roles: `admin`, `provider`, `beneficiary`.
- Role checks on the server (`authorizeRoles`) and on the client (the admin
  dashboard has a protected route).
- The same email address can hold one mobile account and one provider account.
  Uniqueness is on `email + role`.
- Google sign-in with two flows: a native ID token on Android, and a PKCE flow
  on the websites, so the Google client secret never reaches the browser.

### Data quality rules

- A new listing always starts as `pending`, unless an admin creates it.
- The citizen directory query always adds `status: approved`. A pending listing
  cannot be read even if someone guesses its id.
- Approval records the verification time (`lastVerifiedAt`).
- Service types and districts are enums, so a typo in a provider form is
  rejected instead of stored.

## Technology stack

### Mobile app

| Item | Technology |
| --- | --- |
| Framework | React Native 0.86 with Expo SDK 57 |
| Routing | Expo Router 57 (file-based routes in `app/`) |
| Language | TypeScript |
| UI and styling | NativeWind 4 with Tailwind CSS 3.4 |
| Icons | `@expo/vector-icons`, `expo-symbols` |
| Lists | `@shopify/flash-list` |
| Local storage | `@react-native-async-storage/async-storage` |
| Device features | `expo-location`, `expo-clipboard`, `expo-haptics`, `expo-linking` |
| Google sign-in | `@react-native-google-signin/google-signin` |
| Build and release | EAS Build (`mobileProject/eas.json`), Android App Bundle |

### Provider website

| Item | Technology |
| --- | --- |
| Framework | React 19 |
| Build tool | Vite 7 |
| Routing | React Router 7 |
| Styling | Tailwind CSS 4 with `@tailwindcss/vite` |
| Linting | ESLint 9 |

### Admin dashboard

| Item | Technology |
| --- | --- |
| Framework | React 19 |
| Build tool | Vite 7 |
| Routing | React Router 7 |
| Styling | Plain CSS (`admin/src/index.css`, `admin/src/App.css`) |
| Linting | ESLint 9 |

### Backend

| Item | Technology |
| --- | --- |
| Runtime | Node.js 20 |
| Framework | Express 5 |
| Database driver | Mongoose 8 |
| Authentication | `jsonwebtoken`, `bcryptjs` |
| Validation | `express-validator` |
| Security headers | `helmet` |
| CORS | `cors` |
| Rate limiting | `express-rate-limit` |
| Uploads | `multer` (memory storage) |
| Email | `nodemailer`, Brevo HTTPS API, Resend HTTPS API |
| Google verification | `google-auth-library` |
| Request logs | `morgan` |
| Dev reload | `nodemon` |

### Database

MongoDB, reached by the API only through `MONGO_URI`. The frontends never talk
to the database.

### Hosting

- API, admin dashboard, and provider website: **Render**, defined in
  `render.yaml`.
- Mobile app: **EAS Build** and **Google Play** (internal testing track).

## Architecture

The system has three front ends and one backend:

| Part | Responsibility |
| --- | --- |
| **Mobile app** | Citizen experience. Reads the approved directory, keeps offline copies, and opens the phone dialer. Requires a signed-in account to see the full directory. |
| **Provider website** | Service provider experience. Creates and edits that provider's own listings. A provider cannot approve anything and cannot see other providers' unpublished listings. |
| **Admin dashboard** | Operations. Reviews listings, manages mobile accounts, reads the call log, edits the hotline list and the legal text. |
| **API** | The only component that reads or writes MongoDB. Applies validation, rate limits, CSRF checks, authentication, and role checks. |
| **Database** | Stores accounts, listings, verification codes, call records, hotlines, and legal text. |

The admin and provider fronts are separate applications on purpose, so the
provider site never contains admin code.

```mermaid
flowchart TB
  subgraph Clients
    Mobile["Mobile app<br/>React Native + Expo"]
    ProviderWeb["Provider website<br/>React + Vite"]
    AdminWeb["Admin dashboard<br/>React + Vite"]
  end

  API["Express 5 API<br/>helmet, CORS, rate limits, CSRF"]
  Auth["Authentication and roles<br/>JWT, bcrypt, OTP"]
  Data["Mongoose models"]
  DB[("MongoDB")]

  Google["Google Identity"]
  Mail["OTP email<br/>Brevo / Resend / Gmail"]
  Dialer["Phone dialer<br/>tel:"]

  Mobile -->|"HTTPS + JSON"| API
  ProviderWeb -->|"HTTPS + JSON"| API
  AdminWeb -->|"HTTPS + JSON"| API

  API --> Auth
  API --> Data
  Data --> DB

  Mobile -->|"ID token"| Google
  ProviderWeb -->|"PKCE"| Google
  AdminWeb -->|"PKCE"| Google
  API -->|"verify"| Google
  API -->|"send code"| Mail
  Mobile --> Dialer
```

### Request path

1. A screen in one of the three apps calls a small `apiRequest` helper
   (`mobileProject/src/services/api.ts`, `admin/src/api/http.js`,
   `provider/src/api/http.js`).
2. The helper adds `Authorization: Bearer <token>` and, for writes,
   `X-CSRF-Token`.
3. Express runs the global middleware: Helmet, CORS, JSON body parsing, the
   general rate limiter, the CSRF check, and the write rate limiter.
4. The route applies `authenticate` and, where needed, `authorizeRoles`.
5. Validation runs with `express-validator`.
6. The controller uses a Mongoose model to read or write MongoDB.
7. The controller returns JSON.

### Data model

| Collection | Model | Holds |
| --- | --- | --- |
| `users` | `User` | Accounts for the three roles, password hash, status |
| `providerprofiles` | `ProviderProfile` | Service listings, approval status, photo bytes |
| `emailotps` | `EmailOtp` | Hashed verification codes with a TTL index |
| `callevents` | `CallEvent` | "Someone tapped Call on this number" records |
| `criticalcontacts` | `CriticalContact` | Always-available hotlines such as 119 and 102 |
| `policies` | `Policy` | Privacy policy, terms, Benawa text in three languages |
| `sitecontacts` | `SiteContact` | Support contact block |

The photo binary data (`imageData`) is excluded from every list response by a
Mongoose transform, so list payloads stay small.

## Repository structure

```text
bashper-khidmatuna/
├── mobileProject/              Expo mobile app (citizens)
│   ├── app/                    File-based routes
│   │   ├── (tabs)/             Home, Search, Saved, Profile tabs
│   │   ├── auth/               Login, signup, OTP, password reset, Google
│   │   ├── category/[type].tsx Category list screen route
│   │   ├── contact/[id].tsx    Contact detail route
│   │   └── about.tsx, account.tsx, terms.tsx
│   ├── src/
│   │   ├── context/            AppContext: auth, directory, language, theme
│   │   ├── screens/            Screen components
│   │   ├── components/         Shared UI components
│   │   ├── navigation/         Stack and tab navigators
│   │   ├── services/           API, auth, calls, native Google sign-in
│   │   ├── utils/              constants.ts (categories, i18n, hotlines), helpers.ts
│   │   └── theme/              Theme and safe-area helpers
│   ├── assets/                 Icons, splash, images
│   ├── play-store/             Play Store icon and feature graphic
│   ├── app.json                Expo configuration
│   └── eas.json                EAS build and submit profiles
│
├── provider/                   Provider website (service providers)
│   ├── src/
│   │   ├── pages/              Home, AddContact, ViewContact, EditContact,
│   │   │                       SignUp, Login, Otp, Profile, About, Contact,
│   │   │                       Privacy, Terms, DeleteAccount
│   │   ├── components/         Layout, header, footer, form inputs
│   │   ├── api/                HTTP helper and endpoint modules
│   │   ├── context/            Auth, language, theme
│   │   └── utils/              Form building, image checks, session storage
│   ├── public/                 Static privacy, terms, delete-account pages
│   └── scripts/                Post-build copy for the static legal pages
│
├── admin/                      Admin dashboard (administrator)
│   ├── src/
│   │   ├── pages/              Login, Otp, ForgotPassword, Overview, Providers,
│   │   │                       Users, Calls, CriticalContacts, SiteContact,
│   │   │                       Policy, Terms, Benawa
│   │   ├── components/         Layout, sidebar, table, guards, badges
│   │   ├── api/                HTTP helper and endpoint modules
│   │   ├── context/            Auth, language, theme
│   │   └── i18n/               English, Pashto, Dari messages
│   └── public/                 Static assets
│
├── backend/                    Express API
│   ├── index.js                App setup, middleware order, boot sequence
│   ├── config/db.js            Mongoose connection
│   ├── routes/                 Eight route groups
│   ├── controllers/            Request handlers
│   ├── models/                 Mongoose schemas
│   ├── middleware/             Auth, CSRF, rate limits, upload, errors
│   ├── utils/                  Email, Google OAuth, admin bootstrap, hotlines
│   ├── data/                   Service types, districts, categories, hotlines
│   ├── scripts/upsertAdmin.js  Create or update an admin account
│   └── uploads/                Legacy photo folder (new photos live in MongoDB)
│
├── docs/screenshots/           App screenshots used in this README
├── fyp-diagrams/               Detailed architecture diagrams (PNG, SVG, Mermaid sources)
├── package.json                Root wrapper so Render can build from the repository root
├── render.yaml                 Render services for API, admin, and provider
├── .nvmrc                      Node 20
├── FYP_DEFENSE_DOCUMENTATION.md Detailed technical reference and code walkthrough
├── CONTRIBUTING.md
├── SECURITY.md
└── README.md
```

## Screenshots

Real screens from the Android app, used as the Google Play listing images:

| Profile and settings | Service categories |
| --- | --- |
| ![Profile screen](docs/screenshots/mobile-01.png) | ![Category screen](docs/screenshots/mobile-04.png) |

| Tabs | Search and filter |
| --- | --- |
| ![Second screen](docs/screenshots/mobile-02.png) | ![Third screen](docs/screenshots/mobile-03.png) |

More images: `docs/screenshots/mobile-05.png` and
`docs/screenshots/mobile-06.png`.

The provider website and the admin dashboard do not have screenshots in this
repository yet. To add them, put PNG files in `docs/screenshots/` and link them
here. The directory also holds the Play Store icon and feature graphic in
`mobileProject/play-store/`.

## Installation and setup

### Prerequisites

- **Node.js 20** (see `.nvmrc`). Node 18 is not tested.
- **npm** 10 or newer.
- **MongoDB** — a local server or a MongoDB Atlas cluster.
- **Expo Go** on a phone, or an Android emulator, to run the mobile app.
- Optional: an EAS account for Android builds, a Google Cloud project for
  Google sign-in, and a mail provider for real verification codes.

### 1. Clone

```bash
git clone https://github.com/ahmadsabirhimmat/bashper-khidmatuna.git
cd bashper-khidmatuna
```

### 2. Install dependencies

Each part has its own `package.json`. Install them separately:

```bash
cd backend  && npm install && cd ..
cd admin    && npm install && cd ..
cd provider && npm install && cd ..
cd mobileProject && npm install && cd ..
```

The root `package.json` is a wrapper for Render. `npm install` at the root runs
`npm install --prefix backend` and nothing else.

### 3. Configure the API

```bash
cp backend/.env.example backend/.env
```

Set at least `MONGO_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.
For local work set `OTP_DEV_MODE=true`; the verification code then appears in
the API terminal instead of an inbox. See
[Environment variables](#environment-variables).

### 4. Start the API

```bash
cd backend
npm run dev     # nodemon, reloads on change
# or
npm start       # plain node, no reload
```

The default port is **4000**. On first start the API creates the admin account,
the 119 and 102 hotlines, and the default legal pages.

Check it:

```bash
curl http://localhost:4000/health
```

### 5. Start the admin dashboard

```bash
cd admin
npm run dev
```

Open <http://localhost:5175>. Sign in with `ADMIN_EMAIL` and
`ADMIN_PASSWORD`, then enter the code from the API terminal.

### 6. Start the provider website

```bash
cd provider
npm run dev
```

Open <http://localhost:5176>. Sign up as a provider, then submit a listing.

### 7. Start the mobile app

Create `mobileProject/.env`:

```bash
cp mobileProject/.env.example mobileProject/.env
```

Set `EXPO_PUBLIC_API_URL` to your computer's LAN address, for example
`http://192.168.1.10:4000`. A phone cannot use `localhost`, because that means
the phone itself.

```bash
cd mobileProject
npm start        # then press "a" for Android, or scan the QR code
```

### Build commands

| Command | Directory | What it does |
| --- | --- | --- |
| `npm run dev` | `admin`, `provider` | Vite development server |
| `npm run build` | `admin` | Production build into `dist/` |
| `npm run build` | `provider` | Production build, then copy the static legal pages |
| `npm run preview` | `admin`, `provider` | Serve the built site locally |
| `npm run lint` | `admin`, `provider` | ESLint |
| `npm run lint` | `mobileProject` | `expo lint` |
| `npm start` | `mobileProject` | Expo development server |
| `npm run android` | `mobileProject` | Expo with the Android emulator |
| `npm run build:apk` | `mobileProject` | EAS build, preview profile (APK) |
| `npm run build:aab` | `mobileProject` | EAS build, production profile (AAB) |
| `npm run build:ios` | `mobileProject` | EAS build, production profile (iOS) |
| `npm start` | `backend` | Run the API |
| `npm run dev` | `backend` | Run the API with nodemon |

The backend has automated tests. See [Testing and CI](#testing-and-ci) for the
test commands and for the checks that currently report problems.

### Common setup problems

| Problem | Cause and fix |
| --- | --- |
| `Mongo connection error` and the API exits | `MONGO_URI` is wrong or MongoDB is not running |
| The API refuses to start with `JWT_SECRET must be a strong unique value` | `NODE_ENV=production` with the placeholder secret |
| No verification code arrives | Mail is not configured. Set `OTP_DEV_MODE=true` locally, or set a Brevo or Resend key |
| `Origin ... not allowed by CORS` | Add the site origin to `CLIENT_URL` in `backend/.env` |
| The phone cannot reach the API | Use the computer's LAN address in `EXPO_PUBLIC_API_URL`, not `localhost` |
| Photo upload returns 400 | The file is not an image, or it is larger than 5 MB |
| A new listing is not in the app | It is `pending`. Approve it in the admin dashboard |

## Testing and CI

### Backend tests

The backend uses the test runner built into Node.js (`node:test`). No test
framework is installed, so there is nothing extra to download.

```bash
cd backend
npm test          # run every test once
npm run test:watch # re-run on file change
npm run check     # parse every backend .js file with node --check
```

The tests start the real Express app from `backend/app.js` on a free random
port and call it over HTTP. They need **no MongoDB**, no network, and no
secrets, so they run the same on your computer and in CI.

What is covered:

| Test file | Checks |
| --- | --- |
| `tests/health.test.js` | `/health` status, mail transport values, `no-store` header, no secret in the response, `OTP_DEV_MODE` switching, `/` API index, JSON 404 |
| `tests/csrf.test.js` | Token shape and 2-hour lifetime, two tokens differ, a write without a token is rejected, a forged token is rejected, a valid token reaches validation |
| `tests/auth-validation.test.js` | Bad email, short password, bad Afghan phone number, `admin` role refused at signup, missing password, 5-digit and non-numeric OTP, unknown OTP purpose, short reset password |
| `tests/auth-middleware.test.js` | 401 on eight protected routes without a token, malformed token, token signed with the wrong secret, non-Bearer scheme |
| `tests/rate-limit.test.js` | The CSRF token limiter answers 429 after 80 requests |
| `tests/data.test.js` | 8 service types and 17 districts are unique, every type has a category, every category has English, Pashto, and Dari text, 119 and 102 exist |
| `tests/models.test.js` | Photo bytes never serialise, a new listing is `pending`, the status and role enums, the email + role unique index, password required only without Google, OTP TTL index |

The tests cannot cover a full sign-in. That flow needs MongoDB and a mail
provider, and the repository has no database fixture yet.

### Frontend and mobile checks

```bash
cd admin    && npm run build && npm run lint
cd provider && npm run build && npm run lint
cd mobileProject && npx expo config --type public
cd mobileProject && npx expo export --platform web   # real Metro bundle
cd mobileProject && npx tsc --noEmit                 # reports known errors, see below
cd mobileProject && npm run lint                     # reports known errors, see below
```

`expo config` validates `app.json`. `expo export` runs the real bundler, so a
broken import or a missing asset fails the build.

Known debt, reported but not blocking:

- `npx tsc --noEmit` in `mobileProject` reports 7 type errors. Two come from the
  OTP state type, two from an `onPress` handler that receives an event where a
  code string is expected, and one from a `translucent` prop that
  `expo-status-bar` no longer declares.
- `npm run lint` in `mobileProject` reports 18 errors, mostly the React
  Compiler rules `react-hooks/set-state-in-effect` and `react-hooks/refs`.
- `npm run lint` in `admin` reports 9 errors, and in `provider` 13 errors. Most
  are `react-refresh/only-export-components`, `react-hooks/set-state-in-effect`,
  and `process is not defined` in the Vite config files.

These are real issues. Fixing them changes component code, so they are on the
list below instead of in this change.

### CI workflow

`.github/workflows/ci.yml` runs on every push to `main` and on every pull
request. It uses Node.js 20 and needs no repository secrets.

| Job | Blocking | What it does |
| --- | --- | --- |
| `Backend tests` | Yes | `npm ci`, syntax check, `npm test` |
| `Admin build` | Yes | `npm ci`, `npm run build` |
| `Provider build` | Yes | `npm ci`, `npm run build` |
| `Mobile validation and bundle` | Yes | `npm ci`, `expo config`, `expo export --platform web` |
| `Advisory checks (not blocking)` | No | Lint in all three apps, `tsc` in the mobile app, `npm audit` in all four packages |

The advisory job keeps real problems visible without turning every pull request
red while the debt above is paid down. To make lint blocking, fix the reported
rules and move the step out of the `advisory` job.

CI requirements: Node.js 20, an `npm` lockfile in each package, and no database
service. If you add a test that needs MongoDB, add a service container to the
`backend` job first.

## Environment variables

Copy each `.env.example` file and fill in your own values. No real credential
belongs in the repository.

### `backend/.env`

| Variable | Required | Purpose |
| --- | --- | --- |
| `PORT` | No | API port. Default `3000`, examples use `4000` |
| `HOST` | No | Bind address. Production uses `0.0.0.0` |
| `NODE_ENV` | No | `development` or `production` |
| `MONGO_URI` | **Yes** | MongoDB connection string |
| `JWT_SECRET` | **Yes** | Signs session and reset tokens. Startup fails in production with the placeholder value |
| `CSRF_SECRET` | No | Separate HMAC key for CSRF tokens. Falls back to `JWT_SECRET` |
| `CLIENT_URL` | Production | Comma-separated browser origins for CORS |
| `ADMIN_EMAIL` | First boot | Email of the first admin account |
| `ADMIN_PASSWORD` | First boot | Password of the first admin. Used only on create |
| `ADMIN_FULL_NAME` | No | Admin display name. Default `Emergency Admin` |
| `ADMIN_PHONE` | No | Admin phone number. Default `N/A` |
| `OTP_DEV_MODE` | No | `true` prints codes to the log instead of sending email |
| `GMAIL_USER` | SMTP only | Gmail address used as the sender |
| `GMAIL_APP_PASSWORD` | SMTP only | Gmail app password, not the account password |
| `EMAIL_USER` | No | Fallback name for `GMAIL_USER` |
| `EMAIL_APP_PASSWORD` | No | Fallback name for `GMAIL_APP_PASSWORD` |
| `BREVO_API_KEY` | No | Brevo HTTPS API key. Highest priority transport |
| `RESEND_API_KEY` | No | Resend HTTPS API key |
| `MAIL_FROM` | No | Verified sender address for Brevo or Resend |
| `PUBLIC_API_URL` | No | Public API URL used to build absolute photo links |
| `RENDER_EXTERNAL_URL` | No | Set by Render. Also used for photo links and email hints |
| `GOOGLE_CLIENT_ID` | Google only | Web OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google only | Web OAuth client secret. Server only |
| `GOOGLE_ANDROID_CLIENT_ID` | Google only | Android client ID, accepted as a token audience |

Mail transport order: `OTP_DEV_MODE` → `BREVO_API_KEY` → `RESEND_API_KEY` →
Gmail SMTP. Render's free plan blocks outbound SMTP, so use Brevo or Resend
there.

### `admin/.env`

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | API origin the browser calls |
| `VITE_API_PROXY_TARGET` | Target for the dev-server `/api` proxy |
| `VITE_DISABLE_DEV_PROXY` | Set to `true` to skip the dev proxy |
| `VITE_DEV_SERVER_PORT` | Dev port. Default `5175` |
| `VITE_PREVIEW_PORT` | Preview port. Default `4175` |

### `provider/.env`

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | API origin the browser calls |
| `VITE_DEV_SERVER_PORT` | Dev port. Default `5176` |
| `VITE_PREVIEW_PORT` | Preview port. Default `4176` |

The provider site has no dev proxy. It calls `VITE_API_URL` directly.

### `mobileProject/.env`

| Variable | Purpose |
| --- | --- |
| `EXPO_PUBLIC_API_URL` | API origin. LAN address in development, HTTPS in release |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | Google web client ID for native sign-in |
| `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID` | Optional Android client ID |

Only `EXPO_PUBLIC_*` values reach the app bundle. Never put a client secret
there.

## API documentation

Base URL: `VITE_API_URL` or `EXPO_PUBLIC_API_URL`. Locally
`http://localhost:4000`.

All responses are JSON. Errors return `{ "message": "..." }`, and validation
errors return `{ "message": "...", "errors": [...] }`.

Send `Authorization: Bearer <token>` on protected routes. Send
`X-CSRF-Token: <token>` on every `POST`, `PUT`, `PATCH`, and `DELETE`. Get the
token from `GET /api/csrf-token`. A CSRF token is valid for 2 hours.

### Public endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/` | API index: service name, version, endpoint groups |
| `GET` | `/health` | Status, mail configured, mail transport, OTP dev mode |
| `GET` | `/api/csrf-token` | Issue a CSRF token |
| `GET` | `/api/directory/critical` | 119 and 102 hotlines. No token needed |
| `GET` | `/api/directory/about` | Directory counts by status, service type, and district |
| `GET` | `/api/policy` | Privacy policy |
| `GET` | `/api/policy/terms` | Terms of use |
| `GET` | `/api/policy/benawa` | Benawa University text |
| `GET` | `/api/site/contact` | Support contact block |
| `POST` | `/api/calls` | Record a call tap. Token optional |

### Authentication

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Create a `beneficiary` or `provider` account. Sends an email code. An `admin` role returns 403 |
| `POST` | `/api/auth/login` | Public | Check email and password, then send a code. No token yet |
| `POST` | `/api/auth/verify-otp` | Public | Verify the 6-digit code. Returns the session token |
| `POST` | `/api/auth/resend-otp` | Public | Send a new code for a pending flow |
| `POST` | `/api/auth/forgot-password` | Public | Send a reset code |
| `POST` | `/api/auth/reset-password` | Public | Set a new password with the reset token |
| `POST` | `/api/auth/google` | Public | Sign in with a Google ID token or a PKCE code |
| `POST` | `/api/auth/google/start` | Public | Start the PKCE flow. Returns the Google URL and a ticket |
| `GET` | `/api/auth/google/callback` | Public | Google redirect target |
| `GET` | `/api/auth/google/ticket/:ticketId` | Public | Poll the PKCE ticket for the session token |
| `GET` | `/api/auth/me` | Any role | Current user |
| `PATCH` `PUT` | `/api/auth/me` | Any role | Update name and phone |
| `DELETE` | `/api/auth/delete` | Any role | Delete the account, its listings, and its codes. Call records stay |

Example: start a sign-in.

```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"your-password","role":"beneficiary"}'
```

```json
{
  "requiresOtp": true,
  "purpose": "login",
  "email": "user@example.com",
  "message": "Verification code sent to your email"
}
```

Example: verify the code.

```bash
curl -X POST http://localhost:4000/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","code":"123456","purpose":"login","role":"beneficiary"}'
```

```json
{ "token": "<jwt>", "user": { "id": "...", "role": "beneficiary", "email": "user@example.com" } }
```

### Directory

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/directory/categories` | Any role | The 8 category definitions in three languages |
| `GET` | `/api/directory/districts` | Any role | The 17 Kandahar districts |
| `GET` | `/api/directory/contacts` | Any role | Approved listings plus the critical hotlines. Query: `category`, `serviceType`, `district`, `search`, `q`, `limit` (default 100, max 200) |
| `GET` | `/api/directory/contacts/:id` | Any role | One approved listing or one hotline |

### Provider listings

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/providers` | Admin | Every listing. Query: `status`, `serviceType`, `search` |
| `GET` | `/api/providers/mine` | Provider, admin | The caller's own listings |
| `GET` | `/api/providers/:id` | Owner, admin | One listing |
| `POST` | `/api/providers` | Provider, admin | Create a listing. `multipart/form-data` when a photo is attached. A provider's listing is forced to `pending` |
| `PUT` | `/api/providers/:id` | Owner, admin | Update a listing. `removeImage=true` deletes the photo |
| `DELETE` | `/api/providers/:id` | Owner, admin | Delete a listing, not the account |
| `PATCH` | `/api/providers/:id/status` | Admin | Set `approved`, `rejected`, or `pending` |

### Admin endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/users` | Mobile users. Query: `status`, `search` |
| `DELETE` | `/api/users/:id` | Delete a mobile user |
| `GET` | `/api/calls` | Call log. Query: `limit` (default 300, max 500) |
| `DELETE` | `/api/calls` | Clear the whole call log |
| `GET` | `/api/critical-contacts` | Hotlines, including hidden ones |
| `POST` `PUT` `DELETE` | `/api/critical-contacts`, `/api/critical-contacts/:id` | Manage hotlines |
| `PUT` | `/api/policy`, `/api/policy/terms`, `/api/policy/benawa` | Update legal text |
| `PUT` | `/api/site/contact` | Update the support contact block |

### Status codes

| Code | Meaning |
| --- | --- |
| `200` | Success |
| `201` | Listing created |
| `400` | Validation error or a bad flow step |
| `401` | Missing or invalid token, or wrong password |
| `403` | Wrong role, suspended account, or missing CSRF token |
| `404` | Not found |
| `409` | An account with this email and role already exists |
| `429` | Rate limit or too many OTP attempts |
| `500` | Server error |
| `503` | Mail is not configured, or Google sign-in is not configured |

## Security

- Passwords are hashed with bcrypt. The hash never leaves the database.
- Email codes are stored as SHA-256 hashes, expire after 10 minutes, and allow
  5 attempts.
- No session token is issued until the code is verified.
- JWT payload holds only the user id and role. The role is re-read from the
  database on every request.
- The Google client secret stays on the server. The browser uses PKCE.
- CSRF: HMAC-signed token in a header for every write.
- Rate limits on all traffic, writes, sign-in, OTP, and CSRF token requests.
- Helmet sets security headers. Content Security Policy is disabled because the
  API returns JSON, not pages.
- CORS uses an explicit allowlist in production. Requests with no `Origin`
  header (the mobile app) are allowed.
- Uploads: images only, 5 MB limit, stored in MongoDB.
- `Cache-Control: no-store` on API JSON, so a shared browser does not keep a
  copy of directory data.
- Validation of email, Afghan phone numbers, service type, district, and OTP
  length on the server.
- `.env` files are ignored by Git. Only `.env.example` files are committed.

Known limits are listed in [SECURITY.md](SECURITY.md). Two matter most:

1. Session tokens do not expire. A stolen token works until the user clears
   app data.
2. The web apps keep the token in `localStorage`.

## Deployment

`render.yaml` defines three Render services, all in the Singapore region:

| Service | Type | Source folder | Notes |
| --- | --- | --- | --- |
| `bashperkhidmatuna-api` | Web (Node) | `backend` | Build `npm install`, start `npm start`, health check `/health` |
| `bashperkhidmatuna-admin` | Static | `admin` | Build `npm install && npm run build`, publish `dist` |
| `bashperkhidmatuna-provider` | Static | `provider` | Same build, plus rewrite rules for the static legal pages |

`render.yaml` also sets `NODE_ENV=production`, `HOST=0.0.0.0`, and
`PUBLIC_API_URL`. Secrets are marked `sync: false`, which means Render asks for
them in the dashboard and never stores them in the file.

Steps:

1. Create a Render Blueprint from the repository. Render reads `render.yaml`.
2. Fill in the secret values: `MONGO_URI`, `JWT_SECRET`, `ADMIN_EMAIL`,
   `ADMIN_PASSWORD`, the mail keys, and the Google keys.
3. Set `CLIENT_URL` to the live admin and provider origins.
4. Confirm `GET /health` returns `status: ok` with a mail transport other than
   `none`.
5. Build the admin and provider sites once so `dist/` exists.

The static sites need the `dist/404.html` copy and the rewrite rules so that a
page reload on a client route still loads the app. Both Vite configs copy
`index.html` to `404.html` after the build.

### Mobile release

```bash
cd mobileProject
npm run build:aab     # production Android App Bundle
npm run build:apk     # internal test APK
```

`eas.json` sets `EXPO_PUBLIC_API_URL` for each profile and submits to the Google
Play **internal** track. Set the Google web client ID in `eas.json` or pass it
as an environment variable.

The app version is in `mobileProject/app.json` (`version` and `versionCode`).
Increase both for every store release.

### Production notes

- Set `OTP_DEV_MODE=false`. The API logs a warning if it is true in production.
- Use Brevo or Resend on Render's free plan. Gmail SMTP is blocked there.
- Render's disk is temporary. That is why photos are stored in MongoDB.
- Change the admin password after the first sign-in. The password in the
  environment is used only when the first admin is created.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md).

Short version:

1. Fork the repository.
2. Create a branch: `git checkout -b fix/short-description`.
3. Make a focused change and test it locally.
4. Run `npm run lint` and `npm run build` in the app you changed.
5. Open a pull request against `main` with a clear description.

Report a bug at
<https://github.com/ahmadsabirhimmat/bashper-khidmatuna/issues>.

Report a security problem privately. See [SECURITY.md](SECURITY.md).

## License

Bashper Khidmatuna is released under the [MIT License](LICENSE).

Copyright (c) 2026 Ahmad Sabir Himmat.

You may use, change, and share the code, including for commercial work, if you
keep the copyright notice and the license text. The software comes with no
warranty. See [LICENSE](LICENSE) for the full text.

## Maintainer

**Ahmad Sabir** (Ahmad Sabir Himmat) — original developer and current
maintainer.

- GitHub: [@ahmadsabirhimmat](https://github.com/ahmadsabirhimmat)
- Support: <bashperkhidmatuna@gmail.com>

Bashper Khidmatuna started as a final-year project at Benawa University and was
released on Google Play for internal testing.

## Project status

**Live, in limited use, maintained by one person.**

What is true today:

- The API, the admin dashboard, and the provider website run on Render.
- The Android app is built with EAS and released to Google Play's internal
  testing track.
- A small number of real users have used the app.
- Every listing in the directory was submitted by a provider and approved by
  the administrator.

What is not there yet:

- Lint and type checks report known errors in all three apps (see
  [Testing and CI](#testing-and-ci)). The CI build and the backend tests pass.
- No end-to-end test. Sign-in needs MongoDB and a mail provider.
- The directory data itself is not covered by the code license. Listing data
  belongs to the providers and the project.
- No screenshots for the web apps.
- No pagination. Lists use hard limits (100 to 500 rows).
- No push notifications, no maps, no offline street data. "Sort by my location"
  uses one location reading and a district name, not a map.
- Session tokens do not expire.
- The directory covers Kandahar only.
- One maintainer, so replies and fixes can take time.

The project is not an official government service. It does not replace 119 or
102. See the emergency disclaimer inside the app.
