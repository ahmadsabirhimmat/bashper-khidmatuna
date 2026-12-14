# Admin dashboard

The web dashboard that the administrator uses to review service listings and
manage the Bashper Khidmatuna directory.

Part of the [Bashper Khidmatuna](../README.md) project. Read the root README for
the full setup, architecture, and API reference.

## What it does

- Sign in with password, email code, and Google. An admin account is created at
  API boot from `ADMIN_EMAIL` and `ADMIN_PASSWORD`; the public sign-up form
  cannot create one.
- **Overview**: directory metrics.
- **Providers**: review every listing and set it to approved, rejected, or
  pending.
- **Users**: list and delete mobile accounts.
- **Calls**: read the call log and clear it.
- **Critical contacts**: manage the always-available hotlines.
- **Site contact**: edit the support contact page.
- **Policy, Terms, Benawa**: edit the legal and university text in English,
  Pashto, and Dari.

## Stack

React 19, Vite 7, React Router 7, plain CSS, ESLint 9.

## Run it

```bash
cp .env.example .env
npm install
npm run dev
```

Open <http://localhost:5175>. The API must run on port 4000.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server on port 5175, proxies `/api` to port 4000 |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the build locally on port 4175 |
| `npm run lint` | ESLint |

## Environment

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | API origin. Defaults to `http://localhost:4000` in dev |
| `VITE_API_PROXY_TARGET` | Dev proxy target |
| `VITE_DISABLE_DEV_PROXY` | Set to `true` to disable the dev proxy |
| `VITE_DEV_SERVER_PORT` | Dev port, default 5175 |
| `VITE_PREVIEW_PORT` | Preview port, default 4175 |

The session token is kept in `localStorage` under the `bk_admin_*` keys. A
`401` response clears the session.

Deployment: a static Render service, defined in `../render.yaml`.
