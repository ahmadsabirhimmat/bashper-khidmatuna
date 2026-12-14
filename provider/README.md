# Provider website

The website where a service provider (hospital, clinic, pharmacy, police
station, NGO, rescue team) submits and keeps its directory listing current.

Part of the [Bashper Khidmatuna](../README.md) project. Read the root README for
the full setup, architecture, and API reference.

## What it does

- Sign up, sign in, email verification, and password reset.
- Google sign-in.
- List the provider's own listings with their status (pending, approved,
  rejected).
- Create, edit, and delete a listing, with an optional photo (images only,
  5 MB).
- Profile page.
- About, contact, privacy, and terms pages.
- Static pages for Google Play: `/privacy`, `/terms`, `/delete-account`.

A new listing is always saved as **pending**. It appears in the citizen app
only after an administrator approves it. A provider cannot approve anything and
cannot open another provider's listing.

## Stack

React 19, Vite 7, React Router 7, Tailwind CSS 4 with `@tailwindcss/vite`,
ESLint 9.

## Run it

```bash
cp .env.example .env
npm install
npm run dev
```

Open <http://localhost:5176>. The API must run on port 4000.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server on port 5176 |
| `npm run build` | Production build into `dist/`, then copy the static legal pages |
| `npm run preview` | Serve the build locally on port 4176 |
| `npm run lint` | ESLint |

This site has no dev proxy. It calls `VITE_API_URL` directly.

## Environment

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | API origin. Defaults to `http://localhost:4000` in dev |
| `VITE_DEV_SERVER_PORT` | Dev port, default 5176 |
| `VITE_PREVIEW_PORT` | Preview port, default 4176 |

The session token is kept in `localStorage` under the `ec_auth_*` keys.

Deployment: a static Render service, defined in `../render.yaml`.
