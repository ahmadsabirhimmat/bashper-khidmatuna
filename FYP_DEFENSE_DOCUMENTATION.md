# Bashper Khidmatuna — FYP Defense Documentation

**Product:** Kandahar emergency-services directory (citizens call approved numbers; providers submit listings; admins approve them).  
**Apps:** Expo mobile (`mobileProject/`) · Vite admin (`admin/`) · Vite provider (`provider/`) · Express API (`backend/`) · MongoDB.  
**How to preview:** `Ctrl + Shift + V`. Architecture and data-flow **pictures** live in `fyp-diagrams/` (open `fyp-diagrams/index.html` or `fyp-diagrams/flows.html` in Chrome if Preview hides an image).

This file is the **single viva booklet**. Every filename and function named below was inspected in this repo. Do **not** claim Axios, Cloudinary, Formik, Redux, native `bcrypt`, `TermsScreen.tsx`, maps, chat, push notifications, admin self-signup, `.populate()`, a `backend/services/` folder, pagination UI, or a session JWT `expiresIn` — they are not how this project works.

| Night-before | Open this |
| --- | --- |
| **If JWT / API / middleware feel hard** | **[§0 Beginner panel playbook](#sec-00)** |
| 10-minute recap | [§22 Quick Revision Guide](#sec-22) |
| “Show me login” | [§23 Code Location Index](#sec-23) |
| Likely questions | [§21 Defense Questions](#sec-21) |
| Honest limits | [§20 Limitations](#sec-20) |
| First diagram | [§2 Architecture](#sec-02) |

---

## Contents

0. [Beginner panel playbook](#sec-00) — **start here** if you need plain-English explanations
1. [Project Overview](#sec-01)
2. [Architecture](#sec-02)
3. [Technology Stack](#sec-03)
4. [Directory Structure](#sec-04)
5. [Mobile Application](#sec-05)
6. [Admin Application](#sec-06)
7. [Provider Application](#sec-07)
8. [Backend](#sec-08)
9. [Database](#sec-09)
10. [Mongoose Schemas](#sec-10)
11. [API Documentation](#sec-11)
12. [Authentication](#sec-12)
13. [Authorization](#sec-13)
14. [Important Features](#sec-14)
15. [Complete Data Flows](#sec-15)
16. [Important Code](#sec-16)
17. [Security](#sec-17)
18. [Performance](#sec-18)
19. [Error Handling](#sec-19)
20. [Limitations](#sec-20)
21. [Defense Questions](#sec-21)
22. [Quick Revision Guide](#sec-22)
23. [Code Location Index](#sec-23)
24. [Glossary](#sec-24)

Older “Part 1 … Part 19” labels inside some paragraphs are the original study sequence. The **numbered headings** are the FYP outline the panel will recognize.

---

<a id="sec-00"></a>
## 0. Beginner panel playbook

This section is written for a **beginner** who must open the real folders in Cursor and explain the project out loud. Later sections use the same facts with more tables. If a word in §1–§24 is hard, come back here.

**How to use it in the room:** keep this file on one monitor (or print §0.11). On the other, open the project. When they say “show login”, follow the **Open this** column — do not scroll this whole booklet.

---

### 0.1 What you say in the first 90 seconds

Speak slowly:

> Bashper Khidmatuna is a Kandahar emergency **phone book**. Citizens use the **Android app** to find a hospital or police number and **call it with the real phone dialer**. A clinic or police station uses the **provider website** to submit their listing. I use the **admin website** to **approve** that listing. Until I approve it, the citizen **cannot** see it. All three apps talk to **one Node.js server**. That server is the only program that talks to **MongoDB**. The apps never open the database themselves.

Then point at the four folders (see §0.2). Then show **Diagram 1** in [§2](#sec-02) (`fyp-diagrams/01-high-level.png`).

---

### 0.2 The four folders (open these first)

In Cursor’s file tree, expand the project root. There are **four products**, not one website:

| Folder | Who uses it | What it is, in beginner words |
| --- | --- | --- |
| `mobileProject/` | Citizen (we call this role **beneficiary**) | A phone app built with **React Native + Expo**. Screens live in `src/screens/`. |
| `provider/` | Clinic / police / NGO staff | A **website** (React + Vite + Tailwind). Pages live in `src/pages/`. Dev port **5176**. |
| `admin/` | You / the administrator | Another **website** (React + Vite + CSS). Pages live in `src/pages/`. Dev port **5175**. |
| `backend/` | Nobody “uses” it in a browser as a UI | The **API server**. File `index.js` is the front door. Production URL: `https://bashperkhidmatuna-api.onrender.com` |

**Why three UIs instead of one?** Citizens need a Play Store app that can open `tel:` and work offline for 119/102. Providers and admins work in a browser. Admin must **not** be mixed into the provider site so a clinic cannot approve itself.

**Spoken line:** “Three frontends, one backend, one database.”

---

### 0.3 Restaurant analogy (frontend, backend, database)

If the panel says “explain architecture simply”:

| Restaurant | This project |
| --- | --- |
| Customer with a menu | Mobile / admin / provider **screens** (frontend) |
| Waiter who takes the order to the kitchen | **HTTP request** (`fetch`) |
| Kitchen | **Express** in `backend/` |
| Recipe book / fridge | **MongoDB** (data that survives restart) |
| Kitchen never lets customers into the fridge | Apps **never** use `MONGO_URI`. Only `backend/config/db.js` connects. |

The waiter carries a **ticket** (JSON). The kitchen answers with another ticket (JSON). That back-and-forth **is** the API.

---

### 0.4 Hard words in plain English (say these if they use the jargon)

Read this table until you can explain each row without looking.

| They say | You say |
| --- | --- |
| **Frontend** | The part the human sees: buttons and screens. |
| **Backend / server / API** | The Node program in `backend/` that receives URLs and returns JSON. |
| **REST** | A style: we use HTTP methods on URLs like `/api/auth/login`. We did not use GraphQL. |
| **HTTP** | The web protocol. Browser and phone already know it. |
| **GET** | “Please **read**.” Listing hospitals is GET. |
| **POST** | “Please **create**.” Register, login, new listing, call log. |
| **PATCH** | “Please **change a few fields**.” Admin approval is PATCH. |
| **PUT** | “Please **replace** this document.” Legal pages use PUT. |
| **DELETE** | “Please **remove**.” Delete listing or account. |
| **JSON** | Text that looks like `{ "email": "..." }`. Our API’s language. |
| **Endpoint / route** | One URL + method, e.g. `POST /api/auth/login`. Wired in `backend/routes/`. |
| **Controller** | The JavaScript function that does the work, e.g. `loginUser`. |
| **Middleware** | A function that runs **before** the controller (security checkpoint). If it fails, the controller never runs. |
| **Request (`req`)** | Incoming data: URL, headers, body. |
| **Response (`res`)** | What we send back: status code + JSON. |
| **Status 200** | OK. |
| **201** | Created (new listing, new call row). |
| **400** | The client sent a bad form (validation). |
| **401** | “I don’t know who you are” (missing/bad JWT). |
| **403** | “I know who you are, but you are not allowed” (wrong role, CSRF, suspended at login). |
| **404** | Not found. |
| **409** | Duplicate (email already registered for that role). |
| **429** | Too many tries (OTP attempts or rate limit). |
| **500** | Our server crashed that request. |
| **MongoDB** | The database program (collections of documents). |
| **Collection** | Like a table: `users`, `providerprofiles`, … |
| **Document** | One row, JSON-like, with `_id`. |
| **Schema / Mongoose model** | Our rules for a document (`backend/models/User.js`). |
| **Mongoose** | The Node library that talks to MongoDB. **Not** a second database. |
| **ObjectId** | Mongo’s 24-character id. Listing `owner` stores the user’s `_id`. |
| **`.populate()`** | A Mongoose join. **We do not use it.** Call logs copy the name at save time instead. |
| **`lean()`** | “Give me plain objects, faster.” Used on directory reads. |
| **Environment variable** | Secret/config outside code: `JWT_SECRET`, `MONGO_URI`. Files: `backend/.env`, `VITE_API_URL`, `EXPO_PUBLIC_API_URL`. |
| **`fetch`** | Built-in function that sends HTTP. **We do not use Axios.** |
| **Header** | Extra lines on a request. We send `Authorization` and sometimes `X-CSRF-Token`. |
| **Bearer token** | The word `Bearer` plus the JWT: `Authorization: Bearer eyJ...` |
| **JWT** | A signed string that means “this user id with this role already passed OTP (or Google).” Created by `generateToken`. |
| **Payload** | The inside of the JWT: `{ id, role }`. Anyone can *read* it; they cannot *fake* it without `JWT_SECRET`. |
| **Hash (bcrypt / SHA-256)** | One-way scramble. We **cannot** get the password or OTP digits back. That is **not** encryption (encryption can be reversed with a key). |
| **Salt** | Random extra input to bcrypt so two users with “Password1” do not get the same hash. We use **8 rounds** in `User.js`. |
| **OTP** | 6-digit email code. Stored as `codeHash`. Lives 10 minutes. 5 wrong tries then 429. |
| **Session** | In *this* project: the JWT sitting in phone/browser storage. There is **no** sessions collection in Mongo. |
| **CSRF** | Extra HMAC string so a hostile website cannot easily fire a POST using the user’s browser. **Not** login. We keep it in a **JavaScript variable**, not a login cookie. |
| **CORS** | Browser rule: only listed website origins may call the API from JavaScript. Phone apps are not browsers, so CORS is mainly for admin/provider. |
| **Rate limit** | Caps how many requests per 15 minutes (`backend/middleware/rateLimit.js`). |
| **Helmet** | Sets security HTTP headers. **Not** a login system. CSP is **off** in our `index.js`. |
| **Multer** | Reads an uploaded photo from `FormData` into RAM (`memoryStorage`), max 5 MB. |
| **`FormData`** | A request body that can hold a **file** plus text. JSON cannot hold a raw file the same way. |
| **Buffer / `imageData`** | The photo bytes saved **inside** the Mongo listing document (because Render’s disk is wiped on deploy). |
| **SPA** | Single-page website: React Router changes the URL without loading a new HTML file from the server. |
| **Vite** | Dev tool that runs the admin/provider websites and builds `dist/` for Render. |
| **Expo** | Tooling around React Native: permissions, splash, Play App Bundle (`eas.json`). |
| **Context (`AppContext`)** | One React object that many screens share (token, contacts, language). **Not Redux.** |
| **AsyncStorage / localStorage** | Small on-device key-value store. Phone vs browser. |
| **`tel:`** | A link that opens the **real phone app**. We do not record the voice call. |
| **PKCE** | Extra Google-login math so the **static websites** never hold `GOOGLE_CLIENT_SECRET`. The secret stays on the server. |
| **ID token** | Google’s signed card on the **Android** app (`googleNative.ts`), sent to `POST /api/auth/google`. |
| **TTL index** | Mongo can auto-delete `EmailOtp` when `expiresAt` passes (`expireAfterSeconds: 0`). |
| **Compound unique index** | `{ email, role }` unique. Same email **can** be a citizen **and** a provider. |
| **Denormalize** | Copy fields (caller name on `CallEvent`) so we do not join later. |
| **Proxy (admin Vite)** | In **dev**, the admin site can call `/api/...` on port 5175 and Vite forwards to port 4000. The **provider** site does **not** use this proxy — it calls `http://localhost:4000` (or `VITE_API_URL`) directly. |
| **Trust proxy** | In production `app.set('trust proxy', 1)` so rate limits see the real client IP behind Render. |
| **`0.0.0.0`** | Bind all network interfaces so Render’s `$PORT` is reachable. Required on Render. |
| **Ephemeral disk** | Render filesystem is temporary. That is **why photos live in Mongo**, not only in `backend/uploads/`. |

---

### 0.5 How the frontend talks to the backend (open code and speak)

**Always the same pattern.** Memorize it.

1. A **screen** (for example `LoginScreen.tsx` or `admin/src/pages/Login.jsx`) collects email and password.  
2. It calls a small function (`login` in `AppContext.tsx`, or `loginUser` in `admin/src/api/auth.js`).  
3. That function calls **`apiRequest`** / **`fetch`**.  
4. `apiRequest` builds a full URL, adds headers, sends the body, reads JSON.

**Open these three files and say one sentence each:**

| App | Open | You say |
| --- | --- | --- |
| Mobile | `mobileProject/src/services/api.ts` → `apiRequest` | “Every mobile HTTP call goes through `fetch` here. I add `Authorization: Bearer` plus `X-CSRF-Token` on POST.” |
| Admin | `admin/src/api/http.js` → `apiRequest` | “Same idea. Base URL is `VITE_API_URL` or localhost **4000**. On 401 I clear `bk_admin_token`.” |
| Provider | `provider/src/api/http.js` → `apiRequest` | “Same `fetch`. If the body is `FormData` I **delete** `Content-Type` so the browser sets the file boundary. 401 does **not** auto-logout here.” |

**Where is the server address?**

| App | Variable | File |
| --- | --- | --- |
| Mobile (dev) | Often a **LAN IP** such as `http://192.168.128.159:4000` | `mobileProject/src/utils/constants.ts` (`API_BASE_URL`) |
| Mobile (store) | `EXPO_PUBLIC_API_URL` or `https://bashperkhidmatuna-api.onrender.com` | same file |
| Admin / provider | `VITE_API_URL` or localhost 4000 / production Render | `http.js` |

**Panel trap:** “Why not `localhost` on the phone?”  
**Answer:** On the phone, `localhost` means **the phone itself**, not your PC. The phone must use the PC’s LAN IP while you develop.

**What a login request looks like (password step):**

```
POST https://bashperkhidmatuna-api.onrender.com/api/auth/login
Content-Type: application/json
X-CSRF-Token: <hmac string from GET /api/csrf-token>
Body: { "email": "...", "password": "...", "role": "beneficiary" }
```

**What comes back (not a JWT yet):**

```
{ "requiresOtp": true, "purpose": "login", "email": "...", "message": "Verification code sent to your email" }
```

**After OTP:**

```
POST /api/auth/verify-otp
Body: { "email", "code", "purpose", "role" }
Response: { "token": "<JWT>", "user": { "id", "role", ... } }
```

The phone then saves `bashper.token` in AsyncStorage (`persistAuthState` in `AppContext.tsx`).

**Later, loading hospitals:**

```
GET /api/directory/contacts?category=hospital
Authorization: Bearer <JWT>
```

GET does **not** need CSRF in our code (`SAFE_METHODS` includes GET).

---

### 0.6 How the backend talks to MongoDB (open code and speak)

**Open in this order:**

1. `backend/index.js` → bottom `startServer`  
   **Say:** “Before we listen on a port we `await connectDb()`, then we seed admin, legal pages, and 119/102 if missing.”

2. `backend/config/db.js`  
   **Say:** “`mongoose.connect(process.env.MONGO_URI, { autoIndex: true })`. If this fails, `process.exit(1)` — no HTTP server.”

3. Any model, e.g. `backend/models/User.js`  
   **Say:** “This schema is the shape. `mongoose.model('User', userSchema)` maps to collection `users`.”

4. A controller, e.g. `directoryController.js` `listDirectoryContacts`  
   **Say:** “The controller calls `ProviderProfile.find(filters).lean()`. That is the database query. Express then `res.json(...)` back to the app.”

**Picture to draw on the board:**

```
Screen  --fetch JSON-->  route file  -->  middleware  -->  controller
                                                              |
                                                         Model.find / create
                                                              |
                                                           MongoDB
```

**Seven collections (memorize):** `users`, `providerprofiles`, `callevents`, `emailotps`, `criticalcontacts`, `policies`, `sitecontacts`.

**There is no Favorites collection.** Stars live only on the phone (`bashper.favorites.<userId>`).

**There is no Services collection.** A “hospital” **is** a `ProviderProfile` with `serviceType: 'hospital'`.

---

### 0.7 Authentication from beginning to end (password)

**Open:** `backend/controllers/authController.js` functions `loginUser` then `verifyOtp` then `generateToken`.  
**Also open:** `backend/models/User.js` (`hashPassword`, `comparePassword`).  
**Also open:** `backend/middleware/authMiddleware.js` (`authenticate`).

**Story:**

1. **Register** (`registerUser`): validate name/email/Afghan phone/password ≥ 8. Role may be `beneficiary` or `provider` only. `admin` → **403**. Password is hashed in the `pre('save')` hook **before** Mongo sees it. User starts `status: 'pending'`, `emailVerified: false`. Then `issueOtp` emails a code.

2. **Login password** (`loginUser`): find user by **email + role**. `comparePassword` (bcrypt). If Google-only account (`googleId` and no password) → 400 “use Google”. If `suspended` → 403. If password OK → **still no JWT**. `issueOtp` with `purpose: 'login'`. Return `requiresOtp: true`.

3. **OTP** (`verifyOtp`): load `EmailOtp`. Check expiry (10 min). Check attempts (< 5). Compare `hashOtp(code)` to `codeHash` (SHA-256). On success, set `emailVerified`, set user `active`, **then** `generateToken(user._id, user.role)` — `jwt.sign({ id, role }, JWT_SECRET)` with **no `expiresIn`**.

4. **Client stores** the JWT (three different key names, same idea):
   - Mobile: `bashper.token`
   - Admin: `bk_admin_token`
   - Provider: `ec_auth_token`

5. **Every later protected GET/POST:** header `Authorization: Bearer …` → `authenticate` → `jwt.verify` → `User.findById(payload.id)` → `req.user` (password excluded with `.select('-password')`).

6. **Logout:** delete the stored token on the device. **There is no `POST /logout`.** The old JWT still works if stolen (honest limitation).

**Google (two doors, one `upsertGoogleUser`):**

| Client | How Google proves identity | Files |
| --- | --- | --- |
| Android (Play / custom build) | Native **ID token** | `googleNative.ts` → `POST /api/auth/google` |
| Admin / provider websites | **PKCE** ticket in RAM | `startGoogleLogin` + `googleOAuth.js` `Map` of tickets |

Expo Go **cannot** run native Google (`needs-native-build`). Demo with email+OTP if they only have Expo Go.

**Forgot password:** OTP `purpose: 'reset'` → `generateResetToken` with **`expiresIn: '10m'`** and `purpose: 'reset'`. That token is **not** a login. If the same email exists as both citizen and provider, `forgotPassword` asks them to reset **from that app** (400).

---

### 0.8 Authorization (after we know who you are)

**Analogy:** JWT is the **student ID**. Role is the **job**: citizen, provider, or admin.  
`authenticate` checks the ID. `authorizeRoles('admin')` checks the job.

**Open:** `authMiddleware.js` `authorizeRoles`.  
**Say:** “It reads `req.user.role` from **Mongo**, not from the JWT string. If I change a role in the database, the next request follows the new role even if the old token still verifies.”

**Open:** `backend/routes/providerRoutes.js`.  
**Say:** “PATCH `/:id/status` is admin only. Creating a listing is `provider` or `admin`.”

**Open:** `createProviderProfile`.  
**Say:** “A provider cannot set `approved`. The function forces `pending` unless the caller is admin.”

**Open:** `buildDirectoryFilters`.  
**Say:** “The citizen list **always** includes `status: 'approved'`. That is the safety rule.”

**401 vs 403 (they will ask):**

- No token on GET `/api/directory/contacts` → **401**  
- Provider token on GET `/api/users` → **403**  
- Guest **can** GET `/api/directory/critical` (119/102) with **no** token  

**Admin website extra lock:** `admin/src/components/auth/ProtectedRoute.jsx` — must have a token **and** `role === 'admin'`. The provider website has **no** `ProtectedRoute`; pages check `isAuthenticated` themselves.

---

### 0.9 Each major feature, beginning to end (speak while clicking)

#### A. Citizen sees hospitals and calls

1. Guest opens the app → `AppContext` `hydrate` loads AsyncStorage. **119/102** come from `CRITICAL_CONTACTS` in `constants.ts` even with no internet.  
2. Guest **cannot** load the full directory (`DirectoryAuthGate` / `loadContacts` without token only returns critical lines).  
3. Citizen registers or logs in → OTP → JWT.  
4. `loadContacts('hospital')` → `GET /api/directory/contacts?category=hospital` + Bearer.  
5. `listDirectoryContacts` → `buildDirectoryFilters` `{ status:'approved', serviceType:'hospital' }` → `ProviderProfile.find(...).lean()` + merge `criticalcontacts` in Node.  
6. Optional: `requestLocation` uses **expo-location**, reverse-geocodes to a **district name string**, then `sortContactsByLocation` **on the phone**. **This is not a map and not Mongo GPS.**  
7. Tap Call → `callContact` → `reportCallEvent` (`POST /api/calls`, errors ignored) → `openDialer` (`tel:`).

**Open:** `AppContext.tsx` `callContact` and `loadContacts`. Then `directoryController.js`. Then `callController.js`.

#### B. Provider submits a clinic

1. `provider/src/pages/SignUp.jsx` → `POST /api/auth/register` `{ role: 'provider' }` → OTP.  
2. `AddContact.jsx` → `buildProviderFormData` → `POST /api/providers` with **FormData** (text + photo).  
3. Route uses Multer then `createProviderProfile` → Mongo insert `status: 'pending'`.  
4. Provider Home shows it as pending. It is **invisible** on the phone until admin approves.

#### C. Admin approves

1. Admin cannot register. First admin is `ensureAdminUser` from `ADMIN_EMAIL` / `ADMIN_PASSWORD` at boot (or `scripts/upsertAdmin.js`).  
2. Admin login + OTP. `completeOtp` rejects non-admin.  
3. Providers page → PATCH `/api/providers/:id/status` `{ status: 'approved' }` → `reviewProviderStatus` sets `lastVerifiedAt`.  
4. Next citizen GET now includes that listing.

#### D. Search

`SearchScreen` waits **300 ms** after typing (debounce) and requires **2 characters**. Then `performSearch` → GET with `?search=`. Mongo `$regex`. Cap **200**. If the network fails, it searches the **cache** on the phone.

#### E. Favorites

`toggleFavorite` writes JSON to AsyncStorage keyed by **user id**. **No API.** Logout keeps those keys so they return after next login (`logout` only removes token, user, contacts cache).

#### F. Photo

Multer 5 MB → `applyUploadedImage` sets `imageUrl` like `/uploads/123.jpg` and `imageData` Buffer. Citizen `<Image>` loads `GET /uploads/123.jpg` → `serveProviderImage` (Mongo first, old disk file as fallback). `Cache-Control` 1 day. JSON APIs use `no-store`.

#### G. Languages (trilingual)

Not `i18next`. Mobile: `translations` object + `t(key)` in `AppContext`. Admin: `LanguageContext.jsx` + `messages.js`. Listings store `organizationName` and `organizationNameLocal`. Codes: `en`, `ps`, `dr`.

#### H. Legal / Play Store pages

`Policy` documents (`privacy-policy`, terms, Benawa). Provider host also has static `public/privacy.html` (Play wants a URL). Admin can edit CMS via PUT `/api/policy/...`.

#### I. Delete account

`DELETE /api/auth/delete` (`deleteAccount`): deletes that user, their OTPs, their listings and photos. **Does not delete `CallEvent` rows** (the admin call log can still show the copied name). Say this if they ask about GDPR-style wipe.

#### J. Copy / SMS / Share (easy to forget, they may tap it)

`helpers.ts`: `copyPhoneNumber` (expo-clipboard + haptics), `openSMS`, `shareContact`. These do **not** go through Mongo.

---

### 0.10 Extra panel questions this booklet used to under-explain

| Question | Honest answer from this repo |
| --- | --- |
| **Two different “pending”?** | **User.status** `pending` = has not finished OTP yet, then `active` / `suspended`. **ProviderProfile.status** `pending` = listing waiting for admin. Do not mix them. |
| **Is CSRF a cookie session?** | **No.** `GET /api/csrf-token` returns JSON. Clients keep it in a **variable** `csrfToken` and send header `X-CSRF-Token`. `csrf.js` HMAC, 2 hours. CORS `credentials: true` is set, but login is still JWT in storage, not a session cookie. |
| **Do you sort by GPS in Mongo?** | **No.** `listDirectoryContacts` sorts `updatedAt: -1`. Distance-ish order is **client** `sortContactsByLocation` after reverse geocode. |
| **Why photos in Mongo?** | Comment on `ProviderProfile.imageData`: Render disk is **ephemeral**. `index.js` still has `express.static` for leftover files; new uploads use memory + Mongo. |
| **Why `404.html` in admin/provider `vite.config.js`?** | `spa404Fallback` copies `index.html` → `404.html` so reloading `/providers` on Render static hosting still boots React. |
| **Why admin proxy but not provider?** | `admin/vite.config.js` proxies `/api` → port 4000 in dev. `provider/vite.config.js` has **no** proxy. |
| **Same Gmail on phone and provider site?** | Yes. Unique is **email + role**. Forgot-password must be started from the matching app if both exist. |
| **Google account without password?** | `loginUser` returns 400: use Continue with Google. |
| **Does deleting a user delete call history?** | **No.** |
| **What runs at API boot besides listen?** | `User.ensureEmailRoleIndex`, `ensureAdminUser`, `ensureSiteContact`, `ensurePolicy`, `ensureTerms`, `ensureBenawa`, `ensureCriticalContacts`. |
| **How does OTP email work on Render free?** | Gmail SMTP is often **blocked**. `emailService.js` prefers **Brevo** HTTPS, then Resend, then SMTP. `OTP_DEV_MODE=true` prints codes in logs (warns in production, does not exit). `/health` reports `mailTransport`. |
| **Rate limits?** | 15-minute windows: API 400, CSRF token 80, login 20, OTP 12, writes 80 (`rateLimit.js`). Auth/OTP limiters are on those routes extra. |
| **Why disable ETag and `Cache-Control: no-store`?** | So directory JSON is not cached by browsers/CDNs. Photos are allowed to cache 1 day. |
| **Afghan phone rule?** | express-validator and `isValidAfghanPhone`: starts with optional `+93` or `0`, then 8–15 digits/spaces/dashes. |
| **GET `/api/directory/districts`?** | Exists, JWT required. Mobile **chips use hardcoded** `KANDAHAR_DISTRICTS` in `constants.ts` — say “the endpoint exists; the UI does not call it.” |
| **`GET /health`?** | Public. Used by hosts (and admin health helper) to see if the API and mail config are up. |
| **Helmet CSP false?** | We turned Content-Security-Policy **off** so we do not break the SPAs/images. Helmet still sets other headers; CORP is `cross-origin` so photos load on admin/provider origins. |
| **Mobile timeout?** | `api.ts`: auth paths 45s, others 60s, then “Request timed out…”. |
| **Who is the developer contact in the app?** | `DEVELOPER_CONTACT` in `constants.ts` (shown on About). |

---

### 0.11 Viva file script (open, then say two sentences)

Do this order if they say “walk us through the code”:

1. **Root folders** — three apps, one API.  
2. `backend/index.js` — Helmet → CORS → JSON 10mb → `apiLimiter` → CSRF → `writeLimiter` → `/uploads` → eight `/api/...` routers → `notFound` / `errorHandler`.  
3. `backend/routes/authRoutes.js` — point at `POST /login` → `loginUser`.  
4. `authController.js` — `loginUser` (no JWT) / `verifyOtp` / `generateToken`.  
5. `models/User.js` — bcrypt salt 8, unique `{ email, role }`.  
6. `middleware/authMiddleware.js` — `authenticate` vs `authorizeRoles`.  
7. `providerController.js` — `createProviderProfile` pending, `reviewProviderStatus`.  
8. `directoryController.js` — `buildDirectoryFilters` always approved.  
9. `mobileProject/src/context/AppContext.tsx` — `loadContacts`, `callContact`, `persistAuthState`.  
10. `admin/src/components/auth/ProtectedRoute.jsx` — admin UI lock.

If they interrupt with a feature, jump using [§23](#sec-23).

---

### 0.12 CORS vs CSRF vs JWT (do not mix these three)

| Guard | Stops what? | File |
| --- | --- | --- |
| **JWT (`authenticate`)** | Strangers calling `/api/directory/contacts` without signing in | `authMiddleware.js` |
| **CORS** | A **website** on another origin using the browser to call our API | `index.js` `CLIENT_URL` list |
| **CSRF header** | A **logged-in browser** being tricked by another site into POST/PATCH/DELETE | `csrf.js` |

Mobile apps are not browsers, but they still send CSRF because they share the **same** API code path.

---

### 0.13 Hash vs encryption vs encoding (classic examiner trap)

| | Can we get the original back? | Used here for |
| --- | --- | --- |
| **Hash** (bcrypt, SHA-256) | **No** | Passwords, OTP digits |
| **Encryption** | Yes, with a key | **Not** how we store passwords |
| **Encoding** (Base64 JWT) | Yes, easily | JWT is encoded + **signed**, not encrypted. Do not put secrets in the payload. |

**Spoken line:** “I store a bcrypt hash of the password. Even I cannot read the user’s password from Mongo.”

---

### 0.14 What “the important code does” in one page

| File | Function | Does |
| --- | --- | --- |
| `index.js` | `startServer` | Connect Mongo, seed, listen `PORT` / `0.0.0.0` |
| `db.js` | `connectDb` | `mongoose.connect` |
| `User.js` | `hashPassword` / `comparePassword` | Hash and check password |
| `authController.js` | `registerUser` | Create user + OTP |
| `authController.js` | `loginUser` | Check password + OTP, **no** JWT |
| `authController.js` | `verifyOtp` | Check code, issue JWT |
| `authController.js` | `generateToken` | `{ id, role }`, no expiry |
| `authController.js` | `deleteAccount` | User + listings + OTPs, **not** calls |
| `authMiddleware.js` | `authenticate` | Bearer → `req.user` |
| `authMiddleware.js` | `authorizeRoles` | Role allow-list |
| `csrf.js` | `csrfProtection` | HMAC header on writes |
| `providerController.js` | `createProviderProfile` | Force pending |
| `providerController.js` | `reviewProviderStatus` | Admin approve/reject |
| `directoryController.js` | `buildDirectoryFilters` | Always `approved` |
| `directoryController.js` | `listDirectoryContacts` | Find + merge 119/102 |
| `callController.js` | `createCallEvent` | Log tap, optional `req.user` |
| `mediaController.js` | `serveProviderImage` | Bytes from Mongo |
| `AppContext.tsx` | `callContact` | Log then `tel:` |
| `AppContext.tsx` | `loadContacts` | Directory GET + cache + district sort |
| `AppContext.tsx` | `requestLocation` | GPS → district **string** |
| `http.js` / `api.ts` | `apiRequest` | `fetch` + JWT + CSRF |

More cards: [§16](#sec-16). Locations: [§23](#sec-23).

---

### 0.15 If your mind goes blank

Say only this:

> The phone, the provider site, and the admin site send JSON with `fetch` to Express. Express checks Helmet, CORS, rate limits, and CSRF, then JWT and roles. Controllers use Mongoose models. Listings start pending. The directory query is approved-only. Call is a log row plus the real dialer. I can open `loginUser`, `verifyOtp`, `createProviderProfile`, `buildDirectoryFilters`, and `callContact` to show it.

Then open those five names.

The deep chapters start at [§1](#sec-01). Terms: [§24](#sec-24). Night-before: [§22](#sec-22).

---

<a id="sec-01"></a>
## 1. Project Overview

> What the product is, who uses it, and what actually exists in the repo.

### Project in one sentence

**Bashper Khidmatuna is a trilingual Kandahar emergency-services directory in which citizens find and call approved services through the mobile app, providers submit service listings through a website, and administrators verify those listings through a separate dashboard.**

### The three users

| User | Application | Main responsibility |
| --- | --- | --- |
| Citizen / beneficiary | Mobile app | Find, save, and call approved emergency services |
| Service provider | Provider website | Submit and manage service listings |
| Administrator | Admin website | Approve listings and manage system data |

---

## Detailed Codebase Audit

Architecture pictures are in [§2](#sec-02). This inventory is what was actually inspected in the repo.

### 1.1 Inventory (what actually exists)

#### Mobile application — `mobileProject/`

Expo SDK 57 app (`package.json` name `bashper-khidmatuna`, Android/iOS id `af.bashper.khidmatuna`). File-based routes in `app/`; UI and logic in `src/`.

- **Screens:** `HomeScreen`, `SearchScreen`, `FavoritesScreen`, `ProfileScreen`, `LoginScreen`, `SignupScreen`, `OtpScreen`, `ForgotPasswordScreen`, `CategoryScreen`, `ContactScreen`, `AboutScreen`, `AccountScreen`, `PrivacyScreen`. There is **no** `TermsScreen.tsx` — `app/terms.tsx` renders `<PrivacyScreen kind="terms" />`.
- **Navigation:** Expo Router Stack (`AppNavigator.tsx`) + tabs Home / Search / Saved / Profile (`BottomTabNavigator.tsx`). `/` redirects to `/home`.
- **State:** one context, `src/context/AppContext.tsx` (auth, directory cache, favorites, language, theme, search, call).
- **HTTP:** `src/services/api.ts`, `auth.ts`, `calls.ts`. Native Google: `googleNative.ts`.

#### Admin application — `admin/`

Vite + React SPA (`admin/src/main.jsx`). Dev server default port **5175**. Production static site on Render.

- **Pages:** Login, Otp, ForgotPassword, Overview, Providers, Users, Calls, CriticalContacts, SiteContact, Policy, Terms, Benawa, NotFound.
- **Guard:** `ProtectedRoute.jsx` requires `role === 'admin'`.
- **HTTP:** `admin/src/api/http.js` + `auth.js`, `providers.js`, `users.js`, `calls.js`, `criticalContacts.js`, `site.js`, `health.js`.

#### Provider application — `provider/`

Vite + React + Tailwind SPA. Dev server default port **5176**. Also hosts Play legal HTML: `public/privacy.html`, `terms.html`, `delete-account.html`.

- **Pages:** Home, AddContact, ViewContact, EditContact, SignUp, Login, Otp, ForgotPassword, Profile, About, Contact, Privacy, Terms, DeleteAccount, ErrorPage.
- **HTTP:** `provider/src/api/http.js`, `auth.js`, `providers.js`, `about.js`, `site.js`.

#### Backend — `backend/`

Express 5 API, entry `backend/index.js`, `npm start` → `node index.js`. Local port from `.env.example` is **4000**. Production: https://bashperkhidmatuna-api.onrender.com

Mounted routers: `/api/auth`, `/api/providers`, `/api/directory`, `/api/site`, `/api/policy`, `/api/critical-contacts`, `/api/users`, `/api/calls`, plus `/health`, `/api/csrf-token`, `/uploads/:filename`.

#### Database / models — `backend/models/`

| Model file | Collection role |
| --- | --- |
| `User.js` | Accounts: `admin` / `provider` / `beneficiary` |
| `ProviderProfile.js` | Service listings (`pending` / `approved` / `rejected`) |
| `CriticalContact.js` | Always-on hotlines (119, 102, admin extras) |
| `CallEvent.js` | Dial metadata (no audio) |
| `EmailOtp.js` | Hashed 6-digit codes, 10-minute TTL |
| `Policy.js` | Privacy, terms, Benawa about (trilingual sections) |
| `SiteContact.js` | HQ contact page content |

Connection: `backend/config/db.js` → `mongoose.connect(process.env.MONGO_URI)`.

#### Configuration

| File | What it configures |
| --- | --- |
| `backend/.env.example` | `PORT`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, admin seed, mail, Google |
| `render.yaml` | Three Render services: API (Node), admin static, provider static |
| `mobileProject/app.json` | App name, package, splash, location permission, Play legal URLs |
| `mobileProject/eas.json` | EAS profiles; production AAB; `EXPO_PUBLIC_API_URL` |
| `admin/vite.config.js` | Port 5175, `/api` proxy to localhost:4000 |
| `provider/vite.config.js` | Port 5176 |

#### Authentication

- **Password:** bcrypt in `User.js` `pre('save')`.
- **OTP:** `authController.issueOtp` / `verifyOtp`; SHA-256 `codeHash`; purposes `login` / `register` / `reset`.
- **JWT:** `generateToken(userId, role)` — payload `{ id, role }`, **no `expiresIn`**. Verified in `authMiddleware.authenticate`.
- **Google Android:** native ID token → `POST /api/auth/google` → `verifyGoogleIdToken`.
- **Google web (admin/provider):** PKCE ticket in `utils/googleOAuth.js` (`/google/start`, `/google/callback`, `/google/ticket/:id`).
- **Admin bootstrap:** `utils/ensureAdminUser.js` (cannot self-register as admin).

Session storage: AsyncStorage keys `bashper.token` / `bashper.user` (mobile); `localStorage` `bk_admin_*` (admin); `ec_auth_*` (provider).

#### API layer

REST JSON. Clients share the same pattern: `apiRequest` → optional CSRF fetch → `Authorization: Bearer` → parse JSON / throw on error.

Directory list is **JWT-protected**. Critical contacts and about overview are **public**. Provider create/update uses `multipart/form-data` when an image is attached.

#### Components (not exhaustive, but real)

- **Mobile:** `SearchBar`, `CategoryCard`, `ContactCard`, `DirectoryAuthGate`, `AppSplash`, `AppTabBar`, `GoogleSignInButton`, `Header`, `OtpCodeInput`, `PasswordInput`, …
- **Admin:** `Sidebar`, `TopBar`, `DashboardLayout`, `ProtectedRoute`, `StatusBadge`, `ProviderImage`, `MetricCard`, `GoogleSignInButton`, …
- **Provider:** `AppLayout`, `Header`, `Footer`, `GoogleSignInButton`, `LanguageSwitcher`, `PasswordInput`, `BenawaLogo`, …

#### Screens / pages

Listed above per app. Mobile routes live in `mobileProject/app/` and render `src/screens/*`. Web apps use React Router (`admin/src/App.jsx`, `provider/src/App.jsx`).

#### Hooks

| Hook | Where |
| --- | --- |
| `useAppContext` | `mobileProject/src/context/AppContext.tsx` |
| `usePullToRefresh` | `mobileProject/src/components/pullRefresh.ts` |
| `useSafeLayout` | `mobileProject/src/theme/safeLayout.ts` |
| `useAuthFieldFocus` | `mobileProject/src/components/AuthScreenLayout.tsx` |
| `useDesktopTable` | `admin/src/hooks/useDesktopTable.js` |
| `useGoogleLogin` | `provider/src/hooks/useGoogleLogin.js` |
| `useAuth` / `useLanguage` / `useTheme` | contexts in admin and provider |

There is **no** `mobileProject/src/hooks/` folder and no `i18next`. Mobile copy is the `translations` object in `constants.ts`.

#### Utilities

- **Backend:** `emailService.js`, `googleOAuth.js`, `ensureAdminUser.js`, `criticalContactsStore.js`.
- **Mobile:** `constants.ts` (categories, 119/102, i18n, storage keys), `helpers.ts` (dial, search filter, district sort, image URLs).
- **Admin:** `session.js`, `otp.js`, `googleAuth.js`.
- **Provider:** `authStorage.js`, `providerForm.js`, `imageValidation.js`, `otp.js`, `googleAuth.js`.

#### Middleware — `backend/middleware/`

| File | Role |
| --- | --- |
| `authMiddleware.js` | `authenticate`, `authorizeRoles`, `optionalAuthenticate` |
| `csrf.js` | HMAC CSRF on non-GET writes; 2-hour TTL |
| `rateLimit.js` | API / auth / OTP / write / CSRF-token limiters |
| `uploadMiddleware.js` | multer memory storage, 5 MB, image MIME filter |
| `errorMiddleware.js` | 404 `notFound`, 500 `errorHandler` |

Global order in `index.js`: Helmet → CORS → JSON → `apiLimiter` → `csrfProtection` → `writeLimiter` → routes → `notFound` → `errorHandler`.

#### Controllers — `backend/controllers/`

`authController`, `providerController`, `directoryController`, `callController`, `usersController`, `criticalContactController`, `policyController`, `siteContactController`, `mediaController`.

#### Routes — `backend/routes/`

`authRoutes`, `providerRoutes`, `directoryRoutes`, `callRoutes`, `usersRoutes`, `criticalContactRoutes`, `policyRoutes`, `siteRoutes`.

#### Services (client-side)

Mobile `src/services/*` is the only folder named “services”. Admin/provider equivalent is `src/api/*`. Backend has no `services/` folder; mail/OAuth live under `utils/`.

#### Validation

- **express-validator `body()`** on auth, provider, call, and critical-contact routes (phone regex, `serviceType` enum, Kandahar district enum, OTP 6 digits).
- **Mongoose enums** on `role`, `status`, `serviceType`.
- **Provider UI:** `imageValidation.js` before upload.
- **Mobile:** `isValidAfghanPhone` in `helpers.ts` for profile edit.

#### Error handling

Controllers return JSON `{ message }` with 4xx/5xx. Unhandled errors go to `errorHandler`. Clients throw `Error` with `.status`. Admin `http.js` clears session on 401. CSRF `code: 'CSRF'` triggers one retry after refreshing the token.

#### File / image upload

`upload.single('image')` on provider POST/PUT. `buildStoredImage` keeps a Buffer. `imageData` is stored on `ProviderProfile` (Render disk is ephemeral). `GET /uploads/:filename` → `serveProviderImage` (Mongo Buffer first, disk fallback).

#### Storage

| What | Where |
| --- | --- |
| Users, listings, OTPs, calls, policies | MongoDB |
| Listing photos | Mongo `imageData` (+ optional `/uploads` file) |
| Mobile session, cache, favorites, language, theme | AsyncStorage (`bashper.*`) |
| Admin/provider session | `localStorage` |
| Google OAuth tickets | **In-memory `Map`** in `googleOAuth.js` (lost on restart) |

#### Localization

English / Pashto / Dari (`en`, `ps`, `dr`).

- Mobile: `translations` in `constants.ts`; `t(key)` in `AppContext`.
- Admin: `admin/src/i18n/messages.js` + `LanguageContext.jsx`.
- Provider: `LanguageContext.jsx` + `translate(en, ps, dr)` inline.
- CMS: Policy / site contact documents store `{ en, ps, dr }` in Mongo.

#### Offline functionality

**Present, but limited — do not oversell.**

- `CRITICAL_CONTACTS` (119, 102) are bundled in `constants.ts` and shown on Home without login.
- Directory JSON cached in `bashper.contacts-cache`.
- Critical lines cached in `bashper.critical-contacts-v2`.
- `loadContacts` / `performSearch` fall back to cache if fetch fails; `isOffline` flag.
- Full provider directory from the API **requires login**. There is no SQLite / offline map.

#### Search

- Mobile Search tab: debounce 300 ms, minimum 2 characters (`SearchScreen.tsx`) → `performSearch` → `GET /api/directory/contacts?search=`.
- Server: regex on organization, local name, description, location, district, phone (`directoryController.js`).
- Admin Providers / Users / Calls pages pass a `search` query to their list APIs.
- Home search bar is a **Pressable** that navigates to Search (not an input).

#### Filtering

- Directory: `category` / `serviceType`, `district` (`buildDirectoryFilters`).
- Mobile: `selectedDistrict` in AsyncStorage; `filterContactsByDistrict` (critical contacts always pass).
- `sortContactsByLocation` boosts listings whose district matches reverse-geocoded `userDistrict`.
- Admin provider list: `status`, `serviceType`, `search` (`providerController.buildFilters`).
- Admin users list: beneficiaries only, optional `status` / `search`.

#### Pagination

**There is no page-number / skip pagination.** Lists use a **cap**:

- Directory contacts: `limit` query, default 100, max 200 (`MAX_LIMIT`).
- Call log: default 300, max 500.
- About page: 6 recent approved listings.

If asked “do you paginate?”, say: *hard limits, not pages*.

#### Emergency functionality

- SOS card on Home: tap 119 / 102 → `callContact` → `tel:` + optional `POST /api/calls`.
- `isCritical` flag; `sanitizeCriticalContacts` strips old fire/112 rows.
- Public `GET /api/directory/critical`.
- Disclaimer copy: not official government dispatch (`translations.emergencyDisclaimerBody` and policy defaults).

#### Other important features found

- Trilingual legal CMS (privacy, terms, Benawa) editable by admin.
- Account deletion (`DELETE /api/auth/delete`) removes user, OTPs, owned listings and photos.
- Same email allowed across roles (compound unique index `email + role`).
- Theme light/dark (mobile + both SPAs).
- Pull-to-refresh on several mobile screens.
- Health check `/health` (mail transport reported).
- Play Closed testing packaging via EAS production AAB.

---

---

<a id="sec-02"></a>
## 2. Architecture

> Show Diagram 1 first, then Diagram 7 (listing → approve → call). Pictures are in `fyp-diagrams/`.

> The diagrams below are **local pictures** (green boxes and arrows) saved in `fyp-diagrams/`. Press `Ctrl + Shift + V` to preview this file. If Preview still hides an image, open `fyp-diagrams/index.html` in Chrome.

## Diagram 1 — High-Level Architecture

This is the main architecture diagram to show first during your defense.

![High-level architecture](./fyp-diagrams/01-high-level.png)

<details>
<summary>Source (optional)</summary>

```mermaid
flowchart TB
  subgraph APPS["APPLICATIONS"]
    direction LR
    MOBILE["Mobile App<br/>React Native + Expo<br/>Beneficiary users"]
    ADMIN["Admin Website<br/>React + Vite<br/>Administrator"]
    PROVIDER["Provider Website<br/>React + Vite<br/>Service providers"]
  end

  API["REST API over HTTPS<br/>JSON requests and responses"]
  SERVER["Backend Server<br/>Node.js + Express 5"]
  MIDDLEWARE["Global Middleware<br/>Helmet - CORS - Rate Limits - CSRF"]
  ROUTES["Route Layer<br/>Auth - Directory - Providers - Calls<br/>Users - Policy - Site - Critical Contacts"]
  ACCESS["Authentication and Authorization<br/>JWT verification - Role checks - Ownership checks"]
  CONTROLLERS["Controller Layer<br/>Business rules and response handling"]
  MONGOOSE["Mongoose ODM<br/>Schemas - Validation - Database queries"]
  DATABASE[("MongoDB Database<br/>Users - Listings - OTPs - Calls<br/>Critical contacts - Policies")]

  MOBILE -->|"HTTPS + JSON"| API
  ADMIN -->|"HTTPS + JSON"| API
  PROVIDER -->|"HTTPS + JSON"| API
  API --> SERVER
  SERVER --> MIDDLEWARE
  MIDDLEWARE --> ROUTES
  ROUTES -->|"Protected routes"| ACCESS
  ROUTES -->|"Public routes"| CONTROLLERS
  ACCESS --> CONTROLLERS
  CONTROLLERS --> MONGOOSE
  MONGOOSE --> DATABASE

  classDef client fill:#064e3b,stroke:#34d399,color:#ecfdf5,stroke-width:2px,font-size:15px;
  classDef interface fill:#065f46,stroke:#6ee7b7,color:#ffffff,stroke-width:2px,font-size:16px;
  classDef backend fill:#0f3d32,stroke:#34d399,color:#ecfdf5,stroke-width:2px,font-size:15px;
  classDef security fill:#3f2f10,stroke:#fbbf24,color:#fef3c7,stroke-width:2px,font-size:15px;
  classDef data fill:#0c4a6e,stroke:#38bdf8,color:#f0f9ff,stroke-width:2px,font-size:15px;

  class MOBILE,ADMIN,PROVIDER client;
  class API interface;
  class SERVER,ROUTES,CONTROLLERS backend;
  class MIDDLEWARE,ACCESS security;
  class MONGOOSE,DATABASE data;
```

</details>

### How to explain Diagram 1

1. The project has **three separate frontends**, but all of them use the **same REST API**.
2. The frontends never connect directly to MongoDB.
3. Express receives each request and passes it through middleware.
4. The matched route applies authentication and role checks where required.
5. A controller performs the business logic.
6. The controller uses a Mongoose model to read or write MongoDB.
7. The result travels back as an HTTP JSON response.

> **Defense sentence:** “The applications are separated by user role, while the backend and database are shared so that authentication, validation, and business rules remain consistent.”

---

## Diagram 2 — Overall System Architecture

This diagram shows users, deployment, and external services—not only source-code layers.

![Overall system architecture](./fyp-diagrams/02-overall-system.png)

<details>
<summary>Source (optional)</summary>

```mermaid
flowchart TB
  subgraph PEOPLE["SYSTEM USERS"]
    direction LR
    CITIZEN["Citizen / Beneficiary"]
    PROVIDER_USER["Service Provider"]
    ADMIN_USER["Administrator"]
  end

  subgraph CLIENTS["CLIENT APPLICATIONS"]
    direction LR
    MOBILE_APP["Android Mobile App<br/>Expo SDK 57"]
    PROVIDER_APP["Provider Static Website<br/>React + Vite"]
    ADMIN_APP["Admin Static Website<br/>React + Vite"]
  end

  subgraph RENDER["RENDER DEPLOYMENT"]
    BACKEND["bashper-khidmatuna-api<br/>Node.js Web Service"]
    PROVIDER_HOST["Provider dist/"]
    ADMIN_HOST["Admin dist/"]
  end

  DB[("MongoDB<br/>MONGO_URI")]
  GOOGLE["Google Identity<br/>Native ID token + Web OAuth"]
  EMAIL["OTP Email<br/>Brevo / Resend / Gmail"]
  DIALER["Device Phone Dialer<br/>tel: link"]
  EAS["Expo EAS Build"]
  PLAY["Google Play<br/>Closed Testing"]

  CITIZEN --> MOBILE_APP
  PROVIDER_USER --> PROVIDER_APP
  ADMIN_USER --> ADMIN_APP

  PROVIDER_HOST -.->|"serves"| PROVIDER_APP
  ADMIN_HOST -.->|"serves"| ADMIN_APP
  MOBILE_APP -->|"REST API"| BACKEND
  PROVIDER_APP -->|"REST API"| BACKEND
  ADMIN_APP -->|"REST API"| BACKEND

  BACKEND -->|"Mongoose queries"| DB
  MOBILE_APP -->|"Choose Google account"| GOOGLE
  PROVIDER_APP -->|"OAuth redirect"| GOOGLE
  ADMIN_APP -->|"OAuth redirect"| GOOGLE
  BACKEND -->|"Verify token / exchange code"| GOOGLE
  BACKEND -->|"Send verification code"| EMAIL
  MOBILE_APP -->|"Call number"| DIALER

  EAS -->|"Build AAB"| PLAY
  PLAY -.->|"Distribute app"| MOBILE_APP

  classDef actor fill:#1f2937,stroke:#94a3b8,color:#f8fafc,stroke-width:2px;
  classDef app fill:#064e3b,stroke:#34d399,color:#ecfdf5,stroke-width:2px;
  classDef host fill:#0f3d32,stroke:#6ee7b7,color:#ecfdf5,stroke-width:2px;
  classDef external fill:#3f2f10,stroke:#fbbf24,color:#fef3c7,stroke-width:2px;
  classDef data fill:#0c4a6e,stroke:#38bdf8,color:#f0f9ff,stroke-width:2px;

  class CITIZEN,PROVIDER_USER,ADMIN_USER actor;
  class MOBILE_APP,PROVIDER_APP,ADMIN_APP app;
  class BACKEND,PROVIDER_HOST,ADMIN_HOST host;
  class GOOGLE,EMAIL,DIALER,EAS,PLAY external;
  class DB data;
```

</details>

### How to explain Diagram 2

- `render.yaml` deploys one Node.js API service and two static websites.
- EAS builds the Android App Bundle; Google Play distributes it to closed testers.
- MongoDB is reached through `MONGO_URI`; it is not stored inside the project folder.
- Google Identity handles Google sign-in. The backend verifies the returned identity.
- The email service sends OTP codes.
- Calling a number leaves the app and opens the phone's normal dialer.

---

## Diagram 3 — Backend Architecture

This diagram follows one request through `backend/index.js`, route middleware, controllers, utilities, models, and error handling.

![Backend architecture](./fyp-diagrams/03-backend.png)

<details>
<summary>Source (optional)</summary>

```mermaid
flowchart TB
  REQUEST["Incoming HTTP Request"]

  subgraph GLOBAL["GLOBAL EXPRESS PIPELINE - backend/index.js"]
    direction TB
    HELMET["1. Helmet security headers"]
    CORS["2. CORS origin checking"]
    BODY["3. JSON / URL-encoded body parsing"]
    API_LIMIT["4. General API rate limiter"]
    CSRF["5. CSRF protection<br/>skipped for GET, HEAD, OPTIONS"]
    WRITE_LIMIT["6. Write rate limiter"]
  end

  ROUTER["7. Express route matching"]
  ROUTE_LIST["authRoutes - directoryRoutes - providerRoutes - callRoutes<br/>usersRoutes - criticalContactRoutes - policyRoutes - siteRoutes"]
  PUBLIC{"Public or protected route?"}
  AUTH["authenticate<br/>Verify Bearer JWT and load User"]
  ROLE["authorizeRoles / ownership checks"]
  VALIDATE["express-validator<br/>Request validation"]
  UPLOAD["Optional multer image upload<br/>Provider POST / PUT only"]

  subgraph LOGIC["BUSINESS LOGIC"]
    CONTROLLER["Matching controller function"]
    UTILS["Utilities when required<br/>Email - Google OAuth - Critical seed"]
    MODEL["Mongoose model"]
  end

  DB[("MongoDB")]
  RESPONSE["JSON response<br/>HTTP status + data or message"]
  ERRORS["notFound / errorHandler"]

  REQUEST --> HELMET --> CORS --> BODY --> API_LIMIT --> CSRF --> WRITE_LIMIT --> ROUTER
  ROUTER -.-> ROUTE_LIST
  ROUTER --> PUBLIC
  PUBLIC -->|"Public"| VALIDATE
  PUBLIC -->|"Protected"| AUTH
  AUTH --> ROLE
  ROLE --> VALIDATE
  VALIDATE --> UPLOAD
  UPLOAD --> CONTROLLER
  CONTROLLER --> UTILS
  CONTROLLER --> MODEL
  MODEL --> DB
  DB --> CONTROLLER
  CONTROLLER --> RESPONSE
  ROUTER -->|"No route matched"| ERRORS
  CONTROLLER -->|"Unhandled error"| ERRORS
  ERRORS --> RESPONSE

  classDef input fill:#1f2937,stroke:#94a3b8,color:#ffffff,stroke-width:2px;
  classDef middleware fill:#3f2f10,stroke:#fbbf24,color:#fef3c7,stroke-width:2px;
  classDef route fill:#064e3b,stroke:#34d399,color:#ecfdf5,stroke-width:2px;
  classDef logic fill:#0f3d32,stroke:#6ee7b7,color:#ecfdf5,stroke-width:2px;
  classDef data fill:#0c4a6e,stroke:#38bdf8,color:#f0f9ff,stroke-width:2px;
  classDef error fill:#7f1d1d,stroke:#f87171,color:#fef2f2,stroke-width:2px;

  class REQUEST,RESPONSE input;
  class HELMET,CORS,BODY,API_LIMIT,CSRF,WRITE_LIMIT,AUTH,ROLE,VALIDATE,UPLOAD middleware;
  class ROUTER,ROUTE_LIST,PUBLIC route;
  class CONTROLLER,UTILS logic;
  class MODEL,DB data;
  class ERRORS error;
```

</details>

### How to explain Diagram 3

The middleware order is taken from `backend/index.js`. JWT is not applied globally because login, public policies, `/health`, and critical numbers must work without a session. Protected routes call `authenticate`; admin routes additionally call `authorizeRoles('admin')`. Provider routes also check ownership inside their controller.

---

## Diagram 4 — Database and Entity Relationships

This diagram contains the seven Mongoose models that actually exist in `backend/models/`.

![Database and entity relationships](./fyp-diagrams/04-database.png)

<details>
<summary>Source (optional)</summary>

```mermaid
flowchart TB
  DB[("MongoDB")]

  subgraph CORE["CORE COLLECTIONS"]
    direction LR
    USER["users<br/>User"]
    PROVIDER_PROFILE["providerprofiles<br/>ProviderProfile"]
    CRITICAL["criticalcontacts<br/>CriticalContact"]
    CALL["callevents<br/>CallEvent"]
  end

  subgraph SUPPORT["SUPPORTING COLLECTIONS"]
    direction LR
    OTP["emailotps<br/>EmailOtp"]
    POLICY["policies<br/>Policy"]
    SITE["sitecontacts<br/>SiteContact"]
  end

  DB --> USER
  DB --> PROVIDER_PROFILE
  DB --> CRITICAL
  DB --> CALL
  DB --> OTP
  DB --> POLICY
  DB --> SITE

  USER -->|"owner: ObjectId ref"| PROVIDER_PROFILE
  USER -.->|"caller: optional ObjectId ref"| CALL
  USER -.->|"Logical match by email + role<br/>and payload.userId"| OTP

  PROVIDER_PROFILE -.->|"Approved listings are returned<br/>with critical contacts"| CRITICAL

  classDef database fill:#0c4a6e,stroke:#38bdf8,color:#f0f9ff,stroke-width:3px,font-size:17px;
  classDef account fill:#312e81,stroke:#a5b4fc,color:#eef2ff,stroke-width:2px;
  classDef operational fill:#064e3b,stroke:#34d399,color:#ecfdf5,stroke-width:2px;
  classDef support fill:#3f2f10,stroke:#fbbf24,color:#fef3c7,stroke-width:2px;

  class DB database;
  class USER account;
  class PROVIDER_PROFILE,CRITICAL,CALL operational;
  class OTP,POLICY,SITE support;
```

</details>

### Relationship explanation

| Relationship | What exists in the schema |
| --- | --- |
| User → ProviderProfile | `ProviderProfile.owner` is a required `ObjectId` reference to `User` |
| User → CallEvent | `CallEvent.caller` is an optional `ObjectId`; guest calls use `null` |
| User → EmailOtp | Logical relation through `email`, `role`, and `payload.userId`; it is not declared as a Mongoose `ref` |
| CriticalContact | Independent from provider listings so 119 and 102 always exist |
| Policy / SiteContact | Independent CMS-style documents managed by administrators |

> Only the first two arrows are real Mongoose ObjectId references. The dashed arrows show logical relationships and are labeled as such.

---

## Diagram 5 — Authentication Flow

The project has three real sign-in paths: password + OTP, native Google on Android, and OAuth + PKCE ticket on the two websites.

![Authentication flow](./fyp-diagrams/05-authentication.png)

<details>
<summary>Source (optional)</summary>

```mermaid
flowchart TB
  START["User selects a sign-in method"]
  METHOD{"Which method?"}

  subgraph EMAIL_FLOW["EMAIL + PASSWORD + OTP"]
    direction TB
    LOGIN["POST /api/auth/login<br/>email + password + role"]
    PASSWORD["User.find + bcrypt.compare"]
    CREATE_OTP["Create 6-digit OTP<br/>Store SHA-256 hash - expires in 10 min"]
    SEND_OTP["Send OTP by email"]
    VERIFY_OTP["POST /api/auth/verify-otp"]
  end

  subgraph ANDROID_FLOW["ANDROID GOOGLE SIGN-IN"]
    direction TB
    GOOGLE_NATIVE["GoogleSignin.signIn"]
    ID_TOKEN["Receive Google ID token"]
    GOOGLE_API["POST /api/auth/google"]
    VERIFY_ID["OAuth2Client.verifyIdToken"]
  end

  subgraph WEB_FLOW["ADMIN / PROVIDER GOOGLE SIGN-IN"]
    direction TB
    GOOGLE_START["POST /api/auth/google/start"]
    TICKET["Create in-memory PKCE ticket"]
    GOOGLE_PAGE["Google authorization page"]
    CALLBACK["GET /api/auth/google/callback<br/>Exchange authorization code"]
    POLL["Website polls<br/>/api/auth/google/ticket/:id"]
  end

  UPSERT["Find, link, or create role-scoped User<br/>upsertGoogleUser"]
  JWT["Create JWT<br/>payload: id + role"]
  STORAGE{"Which client?"}
  MOBILE_STORE["Mobile AsyncStorage<br/>bashper.token + bashper.user"]
  ADMIN_STORE["Admin localStorage<br/>bk_admin_token + bk_admin_user"]
  PROVIDER_STORE["Provider localStorage<br/>ec_auth_token + ec_auth_user"]
  PROTECTED["Next protected request<br/>Authorization: Bearer JWT"]
  AUTH_MW["authenticate middleware<br/>jwt.verify + User.findById"]
  ALLOW["Request allowed"]
  DENY["401 invalid session<br/>or 403 wrong role"]

  START --> METHOD
  METHOD -->|"Email"| LOGIN
  LOGIN --> PASSWORD --> CREATE_OTP --> SEND_OTP --> VERIFY_OTP --> JWT

  METHOD -->|"Google on Android"| GOOGLE_NATIVE
  GOOGLE_NATIVE --> ID_TOKEN --> GOOGLE_API --> VERIFY_ID --> UPSERT --> JWT

  METHOD -->|"Google on a website"| GOOGLE_START
  GOOGLE_START --> TICKET --> GOOGLE_PAGE --> CALLBACK --> UPSERT
  CALLBACK --> POLL --> JWT

  JWT --> STORAGE
  STORAGE -->|"Mobile"| MOBILE_STORE
  STORAGE -->|"Admin"| ADMIN_STORE
  STORAGE -->|"Provider"| PROVIDER_STORE
  MOBILE_STORE --> PROTECTED
  ADMIN_STORE --> PROTECTED
  PROVIDER_STORE --> PROTECTED
  PROTECTED --> AUTH_MW
  AUTH_MW -->|"Valid user and role"| ALLOW
  AUTH_MW -->|"Invalid / suspended / forbidden"| DENY

  classDef start fill:#1f2937,stroke:#94a3b8,color:#ffffff,stroke-width:2px;
  classDef email fill:#0c4a6e,stroke:#38bdf8,color:#f0f9ff,stroke-width:2px;
  classDef google fill:#7c2d12,stroke:#fb923c,color:#fff7ed,stroke-width:2px;
  classDef security fill:#3f2f10,stroke:#fbbf24,color:#fef3c7,stroke-width:2px;
  classDef success fill:#064e3b,stroke:#34d399,color:#ecfdf5,stroke-width:2px;
  classDef failure fill:#7f1d1d,stroke:#f87171,color:#fef2f2,stroke-width:2px;

  class START,METHOD,STORAGE start;
  class LOGIN,PASSWORD,CREATE_OTP,SEND_OTP,VERIFY_OTP email;
  class GOOGLE_NATIVE,ID_TOKEN,GOOGLE_API,VERIFY_ID,GOOGLE_START,TICKET,GOOGLE_PAGE,CALLBACK,POLL google;
  class UPSERT,JWT,PROTECTED,AUTH_MW security;
  class MOBILE_STORE,ADMIN_STORE,PROVIDER_STORE,ALLOW success;
  class DENY failure;
```

</details>

### How to explain Diagram 5

- Correct password alone does **not** log in the user. `loginUser` sends OTP; `verifyOtp` creates the JWT.
- Android Google Sign-In sends an ID token directly to `/api/auth/google`.
- Admin/provider Google Sign-In uses a server-generated PKCE ticket because a static website must not contain the Google client secret.
- The JWT contains `id` and `role`. The normal session token currently has no time-based expiration.
- Reset-password tokens are separate and expire after 10 minutes.

---

## Diagram 6 — Typical API Request and Response Flow

This diagram shows a generic read or write from any of the three clients.

![Typical API request and response flow](./fyp-diagrams/06-api-flow.png)

<details>
<summary>Source (optional)</summary>

```mermaid
flowchart TB
  ACTION["1. User action in a screen or page"]
  CLIENT_API["2. Client API helper<br/>mobile apiRequest or web apiRequest"]
  METHOD{"3. Safe GET or data-changing request?"}
  CSRF_TOKEN["GET /api/csrf-token<br/>Required for POST, PUT, PATCH, DELETE"]
  HEADERS["4. Build HTTP request<br/>JSON or FormData + Bearer JWT + optional CSRF"]
  GLOBAL_MW["5. Express global middleware"]
  MATCH["6. Match route"]
  ROUTE_ACCESS{"7. Does route require authentication?"}
  AUTH["authenticate / authorizeRoles"]
  CONTROLLER["8. Controller executes business rule"]
  MODEL["9. Mongoose model query"]
  DB[("10. MongoDB")]
  RESULT["11. Query result"]
  JSON["12. Controller returns<br/>HTTP status + JSON"]
  PARSE["13. Client parses response<br/>or throws Error"]
  UI["14. UI state / cache updates"]

  ACTION --> CLIENT_API --> METHOD
  METHOD -->|"GET / HEAD / OPTIONS"| HEADERS
  METHOD -->|"POST / PUT / PATCH / DELETE"| CSRF_TOKEN
  CSRF_TOKEN --> HEADERS
  HEADERS --> GLOBAL_MW --> MATCH --> ROUTE_ACCESS
  ROUTE_ACCESS -->|"Yes"| AUTH --> CONTROLLER
  ROUTE_ACCESS -->|"No"| CONTROLLER
  CONTROLLER --> MODEL --> DB --> RESULT --> JSON --> PARSE --> UI

  classDef client fill:#064e3b,stroke:#34d399,color:#ecfdf5,stroke-width:2px;
  classDef decision fill:#3f2f10,stroke:#fbbf24,color:#fef3c7,stroke-width:2px;
  classDef backend fill:#0f3d32,stroke:#6ee7b7,color:#ecfdf5,stroke-width:2px;
  classDef data fill:#0c4a6e,stroke:#38bdf8,color:#f0f9ff,stroke-width:2px;

  class ACTION,CLIENT_API,HEADERS,PARSE,UI client;
  class METHOD,ROUTE_ACCESS,CSRF_TOKEN,AUTH decision;
  class GLOBAL_MW,MATCH,CONTROLLER,JSON backend;
  class MODEL,DB,RESULT data;
```

</details>

### Example from the real code

When the mobile app opens Hospitals, `AppContext.loadContacts('hospital')` calls:

```text
GET /api/directory/contacts?category=hospital
Authorization: Bearer <JWT>
```

`directoryRoutes` authenticates the user, `listDirectoryContacts` queries only `status: 'approved'`, merges critical contacts, and returns `EmergencyContact[]`. The mobile app saves the result in `bashper.contacts-cache`.

---

## Diagram 7 — Complete Feature Flow

### Feature: provider submits a listing, admin approves it, citizen sees and calls it

This feature demonstrates the full frontend → backend → database → frontend cycle.

![Complete feature flow](./fyp-diagrams/07-feature-flow.png)

<details>
<summary>Source (optional)</summary>

```mermaid
flowchart TB
  P1["1. Provider fills Add Contact form<br/>provider/src/pages/AddContact.jsx"]
  P2["2. buildProviderFormData<br/>Text fields + optional image"]
  P3["3. POST /api/providers<br/>Bearer provider JWT + CSRF"]
  P4["4. providerRoutes<br/>authenticate + provider/admin role + validation + multer"]
  P5["5. createProviderProfile<br/>For provider: status = pending"]
  DB_PENDING[("6. MongoDB saves<br/>ProviderProfile pending")]
  P6["7. Provider website receives 201<br/>Shows Await approval message"]

  A1["8. Admin opens Providers page<br/>GET /api/providers"]
  A2["9. Admin clicks Approve<br/>PATCH /api/providers/:id/status"]
  A3["10. reviewProviderStatus<br/>status = approved<br/>lastVerifiedAt = now"]
  DB_APPROVED[("11. MongoDB updates listing<br/>approved")]
  A4["12. Admin website receives<br/>updated approved listing"]

  M1["13. Citizen opens a category<br/>AppContext.loadContacts"]
  M2["14. GET /api/directory/contacts<br/>category + Bearer beneficiary JWT"]
  M3["15. listDirectoryContacts<br/>queries status = approved only"]
  DB_READ[("16. MongoDB returns<br/>approved listing")]
  M4["17. Mobile receives EmergencyContact[]<br/>and displays ContactCard"]
  M5["18. Citizen taps Call"]
  CALL["19. POST /api/calls<br/>then open tel: phone dialer"]
  CALL_DB[("20. CallEvent saved<br/>metadata only - no audio")]
  DIALER["Device phone dialer opens"]

  P1 --> P2 --> P3 --> P4 --> P5 --> DB_PENDING --> P6
  DB_PENDING --> A1 --> A2 --> A3 --> DB_APPROVED --> A4
  DB_APPROVED --> M1 --> M2 --> M3 --> DB_READ --> M4 --> M5 --> CALL
  CALL --> CALL_DB
  CALL --> DIALER

  classDef provider fill:#0c4a6e,stroke:#38bdf8,color:#f0f9ff,stroke-width:2px;
  classDef backend fill:#3f2f10,stroke:#fbbf24,color:#fef3c7,stroke-width:2px;
  classDef database fill:#312e81,stroke:#a5b4fc,color:#eef2ff,stroke-width:2px;
  classDef admin fill:#7c2d12,stroke:#fb923c,color:#fff7ed,stroke-width:2px;
  classDef mobile fill:#064e3b,stroke:#34d399,color:#ecfdf5,stroke-width:2px;

  class P1,P2,P6 provider;
  class P3,P4,P5,A2,A3,M2,M3,CALL backend;
  class DB_PENDING,DB_APPROVED,DB_READ,CALL_DB database;
  class A1,A4 admin;
  class M1,M4,M5,DIALER mobile;
```

</details>

### How to explain Diagram 7

The most important safety rule is in `createProviderProfile`: a provider submission starts as `pending`. Only the admin's `reviewProviderStatus` can change it to `approved`. The citizen directory uses `buildDirectoryFilters`, which always starts with `status: 'approved'`. Therefore, a pending or rejected number cannot appear in the mobile directory.

When the citizen taps Call, the app first attempts to save a `CallEvent`, then opens `tel:<number>`. The event contains metadata only; the project does not record the conversation.

---

<details>
<summary><strong>Technical appendix — earlier detailed diagram notes (optional)</strong></summary>

### Appendix A — Earlier high-level architecture notes

```mermaid
flowchart LR
  subgraph clients [Clients]
    M[Mobile App<br/>mobileProject Expo]
    A[Admin Website<br/>admin Vite SPA]
    P[Provider Website<br/>provider Vite SPA]
  end

  subgraph http [API / HTTP]
    H[HTTPS JSON<br/>Bearer JWT + X-CSRF-Token]
  end

  subgraph backend [Backend - backend/index.js]
    MW[Middleware<br/>Helmet CORS rate-limit CSRF]
    RT[Routes<br/>backend/routes]
    CTL[Controllers<br/>backend/controllers]
    AUTH[Authentication / Authorization<br/>authMiddleware JWT + roles]
  end

  subgraph data [Data]
    ODM[Mongoose models<br/>backend/models]
    DB[(MongoDB)]
  end

  M --> H
  A --> H
  P --> H
  H --> MW
  MW --> RT
  RT --> AUTH
  AUTH --> CTL
  CTL --> ODM
  ODM --> DB
```

**How to read this diagram:** Three UIs never talk to MongoDB themselves. They call one Express API over HTTPS. `index.js` runs Helmet, CORS, rate limits, and CSRF first. Each router in `backend/routes/` then applies JWT / role checks from `authMiddleware.js` where required. Controllers use Mongoose models; Mongoose is the only path into MongoDB. The mobile app is the citizen client; the provider site writes listings; the admin site changes `status` and other moderated data.

---

### 1.3 Overall system architecture

```mermaid
flowchart TB
  subgraph store [Distribution]
    Play[Google Play Closed testing<br/>EAS AAB]
  end

  subgraph hosted [Render - render.yaml]
    API[Web service bashper-khidmatuna-api<br/>Node backend]
    ADM[Static bashper-khidmatuna-admin]
    PRV[Static bashper-khidmatuna-provider]
  end

  subgraph ext [External]
    G[Google Identity]
    Mail[Email: Brevo / Resend / Gmail SMTP]
    Atlas[(MongoDB via MONGO_URI)]
  end

  Play --> M[Android Bashper Khidmatuna]
  M -->|REST| API
  ADM -->|REST| API
  PRV -->|REST| API
  API --> Atlas
  API --> G
  API --> Mail
  M --> G
```

Render Blueprint defines **three** services. The API binds `0.0.0.0:$PORT`. Admin and provider are static `dist/` folders with SPA rewrites. MongoDB is not hosted inside the repo; the URI is an environment variable. Google is used for Sign-In; mail is used only for OTP / reset codes.

---

### 1.4 Backend architecture

```mermaid
flowchart TB
  REQ[Incoming request]

  REQ --> H[helmet + cors + express.json]
  H --> RL[apiLimiter]
  RL --> CSRF[csrfProtection]
  CSRF --> WL[writeLimiter]

  WL --> R1["/api/auth - authRoutes"]
  WL --> R2["/api/directory - directoryRoutes"]
  WL --> R3["/api/providers - providerRoutes"]
  WL --> R4["/api/calls - callRoutes"]
  WL --> R5["/api/users - usersRoutes"]
  WL --> R6["/api/critical-contacts"]
  WL --> R7["/api/policy and /api/site"]
  WL --> U["GET /uploads/:filename"]

  R1 --> AM[authenticate / authorizeRoles<br/>when the route requires it]
  R2 --> AM
  R3 --> AM
  R4 --> AM
  R5 --> AM
  R6 --> AM
  R7 --> AM

  AM --> C[Matching controller function]
  R3 --> MUL[multer upload.single image]
  MUL --> C
  C --> M[(Mongoose)]
  C --> NF[notFound / errorHandler]
```

This matches `backend/index.js` middleware order and the eight `app.use('/api/...')` mounts. JWT is **not** global; public routes (login, CSRF token, `/directory/critical`, policy GET) skip `authenticate`. Provider writes also run `upload.single('image')` from `providerRoutes.js`.

---

### 1.5 Database / entity relationships

Mongoose, not SQL. Solid lines are real `ObjectId` refs in schemas. Dashed lines are lookups by `email` / `role` / `slug`, not foreign keys.

```mermaid
erDiagram
  User ||--o{ ProviderProfile : "owner"
  User ||--o{ CallEvent : "caller optional"
  User ||--o{ EmailOtp : "email + role + payload.userId"

  User {
    ObjectId _id
    string email
    string role
    string status
    string googleId
    string passwordHash
  }

  ProviderProfile {
    ObjectId _id
    ObjectId owner
    string serviceType
    string status
    string district
    Buffer imageData
  }

  CriticalContact {
    ObjectId _id
    string slug
    string phoneNumber
    string category
  }

  CallEvent {
    ObjectId _id
    ObjectId caller
    string phoneNumber
    string source
  }

  EmailOtp {
    ObjectId _id
    string email
    string purpose
    string codeHash
    date expiresAt
  }

  Policy {
    ObjectId _id
    string key
  }

  SiteContact {
    ObjectId _id
    string key
  }
```

**Relationships in code:**

- `ProviderProfile.owner` → `User` (`ref: 'User'`).
- `CallEvent.caller` → `User` (optional; guests can still create a row).
- Unique index on User: `(email, role)` and sparse `(googleId, role)`.
- `Policy.key` values used: `privacy-policy`, `terms-of-use`, `benawa-university`.
- `SiteContact.key`: `provider-contact`.
- `CriticalContact` is independent of providers so 119/102 survive an empty listings collection.

---

### 1.6 Authentication flow (email + OTP — all three apps)

Password success does **not** return a JWT. `loginUser` only issues OTP; `verifyOtp` issues the token.

```mermaid
sequenceDiagram
  participant UI as Client app
  participant API as Express /api/auth
  participant Mail as Email transport
  participant DB as MongoDB

  UI->>API: GET /api/csrf-token
  API-->>UI: csrfToken
  UI->>API: POST /api/auth/login email password role
  API->>DB: User.find + comparePassword
  API->>DB: EmailOtp.create hashed 6-digit code
  API->>Mail: send OTP
  API-->>UI: requiresOtp true
  UI->>API: POST /api/auth/verify-otp email code purpose role
  API->>DB: find OTP check hash attempts expiry
  API->>DB: set emailVerified active lastLoginAt
  API-->>UI: token + user JSON
  UI->>UI: store JWT AsyncStorage or localStorage
```

**Google (Android):** native `idToken` → `POST /api/auth/google` → `upsertGoogleUser` → JWT (no OTP).  
**Google (websites):** `POST /google/start` → Google redirect → `/google/callback` → SPA polls `/google/ticket/:id`.

---

### 1.7 Typical API request / response flow

Example: signed-in mobile user loads hospitals. Same HTTP helper pattern is used by admin `http.js` and provider `http.js`.

```mermaid
sequenceDiagram
  participant App as Mobile AppContext.loadContacts
  participant HTTP as api.ts apiRequest
  participant MW as Express middleware
  participant R as directoryRoutes
  participant C as directoryController
  participant DB as ProviderProfile + CriticalContact

  App->>HTTP: GET /api/directory/contacts?category=hospital
  HTTP->>HTTP: Authorization Bearer token
  HTTP->>MW: HTTPS request
  MW->>MW: Helmet CORS limiter CSRF skipped GET
  MW->>R: authenticate JWT
  R->>C: listDirectoryContacts
  C->>DB: find status approved serviceType hospital
  C->>DB: listCriticalContactsFromDb
  C-->>HTTP: JSON array merged critical first
  HTTP-->>App: EmergencyContact[]
  App->>App: cache bashper.contacts-cache
```

Writes (POST/PUT/PATCH/DELETE) add: `GET /api/csrf-token` then header `X-CSRF-Token`. Invalid CSRF returns `{ code: 'CSRF' }`; clients retry once with a fresh token.

---

### 1.8 Complete feature flow — new listing becomes callable

Feature chosen because it crosses **provider UI → API → MongoDB → admin UI → mobile UI**.

```mermaid
sequenceDiagram
  participant Prov as Provider website
  participant API as Express API
  participant DB as MongoDB
  participant Adm as Admin website
  participant Mob as Android app

  Prov->>API: POST /api/auth/login role provider then OTP
  API-->>Prov: JWT
  Prov->>API: POST /api/providers FormData listing + image
  API->>DB: ProviderProfile.create status pending
  API-->>Prov: 201 listing pending
  Adm->>API: PATCH /api/providers/:id/status approved
  API->>DB: status approved lastVerifiedAt now
  API-->>Adm: updated listing
  Mob->>API: GET /api/directory/contacts?category=hospital
  API->>DB: find approved only
  API-->>Mob: clinic now in JSON
  Mob->>API: POST /api/calls then tel dial
  API->>DB: CallEvent.create
```

Until `reviewProviderStatus` sets `approved`, `buildDirectoryFilters` keeps `status: 'approved'`, so the clinic **cannot** appear in the citizen directory.

---

Part 1 audit is complete. Later parts should add deeper walkthroughs of individual modules, not a second inventory.

</details>

---

---

<a id="sec-03"></a>
## 3. Technology Stack

> Only packages that are imported in this repo. Versions from package.json.

Every item below is taken from `package.json` plus a real `import` / `require` in this repo. Versions are the ones declared in those files.

### 3.1 Stack at a glance

| Layer | Exact stack in this repo |
| --- | --- |
| Citizen app | React Native **0.86.3** + React **19.2.3** + **Expo SDK 57** + TypeScript + Expo Router |
| Admin website | React **19.2.0** + Vite **7** + JavaScript JSX + React Router DOM **7** + hand-written CSS |
| Provider website | React **19.2.0** + Vite **7** + JavaScript JSX + React Router DOM **7** + **Tailwind CSS 4** |
| API | **Node.js 20.x** + **Express 5.2.1** + JavaScript CommonJS |
| Database | **MongoDB** (URI in env) through **Mongoose 8** |
| HTTP style | REST JSON over HTTPS (`fetch` on all three clients) |
| Auth | **jsonwebtoken**, **bcryptjs**, SHA-256 OTP, **google-auth-library** |
| Hosting | Render (API + two static sites), EAS + Google Play for Android |

### 3.2 Explicitly NOT used

Do not say these in the viva as if they were in the project.

| Name | Evidence |
| --- | --- |
| **Axios** | No `axios` dependency. All clients use the platform `fetch`. |
| **Cloudinary** | No Cloudinary package. Photos are `ProviderProfile.imageData` (Mongo Buffer) + Multer + `GET /uploads/:filename`. |
| **Formik / React Hook Form / Yup / Zod (app code)** | Forms are `useState` + HTML/`TextInput`. Zod appears only inside Vite’s lockfile, not in source. |
| **Redux / Zustand / MobX** | Mobile uses `AppContext`; websites use React Context. |
| Native **`bcrypt`** C++ addon | The package is **`bcryptjs`**. |
| **Socket.IO / GraphQL** | HTTP REST only. |
| **Next.js / NestJS** | Vite SPAs + a plain Express file. |

---

### 3.3 Languages and UI frameworks

#### React Native 0.86.3

* **What it is:** UI library that draws native Android/iOS views from JavaScript/TypeScript.
* **Why this project uses it:** Citizens need a phone app that can open `tel:` and work as an Android Play build.
* **Where:** `mobileProject/` only.
* **Important files:** `mobileProject/package.json`, screens under `src/screens/`, `src/components/ContactCard.tsx` (`tel:` via `callContact`).
* **Advantages:** One codebase; real dialer and Google Play Services on Android.
* **Disadvantages:** Needs a native/EAS build for Google Sign-In; Expo Go cannot load that native module (`googleNative.ts` throws `needs-native-build`).
* **Defense answer:** “The citizen product is a React Native app so we can ship Android, open the phone dialer, and keep the same JavaScript team as the websites.”

#### Expo SDK 57

* **What it is:** Toolchain around React Native: CLI, native modules, EAS Build, `app.json` config.
* **Why:** Faster Android builds (AAB) and modules we actually import: location, clipboard, haptics, splash, router.
* **Where:** `mobileProject/app.json` plugins, `eas.json`, `babel.config.js` (`babel-preset-expo`).
* **Important files:** `app.json` (package `af.bashper.khidmatuna`), `eas.json` (`EXPO_PUBLIC_API_URL`), `app/_layout.tsx` (`expo-splash-screen`, `expo-system-ui`).
* **Advantages:** Play AAB without maintaining a full native Android project by hand.
* **Disadvantages:** Native Google Sign-In needs a custom/dev/preview build, not Expo Go.
* **Defense answer:** “Expo is how we configure permissions, splash, location, and produce the Play App Bundle. It is not a different language — it sits on React Native.”

Expo packages **actually imported in source we inspected:** `expo-router`, `expo-splash-screen`, `expo-status-bar`, `expo-system-ui`, `expo-location` (`AppContext`), `expo-clipboard` and `expo-haptics` (`helpers.ts`), `@expo/vector-icons`.

`expo-auth-session` is in `package.json` but **no file under `app/` or `src/` imports it**. The same is true of `expo-crypto`, `expo-web-browser`, `expo-font`, `expo-linking`, `expo-symbols`, and `expo-image` (some remain as `app.json` plugins only). Android Google uses `@react-native-google-signin/google-signin`. `app/auth/google.tsx` only redirects to login (old browser callback). Do not claim Expo AuthSession is the live Google path.

#### React 19 (websites) and React 19.2.3 (mobile)

* **What it is:** Component library and hooks (`useState`, `useContext`, `useEffect`).
* **Why:** All three UIs are component trees that call the same REST API.
* **Where:** `admin/src/`, `provider/src/`, `mobileProject/src/`.
* **Important files:** `admin/src/main.jsx`, `provider/src/main.jsx`, `mobileProject/app/_layout.tsx`.
* **Advantages:** Shared mental model; Context instead of a separate state library.
* **Disadvantages:** Large trees (especially `AppContext`) can re-render often if not memoized carefully.
* **Defense answer:** “React is the UI runtime. Admin and provider are React DOM; the phone app is React Native. Same ideas, different renderers.”

#### JavaScript vs TypeScript

* **What it is:** JS is the runtime language. TypeScript adds types that compile to JS.
* **Why this split:** The API and two Vite apps were written in JS. The Expo app is TS (`tsconfig.json` strict).
* **Where:** Backend `*.js` CommonJS; admin/provider `*.jsx` ESM; mobile `*.ts` / `*.tsx`.
* **Important files:** `backend/index.js`, `admin/src/App.jsx`, `mobileProject/tsconfig.json`.
* **Advantages:** Mobile gets compile-time checks on `EmergencyContact` and API helpers. Backend stays simple CommonJS for Render `node index.js`.
* **Disadvantages:** Types are not shared across apps; the HTTP contract is duplicated.
* **Defense answer:** “The API is JavaScript Express. The Android app is TypeScript. The websites are JavaScript React. We did not rewrite the whole repo into one language.”

---

### 3.4 Backend runtime and API

#### Node.js 20.x

* **What it is:** JavaScript runtime on the server.
* **Why:** Express and Mongoose run on Node. Render `engines` and `render.yaml` pin Node 20.
* **Where:** `backend/`, root `package.json` `"engines": { "node": "20.x" }`.
* **Important files:** `backend/index.js` (`HOST` / `0.0.0.0` in production).
* **Advantages:** Same language as the clients; huge library set.
* **Disadvantages:** Single-threaded event loop — fine for this JSON API, not for heavy CPU.
* **Defense answer:** “The server is Node 20 so Render can run `node index.js` and we stay in JavaScript.”

#### Express.js 5.2.1

* **What it is:** HTTP framework: middleware chain + routers.
* **Why:** Maps REST paths to controllers. The exact order in `index.js` is Helmet → CORS → JSON → rate limit → CSRF → routes.
* **Where:** `backend/index.js`, `backend/routes/*`.
* **Important files:** `index.js`, every file in `backend/routes/`.
* **Advantages:** Clear request pipeline you can draw on the board (Diagram 3).
* **Disadvantages:** You assemble security yourself (Helmet, CSRF, JWT) — there is no NestJS module system.
* **Defense answer:** “Express is the HTTP layer. It does not talk to Mongo by itself; controllers and Mongoose do that.”

#### REST API

* **What it is:** JSON resources over HTTP verbs (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`), not GraphQL or RPC.
* **Why:** Three different clients can call the same URLs. Mobile, admin, and provider do not share source.
* **Where:** Paths mounted in `index.js`: `/api/auth`, `/api/providers`, `/api/directory`, `/api/calls`, `/api/users`, `/api/critical-contacts`, `/api/policy`, `/api/site`, plus `/health` and `/api/csrf-token`.
* **Important files:** `directoryRoutes.js` (`GET /contacts` is JWT-protected; `/critical` is public).
* **Advantages:** Easy to test with a browser or curl; works with static websites.
* **Disadvantages:** No pagination on directory (controller cap 100/200); extra round-trip for CSRF on writes.
* **Defense answer:** “It is a REST JSON API. The mobile app does not open MongoDB. It calls HTTPS endpoints.”

#### MongoDB

* **What it is:** Document database. This repo never vendors Mongo binaries; it connects with `MONGO_URI`.
* **Why:** Listings, users, OTPs, and images-as-buffers are document-shaped, not a rigid SQL schema.
* **Where:** Production URI on Render; local example `mongodb://127.0.0.1:27017/emergency_contacts` in `.env.example`.
* **Important files:** `backend/config/db.js`, all `backend/models/`.
* **Advantages:** `imageData` Buffer can live next to the listing (needed because Render disk is ephemeral).
* **Disadvantages:** No SQL joins; relationships are ObjectId refs (`ProviderProfile.owner`) or logical (OTP email+role).
* **Defense answer:** “MongoDB stores the documents. The app never queries it from the phone — only the API does, through Mongoose.”

#### Mongoose 8

* **What it is:** ODM: schemas, enums, indexes, `ref`.
* **Why:** Enforce `role`, `status`, `serviceType` in the database, not only in the UI.
* **Where:** `backend/models/*.js`, `mongoose.connect` in `db.js`.
* **Important files:** `User.js` (bcrypt pre-save), `ProviderProfile.js` (`imageData` `select: false`).
* **Advantages:** Validation close to the data; `toJSON` strips `imageData` so list APIs cannot leak raw bytes.
* **Disadvantages:** Must keep `SERVICE_TYPES` in both `data/serviceTypes.js` and client option lists.
* **Defense answer:** “Mongoose is the schema layer. Express never writes BSON by hand.”

---

### 3.5 Auth, hashing, mail, uploads

#### JWT (`jsonwebtoken` 9)

* **What it is:** Signed token. Payload in this project is `{ id, role }`.
* **Why:** Stateless sessions for three clients. No server session store for login (Google PKCE tickets are a separate in-memory `Map`).
* **Where:** `authController.js` `generateToken`; `authMiddleware.js` `jwt.verify`.
* **Important files:** those two; clients store the string (AsyncStorage / localStorage).
* **Advantages:** Mobile and websites send the same `Authorization: Bearer` header.
* **Disadvantages:** **Session JWT has no `expiresIn`.** Only reset-password JWTs expire in 10 minutes. Stolen tokens work until logout/delete.
* **Defense answer:** “After OTP or Google we sign `{ id, role }`. Middleware verifies the signature and loads the User. We currently do not expire the session token on a timer — that is a known limitation.”

#### bcryptjs (not native bcrypt)

* **What it is:** Pure-JS password hashing. Cost factor **8** in `User.js`.
* **Why:** Never store plaintext passwords. Google-only users can have no password (`required()` unless `googleId`).
* **Where:** `User` `pre('save')` hash; `comparePassword` used from `authController` login.
* **Important files:** `backend/models/User.js`.
* **Advantages:** Works on Render without compiling a C++ addon.
* **Disadvantages:** Slower than native bcrypt; cost 8 is a speed/security tradeoff documented in the model comment.
* **Defense answer:** “Passwords are hashed with bcryptjs in the User model. Login compares the hash; it still does not issue JWT until OTP succeeds.”

#### Multer 2.2.0

* **What it is:** Multipart parser for `multipart/form-data`.
* **Why:** Provider Add/Edit Contact sends an image field `image`.
* **Where:** `uploadMiddleware.js` **`memoryStorage()`**, 5 MB, JPEG/PNG/WebP/GIF; `providerRoutes.js` `upload.single('image')`.
* **Important files:** `uploadMiddleware.js`, `providerController.js` (`buildStoredImage`), `mediaController.js`.
* **Advantages:** File bytes go to Mongo, so photos survive Render restarts.
* **Disadvantages:** Large images increase Mongo document size; 5 MB cap.
* **Defense answer:** “Multer reads the upload into memory. We do not use Cloudinary. The photo is stored on the ProviderProfile document.”

#### Nodemailer 9 + HTTPS mail APIs

* **What it is:** SMTP library. This project also sends mail with **`fetch` to Brevo and Resend** because Render **free blocks Gmail SMTP**.
* **Why:** OTP codes for login/register/reset.
* **Where:** `backend/utils/emailService.js` (`getMailTransport`: `dev` | `brevo` | `resend` | `smtp` | `none`).
* **Important files:** `emailService.js`, `authController` `issueOtp`.
* **Advantages:** Local `OTP_DEV_MODE` prints codes; production can use HTTPS keys.
* **Disadvantages:** Three transports to explain; misconfigured mail means login OTP never arrives.
* **Defense answer:** “Nodemailer is for Gmail SMTP locally or on paid Render. On free Render we send OTP through Brevo or Resend over HTTPS. The OTP in Mongo is a SHA-256 hash, not the digits.”

#### Google Auth Library

* **What it is:** Official Google client. `OAuth2Client.verifyIdToken` for Android; code exchange for web.
* **Why:** Android ID tokens and website PKCE must be verified on the server.
* **Where:** `authController.js` (`loginWithGoogle`, `googleOAuthCallback`).
* **Important files:** `authController.js`, `utils/googleOAuth.js` (tickets, PKCE).
* **Advantages:** Server checks the token; the static websites never hold `GOOGLE_CLIENT_SECRET`.
* **Disadvantages:** Tickets live in RAM — restarting the API drops in-flight Google logins.
* **Defense answer:** “The website never embeds the Google secret. It starts a PKCE ticket; Google redirects to our API; we poll `/google/ticket/:id` for the JWT.”

---

### 3.6 Clients: HTTP, storage, navigation, CSS

#### fetch (not Axios)

* **What it is:** Browser / React Native built-in HTTP.
* **Why:** No extra HTTP dependency. CSRF + Bearer are wrapped once per app.
* **Where:** `admin/src/api/http.js`, `provider/src/api/http.js`, `mobileProject/src/services/api.ts`. Also backend `emailService.js` for Brevo/Resend.
* **Important files:** those three `apiRequest` helpers.
* **Advantages:** One pattern: get CSRF on writes, attach JWT, retry once on `{ code: 'CSRF' }`.
* **Disadvantages:** You write retries and error parsing yourself. Admin clears session on 401; **provider `http.js` does not**.
* **Defense answer:** “We did not add Axios. `apiRequest` is fetch plus CSRF and the Bearer token.”

#### AsyncStorage and localStorage

* **What they are:** Key-value stores. AsyncStorage is on-device; localStorage is in the browser.
* **Why:** Keep JWT after refresh. Favorites and directory cache are **mobile-only**, not Mongo collections.
* **Where:**
  * Mobile: `@react-native-async-storage/async-storage` — keys `bashper.token`, `bashper.user`, `bashper.contacts-cache`, `bashper.favorites.*` (`constants.ts` `STORAGE_KEYS`).
  * Admin: `localStorage` `bk_admin_token` / `bk_admin_user` (`session.js`).
  * Provider: `localStorage` `ec_auth_token` / `ec_auth_user` (`authStorage.js`).
* **Important files:** `AppContext.tsx`, `admin/src/utils/session.js`, `provider/src/utils/authStorage.js`.
* **Advantages:** Offline-ish 119/102 cache; favorites work without extra APIs.
* **Disadvantages:** Clearing app data logs the user out; favorites do not sync across devices.
* **Defense answer:** “The JWT is stored on the device. Favorites never hit the database. Only call events and listings live in Mongo.”

#### Navigation

**Mobile — Expo Router 57** (`expo-router`)

* File-based routes in `mobileProject/app/` wrapping `src/screens/*`.
* `AppNavigator.tsx` is a `Stack`; `BottomTabNavigator.tsx` is `Tabs` (Home, Search, Saved, Profile).
* Deep link scheme `bashperkhidmatuna` in `app.json`.
* **Defense answer:** “Expo Router is React Navigation with files as routes. `/` redirects to `/home`.”

**Websites — React Router DOM 7**

* Admin: `BrowserRouter` + `Routes` in `App.jsx`, `ProtectedRoute` for admin role.
* Provider: `createBrowserRouter` + `AppLayout`; **no** route-level ProtectedRoute.
* **Defense answer:** “The two websites use React Router, not Expo Router. Admin blocks non-admins. Provider pages check `useAuth` themselves.”

#### Tailwind / NativeWind / CSS

| App | Styling actually used |
| --- | --- |
| **Provider** | **Tailwind CSS 4** via `@tailwindcss/vite` in `provider/vite.config.js`, `@import "tailwindcss"` in `src/index.css`. |
| **Admin** | **Not Tailwind.** Token CSS in `admin/src/index.css` and layout in `App.css`. |
| **Mobile** | **NativeWind 4** is wired (`babel.config.js` `jsxImportSource: "nativewind"`, `metro.config.js` `withNativeWind`, `global.css` `@tailwind`). There is **zero** `className=` in `app/` or `src/`. Screens use **React Native `StyleSheet`**. `global.css` is still required by the Metro NativeWind pipeline. |

* **Advantages:** Provider can use utility classes quickly; admin look is a custom dashboard; mobile theming is in `src/theme/colors.ts`.
* **Disadvantages:** Three styling systems to explain; NativeWind is configured even where StyleSheet dominates.
* **Defense answer:** “Tailwind is on the provider website. The admin dashboard is custom CSS. The Android UI uses StyleSheet. NativeWind is in the Expo pipeline, but there is no `className` on our screens.”

#### Form libraries — none

* **What is used instead:** React `useState`, native `<form>` / `<input>` (provider `AddContact.jsx`), React Native `TextInput` (mobile login).
* **Client checks:** `provider/src/utils/imageValidation.js` (5 MB, MIME). Mobile `isValidAfghanPhone` in helpers for profile.
* **Defense answer:** “There is no Formik. The Add Contact page is controlled React state plus `FormData` for Multer.”

#### Validation libraries — express-validator 7 + Mongoose

* **What it is:** `body()` rules on routes; `validationResult` in controllers.
* **Where:** `authRoutes.js`, `providerRoutes.js`, `callRoutes.js`, `criticalContactRoutes.js`.
* **Also:** Mongoose `enum` on role, status, serviceType.
* **Advantages:** Invalid `serviceType` is rejected before Mongo write.
* **Disadvantages:** Directory GET filters are manual in `buildDirectoryFilters`, not express-validator.
* **Defense answer:** “Input is validated on the server with express-validator and again in Mongoose schemas. The UI can still be wrong; the API is the source of truth.”

---

### 3.7 Other libraries that are actually used

| Library | Role in this project | Key files | Defense one-liner |
| --- | --- | --- | --- |
| **Vite 7** | Dev server + production bundle for admin (port **5175**) and provider (**5176**) | `admin/vite.config.js`, `provider/vite.config.js` | “The websites are Vite SPAs, not Next.js.” |
| **Helmet 7** | Security HTTP headers; CSP off; CORP `cross-origin` so images load | `backend/index.js` | “Helmet hardens headers. It is not authentication.” |
| **cors** | Browser origin allowlist (`CLIENT_URL`, localhost 5175/5176) | `index.js` | “CORS is why the admin site may call the API.” |
| **express-rate-limit 8** | Caps on API, auth, OTP, writes, CSRF token | `middleware/rateLimit.js` | “We throttle login so OTP cannot be guessed quickly.” |
| **dotenv** | Load `backend/.env` | first line of `index.js` | “Secrets stay in env, not in source.” |
| **morgan** | HTTP logs (`dev` locally, `combined` in production) | `index.js` | “Request logging only.” |
| **Node `crypto`** | SHA-256 OTP hash; HMAC CSRF; PKCE challenge | `authController.js`, `csrf.js`, `googleOAuth.js` | “OTP in Mongo is a hash. CSRF is HMAC, not a cookie session.” |
| **@shopify/flash-list** | Fast list on Search | `SearchScreen.tsx` | “Search results use FlashList, not a plain map of Views.” |
| **react-native-safe-area-context** | Notch / home-indicator padding | `safeLayout.ts`, `_layout.tsx` | “We pad the tab bar so numbers are not under the system UI.” |
| **@react-native-google-signin/google-signin** | Native Android ID token | `googleNative.ts` | “Play build talks to Google Play Services, then `POST /api/auth/google`.” |
| **EAS (eas.json)** | APK preview + production AAB | `mobileProject/eas.json` | “Play Closed Testing is an App Bundle from EAS, not a random APK.” |
| **Render** | API web service + two static sites | `render.yaml` | “One git repo, three Render services, one Mongo URI.” |

**nodemon** is a backend devDependency for `npm run dev` only, not production (`npm start` is `node index.js`).

**ESLint** is linting for admin, provider, and Expo; it does not run in production.

---

### 3.8 How to answer “why this stack?”

Use this paragraph if they ask for an overview:

“The phone app is Expo React Native because citizens must call numbers on Android. The two websites are Vite + React because providers and admins work in a browser. The API is Express on Node 20 because all three clients need one REST JSON backend. MongoDB plus Mongoose stores users, listings, hashed OTPs, and listing photos. We authenticate with bcryptjs, OTP, JWT, and Google’s library. We upload with Multer into Mongo, not Cloudinary. We call the API with fetch, not Axios. We validate with express-validator, not Formik.”

Part 3 is the stack. Later parts can go deeper into one area (for example JWT + OTP) without repeating this list.

---

---

<a id="sec-04"></a>
## 4. Directory Structure

> Traced file map: every Used-by line comes from a real import.

This part is a **traced file map**. Every “Used by” and “Imports” line below comes from `require` / `import` in the repo, not from guessing by filename.

How to use it in the viva: start with the folder tree, then the master table, then open the one file the examiner names.

### How to read each entry

| Field | Meaning |
| --- | --- |
| Layer | frontend / backend / database / configuration / documentation |
| Purpose | why the file exists in *this* project |
| Contains | real types, routes, or functions |
| Used by | files that import it, or the process that executes it |
| Imports | what it loads |
| Exports | `module.exports` or ES `export` names |
| Feature | product capability that dies without it |
| If removed | runtime effect |
| Critical? | **Critical** = app/API cannot do its job. **Optional** = UI polish, leftover, or unused wrapper |

`node_modules/`, `dist/`, `.expo/`, and lockfiles are omitted. They are install/build output, not project source.

---

### 2.1 Folder tree (what actually exists)

```text
Emergency Contacts/
├── package.json                 Render wrapper: npm start → backend
├── render.yaml                  Three production services
├── FYP_DEFENSE_DOCUMENTATION.md This defense document
├── fyp-diagrams/                Part 1 architecture pictures
├── app.json / eas.json          Leftover at repo root — NOT the mobile app config
├── backend/                     Express 5 API (Node 20)
│   ├── index.js                 Process entry
│   ├── config/db.js
│   ├── routes/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── data/
│   ├── utils/
│   ├── scripts/upsertAdmin.js
│   └── uploads/                 Ephemeral disk fallback for photos
├── admin/                       Vite + React admin SPA (dev port 5175)
├── provider/                    Vite + React + Tailwind provider SPA (dev port 5176)
└── mobileProject/               Expo SDK 57 citizen app (canonical app.json / eas.json)
```

Three frontends never import each other. They only share the backend over HTTPS JSON.

---

### 2.2 Master table (examiner-facing)

| File | Layer | Purpose | Used By | Important Functions |
| ---- | ----- | ------- | ------- | ------------------- |
| `package.json` (repo root) | configuration | Lets Render start the API from the repo root | Render web service `bashper-khidmatuna-api` | `start`, `postinstall` |
| `render.yaml` | configuration | Declares API + admin static + provider static | Render Blueprint | env keys, rewrite routes |
| `backend/index.js` | backend | Boots Express, middleware, route mounts, listen | `backend` `npm start` / root `npm start` | `startServer`, CORS resolver |
| `backend/config/db.js` | database | `mongoose.connect(MONGO_URI)` | `index.js`, `scripts/upsertAdmin.js` | `connectDb` |
| `backend/models/User.js` | database | Accounts; bcrypt hash; email+role unique | auth, users, ensureAdmin, authMiddleware | `comparePassword`, `ensureEmailRoleIndex` |
| `backend/models/ProviderProfile.js` | database | Service listings; `imageData` Buffer | provider, directory, users, media, auth | Mongoose model |
| `backend/models/CriticalContact.js` | database | Always-on hotlines | criticalContactsStore, criticalContactController | Mongoose model |
| `backend/models/CallEvent.js` | database | Dial metadata only (no audio) | `callController.js` | Mongoose model |
| `backend/models/EmailOtp.js` | database | SHA-256 OTP, 10 min TTL | `authController.js`, `usersController.js` | Mongoose model |
| `backend/models/Policy.js` | database | Privacy / terms / Benawa CMS | `policyController.js` | Mongoose model |
| `backend/models/SiteContact.js` | database | HQ contact page CMS | `siteContactController.js` | Mongoose model |
| `backend/middleware/authMiddleware.js` | backend | JWT + role gates | all protected routers | `authenticate`, `authorizeRoles`, `optionalAuthenticate` |
| `backend/middleware/csrf.js` | backend | HMAC CSRF on writes, 2 h TTL | `index.js` | `csrfProtection`, `getCsrfToken` |
| `backend/middleware/rateLimit.js` | backend | Request caps | `index.js`, `authRoutes.js` | `apiLimiter`, `authLimiter`, `otpLimiter`, `writeLimiter` |
| `backend/middleware/uploadMiddleware.js` | backend | Multer memory upload, 5 MB images | provider routes, provider/media/users/auth controllers | `upload`, `buildStoredImage`, `serve` helpers |
| `backend/middleware/errorMiddleware.js` | backend | JSON 404 / 500 | `index.js` last | `notFound`, `errorHandler` |
| `backend/routes/authRoutes.js` | backend | `/api/auth/*` | `index.js` | wires `registerUser` … `deleteAccount` |
| `backend/routes/providerRoutes.js` | backend | `/api/providers/*` | `index.js` | CRUD + `PATCH /:id/status` |
| `backend/routes/directoryRoutes.js` | backend | `/api/directory/*` | `index.js` | categories, contacts, critical, about |
| `backend/routes/callRoutes.js` | backend | `/api/calls` | `index.js` | `POST /`, admin `GET /` |
| `backend/routes/usersRoutes.js` | backend | `/api/users` admin-only | `index.js` | list/delete beneficiaries |
| `backend/routes/criticalContactRoutes.js` | backend | `/api/critical-contacts` admin-only | `index.js` | CRUD hotlines |
| `backend/routes/policyRoutes.js` | backend | `/api/policy` | `index.js` | privacy, terms, Benawa |
| `backend/routes/siteRoutes.js` | backend | `/api/site/contact` | `index.js` | get/update HQ contact |
| `backend/controllers/authController.js` | backend | Register, OTP, Google, JWT, profile | `authRoutes.js` | `loginUser`, `verifyOtp`, `loginWithGoogle`, `generateToken` (internal) |
| `backend/controllers/providerController.js` | backend | Listing CRUD + approval | `providerRoutes.js` | `createProviderProfile`, `reviewProviderStatus` |
| `backend/controllers/directoryController.js` | backend | Approved-only citizen directory | `directoryRoutes.js` | `listDirectoryContacts`, `buildDirectoryFilters` |
| `backend/controllers/callController.js` | backend | Save / list call events | `callRoutes.js` | `createCallEvent`, `listCallEvents` |
| `backend/controllers/usersController.js` | backend | Admin mobile-user list/delete | `usersRoutes.js` | `listMobileUsers`, `deleteMobileUser` |
| `backend/controllers/criticalContactController.js` | backend | Admin hotline CMS | `criticalContactRoutes.js` | `createCriticalContact`, `deleteCriticalContact` |
| `backend/controllers/policyController.js` | backend | Legal/about documents | `policyRoutes.js`, `index.js` seed | `ensurePolicy`, `getPolicy`, `updateTerms` |
| `backend/controllers/siteContactController.js` | backend | HQ contact CMS | `siteRoutes.js`, `index.js` seed | `ensureSiteContact`, `updateSiteContact` |
| `backend/controllers/mediaController.js` | backend | Serve listing photos from Mongo | `index.js` `GET /uploads/:filename` | `serveProviderImage` |
| `backend/utils/emailService.js` | backend | OTP email (Brevo / Resend / Gmail / dev log) | `authController.js`, `index.js` `/health` | `sendOtpEmailBackground`, `getMailTransport` |
| `backend/utils/googleOAuth.js` | backend | PKCE tickets + Google HTML callback | `authController.js` | `createTicket`, `pkcePair`, `htmlPage` |
| `backend/utils/ensureAdminUser.js` | backend | Seed/migrate the admin user from env | `index.js` `startServer` | `ensureAdminUser` |
| `backend/utils/criticalContactsStore.js` | backend | Seed 119/102 and read public hotlines | `index.js`, directory + critical controllers | `ensureCriticalContacts`, `listCriticalContactsFromDb` |
| `backend/data/serviceTypes.js` | backend | Canonical enums | models, routes, controllers | `SERVICE_TYPES`, `KANDAHAR_DISTRICTS` |
| `backend/data/categories.js` | backend | Trilingual category cards for the API | `directoryController.js` | `CATEGORY_DEFINITIONS` |
| `backend/data/criticalContacts.js` | backend | Seed rows for 119 and 102 | `criticalContactsStore.js` | `CRITICAL_CONTACTS` |
| `backend/.env.example` | configuration | Names every backend secret/flag | humans / deploy | none |
| `backend/scripts/upsertAdmin.js` | backend (CLI) | Manual admin create/update | run by hand, not the API | CLI `run` |
| `admin/src/main.jsx` | frontend | React mount + providers | `admin/index.html` | `createRoot` |
| `admin/src/App.jsx` | frontend | Admin routes | `main.jsx` | default `App` |
| `admin/src/api/http.js` | frontend | fetch + CSRF + Bearer | all `admin/src/api/*` | `apiRequest`, `resolveImageUrl` |
| `admin/src/context/AuthContext.jsx` | frontend | Admin session | Login, OTP, ProtectedRoute | `login`, `completeOtp`, `useAuth` |
| `admin/src/components/auth/ProtectedRoute.jsx` | frontend | Blocks non-admin | `App.jsx` | default `ProtectedRoute` |
| `admin/src/utils/session.js` | frontend | `bk_admin_token` / `bk_admin_user` | http.js, AuthContext | `persistSession`, `getStoredToken` |
| `provider/src/main.jsx` | frontend | React mount + providers | `provider/index.html` | `createRoot` |
| `provider/src/App.jsx` | frontend | Provider routes | `main.jsx` | default `App` |
| `provider/src/api/http.js` | frontend | fetch + CSRF + Bearer | provider api modules | `apiRequest`, `API_BASE_URL` |
| `provider/src/context/AuthContext.jsx` | frontend | Provider session | Login, Home, AddContact, Profile | `login` (persist), `useAuth` |
| `provider/src/utils/authStorage.js` | frontend | `ec_auth_token` / `ec_auth_user` | http.js, AuthContext | `saveAuthSession`, `getAuthToken` |
| `provider/src/utils/providerForm.js` | frontend | Builds `FormData` for listings | AddContact, EditContact | `buildProviderFormData` |
| `mobileProject/app.json` | configuration | Real Expo identity `af.bashper.khidmatuna` | EAS / Expo | none |
| `mobileProject/eas.json` | configuration | APK/AAB profiles + `EXPO_PUBLIC_API_URL` | EAS Build | none |
| `mobileProject/app/_layout.tsx` | frontend | Root providers, splash, navigator | Expo Router entry | default `RootLayout` |
| `mobileProject/src/context/AppContext.tsx` | frontend | Auth, directory cache, favorites, call | every screen via `useAppContext` | `loadContacts`, `callContact`, `login` |
| `mobileProject/src/services/api.ts` | frontend | Directory HTTP + CSRF | AppContext, privacy/terms screens | `apiRequest`, `fetchContactsByCategory` |
| `mobileProject/src/services/auth.ts` | frontend | Auth HTTP | AppContext, ForgotPassword | `loginRequest`, `verifyOtpRequest` |
| `mobileProject/src/services/calls.ts` | frontend | `POST /api/calls` | AppContext `callContact` | `reportCallEvent` |
| `mobileProject/src/services/googleNative.ts` | frontend | Android Google ID token | Login/Signup screens | `signInWithGoogleNative` |
| `mobileProject/src/utils/constants.ts` | frontend | API URL, 119/102 seed, i18n, storage keys | AppContext, helpers, Google | `API_BASE_URL`, `CRITICAL_CONTACTS` |

---

### 2.3 Root and deployment files

#### Folder: repository root

**Purpose:** Hold the three apps plus one API. Render builds from this git root.  
**Layer:** configuration  
**If the folder layout is split:** the three `rootDir` values in `render.yaml` stop matching.

#### `package.json` (root)

1. **Name:** `package.json`  
2. **Purpose:** Wrapper so Render can `npm start` without `cd backend`.  
3. **Contains:** `"start": "npm start --prefix backend"`, `"postinstall": "npm install --prefix backend"`, `engines.node: 20.x`.  
4. **Used by:** Render service `bashper-khidmatuna-api` (and anyone running `npm start` at repo root).  
5. **Imports:** none (JSON).  
6. **Exports:** npm scripts only.  
7. **Feature:** production API process.  
8. **Layer:** configuration.  
9. **If removed:** Render’s root start command fails even if `backend/` is healthy.  
10. **Critical.**

#### `render.yaml`

1. **Name:** `render.yaml`  
2. **Purpose:** Blueprint for three services: Node API, admin static, provider static.  
3. **Contains:** `HOST=0.0.0.0`, health `/health`, `VITE_API_URL`, SPA rewrites, Play legal HTML rewrites on the provider host (`/privacy`, `/terms`, `/delete-account`).  
4. **Used by:** Render Blueprint sync. Not imported by Node.  
5. **Imports:** none.  
6. **Exports:** service definitions.  
7. **Feature:** production hosting.  
8. **Layer:** configuration.  
9. **If removed:** existing services keep running until someone recreates them; new Blueprint deploys are gone.  
10. **Critical** for this project’s documented production layout.

#### `backend/.env.example`

1. **Purpose:** Documents every backend variable actually read in code (`PORT`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, admin seed, mail, Google, `OTP_DEV_MODE`).  
2. **Used by:** developers. Runtime reads `.env` via `dotenv` in `index.js`, not this example file.  
3. **If removed:** onboarding is harder; running API is unchanged.  
4. **Optional** (documentation). **Critical** that the real `.env` / Render env exists.

#### `app.json` and `eas.json` at repo root

1. **Purpose:** leftover Expo/EAS stubs (`package` `com.sabirhimmattsteam.bashperkhidmatuna`).  
2. **Used by:** **nothing in the three apps.** The real mobile config is `mobileProject/app.json` (`af.bashper.khidmatuna`) and `mobileProject/eas.json`.  
3. **If removed:** mobile build is unaffected.  
4. **Optional leftover.** Do not present these as the app identity.

#### `FYP_DEFENSE_DOCUMENTATION.md` / `fyp-diagrams/`

1. **Purpose:** defense text and green-box PNG diagrams.  
2. **Used by:** you and examiners, not the running apps.  
3. **If removed:** product still runs.  
4. **Optional** for runtime; **critical** for this viva document.

---

### 2.4 Backend — `backend/`

#### Folder: `backend/`

- **Purpose:** The only server. Express 5, Mongoose, JWT, CSRF, mail, Google.  
- **Contains:** entry, routes, controllers, middleware, models, static data, utils.  
- **Used by:** mobile, admin, provider over HTTP. Nothing in those apps `import`s backend files.  
- **If removed:** all three clients lose every API.  
- **Critical.**

#### `backend/package.json`

- **Scripts:** `start` → `node index.js`, `dev` → `nodemon index.js`.  
- **Dependencies that match real imports:** `express`, `mongoose`, `jsonwebtoken`, `bcryptjs`, `helmet`, `cors`, `express-rate-limit`, `express-validator`, `multer`, `google-auth-library`, `nodemailer`, `dotenv`, `morgan`.  
- **Critical.**

---

##### `backend/index.js` — process entry

| | |
| --- | --- |
| Layer | Backend |
| Purpose | Construct the Express app, apply global middleware, mount routers, connect Mongo, seed CMS/admin/hotlines, listen |
| Contains | CORS allowlist (admin 5175/4175, provider 5176/4176), Helmet, JSON 10mb, `/health`, `/api/csrf-token`, eight `/api/*` mounts, `startServer` |
| Used by | `npm start` (not imported) |
| Imports | `dotenv`, `express`, `cors`, `helmet`, `morgan`, `config/db`, `User`, `ensureAdminUser`, policy/site/critical seeders, all routers, csrf, rateLimit, errorMiddleware, `serveProviderImage`, emailService |
| Exports | none (side effects) |
| Feature | Entire API |
| If removed | No HTTP server |
| Critical? | **Critical** |

Listen host: `process.env.HOST` or `0.0.0.0` in production (matches Render).

---

##### Folder: `backend/config/`

###### `db.js`

| | |
| --- | --- |
| Layer | Database |
| Purpose | Single Mongo connection |
| Contains | `mongoose.connect(process.env.MONGO_URI, { autoIndex: true })` |
| Used by | `index.js` `startServer`, `scripts/upsertAdmin.js` |
| Imports | `mongoose` |
| Exports | `connectDb` |
| Feature | All persistence |
| If removed | `startServer` throws; process exits |
| Critical? | **Critical** |

---

##### Folder: `backend/models/` — database schemas

None of these files import each other. Relationships are ObjectId fields, not JS imports.

###### `User.js`

| | |
| --- | --- |
| Layer | Database |
| Purpose | One account per **email + role** (same Gmail can be beneficiary and provider) |
| Contains | `fullName`, `email`, `password` (required unless `googleId`), `role` enum admin/provider/beneficiary, `status`, `emailVerified`, bcrypt `pre('save')` |
| Used by | `authController`, `authMiddleware`, `usersController`, `ensureAdminUser`, `upsertAdmin.js`, `index.js` (`ensureEmailRoleIndex`) |
| Imports | `mongoose`, `bcryptjs` |
| Exports | `User` model + `User.ROLES` |
| Feature | Sign-in, JWT subject, admin user list |
| If removed | Auth middleware cannot load `req.user`; login dies |
| Critical? | **Critical** |

###### `ProviderProfile.js`

| | |
| --- | --- |
| Layer | Database |
| Purpose | Service listing owned by a User |
| Contains | `owner` ObjectId ref User, `serviceType` enum, phones, `status` pending/approved/rejected, `imageData` Buffer `select: false` |
| Used by | `providerController`, `directoryController`, `mediaController`, `usersController` (purge), `authController` (account delete) |
| Imports | `mongoose`, `SERVICE_TYPES` |
| Exports | `ProviderProfile` model |
| Feature | Add listing, admin approve, citizen directory, photos |
| If removed | No listings |
| Critical? | **Critical** |

###### `CriticalContact.js`

| | |
| --- | --- |
| Layer | Database |
| Purpose | Hotlines that are not provider listings (119, 102, admin extras) |
| Used by | `criticalContactsStore.js`, `criticalContactController.js` |
| Imports | `mongoose`, `SERVICE_TYPES` |
| Exports | `CriticalContact` model |
| Feature | Offline-first emergency numbers in the directory merge |
| If removed | Seed/list hotlines crash; directory still has approved providers |
| Critical? | **Critical** for the 119/102 promise |

###### `CallEvent.js`

| | |
| --- | --- |
| Layer | Database |
| Purpose | Who dialed which number (metadata). No recording. |
| Used by | `callController.js` only |
| Imports | `mongoose`, `SERVICE_TYPES` |
| Exports | `CallEvent` |
| Feature | Admin Calls page; mobile `callContact` logging |
| If removed | `POST /api/calls` and admin call log fail; `tel:` dialer still works on the phone |
| Critical? | **Critical** for the call-log feature; optional for actually placing a call |

###### `EmailOtp.js`

| | |
| --- | --- |
| Layer | Database |
| Purpose | Store `codeHash` (SHA-256), purpose login/register/reset, 10-minute `expiresAt` TTL index |
| Used by | `authController.js`, `usersController.js` (delete OTPs with the user) |
| Imports | `mongoose` |
| Exports | `EmailOtp` |
| Feature | Password login never returns JWT until `verifyOtp` |
| If removed | Email/password auth breaks |
| Critical? | **Critical** for email auth; Google can still work |

###### `Policy.js` / `SiteContact.js`

| File | Used by | Feature | If removed | Critical? |
| --- | --- | --- | --- | --- |
| `Policy.js` | `policyController.js` (key `privacy-policy` plus terms/Benawa documents in the same collection) | Public legal/about pages | Privacy/terms/Benawa API 500 | Critical for Play legal CMS; not for calling 119 |
| `SiteContact.js` | `siteContactController.js` | Provider Contact page + admin edit | `/api/site/contact` dies | Critical for that page |

---

##### Folder: `backend/middleware/`

###### `authMiddleware.js`

| | |
| --- | --- |
| Layer | Backend |
| Purpose | Turn `Authorization: Bearer` into `req.user`, then restrict roles |
| Contains | `jwt.verify(JWT_SECRET)`, `User.findById`, 401/403 JSON |
| Used by | **every router except** public GETs that skip it (directory `/critical`, `/about`; policy GETs; site GET; call POST uses `optionalAuthenticate`) |
| Imports | `jsonwebtoken`, `User` |
| Exports | `authenticate`, `authorizeRoles`, `optionalAuthenticate` |
| Feature | Authorization |
| If removed | Routers fail to load; no protected route works |
| Critical? | **Critical** |

###### `csrf.js`

| | |
| --- | --- |
| Layer | Backend |
| Purpose | Stop cross-site writes from browsers. Skips GET/HEAD/OPTIONS, `/health`, `/api/csrf-token`. |
| Contains | HMAC-SHA256 token, 2-hour expiry, `{ code: 'CSRF' }` on failure |
| Used by | `index.js` (`csrfProtection` globally, `getCsrfToken` on GET `/api/csrf-token`) |
| Imports | Node `crypto` |
| Exports | `csrfProtection`, `getCsrfToken`, `issueCsrfToken` |
| Feature | Admin/provider POST/PUT/PATCH/DELETE |
| If removed | Browsers can still call the API, but the clients that always send CSRF would keep working only if the middleware is gone — and you lose CSRF defense |
| Critical? | **Critical** for the current web clients (they always fetch a token on writes) |

###### `rateLimit.js`

| | |
| --- | --- |
| Layer | Backend |
| Purpose | Slow brute force and floods |
| Contains | 400/15min API, 20/15min auth, 12/15min OTP, 80/15min writes, 80/15min CSRF token |
| Used by | `index.js` (`apiLimiter`, `writeLimiter`, `csrfTokenLimiter`); `authRoutes.js` (`authLimiter`, `otpLimiter`) |
| Imports | `express-rate-limit` |
| Exports | those five limiters |
| Feature | Abuse protection |
| If removed | API still functions; easier to hammer login |
| Critical? | **Optional** for demo; **important** for production |

###### `uploadMiddleware.js`

| | |
| --- | --- |
| Layer | Backend |
| Purpose | Accept listing photos into memory, store path helpers, delete leftover disk files |
| Used by | `providerRoutes.js` (`upload.single('image')`); `providerController`, `mediaController`, `usersController`, `authController` |
| Imports | `fs`, `path`, `multer` |
| Exports | `upload`, `uploadsRoot`, `buildStoredImage`, `toPublicImagePath`, `absoluteImageUrl`, `deleteUploadedFile`, size/type constants |
| Feature | Provider images |
| If removed | POST/PUT `/api/providers` with images fail |
| Critical? | **Critical** for photo listings; text-only listings could be rewritten to skip it |

###### `errorMiddleware.js`

| | |
| --- | --- |
| Layer | Backend |
| Purpose | Catch unmatched URLs and thrown errors as JSON |
| Used by | `index.js` only (last two `app.use`) |
| Exports | `notFound`, `errorHandler` |
| If removed | Express default HTML error pages; clients expecting `{ message }` break |
| Critical? | **Critical** for consistent client errors |

---

##### Folder: `backend/routes/` — URL table only (no business rules)

Each file `module.exports = router` and is mounted once in `index.js`.

| File | Mount | Imports controllers | Auth on routes | Feature |
| --- | --- | --- | --- | --- |
| `authRoutes.js` | `/api/auth` | `authController` + `authLimiter`/`otpLimiter` | public except `/me` and `/delete` | Sign-in |
| `providerRoutes.js` | `/api/providers` | `providerController`, `upload`, `SERVICE_TYPES` | JWT; list all = admin; status patch = admin | Listings |
| `directoryRoutes.js` | `/api/directory` | `directoryController` | JWT on categories/contacts; **public** `/critical` and `/about` | Citizen directory |
| `callRoutes.js` | `/api/calls` | `callController` | POST optional JWT; GET admin | Call log |
| `usersRoutes.js` | `/api/users` | `usersController` | entire router admin | Mobile users |
| `criticalContactRoutes.js` | `/api/critical-contacts` | `criticalContactController` | entire router admin | Hotline CMS |
| `policyRoutes.js` | `/api/policy` | `policyController` | GET public; PUT admin | Legal CMS |
| `siteRoutes.js` | `/api/site` | `siteContactController` | GET public; PUT admin | HQ contact |

**If any routes file is removed:** `index.js` fails to start (it `require`s all of them). **Critical.**

---

##### Folder: `backend/controllers/` — business rules

###### `authController.js`

| | |
| --- | --- |
| Layer | Backend |
| Purpose | Create users, check passwords, issue OTP, verify Google, mint JWT `{ id, role }` with **no `expiresIn`** |
| Used by | `authRoutes.js` only |
| Imports | `User`, `EmailOtp`, `ProviderProfile`, `emailService`, `googleOAuth`, `uploadMiddleware.deleteUploadedFile`, `google-auth-library`, `jsonwebtoken`, `crypto` |
| Exports | `registerUser`, `loginUser`, `loginWithGoogle`, `startGoogleLogin`, `googleOAuthCallback`, `getGoogleTicket`, `verifyOtp`, `resendOtp`, `forgotPassword`, `resetPassword`, `getCurrentUser`, `updateProfile`, `deleteAccount` |
| Feature | All authentication |
| If removed | No login on any client |
| Critical? | **Critical** |

Defense fact: `loginUser` does **not** return a JWT. It emails OTP. `verifyOtp` returns the token.

###### `providerController.js`

| | |
| --- | --- |
| Layer | Backend |
| Purpose | Create listing as `pending` for role provider; admin can approve |
| Used by | `providerRoutes.js` |
| Imports | `ProviderProfile`, upload helpers |
| Exports | `createProviderProfile`, `getProviders`, `getMyProviders`, `getProviderById`, `updateProvider`, `deleteProvider`, `reviewProviderStatus` |
| Feature | Provider website + admin Providers page |
| If removed | No listings can be saved or approved |
| Critical? | **Critical** |

###### `directoryController.js`

| | |
| --- | --- |
| Layer | Backend |
| Purpose | Citizen-facing read API. `buildDirectoryFilters` **always** starts with `status: 'approved'`. |
| Used by | `directoryRoutes.js` |
| Imports | `ProviderProfile`, `CATEGORY_DEFINITIONS`, `KANDAHAR_DISTRICTS`/`SERVICE_TYPES`, `absoluteImageUrl`, `listCriticalContactsFromDb` |
| Exports | `listDirectoryCategories`, `listDistricts`, `listCriticalContacts`, `listDirectoryContacts`, `getDirectoryContact`, `getAboutOverview` |
| Feature | Mobile home/search/category; provider About stats |
| If removed | Mobile directory empty |
| Critical? | **Critical** |

###### Other controllers (same pattern)

| File | Exports | Used by | If removed |
| --- | --- | --- | --- |
| `callController.js` | `createCallEvent`, `listCallEvents` | `callRoutes.js` | Call log API gone |
| `usersController.js` | `listMobileUsers`, `deleteMobileUser` | `usersRoutes.js` | Admin Users page gone |
| `criticalContactController.js` | CRUD + re-exports store helpers (routes only use CRUD) | `criticalContactRoutes.js` | Admin cannot edit 119/102 extras |
| `policyController.js` | get/update/ensure for policy, terms, Benawa | `policyRoutes.js`, `index.js` seed | Legal pages empty/500 |
| `siteContactController.js` | `getSiteContact`, `updateSiteContact`, `ensureSiteContact` | `siteRoutes.js`, `index.js` | Contact page empty |
| `mediaController.js` | `serveProviderImage` | `index.js` GET `/uploads/:filename` | Listing photos 404 (Mongo still has `imageData`) |

All of these are **critical** for their named feature.

---

##### Folder: `backend/utils/` and `backend/data/`

| File | Purpose | Used by | Exports | Critical? |
| --- | --- | --- | --- | --- |
| `emailService.js` | Send OTP via Brevo HTTPS, Resend, Gmail SMTP, or print to logs | `authController`, `index.js` `/health` | `sendOtpEmail`, `sendOtpEmailBackground`, `getMailConfig`, `getMailTransport`, `isOtpDevMode`, `assertMailReady` | **Critical** for email OTP |
| `googleOAuth.js` | In-memory PKCE `Map` of tickets (lost on restart) | `authController` only | `createTicket`, `getTicket`, `completeTicket`, `consumeTicket`, `pkcePair`, `htmlPage`, `publicApiUrl`, `APP_GOOGLE_RETURN` | **Critical** for admin/provider Google |
| `ensureAdminUser.js` | Create/migrate admin from `ADMIN_EMAIL` / `ADMIN_PASSWORD` | `index.js` only | `ensureAdminUser` | **Critical** first deploy; later **optional** if an admin already exists |
| `criticalContactsStore.js` | Seed `CRITICAL_CONTACTS` into Mongo; public mapper | `index.js`, `directoryController`, `criticalContactController` | `toPublicContact`, `listCriticalContactsFromDb`, `ensureCriticalContacts` | **Critical** for 119/102 |
| `data/serviceTypes.js` | Shared enums | models + validation routes | `SERVICE_TYPES`, `KANDAHAR_DISTRICTS` | **Critical** |
| `data/categories.js` | Icons/colors/trilingual titles | `directoryController` | `CATEGORY_DEFINITIONS` | **Critical** for category API |
| `data/criticalContacts.js` | Literal 119 and 102 objects | `criticalContactsStore` | `CRITICAL_CONTACTS` | **Critical** seed source |
| `scripts/upsertAdmin.js` | CLI admin upsert | humans (`node scripts/upsertAdmin.js`) | none | **Optional** (startup seeder already exists) |

---

### 2.5 Admin website — `admin/`

#### Folder: `admin/`

- **Purpose:** Administrator dashboard. Vite React SPA. Dev **5175**. Production static `dist/` on Render.  
- **Does not import** `provider/` or `mobileProject/` or `backend/` source. Talks to the API via `fetch`.  
- **If removed:** providers still submit listings; nobody can approve them from a UI.  
- **Critical** for the approval workflow.

#### Configuration

| File | Purpose | Used by | If removed | Critical? |
| --- | --- | --- | --- | --- |
| `admin/package.json` | React 19, react-router-dom 7, Vite 7 | npm | cannot build | **Critical** |
| `admin/vite.config.js` | Dev port 5175, `/api` proxy to `localhost:4000`, copies `404.html` | Vite | wrong port / SPA reloads 404 | **Critical** |
| `admin/index.html` | Shell, theme flash, mounts `/src/main.jsx` | Vite | no page | **Critical** |
| `admin/public/_redirects` | `/* → /index.html 200` for static hosts | copied into `dist/` | deep links 404 | **Critical** on Netlify-style hosts; Render also uses the 404.html copy |

#### Entry and routing

###### `src/main.jsx`

Wraps `App` with `ThemeProvider` → `LanguageProvider` → `AuthProvider`. **Critical.**

###### `src/App.jsx`

| Route | Page file | Guard |
| --- | --- | --- |
| `/login` `/otp` `/forgot-password` | Login, Otp, ForgotPassword | public |
| `/` | Overview | `ProtectedRoute` + `DashboardLayout` |
| `/providers` | Providers | same |
| `/users` | Users | same |
| `/calls` | Calls | same |
| `/critical-contacts` | CriticalContacts | same |
| `/site-contact` `/policy` `/terms` `/benawa` | CMS pages | same |

**Exports:** default `App`. **Used by:** `main.jsx`. **If removed:** no routes. **Critical.**

###### `components/auth/ProtectedRoute.jsx`

- **Imports:** `useAuth`.  
- **Logic:** if not authenticated or `role !== 'admin'` → `/login`.  
- **Used by:** `App.jsx`. **Critical.**

###### `components/layout/DashboardLayout.jsx`

- **Imports:** `Sidebar`, `TopBar`, `Outlet`.  
- **Used by:** `App.jsx`. Shell for every logged-in page. **Critical** for navigation.

#### HTTP layer — `admin/src/api/`

All of these import `apiRequest` from `http.js`. None import backend files.

| File | Exports | Used by pages | API path |
| --- | --- | --- | --- |
| `http.js` | `apiRequest`, `resolveImageUrl`, `subscribeToAuthReset` | every api module; AuthContext (reset). **401 clears `bk_admin_*` and broadcasts `bk-auth-expired`.** | CSRF + JWT |
| `auth.js` | `loginUser`, `verifyOtp`, `resendOtp`, `forgotPassword`, `resetPassword`, `startGoogleLogin`, `getGoogleTicket` | AuthContext, Login, ForgotPassword | `/api/auth/*` |
| `providers.js` | `fetchProviders`, `reviewProviderStatus`, `deleteProviderProfile` (also unused create/update/getById wrappers) | Overview, Providers | `/api/providers` |
| `users.js` | `fetchAppUsers`, `deleteAppUser` | Users.jsx | `/api/users` |
| `calls.js` | `fetchCallEvents` | Calls.jsx | `/api/calls` |
| `criticalContacts.js` | CRUD helpers | Overview, CriticalContacts | `/api/critical-contacts` |
| `site.js` | site + policy + terms + Benawa fetch/update | SiteContact, Policy, Terms, Benawa | `/api/site`, `/api/policy` |
| `health.js` | `pingHealth` | Sidebar.jsx only | `/health` |

`http.js` is **critical**. Removing it breaks every admin network call.

**Unused wrappers (optional):** `createProviderProfile` / `updateProviderProfile` / `getProviderById` in `admin/src/api/providers.js` are not imported by any page. Admin UI lists and reviews; it does not add listings.

#### State

| File | Exports | Storage key | Used by |
| --- | --- | --- | --- |
| `context/AuthContext.jsx` | `AuthProvider`, `useAuth` | via session.js | Login, OTP, ProtectedRoute, layout |
| `utils/session.js` | `persistSession`, `readSession`, `clearSession`, `getStoredToken` | `bk_admin_token`, `bk_admin_user` | http.js, AuthContext |
| `context/LanguageContext.jsx` | `LanguageProvider`, `useLanguage` | `bk-admin-language` | almost every page |
| `i18n/messages.js` | `messages`, `SERVICE_LABELS`, `STATUS_LABELS`, `DISTRICT_LABELS` | — | LanguageContext |
| `context/ThemeContext.jsx` | `ThemeProvider`, `useTheme` | `bk-admin-theme` | ThemeToggle, index.html script |

Auth + session are **critical**. Theme is **optional** polish. Language is **critical** for the trilingual defense story, optional if you only demo English.

#### Pages (each default-export a page component; only used by `App.jsx`)

| Page | Imports that matter | Feature | If removed | Critical? |
| --- | --- | --- | --- | --- |
| `Login.jsx` | `useAuth`, `startGoogleLogin` | Admin sign-in | cannot enter dashboard | **Critical** |
| `Otp.jsx` | `completeOtp` | OTP after password | email login incomplete | **Critical** for email path |
| `ForgotPassword.jsx` | `forgotPassword`, `verifyOtp`, `resetPassword` | Reset | cannot recover password | **Optional** if you know the password |
| `Overview.jsx` | `fetchProviders`, `fetchCriticalContacts` | Dashboard pulse | home empty | **Optional** (other pages still work) |
| `Providers.jsx` | `fetchProviders`, `reviewProviderStatus`, `deleteProviderProfile` | Approve listings | **pending listings never go live** | **Critical** |
| `Users.jsx` | `fetchAppUsers`, `deleteAppUser` | Mobile accounts | cannot manage citizens | important, not call-path |
| `Calls.jsx` | `fetchCallEvents` | Call log | no analytics | **Optional** for calling |
| `CriticalContacts.jsx` | critical CRUD | Extra hotlines | 119/102 still seed from backend | important |
| `SiteContact.jsx` / `Policy.jsx` / `Terms.jsx` / `Benawa.jsx` | `site.js` + `LegalDocument.jsx` | CMS | legal pages stale | Play policy |
| `LegalDocument.jsx` | LanguageContext only | Shared CMS editor | Policy/Terms/Benawa pages break | **Critical** for those three routes |
| `NotFound.jsx` | — | 404 | unknown URLs blank | **Optional** |

#### Shared UI (frontend, mostly optional chrome)

| File | Used by | Critical? |
| --- | --- | --- |
| `Sidebar.jsx` | DashboardLayout; also `pingHealth` | **Critical** for navigation |
| `TopBar.jsx` | DashboardLayout | important |
| `GoogleSignInButton.jsx` | Login | **Optional** if using email |
| `utils/googleAuth.js` | Login (`waitForGoogleTicket`) | **Critical** for web Google |
| `utils/otp.js` | Otp, ForgotPassword | OTP input UX |
| `hooks/useDesktopTable.js` | Providers, Users, Calls, CriticalContacts | responsive tables; **optional** |
| `StatusBadge.jsx`, `ProviderImage.jsx`, `MetricCard.jsx`, `EmptyState.jsx`, `PasswordInput.jsx`, `BenawaLogo.jsx`, `ThemeToggle.jsx`, `AuthLanguageBar.jsx` | various pages | **Optional** UI |
| `data/developer.js` | Login, Sidebar | developer/provider links; **optional** |

---

### 2.6 Provider website — `provider/`

#### Folder: `provider/`

- **Purpose:** Service providers submit and edit listings. Dev **5176**. Also hosts Play legal **static HTML** under `public/`.  
- **If removed:** no self-service listing intake; admin could still exist but has no create form in the UI.  
- **Critical** for the provider user story.

#### Configuration

| File | Purpose | Critical? |
| --- | --- | --- |
| `provider/package.json` | React, Router, Tailwind 4; `build` also runs `scripts/publish-delete-account.mjs` | **Critical** |
| `provider/vite.config.js` | Port 5176, Tailwind plugin, `404.html` copy. **No `/api` proxy** (unlike admin) — browser calls `VITE_API_URL` / localhost:4000 directly | **Critical** |
| `provider/index.html` | Mounts `src/main.jsx` | **Critical** |
| `provider/public/_redirects` | `/* → /index.html 200` | **Critical** on static hosts that honor `_redirects` |
| `public/privacy.html`, `terms.html`, `delete-account.html` | Play Store URLs rewritten in `render.yaml`. Build also runs `scripts/publish-delete-account.mjs` (extensionless `/delete-account` copy). | **Critical** for Play listing; optional for in-app React Privacy/Terms pages |

#### Entry and routing

###### `src/main.jsx` — Theme → Language → Auth → App. **Critical.**

###### `src/App.jsx` — `createBrowserRouter`

| Path | Page export | Feature |
| --- | --- | --- |
| `/` | `Home` | My listings |
| `/addcontact` | `AddContact` | Create pending listing |
| `/viewcontact/:id` `/editcontact/:id` | View / Edit | Manage own listing |
| `/login` `/signup` `/otp` `/forgot-password` | auth pages | Account |
| `/profile` | Profile | `/api/auth/me`, delete account |
| `/about` `/contact` `/privacy` `/terms` `/delete-account` | CMS/legal | Public info |
| `errorElement` | `ErrorPage` | Router errors |

**If `App.jsx` removed:** no provider UI. **Critical.**

###### `components/layout/AppLayout.jsx`

Imports `Header`, `Footer`, `Loading`, `Outlet`. Used only by `App.jsx`. **Critical** for chrome.

There is **no ProtectedRoute**. Pages check `useAuth()` themselves (Home/AddContact redirect if logged out). Unlike admin, provider `http.js` does **not** clear the session on HTTP 401. Auth APIs are called from the pages; `AuthContext.login` only writes `ec_auth_*` to localStorage.

#### HTTP — `provider/src/api/`

| File | Exports | Used by | Critical? |
| --- | --- | --- | --- |
| `http.js` | `apiRequest`, `API_BASE_URL`, `resolveImageUrl` (`API_BASE_URL` is not imported elsewhere) | all api modules, Home/View/Edit | **Critical** |
| `auth.js` | register/login/OTP/Google/me/delete | Login, SignUp, Otp, ForgotPassword, Profile, `useGoogleLogin` | **Critical** |
| `providers.js` | `fetchMyProviders`, `createProviderProfile`, `getProviderById`, `updateProviderProfile`, `deleteProviderProfile` | Home, AddContact, View, Edit | **Critical** |
| `site.js` | fetch site/policy/terms/Benawa | Contact, Privacy, Terms, About, **Footer** (`fetchSiteContact`) | legal/about |
| `about.js` | `fetchAboutOverview` | About.jsx → `GET /api/directory/about` | About stats |

**Unused (optional wrappers):** `fetchProviders` and `reviewProviderStatus` in `provider/src/api/providers.js` are **not imported by any page**. Providers cannot approve themselves.

#### State and helpers

| File | Exports | Used by | Critical? |
| --- | --- | --- | --- |
| `context/AuthContext.jsx` | `AuthProvider`, `useAuth` (`login` = persist JWT) | auth pages, Home, forms | **Critical** |
| `utils/authStorage.js` | `saveAuthSession`, `getAuthToken`, `getStoredUser`, `clearAuthSession` | http.js, AuthContext | **Critical** |
| `hooks/useGoogleLogin.js` | `useGoogleLogin` | Login, SignUp | Google path |
| `utils/googleAuth.js` | `googleReturnUrl`, `readGoogleTicketId`, `waitForGoogleTicket` | `useGoogleLogin` | Google path |
| `utils/providerForm.js` | `buildProviderFormData` | AddContact, EditContact | **Critical** for image POST |
| `utils/imageValidation.js` | `validateProviderImage`, 5 MB / MIME list | AddContact, EditContact | client-side check; server still validates |
| `data/serviceOptions.js` | `SERVICE_TYPES`, `KANDAHAR_DISTRICTS`, `districtLabel` | Add/Edit/View/About | **Critical** for valid enums |
| `utils/otp.js` | OTP input helpers | Otp, ForgotPassword | email OTP UX |
| Language/Theme contexts | `translate`, theme class. Language is **not** persisted in localStorage. `toggleLanguage` is exported but unused (Header uses `LanguageSwitcher` / `setLanguage`). | most pages | language **important**; theme **optional** |

#### Pages

| Page | Key imports | If removed | Critical? |
| --- | --- | --- | --- |
| `AddContact.jsx` | `createProviderProfile`, `buildProviderFormData` | cannot submit listings | **Critical** |
| `Home.jsx` | `fetchMyProviders`, `deleteProviderProfile` | cannot see own listings | **Critical** |
| `EditContact.jsx` | `updateProviderProfile` | cannot fix a listing | important |
| `ViewContact.jsx` | `getProviderById` | no read-only detail | **Optional** |
| `Login.jsx` / `SignUp.jsx` / `Otp.jsx` | auth API + Google hook | cannot authenticate | **Critical** |
| `Profile.jsx` | `fetchCurrentUser`, `deleteAccount` | no account page | Play delete-account in-app |
| `Contact.jsx` | `fetchSiteContact` | HQ phones hidden | **Optional** |
| `About.jsx` | `fetchAboutOverview`, `fetchBenawa` | about empty | **Optional** |
| `Privacy.jsx` / `Terms.jsx` / `DeleteAccount.jsx` | policy API or static copy | legal in SPA gone; `public/*.html` still serves Play | split |
| `ErrorPage.jsx` | router error | uncaught route errors | **Optional** |

UI widgets (`Header`, `BenawaLogo`, `PasswordInput`, `GoogleSignInButton`, `LanguageSwitcher`, `ThemeToggle`, `DeveloperContact`, `Loading`) are **optional chrome** except Header, which the layout always renders. `Footer.jsx` is chrome **and** it calls `GET /api/site/contact` for the support email. `DeleteAccount.jsx` has **no API** (instructions only; real `DELETE /api/auth/delete` is on Profile).

---

### 2.7 Mobile app — `mobileProject/`

#### Folder: `mobileProject/`

- **Purpose:** Citizen (beneficiary) Android app. Expo SDK 57, Expo Router, React Native 0.86.  
- **Canonical IDs:** `af.bashper.khidmatuna`, scheme `bashperkhidmatuna`.  
- **If removed:** citizens have no app; API and websites still run.  
- **Critical** for the citizen user.

#### Configuration

| File | Purpose | Used by | Critical? |
| --- | --- | --- | --- |
| `package.json` | `"main": "app/entry.tsx"`, Expo 57, Google Sign-In, AsyncStorage | Expo CLI / EAS | **Critical** |
| `app.json` | name, icons, splash, location permission, Play legal URLs on provider host | Expo | **Critical** |
| `eas.json` | preview APK, production AAB, `EXPO_PUBLIC_API_URL`, Google web client id | EAS | **Critical** for store builds |
| `app/entry.tsx` | `export { default } from "expo-router/entry"` | package.json main | **Critical** |

#### Expo Router files (`app/`) vs screens (`src/screens/`)

Route files are thin: they only import a screen. **Used by:** Expo Router (file-based). **If a route file is removed:** that URL 404s.

| Route file | Imports | Feature |
| --- | --- | --- |
| `app/_layout.tsx` | `AppProvider`, `AppNavigator`, splash | Root |
| `app/index.tsx` | `Redirect` to `/home` | Default URL |
| `app/(tabs)/_layout.tsx` | `BottomTabNavigator` | Tabs |
| `app/(tabs)/home.tsx` | `HomeScreen` | Categories |
| `app/(tabs)/search.tsx` | SearchScreen | Search |
| `app/(tabs)/favorites.tsx` | FavoritesScreen | Saved (on-device) |
| `app/(tabs)/profile.tsx` | ProfileScreen | Account |
| `app/category/[type].tsx` | `CategoryScreen` | One service type |
| `app/contact/[id].tsx` | ContactScreen | One contact + Call |
| `app/auth/login.tsx` etc. | Login/Signup/Otp/Forgot screens | Auth |
| `app/auth/google.tsx` | leftover | `<Redirect href="/auth/login" />` — old browser Google callback, not the live native ID-token path |
| `app/about.tsx`, `account.tsx`, `privacy.tsx` | matching screens | About / account / privacy |
| `app/terms.tsx` | `PrivacyScreen` with `kind="terms"` | Terms of use (same component as privacy) |

**`app/_layout.tsx` is critical.** Tabs/home are critical. Privacy/terms are Play/legal.

#### Navigation

| File | Exports | Used by | If removed |
| --- | --- | --- | --- |
| `src/navigation/AppNavigator.tsx` | default stack of `(tabs)`, category, contact, auth, about | `_layout.tsx` | no stack |
| `src/navigation/BottomTabNavigator.tsx` | Home / Search / Saved / Profile tabs | `(tabs)/_layout.tsx` | no tabs |

Both **critical**.

#### `src/context/AppContext.tsx` — the mobile brain

| | |
| --- | --- |
| Layer | Frontend |
| Purpose | Single context for language, theme, JWT, directory cache, favorites, search, dial |
| Contains | `loadContacts`, `performSearch`, `login`/`register`/`verifyEmailOtp`/`loginWithGoogle`, `callContact` (POST `/api/calls` then `tel:`), `toggleFavorite` (AsyncStorage only) |
| Used by | `_layout.tsx` (`AppProvider`) and **every screen** via `useAppContext` |
| Imports | `api.ts`, `auth.ts`, `calls.ts`, `constants.ts`, `helpers.ts`, AsyncStorage, expo-location |
| Exports | `AppProvider`, `useAppContext` |
| Feature | Almost the entire mobile product |
| If removed | App shell mounts but no data, no login, no call helper |
| Critical? | **Critical** |

Favorites are **not** a backend collection. Removing AppContext favorites logic only loses local saves.

#### Services

| File | Exports | Used by | If removed |
| --- | --- | --- | --- |
| `src/services/api.ts` | `apiRequest`, `fetchCategories`, `fetchContactsByCategory`, `fetchContactById`, `searchContactsRemote`, `fetchCriticalContacts`, `fetchPolicy`, `fetchTerms`, `fetchBenawa`, `fetchAboutOverview`. `fetchDistricts` is **exported but never called**. | AppContext; privacy/terms/about screens | directory dead |
| `src/services/auth.ts` | login/register/Google/OTP/profile helpers. `startGoogleLoginRequest` and `pollGoogleTicket` are **dead leftover web-ticket exports**. | AppContext; ForgotPassword; GoogleSignInButton | auth dead |
| `src/services/calls.ts` | `reportCallEvent` | AppContext `callContact` | call still opens dialer; admin log empty |
| `src/services/googleNative.ts` | `signInWithGoogleNative` | Login/Signup | Android Google dead; email OTP remains |

`api.ts` and `auth.ts` are **critical**. `calls.ts` is **optional** for placing a call. `googleNative.ts` is **optional** if you demo email login.

#### Constants, helpers, theme

| File | Role | Used by | Critical? |
| --- | --- | --- | --- |
| `src/utils/constants.ts` | `API_BASE_URL`, `GOOGLE_WEB_CLIENT_ID`, `CRITICAL_CONTACTS` (119/102), `STORAGE_KEYS` (`bashper.token` …), `translations`, `CATEGORY_DEFINITIONS` | AppContext, helpers, Google | **Critical** |
| `src/utils/helpers.ts` | `openDialer`, `filterContactsByQuery`, `mergeCriticalIntoDirectory`, `resolveImageUrl`, `isValidAfghanPhone` | AppContext, screens | **Critical** for call + search |
| `src/utils/types.ts` | TypeScript shapes | services + context | compile-time; **critical** for TS build |
| `src/theme/colors.ts` / `safeLayout.ts` | colors, insets | context, navigators | UI |
| `src/utils/expoEnv.ts` | `isExpoGo` | Google native, layout | Expo Go vs custom build |

#### Screens and components

Screens (`HomeScreen`, `SearchScreen`, `FavoritesScreen`, `ProfileScreen`, `CategoryScreen`, `ContactScreen`, auth screens, `AboutScreen`, `AccountScreen`, `PrivacyScreen`) **do not call fetch themselves** for directory/auth: they call `useAppContext()`. `app/privacy.tsx` and `app/terms.tsx` both render `PrivacyScreen`; that screen calls `fetchPolicy` / `fetchTerms` from `api.ts`. There is no `TermsScreen.tsx`.

Components (`SearchBar`, `CategoryCard`, `ContactCard`, `DirectoryAuthGate`, `AppSplash`, `AppTabBar`, `GoogleSignInButton`, `Header`, `OtpCodeInput`, `PasswordInput`, …) are **frontend UI**. `DirectoryAuthGate` is **critical** because directory GETs require JWT. `ContactCard` is **critical** for Call. Chrome components are **optional**.

---

### 2.8 Cross-app dependency (what imports what)

```text
admin pages  → admin/src/api/*.js → admin/src/api/http.js → HTTPS → backend/index.js
provider pages → provider/src/api/*.js → provider/src/api/http.js → HTTPS → backend/index.js
mobile screens → AppContext → mobileProject/src/services/*.ts → HTTPS → backend/index.js

backend/index.js → routes → (middleware) → controllers → models → MongoDB
```

There is **no** `import` from admin into provider, or from mobile into backend. Shared ideas (service types, CSRF, JWT) are **duplicated as HTTP contracts**, not shared packages.

---

### 2.9 “If we delete this, what breaks?” — viva short list

| Delete | Citizen app | Provider site | Admin site | API |
| --- | --- | --- | --- | --- |
| `backend/index.js` | no API | no API | no API | dead |
| `User.js` | cannot log in | cannot log in | cannot log in | auth 500 |
| `ProviderProfile.js` | empty directory | cannot save listing | cannot approve | 500 |
| `directoryController.js` | empty categories | About stats fail | (admin uses `/api/providers` instead) | directory 500 |
| `authController.js` | no session | no session | no session | auth 500 |
| `reviewProviderStatus` path | never sees new clinics | listing stays pending | cannot approve | — |
| `admin/src/App.jsx` | unchanged | unchanged | blank | unchanged |
| `provider AddContact.jsx` | unchanged | cannot add | unchanged | unchanged |
| `AppContext.tsx` | app hollow | unchanged | unchanged | unchanged |
| `CallEvent.js` | dialer still opens | unchanged | Calls page empty | POST `/api/calls` 500 |
| Theme toggle files | looks worse | looks worse | looks worse | unchanged |

---

### 2.10 Optional vs leftover (do not over-claim)

| Item | Verdict |
| --- | --- |
| Root `app.json` / `eas.json` | Leftover. Real mobile config is under `mobileProject/` |
| `fyp-diagrams/` | Defense pictures only |
| `backend/scripts/upsertAdmin.js` | Optional CLI; `ensureAdminUser` already runs at boot |
| Rate limiters | Production hardening; demo still runs without them in principle |
| Theme toggles, logos, MetricCard, EmptyState | Presentation |
| Provider `fetchProviders` / `reviewProviderStatus` API wrappers | Exported but unused by pages |
| Admin `createProviderProfile` API wrapper | Exported but unused by pages |
| `calls.ts` failure | Call still opens the phone dialer |

Part 2 is the directory map. Later parts should walk one module at a time (for example authController line by line), not repeat this inventory.

---

---

<a id="sec-05"></a>
## 5. Mobile Application

> Citizen Expo app under `mobileProject/`. Guests: 119/102. Directory: beneficiary JWT.

This is the **citizen Android app** under `mobileProject/`. Expo SDK 57, React Native 0.86, React 19, Expo Router. Package name `af.bashper.khidmatuna`. It talks to the same Express API as the websites, using `fetch` in `src/services/api.ts` — **not Axios**.

**How to say it in one sentence:** guests can call 119 and 102 offline; everything else in the directory needs a beneficiary JWT.

Screens almost never call `fetch` themselves. Directory, login, call logging, and favorites go through `useAppContext()`. The two exceptions are `AboutScreen` and `PrivacyScreen`, which call `api.ts` directly.

Expo Router files in `app/` are **thin wrappers**. Real UI lives in `src/screens/`. There is **no** `TermsScreen.tsx`. `app/terms.tsx` renders `PrivacyScreen` with `kind="terms"`. NativeWind is in `package.json` but screens use `StyleSheet`, not `className`. `expo-auth-session` is installed; the **live** Google path is `@react-native-google-signin/google-signin` in `googleNative.ts`.

### 8.0 Guest vs signed-in (what the panel will see)

| Surface | Logged out | Logged in (`user` set, JWT in `bashper.token`) |
| --- | --- | --- |
| Home 119 / 102 tiles | Shown; `callContact` opens `tel:` | Same |
| Home category grid | Hidden; `DirectoryAuthGate` | Shown |
| Search / category lists | Gate | GET `/api/directory/contacts` with Bearer |
| Contact 119 / 102 | Allowed without login | Same |
| Other contact IDs | Gate | GET `/api/directory/contacts/:id` if not cached |
| Favorites | Guard card → login | AsyncStorage `bashper.favorites.{userId}` |
| Profile | Login / signup rows | Account, logout, delete |

---

### 8.1 Boot sequence (what runs before the first screen)

**Files:** `app/entry.tsx` → `expo-router/entry` → `app/_layout.tsx` → `AppProvider` (`src/context/AppContext.tsx`) → `RootShell` → `AppNavigator`.

**`RootLayout`** wraps `SafeAreaProvider` then `AppProvider` then `RootShell`. No screen mounts outside that tree, so every screen can call `useAppContext()`.

**`RootShell` state:** `showSplash` starts `true`. It reads `isReady`, `colors`, `themeMode` from context.

**Splash logic (panel-ready):**

1. `SplashScreen.preventAutoHideAsync()` at module load so the native splash stays until JS is ready.
2. `hydrate()` in `AppProvider` loads AsyncStorage (language, theme, token, user, caches). Then `setIsReady(true)`. A 2-second failsafe also sets `isReady` if storage hangs.
3. When `isReady` becomes true, `RootShell` waits until **at least 1200 ms** have passed since mount (`MIN_SPLASH_MS`), then `hideNativeSplash()` and `setShowSplash(false)`.
4. A **4-second** failsafe hides splash even if hydrate never finishes.
5. While splash is up, the navigator is rendered with `opacity: 0` and `pointerEvents="none"` so the first paint is the branded `AppSplash`, not a flash of Home.

**`hydrate` logical blocks** (`AppContext.tsx`):

1. `AsyncStorage.multiGet` of language, contacts cache, token, user, favorites, lastSync, districtFilter, theme, criticalContacts, apiBase.
2. If stored `bashper.api-base` ≠ current `API_BASE_URL`, wipe token/user/contacts/lastSync (stops a stale JWT talking to a new host).
3. Restore language (`en` / `ps` / `dr`) and theme (`light` / `dark`).
4. If a token exists, `GET /api/auth/me`. **401** → delete token and user. Network error → keep the cached user so the app still opens offline.
5. Restore critical lines via `sanitizeCriticalContacts` (drops old fire/112 rows; keeps 119 and 102).
6. If token + contacts cache exist, merge cache with critical lines; otherwise seed only bundled 119/102.
7. Favorites: prefer `bashper.favorites.{userId}`; else migrate the old device-wide `bashper.favorites` key into that scoped key.

After hydrate, a second boot request `GET /api/directory/critical` (public, no JWT) refreshes 119/102 if the network is up.

`CopyToast` mounts only after splash hides. It displays `toastMessage` from context (copy-number feedback).

---

### 8.2 Navigation (exact routes)

**Stack:** `src/navigation/AppNavigator.tsx` — Expo Router `Stack`. Custom header `StackAppBar`. Auth screens use `presentation: "modal"`. Tabs hide the stack header.

**Tabs:** `src/navigation/BottomTabNavigator.tsx` — `initialRouteName="home"`, `lazy: false`, `detachInactiveScreens={false}`. All four tabs stay mounted. Custom `AppTabBar` (MaterialCommunityIcons + haptics).

`app/index.tsx` is `<Redirect href="/home" />`. `app/auth/google.tsx` is a leftover deep-link that **always** `<Redirect href="/auth/login" />`. It is **not** the live Google path.

| Route file | Screen file | Path |
| --- | --- | --- |
| `app/(tabs)/home.tsx` | `HomeScreen.tsx` | `/home` |
| `app/(tabs)/search.tsx` | `SearchScreen.tsx` | `/search` |
| `app/(tabs)/favorites.tsx` | `FavoritesScreen.tsx` | `/favorites` |
| `app/(tabs)/profile.tsx` | `ProfileScreen.tsx` | `/profile` |
| `app/category/[type].tsx` | `CategoryScreen` with `categoryId={type ?? "police"}` | `/category/hospital` |
| `app/contact/[id].tsx` | `ContactScreen` with `contactId={id}` (null if missing id) | `/contact/critical-police-119` |
| `app/auth/login.tsx` | `LoginScreen.tsx` | `/auth/login` |
| `app/auth/signup.tsx` | `SignupScreen.tsx` | `/auth/signup` |
| `app/auth/otp.tsx` | `OtpScreen.tsx` | `/auth/otp` |
| `app/auth/forgot-password.tsx` | `ForgotPasswordScreen.tsx` | `/auth/forgot-password` |
| `app/about.tsx` | `AboutScreen.tsx` | `/about` |
| `app/account.tsx` | `AccountScreen.tsx` | `/account` |
| `app/privacy.tsx` | `PrivacyScreen` default `kind="privacy"` | `/privacy` |
| `app/terms.tsx` | `PrivacyScreen kind="terms"` | `/terms` |

Tab labels come from `t("tabHome")` etc. (English / Pashto / Dari in `constants.ts` `translations`).

---

### 8.3 `AppContext` functions the panel can ask about

`token` is **in-memory state**, not exported on the context value. Screens see `user`. HTTP helpers close over `token`.

#### `t(key)`

Looks up `translations[key][language]`. Copy is a plain object in `constants.ts`, not i18next.

#### `callContact(contact, phoneNumber?)`

1. Pick `phoneNumber` argument or `contact.phoneNumber`. Empty → return.
2. Fire-and-forget `reportCallEvent(...)` → `POST /api/calls` with Bearer if `token` exists. `.catch(() => {})` so a failed log **never** blocks the dialer.
3. `await openDialer(number)` → `Linking.openURL('tel:…')`.

Payload fields: `phoneNumber`, `serviceType: contact.category`, `serviceName`, `organization`, `contactId`, `source: "critical" | "directory"`, `district`.

#### `loadContacts(categoryId, force?)`

1. `applyFilters` = district chip (`filterContactsByDistrict`) then GPS sort (`sortContactsByLocation`).
2. **No token:** return only `criticalLines` in that category (119 or 102). No network.
3. Cached category and `force` is false: return cache (still filtered).
4. Else `setIsSyncing(true)`, `GET /api/directory/contacts?category=&district=`, merge critical lines, write `bashper.contacts-cache`, `setIsOffline(false)`.
5. Catch: `setIsOffline(true)`, return critical + cache. Finally clear syncing.

Critical contacts **always pass** the district filter (`filterContactsByDistrict` returns `true` when `contact.isCritical`).

#### `getContact(contactId, force?)`

Lookup order without force: critical list → directory cache → favorites. If force or miss, and token exists: `GET /api/directory/contacts/:id`. On failure, fall through to those same local copies. Returns `null` if nothing found.

#### `performSearch(query)`

Empty query or **no token** → `searchResults = []` (signed-out search is empty, not a local scan). Else  `GET /api/directory/contacts?search=` then client-side `filterContactsByQuery` + district. If remote returns nothing, search **cached directory + critical**. Network error: same local fallback, `isOffline = true`.

#### `login` / `register` / `verifyEmailOtp` / `loginWithGoogle`

Already traced in Part 7. Mobile specifics:

- `login` always sends `role: "beneficiary"`.
- `register` from SignupScreen also sends `role: "beneficiary"`.
- OTP success that returns a non-beneficiary user throws: *Use the provider portal…*
- `persistAuthState` sets token/user, refreshes favorites, writes AsyncStorage off the critical path, then `GET /api/directory/categories`.

#### `toggleFavorite(contactId)`

No `user` → `Alert.alert` login required. Else add/remove in memory and write `bashper.favorites.{userId}`. **No favorites API.**

#### `logout`

Nulls token/user, clears favorites **in memory**, resets directory to bundled 119/102, removes `bashper.token`, `bashper.user`, `bashper.contacts-cache`. **Does not** delete `bashper.favorites.{userId}` so the next login restores hearts.

#### `deleteAccount`

`DELETE /api/auth/delete` with Bearer, then `logout()`.

#### `updateProfile`

`PATCH /api/auth/me` `{ fullName, phoneNumber }`, then overwrite `bashper.user`. Email is not in the payload (backend locks email).

#### `requestLocation`

`Location.requestForegroundPermissionsAsync` → `getCurrentPositionAsync` → `reverseGeocodeAsync` → `userDistrict` from `district` or `city` or `region`. Failures are swallowed. Used only to **sort** category lists, not as a required GPS lock.

---

### 8.4 Shared pieces screens reuse

| File | Role |
| --- | --- |
| `DirectoryAuthGate.tsx` | Lock card; buttons `router.push("/auth/login")` and `/auth/signup` |
| `ContactCard.tsx` | List row: photo, name, district, Call / SMS / share / heart; tap → `/contact/:id` |
| `CategoryCard.tsx` | 48% grid tile; `localize(title)` |
| `SearchBar.tsx` | If `onPress` is set it is a **button** (Home). Else a real `TextInput` (Search) |
| `Header.tsx` | Brand, hello/guest, online/offline badge from `lastSyncedAt` / `isOffline` |
| `ScreenHeading.tsx` | Title block; `brand` shows `BrandMark` |
| `AuthScreenLayout.tsx` | Keyboard-aware auth chrome; `useAuthFieldFocus` |
| `OtpCodeInput.tsx` | 6-digit pad; Android `autoComplete="sms-otp"` |
| `PasswordInput.tsx` | Show/hide; `error` paints danger border |
| `GoogleSignInButton.tsx` | Native ID token then `POST /api/auth/google` |
| `EmptyState.tsx` | Icon + title + optional subtitle |
| `AppDialog.tsx` | Modal for login errors and delete confirm |
| `pullRefresh.ts` | `usePullToRefresh` + `RefreshControl` via `createElement` (NativeWind JSX crash workaround) |
| `AppTabBar.tsx` | Floating four-tab dock |
| `useSafeLayout` | `tabSafeBottom` / `stackSafeBottom` so lists clear the dock |

**`ContactCard` interactions:** tap card → details. Heart → `onFavoriteToggle`. Call → `callContact`. SMS → `openSMS` (`sms:`), alert if unsupported. Share → `Share.share`. Long-press phone → `copyNumber`.

---

### 8.5 HomeScreen

1. **File:** `src/screens/HomeScreen.tsx` — route `app/(tabs)/home.tsx`
2. **Purpose:** First tab. Offline 119/102 always. Categories only after login.
3. **Components:** `Header`, `SearchBar` (press-only), SOS tiles, `CategoryCard`, `DirectoryAuthGate`, `ScrollView` + pull-refresh
4. **State:** none local. Pull-refresh from `usePullToRefresh(refreshApp)`
5. **Props:** none (route has no params)
6. **Hooks:** `useRouter`, `useAppContext`, `useSafeLayout`, `useCallback`, `usePullToRefresh`
7. **API (via context):** pull-to-refresh → `refreshApp` → `GET /api/directory/categories` (JWT), `GET /api/directory/critical` (public), reload favorites from disk. Tiles call `callContact` → `POST /api/calls` then `tel:`
8. **Navigation:** `/search`; `/category/${slug}`
9. **Interactions:** pull refresh; tap search bar; tap SOS tile to call; long-press SOS to copy; tap category
10. **Data:** `sanitizeCriticalContacts(criticalContacts)` (119, 102); `categories` from `CATEGORY_DEFINITIONS` or remote
11. **Loading:** no spinner; `Header` shows “Synced …” or offline badge
12. **Errors:** call-log failures ignored; category fetch failure sets `isOffline`
13. **Functions:** `navigateToSearch`, `navigateToCategory`, `reloadHome`
14. **Endpoints:** `GET /api/directory/categories`, `GET /api/directory/critical`, `POST /api/calls` (on tile call)

Guest still sees the SOS card. That is intentional: directory GETs need JWT; 119/102 do not.

---

### 8.6 SearchScreen

1. **File:** `src/screens/SearchScreen.tsx` — `/search`
2. **Purpose:** Type-ahead search of approved listings
3. **Components:** `DirectoryAuthGate` if no user; else `FlashList`, `ScreenHeading`, `SearchBar` (real input), `ContactCard`, `EmptyState`, `ActivityIndicator`
4. **State:** `query` initialized from `useLocalSearchParams().q` **once** (later URL changes do not sync)
5. **Props:** none
6. **Hooks:** `useState`, `useEffect` (300 ms debounce), `useCallback`, `useLocalSearchParams`, `useAppContext`, `usePullToRefresh`, `useSafeLayout`
7. **API:** `performSearch` → `GET /api/directory/contacts?search=`
8. **Navigation:** none of its own; `ContactCard` pushes `/contact/:id`
9. **Interactions:** type (≥ 2 chars fires search); clear; pull refresh; heart; call/SMS/share on card
10. **Data:** `searchResults`
11. **Loading:** `ActivityIndicator` when `searchLoading && query.length >= 2`
12. **Errors:** network → local cache + critical filter; empty → `t("searchEmpty")`. Logged-out `performSearch` clears results
13. **Functions:** debounce effect; `reloadSearch`
14. **Endpoints:** `GET /api/directory/contacts?search=` (and `district` if chip is set from category screen — `selectedDistrict` is global)

`query.trim().length < 2` calls `performSearch("")` which clears the list. Home search bar only **navigates**; it does not pass `q`.

---

### 8.7 FavoritesScreen

1. **File:** `src/screens/FavoritesScreen.tsx` — `/favorites`
2. **Purpose:** On-device bookmarks for the signed-in account
3. **Components:** guest `EmptyState` + login button; empty list `EmptyState`; else `FlashList` of `ContactCard` with `isFavorite`
4. **State:** none besides pull-refresh
5. **Props:** none
6. **Hooks:** `useRouter`, `useAppContext`, `usePullToRefresh` → `refreshFavorites()` (disk only)
7. **API:** **none.** Hearts never hit the backend
8. **Navigation:** guest `router.push("/auth/login")`; cards → contact
9. **Interactions:** login CTA; pull refresh; un-heart; call
10. **Data:** `favorites` array
11. **Loading:** refresh spinner only
12. **Errors:** none on this screen; `toggleFavorite` alerts if contact missing
13. **Functions:** `reloadFavorites`
14. **Endpoints:** none

---

### 8.8 ProfileScreen

1. **File:** `src/screens/ProfileScreen.tsx` — `/profile`
2. **Purpose:** Account hub, language, theme, legal, logout, delete
3. **Components:** local `MenuGroup` / `MenuItem`; `AppDialog`; `ProviderPortalPanel`; `DeveloperContactPanel`
4. **State:** `openPanel` (`language` \| `theme` \| `provider` \| `developer` \| null), `confirmDelete`
5. **Props:** none
6. **Hooks:** `useRouter`, `useAppContext`, `useState`, `usePullToRefresh(refreshApp)`
7. **API:** pull refresh categories/critical; logout local; delete → `DELETE /api/auth/delete`
8. **Navigation:** `/account`, `/auth/login`, `/auth/signup`, `/about`, `/privacy`, `/terms`. Benawa row `Linking.openURL(BENAWA_UNIVERSITY_URL)`. Provider panel opens `https://bashperkhidmatuna-provider.onrender.com`
9. **Interactions:** expand language (en/ps/dr → `setLanguageCode`); theme light/dark; logout; delete confirm
10. **Data:** `user.fullName` / email / guest title; initials avatar
11. **Loading:** pull-refresh only
12. **Errors:** delete errors are not shown (void `deleteAccount()`)
13. **Functions:** `initialsFrom`, `togglePanel`; nested `MenuItem`
14. **Endpoints:** `DELETE /api/auth/delete`; refresh `GET /api/directory/categories`, `GET /api/directory/critical`

`logout` does not `router.replace`. Tabs stay; Home/Search/Favorites re-read `user === null` and show gates.

---

### 8.9 CategoryScreen

1. **File:** `src/screens/CategoryScreen.tsx` — `app/category/[type].tsx` passes `categoryId` (default `"police"`)
2. **Purpose:** One service type’s approved listings + district chips + optional GPS sort
3. **Components:** `DirectoryAuthGate`, `FlashList`, `ContactCard`, `ScreenHeading`, `EmptyState`, district `ScrollView` chips, location chip
4. **State:** `contacts: EmergencyContact[]`
5. **Props:** `categoryId: string` (slug: `police`, `ambulance`, `firefighters`, `hospital`, `pharmacy`, `clinic`, `ngo`, `rescue`)
6. **Hooks:** `useAppContext`, `useState`, `useEffect` (reload when `categoryId`, `selectedDistrict`, `user`, `userDistrict` change), `useCallback`, `usePullToRefresh`
7. **API:** `loadContacts(categoryId, true)` → `GET /api/directory/contacts?category=`
8. **Navigation:** none; cards push contact
9. **Interactions:** district chips (`setSelectedDistrict`, persisted `bashper.district-filter`); “Use my location” → `requestLocation`; pull refresh; heart/call
10. **Data:** localized category title/description; filtered contact list
11. **Loading:** full-screen spinner if `!contacts.length && isSyncing`
12. **Errors:** `loadContacts` catch falls back to cache; empty → `searchEmpty` + pull to refresh
13. **Functions:** `fetchContacts(force)`, `reloadCategory`
14. **Endpoints:** `GET /api/directory/contacts?category=&district=`

Location chip only **requests** GPS when `userDistrict` is empty. It does not open a map. Sort prefers critical first, then same-district names.

---

### 8.10 ContactScreen

1. **File:** `src/screens/ContactScreen.tsx` — `app/contact/[id].tsx` (`if (!id) return null`)
2. **Purpose:** One contact: photo, phones, details, Call / SMS / share / favorite
3. **Components:** `DirectoryAuthGate` (non-critical + logged out), `Image` or placeholder, `DetailRow`, action buttons
4. **State:** `contact`, `loading`
5. **Props:** `contactId: string`
6. **Hooks:** `useAppContext`, `useState`, `useEffect` → `loadContact(false)`, `usePullToRefresh` force reload
7. **API:** `getContact` may `GET /api/directory/contacts/:id`; Call → `POST /api/calls`
8. **Navigation:** none (stack back)
9. **Interactions:** heart; long-press phone copy; Call; SMS (`Alert` if `sms:` unsupported); share; pull refresh
10. **Data:** `displayContactName` / alt name; `resolveImageUrl` (Mongo `/uploads/` rewritten to `API_BASE_URL`); district label; availability vs description
11. **Loading:** `ActivityIndicator` while `loading && !contact`
12. **Errors:** `t("searchEmpty")` if null after load. `getContact` swallows network errors and uses cache
13. **Functions:** `loadContact`, `handleSms`; local `DetailRow` hides empty fields
14. **Endpoints:** `GET /api/directory/contacts/:id`, `POST /api/calls`

**Guest exception:** `isCritical` if `contactId` is in `criticalContacts`. Then 119/102 details open **without** login. Other IDs show the gate.

---

### 8.11 LoginScreen

1. **File:** `src/screens/LoginScreen.tsx` — modal `/auth/login`
2. **Purpose:** Email/password (OTP next) or Google ID token
3. **Components:** `AuthScreenLayout`, `AuthTextField`, `PasswordInput`, `GoogleSignInButton`, `AppDialog`
4. **State:** `email`, `password`, `loading`, `googleLoading`, `errorMessage`, `passwordInvalid`
5. **Props:** none
6. **Hooks:** `useRouter`, `useAppContext`, `useState`, `useRef` (password field), `useCallback`
7. **API:** `login` → `POST /api/auth/login` `{ email, password, role: "beneficiary" }`; Google → `POST /api/auth/google`
8. **Navigation:** OTP required → `router.push("/auth/otp")`; session ready → `router.replace("/(tabs)/profile")`; signup / forgot-password links
9. **Interactions:** submit; Google; haptic on error (`expo-haptics`)
10. **Data:** form fields only
11. **Loading:** `ActivityIndicator` on submit button; Google button shows “Signing in”
12. **Errors:** `AppDialog` with server `error.message`; password field `error` border
13. **Functions:** `handleSubmit`, `handleGoogleSuccess`
14. **Endpoints:** `POST /api/auth/login`, `POST /api/auth/google` (plus `GET /api/csrf-token` before writes)

**`handleSubmit` blocks:** clear errors → `login(email.trim(), password)` → if `requiresOtp` push OTP (JWT **not** stored yet) → else replace profile. Catch sets dialog + `passwordInvalid`.

---

### 8.12 SignupScreen

1. **File:** `src/screens/SignupScreen.tsx` — `/auth/signup`
2. **Purpose:** Create beneficiary + consent + same Google button
3. **Components:** same auth chrome; checkbox; legal links inside consent text
4. **State:** `email`, `password`, `phoneNumber`, `fullName`, `acceptedLegal`, `loading`, `googleLoading`, `errorMessage`
5. **Props:** none
6. **Hooks:** `useRouter`, `useAppContext`, `useState`, `useCallback`
7. **API:** `register` → `POST /api/auth/register`; Google same as login
8. **Navigation:** OTP → `/auth/otp`; done → profile; links `/privacy`, `/terms`, `/auth/login`
9. **Interactions:** client checks **before** network: name non-empty, email contains `@`, `isValidAfghanPhone`, password length ≥ 8, `acceptedLegal`. Google `onBeforePrompt` returns false without consent
10. **Data:** form
11. **Loading:** submit / Google spinners; `busy` disables both
12. **Errors:** `AppDialog`
13. **Functions:** `showError` (haptic + message), `handleSubmit`, `handleGoogleSuccess`
14. **Endpoints:** `POST /api/auth/register` `{ …, role: "beneficiary" }`, `POST /api/auth/google`

`isValidAfghanPhone`: `/^(\+93|0)?[\d\s-]{8,15}$/` in `helpers.ts`.

---

### 8.13 OtpScreen

1. **File:** `src/screens/OtpScreen.tsx` — `/auth/otp`
2. **Purpose:** 6-digit email OTP after login/register. **This is when the JWT is stored.**
3. **Components:** `AuthScreenLayout`, `OtpCodeInput`
4. **State:** `code`, `loading`, `resending`, `error`, `info`; `lastTried` ref
5. **Props:** none. Email/purpose from `pendingOtp` in context, else query params
6. **Hooks:** `useRouter`, `useLocalSearchParams`, `useAppContext`, `useMemo`, `useEffect` (if `user` already set → `replace` profile)
7. **API:** `verifyEmailOtp` → `POST /api/auth/verify-otp`; resend → `POST /api/auth/resend-otp`
8. **Navigation:** success sets `user` → effect replaces profile; footer `router.back()`
9. **Interactions:** typing 6 digits **auto-submits**; Verify button; Resend
10. **Data:** email chip
11. **Loading:** spinner on Verify; spinner on Resend
12. **Errors:** inline red text (missing email, not 6 digits, server message)
13. **Functions:** `handleVerify`, `handleCodeChange`, `handleResend`. `lastTried` blocks double POST of the same 6 digits
14. **Endpoints:** `POST /api/auth/verify-otp`, `POST /api/auth/resend-otp`

Purpose is `"register"` or `"login"` from `pendingOtp`. Role defaults to `pendingOtp.role || "beneficiary"`.

---

### 8.14 ForgotPasswordScreen

1. **File:** `src/screens/ForgotPasswordScreen.tsx` — `/auth/forgot-password`
2. **Purpose:** Three-step reset **without** going through AppContext login
3. **Components:** `AuthScreenLayout`, `AuthTextField`, `OtpCodeInput`, two `PasswordInput`s
4. **State:** `step: "email" | "otp" | "password"`, `email`, `code`, `resetToken`, `password`, `confirmPassword`, `loading`, `error`, `info`
5. **Props:** none
6. **Hooks:** `useRouter`, `useAppContext` (only `t` and `colors`), `useState`, `useRef`
7. **API:** calls `auth.ts` **directly**
8. **Navigation:** after success, 900 ms then `router.replace("/auth/login")`; footer same
9. **Interactions:** send code; auto-verify at 6 digits; resend; new password ≥ 8 and match
10. **Data:** email chip after step 1
11. **Loading:** one shared `loading` on the primary button
12. **Errors:** inline; verify without `resetToken` throws `t("forgotVerifyFailed")`
13. **Functions:** `handleSendCode`, `handleVerifyCode`, `handleResend`, `handleResetPassword`
14. **Endpoints:** `POST /api/auth/forgot-password`, `POST /api/auth/verify-otp` (`purpose: "reset"` → **resetToken**, not session JWT), `POST /api/auth/resend-otp`, `POST /api/auth/reset-password`

This screen does **not** call `persistAuthState`. User must log in again after reset.

---

### 8.15 AccountScreen

1. **File:** `src/screens/AccountScreen.tsx` — `/account`
2. **Purpose:** Edit `fullName` and `phoneNumber`. Email locked.
3. **Components:** local `ProfileField`; `KeyboardAvoidingView` (iOS padding)
4. **State:** `editName`, `editPhone`, `editError`, `savingProfile`; `ProfileField` has local `focused`
5. **Props:** none
6. **Hooks:** `useRouter`, `useAppContext`, `useEffect` (no user after ready → `replace /profile`; sync fields from `user`), `useMemo` `dirty`
7. **API:** `updateProfile` → `PATCH /api/auth/me`
8. **Navigation:** bounce to profile if logged out
9. **Interactions:** save disabled unless dirty and valid
10. **Data:** initials, email with lock icon + `t("emailLocked")`
11. **Loading:** `ActivityIndicator` on save
12. **Errors:** `nameRequired`, `invalidPhone`, or server message
13. **Functions:** `handleSaveProfile`, `initialsFrom`
14. **Endpoints:** `PATCH /api/auth/me`

---

### 8.16 AboutScreen

1. **File:** `src/screens/AboutScreen.tsx` — `/about`
2. **Purpose:** Mission copy, live directory stats, Benawa policy, developer/provider links
3. **Components:** `BenawaUniversityCard`, `DeveloperContactCard`, stat grid, back button
4. **State:** `about`, `benawa`, `benawaError`, `loading`, `error`
5. **Props:** none
6. **Hooks:** `useRouter`, `useAppContext`, `useEffect` load once, `usePullToRefresh`
7. **API:** **direct** `fetchAboutOverview()` and `fetchBenawa()` — public, no JWT
8. **Navigation:** `router.back()`
9. **Interactions:** pull refresh; cards open URLs
10. **Data:** `about.totals` (approved, hospitals, pharmacies, fieldUnits, criticalLines), `coverage.districtsCovered`; mission strings from `t()`
11. **Loading:** spinner in stats card
12. **Errors:** about failure → red text, stats hidden; Benawa failure is isolated (`catch` → `benawaError`, about still loads)
13. **Functions:** `loadAbout` (`Promise.all`)
14. **Endpoints:** `GET /api/directory/about`, `GET /api/policy/benawa`

---

### 8.17 PrivacyScreen (privacy + terms)

1. **File:** `src/screens/PrivacyScreen.tsx` — `/privacy` default; `/terms` with `kind="terms"`
2. **Purpose:** Legal documents from Mongo `Policy`
3. **Components:** hero, section cards, back button
4. **State:** `policy`, `loading`, `error`
5. **Props:** `kind?: "privacy" | "terms"`
6. **Hooks:** `useRouter`, `useAppContext` (`language` for `localize`), `useEffect` on `kind`, pull-refresh
7. **API:** `fetchPolicy` or `fetchTerms` from `LEGAL_KEYS`
8. **Navigation:** `router.back()`
9. **Interactions:** pull refresh
10. **Data:** localized title/subtitle/sections; `updatedAt` formatted `en-GB` / `ps-AF` / `fa-AF`. `rewriteLegalCopy` patches old email and old 112/fire wording
11. **Loading:** spinner + `privacyLoading` / `termsLoading`
12. **Errors:** `privacyError` / `termsError`; empty sections → empty copy
13. **Functions:** `loadPolicy`, `asCopy`
14. **Endpoints:** `GET /api/policy` or `GET /api/policy/terms`

---

### 8.18 Google button (used by Login + Signup)

**File:** `src/components/GoogleSignInButton.tsx` + `src/services/googleNative.ts`.

**`handlePress` blocks:**

1. Optional `onBeforePrompt()` (signup consent).
2. Missing `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` → `googleNotConfigured`.
3. `signInWithGoogleNative()`:
   - Expo Go → throw `needs-native-build` (no native module).
   - `GoogleSignin.configure({ webClientId, offlineAccess: false })`.
   - Android `hasPlayServices`.
   - `signOut()` first so the account picker appears.
   - `signIn()` → `idToken`.
4. `googleLoginRequest({ idToken })` → `POST /api/auth/google`.
5. `onSuccess(session)` → parent `loginWithGoogle` which **rejects non-beneficiary** roles.

Cancel is silent (`isGoogleSignInCancelled`). SHA-1 / Google Cloud misconfig → `googleDeveloperError` (Play code 10).

`startGoogleLoginRequest` / `pollGoogleTicket` still exist in `auth.ts` and are **unused** by these screens.

---

### 8.19 `apiRequest` (every mobile HTTP call)

**File:** `src/services/api.ts`.

- URL = `API_BASE_URL` + path. Dev default `http://192.168.128.159:4000`; production `https://bashperkhidmatuna-api.onrender.com`.
- Timeouts: 45 s for `/api/auth/*`, 60 s otherwise (`AbortController`).
- GET skips CSRF. POST/PATCH/DELETE first `GET /api/csrf-token`, then header `X-CSRF-Token`. 403 `{ code: "CSRF" }` clears the cached token and **retries once**.
- Bearer only if callers pass `token`.
- Non-OK: parse `{ message }` or express-validator `errors[].msg`, attach `error.status`.

`fetchDistricts` is exported and **never called**. District chips use hardcoded `KANDAHAR_DISTRICTS`.

---

### 8.20 Screen → endpoint map (viva cheat sheet)

| User action | Function | Endpoint |
| --- | --- | --- |
| Open app (has JWT) | `hydrate` | `GET /api/auth/me` |
| Open app | boot + `refreshCritical` | `GET /api/directory/critical` |
| Pull Home / Profile | `refreshApp` | `GET /api/directory/categories`, critical GET |
| Open category | `loadContacts` | `GET /api/directory/contacts?category=` |
| Type search | `performSearch` | `GET /api/directory/contacts?search=` |
| Open listing | `getContact` | `GET /api/directory/contacts/:id` (if uncached) |
| Tap Call | `callContact` | `POST /api/calls` then `tel:` |
| Login | `login` | `POST /api/auth/login` |
| Signup | `register` | `POST /api/auth/register` |
| OTP | `verifyEmailOtp` | `POST /api/auth/verify-otp` |
| OTP resend | `resendOtpRequest` | `POST /api/auth/resend-otp` |
| Google | `googleLoginRequest` | `POST /api/auth/google` |
| Forgot | screen-local | forgot-password / verify-otp / reset-password |
| Save account | `updateProfile` | `PATCH /api/auth/me` |
| Delete account | `deleteAccount` | `DELETE /api/auth/delete` |
| About | `loadAbout` | `GET /api/directory/about`, `GET /api/policy/benawa` |
| Privacy / Terms | `loadPolicy` | `GET /api/policy`, `GET /api/policy/terms` |
| Heart | `toggleFavorite` | **none** |

Writes also trigger `GET /api/csrf-token` first.

---

### 8.21 What not to claim

| Claim | Reality |
| --- | --- |
| Axios / Redux / Formik | Not used. `fetch` + one React context |
| NativeWind `className` screens | Dependency present; UI is `StyleSheet` |
| `TermsScreen.tsx` | Does not exist |
| Favorites sync to Mongo | Device-only AsyncStorage |
| Guest can browse hospitals | Guest sees 119/102 only; listings need JWT |
| Session JWT expires in the app | No `expiresIn`; logout only deletes storage |
| Google works in Expo Go | Throws `needs-native-build` |
| `app/auth/google` is OAuth callback | Redirect leftover |
| Map screen | No map. Location is reverse-geocode + sort |
| Pagination | Category/search return the API cap; no page/skip UI |

---

### 8.22 Likely viva questions (short answers)

**Why can I call 119 without logging in?** Bundled `CRITICAL_CONTACTS` plus public `GET /api/directory/critical`. Directory listings use `authenticate`.

**Where is the JWT stored?** AsyncStorage `bashper.token`. In memory as `token` in `AppProvider`. Sent as `Authorization: Bearer`.

**Does Call wait for the server?** No. `reportCallEvent` is fire-and-forget. Dialer still opens if POST fails.

**Why FlashList?** `@shopify/flash-list` on Search, Favorites, Category for long lists.

**Why `lazy: false` on tabs?** All four tabs stay mounted so switching does not remount Home.

**How is language stored?** `bashper.language`. `t()` indexes `translations`. Pashto/Dari are in the same object.

**What if the API host changes?** `hydrate` compares `bashper.api-base` to `API_BASE_URL` and drops the session/cache.

Part 8 is the citizen app. Later parts can walk the admin or provider websites the same way, screen by screen.

---

---

<a id="sec-06"></a>
## 6. Admin Application

> Vite SPA on port 5175. `ProtectedRoute` requires `role === 'admin'`.

This is the **administrator website** under `admin/`. Vite 7 + React 19 + React Router 7. Plain CSS (`index.css` / `App.css`), **not** Tailwind. Dev server port **5175**. Production is a static SPA on Render; unknown URLs fall back to a copied `dist/404.html` so a refresh of `/providers` still loads the React app.

**One sentence:** the admin site is the only client that can approve provider listings, delete mobile users, edit 119/102, and rewrite privacy/terms/Benawa copy.

There is **no** admin signup. The first admin is seeded (`ensureAdminUser`). A beneficiary or provider JWT is rejected both in the UI (`ProtectedRoute` requires `role === 'admin'`) and on every admin API (`authorizeRoles('admin')`).

HTTP is `fetch` in `admin/src/api/http.js` — **not Axios**. Dev can proxy `/api` to `localhost:4000`. Production uses `https://bashperkhidmatuna-api.onrender.com` unless `VITE_API_URL` is set.

---

### 9.0 Route map

`admin/src/App.jsx` + `main.jsx` wrap `ThemeProvider` → `LanguageProvider` → `AuthProvider` → `BrowserRouter`.

| Path | Page | Guard |
| --- | --- | --- |
| `/login` | `Login.jsx` | public |
| `/otp` | `Otp.jsx` | public (bounces to login if no `pendingOtp`) |
| `/forgot-password` | `ForgotPassword.jsx` | public |
| `/` | `Overview.jsx` | `ProtectedRoute` + `DashboardLayout` |
| `/providers` | `Providers.jsx` | same |
| `/users` | `Users.jsx` | same |
| `/calls` | `Calls.jsx` | same |
| `/critical-contacts` | `CriticalContacts.jsx` | same |
| `/site-contact` | `SiteContact.jsx` | same |
| `/policy` `/terms` `/benawa` | thin wrappers around `LegalDocument.jsx` | same |
| `*` inside the layout | `NotFound.jsx` | same |

`ProtectedRoute`: if `!isAuthenticated || role !== 'admin'` → `<Navigate to="/login" replace />`.

Shell: `DashboardLayout` = `Sidebar` + `TopBar` + `<Outlet />`. Sidebar `GET /health` every 45 s. TopBar shows `user.fullName` and **Sign out** → `logout()` (localStorage only).

Language: `bk-admin-language` (`en` / `ps` / `dr`); `document.documentElement.dir` is `rtl` for ps/dr. Theme: `bk-admin-theme`, **default dark**.

---

### 9.1 API communication (`http.js`)

Every `admin/src/api/*.js` file is a thin wrapper around `apiRequest`.

**`apiRequest(path, { method, body, query, signal })`:**

1. `buildUrl` + `encodeQuery` (drops empty query values).
2. Token from `getStoredToken()` → `Authorization: Bearer`.
3. Unsafe methods first `GET /api/csrf-token`, then `X-CSRF-Token`. 403 `{ code: 'CSRF' }` retries **once**.
4. `FormData` strips `Content-Type` (admin pages currently send JSON only).
5. Parse JSON if `content-type` matches.
6. **401** → `broadcastAuthReset()` → `clearSession()` + `bk-auth-expired` event. `AuthContext` subscribed via `subscribeToAuthReset` → `setSession(null)` → `ProtectedRoute` sends the user to `/login`.
7. Other errors throw `Error` with `status` and optional `details` (validator array).
8. Network failure: *Unable to reach the emergency contacts API…*

This is why a dead JWT on **any** dashboard fetch logs the admin out automatically. The provider site’s `http.js` does **not** do that.

---

### 9.2 Authentication (admin-specific)

Session keys: `bk_admin_token`, `bk_admin_user` (`session.js`). Boot reads `readSession()` — there is **no** `GET /api/auth/me` on admin startup. A stale token is only discovered on the next 401.

Password path always sends `role: 'admin'` so `{ email, role }` hits the admin `User` row, not a beneficiary with the same email.

Google on admin is the **web PKCE ticket** path, not the mobile native ID-token path.

Forgot-password is page-local (`auth.js` directly), same three steps as mobile, with `role: 'admin'`.

---

### 9.3 Authorization

| Layer | Check |
| --- | --- |
| UI | `ProtectedRoute`: token exists **and** `session.user.role === 'admin'` |
| After OTP | `completeOtp` throws if `response.user.role !== 'admin'`, clears session |
| After Google | `completeGoogleLogin` same check |
| After password login without OTP | `Login.jsx` also checks `response.user.role !== 'admin'` (live API always OTPs, this is a belt) |
| API | `authenticate` then `authorizeRoles('admin')` on users, provider list, status patch, calls GET, critical-contacts, site PUT, policy PUTs |
| Users delete extra | `deleteMobileUser` refuses non-`beneficiary` and refuses deleting `req.user.id` |

A provider JWT opening `/providers` in the browser never gets `DashboardLayout`. If someone pasted a provider token into `bk_admin_token` with a fake user JSON, the first `GET /api/providers` would 403 (role) or 401 (bad token).

---

### 9.4 Login

```
Login.jsx handleSubmit
↓
AuthContext.login({ email, password })   [forces role: 'admin']
↓
loginUser → POST /api/auth/login
↓
authRoutes POST /login  (authLimiter)
↓
loginUser  (authController)
↓
User.findOne({ email, role: 'admin' }) → comparePassword → issueOtp
↓
JSON { requiresOtp, email, purpose: 'login' }
↓
setPendingOtp; navigate('/otp')
```

JWT is **not** stored here. Button shows `t('sendingCode')` while `isAuthenticating`.

**Google:**

```
handleGoogle
↓
startGoogleLogin({ role: 'admin', returnTo: origin + '/login' })
↓
POST /api/auth/google/start
↓
startGoogleLogin → in-memory ticket + Google auth URL
↓
window.location.assign(authUrl)
↓
Google → GET /api/auth/google/callback → ticket ready
↓
Browser returns /login?google_ticket=
↓
waitForGoogleTicket polls GET /api/auth/google/ticket/:id  (20 × 400 ms)
↓
completeGoogleLogin(ticket)  [rejects non-admin]
↓
persistSession; Navigate to `from` or `/`
```

Errors: `localError` / `authError` as `.form-error`. Google cancel/fail navigates back to `/login`.

---

### 9.5 OTP

```
Otp.jsx handleSubmit (auto at 6 digits)
↓
completeOtp({ email, code, purpose, role: 'admin' })
↓
POST /api/auth/verify-otp
↓
verifyOtp → EmailOtp hash match → generateToken({ id, role })
↓
JSON { token, user }
↓
flushSync persistSession + setSession   [so ProtectedRoute sees it before navigate]
↓
isAuthenticated effect → navigate(from || '/')
```

`lastTried` blocks double POST. Missing `pendingOtp` → `/login`. Resend → `POST /api/auth/resend-otp`.

---

### 9.6 Forgot password

Same three steps as mobile, `role: 'admin'`:

| Step | Function | Endpoint | Controller | DB | UI |
| --- | --- | --- | --- | --- | --- |
| email | `forgotPassword` | `POST /api/auth/forgot-password` | `forgotPassword` | `EmailOtp` purpose `reset` | `step = 'otp'` |
| otp | `verifyOtp` | `POST /api/auth/verify-otp` | `verifyOtp` | OTP consumed; **reset JWT** 10 min | `resetToken`; `step = 'password'` |
| password | `resetPassword` | `POST /api/auth/reset-password` | `resetPassword` | `User.password` re-hashed | info then `/login` after 900 ms |

No session JWT. Admin must log in again.

---

### 9.7 Dashboard (Overview / “Pulse”)

There is **no** `/api/stats`. The dashboard is two list calls plus client `useMemo`.

```
Overview.jsx useEffect
↓
Promise.all([
  fetchProviders({}),
  fetchCriticalContacts()
])
↓
GET /api/providers          GET /api/critical-contacts
↓
providerRoutes GET /        criticalContactRoutes GET /
↓
authenticate + authorizeRoles('admin')  (both)
↓
getProviders                listAdminCriticalContacts
↓
ProviderProfile.find(filters).sort(updatedAt -1)
CriticalContact via ensureCriticalContacts()
↓
JSON arrays
↓
setProviders / setCriticalContacts
↓
providerStats: total, approved, pending, critical count,
recent = sort updatedAt, slice(0, 5)
↓
MetricCard grid + timeline of last 5
```

AbortController cancels on unmount. `asList` accepts array or `{ data }` / `{ contacts }` (live API returns a raw array).

Loading: `t('loadingProviders')`. Error: `.error-panel`. Empty: `EmptyState`. Images: `ProviderImage` → `resolveImageUrl`.

---

### 9.8 Provider management (this is also “service management”)

There is **no** `Service` collection. A “service” in the directory is a `ProviderProfile` with a `serviceType` (`police`, `ambulance`, `firefighters`, `hospital`, `pharmacy`, `clinic`, `ngo`, `rescue`). Admin does **not** create or edit listing fields in this UI. Providers submit from the provider website; admin **reviews and deletes**.

`createProviderProfile`, `getProviderById`, `updateProviderProfile` exist in `api/providers.js` and are **unused** by any admin page.

#### List + filter

```
Providers.jsx filters { search, status, serviceType }
↓
fetchProviders(filters)   [useEffect depends on filters — every keystroke]
↓
GET /api/providers?search=&status=&serviceType=
↓
getProviders → buildFilters → ProviderProfile.find
↓
JSON serialized listings (imageData stripped; imageUrl absolute)
↓
setProviders → table (≥1280px) or cards
```

`buildFilters`: exact `serviceType` / `status`; regex on `organizationName` and `organizationNameLocal`. **No limit.** Entire matching set.

Pending count is computed in the browser (`status === 'pending'`).

#### Approve / reject

```
ReviewActions onApprove / onReject
↓
handleStatusChange(id, 'approved' | 'rejected')
↓
reviewProviderStatus(id, status)
↓
PATCH /api/providers/:id/status  { status }
↓
authorizeRoles('admin') only
↓
reviewProviderStatus
↓
ProviderProfile.findByIdAndUpdate
  status,
  lastVerifiedAt = now if approved
↓
JSON updated listing
↓
setProviders map: replace that row’s status
↓
StatusBadge colour changes (approved green, rejected red, pending amber)
```

Admin can also PATCH `'pending'` via API; the UI only sends approved/rejected.

Once `approved`, `listDirectoryContacts` can return the listing to the mobile app. `rejected` / `pending` stay out of the citizen directory.

#### Delete listing

```
handleDelete → window.confirm
↓
deleteProviderProfile(id)
↓
DELETE /api/providers/:id
↓
deleteProvider  (admin bypasses owner check)
↓
deleteUploadedFile(imageUrl); provider.deleteOne()
↓
{ message: 'Provider deleted' }
↓
filter that _id out of state
```

Errors: `alert(...)`. `actionId` disables the three buttons on that row while in flight.

---

### 9.9 User management

Admin Users page is **mobile accounts only**. `listMobileUsers` hard-filters `role: 'beneficiary'`. Provider and admin users never appear. There is no create-user form, no suspend button, no PATCH `/api/users/:id`.

#### List + search

```
Users.jsx filters { search, status }
↓
fetchAppUsers(filters)
↓
GET /api/users?search=&status=
↓
usersRoutes: authenticate + authorizeRoles('admin')
↓
listMobileUsers → User.find(buildFilters).select('-password').sort(createdAt -1)
↓
JSON [{ id, fullName, email, phoneNumber, organization, role, status,
        emailVerified, lastLoginAt, createdAt, updatedAt }]
↓
setUsers → desktop table or mobile cards
```

Search regex (escaped) on fullName, email, phoneNumber, organization. Status must be `pending` | `active` | `suspended`.

#### Delete user

```
handleDelete → confirm
↓
deleteAppUser(id)
↓
DELETE /api/users/:id
↓
deleteMobileUser
↓
400 if id is the logged-in admin
403 if target.role !== 'beneficiary'
404 if missing
↓
purgeUserRecords:
  ProviderProfile owned by that user (and their images)
  EmailOtp for that email/role
  user.deleteOne()
↓
{ message: 'App user deleted' }
↓
setUsers filter by id
```

That also removes any provider listings that beneficiary somehow owned (unusual; listings are normally `role: provider`).

---

### 9.10 Call log

Read-only. Created by the **mobile** `callContact` → `POST /api/calls`. Admin only lists.

```
Calls.jsx filters { search, serviceType }
↓
fetchCallEvents(filters)
↓
GET /api/calls?search=&serviceType=
↓
listCallEvents
↓
CallEvent.find(filters).sort(calledAt -1).limit(min(max(limit||300,1), 500))
↓
JSON events (id, calledAt, caller*, phoneNumber, serviceName, source, district)
↓
table / cards
```

UI never sends `limit` or `source`, so the cap is **300**. That is the only “pagination” in the admin app, and it is a **server cap**, not page 1 / page 2.

Guest calls (no JWT on POST) still appear; `callerName` falls back to `t('guestUser')`.

---

### 9.11 Critical contacts (119 / 102 CRUD)

This is the real full CRUD form on admin.

| Action | Frontend | API | Controller | Collection | UI |
| --- | --- | --- | --- | --- | --- |
| Load | `loadContacts` | `GET /api/critical-contacts` | `listAdminCriticalContacts` | `ensureCriticalContacts()` | table |
| Create | `handleSubmit` no `editingId` | `POST` | `createCriticalContact` | `CriticalContact.create` | refetch list |
| Update | `handleSubmit` with `editingId` | `PUT /:id` | `updateCriticalContact` | `findById` + save | refetch |
| Delete | `handleDelete` | `DELETE /:id` | `deleteCriticalContact` | `deleteOne` | filter state |

Validation: name, phone (`/^[\d+#][\d\s()+-]{1,18}$/`), category in `SERVICE_TYPES`, district in `KANDAHAR_DISTRICTS`.

Citizen app reads a **different** public URL (`GET /api/directory/critical`). After admin save, mobile must refresh (pull-to-refresh / next boot) to pick up new numbers. Bundled constants still seed 119/102 if the API is down.

---

### 9.12 Site contact + legal documents

Provider website footer/contact page uses **public** `GET /api/site/contact`. Admin overwrites it.

```
SiteContact.jsx
↓
fetchSiteContact → GET /api/site/contact     (no auth)
↓
getSiteContact → SiteContact key provider-contact (or DEFAULT_CONTACT)
↓
form of EN/PS/DR fields + phones + email
↓
updateSiteContact(form)
↓
PUT /api/site/contact   authenticate + admin
↓
updateSiteContact → upsert
↓
JSON saved doc → setForm + t('siteSaved')
```

Client-side email rule: must contain `@` (matches backend “soft” HQ rule).

**Privacy / Terms / Benawa** share `LegalDocument.jsx`:

| Page | GET (public) | PUT (admin) | Policy.key |
| --- | --- | --- | --- |
| `Policy.jsx` | `/api/policy` | PUT same | `privacy-policy` |
| `Terms.jsx` | `/api/policy/terms` | PUT | `terms-of-use` |
| `Benawa.jsx` | `/api/policy/benawa` | PUT | `benawa-university` |

Add/remove sections (min 1, backend `MAX_SECTIONS` 20). Save sends `{ title, subtitle, sections }`. Mobile About/Privacy/Terms read the GET side.

---

### 9.13 Tables, forms, search, pagination

**Tables:** `useDesktopTable('(min-width: 1280px)')`. Wide: `<table className="data-table">`. Narrow: `.data-cards`. Same data, two layouts.

**Forms:**

- Login / OTP / forgot: `.login-form`
- Critical contacts: create/edit form above the table
- Site contact: trilingual fieldsets
- Legal: title/subtitle + N section fieldsets
- **No** provider create/edit form, **no** user edit form

**Search / filter:** query-string to Mongo, not client-side array filter (except Overview stats). Users, Providers, Calls `useEffect([filters])` — **no debounce**. Reset buttons clear to `''`.

**Pagination:** **not implemented** on any admin page. No `page`, `skip`, or “Load more”. Calls are truncated at 300 on the server. Providers and users return every match.

---

### 9.14 Error handling (exact)

| Situation | What the admin sees |
| --- | --- |
| List fetch fails | `.form-error` / Overview `.error-panel` |
| Mutation fails (approve/delete user) | `window.alert` |
| Critical/site/legal save fails | `.form-error` on the form |
| Validation 400 | `payload.message` (joined express-validator msgs) |
| 401 | session wiped; bounce to `/login` |
| 403 CSRF | silent retry then message |
| 403 wrong role | error message, session kept unless 401 |
| Abort on filter change | ignored (`err.name === 'AbortError'`) |
| Empty list | `EmptyState` |
| Image 404 | `ProviderImage` empty placeholder |

`pingHealth` failure only turns the sidebar footnote red; it does not log the user out.

---

### 9.15 Feature → chain cheat sheet

| Feature | Page function | Client API | Route | Controller | DB | UI update |
| --- | --- | --- | --- | --- | --- | --- |
| Login | `login` | `POST /api/auth/login` | `authRoutes` | `loginUser` | User + EmailOtp | navigate OTP |
| Verify | `completeOtp` | `POST /api/auth/verify-otp` | same | `verifyOtp` | EmailOtp + JWT | Dashboard |
| Google | `startGoogleLogin` + poll | `/google/start`, `/ticket/:id` | same | ticket helpers | (memory ticket + User) | Dashboard |
| Pulse | `useEffect` | `GET /api/providers` + critical | provider + critical | `getProviders` / `listAdminCriticalContacts` | ProviderProfile, CriticalContact | metrics |
| Filter listings | `handleFilterChange` | `GET /api/providers?…` | GET `/` admin | `getProviders` | ProviderProfile | table |
| Approve | `handleStatusChange` | `PATCH /api/providers/:id/status` | PATCH status | `reviewProviderStatus` | status + lastVerifiedAt | badge |
| Delete listing | `handleDelete` | `DELETE /api/providers/:id` | DELETE | `deleteProvider` | delete doc + file | remove row |
| List users | `useEffect` | `GET /api/users?…` | users GET | `listMobileUsers` | User (beneficiary) | table |
| Delete user | `handleDelete` | `DELETE /api/users/:id` | users DELETE | `deleteMobileUser` | User + OTPs + owned listings | remove row |
| Call log | `useEffect` | `GET /api/calls?…` | calls GET admin | `listCallEvents` | CallEvent cap 300 | table |
| Critical CRUD | submit / delete | `/api/critical-contacts` | admin router | create/update/delete | CriticalContact | form + table |
| HQ contact | `handleSubmit` | `PUT /api/site/contact` | site PUT admin | `updateSiteContact` | SiteContact | success text |
| Privacy | `handleSubmit` | `PUT /api/policy` | policy PUT | `updatePolicy` | Policy | success text |
| API pulse | Sidebar interval | `GET /health` | `index.js` | health handler | none | “API online” |

Logout: `TopBar` → `clearSession` → `setSession(null)` → `ProtectedRoute` → `/login`. **No** `POST /logout`.

---

### 9.16 What not to claim

| Claim | Reality |
| --- | --- |
| Admin can register | Forbidden; seed only |
| Admin creates provider listings in this UI | Wrappers exist; **pages do not call them** |
| Service catalogue table | `serviceType` field on `ProviderProfile` |
| User suspend/edit | Delete only; status filter is read-side |
| Pagination | None in UI; calls capped at 300 |
| Axios / Redux / Tailwind | `fetch`, one AuthContext, CSS |
| Google native ID token | Admin uses **ticket + redirect** |
| Dashboard REST stats | Client-side counts |
| Session refresh via `/me` | localStorage only until a 401 |

---

### 9.17 Likely viva questions

**Why can a provider not open this site?** `ProtectedRoute` checks `role === 'admin'`. Even a stolen provider JWT fails `authorizeRoles('admin')` with 403.

**When does a clinic appear in the mobile app?** After `PATCH …/status` `{ status: 'approved' }`. Directory queries `status: 'approved'` only.

**Does deleting a mobile user log them out on the phone?** The phone still holds `bashper.token` until the next authenticated request (401) or they log out. Admin delete removes the Mongo user; `authenticate` then returns `Invalid token subject`.

**Why Google here differs from the phone?** Static Vite site cannot hold a Google client secret. Backend starts OAuth, stores a ticket, browser polls it. Android uses Play Services ID token.

**Is the dashboard live?** Sidebar `/health` is polled. Provider counts refresh only when Overview remounts (navigate away and back), not on a timer.

Part 9 is the admin website. A later part can walk the provider portal the same way (submit listing → pending → this approval button).

---

---

<a id="sec-07"></a>
## 7. Provider Application

> Vite + Tailwind SPA on port 5176. No `ProtectedRoute`. Listings start pending.

This is the **service-provider website** under `provider/`. Vite 7 + React 19 + React Router 7 (`createBrowserRouter`). **Tailwind CSS 4** (`@tailwindcss/vite`). Dev port **5176**. There is **no** Vite `/api` proxy — `http.js` always calls `VITE_API_URL` or `http://localhost:4000` in dev, or `https://bashperkhidmatuna-api.onrender.com` in production.

**One sentence:** a provider creates an account, submits a listing that starts as `pending`, and only after an admin `PATCH …/status` `{ approved }` does that number appear in the citizen app.

There is **no** React Router `ProtectedRoute`. `App.jsx` mounts Home, Add, Edit, View, Profile for everyone. Each of those pages checks `isAuthenticated` and shows a login prompt. Header Logout calls `clearAuthSession`.

Unlike admin `http.js`, provider `apiRequest` does **not** clear the session on 401. A dead token stays in `localStorage` until the user logs out or the page’s own error UI appears.

`login` in `AuthContext` is actually `persistSession` — pages call `loginUser` / `registerUser` themselves, then `persistSession(token, user)`.

---

### 10.0 Route map

`AppLayout` = `Header` + `<Outlet />` + `Footer` (always, including login). `errorElement` is `ErrorPage`.

| Path | Page | Auth gate |
| --- | --- | --- |
| `/` | `Home.jsx` | list needs login; guest sees CTA |
| `/addcontact` | `AddContact.jsx` | form needs login |
| `/viewcontact/:id` | `ViewContact.jsx` | GET needs login + ownership |
| `/editcontact/:id` | `EditContact.jsx` | same |
| `/profile` | `Profile.jsx` | `GET /api/auth/me` when logged in |
| `/login` `/signup` `/otp` `/forgot-password` | auth pages | public |
| `/about` `/contact` `/privacy` `/terms` `/delete-account` | public legal / HQ | no JWT |
| `*` | `NotFound` | — |

Session keys: `ec_auth_token`, `ec_auth_user`.

Unused API wrappers: `fetchProviders` (`GET /api/providers` is **admin-only** — would 403) and `reviewProviderStatus` (admin-only PATCH). Pages never call them.

---

### 10.1 API communication

Same CSRF + Bearer pattern as admin (`ensureCsrfToken`, retry once on 403 CSRF). **FormData** for listing create/update: `Content-Type` is deleted so the browser sets `multipart/form-data`. JSON for auth.

`buildProviderFormData` (`utils/providerForm.js`) appends trimmed fields, optional `image` file, and `removeImage=true` when editing with the photo cleared.

`resolveImageUrl` rewrites `/uploads/…` onto `API_BASE_URL`. Photos live in Mongo `imageData` (Render disk is ephemeral); `imageUrl` is the public path.

---

### 10.2 Provider-specific permissions

| Rule | Where |
| --- | --- |
| JWT required | `authenticate` on `/api/providers/mine`, `/:id`, POST, PUT, DELETE |
| Role | `authorizeRoles('provider', 'admin')` on those routes. A **beneficiary** JWT gets **403** `Forbidden for this role` |
| Ownership | `getProviderById` / `updateProvider` / `deleteProvider`: if `role === 'provider'` and `owner !== req.user.id` → **403** `Forbidden` |
| Cannot approve self | `PATCH /:id/status` is `authorizeRoles('admin')` only |
| Create status | `createProviderProfile` sets `status: 'pending'` unless the caller is admin |
| List all listings | `GET /api/providers` is **admin only**. Provider dashboard uses `GET /api/providers/mine` which forces `filters.owner = req.user.id` |
| Directory publish | Mobile `listDirectoryContacts` only returns `status: 'approved'` |

Editing an **approved** listing does **not** reset status to pending. `updateProvider` never writes `status`. The number stays in the citizen app after an edit.

---

### 10.3 Login

```
Login.jsx handleSubmit
↓
loginUser({ email, password, role: 'provider' })
↓
POST /api/auth/login
↓
loginUser → User.findOne({ email, role: 'provider' }) → comparePassword → issueOtp
↓
{ requiresOtp, email, purpose: 'login' }
↓
setPendingOtp({ …, role: 'provider' }); navigate('/otp')
```

If a JWT ever came back without OTP, the page also rejects `user.role !== 'provider'` (send them to the mobile app). Live API always OTPs.

**Google (web ticket, same as admin):**

```
useGoogleLogin({ role: 'provider', returnPath: '/login' })  [allowCreate false]
↓
POST /api/auth/google/start  { role, returnTo }
↓
window.location.assign(authUrl)
↓
callback → poll GET /api/auth/google/ticket/:id
↓
if ticket.user.role !== 'provider' → error, stay on /login
else persistSession; navigate('/')
```

Login Google **cannot create** a new User (`allowCreate` false for non-beneficiary unless body says true). Signup Google passes `allowCreate: true`.

The “Remember this device” checkbox is **not wired** — decorative.

Forgot password: three steps with `role: 'provider'`, same endpoints as Part 7/9.

---

### 10.4 Signup

```
SignUp.jsx handleSubmit
↓
client: passwords must match; HTML required + legal checkbox
↓
registerUser({ fullName, organization, email, phoneNumber, password, role: 'provider' })
↓
POST /api/auth/register
↓
registerUser: role admin forbidden; User.create → hashPassword; issueOtp purpose register
↓
setPendingOtp; navigate('/otp')
```

409 → “already registered, please sign in”. Google on signup requires `legalAccepted` before `startGoogle`. Organization is required in the form; it is a **User** field, not a listing field.

---

### 10.5 OTP

```
Otp.jsx (auto-submit at 6 digits)
↓
verifyOtp({ email, code, purpose, role: pendingOtp.role || 'provider' })
↓
POST /api/auth/verify-otp
↓
verifyOtp → EmailOtp → generateToken
↓
reject non-provider user
↓
persistSession (flushSync) → isAuthenticated effect → navigate('/')
```

Back button: register purpose → `/signup`, else `/login`.

---

### 10.6 Dashboard (`Home.jsx`)

This is the provider “dashboard”: **their** listings, not province-wide stats.

```
Home useEffect when isAuthenticated
↓
fetchMyProviders()
↓
GET /api/providers/mine
↓
authenticate + authorizeRoles('provider','admin')
↓
getMyProviders → ProviderProfile.find({ owner: req.user.id }).sort(updatedAt -1)
↓
JSON array (imageData stripped; imageUrl absolute)
↓
setProviders → cards (< xl) or table (≥ xl)
```

Guest: CTA to login/signup. Empty: “Add your first emergency number”. Status pills: pending amber, approved green, rejected red.

**Delete from dashboard:**

```
handleDelete → confirm
↓
deleteProviderProfile(id)
↓
DELETE /api/providers/:id
↓
deleteProvider → owner or admin → deleteUploadedFile; deleteOne
↓
loadProviders() again
```

View / Edit `NavLink`s to `/viewcontact/:id` and `/editcontact/:id`.

---

### 10.7 Service creation (`AddContact.jsx`)

“Service” = one `ProviderProfile` document.

```
handleSubmit
↓
validateProviderImage (client: mime + 5 MB)
↓
buildProviderFormData({ fields, imageFile })
↓
createProviderProfile(FormData)
↓
POST /api/providers
↓
authenticate + authorizeRoles('provider','admin')
↓
multer upload.single('image')  memoryStorage, 5 MB, jpeg/png/webp/gif/jfif
↓
express-validator: organizationName, serviceType in SERVICE_TYPES,
  phone /^[+\d][\d\s()-]{6,18}$/, location, district in KANDAHAR_DISTRICTS,
  optional email / altPhone
↓
createProviderProfile
↓
owner = req.user.id
status = 'pending'   (provider cannot set approved)
applyUploadedImage → imageUrl /uploads/…, imageData Buffer in Mongo
ProviderProfile.create
↓
201 serializeProvider (no imageData)
↓
feedback “Await approval…”; navigate /viewcontact/:id after 600 ms
```

HTML `required`: English name, service type, phone, district, location. Local name optional, max 160. Image optional.

Guest hitting `/addcontact` sees register/login, not the form.

Until admin approves, `GET /api/directory/contacts` will not include this row.

---

### 10.8 Service update (`EditContact.jsx`)

```
load: getProviderById(id)
↓
GET /api/providers/:id
↓
403 if not owner → “not authorized to edit”
↓
form filled; preview resolveImageUrl
↓
handleSubmit → FormData (+ image or removeImage=true)
↓
PUT /api/providers/:id
↓
updateProvider
↓
owner or admin; $set fields; if new file, delete old file + new imageData;
  if removeImage, $unset imageData
↓
JSON updated → navigate view
```

District is **not** `required` on the edit form (empty option exists). Status is not in the form — approved stays approved.

---

### 10.9 Service deletion

From Home only (View has Edit, not Delete). Same `DELETE /api/providers/:id` as 10.6. 403 if another provider’s id is in the URL.

---

### 10.10 Image upload (end-to-end)

| Layer | What happens |
| --- | --- |
| Client | `validateProviderImage`: jpeg/png/webp/gif/jfif, **5 MB** |
| Wire | `FormData` field name **`image`** |
| Multer | `memoryStorage`, `files: 1`, same types/size; 400 `LIMIT_FILE_SIZE` → “under 5 MB” |
| Controller | `buildStoredImage` → Buffer `imageData`, publicPath `/uploads/filename` |
| Mongo | `ProviderProfile.imageData` (`select: false`), `imageUrl`, `imageMimeType` |
| Disk | optional file under `backend/uploads`; **Mongo is the source of truth** on Render |
| Read | `serializeProvider` / media route serve the file; clients never receive `imageData` JSON |
| Delete listing | `deleteUploadedFile(imageUrl)` then `deleteOne` |

---

### 10.11 View listing (`ViewContact.jsx`)

```
getProviderById(id) → GET /api/providers/:id
↓
ownership 403 → authorized message
↓
show phones, districtLabel, photo, availability, description
↓
tel: and mailto: (mailto disabled if no email)
```

No call logging (`POST /api/calls` is mobile). This page is the provider’s own preview.

---

### 10.12 Profile (`Profile.jsx`) — account, not listing

```
fetchCurrentUser → GET /api/auth/me
↓
authenticate → getCurrentUser
↓
User without password
↓
setProfile; persistSession(token, data)  [refresh localStorage user]
```

Shows fullName, organization, email, phone, createdAt, `status` (User: pending/active/suspended), emailVerified.

**Logout:** `logout()` + `navigate("/")`. Header does the same.

**Delete account:**

```
confirm → deleteAccount()
↓
DELETE /api/auth/delete
↓
deleteAccount controller
↓
ProviderProfile.find({ owner }) → delete files → deleteMany listings
deleteOtpsForUser; user.deleteOne()
↓
{ message: 'Account and all related contacts deleted' }
↓
logout(); navigate("/")
```

There is **no** PATCH profile form on this site (mobile AccountScreen can PATCH `/api/auth/me`; provider Profile is read + delete).

`/delete-account` is a **public how-to page** for Play Store, not the delete API.

---

### 10.13 Validation (client vs server)

| Field | Client | Server |
| --- | --- | --- |
| Passwords match | Signup only | — |
| Password length | HTML required; signup has no minLength attribute | `isLength({ min: 8 })` |
| Afghan phone (user) | HTML `required` tel | `/^(\+93\|0)?[\d\s-]{8,15}$/` on register |
| Listing phone | HTML required | `/^[+\d][\d\s()-]{6,18}$/` |
| serviceType | `<select>` of `SERVICE_TYPES` | `isIn(SERVICE_TYPES)` |
| district | required on Add | `isIn(KANDAHAR_DISTRICTS)` if sent |
| organizationName | required | `notEmpty` |
| Image | mime + 5 MB | multer same |
| Legal consent | signup checkbox `required` | not stored; Google gated in UI |
| Listing status | never sent | forced `pending` on create |

---

### 10.14 Error handling

| Situation | UI |
| --- | --- |
| Not logged in | page-level CTA, not a global redirect |
| List/create/update fail | red/slate `feedback` / `error` text |
| 401/403 on view/edit | “not authorized” |
| 409 signup | already registered |
| Wrong Google role | ticket `onError` message |
| Image invalid | form feedback, file input cleared |
| Delete listing | `statusMessage` under the table |
| Delete account fail | red banner on Profile |
| 401 on API | **session kept** (unlike admin) |
| CSRF 403 | silent retry |
| Footer HQ email fail | empty email, page still renders |

---

### 10.15 Feature → complete chain

| Feature | Page | Client fn | HTTP | Route middleware | Controller | DB | Result in UI |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Login | Login | `loginUser` | POST `/api/auth/login` | authLimiter | `loginUser` | User + EmailOtp | OTP page |
| Signup | SignUp | `registerUser` | POST `/api/auth/register` | authLimiter | `registerUser` | User hashed + OTP | OTP |
| OTP | Otp | `verifyOtp` | POST `/api/auth/verify-otp` | otpLimiter | `verifyOtp` | consume OTP, JWT | Home |
| Google | hook | `startGoogleLogin` | `/google/start` + ticket | — | PKCE ticket | User upsert | Home if role provider |
| Dashboard | Home | `fetchMyProviders` | GET `/api/providers/mine` | auth + provider/admin | `getMyProviders` | find owner | table/cards |
| Create | AddContact | `createProviderProfile` | POST `/api/providers` | auth + multer + validators | `createProviderProfile` | insert pending + imageData | view page |
| Read one | View/Edit | `getProviderById` | GET `/api/providers/:id` | auth + owner | `getProviderById` | findById | form / preview |
| Update | EditContact | `updateProviderProfile` | PUT `/api/providers/:id` | auth + multer + validators | `updateProvider` | $set; maybe unset image | view page |
| Delete listing | Home | `deleteProviderProfile` | DELETE `/api/providers/:id` | auth + owner | `deleteProvider` | deleteOne | reload list |
| Approve | **not this app** | — | PATCH status | **admin** | `reviewProviderStatus` | status approved | mobile directory |
| Profile | Profile | `fetchCurrentUser` | GET `/api/auth/me` | authenticate | `getCurrentUser` | User | details |
| Delete account | Profile | `deleteAccount` | DELETE `/api/auth/delete` | authenticate | `deleteAccount` | User + all owned listings | guest Home |
| HQ footer | Footer | `fetchSiteContact` | GET `/api/site/contact` | public | `getSiteContact` | SiteContact | email link |

Citizen visibility after create:

```
pending listing in Mongo
↓
admin Providers.jsx PATCH approved
↓
GET /api/directory/contacts?category=…  (mobile, JWT)
↓
listDirectoryContacts { status: 'approved', serviceType }
↓
Home/Category ContactCard Call
```

---

### 10.16 What not to claim

| Claim | Reality |
| --- | --- |
| ProtectedRoute | None; per-page `isAuthenticated` |
| Provider can publish immediately | Always `pending` until admin |
| Edit unpublishes | Status unchanged |
| Provider lists everyone’s clinics | `/mine` only |
| Axios / Redux | `fetch` + AuthContext |
| Vite proxy | Admin has one; **this app does not** |
| 401 auto-logout | Admin only |
| `fetchProviders` / `reviewProviderStatus` | Exported, unused |
| Remember me | Checkbox unused |
| Profile edit form | Read + delete only |
| Cloudinary | Mongo `imageData` + Multer memory |

---

### 10.17 Likely viva questions

**How does a hospital get onto the phone?** Provider POST → `pending` → admin PATCH `approved` → mobile directory GET with `status: 'approved'`.

**Can provider A edit provider B?** `getProviderById` / `updateProvider` compare `owner` to `req.user.id` → 403.

**Why is the photo still there after a Render restart?** `imageData` Buffer in Mongo, not only the uploads folder.

**Why Google on signup but not login can create an account?** `startGoogleLogin` sets `allowCreate` true only if role is beneficiary **or** body `allowCreate === true`. Signup passes it; login does not.

**What is the difference between Profile and a contact?** Profile is the `User`. Each contact is a `ProviderProfile` owned by that user. One account can have many listings.

Part 10 is the provider portal. The three apps now have matching defense walkthroughs: mobile (Part 8), admin (Part 9), provider (Part 10).

---

---

<a id="sec-08"></a>
## 8. Backend

> Express 5 entry `backend/index.js`. Controllers own the rules; there is no `services/` folder.

The backend is **one Express process**: `backend/index.js` → `node index.js`. There is **no** `backend/services/` folder. Mail, Google tickets, admin seed, and critical-contact seed live in `backend/utils/`. Business rules live in `backend/controllers/`.

Defense sentence: “A request hits Express middleware, a router, optional JWT, a controller, then Mongoose. The three apps never open MongoDB themselves.”

---

### 4.1 Server entry point

**File:** `backend/index.js`  
**Started by:** `backend/package.json` `"start": "node index.js"` (Render and root `npm start` both do this).

What the file does, in order:

1. `require('dotenv').config()` — load `backend/.env`.
2. Build `const app = express()`.
3. Register global middleware and routers (section 4.2–4.7).
4. Call `startServer()` at the bottom of the file (not exported).

#### `startServer`

| | |
| --- | --- |
| **Name** | `startServer` |
| **File** | `backend/index.js` |
| **Parameters** | none |
| **Steps** | `connectDb()` → `User.ensureEmailRoleIndex()` → `ensureAdminUser()` → `ensureSiteContact()` → `ensurePolicy()` → `ensureTerms()` → `ensureBenawa()` → `ensureCriticalContacts()` → `app.listen` |
| **Database** | Connects Mongo; may create/update admin, CMS docs, 119/102 rows |
| **Returns** | nothing (side effect: listening socket) |
| **Who calls it** | bottom of `index.js` |
| **Endpoint** | none — process boot |

Listen address: `PORT` from env (example **4000**; code fallback is **3000** if `PORT` is missing). Host is `process.env.HOST`, or `0.0.0.0` in production, or all interfaces in local dev.

If any seed step throws, the process logs the error and `process.exit(1)`.

---

### 4.2 Express application

`const app = express()` is the HTTP app. It is **not** `module.exports`. Routes are attached with `app.use` / `app.get`.

Other app settings in this file:

- `app.disable('etag')` — avoid 304 caching of JSON.
- Anonymous middleware: every path except `/uploads/*` gets `Cache-Control: no-store`.
- Production: `app.set('trust proxy', 1)` so rate-limit and HTTPS proto work behind Render.
- Production: exit if `JWT_SECRET` is missing or still `change-me-in-production`.

Root `GET /` returns API name `Bashper Khidmatuna API` version `1.1.0` and a list of endpoint prefixes. It is not the citizen app.

---

### 4.3 Environment variables

Read from `backend/.env.example` and actual `process.env` uses in code. **Do not put real secrets in the viva notes.**

| Variable | Read in | Meaning |
| --- | --- | --- |
| `PORT` | `index.js` | Listen port (example 4000) |
| `HOST` | `index.js` | Bind address; Render sets `0.0.0.0` |
| `NODE_ENV` | `index.js`, `emailService.js`, `authController.js` | `production` vs development |
| `MONGO_URI` | `config/db.js` | Mongo connection string |
| `JWT_SECRET` | `authController`, `authMiddleware`, `csrf.js` fallback | Sign/verify JWT (and CSRF if `CSRF_SECRET` unset) |
| `CSRF_SECRET` | `csrf.js` | Optional HMAC secret |
| `CLIENT_URL` | `index.js`, `googleOAuth.js` | Comma-separated admin+provider origins |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_FULL_NAME` / `ADMIN_PHONE` | `ensureAdminUser.js` | First-time admin seed only (password not overwritten later) |
| `GMAIL_USER` / `GMAIL_APP_PASSWORD` | `emailService.js` | SMTP OTP |
| `BREVO_API_KEY` / `RESEND_API_KEY` / `MAIL_FROM` | `emailService.js` | HTTPS OTP on Render free |
| `OTP_DEV_MODE` | `emailService.js` | If `true`, print OTP to logs |
| `PUBLIC_API_URL` / `RENDER_EXTERNAL_URL` | `uploadMiddleware.js`, `googleOAuth.js` | Absolute photo URLs and Google callback |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | `authController.js` | Web OAuth |
| `GOOGLE_ANDROID_CLIENT_ID` | `authController.js` | Extra ID-token audience |

---

### 4.4 Middleware (global order)

Exact order in `index.js`:

1. Cache-Control middleware  
2. **Helmet** — `crossOriginResourcePolicy: 'cross-origin'` so listing photos can load in the websites; `contentSecurityPolicy: false`  
3. **CORS** — section 4.5  
4. `express.json({ limit: '10mb' })`  
5. `express.urlencoded({ extended: true })`  
6. **`apiLimiter`** — 400 requests / 15 min; skips OPTIONS and `/health`  
7. **`csrfProtection`** — skips GET/HEAD/OPTIONS, `/health`, `/api/csrf-token`  
8. **`writeLimiter`** — 80 writes / 15 min; skips GET/HEAD/OPTIONS  
9. `GET /uploads/:filename` → `serveProviderImage` (Mongo Buffer first)  
10. `express.static` on `backend/uploads/` (disk fallback)  
11. **morgan** — `dev` or `combined`  
12. Route mounts  
13. **`notFound`** then **`errorHandler`**

Per-route middleware (not global):

| Middleware | File | Used on |
| --- | --- | --- |
| `authenticate` | `authMiddleware.js` | Almost all protected routes |
| `authorizeRoles(...)` | same | Admin-only or provider/admin |
| `optionalAuthenticate` | same | `POST /api/calls` only |
| `authLimiter` (20/15 min) | `rateLimit.js` | login, register, Google, forgot/reset |
| `otpLimiter` (12/15 min) | `rateLimit.js` | verify-otp, resend-otp |
| `csrfTokenLimiter` (80/15 min) | `rateLimit.js` | `GET /api/csrf-token` |
| `upload.single('image')` via `handleUpload` | `uploadMiddleware.js` | provider POST/PUT |
| `body()` from express-validator | route files | auth, provider, calls, critical contacts |

#### Important middleware functions

**`authenticate(req, res, next)`** — `authMiddleware.js`  
- Reads `Authorization: Bearer <token>`.  
- `jwt.verify(token, JWT_SECRET)` → payload `{ id, role }`.  
- `User.findById(payload.id).select('-password')`.  
- Sets `req.user`. Missing/invalid token → **401**.  
- Callers: every protected router.  

**`authorizeRoles(...roles)`** — returns middleware  
- If `req.user.role` not in `roles` → **403** `{ message: 'Forbidden for this role' }`.  
- Examples: `authorizeRoles('admin')` on users, critical contacts, provider list-all, status patch.

**`optionalAuthenticate`** — same JWT parse, but no token → `next()` as guest. Used only for call logging.

**`csrfProtection`** — `csrf.js`  
- Header `X-CSRF-Token` or `x-csrf-token`. HMAC-SHA256, 2 hour TTL.  
- Fail → **403** `{ code: 'CSRF', message: '...' }`. Clients retry once.

**`getCsrfToken`** — issues `{ csrfToken, expiresIn }`. Endpoint `GET /api/csrf-token`.

---

### 4.5 CORS

**File:** `index.js` (`cors` package).

- **Development:** `origin: true` (reflect any origin). Extra: localhost / 127.0.0.1 aliases are accepted.  
- **Production:** `resolveCorsOrigin` allowlists `CLIENT_URL` (plus localhost↔127.0.0.1 aliases). No `Origin` (mobile `fetch`) is allowed. Unknown browser origin → Error (CORS block).  
- `credentials: true`.  
- Extra allowed header: `X-CSRF-Token`.

Default local origins if `CLIENT_URL` is empty: admin 5175/4175, provider 5176/4176.

Render `render.yaml` sets `CLIENT_URL` to the live admin and provider sites.

---

### 4.6 Database connection

**File:** `backend/config/db.js`  
**Export:** `connectDb`

| | |
| --- | --- |
| **Parameters** | none |
| **Does** | `mongoose.connect(process.env.MONGO_URI, { autoIndex: true })` |
| **Returns** | Promise; logs host on success |
| **On failure** | logs error, `process.exit(1)` |
| **Who calls it** | `startServer`, `scripts/upsertAdmin.js` |

There is no connection pool file besides this. Models register schemas when required.

---

### 4.7 Routes (URL table)

Mounted from `index.js`. Each file `module.exports = router`.

#### `GET /health`

Inline in `index.js`. No auth. Returns `{ status: 'ok', service: 'emergency-contacts', mailConfigured, mailTransport, otpDevMode }`. Render health check.

#### `GET /api/csrf-token`

`csrfTokenLimiter` + `getCsrfToken`.

#### Auth — `backend/routes/authRoutes.js` prefix `/api/auth`

| Method | Path | Extra middleware | Controller |
| --- | --- | --- | --- |
| POST | `/register` | authLimiter, body validators | `registerUser` |
| POST | `/login` | authLimiter | `loginUser` |
| POST | `/google` | authLimiter | `loginWithGoogle` |
| POST | `/google/start` | authLimiter | `startGoogleLogin` |
| GET | `/google/callback` | authLimiter | `googleOAuthCallback` |
| GET | `/google/ticket/:ticketId` | authLimiter | `getGoogleTicket` |
| POST | `/forgot-password` | authLimiter | `forgotPassword` |
| POST | `/reset-password` | authLimiter | `resetPassword` |
| POST | `/verify-otp` | otpLimiter | `verifyOtp` |
| POST | `/resend-otp` | otpLimiter | `resendOtp` |
| GET | `/me` | authenticate | `getCurrentUser` |
| PATCH and PUT | `/me` | authenticate, name/phone validators | `updateProfile` |
| DELETE | `/delete` | authenticate | `deleteAccount` |

Admin cannot register via `/register` (`role === 'admin'` → 403).

#### Providers — `providerRoutes.js` prefix `/api/providers`

All routes `authenticate`. List all = admin. Mine / get / create / update / delete = provider or admin. Status patch = admin only. POST/PUT run Multer then `providerValidation`.

| Method | Path | Controller |
| --- | --- | --- |
| GET | `/` | `getProviders` |
| GET | `/mine` | `getMyProviders` |
| GET | `/:id` | `getProviderById` |
| POST | `/` | `createProviderProfile` |
| PUT | `/:id` | `updateProvider` |
| DELETE | `/:id` | `deleteProvider` |
| PATCH | `/:id/status` | `reviewProviderStatus` |

#### Directory — `directoryRoutes.js` prefix `/api/directory`

| Method | Path | Auth | Controller |
| --- | --- | --- | --- |
| GET | `/categories` | JWT | `listDirectoryCategories` |
| GET | `/districts` | JWT | `listDistricts` |
| GET | `/critical` | **public** | `listCriticalContacts` |
| GET | `/about` | **public** | `getAboutOverview` |
| GET | `/contacts` | JWT | `listDirectoryContacts` |
| GET | `/contacts/:id` | JWT | `getDirectoryContact` |

#### Calls — `callRoutes.js` prefix `/api/calls`

| Method | Path | Auth | Controller |
| --- | --- | --- | --- |
| POST | `/` | optionalAuthenticate | `createCallEvent` |
| GET | `/` | authenticate + admin | `listCallEvents` |

#### Users — `usersRoutes.js` prefix `/api/users`

Whole router: `authenticate` + `authorizeRoles('admin')`.

| Method | Path | Controller |
| --- | --- | --- |
| GET | `/` | `listMobileUsers` |
| DELETE | `/:id` | `deleteMobileUser` |

#### Critical contacts — `criticalContactRoutes.js` prefix `/api/critical-contacts`

Whole router: `authenticate` + `authorizeRoles('admin')`. POST/PUT also run `contactValidation`.

| Method | Path | Controller |
| --- | --- | --- |
| GET | `/` | `listAdminCriticalContacts` |
| POST | `/` | `createCriticalContact` |
| PUT | `/:id` | `updateCriticalContact` |
| DELETE | `/:id` | `deleteCriticalContact` |

#### Policy — `policyRoutes.js` prefix `/api/policy`

GET is public. PUT is JWT + admin.

| Method | Path | Controller |
| --- | --- | --- |
| GET | `/` | `getPolicy` (privacy) |
| PUT | `/` | `updatePolicy` |
| GET | `/terms` | `getTerms` |
| PUT | `/terms` | `updateTerms` |
| GET | `/benawa` | `getBenawa` |
| PUT | `/benawa` | `updateBenawa` |

#### Site — `siteRoutes.js` prefix `/api/site`

| Method | Path | Auth | Controller |
| --- | --- | --- | --- |
| GET | `/contact` | public | `getSiteContact` |
| PUT | `/contact` | JWT + admin | `updateSiteContact` |

---

### 4.8 Controllers — every exported handler

There is **no service layer**. Controllers talk to Mongoose and `backend/utils/` directly.

Each card below uses the same fields: name, file, parameters, what they mean, steps, database, return, who calls it, API endpoint.

---

#### 4.8.1 `authController.js`

This file owns signup, login OTP, Google, password reset, and `/me`. Helpers at the top are **not** exported.

**`generateToken`**

| | |
| --- | --- |
| **File** | `backend/controllers/authController.js` |
| **Parameters** | `userId`, `role` |
| **Meaning** | Mongo `_id` of the user; `admin` / `provider` / `beneficiary` |
| **Steps** | `jwt.sign({ id: userId, role }, JWT_SECRET)` with **no** `expiresIn` |
| **Database** | none |
| **Returns** | JWT string |
| **Who calls it** | `verifyOtp`, `upsertGoogleUser` |
| **Endpoint** | not an HTTP handler |

**`generateResetToken`**

| | |
| --- | --- |
| **File** | same |
| **Parameters** | `userId`, `email` |
| **Meaning** | user `_id`; that user’s email |
| **Steps** | signs `{ id, email, purpose: 'reset' }` with `expiresIn: '10m'` |
| **Database** | none |
| **Returns** | short-lived JWT |
| **Who calls it** | `verifyOtp` when `purpose === 'reset'` |
| **Endpoint** | not a handler |

**`toUserResponse(user)`** — maps a Mongoose user to JSON **without password**: `id`, `role`, `status`, `fullName`, `organization`, `email`, `phoneNumber`, `emailVerified`, `createdAt`. Used by login/Google/`/me` responses.

**`normalizeRole(value)`** — lowercases a string; returns it only if it is in `User.ROLES`; otherwise `''`.

**`findOtpDoc(email, purpose, role)`** — `EmailOtp.findOne` newest first, scoped by role when given; falls back to docs with no role.

**`deleteOtps(email, purpose, role)`** — `EmailOtp.deleteMany` for that email/purpose/role.

**`deleteOtpsForUser(user)`** — deletes OTPs matching `{ email, role }` or `payload.userId`.

**`resolveUserFromOtp(otpDoc, email)`** — load user by `payload.userId`, else `{ email, role }`, else unique email.

**`findUserForLogin(email, role, password)`**

| | |
| --- | --- |
| **Parameters** | `email` (normalized), `role` (optional), `password` (plaintext) |
| **Steps** | If role: `User.findOne({ email, role })`. If one email has two accounts, `comparePassword` on each; one match wins; two matches throw 400 “sign in from the correct app.” |
| **Database** | `User.find` / `findOne` |
| **Returns** | User document or `null` |
| **Who calls it** | `loginUser` |
| **Endpoint** | used by POST `/api/auth/login` |

**`hashOtp(code)`** — SHA-256 hex of the 6-digit string. Stored, never the raw code.

**`createOtpCode()`** — `100000`–`999999` random integer as string.

**`respondMailError(res, error, fallbackMessage)`** — maps mail failures to **503** (not configured / Render SMTP block / bad Gmail / HTTP mail fail) else **500**.

**`issueOtp({ email, purpose, payload, role })`**

| | |
| --- | --- |
| **Parameters** | `email` recipient; `purpose` `login`\|`register`\|`reset`; `payload` usually `{ userId, role }`; `role` account scope |
| **Steps** | delete old OTPs → generate code → `EmailOtp.create` with `codeHash`, `expiresAt` now+10 min → `assertMailReady()` → production awaits `sendOtpEmail`; otherwise `sendOtpEmailBackground` |
| **Database** | `EmailOtp.deleteMany` then `create` |
| **Returns** | `{ email, expiresInMinutes: 10 }` |
| **Who calls it** | `registerUser`, `loginUser`, `forgotPassword`, `resendOtp` |
| **Endpoint** | those POST handlers |

**`registerUser(req, res)`**

| | |
| --- | --- |
| **File** | `authController.js` |
| **Parameters** | Express `req`, `res`. Body: `fullName`, `email`, `phoneNumber`, `password`, optional `organization`, optional `role` (`provider` or `beneficiary`, default beneficiary) |
| **Steps** | `validationResult` → reject `role === 'admin'` (403) → `User.findOne({ email, role })` → if same-role unverified user, resend OTP → else `User.create` with `status: 'pending'`, `emailVerified: false` → `issueOtp` purpose `register` → if mail throws, `user.deleteOne()` so a broken inbox does not leave a stuck account |
| **Database** | User find/create/delete; EmailOtp insert |
| **Returns** | 200 `{ requiresOtp: true, purpose: 'register', email, message }` — **no JWT**. Duplicate → 409. Duplicate key 11000 → 409. |
| **Who calls it** | `provider/src/pages/SignUp.jsx` via `registerUser`; mobile register in `auth.ts` |
| **Endpoint** | POST `/api/auth/register` |

**`verifyGoogleIdToken(idToken)`** — `google-auth-library` `OAuth2Client.verifyIdToken` with audience `GOOGLE_CLIENT_ID` and optional `GOOGLE_ANDROID_CLIENT_ID`. Returns Google payload (`email`, `sub`, `name`, `email_verified`). Throws 503 if no client IDs.

**`upsertGoogleUser(payload, requestedRole, options)`**

| | |
| --- | --- |
| **Parameters** | `payload` Google claims; `requestedRole` desired app; `options.allowCreate` (provider must send `true`; beneficiary always allowed) |
| **Steps** | require email + `sub`; reject unverified Google email; `User.findOne({ $or: [{ googleId, role }, { email, role }] })`; if found: attach googleId, mark verified/active, `lastLoginAt`; if missing: **refuse admin create**; refuse provider unless `allowCreate`; else `User.create` Google-only (no password) |
| **Database** | User find / save / create |
| **Returns** | `{ token, user: toUserResponse(user) }` |
| **Who calls it** | `loginWithGoogle`, `googleOAuthCallback` |
| **Endpoint** | POST `/api/auth/google` and GET `/api/auth/google/callback` |

**`exchangeGoogleCode(code, codeVerifier, redirectUri)`** — Google token endpoint with PKCE. Redirect must be in `{ googleRedirectUri(), Expo auth URL, localhost:4000 callback }`. Returns verified ID-token payload.

**`loginWithGoogle(req, res)`**

| | |
| --- | --- |
| **Body** | `idToken` **or** `code` + `codeVerifier` + `redirectUri`; optional `role`; optional `allowCreate` |
| **Steps** | verify ID token or exchange code → `upsertGoogleUser` → JSON session |
| **Database** | via upsert |
| **Returns** | `{ token, user }` immediately (**no OTP**) |
| **Who calls it** | mobile `googleNative.ts` (ID token). Web sites use start/callback/ticket instead of this POST. |
| **Endpoint** | POST `/api/auth/google` |

**`loginUser(req, res)`**

| | |
| --- | --- |
| **Body** | `email`, `password`, optional `role` |
| **Steps** | `findUserForLogin` → 401 if missing → 400 if Google-only (has `googleId`, no password) → `comparePassword` → 401 if mismatch → 403 if `suspended` → `issueOtp` purpose `login` |
| **Database** | User read; EmailOtp insert |
| **Returns** | `{ requiresOtp: true, purpose: 'login', email, message }` — **no JWT yet** |
| **Who calls it** | admin `AuthContext` / Login; provider Login; mobile login |
| **Endpoint** | POST `/api/auth/login` |

**`verifyOtp(req, res)`**

| | |
| --- | --- |
| **Body** | `email`, `code` (6 digits), `purpose` (`login` / `register` / `reset`), optional `role` |
| **Steps** | `findOtpDoc` → 400 if missing → delete+400 if expired → delete+429 if `attempts >= 5` → increment attempts if hash mismatch → if `reset`: return `resetToken` (10 min), **do not** issue session JWT → if `register`/`login`: set `emailVerified`, `status` active, `lastLoginAt`, delete OTPs, `generateToken` |
| **Database** | EmailOtp read/update/delete; User update |
| **Returns** | `{ token, user }` or `{ resetAllowed, resetToken, email, message }` |
| **Who calls it** | Otp screens on all three clients |
| **Endpoint** | POST `/api/auth/verify-otp` |

**`forgotPassword(req, res)`**

| | |
| --- | --- |
| **Body** | `email`, optional `role` |
| **Steps** | find user by email+role (or unique email) → 400 if one email is two roles with no role sent → 404 if none → 403 if suspended → `issueOtp` purpose `reset` |
| **Database** | User read; EmailOtp insert |
| **Returns** | `{ requiresOtp: true, purpose: 'reset', email, message }` |
| **Who calls it** | admin/provider/mobile ForgotPassword pages |
| **Endpoint** | POST `/api/auth/forgot-password` |

**`resetPassword(req, res)`**

| | |
| --- | --- |
| **Body** | `email`, `resetToken`, `password` (min 8) |
| **Steps** | `jwt.verify` reset token → require `purpose === 'reset'` and matching email → `User.findById` → refuse suspended → set `user.password` (pre-save hashes) → `emailVerified = true` → pending → active → `deleteOtps` reset |
| **Database** | User save; EmailOtp delete |
| **Returns** | `{ message: 'Password updated...' }` — **does not log the user in** |
| **Who calls it** | reset-password screens after OTP |
| **Endpoint** | POST `/api/auth/reset-password` |

**`resendOtp(req, res)`**

| | |
| --- | --- |
| **Body** | `email`, `purpose`, optional `role` |
| **Steps** | require an existing OTP doc (cannot start a new flow here) → `issueOtp` with same payload |
| **Database** | EmailOtp replace |
| **Returns** | `{ requiresOtp: true, purpose, email, message }` |
| **Who calls it** | OTP screens “resend” |
| **Endpoint** | POST `/api/auth/resend-otp` |

**`getCurrentUser(req, res)`**

| | |
| --- | --- |
| **Parameters** | `req.user.id` from JWT |
| **Steps** | `User.findById(...).select('-password')` |
| **Database** | User read |
| **Returns** | `toUserResponse(user)` |
| **Who calls it** | `fetchCurrentUser` on provider/admin/mobile after token restore |
| **Endpoint** | GET `/api/auth/me` |

**`updateProfile(req, res)`**

| | |
| --- | --- |
| **Body** | `fullName`, `phoneNumber` (Afghan regex on the route) |
| **Steps** | load user by `req.user.id` → set those two fields → `save` |
| **Database** | User update |
| **Returns** | `toUserResponse` |
| **Who calls it** | profile edit on the three clients |
| **Endpoint** | PATCH and PUT `/api/auth/me` |

**`deleteAccount(req, res)`**

| | |
| --- | --- |
| **Steps** | load user → find owned `ProviderProfile` → `deleteUploadedFile` each image → `ProviderProfile.deleteMany({ owner })` → `deleteOtpsForUser` → `user.deleteOne` |
| **Database** | ProviderProfile delete; EmailOtp delete; User delete. **CallEvent rows are kept.** |
| **Returns** | `{ message: 'Account and all related contacts deleted' }` |
| **Who calls it** | provider/mobile delete-account; admin does not use this for other users |
| **Endpoint** | DELETE `/api/auth/delete` |

**`startGoogleLogin(req, res)`**

| | |
| --- | --- |
| **Body** | optional `role` (default beneficiary), `returnTo` (website origin URL), `allowCreate` |
| **Steps** | require `GOOGLE_CLIENT_ID`, secret, redirect URI → validate `returnTo` against `CLIENT_URL` → `pkcePair()` → `createTicket` → build Google auth URL (`openid email profile`, `prompt=select_account`) |
| **Database** | none (in-memory Map) |
| **Returns** | `{ ticketId, authUrl }` |
| **Who calls it** | admin Login, provider Google button (`startGoogleLogin` in `api/auth.js`) |
| **Endpoint** | POST `/api/auth/google/start` |

**`googleOAuthCallback(req, res)`**

| | |
| --- | --- |
| **Query** | `state` = ticketId, `code`, optional Google `error` |
| **Steps** | load ticket → exchange code with stored verifier → `upsertGoogleUser` → `completeTicket({ status: 'ready', token, user })` → HTML page that redirects to `returnTo?google_ticket=...&status=ready` |
| **Database** | via upsert |
| **Returns** | HTML, not JSON |
| **Who calls it** | Google’s browser redirect (not the SPA fetch) |
| **Endpoint** | GET `/api/auth/google/callback` |

**`getGoogleTicket(req, res)`**

| | |
| --- | --- |
| **Params** | `ticketId` |
| **Steps** | `getTicket` (does **not** call `consumeTicket`, so the SPA can poll until TTL) → expired / failed / pending / ready |
| **Database** | none |
| **Returns** | `{ status }` and when ready `{ token, user }` |
| **Who calls it** | admin/provider poll after Google window |
| **Endpoint** | GET `/api/auth/google/ticket/:ticketId` |

---

#### 4.8.2 `providerController.js`

**`buildFilters(query)`** — optional `serviceType`, `status`, `search` `$or` regex on `organizationName` / `organizationNameLocal`. Used by list-all and list-mine.

**`serializeProvider(provider, req)`** — `toObject`, strip `imageData`, `absoluteImageUrl` for `imageUrl`.

**`applyUploadedImage(target, file)`** — `buildStoredImage` then set `imageUrl`, `imageMimeType`, `imageData` Buffer.

**`createProviderProfile(req, res)`**

| | |
| --- | --- |
| **Parameters** | JWT `req.user`; body listing fields; optional `req.file` (`image`) |
| **Meaning** | Owner is `req.user.id` (or `ownerId` if present). Provider **cannot** choose approved: `initialStatus` is always `pending` unless the caller is admin (admin default `approved`). |
| **Steps** | validate → build payload → attach image → `ProviderProfile.create` |
| **Database** | insert one listing |
| **Returns** | 201 serialized listing |
| **Who calls it** | provider `AddContact.jsx` (`createProviderProfile`) |
| **Endpoint** | POST `/api/providers` |

**`getProviders(req, res)`**

| | |
| --- | --- |
| **Query** | `serviceType`, `status`, `search` |
| **Steps** | `find(filters).sort({ updatedAt: -1 })` — **no limit / skip** |
| **Database** | ProviderProfile find |
| **Returns** | JSON array |
| **Who calls it** | admin Overview / Providers pages (`fetchProviders`) |
| **Endpoint** | GET `/api/providers` (admin only) |

**`getMyProviders(req, res)`**

| | |
| --- | --- |
| **Query** | same filters; admin may add `ownerId` |
| **Steps** | force `owner: req.user.id` unless admin+ownerId → find sort updatedAt |
| **Database** | ProviderProfile find |
| **Returns** | JSON array |
| **Who calls it** | provider `Home.jsx` (`fetchMyProviders`) |
| **Endpoint** | GET `/api/providers/mine` |

**`getProviderById(req, res)`**

| | |
| --- | --- |
| **Params** | `id` Mongo ObjectId |
| **Steps** | `findById` → 404 → if role provider and `owner !== req.user.id` → 403 |
| **Database** | findById |
| **Returns** | serialized listing |
| **Who calls it** | provider `ViewContact.jsx` |
| **Endpoint** | GET `/api/providers/:id` |

**`updateProvider(req, res)`**

| | |
| --- | --- |
| **Params** | `id`; body same as create; optional new `image` or `removeImage=true` |
| **Steps** | find → owner or admin → if new file, `deleteUploadedFile` old path → if remove, `$unset imageData` → `findByIdAndUpdate` `$set` with `runValidators: true` |
| **Database** | update listing |
| **Returns** | serialized listing |
| **Who calls it** | provider edit flow |
| **Endpoint** | PUT `/api/providers/:id` |

**`deleteProvider(req, res)`**

| | |
| --- | --- |
| **Steps** | find → owner or admin → `deleteUploadedFile` → `deleteOne` |
| **Database** | delete listing |
| **Returns** | `{ message: 'Provider deleted' }` |
| **Who calls it** | provider Home delete |
| **Endpoint** | DELETE `/api/providers/:id` |

**`reviewProviderStatus(req, res)`**

| | |
| --- | --- |
| **Body** | `{ status: 'approved' \| 'rejected' \| 'pending' }` |
| **Steps** | `findByIdAndUpdate` status; if approved also `lastVerifiedAt: new Date()` |
| **Database** | update listing |
| **Returns** | serialized listing |
| **Who calls it** | admin review UI |
| **Endpoint** | PATCH `/api/providers/:id/status` — **this is the public-directory gate** |

---

#### 4.8.3 `directoryController.js`

**`buildDirectoryFilters(query)`**

| | |
| --- | --- |
| **Parameters** | Express query object |
| **Meaning** | `category` / `serviceType` / `slug` → `serviceType`; `district` regex on district or location; `search` or `q` regex on name/local/description/location/district/phone |
| **Steps** | **always** start with `{ status: 'approved' }` so pending never leaks |
| **Database** | none (builds a query object) |
| **Returns** | Mongoose filter |
| **Who calls it** | `listDirectoryContacts` |
| **Endpoint** | GET `/api/directory/contacts` |

**`toEmergencyContact(providerDoc, req)`** — citizen DTO: `id`, `name`, `phoneNumber`, `category` (= serviceType), `isCritical: false`, absolute `imageUrl`. `supportSms` is true unless `capabilities` exists and does not include `'sms'`.

**`mergeCriticalContacts(contacts, criticalList, category, district)`** — unshift matching critical rows so 119/102 appear first.

**`contactMatchesSearch(item, search)`** — in-memory includes() so critical rows also match `q`.

**`listDirectoryCategories(req, res)`** — returns `CATEGORY_DEFINITIONS` from `data/categories.js`. **No DB.** GET `/api/directory/categories`. Called by mobile home categories.

**`listDistricts(req, res)`** — returns `KANDAHAR_DISTRICTS`. **No DB.** GET `/api/directory/districts`.

**`listCriticalContacts(req, res)`** — `listCriticalContactsFromDb()`. Public. GET `/api/directory/critical`. Mobile offline cache uses this plus bundled 119/102.

**`listDirectoryContacts(req, res)`**

| | |
| --- | --- |
| **Query** | `category`, `district`, `search` or `q`, `limit` (default 100, max 200) |
| **Steps** | `buildDirectoryFilters` → parallel `ProviderProfile.find(...).limit(limit).lean()` and critical list → map DTO → merge critical first → optional in-memory search |
| **Database** | ProviderProfile find; CriticalContact find |
| **Returns** | array of emergency contacts |
| **Who calls it** | mobile directory/search (`api.ts`) |
| **Endpoint** | GET `/api/directory/contacts` (JWT) |

**`getDirectoryContact(req, res)`** — try critical by `id`/`_id`/slug; else 24-hex `ProviderProfile.findOne({ _id, status: 'approved' })`. GET `/api/directory/contacts/:id`.

**`getAboutOverview(req, res)`**

| | |
| --- | --- |
| **Steps** | aggregate counts by status; approved counts by `serviceType`; approved districts; 6 recent approved listings; critical list length |
| **Database** | four ProviderProfile aggregations/finds + critical list |
| **Returns** | `{ generatedAt, coverage, totals, byServiceType, recentApproved }` |
| **Who calls it** | provider `About.jsx` via `fetchAboutOverview` (`/api/directory/about`) |
| **Endpoint** | GET `/api/directory/about` (public) |

---

#### 4.8.4 `callController.js`

**`createCallEvent(req, res)`**

| | |
| --- | --- |
| **Body** | required `phoneNumber`; optional `serviceType`, `serviceName`, `organization`, `contactId`, `source` (`directory`\|`critical`), `district` |
| **Meaning** | `req.user` may be missing (guest). Guest `callerName` is `'Guest'`. **No call audio is stored.** |
| **Steps** | validate → `CallEvent.create` with `calledAt: new Date()` |
| **Database** | insert |
| **Returns** | 201 `toCallResponse` |
| **Who calls it** | mobile after opening the dialer |
| **Endpoint** | POST `/api/calls` |

**`listCallEvents(req, res)`**

| | |
| --- | --- |
| **Query** | `serviceType`, `source`, `search` (escaped regex), `limit` default 300 max 500 |
| **Steps** | `find(filters).sort({ calledAt: -1 }).limit` |
| **Database** | CallEvent find |
| **Returns** | JSON array |
| **Who calls it** | admin `Calls.jsx` |
| **Endpoint** | GET `/api/calls` (admin) |

---

#### 4.8.5 `usersController.js`

**`listMobileUsers(req, res)`** — filter **always** `{ role: 'beneficiary' }`; optional `status`, `search`. `User.find.select('-password').sort({ createdAt: -1 })`. GET `/api/users`. Admin `Users.jsx`.

**`deleteMobileUser(req, res)`** — `id` must be ObjectId; cannot delete self; must be beneficiary; `purgeUserRecords` (listings + OTPs + user). DELETE `/api/users/:id`. Call events remain.

**`purgeUserRecords(user)`** — same cleanup as `deleteAccount` without going through auth routes.

---

#### 4.8.6 `criticalContactController.js`

**`slugFromPayload(name, phoneNumber)`** — `critical-` + slugified name-phone, max 48 chars.

**`listAdminCriticalContacts`** — `ensureCriticalContacts()` then JSON (includes 119/102 seed). GET `/api/critical-contacts`.

**`createCriticalContact`** — body name, phone, category (SERVICE_TYPES), optional district. `CriticalContact.create`. 201 public DTO. POST `/api/critical-contacts`.

**`updateCriticalContact`** — `findById`, assign fields, `save`. PUT `/api/critical-contacts/:id`.

**`deleteCriticalContact`** — `findById` + `deleteOne`. DELETE `/api/critical-contacts/:id`.

Admin `CriticalContacts.jsx` calls these.

---

#### 4.8.7 `policyController.js` and `siteContactController.js`

CMS keyed documents. English title and at least one English section required on PUT. Max **20** sections, **8000** chars per string.

| Function | Endpoint | DB |
| --- | --- | --- |
| `ensurePolicy` / `getPolicy` / `updatePolicy` | GET/PUT `/api/policy` | `Policy` key `privacy-policy` |
| `ensureTerms` / `getTerms` / `updateTerms` | GET/PUT `/api/policy/terms` | key `terms-of-use` |
| `ensureBenawa` / `getBenawa` / `updateBenawa` | GET/PUT `/api/policy/benawa` | key `benawa-university` |
| `ensureSiteContact` / `getSiteContact` / `updateSiteContact` | GET/PUT `/api/site/contact` | `SiteContact` key `provider-contact` |

`ensure*` runs at boot. Privacy/terms also rewrite old 112/fire wording and old legal email to `bashperkhidmatuna@gmail.com`. Site GET is used by provider Contact footer; PUT is admin `SiteContact.jsx` / `Policy.jsx` / `Terms.jsx`.

**`toPublicPolicy(doc)`** returns `{ id, title, subtitle, sections, updatedAt }` (no internal `key` required by clients).

---

#### 4.8.8 `mediaController.js`

**`serveProviderImage(req, res)`**

| | |
| --- | --- |
| **Params** | `filename` (basename only; path traversal rejected) |
| **Steps** | `ProviderProfile.findOne` by `imageUrl` with `+imageData` → send Buffer + mime + `Cache-Control: public, max-age=86400` + CORP cross-origin → else `res.sendFile` from `uploads/` → else 404 |
| **Database** | ProviderProfile read (imageData) |
| **Returns** | binary image |
| **Who calls it** | `<img src>` / mobile `Image` using listing `imageUrl` |
| **Endpoint** | GET `/uploads/:filename` |

---

### 4.9 “Services” (utils — there is no `services/` folder)

**There are no service classes.** Closest files:

| File | Job |
| --- | --- |
| `utils/emailService.js` | Choose transport; send OTP |
| `utils/googleOAuth.js` | In-memory PKCE tickets |
| `utils/ensureAdminUser.js` | Seed/migrate admin |
| `utils/criticalContactsStore.js` | Seed 119/102; map public hotlines; hide old firefighter/102-as-fire rows |

**`getMailTransport()`** — returns `'dev'` if `OTP_DEV_MODE=true`, else `'brevo'` / `'resend'` / `'smtp'` / `'none'`. Used by `/health` and `sendOtpEmail`.

**`assertMailReady()`** — throws `EMAIL_NOT_CONFIGURED` unless dev mode or a transport exists. Called from `issueOtp`.

**`sendOtpEmail({ to, code, purpose })`**

| | |
| --- | --- |
| **File** | `backend/utils/emailService.js` |
| **Parameters** | `to` email; `code` 6 digits; `purpose` for subject/body (`sign up` / `sign in` / `reset your password`) |
| **Steps** | if dev, `console.log` the code; else `buildMailContent` then `fetch` Brevo or Resend or Nodemailer SMTP (`smtp.gmail.com:587`, IPv4) |
| **Database** | none |
| **Returns** | Promise (void) |
| **Who calls it** | `issueOtp` (await in production); `sendOtpEmailBackground` (fire-and-forget locally) |
| **Endpoint** | not HTTP |

Also reads `EMAIL_USER` / `EMAIL_APP_PASSWORD` as aliases of Gmail vars.

**`createTicket(codeVerifier, extra)`** — `googleOAuth.js`. Random 24-byte hex id; stores `{ status: 'pending', codeVerifier, role, returnTo, allowCreate, expiresAt }` in a **process `Map`**, TTL 10 minutes. Lost on Render restart. Returns ticket id. Called by `startGoogleLogin`.

**`getTicket(id)` / `completeTicket(id, result)`** — read / merge ticket (clears verifier on complete). Called by callback and poll.

**`pkcePair()`** — 32-byte `verifier` + SHA-256 `challenge` (S256).

**`googleRedirectUri()`** — `PUBLIC_API_URL` or `RENDER_EXTERNAL_URL` + `/api/auth/google/callback`.

**`isAllowedGoogleReturnTo(value)`** — URL origin must be in `CLIENT_URL` plus hardcoded admin/provider Render URLs and localhost 5175/5176.

**`ensureAdminUser()`**

| | |
| --- | --- |
| **File** | `utils/ensureAdminUser.js` |
| **Parameters** | none (reads `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_FULL_NAME`, `ADMIN_PHONE`) |
| **Steps** | skip if email/password missing → find admin by email → if no match, **migrate the oldest admin’s email** (password **not** overwritten) → if exists, update name/phone/status/verified only → if none, `User.create` first admin from env |
| **Database** | User find/save/create |
| **Returns** | void |
| **Who calls it** | `startServer` only (not the CLI) |
| **Endpoint** | boot |

**`listCriticalContactsFromDb()`** — `CriticalContact.find` excluding `category: firefighters` and slug `critical-fire-102`; rewrite phone `112` / old ambulance slug to **102**. Called by directory + ensure.

**`ensureCriticalContacts()`** — delete fire-as-102 leftovers; migrate 112→102; if collection empty `insertMany` from `data/criticalContacts.js` (119 and 102); else insert missing slugs. Called at boot and admin GET.

**`toPublicContact(doc)`** — `{ id: slug or _id, isCritical: true, ... }`.

---

### 4.10 Models and schemas

Mongoose models in `backend/models/`. Default collection names (lowercase plural): `users`, `providerprofiles`, `criticalcontacts`, `callevents`, `emailotps`, `policies`, `sitecontacts`.

#### `User.js` — `users`

| Field | Type / rules |
| --- | --- |
| `fullName` | String, required |
| `email` | String, required, lowercase; unique with `role` |
| `password` | String, min 8, required unless `googleId` |
| `googleId` | sparse unique with `role` |
| `role` | `admin` \| `provider` \| `beneficiary` |
| `status` | `pending` \| `active` \| `suspended` |
| `emailVerified` | Boolean |
| `phoneNumber`, `organization`, `lastLoginAt` | optional |
| timestamps | createdAt, updatedAt |

**`hashPassword` (pre `'save'` hook)** — if password modified, `bcrypt.genSalt(8)` then `hash`. Cost 8 is in the comment in the file.

**`comparePassword(candidate)`**

| | |
| --- | --- |
| **File** | `models/User.js` |
| **Parameters** | `candidate` plaintext password |
| **Steps** | if no stored password return false; else `bcrypt.compare` |
| **Database** | none (uses the loaded document) |
| **Returns** | Promise\<boolean\> |
| **Who calls it** | `loginUser`, `findUserForLogin` |
| **Endpoint** | POST `/api/auth/login` |

**`ensureEmailRoleIndex()`** — drops leftover unique `email_1` and `googleId_1` indexes so the same email/Google can be a mobile user **and** a provider. Then `syncIndexes()`. Called from `startServer`.

#### `ProviderProfile.js` — listings

Required: `owner` ObjectId ref User, `organizationName`, `serviceType` (enum `SERVICE_TYPES`), `phoneNumber`, `location`.  
Optional: `organizationNameLocal`, `altPhoneNumber`, `email`, `district`, `imageUrl`, `imageMimeType`, `imageData` Buffer (`select: false`), `availability`, `description`, `tags[]`, `capabilities[]`, `lastVerifiedAt`.  
`status` pending/approved/rejected default **pending**.  
Indexes: `{ status, serviceType }`, `{ district, status }`, `{ imageUrl }`.  
`toJSON` / `toObject` delete `imageData`.

#### `CriticalContact.js`

`name`, `phoneNumber`, `category` enum SERVICE_TYPES, optional unique `slug`, `sortOrder`, plus location/district/description/availability/`supportSms`.

#### `CallEvent.js`

`phoneNumber` required. `caller` optional ObjectId. `source` directory/critical/unknown. `serviceType` SERVICE_TYPES or `unknown`. Indexed `calledAt`.

#### `EmailOtp.js`

`email`, `codeHash`, `purpose` login/register/reset, optional `role`, `payload` Mixed, `attempts`, `expiresAt` with TTL index `expireAfterSeconds: 0` (Mongo deletes after expiry).

#### `Policy.js` / `SiteContact.js`

Keyed CMS. `title`/`sections` (and site phones) are `{ en, ps, dr }` objects.

Enums for types come from `data/serviceTypes.js` (`SERVICE_TYPES`, `KANDAHAR_DISTRICTS`), imported by models and route validators.

**`data/categories.js`** — eight `CATEGORY_DEFINITIONS` (police, ambulance, firefighters, hospital, pharmacy, clinic, ngo, rescue) with trilingual title/description and icon/color. Not a Mongoose model.

**`data/criticalContacts.js`** — seed array: Kandahar Police **119**, Ambulance **102**.

---

### 4.11 Validation

**Route layer (express-validator `body()`):**

- Auth: email, password min 8, Afghan phone `/^(\+93|0)?[\d\s-]{8,15}$/`, OTP 6 numeric digits, role enum. Register role cannot be admin in the validator (`provider`/`beneficiary` only).
- Provider: organization name, `serviceType` `isIn(SERVICE_TYPES)`, phone `/^[+\d][\d\s()-]{6,18}$/`, optional district `isIn(KANDAHAR_DISTRICTS)`.
- Calls: phone required, optional enums.
- Critical contacts: name, phone/hotline `/^[\d+#][\d\s()+-]{1,18}$/`, category enum.

Controllers call `validationResult(req)` and return **400** `{ errors }` or `{ message, errors }`.

**Model layer:** Mongoose `enum` / `required` / unique indexes (`code 11000` on register → 409).

**Upload layer:** MIME + extension + 5 MB (`LIMIT_FILE_SIZE` → 400 in `handleUpload` inside `providerRoutes.js`).

Directory GET is **not** express-validator; filters are built in `buildDirectoryFilters`.

Policy PUT validates in the controller (English title, ≥1 section, max 20, max 8000 chars). Site PUT requires emergency phone, technical phone, and email containing `@`.

---

### 4.12 Authentication (how a session is born)

1. **Email/password:** `loginUser` checks bcrypt → OTP email → `verifyOtp` → JWT.  
2. **Register:** create pending user → OTP → verify → JWT.  
3. **Android Google:** ID token → `verifyIdToken` → `upsertGoogleUser` → JWT (no OTP).  
4. **Web Google:** PKCE ticket → Google → callback → poll ticket → JWT.  
5. Later requests: `Authorization: Bearer` → `authenticate`.

Password is never returned. `toUserResponse` omits it (`select('-password')` on find).

Session JWT has **no clock expiry** (known limitation). Reset JWT expires in 10 minutes. Logout is client-side (drop the token).

---

### 4.13 Authorization (who may do what)

| Rule | Where |
| --- | --- |
| Must be logged in | `authenticate` on directory contacts, providers, `/me`, etc. |
| Must be `admin` | `authorizeRoles('admin')` — provider list-all, status patch, users, critical CMS, policy PUT, site PUT, call log GET |
| Must be `provider` or `admin` | create/update/delete listing |
| Ownership | `getProviderById` / update / delete compare `provider.owner` to `req.user.id` unless admin |
| Cannot self-register admin | `registerUser` |
| Cannot Google-create admin | `upsertGoogleUser` |
| Directory never shows pending | `buildDirectoryFilters` status approved |
| Provider cannot approve self | only admin hits `reviewProviderStatus` |
| Guest may log a call | `optionalAuthenticate` on POST `/api/calls` |
| Public reads | `/health`, CSRF token, `/api/directory/critical`, `/about`, policy GETs, site GET, `/uploads/:filename` |

**`authenticate(req, res, next)`**

| | |
| --- | --- |
| **File** | `middleware/authMiddleware.js` |
| **Parameters** | Express `req`, `res`, `next` |
| **Steps** | read `Authorization: Bearer` → 401 `Authentication token missing` → `jwt.verify` → `User.findById(payload.id).select('-password')` → 401 if user gone → `req.user = user` → `next()` |
| **Database** | User findById |
| **Returns** | next() or JSON 401 |
| **Who calls it** | route files listed in 4.7 |
| **Endpoint** | every protected route |

**`authorizeRoles(...roles)`** — factory. 403 `{ message: 'Forbidden for this role' }` if `req.user.role` not in the list.

**`optionalAuthenticate`** — same parse; missing/invalid token still `next()` as guest. Only POST `/api/calls`.

---

### 4.14 Error handling

- Controllers: try/catch → `console.error` → JSON `{ message }` with 4xx/5xx.  
- **`notFound(req, res, next)`** — `errorMiddleware.js`. `{ message: 'Route not found' }` 404. Last `app.use` before errorHandler.  
- **`errorHandler(err, req, res, next)`** — logs `Unhandled error`; status `err.statusCode` or 500; `{ message, details? }`.  
- CSRF: `{ code: 'CSRF' }` 403.  
- Mail failures: `respondMailError` → 503.  
- Rate limit: `{ message: 'Too many...' }` (express-rate-limit).  
- There is **no** centralized `AppError` class.

---

### 4.15 File uploads

1. Client sends `FormData` field **`image`**.  
2. `handleUpload` in `providerRoutes.js` wraps `upload.single('image')`.  
3. `multer.memoryStorage()` in `uploadMiddleware.js`; `fileFilter` allows jpeg/png/webp/gif; **5 MB**.  
4. **`buildStoredImage(file)`** — `{ filename: timestamp-random.ext, publicPath: /uploads/..., mimeType, data: buffer }`. Does **not** write disk by default.  
5. Buffer saved as `ProviderProfile.imageData`.  
6. GET `/uploads/:filename` → `serveProviderImage` reads Mongo first, disk second.  
7. **`absoluteImageUrl(req, imagePath)`** — prefixes `PUBLIC_API_URL` or `RENDER_EXTERNAL_URL` or forwarded host.  
8. **`deleteUploadedFile(imagePath)`** — unlinks leftover disk file under `backend/uploads/` if present.

Render disk is ephemeral — Mongo is the real store.

---

### 4.16 Pagination

**There is no page/offset pagination.** No `skip`, no `page` query.

| Endpoint | Limit behavior |
| --- | --- |
| `GET /api/directory/contacts` | `limit` query, default 100, max 200 |
| `GET /api/calls` | default 300, max 500 |
| `GET /api/providers`, `/mine`, `/api/users` | **no limit** — returns all matches |

Viva: “We cap directory results. We do not implement `page` or `skip`.”

---

### 4.17 Search

| Where | How |
| --- | --- |
| Directory | Query `search` or `q`. Mongo `$regex` case-insensitive on listing fields, then a second in-memory filter so critical contacts match too (`contactMatchesSearch`). |
| Admin providers | `search` on `organizationName` / `organizationNameLocal` only (not escaped). |
| Admin users | `search` on name, email, phone, organization (`escapeRegex`). |
| Admin calls | `search` on caller and number fields (`escapeRegex`). |

No MongoDB Atlas Search / text index. It is regex search.

---

### 4.18 Filtering

| Endpoint | Filters |
| --- | --- |
| Directory contacts | always `status: approved`; optional category (`serviceType`); optional `district` |
| Admin providers | optional `serviceType`, `status`, `search` |
| My providers | same + `owner` |
| Users | always `role: beneficiary`; optional `status` |
| Calls | optional `serviceType`, `source` |
| Critical list (public) | store excludes firefighter category / old fire slug |

---

### 4.19 Other backend behaviour

| Feature | Implementation |
| --- | --- |
| Health / mail probe | `GET /health` |
| Boot seed | admin user, policies, site contact, 119/102 |
| Photo CORS | Helmet CORP cross-origin |
| Ambulance 112 → 102 rewrite | `listCriticalContactsFromDb` |
| API version banner | `GET /` JSON `1.1.0` |
| Manual admin CLI | `node backend/scripts/upsertAdmin.js <email> <password> [fullName]` — **does** overwrite password; **not** used at boot |
| CSRF | HMAC header, 2 hours (`expiresIn` is milliseconds: `7200000`) |
| Rate limits | API 400 / auth 20 / OTP 12 / writes 80 / CSRF-token 80 per 15 minutes |
| Same email, two apps | unique index `{ email, role }` after dropping old `email_1` |

---

### 4.20 File-by-file (every backend JS file)

| File | What the actual code is |
| --- | --- |
| `index.js` | dotenv, Express app, middleware order, route mounts, `startServer` |
| `package.json` | `"start": "node index.js"`, `"dev": "nodemon index.js"`, Express 5, Node 20 |
| `config/db.js` | `mongoose.connect(MONGO_URI, { autoIndex: true })` |
| `routes/authRoutes.js` | wires validators + limiters to auth controller |
| `routes/providerRoutes.js` | JWT + roles + `handleUpload` + `providerValidation` |
| `routes/directoryRoutes.js` | JWT on contacts/categories/districts; public critical/about |
| `routes/callRoutes.js` | optional JWT POST; admin GET |
| `routes/usersRoutes.js` | `router.use(authenticate, authorizeRoles('admin'))` |
| `routes/criticalContactRoutes.js` | same admin gate + body validators |
| `routes/policyRoutes.js` | public GET, admin PUT ×3 documents |
| `routes/siteRoutes.js` | public GET / admin PUT contact |
| `controllers/*.js` | HTTP handlers in 4.8 |
| `middleware/authMiddleware.js` | JWT gate |
| `middleware/csrf.js` | HMAC issue/verify |
| `middleware/rateLimit.js` | five `express-rate-limit` instances |
| `middleware/errorMiddleware.js` | 404 + 500 |
| `middleware/uploadMiddleware.js` | Multer memory + URL helpers |
| `models/*.js` | schemas in 4.10 |
| `utils/*.js` | 4.9 |
| `data/serviceTypes.js` | 8 types + 17 Kandahar districts |
| `data/categories.js` | mobile/home category cards |
| `data/criticalContacts.js` | 119 + 102 seed |
| `scripts/upsertAdmin.js` | optional CLI; `mongoose.disconnect` at end |

---

### 4.21 Viva path (one request)

Citizen opens Hospitals, logged in:

1. Mobile `apiRequest` GET `/api/directory/contacts?category=hospital` with Bearer.  
2. CSRF skipped (GET). Helmet, CORS, JSON parser, rate limit.  
3. `directoryRoutes` → `authenticate` → `listDirectoryContacts`.  
4. `buildDirectoryFilters` → `{ status: 'approved', serviceType: 'hospital' }`.  
5. Mongo `find` + critical merge.  
6. JSON array → mobile cache `bashper.contacts-cache`.

Provider Add Contact:

1. CSRF token GET, then POST `/api/providers` FormData + JWT.  
2. `authenticate` + `authorizeRoles('provider','admin')` + Multer + validators.  
3. `createProviderProfile` inserts **pending**.  
4. Admin PATCH `/api/providers/:id/status` `{ status: 'approved' }`.  
5. Next citizen GET includes that row.

Password login:

1. POST `/api/auth/login` → bcrypt check → OTP row + email.  
2. POST `/api/auth/verify-otp` → JWT `{ id, role }`.  
3. Later GETs send `Authorization: Bearer` and `X-CSRF-Token` on writes.

Part 4 is the backend. Later parts can walk the frontends without repeating these functions.

---

---

<a id="sec-09"></a>
## 9. Database

> MongoDB is the only database. Seven collections. Apps never connect to it. Field tables are in [§10](#sec-10).

MongoDB is the **only** database. The three apps never open it. Express controllers talk to **seven Mongoose models** in `backend/models/`. Connection is `mongoose.connect(process.env.MONGO_URI, { autoIndex: true })` in `backend/config/db.js`.

There is **no** Favorites collection (mobile AsyncStorage), **no** Services model (a listing **is** `ProviderProfile`), and **no** `.populate()` anywhere in the repo.

Defense sentence: “Seven collections. Two real ObjectId references: listing `owner` and optional call `caller`. OTP, policy, and site contact are keyed or matched by email — not foreign keys.”

---

### 5.1 How the apps reach MongoDB

Cursor Preview does **not** draw Mermaid as boxes. This is a **picture** (same style as Part 1). Press `Ctrl + Shift + V`. If the image is still missing, open `fyp-diagrams/index.html` in Chrome.

![Part 5 — apps, API, and MongoDB collections](./fyp-diagrams/08-data-architecture.png)

<details>
<summary>Source (optional)</summary>

```mermaid
flowchart TB
  subgraph APPS["APPLICATIONS"]
    MOBILE["Mobile App<br/>Expo / React Native"]
    ADMIN["Admin Website<br/>Vite + React"]
    PROVIDER["Provider Website<br/>Vite + React"]
  end
  API["REST API<br/>HTTPS + JSON"]
  MW["Middleware<br/>Helmet / CORS / CSRF / Rate Limit"]
  ROUTES["Routes"]
  AUTH["Authentication / Authorization<br/>JWT + Roles"]
  CTRL["Controllers"]
  ODM["Mongoose"]
  subgraph DB["MONGODB"]
    U["users"]
    P["providerprofiles"]
    C["callevents"]
    O["emailotps"]
    K["criticalcontacts"]
    POL["policies"]
    S["sitecontacts"]
  end
  MOBILE --> API
  ADMIN --> API
  PROVIDER --> API
  API --> MW --> ROUTES --> AUTH --> CTRL --> ODM
  ODM --> U
  ODM --> P
  ODM --> C
  ODM --> O
  ODM --> K
  ODM --> POL
  ODM --> S
  U -->|"owner ObjectId"| P
  U -.->|"caller optional"| C
  U -.->|"email + role"| O
```

</details>

**What this diagram is:** the real request path from the three clients into MongoDB, plus the seven collections that exist. Solid arrows from `users` to `providerprofiles` and (dashed) to `callevents` are the only schema `ref`s. OTP is a logical match, not a Mongoose reference. Policy and site contact have **no** user foreign key.

**What this diagram is not:** a fourth frontend, a Redis cache, Cloudinary, or a SQL join engine. Those are not in this project.

---

### 5.2 Relationship tree (actual refs)

Checked against `backend/models/`. There are **two** real Mongoose `ref`s. Everything else is a logical match or a runtime merge.

![Part 5.2 — actual database relationships](./fyp-diagrams/09-relationship-tree.png)

<details>
<summary>Text tree (for viva notes)</summary>

```
User  (users)
├── owns → ProviderProfile          required ObjectId owner, ref: 'User'
├── may appear on → CallEvent       optional ObjectId caller, ref: 'User' (null = guest)
└── matched to → EmailOtp           NOT a ref: email + role, or payload.userId string

ProviderProfile  (providerprofiles)
├── owner → User                    only Mongoose ref on this model
├── imageData → Binary in same doc  not a GridFS collection
└── shown beside CriticalContact    merge in directoryController, no FK

CallEvent  (callevents)
├── caller → User or null
└── contactId → String snapshot     listing _id or critical slug; not a ref

CriticalContact  (criticalcontacts)   no owner; admin CMS + boot seed 119/102
Policy           (policies)           keyed documents, no user ref
SiteContact      (sitecontacts)       one HQ contact doc, no user ref
```

</details>

| From | To | In the schema? | Cardinality in practice |
| --- | --- | --- | --- |
| User | ProviderProfile | `owner` ObjectId `ref: 'User'` required | One user → many listings (owner is a provider, or an admin who created the row) |
| User | CallEvent | `caller` ObjectId `ref: 'User'` optional | One user → many call rows; guests have `null` |
| User | EmailOtp | **No `ref`** | Matched by `email` + `role`, or `payload.userId` string |
| ProviderProfile | CriticalContact | **None** | `listDirectoryContacts` concatenates both arrays in memory |
| CallEvent | listing / hotline | **None** | `contactId` is a **String** (listing `_id` or critical slug), not an ObjectId ref |
| Policy / SiteContact | anything | **None** | Singleton-style docs by unique `key` |

Controllers **never** call `.populate()`. Call rows copy `callerName` / `callerEmail` / `callerPhone` at insert time so the admin call log does not need a join.

---

### 5.10 MongoDB concepts in *this* project

#### Document

A document is one JSON-like record in a collection. Example: one citizen account is one document in `users` with `role: 'beneficiary'`. One hospital listing is one document in `providerprofiles`, including the photo Buffer `imageData` **inside the same document** (not a second collection).

#### Collection

A collection is a named group of documents. This API uses seven: `users`, `providerprofiles`, `callevents`, `emailotps`, `criticalcontacts`, `policies`, `sitecontacts`. Names come from Mongoose’s default pluralization of the model name (`User` → `users`, `Policy` → `policies`).

#### ObjectId

Mongo’s 12-byte primary key. Every model has `_id`. JWT payload `id` is that `_id` as a string. `ProviderProfile.owner` and `CallEvent.caller` store ObjectIds. `EmailOtp.payload.userId` is a **string** copy, not an ObjectId field. `CallEvent.contactId` is also a string.

#### Schema

The schema is the TypeScript-like shape Mongoose enforces in Node (`userSchema`, `providerSchema`, …). It is **not** stored as a SQL CREATE TABLE. Mongo still accepts extra fields if you insert outside Mongoose; this app always writes through these schemas.

#### Model

`const User = mongoose.model('User', userSchema)` is the class used in controllers: `User.findById`, `ProviderProfile.create`. The model name `'User'` is also what `ref: 'User'` points at.

#### Query

A query is a `find` / `findOne` / `update` filter. Concrete examples:

- Directory: `ProviderProfile.find({ status: 'approved', serviceType: 'hospital' }).sort({ updatedAt: -1 }).limit(100).lean()`
- Login: `User.findOne({ email, role })`
- OTP: `EmailOtp.findOne({ email, purpose, role }).sort({ createdAt: -1 })`
- `.lean()` returns plain objects (used on directory reads). `.select('-password')` and `.select('+imageData')` control which fields come back.

#### Population

`.populate('owner')` would replace an ObjectId with the User document. **This codebase never calls populate.** Ownership checks use `provider.owner.toString() === req.user.id`. The call log uses denormalized name/email/phone fields.

#### Aggregation

Used **only** in `getAboutOverview` (`directoryController.js`) for GET `/api/directory/about`:

1. `$group` listings by `status` (approved/pending/rejected counts).
2. `$match` approved then `$group` by `serviceType`.
3. `$match` approved with a non-empty `district`, `$group` by district, `$sort` by count.

The same handler also uses a normal `find` for six recent approved listings — that part is not aggregation.

#### Indexes (what they do here)

| Index | Collection | Why it exists |
| --- | --- | --- |
| `{ email, role }` unique | users | one email per **role**, not globally unique |
| `{ googleId, role }` unique sparse | users | same Google account, different apps |
| `{ status, serviceType }` | providerprofiles | directory category filter |
| `{ district, status }` | providerprofiles | district filter |
| `{ imageUrl }` | providerprofiles | `serveProviderImage` lookup |
| TTL on `expiresAt` | emailotps | auto-delete expired codes |
| `{ email, purpose, role }` | emailotps | find the current code |
| `{ calledAt: -1, serviceType }` | callevents | admin call log |
| unique `slug` | criticalcontacts | stable public ids (`critical-police-119`) |
| unique `key` | policies, sitecontacts | one privacy doc, one terms doc, one HQ contact |

`autoIndex: true` means Mongoose creates these indexes on connect (fine for this FYP; noted so you can say it if asked).

---

### 5.11 What is *not* in MongoDB

| Data | Where it actually lives |
| --- | --- |
| Favorites | Mobile AsyncStorage |
| Session JWT | Client storage + HMAC on the token; **not** a sessions collection |
| Google PKCE tickets | In-memory `Map` in `googleOAuth.js` (lost on restart) |
| CSRF secret | HMAC with `CSRF_SECRET` / `JWT_SECRET`; not stored per user |
| Category cards (icons/colors) | `backend/data/categories.js` |
| District list | `backend/data/serviceTypes.js` |
| Bundled 119/102 offline copy | Also shipped with the mobile app cache |

---

### 5.12 Viva: one listing’s life in Mongo

1. Provider POST `/api/providers` → **insert** `providerprofiles` with `owner: <user ObjectId>`, `status: 'pending'`, optional `imageData`.
2. Admin PATCH status `approved` → **update** that document; set `lastVerifiedAt`.
3. Citizen GET `/api/directory/contacts?category=hospital` → **query** `{ status: 'approved', serviceType: 'hospital' }` plus a **separate** `criticalcontacts` find, merged in Node.
4. Citizen dials → **insert** `callevents` with `caller` ObjectId or `null`, `phoneNumber`, `contactId` string.
5. Provider deletes the listing → **deleteOne** that profile (call history rows stay).

Part 5 is the database. Later parts can walk a frontend without repeating these field lists.

---

---

<a id="sec-10"></a>
## 10. Mongoose Schemas

> Field-level tables for the seven models. Controllers never call `.populate()`.

### 5.3 Model: `User`

| | |
| --- | --- |
| **Model name** | `User` (`mongoose.model('User', userSchema)`) |
| **File** | `backend/models/User.js` |
| **Collection** | `users` |
| **Timestamps** | `createdAt`, `updatedAt` (`timestamps: true`) |
| **Virtuals** | none |
| **References** | none (this is the parent) |

| Field | Type | Required | Default | Validation / notes |
| --- | --- | --- | --- | --- |
| `_id` | ObjectId | auto | Mongo generates | Primary key |
| `fullName` | String | required | — | — |
| `organization` | String | optional | — | Used on provider signup |
| `email` | String | required | — | `lowercase: true` |
| `phoneNumber` | String | optional | `''` | Afghan format is checked on **routes**, not here |
| `password` | String | required **unless** `googleId` is set | — | `minlength: 8`; stored as bcrypt hash |
| `googleId` | String | optional | — | `sparse: true` on the field |
| `role` | String | optional | `'beneficiary'` | enum `admin` \| `provider` \| `beneficiary` |
| `status` | String | optional | `'pending'` | enum `pending` \| `active` \| `suspended` |
| `emailVerified` | Boolean | optional | `false` | Set true after OTP or Google |
| `lastLoginAt` | Date | optional | — | Set on OTP verify / Google upsert |
| `createdAt` / `updatedAt` | Date | auto | — | timestamps |
| `__v` | Number | auto | 0 | Mongoose version key (not disabled) |

**Unique:** compound `{ email: 1, role: 1 }` unique — **same email can be a mobile user and a provider**. Compound `{ googleId: 1, role: 1 }` unique **sparse**.

**Indexes:** those two compounds. Boot also drops leftover unique `email_1` and `googleId_1` via `User.ensureEmailRoleIndex()`.

**Hooks / methods / statics:**

- `pre('save')` `hashPassword` — if password present and modified, `bcryptjs` salt **8**, then hash.
- `methods.comparePassword(candidate)` — `bcrypt.compare`; false if no password (Google-only).
- `statics.ensureEmailRoleIndex` — drop old single-field unique indexes, `syncIndexes()`.
- `User.ROLES` — `['admin','provider','beneficiary']` attached on the model, not a schema path.

**Relationships:** one user owns many `ProviderProfile` docs; may have many `CallEvent` docs; OTP rows match by email/role/`payload.userId`.

---

### 5.4 Model: `ProviderProfile`

| | |
| --- | --- |
| **Model name** | `ProviderProfile` |
| **File** | `backend/models/ProviderProfile.js` |
| **Collection** | `providerprofiles` |
| **Timestamps** | yes |
| **Virtuals** | none |
| **References** | `owner` → `User` |

| Field | Type | Required | Default | Validation / notes |
| --- | --- | --- | --- | --- |
| `_id` | ObjectId | auto | — | Citizen `id` in directory DTO |
| `owner` | ObjectId | **required** | — | `ref: 'User'` |
| `organizationName` | String | required | — | `trim` |
| `organizationNameLocal` | String | optional | `''` | `trim` |
| `serviceType` | String | required | — | enum from `SERVICE_TYPES`: police, ambulance, firefighters, hospital, pharmacy, clinic, ngo, rescue |
| `phoneNumber` | String | required | — | `trim`; format on routes |
| `altPhoneNumber` | String | optional | — | `trim` |
| `email` | String | optional | — | `trim`, `lowercase` |
| `location` | String | required | — | `trim` |
| `district` | String | optional | `''` | **not** an enum in the schema; route `isIn(KANDAHAR_DISTRICTS)` |
| `imageUrl` | String | optional | `''` | path like `/uploads/<file>` |
| `imageMimeType` | String | optional | `''` | e.g. `image/jpeg` |
| `imageData` | Buffer | optional | — | `select: false`; Binary in Mongo; stripped in `toJSON`/`toObject` |
| `availability` | String | optional | — | `trim` |
| `description` | String | optional | — | `trim` |
| `status` | String | optional | `'pending'` | enum `pending` \| `approved` \| `rejected` |
| `tags` | [String] | optional | `[]` | Mongoose array default empty |
| `capabilities` | [String] | optional | `[]` | directory maps `includes('sms')` |
| `lastVerifiedAt` | Date | optional | — | set when admin approves |
| `createdAt` / `updatedAt` | Date | auto | — | directory sorts by `updatedAt` |
| `__v` | Number | auto | 0 | — |

**Unique:** none on phone or name (duplicates are allowed).

**Indexes:** `{ status: 1, serviceType: 1 }`, `{ district: 1, status: 1 }`, `{ imageUrl: 1 }`.

**Hooks:** none. Transforms delete `imageData` on JSON/object.

**Relationships:** many listings → one `User` (`owner`). Directory only returns `status: 'approved'`.

---

### 5.5 Model: `CallEvent`

| | |
| --- | --- |
| **Model name** | `CallEvent` |
| **File** | `backend/models/CallEvent.js` |
| **Collection** | `callevents` |
| **Timestamps** | yes (`createdAt` plus `calledAt`) |
| **Virtuals** | none |
| **References** | `caller` → `User` (optional) |

| Field | Type | Required | Default | Validation / notes |
| --- | --- | --- | --- | --- |
| `_id` | ObjectId | auto | — | — |
| `caller` | ObjectId | optional | `null` | `ref: 'User'`, indexed; guest = `null` |
| `callerName` | String | optional | `''` | copied at write; guest uses `'Guest'` |
| `callerEmail` | String | optional | `''` | `lowercase` |
| `callerPhone` | String | optional | `''` | — |
| `phoneNumber` | String | **required** | — | number that was dialed |
| `serviceType` | String | optional | `'unknown'` | enum `SERVICE_TYPES` **plus** `'unknown'`; indexed |
| `serviceName` | String | optional | `''` | — |
| `organization` | String | optional | `''` | — |
| `contactId` | String | optional | `''` | **not** ObjectId ref; listing id or critical slug |
| `source` | String | optional | `'unknown'` | enum `directory` \| `critical` \| `unknown` |
| `district` | String | optional | `''` | — |
| `calledAt` | Date | optional | `Date.now` | indexed; admin list sorts this desc |
| `createdAt` / `updatedAt` | Date | auto | — | — |
| `__v` | Number | auto | 0 | — |

**Unique:** none.

**Indexes:** `caller`; `serviceType`; `calledAt`; compound `{ calledAt: -1, serviceType: 1 }`.

**Hooks / methods:** none.

**Relationships:** optional many-to-one to `User`. Deleting a user **does not** delete call rows (`deleteAccount` / `deleteMobileUser` leave this collection).

---

### 5.6 Model: `EmailOtp`

| | |
| --- | --- |
| **Model name** | `EmailOtp` |
| **File** | `backend/models/EmailOtp.js` |
| **Collection** | `emailotps` |
| **Timestamps** | yes |
| **Virtuals** | none |
| **References** | **none** |

| Field | Type | Required | Default | Validation / notes |
| --- | --- | --- | --- | --- |
| `_id` | ObjectId | auto | — | — |
| `email` | String | required | — | `lowercase`; field index |
| `codeHash` | String | required | — | SHA-256 hex of the 6-digit code; raw code is **not** stored |
| `purpose` | String | required | — | enum `login` \| `register` \| `reset` |
| `payload` | Mixed | optional | — | typically `{ userId: string, role }` |
| `role` | String | optional | `undefined` | enum admin/provider/beneficiary |
| `attempts` | Number | optional | `0` | controller rejects at ≥ 5 |
| `expiresAt` | Date | required | — | created as now + 10 minutes |
| `createdAt` / `updatedAt` | Date | auto | — | — |
| `__v` | Number | auto | 0 | — |

**Unique:** none (old rows deleted before insert in `issueOtp`).

**Indexes:** `{ email: 1 }`; `{ email: 1, purpose: 1, role: 1 }`; **TTL** `{ expiresAt: 1 }` with `expireAfterSeconds: 0` (Mongo removes the document after `expiresAt`).

**Hooks / methods:** none. Hashing is in `authController.hashOtp`, not a schema hook.

**Relationships:** logical to `User` only.

---

### 5.7 Model: `CriticalContact`

| | |
| --- | --- |
| **Model name** | `CriticalContact` |
| **File** | `backend/models/CriticalContact.js` |
| **Collection** | `criticalcontacts` |
| **Timestamps** | yes |
| **Virtuals** | none |
| **References** | none |

| Field | Type | Required | Default | Validation / notes |
| --- | --- | --- | --- | --- |
| `_id` | ObjectId | auto | — | public DTO also exposes `id` = slug when present |
| `slug` | String | optional | — | `unique`, `sparse`, `trim`; e.g. `critical-police-119` |
| `name` | String | required | — | `trim` |
| `organization` | String | optional | `''` | `trim` |
| `phoneNumber` | String | required | — | `trim`; seed values `119`, `102` |
| `altPhoneNumber` | String | optional | `''` | — |
| `category` | String | required | — | enum `SERVICE_TYPES` |
| `location` | String | optional | `'Kandahar Province'` | — |
| `district` | String | optional | `'Kandahar City'` | — |
| `description` | String | optional | `''` | — |
| `availability` | String | optional | `'24/7'` | — |
| `supportSms` | Boolean | optional | `false` | — |
| `sortOrder` | Number | optional | `0` | list sort |
| `createdAt` / `updatedAt` | Date | auto | — | — |
| `__v` | Number | auto | 0 | — |

**Indexes:** unique sparse `slug`; `{ category: 1, sortOrder: 1 }`.

**Hooks / methods:** none. Mapping/hiding fire-as-102 lives in `utils/criticalContactsStore.js`.

**Relationships:** none. Seeded from `data/criticalContacts.js` (119 police, 102 ambulance). Independent of `ProviderProfile` so they stay public even if every listing is pending.

---

### 5.8 Model: `Policy`

| | |
| --- | --- |
| **Model name** | `Policy` |
| **File** | `backend/models/Policy.js` |
| **Collection** | `policies` (Mongoose pluralizes `Policy`) |
| **Timestamps** | yes |
| **Virtuals** | none |
| **References** | none |

| Field | Type | Required | Default | Validation / notes |
| --- | --- | --- | --- | --- |
| `_id` | ObjectId | auto | — | — |
| `key` | String | optional | `'privacy-policy'` | **unique**; live keys: `privacy-policy`, `terms-of-use`, `benawa-university` |
| `title` | `{ en, ps, dr }` | optional | `''` each | nested String subdocument |
| `subtitle` | `{ en, ps, dr }` | optional | `''` each | same |
| `sections` | array of `{ heading, body }` | optional | `[]` | each heading/body is `{ en, ps, dr }`; **no `_id`** on sections (`_id: false`) |
| `createdAt` / `updatedAt` | Date | auto | — | — |
| `__v` | Number | auto | 0 | — |

**Unique:** `key`.

**Indexes:** unique `key` only.

**Hooks:** none on the schema. Length limits (max 20 sections, 8000 chars) are in `policyController.js`, not Mongoose.

**Relationships:** none. Three documents, not a user-owned collection.

---

### 5.9 Model: `SiteContact`

| | |
| --- | --- |
| **Model name** | `SiteContact` |
| **File** | `backend/models/SiteContact.js` |
| **Collection** | `sitecontacts` |
| **Timestamps** | yes |
| **Virtuals** | none |
| **References** | none |

| Field | Type | Required | Default | Validation / notes |
| --- | --- | --- | --- | --- |
| `_id` | ObjectId | auto | — | — |
| `key` | String | optional | `'provider-contact'` | **unique**; app uses this one key |
| `title`, `subtitle` | `{ en, ps, dr }` | optional | `''` | — |
| `emergencyLabel` | `{ en, ps, dr }` | optional | `''` | — |
| `emergencyPhone` | String | optional | `''` | required by **controller** on PUT |
| `technicalLabel` | `{ en, ps, dr }` | optional | `''` | — |
| `technicalPhone` | String | optional | `''` | required on PUT |
| `emailLabel` | `{ en, ps, dr }` | optional | `''` | — |
| `email` | String | optional | `''` | PUT requires `@` |
| `addressLabel` | `{ en, ps, dr }` | optional | `''` | — |
| `address` | `{ en, ps, dr }` | optional | `''` | — |
| `responseNote` | `{ en, ps, dr }` | optional | `''` | — |
| `officeHours` | `{ en, ps, dr }` | optional | `''` | — |
| `createdAt` / `updatedAt` | Date | auto | — | — |
| `__v` | Number | auto | 0 | — |

**Indexes:** unique `key`.

**Hooks / methods:** none.

**Relationships:** none. Provider Contact page and admin Site Contact editor read this one document.

---

---

<a id="sec-11"></a>
## 11. API Documentation

> Every mounted route, middleware chain, and controller name as in the routers.

Every HTTP path is registered in `backend/index.js` or one of the eight routers it mounts. Clients call them with **`fetch`** through:

- Admin: `admin/src/api/http.js` → `apiRequest`
- Provider: `provider/src/api/http.js` → `apiRequest`
- Mobile: `mobileProject/src/services/api.ts` → `apiRequest`

There is **no Axios**. Writes first call `GET /api/csrf-token` unless the path is already that token or `/health`.

**47 endpoints** are listed below (PATCH and PUT `/api/auth/me` are two methods, one controller).

Defense sentence: “All three apps hit the same Express API. A write goes CSRF → route → JWT if required → named controller → Mongoose → JSON.”

---

### 6.1 Shared pipeline (every request)

```
Client (screen / page)
↓
apiRequest  (http.js or api.ts)
↓  if POST/PUT/PATCH/DELETE: GET /api/csrf-token → getCsrfToken
↓
fetch  (Authorization: Bearer when logged in; X-CSRF-Token on writes)
↓
backend/index.js
  Cache-Control no-store (except /uploads)
  helmet
  cors
  express.json / urlencoded
  apiLimiter          (400 / 15 min; skips OPTIONS and /health)
  csrfProtection      (skips GET/HEAD/OPTIONS, /health, /api/csrf-token)
  writeLimiter        (80 / 15 min; skips GET/HEAD/OPTIONS)
  morgan
↓
Matched router  (authRoutes, providerRoutes, …)
↓
Optional authenticate / authorizeRoles / Multer / express-validator
↓
Named controller function
↓
Mongoose model
↓
MongoDB
↓
res.json / res.status
↓
Client stores token, updates UI, or shows error
```

Unmatched paths: `notFound` then `errorHandler` in `middleware/errorMiddleware.js`.

---

### 6.2 Complete API table

Auth column: **Public** = no JWT. **JWT** = `authenticate`. **JWT + role** = `authenticate` + `authorizeRoles`. **Optional JWT** = `optionalAuthenticate`. CSRF still applies to writes.

| Method | Endpoint | Purpose | Authentication | Request body / query | Response | Used by |
| --- | --- | --- | --- | --- | --- | --- |
| GET | `/` | API name and prefix list | Public | none | `{ name, version: '1.1.0', endpoints }` | Browsers / operators. Not used by the three apps. |
| GET | `/health` | Liveness + mail probe | Public | none | `{ status, service, mailConfigured, mailTransport, otpDevMode }` | Render health check; admin `pingHealth` in `Sidebar.jsx` |
| GET | `/api/csrf-token` | Issue HMAC CSRF token | Public | none | `{ csrfToken, expiresIn }` (ms, 2 hours) | All three `apiRequest` helpers before writes |
| GET | `/uploads/:filename` | Serve listing photo | Public | filename | Image bytes | `<img>` / RN `Image` via `resolveImageUrl` / `absoluteImageUrl` |
| POST | `/api/auth/register` | Start signup + OTP | Public | `fullName`, `email`, `phoneNumber`, `password`, optional `organization`, `role` | `{ requiresOtp, purpose:'register', email, message }` | Provider `SignUp.jsx`; mobile `registerRequest` |
| POST | `/api/auth/login` | Password check + OTP | Public | `email`, `password`, optional `role` | `{ requiresOtp, purpose:'login', email, message }` | Admin `AuthContext`; provider Login; mobile `loginRequest` |
| POST | `/api/auth/google` | Google ID token or PKCE code → JWT | Public | `idToken` **or** `code`+`codeVerifier`+`redirectUri`; optional `role`, `allowCreate` | `{ token, user }` | Mobile `googleLoginRequest` (native ID token) |
| POST | `/api/auth/google/start` | Start web Google PKCE | Public | optional `role`, `returnTo`, `allowCreate` | `{ ticketId, authUrl }` | Admin Login; provider `useGoogleLogin.js` |
| GET | `/api/auth/google/callback` | Google redirects here | Public | query `code`, `state`, `error` | HTML page, then redirect to website | Google only (not `apiRequest`) |
| GET | `/api/auth/google/ticket/:ticketId` | Poll web Google result | Public | ticket id | `{ status }` and when ready `{ token, user }` | Admin/provider `getGoogleTicket` |
| POST | `/api/auth/forgot-password` | Send reset OTP | Public | `email`, optional `role` | `{ requiresOtp, purpose:'reset', email, message }` | Admin/provider/mobile ForgotPassword |
| POST | `/api/auth/reset-password` | Set new password | Public | `email`, `resetToken`, `password` | `{ message }` (no JWT) | Same ForgotPassword flows after OTP |
| POST | `/api/auth/verify-otp` | Confirm OTP → JWT or reset token | Public | `email`, `code`, `purpose`, optional `role` | `{ token, user }` or `{ resetAllowed, resetToken, email }` | All three OTP screens |
| POST | `/api/auth/resend-otp` | New code for existing OTP | Public | `email`, `purpose`, optional `role` | `{ requiresOtp, purpose, email, message }` | OTP “resend” |
| GET | `/api/auth/me` | Current user | JWT | none | `toUserResponse` | Provider Profile; mobile `hydrate` |
| PATCH | `/api/auth/me` | Update name/phone | JWT | `fullName`, `phoneNumber` | updated user | Mobile `updateProfileRequest` |
| PUT | `/api/auth/me` | Same as PATCH | JWT | same | same | **No client currently sends PUT** (route exists) |
| DELETE | `/api/auth/delete` | Delete own account | JWT | none | `{ message }` | Provider Profile; mobile `deleteAccountRequest` |
| GET | `/api/providers` | List all listings | JWT **admin** | query `serviceType`, `status`, `search` | array of listings | Admin Overview + Providers (`fetchProviders`) |
| GET | `/api/providers/mine` | List own listings | JWT **provider** or admin | same query; admin may pass `ownerId` | array | Provider Home (`fetchMyProviders`) |
| GET | `/api/providers/:id` | One listing | JWT **provider** or admin | id | one listing | Provider View/Edit (`getProviderById`) |
| POST | `/api/providers` | Create listing (pending unless admin) | JWT **provider** or admin | FormData: org, type, phones, location, optional `image` | 201 listing | Provider AddContact |
| PUT | `/api/providers/:id` | Update listing | JWT owner or admin | FormData; optional `removeImage=true` | listing | Provider EditContact |
| DELETE | `/api/providers/:id` | Delete listing | JWT owner or admin | none | `{ message: 'Provider deleted' }` | Provider Home; admin Providers |
| PATCH | `/api/providers/:id/status` | Approve / reject / pending | JWT **admin** | `{ status }` | listing | Admin Providers (`reviewProviderStatus`) |
| GET | `/api/directory/categories` | Category cards | JWT | none | `CATEGORY_DEFINITIONS` | Mobile `fetchCategories` |
| GET | `/api/directory/districts` | Kandahar district names | JWT | none | string array | Wrapper `fetchDistricts` exists; **no screen calls it** |
| GET | `/api/directory/critical` | Public 119/102 | Public | none | critical contact array | Mobile `fetchCriticalContacts` |
| GET | `/api/directory/about` | Coverage stats | Public | none | `{ generatedAt, coverage, totals, byServiceType, recentApproved }` | Provider About; mobile AboutScreen |
| GET | `/api/directory/contacts` | Approved directory + critical merge | JWT | query `category`, `district`, `search`/`q`, `limit` | emergency-contact array | Mobile `fetchContactsByCategory`, `searchContactsRemote` |
| GET | `/api/directory/contacts/:id` | One approved or critical | JWT | id or slug | one contact | Mobile `fetchContactById` |
| POST | `/api/calls` | Log a dial (no audio) | Optional JWT | `phoneNumber` required; optional type, names, `source`, `district`, `contactId` | 201 call DTO | Mobile `reportCallEvent` |
| GET | `/api/calls` | Admin call log | JWT **admin** | query `serviceType`, `source`, `search`, `limit` | array | Admin Calls (`fetchCallEvents`) |
| GET | `/api/users` | Mobile app users | JWT **admin** | query `status`, `search` | beneficiaries only | Admin Users |
| DELETE | `/api/users/:id` | Delete a beneficiary | JWT **admin** | id | `{ message }` | Admin Users |
| GET | `/api/critical-contacts` | Admin hotline list | JWT **admin** | none | critical docs (ensured) | Admin Overview + CriticalContacts |
| POST | `/api/critical-contacts` | Create hotline | JWT **admin** | name, phone, category, optional district | 201 public DTO | Admin CriticalContacts |
| PUT | `/api/critical-contacts/:id` | Update hotline | JWT **admin** | same body | DTO | Admin CriticalContacts |
| DELETE | `/api/critical-contacts/:id` | Delete hotline | JWT **admin** | none | `{ message }` | Admin CriticalContacts |
| GET | `/api/policy` | Privacy policy | Public | none | `{ id, title, subtitle, sections, updatedAt }` | Admin Policy; provider Privacy; mobile PrivacyScreen |
| PUT | `/api/policy` | Save privacy | JWT **admin** | `title`, `subtitle`, `sections` (en/ps/dr) | public policy | Admin Policy |
| GET | `/api/policy/terms` | Terms of use | Public | none | same shape | Admin Terms; provider Terms; mobile PrivacyScreen `kind=terms` |
| PUT | `/api/policy/terms` | Save terms | JWT **admin** | same | public policy | Admin Terms |
| GET | `/api/policy/benawa` | Benawa about text | Public | none | same shape | Admin Benawa; provider About; mobile AboutScreen |
| PUT | `/api/policy/benawa` | Save Benawa text | JWT **admin** | same | public policy | Admin Benawa |
| GET | `/api/site/contact` | HQ phones / email | Public | none | SiteContact document | Provider Footer + Contact; admin SiteContact |
| PUT | `/api/site/contact` | Save HQ contact | JWT **admin** | phones, email, localized labels | document | Admin SiteContact |

Wrappers that exist but **no page imports them:** admin `createProviderProfile` / `updateProviderProfile` / `getProviderById`; provider `fetchProviders` and `reviewProviderStatus` (those admin routes would 403 for a provider anyway). Mobile `startGoogleLoginRequest` / `pollGoogleTicket` are unused; Android uses `POST /api/auth/google`.

---

### 6.3 Execution flows (actual names)

Below, “global middleware” means the `index.js` stack in 6.1. File paths are under `backend/` unless a client file is named.

#### GET `/`

```
Browser or curl
↓
index.js inline handler
↓
JSON { name: 'Bashper Khidmatuna API', version: '1.1.0', endpoints }
```

No Mongo. No JWT.

#### GET `/health`

```
Render or admin Sidebar.jsx → pingHealth
↓
admin/src/api/health.js → apiRequest('/health')
↓
index.js: getMailTransport(), isOtpDevMode()
↓
JSON { status:'ok', service:'emergency-contacts', mailConfigured, mailTransport, otpDevMode }
```

No Mongo. CSRF skipped (GET). Rate limiter skipped.

#### GET `/api/csrf-token`

```
apiRequest (any write) → fetchCsrfToken / ensureCsrf
↓
index.js: csrfTokenLimiter then getCsrfToken  (middleware/csrf.js)
↓
issueCsrfToken  HMAC-SHA256
↓
{ csrfToken, expiresIn: 7200000 }
```

No Mongo.

#### GET `/uploads/:filename`

```
<img src> or Image  (listing.imageUrl)
↓
index.js → serveProviderImage  (controllers/mediaController.js)
↓
ProviderProfile.findOne({ imageUrl }) .select('+imageData')
↓
Mongo Buffer  or  disk backend/uploads/
↓
image bytes + Cache-Control public
```

---

#### POST `/api/auth/register`

```
provider/src/pages/SignUp.jsx  registerUser
  or mobile register() → registerRequest
↓
POST /api/auth/register
↓
authRoutes.js: authLimiter + body() validators → registerUser
↓
authController.registerUser
↓
User.findOne({ email, role })
↓
User.create  (status pending)   model User.js  (pre-save hashPassword bcryptjs)
↓
issueOtp → EmailOtp.create  (SHA-256 codeHash)
↓
sendOtpEmail / sendOtpEmailBackground  (utils/emailService.js)
↓
{ requiresOtp:true, purpose:'register', email, message }
```

No JWT yet. Admin role is rejected (403).

#### POST `/api/auth/login`

```
admin AuthContext.login / provider Login.jsx / mobile login()
↓
loginUser() in admin or provider api/auth.js  or  loginRequest
↓
authRoutes.js → loginUser
↓
authController.loginUser
↓
findUserForLogin → User.find / findOne
↓
user.comparePassword  (bcryptjs)
↓
issueOtp purpose login → EmailOtp.create + email
↓
{ requiresOtp:true, purpose:'login', email, message }
```

No JWT yet.

#### POST `/api/auth/verify-otp`

```
Otp pages → verifyOtp / verifyOtpRequest
↓
authRoutes.js: otpLimiter → verifyOtp
↓
findOtpDoc → EmailOtp.findOne
↓
hashOtp compare; attempts; expiry
↓
if purpose reset: generateResetToken  (JWT 10m)  → { resetAllowed, resetToken }
↓
else User.save (emailVerified, status active) → generateToken ({ id, role }, no expiresIn)
↓
deleteOtps
↓
{ token, user }
↓
Client persistSession / persistAuthState
```

#### POST `/api/auth/resend-otp`

```
Otp “resend” → resendOtp / resendOtpRequest
↓
resendOtp
↓
findOtpDoc must already exist
↓
issueOtp again
↓
{ requiresOtp:true, ... }
```

#### POST `/api/auth/forgot-password` then reset

```
ForgotPassword pages → forgotPassword / forgotPasswordRequest
↓
forgotPassword → User.findOne → issueOtp purpose reset
↓
verify-otp purpose reset → resetToken
↓
resetPassword / resetPasswordRequest
↓
jwt.verify resetToken
↓
User.findById → user.password = new → save (hashPassword hook)
↓
deleteOtps
↓
{ message }  (still not logged in)
```

#### POST `/api/auth/google`

```
mobile googleNative.signInWithGoogleNative → idToken
↓
AppContext.loginWithGoogle → googleLoginRequest
↓
loginWithGoogle
↓
verifyGoogleIdToken  (google-auth-library)  or exchangeGoogleCode
↓
upsertGoogleUser → User.findOne / save / create
↓
generateToken
↓
{ token, user }
```

#### POST `/api/auth/google/start` → callback → ticket

```
admin Login.jsx / provider useGoogleLogin.js → startGoogleLogin
↓
startGoogleLogin → pkcePair + createTicket  (utils/googleOAuth.js Map)
↓
{ ticketId, authUrl }
↓
Browser opens Google
↓
GET /api/auth/google/callback  googleOAuthCallback
↓
exchangeGoogleCode → upsertGoogleUser → completeTicket
↓
HTML redirect to website?google_ticket=
↓
waitForGoogleTicket → GET /api/auth/google/ticket/:id → getGoogleTicket
↓
{ status:'ready', token, user }
↓
completeGoogleLogin / persistSession
```

#### GET `/api/auth/me`

```
provider Profile.jsx fetchCurrentUser
  or mobile hydrate() fetchCurrentUser
↓
authenticate → User.findById(payload.id)
↓
getCurrentUser → User.findById(req.user.id).select('-password')
↓
toUserResponse
```

#### PATCH `/api/auth/me`

```
mobile updateProfile → updateProfileRequest
↓
authenticate + body validators → updateProfile
↓
User.findById → set fullName, phoneNumber → save
↓
toUserResponse
```

PUT is the same controller; unused by current UIs.

#### DELETE `/api/auth/delete`

```
provider Profile handleDelete / mobile deleteAccount
↓
authenticate → deleteAccount
↓
ProviderProfile.find({ owner }) → deleteUploadedFile
↓
ProviderProfile.deleteMany → deleteOtpsForUser → user.deleteOne
↓
{ message: 'Account and all related contacts deleted' }
```

CallEvent rows stay.

---

#### GET `/api/providers` (admin)

```
admin Overview.jsx / Providers.jsx → fetchProviders
↓
authenticate + authorizeRoles('admin') → getProviders
↓
buildFilters(query) → ProviderProfile.find.sort({ updatedAt:-1 })
↓
serializeProvider (absoluteImageUrl, no imageData)
```

#### GET `/api/providers/mine`

```
provider Home.jsx → fetchMyProviders
↓
authorizeRoles('provider','admin') → getMyProviders
↓
filters.owner = req.user.id
↓
ProviderProfile.find
```

#### GET `/api/providers/:id`

```
provider ViewContact.jsx / EditContact.jsx → getProviderById
↓
getProviderById → ProviderProfile.findById
↓
if provider and owner mismatch → 403
↓
serializeProvider
```

#### POST `/api/providers`

```
provider AddContact.jsx → createProviderProfile (FormData)
↓
authenticate + authorizeRoles('provider','admin')
↓
handleUpload → multer.memoryStorage  (uploadMiddleware.js)
↓
providerValidation
↓
createProviderProfile
↓
status forced pending unless admin
↓
applyUploadedImage → ProviderProfile.create
↓
201 serializeProvider
```

#### PUT `/api/providers/:id`

```
provider EditContact.jsx → updateProviderProfile
↓
same auth + Multer + validators → updateProvider
↓
owner or admin
↓
findByIdAndUpdate $set / $unset imageData
↓
serializeProvider
```

#### DELETE `/api/providers/:id`

```
provider Home / admin Providers → deleteProviderProfile
↓
deleteProvider → owner or admin → deleteUploadedFile → deleteOne
```

#### PATCH `/api/providers/:id/status`

```
admin Providers.jsx → reviewProviderStatus
↓
authorizeRoles('admin') → reviewProviderStatus
↓
ProviderProfile.findByIdAndUpdate { status, lastVerifiedAt if approved }
```

This is the gate that makes a row appear in the citizen directory.

---

#### GET `/api/directory/categories`

```
mobile refreshCategories → fetchCategories
↓
authenticate → listDirectoryCategories
↓
JSON CATEGORY_DEFINITIONS  (data/categories.js, no Mongo)
```

#### GET `/api/directory/districts`

```
listDistricts → JSON KANDAHAR_DISTRICTS  (data/serviceTypes.js)
```

JWT required. No live screen calls `fetchDistricts`.

#### GET `/api/directory/critical`

```
mobile refreshCritical / boot → fetchCriticalContacts
↓
listCriticalContacts → listCriticalContactsFromDb
↓
CriticalContact.find  (hide firefighter / rewrite 112→102)
```

Public. No JWT.

#### GET `/api/directory/about`

```
provider About.jsx fetchAboutOverview
  mobile AboutScreen.tsx fetchAboutOverview
↓
getAboutOverview
↓
ProviderProfile.aggregate (status, serviceType, district)
↓
ProviderProfile.find recent 6 approved
↓
listCriticalContactsFromDb
↓
JSON totals + coverage
```

Public.

#### GET `/api/directory/contacts`

```
mobile loadContacts / performSearch
↓
fetchContactsByCategory or searchContactsRemote
↓
authenticate → listDirectoryContacts
↓
buildDirectoryFilters  always status approved
↓
ProviderProfile.find.limit(≤200).lean
↓
mergeCriticalContacts
↓
EmergencyContact[]
```

#### GET `/api/directory/contacts/:id`

```
mobile getContact → fetchContactById
↓
getDirectoryContact
↓
critical list by id/slug  or  ProviderProfile.findOne({ _id, status:'approved' })
```

---

#### POST `/api/calls`

```
mobile callContact → reportCallEvent
↓
optionalAuthenticate
↓
createCallEvent → CallEvent.create
  caller: req.user._id or null
↓
201 toCallResponse
```

#### GET `/api/calls`

```
admin Calls.jsx → fetchCallEvents
↓
authenticate + authorizeRoles('admin') → listCallEvents
↓
CallEvent.find.sort({ calledAt:-1 }).limit(≤500)
```

---

#### GET `/api/users` and DELETE `/api/users/:id`

```
admin Users.jsx → fetchAppUsers / deleteAppUser
↓
router.use(authenticate, authorizeRoles('admin'))
↓
listMobileUsers → User.find({ role:'beneficiary' })
↓
deleteMobileUser → purgeUserRecords (listings + OTPs + user)
```

Cannot delete self; only `beneficiary`.

---

#### `/api/critical-contacts` CRUD

```
admin CriticalContacts.jsx
↓
router.use(authenticate, authorizeRoles('admin'))
↓
GET  listAdminCriticalContacts → ensureCriticalContacts
POST createCriticalContact → CriticalContact.create
PUT  updateCriticalContact → findById + save
DELETE deleteCriticalContact → deleteOne
```

---

#### Policy GET/PUT

```
GET  public getPolicy / getTerms / getBenawa
     ensureDocument → Policy.findOne({ key }) or create defaults
     toPublicPolicy
PUT  JWT admin updatePolicy / updateTerms / updateBenawa
     normalizeLocalized en/ps/dr → save
```

Keys: `privacy-policy`, `terms-of-use`, `benawa-university`.

Clients: admin Policy/Terms/Benawa pages; provider Privacy/Terms/About; mobile PrivacyScreen + AboutScreen.

#### Site contact

```
GET /api/site/contact  getSiteContact → ensureSiteContact → SiteContact.findOne({ key:'provider-contact' })
PUT                    updateSiteContact  (admin) → save phones/email/labels
```

Provider Footer.jsx and Contact.jsx read GET. Admin SiteContact.jsx writes PUT.

---

### 6.4 Viva: one write vs one read

**Write (provider adds a hospital):**

AddContact.jsx → `createProviderProfile` → `apiRequest` GET csrf → POST `/api/providers` FormData + Bearer + `X-CSRF-Token` → `authenticate` → `authorizeRoles('provider','admin')` → `handleUpload` → `createProviderProfile` → `ProviderProfile.create` status **pending** → 201.

**Read (citizen opens Hospitals):**

`loadContacts('hospital')` → GET `/api/directory/contacts?category=hospital` + Bearer (CSRF skipped) → `authenticate` → `listDirectoryContacts` → `buildDirectoryFilters` `{ status:'approved', serviceType:'hospital' }` → Mongo find + critical merge → JSON → mobile cache.

Part 6 is the API map. Later parts can walk a single frontend screen without repeating this table.

---

---

<a id="sec-12"></a>
## 12. Authentication

> `loginUser` never returns a JWT. `verifyOtp` / `upsertGoogleUser` create the session. No `/logout`.

This is **how this repo actually signs people in**. It is not a generic JWT lecture.

Three roles exist on `User.role`: `beneficiary` (mobile), `provider` (provider website), `admin` (admin website). The same email can exist twice (compound unique `{ email, role }`). Admin **cannot** self-register.

Password login **never** returns a JWT from `loginUser`. The JWT is created in `verifyOtp` (email/password) or `upsertGoogleUser` (Google). Session JWT has **no `expiresIn`**. Logout is **client-side only** (delete the stored token). The API has no `/logout` and no token blacklist.

The picture below is the three real sign-in paths (already generated for Part 1):

![Authentication flow](./fyp-diagrams/05-authentication.png)

---

### 7.1 Files that implement auth

| Layer | File | What it does |
| --- | --- | --- |
| Routes | `backend/routes/authRoutes.js` | Wires login/register/OTP/Google/`/me` |
| Controller | `backend/controllers/authController.js` | `registerUser`, `loginUser`, `verifyOtp`, `generateToken`, `upsertGoogleUser`, … |
| Password | `backend/models/User.js` | `pre('save') hashPassword`, `comparePassword` |
| OTP docs | `backend/models/EmailOtp.js` | SHA-256 `codeHash`, 10 min TTL |
| JWT gate | `backend/middleware/authMiddleware.js` | `authenticate`, `authorizeRoles`, `optionalAuthenticate` |
| Role on routes | `providerRoutes.js`, `usersRoutes.js`, `callRoutes.js`, … | `authorizeRoles('admin')` etc. |
| Ownership | `backend/controllers/providerController.js` | `owner.toString() === req.user.id` |
| Admin seed | `backend/utils/ensureAdminUser.js` | First admin from `ADMIN_EMAIL` / `ADMIN_PASSWORD` |
| Admin session | `admin/src/utils/session.js` + `AuthContext.jsx` | `bk_admin_token` / `bk_admin_user` |
| Provider session | `provider/src/utils/authStorage.js` + `AuthContext.jsx` | `ec_auth_token` / `ec_auth_user` |
| Mobile session | `AppContext.tsx` + `STORAGE_KEYS` | `bashper.token` / `bashper.user` |
| Send token | `admin/.../http.js`, `provider/.../http.js`, `mobile.../api.ts` | `Authorization: Bearer …` |
| Admin UI gate | `admin/src/components/auth/ProtectedRoute.jsx` | Must have token **and** `role === 'admin'` |
| CSRF | `backend/middleware/csrf.js` | Not login; extra check on writes |

---

### 7.2 Registration (exactly)

**Who can register:** `provider` or `beneficiary` only. `authRoutes.js` validator: `role` optional `isIn(['provider','beneficiary'])`. Default in `registerUser` is `beneficiary`. If body `role === 'admin'` → **403** `Direct admin registration not permitted`.

**Callers:**

- Provider: `SignUp.jsx` → `registerUser` in `provider/src/api/auth.js` → POST `/api/auth/register` with `role: 'provider'`.
- Mobile: `AppContext.register` → `registerRequest` in `auth.ts` with `role: 'beneficiary'`.

**Backend steps** (`registerUser` in `authController.js`):

1. `validationResult` — name, email, Afghan phone regex, password min 8.
2. `User.findOne({ email: normalizedEmail, role })`.
3. If that role already exists and **unverified**, `issueOtp` again (no second user).
4. If verified duplicate → **409**.
5. `User.create({ fullName, organization, email, phoneNumber, password, role, status: 'pending', emailVerified: false })`.
6. Mongoose `pre('save')` **`hashPassword`** hashes the password (section 7.4) **before** insert.
7. `issueOtp({ purpose: 'register', payload: { userId, role } })` → `EmailOtp.create` with SHA-256 hash, 10 minutes.
8. Mail: `sendOtpEmail` (production) or `sendOtpEmailBackground`. If mail throws, **`user.deleteOne()`** so a broken inbox does not leave a stuck pending user.
9. Response **200** `{ requiresOtp: true, purpose: 'register', email, message }` — **no JWT**.

**Finish registration** — POST `/api/auth/verify-otp` with `purpose: 'register'`:

1. `findOtpDoc` → compare `hashOtp(code)` to `codeHash`.
2. `resolveUserFromOtp` → `User.findById(payload.userId)`.
3. Set `emailVerified = true`, `status = 'active'`, `lastLoginAt`.
4. `deleteOtps` then `generateToken(user._id, user.role)`.
5. `{ token, user: toUserResponse(user) }` (password omitted).
6. Client stores token (section 7.7).

Admin accounts are **not** created this way. Boot runs `ensureAdminUser()` from env, or `node backend/scripts/upsertAdmin.js`.

---

### 7.3 Login (exactly)

**Callers send a role on purpose:**

- Admin `AuthContext.login` adds `role: 'admin'`.
- Provider Login adds `role: 'provider'` (and rejects non-provider after OTP).
- Mobile `login()` sends `role: 'beneficiary'`.

**`loginUser` does:**

1. Validate email + password.
2. `findUserForLogin(email, role, password)` — `User.findOne({ email, role })` when role is sent.
3. If no user → **401** `Invalid credentials` (same message if password wrong — no user enumeration by message).
4. If `googleId` and no password → **400** “This account uses Google sign-in.”
5. `user.comparePassword(password)` (section 7.5).
6. If `status === 'suspended'` → **403**.
7. `issueOtp` purpose `'login'` — still **no JWT**.
8. `{ requiresOtp: true, purpose: 'login', email, message }`.

**Then `verifyOtp` purpose `login`:** load user, refuse suspended, set `emailVerified`, pending→active, `lastLoginAt`, `generateToken`, return `{ token, user }`.

**Google (no OTP):**

- Android: `signInWithGoogleNative` → ID token → `googleLoginRequest` → `loginWithGoogle` → `verifyGoogleIdToken` → `upsertGoogleUser` → JWT immediately.
- Websites: `startGoogleLogin` → Google → `googleOAuthCallback` → poll `getGoogleTicket` → JWT. Provider/admin **cannot be created** via Google unless `allowCreate` (provider signup) or an admin User already exists for that email.

---

### 7.4 Password hashing (exactly)

**File:** `backend/models/User.js`  
**Function:** `userSchema.pre('save', async function hashPassword(next)`

- Library: **`bcryptjs`**, not native `bcrypt`.
- Runs only if `this.password` exists **and** `this.isModified('password')`.
- `bcrypt.genSalt(8)` then `bcrypt.hash(this.password, salt)`.
- Cost **8** is in the file comment.

Triggered by:

- `User.create` in `registerUser` (plain password in the create object).
- `user.password = password; await user.save()` in `resetPassword`.
- `User.create` in `ensureAdminUser` / `upsertAdmin.js`.

Google-only users have **no password** (`required()` is false when `googleId` is set).

The OTP is **not** bcrypt. `hashOtp` in `authController.js` is `crypto.createHash('sha256').update(code).digest('hex')`. Raw OTP is never stored.

---

### 7.5 Password verification (exactly)

**File:** `User.js`  
**Function:** `userSchema.methods.comparePassword = function comparePassword(candidate)`

- If no stored password → `Promise.resolve(false)` (Google-only).
- Else `bcrypt.compare(candidate, this.password)`.

**Caller:** `loginUser` after `findUserForLogin`. (`findUserForLogin` also calls `comparePassword` when one email has two roles and the client omitted `role`.)

Wrong password and missing user both return **401** `Invalid credentials`.

---

### 7.6 JWT / token creation (exactly)

**Session token** — `generateToken(userId, role)` in `authController.js`:

```js
jwt.sign({ id: userId, role }, process.env.JWT_SECRET);
```

- Library: `jsonwebtoken`.
- Payload: **only** `{ id, role }`. No email, no expiry option.
- Comment in file: “Session tokens stay valid until the client logs out (no time-based expiry).”
- Created in `verifyOtp` (login/register) and `upsertGoogleUser` (Google).

**Reset token** — `generateResetToken(userId, email)`:

- Payload `{ id, email, purpose: 'reset' }`, **`expiresIn: '10m'`**.
- Used only after OTP purpose `reset`. It is **not** a session. `resetPassword` verifies it with `jwt.verify` then hashes the new password; it does **not** call `generateToken`.

Production boot **exits** if `JWT_SECRET` is missing or still `change-me-in-production` (`index.js`).

---

### 7.7 Token storage (exactly)

| Client | Keys | Where | Write function |
| --- | --- | --- | --- |
| Admin | `bk_admin_token`, `bk_admin_user` | `localStorage` | `persistSession` in `admin/src/utils/session.js` (from `AuthContext` after OTP/Google) |
| Provider | `ec_auth_token`, `ec_auth_user` | `localStorage` | `saveAuthSession` in `authStorage.js` (`AuthContext.persistSession`) |
| Mobile | `bashper.token`, `bashper.user` | AsyncStorage | `persistAuthState` in `AppContext.tsx` |

On mobile boot, `hydrate()` reads those keys then **`fetchCurrentUser(savedToken)`** (GET `/api/auth/me`). **401** → remove token+user. Network error → keep cached user.

There is **no** httpOnly cookie session. CSRF is a separate HMAC header (`X-CSRF-Token`), not the login token.

---

### 7.8 How the token is sent

**Admin** `apiRequest` (`admin/src/api/http.js`):

- `const token = getStoredToken()`
- `config.headers.Authorization = \`Bearer ${token}\``

**Provider** `apiRequest` (`provider/src/api/http.js`):

- `getAuthToken()` → same `Authorization: Bearer` header.

**Mobile** `apiRequest` (`mobileProject/src/services/api.ts`):

- Third argument `token` → `buildHeaders` sets `Authorization: Bearer ${token}` when truthy.
- Directory/auth callers pass `token` from `AppContext` state (which was loaded from AsyncStorage).

Writes also send `X-CSRF-Token`. That is **not** the user identity.

---

### 7.9 Backend verifies the token

**Function:** `authenticate` in `authMiddleware.js`

1. Read `req.headers.authorization`.
2. Must start with `Bearer `; else **401** `{ message: 'Authentication token missing' }`.
3. `jwt.verify(token, process.env.JWT_SECRET)` → payload `{ id, role }`.
4. Bad/malformed token → catch → **401** `{ message: 'Invalid or expired token' }` (the word “expired” is the library message; session JWTs are not given `expiresIn`).
5. `User.findById(payload.id).select('-password')`.
6. No user (deleted account) → **401** `{ message: 'Invalid token subject' }`.
7. `req.user = user` (the **Mongo document**, including current `role` and `status`).
8. `next()`.

**Important:** `authenticate` does **not** re-check `status === 'suspended'`. Suspended is enforced at login/OTP/Google. A token issued before suspend still passes `authenticate` until the client drops it.

`optionalAuthenticate` (POST `/api/calls` only): missing/invalid token → still `next()` as guest; `req.user` unset.

---

### 7.10 User identity is extracted

After `authenticate`, controllers use **`req.user`**, not the JWT payload again.

Examples:

- `getCurrentUser`: `User.findById(req.user.id)`
- `createProviderProfile`: `owner: req.user.id`
- `getMyProviders`: `filters.owner = req.user.id`
- `createCallEvent`: `caller: req.user?._id || null`
- Ownership: `provider.owner.toString() === req.user.id`

`toUserResponse` is what the client stores as `user` (id, role, status, fullName, organization, email, phoneNumber, emailVerified, createdAt). Password is never in it.

The JWT `role` claim is **not** what `authorizeRoles` reads. It reads **`req.user.role` from Mongo** after `findById`. If an admin changed a user’s role in the database, the next request uses the new role even though the old JWT still verifies.

---

### 7.15 Logout (exactly)

**There is no `POST /api/auth/logout`.** The server cannot invalidate a session JWT.

| Client | Function | What it deletes |
| --- | --- | --- |
| Admin | `AuthContext.logout` → `clearSession()` | `bk_admin_token`, `bk_admin_user` |
| Admin (forced) | `apiRequest` on **401** → `broadcastAuthReset` | same keys |
| Provider | `AuthContext.logout` → `clearAuthSession()` | `ec_auth_token`, `ec_auth_user` |
| Mobile | `AppContext.logout` | AsyncStorage `bashper.token`, `bashper.user`, `bashper.contacts-cache`; in-memory `token`/`user` null. Favorites keys are kept. |

After logout, the old JWT would still verify on the server if someone replayed it (no expiry, no blacklist). That is the honest limitation for viva.

---

### 7.16 End-to-end path (password, mobile)

```
LoginScreen
↓
AppContext.login(email, password)  role beneficiary
↓
loginRequest  POST /api/auth/login
↓
loginUser → comparePassword → issueOtp
↓
OtpScreen → verifyEmailOtp → verifyOtpRequest
↓
verifyOtp → generateToken
↓
persistAuthState → AsyncStorage bashper.token + bashper.user
↓
loadContacts → apiRequest(..., token)  Authorization Bearer
↓
authenticate → User.findById → req.user
↓
listDirectoryContacts  (any authenticated role; listings still approved-only)
```

Admin path is the same OTP, then `ProtectedRoute` also requires `role === 'admin'` before `DashboardLayout` renders.

Part 7 is authentication. Later parts can walk a screen without repeating `generateToken` / `authenticate`.

---

---

<a id="sec-13"></a>
## 13. Authorization

> `authorizeRoles` reads `req.user.role` from Mongo. Ownership is `owner === req.user.id`. Session creation is in [§12](#sec-12).

### 7.11 Roles are checked

**Function:** `authorizeRoles(...roles)` in `authMiddleware.js`

```js
if (!req.user || !roles.includes(req.user.role)) {
  return res.status(403).json({ message: 'Forbidden for this role' });
}
```

Must run **after** `authenticate`. Used as:

| Route file | Check |
| --- | --- |
| `providerRoutes.js` GET `/` | `'admin'` |
| `providerRoutes.js` mine/CRUD | `'provider', 'admin'` |
| `providerRoutes.js` PATCH `/:id/status` | `'admin'` |
| `usersRoutes.js` whole router | `'admin'` |
| `criticalContactRoutes.js` whole router | `'admin'` |
| `callRoutes.js` GET `/` | `'admin'` |
| `policyRoutes.js` / `siteRoutes.js` PUT | `'admin'` |

Directory contacts use **only** `authenticate` (any logged-in role, including provider/admin, can read the directory). Extra rule in `buildDirectoryFilters`: listings must be `status: 'approved'`.

---

### 7.12 Admin access (exactly)

**Create:** env bootstrap `ensureAdminUser`, or CLI `upsertAdmin.js`. Not `/register`, not Google-create.

**UI:** `ProtectedRoute.jsx` — `if (!isAuthenticated || role !== 'admin')` → redirect `/login`. `role` comes from stored `session.user.role`. After OTP, `completeOtp` also rejects `response.user.role !== 'admin'`.

**API:** every admin-only router uses `authorizeRoles('admin')`. A provider JWT hitting `GET /api/users` gets **403**, not 401.

**401 on admin `apiRequest`:** `broadcastAuthReset()` → `clearSession()` + event so `AuthContext` drops the user (provider `http.js` does **not** auto-clear on 401).

---

### 7.13 Provider access (exactly)

**Create:** `/register` with `role: 'provider'`, then OTP; or Google with `allowCreate: true` on signup.

**UI:** there is **no** React Router `ProtectedRoute`. `App.jsx` mounts Home/AddContact for everyone. Pages themselves check `isAuthenticated` (Home, AddContact, Edit, View, Profile) and show a login prompt. Header `logout` calls `clearAuthSession`.

**API:**

1. `authenticate` — must have JWT.
2. `authorizeRoles('provider', 'admin')` on listing CRUD.
3. **Ownership** in `getProviderById` / `updateProvider` / `deleteProvider`: if `req.user.role === 'provider'` and `owner !== req.user.id` → **403** `Forbidden`.
4. Cannot approve self: PATCH status is admin-only. `createProviderProfile` forces `status: 'pending'` unless the caller is admin.

A beneficiary JWT on POST `/api/providers` → **403** `Forbidden for this role`.

---

### 7.14 Unauthorized / forbidden (exactly)

| Situation | Status | Message | Where |
| --- | --- | --- | --- |
| No `Authorization` header | 401 | `Authentication token missing` | `authenticate` |
| Bad JWT | 401 | `Invalid or expired token` | `authenticate` catch |
| User id in JWT not in Mongo | 401 | `Invalid token subject` | `authenticate` |
| Wrong password / unknown email | 401 | `Invalid credentials` | `loginUser` |
| Logged in, wrong role | 403 | `Forbidden for this role` | `authorizeRoles` |
| Provider editing someone else’s listing | 403 | `Forbidden` | `providerController` |
| `role: 'admin'` on register | 403 | `Direct admin registration not permitted` | `registerUser` |
| Google creating admin | 403 | `No admin account exists for this Google email.` | `upsertGoogleUser` |
| Suspended at login/OTP | 403 | `Account suspended. Contact support.` | login / verifyOtp / upsertGoogleUser |
| Missing CSRF on write | 403 | `{ code: 'CSRF', message: '...' }` | `csrfProtection` — not a role check |

Citizen directory **without** JWT: GET `/api/directory/contacts` uses `authenticate` → **401**. Critical 119/102 GET `/api/directory/critical` is public.

Mobile still shows bundled/cached 119/102 when logged out (`CRITICAL_CONTACTS` / AsyncStorage). That is offline UX, not an API bypass of approved listings.

---

---

<a id="sec-14"></a>
## 14. Important Features

> Each live feature is a chain: UI → client function → route → controller → model.

This is a **feature map of what the repo actually does**. Hospitals, pharmacies, NGOs, police, ambulance, fire, clinics, and rescue are **not eight products**. They are one directory pipeline (`ProviderProfile.serviceType`) plus two bundled hotlines (119, 102).

If a panel member names a feature that is **not** in the list at the end (maps, chat, Cloudinary, pagination UI, Redux, push notifications, live dispatch), it is not in this project.

---

### How to read each card

Every feature answers the same eight questions. “Function” means the **client** function that starts the work. Backend functions are under route / controller.

---

### 11.1 Emergency numbers (119 / 102)

Always-on Kandahar hotlines. Bundled in the app so they work without login or internet.

1. **UI:** Mobile `HomeScreen` SOS tiles; `ContactScreen` if id is `critical-police-119` or `critical-ambulance-102`. Admin CRUD: `CriticalContacts.jsx`.
2. **Function:** Seed `CRITICAL_CONTACTS` + `sanitizeCriticalContacts` in `constants.ts`. Boot: `AppContext` `refreshCritical` / `hydrate`. Admin: `createCriticalContact` / `updateCriticalContact` / `deleteCriticalContact`.
3. **API:** Public `GET /api/directory/critical`. Admin `GET|POST|PUT|DELETE /api/critical-contacts`.
4. **Route:** `directoryRoutes` `/critical` (no JWT). `criticalContactRoutes` (admin JWT).
5. **Controller:** `listCriticalContacts` (directory). `listAdminCriticalContacts`, `createCriticalContact`, `updateCriticalContact`, `deleteCriticalContact`.
6. **Model:** `CriticalContact`. Fallback copy also in `constants.ts` and `backend/data/criticalContacts.js` via `ensureCriticalContacts`.
7. **After response:** Mobile writes `bashper.critical-contacts-v2` and paints tiles. Admin table refreshes. Call still uses `tel:`.
8. **Error:** Mobile keeps bundled/cached 119/102. Admin shows `.form-error`. Directory GET is public so 401 is not the issue; 500 → cache.

There is **no** fire `102` in the live seed. Old fire/112 rows are stripped by `sanitizeCriticalContacts`.

---

### 11.2 Emergency calling

Opens the phone dialer. Optionally logs the tap for admin.

1. **UI:** `ContactCard` “Call now”, Home SOS tile, `ContactScreen` call button. Provider View `tel:` (no log). Admin call log table (`Calls.jsx`) is read-only.
2. **Function:** Mobile `AppContext.callContact` → `reportCallEvent` then `openDialer` (`Linking.openURL('tel:')`).
3. **API:** `POST /api/calls` (optional). Dialer is not HTTP.
4. **Route:** `callRoutes` POST `/` with `optionalAuthenticate`.
5. **Controller:** `createCallEvent`. Admin list: `listCallEvents`.
6. **Model:** `CallEvent` (`source` `critical` | `directory`, `caller` if JWT).
7. **After response:** 201 ignored by the app. Dialer already opening. Admin later sees the row (cap 300).
8. **Error:** `.catch(() => {})` on the POST. **Call still happens.** SMS uses `sms:` and `Alert` if unsupported.

---

### 11.3 Directory listings (hospitals, pharmacies, NGOs, and the rest)

Eight `serviceType` values in `backend/data/serviceTypes.js`: `police`, `ambulance`, `firefighters`, `hospital`, `pharmacy`, `clinic`, `ngo`, `rescue`. Same UI, same API, different `category` query.

| Citizen tap | `serviceType` slug |
| --- | --- |
| Hospitals | `hospital` |
| Pharmacies | `pharmacy` |
| NGOs & Aid | `ngo` |
| Police / Ambulance / Fire / Clinics / Rescue | matching slug |

1. **UI:** Mobile Home `CategoryCard` grid (logged in) → `CategoryScreen` → `ContactCard` → `ContactScreen`. Guest sees `DirectoryAuthGate` instead of the grid.
2. **Function:** `loadContacts(slug)` / `getContact(id)` in `AppContext`.
3. **API:** `GET /api/directory/categories`, `GET /api/directory/contacts?category=hospital`, `GET /api/directory/contacts/:id`.
4. **Route:** `directoryRoutes` — all three use `authenticate` except `/critical` and `/about`.
5. **Controller:** `listDirectoryCategories`, `listDirectoryContacts`, `getDirectoryContact`.
6. **Model:** `ProviderProfile` with `status: 'approved'`. Critical lines merged from `CriticalContact`.
7. **After response:** Cache `bashper.contacts-cache`. List filtered by district chip and GPS sort. Cards render.
8. **Error:** 401 if no JWT. Network error → `isOffline`, show cache + 119/102. Empty → `EmptyState`.

A hospital that is still `pending` is **invisible** here. That is approval, not a bug.

---

### 11.4 Providers (submit / own listings)

1. **UI:** Provider `Home.jsx` table/cards; `AddContact.jsx`; `EditContact.jsx`; `ViewContact.jsx`. Admin review: `Providers.jsx`.
2. **Function:** `fetchMyProviders`, `createProviderProfile`, `updateProviderProfile`, `deleteProviderProfile`, `getProviderById`. Admin: `fetchProviders`, `reviewProviderStatus`, `deleteProviderProfile`.
3. **API:** `GET /api/providers/mine`, `POST /api/providers`, `GET|PUT|DELETE /api/providers/:id`. Admin list `GET /api/providers`. Approve `PATCH /api/providers/:id/status`.
4. **Route:** `providerRoutes` — list-all admin only; mine/CRUD `provider`+`admin`; status patch admin only.
5. **Controller:** `getMyProviders`, `createProviderProfile`, `getProviderById`, `updateProvider`, `deleteProvider`, `reviewProviderStatus`, `getProviders`.
6. **Model:** `ProviderProfile` (`owner` → `User`, `status` pending/approved/rejected, `imageData`).
7. **After response:** Create → “await approval” → view page. Approve → badge green → next mobile fetch includes it. Delete → row removed.
8. **Error:** 403 if not owner or wrong role. 400 validation. Provider pages show red feedback; admin uses `alert`.

---

### 11.5 Search

1. **UI:** Mobile `SearchScreen` (Home search bar only **navigates** to `/search`, it does not type). Admin Users/Providers/Calls search inputs.
2. **Function:** Mobile `performSearch`. Admin `fetchAppUsers` / `fetchProviders` / `fetchCallEvents` with `filters.search`.
3. **API:** Mobile `GET /api/directory/contacts?search=`. Admin `GET /api/users?search=`, `/api/providers?search=`, `/api/calls?search=`.
4. **Route:** directory GET contacts (JWT); users/providers/calls as in Parts 9.
5. **Controller:** `listDirectoryContacts` (`buildDirectoryFilters` regex on name, local name, phone, district, location, description). Admin list controllers similar `$regex`.
6. **Model:** `ProviderProfile` (approved only on directory). Admin: `User`, `ProviderProfile` (all statuses), `CallEvent`.
7. **After response:** Mobile `searchResults` into `FlashList`. Debounce 300 ms; needs ≥ 2 characters **and** a token. Empty query or logged out → `[]`.
8. **Error:** Network → search cached directory + critical locally via `filterContactsByQuery`. Admin `.form-error`.

`GET /api/directory/districts` exists and is **never called** by the apps. District chips are hardcoded `KANDAHAR_DISTRICTS`.

---

### 11.6 Filtering (category / status)

1. **UI:** Mobile category screen = one slug. Admin Providers: status + serviceType selects. Users: status. Calls: serviceType.
2. **Function:** `loadContacts(categoryId)` or `setFilters` on admin pages (`useEffect` refetches).
3. **API:** `?category=` or `?serviceType=` / `?status=`.
4. **Route:** same list routes as 11.3 / 11.4 / 11.9.
5. **Controller:** `buildDirectoryFilters` / `buildFilters` in provider and users controllers.
6. **Model:** as above. Directory **always** adds `status: 'approved'`.
7. **After response:** Replaced list. Admin pending count is computed in the browser.
8. **Error:** Same as list fetch. AbortError on rapid filter change is ignored.

No debounce on admin search — every keystroke hits the API.

---

### 11.7 Province / location filtering

The product is **Kandahar only**. There is no province picker. Location = district chip + optional GPS sort.

1. **UI:** `CategoryScreen` chips (`KANDAHAR_DISTRICTS`) + “Use my location”. Provider Add/Edit district `<select>`. Mobile contact shows `districtLabel`.
2. **Function:** `setSelectedDistrict` (AsyncStorage `bashper.district-filter`). `requestLocation` (`expo-location` reverse geocode → `userDistrict`). `filterContactsByDistrict` / `sortContactsByLocation`. Create listing sends `district` in FormData.
3. **API:** Directory `?district=` on contacts GET. Listing POST/PUT body field `district`.
4. **Route:** directory contacts; provider POST/PUT validators `isIn(KANDAHAR_DISTRICTS)`.
5. **Controller:** `listDirectoryContacts` district `$or` on `district` and `location`. `createProviderProfile` / `updateProvider`.
6. **Model:** `ProviderProfile.district`. Critical contacts have a district too but **always pass** the mobile district filter (`isCritical`).
7. **After response:** List re-sorted; GPS chip shows district name. No map.
8. **Error:** Location permission denied → silent, no sort. Invalid district on submit → 400.

---

### 11.8 Languages / localization

1. **UI:** Mobile Profile language panel. Admin sidebar chips + `AuthLanguageBar`. Provider `LanguageSwitcher` in Header.
2. **Function:** Mobile `setLanguageCode` / `t()` from `translations` in `constants.ts`. Admin `LanguageContext` `t` / `tService` / `tDistrict` (`messages.js`). Provider `translate(en, ps, dr)`.
3. **API:** None for switching language. Legal/site **content** is stored as `{ en, ps, dr }` and fetched (`GET /api/policy`, `/terms`, `/benawa`, `/api/site/contact`).
4. **Route:** policy + site GET public; PUT admin.
5. **Controller:** `getPolicy` / `updatePolicy` (and terms/benawa); `getSiteContact` / `updateSiteContact`.
6. **Model:** `Policy`, `SiteContact`. UI strings are **not** in Mongo.
7. **After response:** `document.dir` rtl for ps/dr on websites. Mobile `bashper.language`. Screens re-render with `localize()`.
8. **Error:** Missing translation key → the key string or English fallback. Policy fetch fail → error card / empty copy.

---

### 11.9 Offline functionality

Designed for **hotlines + last cache**, not a full offline directory of every hospital.

1. **UI:** Home SOS card copy “available even without internet”. Header offline badge when `isOffline`.
2. **Function:** `seedCriticalDirectory`, `hydrate` cache, `loadContacts` fallback, `sanitizeCriticalContacts`.
3. **API:** None required for 119/102. Cache from last successful `GET /api/directory/contacts` and `/critical`.
4. **Route:** n/a when offline.
5. **Controller:** n/a.
6. **Model:** device AsyncStorage keys `bashper.contacts-cache`, `bashper.critical-contacts-v2`, `bashper.token`. Not a Mongo offline replica.
7. **After response:** Guest/offline still sees 119/102. Logged-in cache may show last approved list.
8. **Error:** `isOffline = true`. Search without token stays empty. New listings cannot be loaded.

Favorites are local and work offline **after** they were saved.

---

### 11.10 Poor internet handling

1. **UI:** Offline badge, pull-to-refresh, spinners, timeout errors on auth (`apiRequest` abort 45 s auth / 60 s directory on mobile).
2. **Function:** `AbortController` on admin/provider list pages. Mobile timeouts in `api.ts`. CSRF retry. `hydrate` keeps cached user if `/me` fails with non-401.
3. **API:** Same endpoints; may hang or 5xx.
4. **Route:** Express + Helmet/CORS still apply when the packet arrives.
5. **Controller:** 500 JSON `{ message }` on catch.
6. **Model:** unchanged.
7. **After response:** Retry via pull-to-refresh. Admin 401 clears session; provider 401 does **not**.
8. **Error:** Mobile “Request timed out…”. Admin “Unable to reach the emergency contacts API…”. Call log POST failure does not block `tel:`.

---

### 11.11 User (beneficiary) authentication

Citizen mobile account.

1. **UI:** `LoginScreen`, `SignupScreen`, `OtpScreen`, `ForgotPasswordScreen`, Profile logout/delete.
2. **Function:** `AppContext.login` / `register` / `verifyEmailOtp` / `loginWithGoogle` / `logout`. Native Google: `signInWithGoogleNative`.
3. **API:** `POST /api/auth/login|register|verify-otp|resend-otp|forgot-password|reset-password|google`. `GET|PATCH /api/auth/me`. `DELETE /api/auth/delete`.
4. **Route:** `authRoutes` (`role: beneficiary`).
5. **Controller:** `loginUser`, `registerUser`, `verifyOtp`, `upsertGoogleUser` (via `loginWithGoogle`), `getCurrentUser`, `updateProfile`, `deleteAccount`, …
6. **Model:** `User` (`role: beneficiary`, compound unique `{ email, role }`), `EmailOtp`.
7. **After response:** JWT in `bashper.token`. Home shows categories. Directory GETs send Bearer.
8. **Error:** Dialog/inline message. Wrong role after Google: “use the provider portal”. Expo Go Google: `needs-native-build`. Suspended: 403 at login/OTP.

---

### 11.12 Provider authentication

1. **UI:** `provider/src/pages/Login.jsx`, `SignUp.jsx`, `Otp.jsx`, `ForgotPassword.jsx`. Header/Profile logout.
2. **Function:** Pages call `loginUser` / `registerUser` / `verifyOtp` then `AuthContext.persistSession`. Google: `useGoogleLogin({ role: 'provider' })`.
3. **API:** Same `/api/auth/*` with `role: 'provider'`. Google start with `allowCreate: true` **only on signup**.
4. **Route:** `authRoutes`.
5. **Controller:** same auth controller; `normalizeRole` picks the provider `User` row.
6. **Model:** `User` role `provider`.
7. **After response:** `ec_auth_token`. Home loads `/api/providers/mine`.
8. **Error:** Per-page feedback. No auto-logout on 401. Beneficiary Google email: “use the mobile app”.

---

### 11.13 Admin authentication

1. **UI:** `admin/.../Login.jsx`, `Otp.jsx`, `ForgotPassword.jsx`. `ProtectedRoute` around `DashboardLayout`.
2. **Function:** `AuthContext.login` (forces `role: 'admin'`), `completeOtp`, `completeGoogleLogin`.
3. **API:** `/api/auth/*` with `role: 'admin'`. Google ticket flow. **No** `/register` for admin.
4. **Route:** `authRoutes`. Dashboard APIs all `authorizeRoles('admin')`.
5. **Controller:** `loginUser` / `verifyOtp`. Admin user from `ensureAdminUser`, not self-register.
6. **Model:** `User` role `admin`.
7. **After response:** `bk_admin_token`. Navigate to Pulse. `flushSync` so `ProtectedRoute` sees the session.
8. **Error:** `.form-error`. Non-admin JWT rejected in UI and 403 on APIs. Any 401 on `apiRequest` **wipes session**.

---

### 11.14 Image upload

1. **UI:** Provider `AddContact` / `EditContact` file input. Shown on mobile `ContactCard` / `ContactScreen` and admin `ProviderImage`.
2. **Function:** `validateProviderImage` + `buildProviderFormData`. Serve: `<img src={resolveImageUrl}>`.
3. **API:** POST/PUT `/api/providers` as **multipart** field `image`. GET `/uploads/:filename`.
4. **Route:** `providerRoutes` `upload.single('image')`. `index.js` `app.get('/uploads/:filename', serveProviderImage)` then static folder.
5. **Controller:** `createProviderProfile` / `updateProvider` (`applyUploadedImage`). `serveProviderImage` in `mediaController`.
6. **Model:** `ProviderProfile.imageData` (Buffer, `select: false`), `imageUrl`, `imageMimeType`.
7. **After response:** JSON listing with absolute `imageUrl` (no buffer). Clients display the URL. Cache-Control 1 day on GET.
8. **Error:** Client mime/size. Multer `LIMIT_FILE_SIZE` 400. Missing file 404 placeholder. Render disk loss: still served from Mongo `imageData`.

Not Cloudinary.

---

### 11.15 User-submitted information (listings)

This is the provider create/update flow from 11.4. Fields submitted: English name, optional Pashto/Dari name, `serviceType`, phones, email, district, location, availability, description, photo.

Admin does **not** edit those fields in the UI (only approve/reject/delete). Citizens **cannot** submit listings from the mobile app.

Validation: HTML `required` + express-validator on POST/PUT. Status forced `pending` on create.

---

### 11.16 Favorites (on-device)

1. **UI:** Heart on `ContactCard` / `ContactScreen`. `FavoritesScreen` tab.
2. **Function:** `toggleFavorite` / `refreshFavorites`. Key `bashper.favorites.{userId}`.
3. **API:** **None.**
4. **Route:** none.
5. **Controller:** none.
6. **Model:** none. Guest: `Alert` to log in.
7. **After response:** List updates immediately. Logout clears **memory** but keeps the scoped AsyncStorage key.
8. **Error:** Contact missing → alert. No server to fail.

---

### 11.17 SMS, share, copy number

1. **UI:** Ghost buttons on `ContactCard` / `ContactScreen`. Long-press phone copies.
2. **Function:** `openSMS`, `shareContact`, `copyNumber` → `expo-clipboard` + toast.
3. **API:** none (except Call which is 11.2).
4–6. **Route / controller / model:** none.
7. **After response:** OS SMS composer / share sheet / `CopyToast`.
8. **Error:** SMS `Alert` `smsUnavailable`. Copy catch → retry toast.

---

### 11.18 Admin call log

1. **UI:** `Calls.jsx`.
2. **Function:** `fetchCallEvents`.
3. **API:** `GET /api/calls`.
4. **Route:** `callRoutes` GET, `authenticate` + `authorizeRoles('admin')`.
5. **Controller:** `listCallEvents` (default limit 300, max 500).
6. **Model:** `CallEvent`.
7. **After response:** Table/cards of who called which number.
8. **Error:** `.form-error`. Empty state if nobody called.

Written by mobile `POST /api/calls` (11.2).

---

### 11.19 Mobile user management

1. **UI:** Admin `Users.jsx`.
2. **Function:** `fetchAppUsers`, `deleteAppUser`.
3. **API:** `GET /api/users`, `DELETE /api/users/:id`.
4. **Route:** `usersRoutes` admin only.
5. **Controller:** `listMobileUsers` (`role: beneficiary` only), `deleteMobileUser`.
6. **Model:** `User`; purge also `ProviderProfile` owned by that user and `EmailOtp`.
7. **After response:** Row removed. That phone’s next authenticated request 401s.
8. **Error:** Cannot delete admin/self; 403 if target is not beneficiary. `alert` on failure.

No suspend/edit UI. Status filter is GET-only.

---

### 11.20 Legal documents and HQ contact

1. **UI:** Mobile `AboutScreen`, `PrivacyScreen` (`kind` privacy|terms). Admin `Policy` / `Terms` / `Benawa` / `SiteContact`. Provider `About`, `Contact`, `Privacy`, `Terms`. Footer email from site contact.
2. **Function:** `fetchAboutOverview`, `fetchPolicy`, `fetchTerms`, `fetchBenawa`, `fetchSiteContact`; admin `update*`.
3. **API:** `GET /api/directory/about` (public). `GET/PUT /api/policy`, `/terms`, `/benawa`. `GET/PUT /api/site/contact`.
4. **Route:** `directoryRoutes` `/about`; `policyRoutes`; `siteRoutes`. PUT = admin.
5. **Controller:** `getAboutOverview` (counts approved `ProviderProfile` + critical). `getPolicy`/`updatePolicy` (and terms/benawa). `getSiteContact`/`updateSiteContact`.
6. **Model:** `Policy` (keys `privacy-policy`, `terms-of-use`, `benawa-university`), `SiteContact` (`provider-contact`). About totals are **computed**, not stored.
7. **After response:** Localized sections on screen. Provider footer shows HQ email.
8. **Error:** Loading/error strings. About can succeed if Benawa GET fails (mobile isolates that catch).

---

### 11.21 Theme (light / dark)

1. **UI:** Mobile Profile theme cards. Admin/provider `ThemeToggle`.
2. **Function:** `setThemeMode` / `ThemeContext`.
3. **API:** none.
4–6. **none.** Storage: `bashper.theme`, `bk-admin-theme`, provider equivalent.
7. **After response:** Color tokens / `data-theme`. Admin default **dark**; mobile default **light**.
8. **Error:** Storage write ignored.

---

### 11.22 Account delete and profile edit

1. **UI:** Mobile Profile delete + `AccountScreen` name/phone. Provider Profile delete. Public `/delete-account` how-to page.
2. **Function:** `deleteAccount` / `updateProfile`.
3. **API:** `DELETE /api/auth/delete`, `PATCH /api/auth/me`.
4. **Route:** `authRoutes`.
5. **Controller:** `deleteAccount` (user + owned listings + OTPs), `updateProfile` (fullName, phone; **not** email).
6. **Model:** `User`, `ProviderProfile`, `EmailOtp`.
7. **After response:** Session cleared. Mobile account save toast.
8. **Error:** Banner / `editError`. Provider Profile has no edit form.

---

### 11.23 OTP and password reset (shared)

Covered in auth cards. Same `EmailOtp` (SHA-256, 10 min, 5 attempts) for login, register, reset. Reset verify returns `resetToken` (JWT 10 min), **not** a session. Then `POST /api/auth/reset-password`.

---

### 11.24 CSRF and health (supporting)

Not user-facing product features, but they run on every write:

- `GET /api/csrf-token` then `X-CSRF-Token` on POST/PUT/PATCH/DELETE. 403 CSRF → one retry.
- Admin sidebar `GET /health` every 45 s (`pingHealth`). Failure only changes the footnote.

---

### 11.25 Feature × stack cheat sheet

| Feature | Primary UI | Client function | HTTP | Controller | Model |
| --- | --- | --- | --- | --- | --- |
| 119 / 102 | Home SOS | `callContact` / `refreshCritical` | GET `/directory/critical` | `listCriticalContacts` | `CriticalContact` |
| Call | Call button | `callContact` | POST `/api/calls` + `tel:` | `createCallEvent` | `CallEvent` |
| Hospital list | Category `hospital` | `loadContacts` | GET `/directory/contacts?category=hospital` | `listDirectoryContacts` | `ProviderProfile` |
| Pharmacy list | slug `pharmacy` | same | same | same | same |
| NGO list | slug `ngo` | same | same | same | same |
| Search | SearchScreen | `performSearch` | GET `?search=` | `listDirectoryContacts` | `ProviderProfile` |
| District filter | chips | `setSelectedDistrict` | GET `?district=` | `buildDirectoryFilters` | `ProviderProfile.district` |
| GPS sort | location chip | `requestLocation` | none | none | none |
| Submit listing | AddContact | `createProviderProfile` | POST `/api/providers` | `createProviderProfile` | `ProviderProfile` pending |
| Approve | Admin Providers | `reviewProviderStatus` | PATCH `…/status` | `reviewProviderStatus` | `status` + `lastVerifiedAt` |
| Photo | file input | FormData `image` | POST/PUT + GET `/uploads/:file` | multer + `serveProviderImage` | `imageData` |
| Favorites | heart / tab | `toggleFavorite` | none | none | AsyncStorage |
| i18n | language chips | `t` / `translate` | policy/site GET for legal | policy/site controllers | `Policy` / `SiteContact` |
| Offline | SOS + cache | `hydrate` / fallbacks | none when down | none | AsyncStorage |
| Citizen login | Login/OTP | `login` / `verifyEmailOtp` | `/api/auth/*` | `loginUser` / `verifyOtp` | `User` + `EmailOtp` |
| Provider login | Login/OTP | `loginUser` + persist | `/api/auth/*` role provider | same | `User` |
| Admin login | Login/OTP + `ProtectedRoute` | `login` / `completeOtp` | `/api/auth/*` role admin | same | `User` admin |

---

### 11.26 Not in this project (do not invent)

Maps, turn-by-turn, live ambulance tracking, chat, push notifications, payments, Axios, Redux, Formik, Cloudinary, page/skip pagination UI, `TermsScreen.tsx`, admin self-signup, favorites API, citizen-submitted listings, multi-province, NativeWind `className` screens, session JWT expiry timer.

---

### 11.27 One viva sentence per cluster

- **Hotlines:** bundled + public GET; call is `tel:` first.
- **Directory:** approved `ProviderProfile` only, JWT on GET.
- **Providers:** pending until admin PATCH.
- **Search/filter:** query params, Kandahar districts, no map.
- **Offline:** 119/102 + last cache.
- **Auth:** three roles, same API, OTP then JWT.
- **Photos:** Multer memory → Mongo Buffer.

Part 11 is the feature index. Use it to jump back into Parts 7–10 when the panel asks “show me the code.”

---

---

<a id="sec-15"></a>
## 15. Complete Data Flows

> Flows A–M as boxed PNG/SVG under `fyp-diagrams/` plus the recitation chain.

**Use boxed diagrams to understand. Use the text chain to recite filenames in viva.**

Cursor Preview does **not** turn Mermaid source into boxes. That is why these flows are green PNG pictures (same style as Parts 1 and 5). Open `fyp-diagrams/flows.html` in Chrome if a picture does not show here.

Every picture follows the same 12 layers:

User → Frontend component → Function → API request → Route → Middleware → Controller → Model → MongoDB → Response → Frontend state → UI

Writes also fetch `GET /api/csrf-token` first (`apiRequest` in `mobileProject/src/services/api.ts`, `admin/src/api/http.js`, `provider/src/api/http.js`). GET directory calls skip CSRF. Global Express order is always Helmet → CORS → JSON → `apiLimiter` → `csrfProtection` → `writeLimiter` (`backend/index.js`), then the route file.

![How to read every flow](fyp-diagrams/12-00-how-to-read.png)

---

### A. User registration (citizen)

Citizen mobile signup. **Two HTTP hops.** Password is hashed (`bcryptjs` salt 8) and stored, but **no session JWT until OTP**. Admin cannot use this path (`registerUser` returns 403 if `role === 'admin'`). Provider signup is the same API with `role: 'provider'` from `provider/src/pages/SignUp.jsx`.

![A User registration](fyp-diagrams/12a-user-registration.png)

```
Citizen
↓
SignupScreen.tsx  handleSubmit
↓
AppContext.register  →  registerRequest (auth.ts)  role: beneficiary
↓
POST /api/auth/register   (CSRF GET first)
↓
authRoutes.js  POST /register
↓
csrfProtection + writeLimiter + authLimiter + express-validator
↓
registerUser (authController.js)
↓
User.create (status pending, emailVerified false)
issueOtp → EmailOtp.create (SHA-256) + sendOtpEmail
↓
MongoDB  users + emailotps
↓
{ requiresOtp: true, purpose: 'register', email }
↓
setPendingOtp  →  router.push('/auth/otp')
↓
OtpScreen.tsx  handleVerify  →  verifyEmailOtp  →  verifyOtpRequest
↓
POST /api/auth/verify-otp   otpLimiter
↓
verifyOtp  →  user.status = active  →  generateToken({ id, role })
↓
persistAuthState  bashper.token + bashper.user
↓
Profile tab; Home shows CategoryCard grid
```

**If error:** client validation (`isValidAfghanPhone`, password length 8, consent checkbox) never leaves the phone. 409 already registered. Mail fail rolls back the new `User`. Wrong OTP: `Incorrect verification code`. After 5 attempts: 429. UI: `AppDialog` / `errorMessage`.

---

### B. User login (citizen)

Same OTP gate as register. `loginUser` checks password, then **issues OTP instead of JWT**.

![B User login](fyp-diagrams/12b-user-login.png)

```
Citizen
↓
LoginScreen.tsx  handleSubmit
↓
AppContext.login  →  loginRequest  role: beneficiary
↓
POST /api/auth/login
↓
authRoutes.js  POST /login
↓
csrfProtection + writeLimiter + authLimiter + validators
↓
loginUser  →  findUserForLogin + comparePassword
↓
If suspended: 403. If Google-only (googleId, no password): 400
↓
issueOtp purpose 'login'  →  EmailOtp + sendOtpEmail
↓
MongoDB  users (read) + emailotps (write)  — still no JWT
↓
{ requiresOtp: true, purpose: 'login' }
↓
setPendingOtp  →  /auth/otp
↓
verifyEmailOtp  →  POST /api/auth/verify-otp
↓
verifyOtp  →  generateToken
↓
persistAuthState  →  Home categories + directory GET now send Bearer
```

**If error:** 401 Invalid credentials. Timeout 45 s. Google button uses `loginWithGoogle` → `POST /api/auth/google` (native ID token), not this password path.

---

### C. Provider login

Same backend as B. Different UI, storage key, and next page.

![C Provider login](fyp-diagrams/12c-provider-login.png)

```
Service provider
↓
provider/src/pages/Login.jsx  handleSubmit
↓
loginUser({ email, password, role: 'provider' })   api/auth.js
↓
POST /api/auth/login
↓
authRoutes.js  POST /login
↓
csrf + writeLimiter + authLimiter + validators
↓
loginUser  →  normalizeRole picks the provider User row
↓
issueOtp  →  EmailOtp
↓
MongoDB  users + emailotps
↓
requiresOtp  →  setPendingOtp  →  navigate('/otp')
↓
Otp.jsx  handleSubmit  →  verifyOtp({ role: 'provider' })
↓
verifyOtp  →  generateToken
↓
AuthContext.persistSession  (flushSync)
↓
localStorage  ec_auth_token + ec_auth_user
↓
navigate('/')  →  Home.jsx  fetchMyProviders  →  GET /api/providers/mine
```

**If error:** red `feedback` on Login / Otp. Wrong role: “use the mobile app”. **No `ProtectedRoute`.** 401 later does **not** auto-logout (unlike admin).

---

### D. Admin login

Admin user is created by `ensureAdminUser`, not `/register`.

![D Admin login](fyp-diagrams/12d-admin-login.png)

```
Administrator
↓
admin/src/pages/Login.jsx  handleSubmit
↓
AuthContext.login  →  loginUser({ ..., role: 'admin' })
↓
POST /api/auth/login     (Vite proxy 5175 → API)
↓
authRoutes.js  POST /login
↓
csrf + writeLimiter + authLimiter + validators
↓
loginUser  →  admin User
↓
issueOtp  →  EmailOtp
↓
MongoDB  users + emailotps
↓
requiresOtp  →  setPendingOtp  →  navigate('/otp')
↓
Otp.jsx  completeOtp  →  verifyOtp({ role: 'admin' })
↓
If user.role !== 'admin': clearSession + throw
↓
persistSession + flushSync
↓
localStorage  bk_admin_token + bk_admin_user
↓
ProtectedRoute sees session  →  DashboardLayout  →  Overview
```

**If error:** `.form-error` / `authError`. Non-admin JWT rejected in UI **and** 403 on dashboard APIs. Any later 401 on `apiRequest` **wipes the session**.

---

### E. Viewing services

Hospitals, pharmacies, NGOs, police, ambulance, fire, clinics, rescue: **one pipeline**, different `category` slug.

![E Viewing services](fyp-diagrams/12e-viewing-services.png)

```
Logged-in citizen   (guest: DirectoryAuthGate, SOS still visible)
↓
HomeScreen.tsx  CategoryCard  →  /category/:slug
↓
CategoryScreen.tsx  fetchContacts  →  loadContacts(slug, true)
↓
fetchContactsByCategory (api.ts)
↓
GET /api/directory/contacts?category=hospital   Bearer token
↓
directoryRoutes.js  GET /contacts
↓
authenticate (JWT → User.findById)   GET skips CSRF
↓
listDirectoryContacts  →  buildDirectoryFilters { status: 'approved', serviceType }
↓
ProviderProfile.find + listCriticalContactsFromDb  →  toEmergencyContact
↓
MongoDB  providerprofiles + criticalcontacts
↓
JSON array (limit 100, cap 200)
↓
setContactsByCategory  persistContacts  bashper.contacts-cache
↓
FlashList  ContactCard
```

**If error:** 401 no token. Network → `isOffline`, show cache + matching 119/102. Empty → `EmptyState`. `pending` listings are invisible.

---

### F. Searching services

![F Searching services](fyp-diagrams/12f-searching-services.png)

```
Logged-in citizen
↓
Home SearchBar  only navigates to /search
↓
SearchScreen.tsx  setQuery  (debounce 300 ms, ≥ 2 characters)
↓
AppContext.performSearch  →  searchContactsRemote
↓
GET /api/directory/contacts?search=...&district=...
↓
directoryRoutes.js  GET /contacts
↓
authenticate
↓
listDirectoryContacts  →  buildDirectoryFilters $regex
  (organizationName, organizationNameLocal, description, location, district, phoneNumber)
↓
ProviderProfile.find  status approved
↓
MongoDB  providerprofiles
↓
JSON  then contactMatchesSearch
↓
setSearchResults   or local filterContactsByQuery on cache if empty/error
↓
FlashList  ContactCard
```

**If error:** `isOffline`; search cached directory + critical. No token → `[]` and `DirectoryAuthGate`. `GET /api/directory/districts` is **never called**.

---

### G. Filtering services (location)

There is **no province picker**. Location = Kandahar district chip + optional GPS sort.

![G Filtering services](fyp-diagrams/12g-filtering-services.png)

```
Logged-in citizen
↓
CategoryScreen.tsx  KANDAHAR_DISTRICTS chips
↓
setSelectedDistrict  →  bashper.district-filter
  optional requestLocation (expo-location) → userDistrict
↓
useEffect refetches loadContacts(categoryId, true)
↓
GET /api/directory/contacts?category=...&district=...
↓
directoryRoutes.js  GET /contacts
↓
authenticate
↓
buildDirectoryFilters  $or on district and location
↓
ProviderProfile.find
↓
MongoDB  providerprofiles
↓
JSON list  (critical contacts always pass the district filter)
↓
filterContactsByDistrict  +  sortContactsByLocation(userDistrict)
↓
FlashList updates   —  no map
```

**If error:** location permission denied → silent, list still loads unsorted. Invalid district on **provider submit** → 400 (`isIn(KANDAHAR_DISTRICTS)`).

---

### H. Creating a service

Provider listing. Not a citizen form. Status forced `pending`.

![H Creating a service](fyp-diagrams/12h-creating-a-service.png)

```
Authenticated provider
↓
AddContact.jsx  handleSubmit
↓
validateProviderImage  +  buildProviderFormData
↓
createProviderProfile (api/providers.js)
↓
POST /api/providers   multipart field image
↓
providerRoutes.js  POST /
↓
csrf + writeLimiter + authenticate + authorizeRoles('provider','admin')
+ handleUpload (multer memoryStorage) + providerValidation
↓
createProviderProfile  status = pending (admin may set approved)
↓
applyUploadedImage  →  imageData Buffer
↓
ProviderProfile.create  owner = req.user.id
↓
MongoDB  providerprofiles
↓
201 serializeProvider (imageUrl, no buffer)
↓
feedback “Await approval”  →  navigate /viewcontact/:id
↓
Mobile directory stays empty for this row until admin PATCH approved
```

**If error:** HTML required fields. Multer 400 over 5 MB. 403 wrong role. Red `feedback` on the form.

---

### I. Updating a service

Edit does **not** unpublish. Status stays approved/pending/rejected.

![I Updating a service](fyp-diagrams/12i-updating-a-service.png)

```
Authenticated owner
↓
EditContact.jsx  useEffect getProviderById(id)
↓
GET /api/providers/:id
↓
getProviderById  owner check 403
↓
Form fills  →  handleSubmit  →  updateProviderProfile
↓
PUT /api/providers/:id   FormData  (image optional, removeImage optional)
↓
providerRoutes.js  PUT /:id
↓
csrf + authenticate + authorizeRoles + multer + validators
↓
updateProvider  findById  isOwner / isAdmin
↓
findByIdAndUpdate $set   maybe $unset imageData
↓
MongoDB  providerprofiles
↓
JSON serializeProvider
↓
“Contact updated”  →  navigate /viewcontact/:id
```

**If error:** 403 not owner. 404 missing. Form `feedback` / `error`.

---

### J. Deleting a service

![J Deleting a service](fyp-diagrams/12j-deleting-a-service.png)

```
Authenticated owner (or admin Providers.jsx)
↓
Home.jsx  handleDelete  →  window.confirm
↓
deleteProviderProfile(id)
↓
DELETE /api/providers/:id
↓
providerRoutes.js  DELETE /:id
↓
csrf + writeLimiter + authenticate + authorizeRoles('provider','admin')
↓
deleteProvider  owner or admin else 403
↓
deleteUploadedFile  +  provider.deleteOne()
↓
MongoDB  providerprofiles removed
↓
{ message: 'Provider deleted' }
↓
loadProviders  →  fetchMyProviders
↓
Table/card row gone; next mobile GET drops it
```

**If error:** `statusMessage` under the table. Admin delete uses `alert` on `Providers.jsx`.

---

### K. Emergency call

The product feature is **opening the phone**. The API row is optional telemetry for admin `Calls.jsx`.

![K Emergency call](fyp-diagrams/12k-emergency-call.png)

```
Citizen (guest or logged in)
↓
HomeScreen SOS tile  /  ContactCard  /  ContactScreen
↓
AppContext.callContact
↓
reportCallEvent (calls.ts)   fire-and-forget
AND  openDialer (helpers.ts)  Linking.openURL('tel:')
↓
POST /api/calls     (optional JWT)
↓
callRoutes.js  POST /
↓
csrf + writeLimiter + optionalAuthenticate + validators
↓
createCallEvent
↓
CallEvent.create  caller = req.user._id or null
↓
MongoDB  callevents
↓
201  ignored  (.catch(() => {}))
↓
Phone dialer UI
```

**If error:** POST failure does **not** block `tel:`. Empty number: function returns. SMS is a separate `openSMS` (`sms:`) with `Alert` if unsupported.

---

### L. Image upload

Not Cloudinary. Multer memory → Mongo `imageData`.

![L Image upload](fyp-diagrams/12l-image-upload.png)

```
Provider
↓
AddContact.jsx / EditContact.jsx  file input  handleImageChange
↓
validateProviderImage  (jpg/png/webp/gif, 5 MB)
↓
buildProviderFormData  append('image', file)
↓
POST or PUT /api/providers   Content-Type multipart
↓
providerRoutes  handleUpload  upload.single('image')
↓
multer memoryStorage  fileFilter  LIMIT_FILE_SIZE → 400
↓
applyUploadedImage  →  buildStoredImage
↓
ProviderProfile.imageData (Buffer, select: false)
imageUrl /uploads/<filename>  imageMimeType
↓
MongoDB  providerprofiles
↓
JSON imageUrl only
↓
Later GET /uploads/:filename
↓
index.js  serveProviderImage (mediaController) then static folder
↓
<img> / React Native Image  via resolveImageUrl
```

**If error:** client clears the file input. Disk file can vanish on Render restart; `serveProviderImage` still reads Mongo `imageData`.

---

### M. Offline functionality

Not a full offline replica of every hospital. Hotlines + last cache + local favorites.

![M Offline](fyp-diagrams/12m-offline.png)

```
Citizen with no network  (or timeout)
↓
AppProvider boot  hydrate()
↓
seedCriticalDirectory()  from CRITICAL_CONTACTS  (119 / 102)
+ AsyncStorage bashper.critical-contacts-v2
+ bashper.contacts-cache if a token was saved
↓
No route / controller / MongoDB while offline
↓
loadContacts catch  →  isOffline true  →  cached category + critical
performSearch catch  →  filterContactsByQuery on cache
callContact  →  tel: still opens; POST /api/calls may fail silently
toggleFavorite  →  bashper.favorites.{userId}  (no API)
↓
UI: SOS tiles, offline badge, DirectoryAuthGate if no user
```

**If error:** `isOffline` stays true until a later GET succeeds. Search without a token stays empty. New listings cannot appear until the network returns.

---

### 12.1 Side-by-side cheat sheet

| Flow | Component | Client fn | HTTP | Route file | Controller | Model | Then |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A Register | `SignupScreen.tsx` | `register` → `verifyEmailOtp` | POST `/register` then `/verify-otp` | `authRoutes.js` | `registerUser` / `verifyOtp` | `User` + `EmailOtp` | `bashper.token` |
| B User login | `LoginScreen.tsx` | `login` → `verifyEmailOtp` | POST `/login` then `/verify-otp` | `authRoutes.js` | `loginUser` / `verifyOtp` | `User` + `EmailOtp` | Home categories |
| C Provider login | `Login.jsx` + `Otp.jsx` | `loginUser` → `verifyOtp` → `persistSession` | same | `authRoutes.js` | same | same | `GET /providers/mine` |
| D Admin login | `Login.jsx` + `Otp.jsx` | `login` → `completeOtp` | same | `authRoutes.js` | same | admin `User` | `ProtectedRoute` Pulse |
| E View | `CategoryScreen.tsx` | `loadContacts` | GET `/directory/contacts?category=` | `directoryRoutes.js` | `listDirectoryContacts` | `ProviderProfile` | `ContactCard` |
| F Search | `SearchScreen.tsx` | `performSearch` | GET `?search=` | `directoryRoutes.js` | `listDirectoryContacts` | `ProviderProfile` | `searchResults` |
| G Filter | `CategoryScreen.tsx` | `setSelectedDistrict` | GET `?district=` | `directoryRoutes.js` | `buildDirectoryFilters` | `ProviderProfile.district` | resorted list |
| H Create | `AddContact.jsx` | `createProviderProfile` | POST `/api/providers` | `providerRoutes.js` | `createProviderProfile` | `ProviderProfile` pending | view page |
| I Update | `EditContact.jsx` | `updateProviderProfile` | PUT `/api/providers/:id` | `providerRoutes.js` | `updateProvider` | `ProviderProfile` | view page |
| J Delete | `Home.jsx` | `deleteProviderProfile` | DELETE `/api/providers/:id` | `providerRoutes.js` | `deleteProvider` | `ProviderProfile` | table refresh |
| K Call | `ContactCard` / SOS | `callContact` | POST `/api/calls` + `tel:` | `callRoutes.js` | `createCallEvent` | `CallEvent` | phone dialer |
| L Image | Add/Edit file input | `buildProviderFormData` | POST/PUT + GET `/uploads/:file` | `providerRoutes` + `index.js` | `applyUploadedImage` / `serveProviderImage` | `imageData` | `<img>` |
| M Offline | boot / `hydrate` | cache fallbacks | none | none | none | AsyncStorage | 119/102 |

---

### 12.2 Viva traps

- Registration and login are **not** one request. JWT is created only in `verifyOtp`.
- Viewing a hospital is **not** `GET /api/providers`. Citizens use `/api/directory/contacts` with `status: 'approved'`.
- Creating a service does **not** publish it. Admin `PATCH /api/providers/:id/status` is a separate flow (Part 9 / 11.4).
- Call logging can fail; the dialer still opens.
- Offline does **not** sync Mongo. It replays bundled 119/102 and the last cache.

Part 12 is the end-to-end map. Recite the picture top to bottom, then name the file on each box.

---

---

<a id="sec-16"></a>
## 16. Important Code

> 38 code sections the panel can open, with the question they will ask.

These are the sections a panel can reasonably open. Memorize **file + function + one sentence of why**. The model answers are spoken-length, not essays.

Study order: **1–15 auth/API/DB**, then **16–26 CRUD/directory**, then **27–38 mobile state/nav/search**, then **39–45 admin/provider/images/errors**.

Do not claim Axios, Redux, Cloudinary, Formik, or native `bcrypt`. The live stack is `fetch`, React context, Multer + Mongo `imageData`, HTML/`express-validator`, and `bcryptjs`.

---

### How to use each card

| Field | Meaning |
| --- | --- |
| File | Path from the repo |
| Function | Actual export / component name |
| Purpose | What it does in one line |
| Why it matters | Why the panel cares |
| Explanation | What the code actually does |
| Panel question | Likely viva prompt |
| Model answer | What you should say |

---

### Authentication

#### 13.1 JWT minting — no session timer

- **File:** `backend/controllers/authController.js`
- **Function:** `generateToken`, `generateResetToken`
- **Purpose:** Turn a verified user into a JWT, or a 10-minute password-reset JWT.
- **Why it matters:** This is why login password success is **not** a session.
- **Explanation:** `generateToken` is `jwt.sign({ id, role }, JWT_SECRET)` with **no `expiresIn`**. `generateResetToken` adds `{ purpose: 'reset' }` and `expiresIn: '10m'`. Session JWTs live until the client deletes them. There is no logout blacklist.
- **Panel question:** Does the login JWT expire?
- **Model answer:** The session JWT has no `expiresIn`. Only the password-reset JWT expires in 10 minutes. Logout is client-side: we delete `bashper.token` / `ec_auth_token` / `bk_admin_token`. The server does not keep a token blacklist.

#### 13.2 JWT gate and roles

- **File:** `backend/middleware/authMiddleware.js`
- **Function:** `authenticate`, `authorizeRoles`, `optionalAuthenticate`
- **Purpose:** Attach `req.user` from Mongo, then allow or forbid by role.
- **Why it matters:** Directory GETs need a beneficiary JWT. Provider CRUD checks role **and** owner. Calls can be guest.
- **Explanation:** `authenticate` reads `Bearer`, `jwt.verify`, then `User.findById(payload.id).select('-password')`. If the user was deleted, 401. `authorizeRoles` uses **`req.user.role` from Mongo**, not only the JWT claim. `optionalAuthenticate` swallows bad tokens so `POST /api/calls` still works. **`authenticate` does not re-check `suspended`.** Suspended is enforced at login / OTP / Google.
- **Panel question:** If I change a user’s role in Mongo, does the old JWT still work?
- **Model answer:** `jwt.verify` only proves the signature. Role checks use `req.user.role` loaded from Mongo, so a changed role is picked up on the next authenticated request. A deleted user fails `findById` and gets 401. A suspended user can still use an existing JWT until they log in again — that is a known limitation.

#### 13.3 User document and password hash

- **File:** `backend/models/User.js`
- **Function:** `userSchema.pre('save')` `hashPassword`, `comparePassword`, `ensureEmailRoleIndex`
- **Purpose:** Store accounts; hash passwords; allow the same email on mobile and provider.
- **Why it matters:** Three roles, compound unique `{ email, role }`.
- **Explanation:** Roles are `beneficiary` / `provider` / `admin`. Password is hashed with **bcryptjs salt 8** only when modified. `comparePassword` returns false if there is no password (Google-only). Unique indexes are `{ email, role }` and sparse `{ googleId, role }`. Startup drops a leftover unique `email_1` so one person can have a mobile account and a provider account.
- **Panel question:** Can I use the same Gmail on the app and the provider site?
- **Model answer:** Yes. Uniqueness is `(email, role)`, not email alone. Mobile looks up `role: beneficiary`. The provider site looks up `role: provider`. They are two User rows.

#### 13.4 OTP records

- **File:** `backend/models/EmailOtp.js` plus `issueOtp` in `authController.js`
- **Function:** `EmailOtp` model, `issueOtp`, `hashOtp`
- **Purpose:** Store a hashed 6-digit code for 10 minutes, max 5 attempts.
- **Why it matters:** Register, login, and reset all go through this. The plaintext code is emailed, never stored.
- **Explanation:** `hashOtp` is SHA-256 hex. `issueOtp` deletes old codes for that email/purpose/role, creates `EmailOtp`, then `sendOtpEmail`. TTL 10 minutes (`OTP_TTL_MS`). Mongo TTL index on `expiresAt`. There is **no Mongoose ref** to User — match is email + purpose + role.
- **Panel question:** Why hash the OTP if it is only 6 digits?
- **Model answer:** So a database dump does not show usable codes. We still rate-limit attempts (`otpLimiter` + `attempts >= 5`). The hash is SHA-256, not bcrypt, because we need a fast compare on every verify.

#### 13.5 Registration without a session

- **File:** `backend/controllers/authController.js`
- **Function:** `registerUser`
- **Purpose:** Create a pending user and send OTP. Never return a JWT here.
- **Why it matters:** Admin cannot self-register. Citizens and providers must verify email.
- **Explanation:** Validators require name, Afghan phone regex, password min 8, role `provider` or `beneficiary`. `role === 'admin'` → 403. Existing unverified same-role user gets a new OTP (200). Otherwise `User.create` with `status: 'pending'`, `emailVerified: false`. If mail fails, the new user is deleted. Response: `{ requiresOtp: true, purpose: 'register' }`.
- **Panel question:** After signup, is the user logged in?
- **Model answer:** No. The API returns `requiresOtp`. The app opens `OtpScreen`. Only `verifyOtp` sets `emailVerified`, `status: 'active'`, and returns `{ token, user }`.

#### 13.6 Password login still requires OTP

- **File:** `backend/controllers/authController.js`
- **Function:** `loginUser`, `findUserForLogin`
- **Purpose:** Check email/role/password, then send a login OTP.
- **Why it matters:** All three apps share this. Role in the body picks the User row.
- **Explanation:** `normalizeRole` then `findUserForLogin`. Google-only accounts (googleId, no password) get 400. `comparePassword` failure → 401. `status === 'suspended'` → 403. Then `issueOtp` purpose `login`. **No JWT in this response.**
- **Panel question:** Why send email after a correct password?
- **Model answer:** Extra factor for an emergency-contacts app. The password proves the account; the OTP proves the inbox. Admin, provider, and beneficiary all use this. The session starts only in `verifyOtp`.

#### 13.7 OTP consume and JWT

- **File:** `backend/controllers/authController.js`
- **Function:** `verifyOtp`
- **Purpose:** Check the code, activate the user, return the session JWT (or a reset token).
- **Why it matters:** This is the only place a normal session is created for email/password.
- **Explanation:** `otpLimiter` then `findOtpDoc`. Expired → delete, 400. `attempts >= 5` → 429. Wrong hash → increment attempts, 400. Purpose `reset` returns `resetToken` (10 min) and **does not log in**. Purpose `register`/`login` sets `emailVerified`, `active`, `lastLoginAt`, deletes OTPs, `generateToken`.
- **Panel question:** What if I submit the OTP on the wrong app?
- **Model answer:** The body includes `role`. We load the User for that role. Mobile then rejects `user.role !== 'beneficiary'`. Provider Otp.jsx rejects non-provider. Admin `completeOtp` rejects non-admin. Same API, three gates.

#### 13.8 CSRF on writes

- **File:** `backend/middleware/csrf.js`
- **Function:** `csrfProtection`, `getCsrfToken`, `issueCsrfToken`
- **Purpose:** HMAC token, 2 hours, required on POST/PUT/PATCH/DELETE.
- **Why it matters:** Extra write protection for the browser admin and provider sites.
- **Explanation:** Token is `payload.signature` HMAC-SHA256 of `{ n, exp }`. GET `/api/csrf-token` is public (rate-limited). `csrfProtection` skips GET/HEAD/OPTIONS. Bad token → 403 `{ code: 'CSRF' }`. Clients retry **once** after clearing the cached token.
- **Panel question:** Why CSRF if you already use JWT in Authorization?
- **Model answer:** JWT in a header is not sent automatically by a foreign site, so CSRF is extra defense for the browser apps. We still require it on every write. GETs skip it so directory reads stay simple.

#### 13.9 Admin bootstrap

- **File:** `backend/utils/ensureAdminUser.js`
- **Function:** `ensureAdminUser`
- **Purpose:** Create or migrate the single admin user from env. Never expose `/register` for admin.
- **Why it matters:** Explains why there is no admin signup page.
- **Explanation:** Needs `ADMIN_EMAIL` and `ADMIN_PASSWORD`. If no admin exists, `User.create`. If an admin exists, it can migrate email/name/phone but **does not reset the password from .env**. Called from `index.js` `startServer`.
- **Panel question:** How did the admin account get into the database?
- **Model answer:** `ensureAdminUser` runs at API boot. First install seeds from `ADMIN_EMAIL` / `ADMIN_PASSWORD`. After that, password changes go through forgot-password OTP, not by editing `.env`.

#### 13.10 Google: native vs web PKCE

- **File:** `backend/controllers/authController.js`, `backend/utils/googleOAuth.js`, `mobileProject/src/services/googleNative.ts`
- **Function:** `loginWithGoogle`, `upsertGoogleUser`, `startGoogleLogin`, `getGoogleTicket`, `signInWithGoogleNative`
- **Purpose:** Android uses a Google ID token. Admin/provider sites use PKCE tickets so the static site never holds `GOOGLE_CLIENT_SECRET`.
- **Why it matters:** Two different Google paths, one User upsert.
- **Explanation:** Mobile custom build: `signInWithGoogleNative` → ID token → `POST /api/auth/google`. Expo Go throws `needs-native-build`. Web: `POST /api/auth/google/start` stores an in-memory ticket, Google redirects to `/api/auth/google/callback`, the SPA polls `/api/auth/google/ticket/:id`. `upsertGoogleUser`: beneficiary may auto-create; provider needs `allowCreate: true` (signup only); admin never auto-creates.
- **Panel question:** Why can Google signup create a provider but Google login cannot?
- **Model answer:** `allowCreate` is true for beneficiaries always, and for providers only when the signup page passes `allowCreate: true`. Login does not. That stops a random Google click on Login from creating a provider account.

---

### APIs and pipeline

#### 13.11 Express entry

- **File:** `backend/index.js`
- **Function:** `startServer`, middleware chain, route mounts
- **Purpose:** Bind `HOST`/`PORT`, connect Mongo, mount `/api/*`, serve images.
- **Why it matters:** Production Render binds `0.0.0.0:$PORT`.
- **Explanation:** Helmet, CORS (`CLIENT_URL` + localhost aliases), JSON 10mb, `apiLimiter`, `csrfProtection`, `writeLimiter`. `GET /uploads/:filename` **before** static files. Mounts: `/api/auth`, `/providers`, `/directory`, `/site`, `/policy`, `/critical-contacts`, `/users`, `/calls`. `GET /health`, `GET /api/csrf-token`. Then `notFound` / `errorHandler`.
- **Panel question:** What happens on a Render restart?
- **Model answer:** The process boots, `connectDb`, `ensureAdminUser`, policies, critical contacts. The uploads **folder** is empty (ephemeral disk). Photos still work because `imageData` is in Mongo and `serveProviderImage` reads that first.

#### 13.12 Auth / directory / provider route files

- **File:** `backend/routes/authRoutes.js`, `directoryRoutes.js`, `providerRoutes.js`, `callRoutes.js`
- **Function:** Express `router` exports
- **Purpose:** Map URL + method + middleware to one controller.
- **Why it matters:** This is the API map. Citizens never hit `GET /api/providers`.
- **Explanation:** Auth: public POSTs with `authLimiter`/`otpLimiter` + validators; `GET/PATCH /me` and `DELETE /delete` use `authenticate`. Directory: `/critical` and `/about` public; `/categories`, `/contacts`, `/contacts/:id`, `/districts` need JWT. Providers: list-all and `PATCH /:id/status` admin only; mine/CRUD `provider`+`admin` plus multer on POST/PUT. Calls: POST optional auth; GET admin.
- **Panel question:** Which URL does the phone use to list hospitals?
- **Model answer:** `GET /api/directory/contacts?category=hospital` with Bearer. Not `/api/providers`. Directory always filters `status: 'approved'`.

#### 13.13 Mobile `fetch` client

- **File:** `mobileProject/src/services/api.ts` (`auth.ts`, `calls.ts` import it)
- **Function:** `apiRequest`, `fetchContactsByCategory`, `searchContactsRemote`, `fetchCriticalContacts`
- **Purpose:** One HTTPS wrapper: timeout, CSRF, Bearer, JSON errors.
- **Why it matters:** There is no Axios.
- **Explanation:** Auth paths abort at 45s, others 60s. Writes call `GET /api/csrf-token` and send `X-CSRF-Token`. 403 `code: CSRF` retries once. 204 returns undefined. Directory helpers build query strings (`category`, `search`, `district`).
- **Panel question:** How does the app send the JWT?
- **Model answer:** `apiRequest(path, options, token)` sets `Authorization: Bearer ${token}`. The token is `bashper.token` from `AppContext`. Directory functions receive that token from `loadContacts` / `performSearch`.

#### 13.14 Admin 401 wipes session; provider does not

- **File:** `admin/src/api/http.js` vs `provider/src/api/http.js`
- **Function:** `apiRequest`, `broadcastAuthReset`
- **Purpose:** Same fetch+CSRF pattern; admin logs out on 401.
- **Why it matters:** Known product difference.
- **Explanation:** Admin 401 → `clearSession` + `bk-auth-expired` event → `AuthContext` sets session null → `ProtectedRoute` sends you to login. Provider `http.js` throws on 401 and **keeps** `ec_auth_token`. Vite: admin proxies `/api` on 5175; provider calls `localhost:4000` or Render directly.
- **Panel question:** Why does the admin panel kick me out and the provider site does not?
- **Model answer:** Only the admin client treats 401 as “session dead” and broadcasts a reset. The provider client leaves the token in localStorage so a single failed call does not dump the dashboard. Both still send Bearer and CSRF.

#### 13.15 Rate limits and 404/500

- **File:** `backend/middleware/rateLimit.js`, `backend/middleware/errorMiddleware.js`
- **Function:** `apiLimiter`, `authLimiter`, `otpLimiter`, `writeLimiter`, `csrfTokenLimiter`, `notFound`, `errorHandler`
- **Purpose:** Cap abuse; turn unmatched routes and thrown errors into JSON.
- **Why it matters:** Defense of “how do you handle errors / brute force?”
- **Explanation:** 15-minute windows: 400 API, 20 auth, 12 OTP, 80 writes, 80 CSRF token. Controllers mostly `try/catch` and `res.status(500).json({ message })` themselves. `notFound` is 404 `Route not found`. `errorHandler` is the Express 4-arg fallback.
- **Panel question:** What if someone hammers login?
- **Model answer:** `authLimiter` is 20 POSTs / 15 minutes per IP, then “Too many sign-in attempts.” OTP has its own 12 / 15 minutes. Wrong codes also increment `EmailOtp.attempts` until 5.

---

### Database

#### 13.16 Mongo connection

- **File:** `backend/config/db.js`
- **Function:** `connectDb`
- **Purpose:** `mongoose.connect(MONGO_URI, { autoIndex: true })`.
- **Why it matters:** No DB, no API. `startServer` exits on failure.
- **Explanation:** Logs the host. On error, `process.exit(1)`. Indexes are defined on the schemas (User compound unique, ProviderProfile status+serviceType, EmailOtp TTL).
- **Panel question:** Do you use SQL?
- **Model answer:** No. MongoDB through Mongoose 8. Seven collections. We do not use `populate()`. Owner and caller are ObjectId refs we sometimes compare as strings.

#### 13.17 Listing schema

- **File:** `backend/models/ProviderProfile.js`
- **Function:** `providerSchema` / model `ProviderProfile`
- **Purpose:** One document per hospital, pharmacy, NGO, etc.
- **Why it matters:** This **is** the directory. `serviceType` is the category slug.
- **Explanation:** Required `owner` → User. `serviceType` enum from `SERVICE_TYPES`. `status` pending/approved/rejected default pending. `imageData` Buffer `select: false` so list APIs never send the photo bytes. `toJSON` deletes `imageData`. Indexes on status+serviceType and district+status.
- **Panel question:** Are hospitals a separate table?
- **Model answer:** No. A hospital is `ProviderProfile` with `serviceType: 'hospital'` and `status: 'approved'`. Pharmacy is `'pharmacy'`. Same model, same CRUD.

#### 13.18 Call log schema

- **File:** `backend/models/CallEvent.js`
- **Function:** `CallEvent` model
- **Purpose:** Optional telemetry when someone taps Call.
- **Why it matters:** Admin `Calls.jsx` reads this. The dialer does not depend on it.
- **Explanation:** `caller` ObjectId optional. `contactId` is a **String**, not a ref (critical ids are not ObjectIds). `source` directory/critical/unknown. `serviceType` includes `'unknown'`.
- **Panel question:** Is this a call-center system?
- **Model answer:** No. We record that a tap happened (`calledAt`, number, service name). We do not place the call on the server. The phone OS dialer places it via `tel:`.

---

### CRUD and directory business rules

#### 13.19 Directory filter builder

- **File:** `backend/controllers/directoryController.js`
- **Function:** `buildDirectoryFilters`, `listDirectoryContacts`, `toEmergencyContact`, `mergeCriticalContacts`
- **Purpose:** Approved listings + hotlines, shaped for the mobile `EmergencyContact` type.
- **Why it matters:** Search, category, and district all enter here.
- **Explanation:** Always `{ status: 'approved' }`. Category → `serviceType`. District → `$or` regex on `district` and `location`. Search → `$or` regex on name, local name, description, location, district, phone. Then `find().limit(100/200)`, map `toEmergencyContact`, merge critical rows, extra `contactMatchesSearch`.
- **Panel question:** Why can’t I see a clinic I just submitted?
- **Model answer:** `buildDirectoryFilters` always adds `status: 'approved'`. Create sets `pending`. After admin `reviewProviderStatus` sets `approved`, the next directory GET includes it.

#### 13.20 Create listing

- **File:** `backend/controllers/providerController.js`
- **Function:** `createProviderProfile`, `applyUploadedImage`
- **Purpose:** Insert a pending listing owned by `req.user.id`.
- **Why it matters:** Core provider write path.
- **Explanation:** Provider status is forced `pending`. Admin may pass `approved`. `applyUploadedImage` copies multer buffer into `imageData` / `imageUrl`. 201 `serializeProvider` (absolute `imageUrl`, no buffer).
- **Panel question:** Can a provider publish immediately?
- **Model answer:** No. For `requesterRole !== 'admin'`, `initialStatus` is `'pending'`. The body cannot override that.

#### 13.21 Read/update/delete with ownership

- **File:** `backend/controllers/providerController.js`
- **Function:** `getProviderById`, `updateProvider`, `deleteProvider`, `getMyProviders`
- **Purpose:** A provider only touches their own rows. Admin can touch all.
- **Why it matters:** IDOR defense.
- **Explanation:** `getMyProviders` sets `filters.owner = req.user.id`. `getProviderById` / update / delete compare `provider.owner` to `req.user.id` unless admin → 403. Update `$set` fields; **does not change status**. `removeImage === 'true'` `$unset`s `imageData`. Delete unlinks disk file then `deleteOne`.
- **Panel question:** Can provider A edit provider B’s hospital?
- **Model answer:** No. `updateProvider` returns 403 unless `owner` matches or the caller is admin. The provider UI only lists `/mine`.

#### 13.22 Admin approve

- **File:** `backend/controllers/providerController.js` + `admin/src/pages/Providers.jsx`
- **Function:** `reviewProviderStatus` / client `reviewProviderStatus`
- **Purpose:** pending → approved (or rejected). This is the publish switch.
- **Why it matters:** Connects provider portal to the citizen directory.
- **Explanation:** `PATCH /api/providers/:id/status` `authorizeRoles('admin')`. Body `status` in approved/rejected/pending. Sets `lastVerifiedAt` when approved. Admin UI calls this; provider `api/providers.js` exports it but **pages never use it**.
- **Panel question:** Who can approve a pharmacy?
- **Model answer:** Only an admin JWT hitting `PATCH /api/providers/:id/status`. The provider website has no approve button.

#### 13.23 Express-validator on listings

- **File:** `backend/routes/providerRoutes.js`
- **Function:** `providerValidation` array, `handleUpload`
- **Purpose:** Server-side form rules + 5 MB image cap.
- **Why it matters:** HTML `required` is not enough.
- **Explanation:** `organizationName` not empty, `serviceType` `isIn(SERVICE_TYPES)`, phone `/^[+\d][\d\s()-]{6,18}$/`, `district` `isIn(KANDAHAR_DISTRICTS)` if sent, email optional. `handleUpload` wraps `upload.single('image')` and maps `LIMIT_FILE_SIZE` to 400.
- **Panel question:** Where is validation — client or server?
- **Model answer:** Both. AddContact uses HTML required and `validateProviderImage`. The API repeats the rules with express-validator. If someone bypasses the form, the server still rejects bad `serviceType` or district.

---

### State, navigation, forms

#### 13.24 App-wide mobile state

- **File:** `mobileProject/src/context/AppContext.tsx`
- **Function:** `AppProvider` — especially `hydrate`, `persistAuthState`, `login`, `register`, `verifyEmailOtp`, `loadContacts`, `performSearch`, `callContact`, `toggleFavorite`, `setSelectedDistrict`
- **Purpose:** Single React context instead of Redux.
- **Why it matters:** Almost every screen reads this.
- **Explanation:** Boot `hydrate` restores token, user, cache, language, district, favorites. Auth writes `bashper.token`. Directory writes `contactsByCategory` + AsyncStorage. Search writes `searchResults`. Favorites are **local** (`bashper.favorites.{userId}`). `isOffline` flips in `loadContacts` / `performSearch` catch.
- **Panel question:** Where is global state stored?
- **Model answer:** In `AppContext`, not Redux. Durable pieces are AsyncStorage keys under `bashper.*`. The JWT is `bashper.token`. Favorites never hit the API.

#### 13.25 Expo Router shell

- **File:** `mobileProject/app/_layout.tsx`, `mobileProject/src/navigation/AppNavigator.tsx`, `BottomTabNavigator.tsx`
- **Function:** `RootShell`, `AppNavigator`, `BottomTabNavigator`
- **Purpose:** File-based routes wrapping the `src/screens` UI.
- **Why it matters:** Navigation is Expo Router, not a custom React Navigation container only.
- **Explanation:** `_layout.tsx` wraps `AppProvider` then `AppNavigator`. Stack: `(tabs)`, `category/[type]`, `contact/[id]`, auth modals. Tabs: home, search, favorites, profile. Screens live in `src/screens` and are imported by the `app/` route files.
- **Panel question:** How does tapping Hospitals open the list?
- **Model answer:** `HomeScreen` `router.push(/category/${slug})`. Expo Router opens `category/[type]`, which renders `CategoryScreen` with that slug, then `loadContacts(slug)`.

#### 13.26 Directory login wall

- **File:** `mobileProject/src/components/DirectoryAuthGate.tsx`
- **Function:** `DirectoryAuthGate`
- **Purpose:** Replace the category grid / search list when `user` is null.
- **Why it matters:** Hotlines stay public; the directory does not.
- **Explanation:** Copy + buttons to `/auth/login` and `/auth/signup`. Used by Home (grid), Category, Search, Favorites. SOS tiles on Home still render for guests.
- **Panel question:** Why must I log in to see hospitals but 119 works?
- **Model answer:** Directory GETs require JWT (`authenticate`). Critical 119/102 are bundled in the app and also on public `GET /api/directory/critical`. The gate is a UX for that API rule, not a second security system.

#### 13.27 Signup form (client)

- **File:** `mobileProject/src/screens/SignupScreen.tsx`
- **Function:** `SignupScreen` `handleSubmit`
- **Purpose:** Validate, then `register({ role: 'beneficiary' })`.
- **Why it matters:** First client-side gate before the API.
- **Explanation:** Name, email `@`, `isValidAfghanPhone`, password length ≥ 8, legal checkbox. Then `register`. `requiresOtp` → `/auth/otp`. Else replace to profile (should not happen in the live API). Errors via `AppDialog`.
- **Panel question:** Is the consent checkbox stored?
- **Model answer:** No. It is client-only. The API does not save a consent field. Google signup is gated in the UI the same way.

#### 13.28 Search UI

- **File:** `mobileProject/src/screens/SearchScreen.tsx`
- **Function:** `SearchScreen` + `performSearch`
- **Purpose:** Debounced remote search, cache fallback.
- **Why it matters:** Home `SearchBar` only **navigates** here; it does not search.
- **Explanation:** `useEffect` on `query`: under 2 chars clears; else 300 ms debounce `performSearch`. Guest → `DirectoryAuthGate`. Pull-to-refresh. Results `FlashList` of `ContactCard`.
- **Panel question:** Does search work offline?
- **Model answer:** If the GET fails, `performSearch` sets `isOffline` and runs `filterContactsByQuery` on cached contacts plus critical lines. Without a token, results stay empty.

#### 13.29 District filter UI

- **File:** `mobileProject/src/screens/CategoryScreen.tsx` + `mobileProject/src/utils/helpers.ts`
- **Function:** `CategoryScreen`, `setSelectedDistrict`, `filterContactsByDistrict`, `sortContactsByLocation`, `requestLocation`
- **Purpose:** Kandahar chips + optional GPS sort. No map, no province picker.
- **Why it matters:** Location story for the viva.
- **Explanation:** Chips from hardcoded `KANDAHAR_DISTRICTS` (not `GET /directory/districts`). Changing district refetches `loadContacts(..., true)` with `?district=`. Client also filters; `isCritical` always passes. `requestLocation` uses `expo-location` reverse geocode → `userDistrict` for sort.
- **Panel question:** How do you filter by province?
- **Model answer:** We don’t. The product is Kandahar-only. Filtering is district chips plus optional GPS sort, not a map and not a province dropdown.

#### 13.30 Call button

- **File:** `mobileProject/src/context/AppContext.tsx`, `mobileProject/src/services/calls.ts`, `mobileProject/src/utils/helpers.ts`
- **Function:** `callContact`, `reportCallEvent`, `openDialer`
- **Purpose:** Log then open the native dialer.
- **Why it matters:** The product’s emergency action.
- **Explanation:** `reportCallEvent` POSTs `/api/calls` with `.catch(() => {})`. Then `Linking.openURL('tel:')`. Guest still calls; `optionalAuthenticate` leaves `caller` null.
- **Panel question:** What if the API is down when I tap Call?
- **Model answer:** The POST is fire-and-forget. `openDialer` still runs. The user can call 119 with no internet. Admin simply will not see a `CallEvent` row.

#### 13.31 Admin route lock

- **File:** `admin/src/components/auth/ProtectedRoute.jsx`, `admin/src/context/AuthContext.jsx`, `admin/src/App.jsx`
- **Function:** `ProtectedRoute`, `completeOtp`, `login`
- **Purpose:** Only `role === 'admin'` sees the dashboard. OTP must commit state before navigate.
- **Why it matters:** Admin security UX.
- **Explanation:** `ProtectedRoute` redirects to `/login` if no token or role ≠ admin. `completeOtp` calls `verifyOtp`, rejects non-admin, `persistSession`, **`flushSync`** so the next render already has the session. `App.jsx` wraps `DashboardLayout` in that route.
- **Panel question:** Why `flushSync`?
- **Model answer:** React 18 batches `setSession`. Without `flushSync`, `navigate` can run while `ProtectedRoute` still sees the old empty session and bounce back to login. We force the session commit first.

#### 13.32 Provider routes are open; pages check login

- **File:** `provider/src/App.jsx`, `provider/src/context/AuthContext.jsx`, `provider/src/pages/Home.jsx`
- **Function:** `createBrowserRouter`, `persistSession`, `Home`
- **Purpose:** No `ProtectedRoute`. Each page shows a sign-in CTA if `!isAuthenticated`.
- **Why it matters:** Do not claim the provider site has the same guard as admin.
- **Explanation:** Data APIs still require provider JWT. UI `/addcontact` without login shows “Sign in required”. `persistSession` writes `ec_auth_token` with `flushSync`.
- **Panel question:** Is the provider website protected by a router guard?
- **Model answer:** No global `ProtectedRoute`. Security is the API (`authenticate` + `authorizeRoles('provider','admin')` + owner checks). The UI only hides forms and shows a login link.

#### 13.33 Provider create form

- **File:** `provider/src/pages/AddContact.jsx`, `provider/src/utils/providerForm.js`
- **Function:** `AddContact` `handleSubmit`, `buildProviderFormData`
- **Purpose:** Multipart listing create.
- **Why it matters:** User-submitted information lives here, not on mobile.
- **Explanation:** Controlled inputs + `SERVICE_TYPES` / `KANDAHAR_DISTRICTS` selects. `buildProviderFormData` appends trimmed fields and optional `image`. Success navigates to `/viewcontact/:id` after “await approval”.
- **Panel question:** Can a citizen submit a hospital from the app?
- **Model answer:** No. Only the provider website POSTs `/api/providers`. The mobile app is read + call + favorites.

---

### Images, errors, extras

#### 13.34 Client image check

- **File:** `provider/src/utils/imageValidation.js`
- **Function:** `validateProviderImage`
- **Purpose:** Mime + 5 MB before upload.
- **Why it matters:** Matches multer rules so the user sees an error before the network.
- **Explanation:** Allows jpeg/png/webp/gif/jfif. Size `MAX_IMAGE_BYTES = 5 * 1024 * 1024`. Failure clears the file input on Add/Edit.
- **Panel question:** Why both client and multer?
- **Model answer:** Client saves bandwidth and shows Pashto/Dari copy. Multer is the real limit if someone posts with curl.

#### 13.35 Store and serve photos

- **File:** `backend/middleware/uploadMiddleware.js`, `backend/controllers/mediaController.js`
- **Function:** `upload` (multer `memoryStorage`), `buildStoredImage`, `serveProviderImage`
- **Purpose:** Keep photos in Mongo so Render disk wipes do not delete them.
- **Why it matters:** Not Cloudinary.
- **Explanation:** Multer keeps the file in RAM. `buildStoredImage` makes `/uploads/<timestamp>.ext` + buffer. `serveProviderImage` looks up `imageData` with `select('+imageData')`, then falls back to disk. Cache-Control 1 day. Path traversal blocked via `path.basename`.
- **Panel question:** Where are images hosted?
- **Model answer:** In the `ProviderProfile` document as `imageData`. The URL is `/uploads/filename`. `GET /uploads/:filename` streams the buffer. The folder on Render is a cache, not the source of truth.

#### 13.36 Hotline sanitizer

- **File:** `mobileProject/src/utils/constants.ts` (plus `backend/data/criticalContacts.js` / `criticalContactsStore.js`)
- **Function:** `sanitizeCriticalContacts`, `CRITICAL_CONTACTS`, `ensureCriticalContacts`
- **Purpose:** Keep 119 police and 102 ambulance; strip old fire/112 rows.
- **Why it matters:** Offline SOS must stay correct even with stale cache.
- **Explanation:** Bundled array ships in the APK. Public GET `/api/directory/critical` can refresh `bashper.critical-contacts-v2`. Sanitizer drops anything that is not the live pair so old cached fire numbers cannot appear.
- **Panel question:** Does 119 need the internet?
- **Model answer:** No. `seedCriticalDirectory` paints SOS from `CRITICAL_CONTACTS` at boot. Network only refreshes the copy. The call is `tel:119`.

#### 13.37 Account delete

- **File:** `backend/controllers/authController.js`
- **Function:** `deleteAccount`
- **Purpose:** Delete the User, OTPs, and every owned listing + disk image.
- **Why it matters:** Play Store / privacy story. Provider Profile and mobile Profile both call `DELETE /api/auth/delete`.
- **Explanation:** `ProviderProfile.find({ owner })`, `deleteUploadedFile`, `deleteMany`, `deleteOtpsForUser`, `user.deleteOne()`. Admin Users page uses `deleteMobileUser` which only deletes **beneficiary** users.
- **Panel question:** What is deleted when I delete my account?
- **Model answer:** The User row, all EmailOtps for that email/role, and every ProviderProfile I own, including photo files. Call events are not cascade-deleted; they may keep a dangling caller id.

#### 13.38 Client helpers for search/filter/call

- **File:** `mobileProject/src/utils/helpers.ts`
- **Function:** `filterContactsByQuery`, `filterContactsByDistrict`, `sortContactsByLocation`, `openDialer`, `openSMS`, `resolveImageUrl`
- **Purpose:** Offline search, district chips, dialer, image URL rewrite.
- **Why it matters:** Complements the API filters when the network fails.
- **Explanation:** Query matches name, local name, phones, location, district labels. District filter always keeps `isCritical`. `resolveImageUrl` rewrites `/uploads/` to `API_BASE_URL`.
- **Panel question:** Is search only on the server?
- **Model answer:** Online: Mongo `$regex` in `buildDirectoryFilters`. Offline or empty remote: these helpers scan the cached arrays. Both exist.

---

### 13.39 One-page cheat sheet (memorize this)

| # | File | Function | Say this |
| --- | --- | --- | --- |
| 1 | `authController.js` | `generateToken` | Session JWT has no expiry; reset JWT is 10 min |
| 2 | `authMiddleware.js` | `authenticate` | Bearer → Mongo user; roles from DB not only JWT |
| 3 | `User.js` | `hashPassword` | bcryptjs 8; unique `(email, role)` |
| 4 | `EmailOtp.js` / `issueOtp` | SHA-256, 10 min, 5 tries | OTP never stored in plaintext |
| 5 | `registerUser` | Pending user, no JWT | OTP then session |
| 6 | `loginUser` | Password then OTP, no JWT | All three apps |
| 7 | `verifyOtp` | Only then JWT | Reset path returns resetToken instead |
| 8 | `csrf.js` | HMAC 2 h on writes | GET directory skips CSRF |
| 9 | `ensureAdminUser.js` | Admin is seeded, not registered | No admin signup |
| 10 | `upsertGoogleUser` | PKCE on web; ID token on Android | Provider create only on signup |
| 11 | `index.js` | Helmet→CORS→limit→CSRF→routes | Render `0.0.0.0:$PORT` |
| 12 | `directoryRoutes.js` | Citizens use `/directory`, not `/providers` | JWT on contacts GET |
| 13 | `api.ts` `apiRequest` | fetch + CSRF + timeout | Not Axios |
| 14 | `admin http.js` | 401 clears session | Provider http.js does not |
| 15 | `db.js` | mongoose.connect(MONGO_URI) | Seven collections |
| 16 | `ProviderProfile.js` | One model, eight `serviceType` slugs | Not eight products |
| 17 | `buildDirectoryFilters` | Always `status: 'approved'` | Pending is invisible |
| 18 | `createProviderProfile` | Forced pending | Admin may approve on create |
| 19 | `updateProvider` | Owner 403; status unchanged | Edit does not unpublish |
| 20 | `reviewProviderStatus` | Admin publish switch | Provider pages unused export |
| 21 | `AppContext.tsx` | All mobile state | Not Redux |
| 22 | `AppNavigator.tsx` | Expo Router stack + tabs | Screens in `src/screens` |
| 23 | `DirectoryAuthGate` | Directory needs login; SOS does not | 119 public |
| 24 | `SearchScreen` / `performSearch` | Debounce 300; JWT GET `?search=` | Cache fallback |
| 25 | `CategoryScreen` | Kandahar chips, no map | Districts hardcoded |
| 26 | `callContact` | POST optional; `tel:` required | Call still happens if POST fails |
| 27 | `ProtectedRoute` + `flushSync` | Admin only | OTP then Pulse |
| 28 | `provider App.jsx` | No ProtectedRoute | API still enforces JWT |
| 29 | `AddContact.jsx` | Multipart create | Not on mobile |
| 30 | `serveProviderImage` | Mongo buffer first | Not Cloudinary |

---

### 13.40 Likely “show me the code” requests

If they say **open authentication**, open `authController.js` `loginUser` then `verifyOtp`, and `authMiddleware.js` `authenticate`.

If they say **open the database**, open `User.js` and `ProviderProfile.js`.

If they say **open search**, open `directoryController.js` `buildDirectoryFilters` and `AppContext` `performSearch`.

If they say **open image upload**, open `uploadMiddleware.js` and `applyUploadedImage`.

If they say **open navigation**, open `AppNavigator.tsx` and `admin/src/App.jsx`.

Part 13 is the code-reading list. If you can explain these 38, you can defend the implementation.

---

---

<a id="sec-17"></a>
## 17. Security

> Implemented controls vs honest gaps (JWT expiry, suspend check, in-memory Google tickets).

Claims below are from live files. If a control is not in the source, it is listed under **Not implemented / could be improved**. Do not invent HTTPS-in-Express, token blacklists, encrypted AsyncStorage, magic-byte malware scanning, or Atlas Search.

---

### How to say this in one minute

**Implemented:** bcryptjs password hashes, OTP-before-JWT, Bearer JWT + Mongo role checks, owner checks on listings, Helmet + CORS allowlist in production, CSRF HMAC on writes, express-validator + multer mime/size, rate limits, env secrets, Mongoose (no raw string queries), `imageData` not returned on list APIs, admin not self-registering.

**Not implemented / gaps:** session JWT has no `expiresIn`, `authenticate` does not re-check `suspended`, no logout/blacklist, Google tickets are in-memory, directory `$regex` is not escaped, uploads are publicly fetchable by filename, CSP is off, OTP is SHA-256 not a slow hash, tokens sit in `localStorage` / AsyncStorage.

---

### Implemented

#### Password hashing

- **What:** `bcryptjs` salt rounds **8** in a `pre('save')` hook. `comparePassword` uses `bcrypt.compare`. Google-only users may have no password (`required()` if no `googleId`).
- **File:** `backend/models/User.js`
- **Functions:** `hashPassword`, `comparePassword`
- **Not native `bcrypt`.** Plaintext is never stored if the hook runs. Min length 8 is on the schema and on `authRoutes.js` validators.

#### Authentication

- Email/password: `loginUser` checks hash, **then** `issueOtp`. Session JWT is minted only in `verifyOtp`.
- Register: `User.create` pending; mail fail → `user.deleteOne()`; no JWT until OTP.
- Google Android: `verifyIdToken` against `GOOGLE_CLIENT_ID` / `GOOGLE_ANDROID_CLIENT_ID`.
- Google web: PKCE; `GOOGLE_CLIENT_SECRET` stays on the server; SPA polls a ticket.
- Bearer gate: `authenticate` → `jwt.verify` → `User.findById(payload.id).select('-password')`.
- Guest calls: `optionalAuthenticate` (invalid token does not 401).
- **Files:** `authController.js`, `authMiddleware.js`, `googleNative.ts`, `googleOAuth.js`

#### Authorization (RBAC)

- `authorizeRoles(...roles)` reads **`req.user.role` from Mongo**, not only the JWT claim.
- Directory GET: `authenticate` only (any logged-in role).
- Provider CRUD: `authorizeRoles('provider','admin')` **plus** `owner.toString() === req.user.id` (else 403).
- Admin-only: `GET /api/providers`, `PATCH /:id/status`, `/api/users`, `GET /api/calls`, `/api/critical-contacts`, policy/site PUT.
- UI: admin `ProtectedRoute` (`role === 'admin'`). Provider has **no** router guard; API still enforces.
- Admin **cannot** `POST /register` (`registerUser` 403 if `role === 'admin'`; seeded by `ensureAdminUser`).
- Listing visibility: directory `buildDirectoryFilters` always `{ status: 'approved' }`. Create forces `pending` for providers.
- **Files:** `authMiddleware.js`, `providerRoutes.js`, `providerController.js`, `directoryController.js`, `ProtectedRoute.jsx`

#### JWT

- Session: `jwt.sign({ id, role }, JWT_SECRET)` — **no `expiresIn`**.
- Reset: `jwt.sign({ id, email, purpose: 'reset' }, JWT_SECRET, { expiresIn: '10m' })`.
- Production: if `JWT_SECRET` missing or still `change-me-in-production`, `process.exit(1)`.
- Clients send `Authorization: Bearer`. Stored as `bashper.token`, `ec_auth_token`, `bk_admin_token`.
- **File:** `authController.js` `generateToken` / `generateResetToken`; `index.js` production check.

#### Environment variables

- Loaded with `dotenv` in `index.js`. `.env` is gitignored (root and `backend/.gitignore`). `.env.example` has placeholders, not live secrets.
- Used: `MONGO_URI`, `JWT_SECRET`, `CSRF_SECRET` (optional), `CLIENT_URL`, `ADMIN_*`, mail keys (`BREVO_API_KEY` / `RESEND_API_KEY` / Gmail), `OTP_DEV_MODE`, `PUBLIC_API_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_ANDROID_CLIENT_ID`, `PORT`/`HOST`/`NODE_ENV`.
- Clients: `EXPO_PUBLIC_API_URL`, `VITE_API_URL` (public API origin, not the JWT secret).
- `ensureAdminUser` does **not** reset an existing admin password from `.env`.

#### CORS

- Production: `origin: resolveCorsOrigin` against `CLIENT_URL` (comma list) plus localhost↔127.0.0.1 aliases.
- Missing `Origin` (native app) is **allowed**.
- Dev: `cors({ origin: true })` — reflects any Origin.
- `credentials: true`. Allowed headers: `Content-Type`, `Authorization`, `X-CSRF-Token`, `Accept`.
- **File:** `backend/index.js` `resolveCorsOrigin`

Also: **Helmet** with `contentSecurityPolicy: false` and `crossOriginResourcePolicy: 'cross-origin'` (so `/uploads` images load on other origins). Production `trust proxy` = 1 (Render). JSON `Cache-Control: no-store` except `/uploads`. ETag disabled.

#### CSRF (related API protection)

- HMAC-SHA256 token, 2 h TTL, `timingSafeEqual`.
- GET `/api/csrf-token` (rate-limited 80/15 min). Writes need `X-CSRF-Token`.
- Skipped: GET/HEAD/OPTIONS, `/api/csrf-token`, `/health`.
- Clients retry once on 403 `code: 'CSRF'`.
- **File:** `csrf.js`

#### Input validation

- **express-validator** on auth register/login/OTP/reset, provider POST/PUT, calls POST, critical-contact POST/PUT.
- Enums: `SERVICE_TYPES`, `KANDAHAR_DISTRICTS`, OTP purposes, roles.
- Phone regexes differ (register Afghan vs listing international-ish).
- Client: `SignupScreen` / `validateProviderImage` / HTML `required`.
- JSON body cap `10mb`; that is **not** the image cap.

#### MongoDB injection protection

- Queries go through **Mongoose** (`find`, `findOne`, `findById`), not concatenated JS strings to the shell.
- Login email is `email.trim().toLowerCase()` after `isEmail()` — operators like `{ $gt: "" }` fail validation / throw, they are not passed as query objects from a well-formed body.
- IDs for directory/provider use `findById` / 24-hex check (`getDirectoryContact`).
- **Not** a custom mongo-sanitize middleware. Protection is typed queries + validators + `typeof query.search === 'string'`.

`usersController` and `callController` **escape** regex (`escapeRegex`). `directoryController` and provider `buildFilters` pass search **unescaped** into `$regex` (see weaknesses).

#### File upload security

- Multer `memoryStorage`, **one file**, **5 MB**, mime allowlist jpeg/png/webp/gif/jfif, extension must match mime.
- Field name `image` only (`upload.single('image')`).
- `LIMIT_FILE_SIZE` → 400.
- Serve: `path.basename` must equal `params.filename` (blocks `../`). Regex on filename escaped.
- `imageData` `select: false`; `serializeProvider` / `toJSON` delete the buffer.
- Client repeats mime/size in `imageValidation.js`.
- **Files:** `uploadMiddleware.js`, `mediaController.js`

#### API protection (other)

| Control | Where | Numbers |
| --- | --- | --- |
| `apiLimiter` | all except OPTIONS/health | 400 / 15 min |
| `authLimiter` | login/register/google/forgot | 20 / 15 min |
| `otpLimiter` | verify/resend | 12 / 15 min |
| `writeLimiter` | non-GET | 80 / 15 min |
| OTP attempts | `EmailOtp.attempts` | 5 then 429 |
| OTP TTL | `OTP_TTL_MS` + Mongo TTL index | 10 min |
| OTP storage | `hashOtp` SHA-256 | plaintext not in DB |

Public (no JWT): `GET /api/directory/critical`, `/about`, policy/site GET, `/health`, `/api/csrf-token`, `GET /uploads/:filename`, `POST /api/auth/*` (except `/me` and `/delete`).

#### Sensitive data handling

| Data | How it is treated |
| --- | --- |
| Password | hashed; `authenticate` / `getCurrentUser` `.select('-password')`; `toUserResponse` omits it |
| OTP | SHA-256 `codeHash`; plaintext emailed (or printed if `OTP_DEV_MODE`) |
| JWT secret | env only; production refuse default |
| Google secret | server env; not in Vite apps |
| Photo bytes | Mongo `imageData`, not in list JSON |
| Call PII | `CallEvent` stores caller name/email/phone for **admin** `GET /api/calls` |
| `.env` | gitignored |
| Favorites | device only, not on server |

---

### Not implemented / could be improved

State these **out loud** if asked. They are real.

#### JWT and sessions

- **No `expiresIn` on session JWT.** Stolen Bearer works until the client deletes it or the User is deleted (`findById` fails → 401).
- **No refresh tokens.**
- **No `POST /logout` and no token blacklist.** Logout is `localStorage` / AsyncStorage only.
- **`authenticate` does not check `user.status === 'suspended'`.** Suspend is enforced at login / OTP / Google only. An old JWT still works.
- JWT `role` claim is not what `authorizeRoles` uses (Mongo is) — good — but a deleted-then-recreated id edge case is not specially handled.

#### Authorization / product gaps

- Directory GET is any authenticated role, not `authorizeRoles('beneficiary')`.
- Admin can `PATCH` status on **any** listing (including one they own as a provider User). Privileged by design.
- Provider website has **no `ProtectedRoute`**. Pages hide UI; the API is the real gate.
- Admin Users UI **cannot suspend**; only list/delete beneficiaries. No `PATCH /api/users/:id`.
- Edit listing does **not** reset `status` to pending — approved rows stay public after an edit.

#### CORS / browser

- **Dev CORS `origin: true`** allows any Origin locally.
- Production missing Origin is allowed (needed for mobile; also allows non-browser tools).
- **Helmet CSP is disabled** (`contentSecurityPolicy: false`). XSS on admin/provider can steal `bk_admin_token` / `ec_auth_token` from `localStorage`.
- CSRF on Bearer APIs is extra defense, not a substitute for XSS hardening.
- Tokens are **not** `httpOnly` cookies (by design: three clients, mobile cannot use admin cookies).

#### Uploads

- **No magic-byte / antivirus scan.** Mime + extension only; a renamed executable with `image/jpeg` could be stored (browser may not render it; it is still in Mongo).
- **`GET /uploads/:filename` is public** (no JWT). Guessable-ish names (`Date.now()-random.ext`), not unguessable UUIDs.
- Static `express.static('/uploads')` is mounted **after** `serveProviderImage` as disk fallback.
- GIF is allowed (possible large/animated files within 5 MB).

#### Mongo / search

- **Directory and provider admin search `$regex` are not `escapeRegex`d.** Special characters and ReDoS-shaped input are possible. Users/calls lists **do** escape.
- No `express-mongo-sanitize` / `helmet.mongoSanitize`.
- Search is not a text index; leading-wildcard regex will not use indexes well (availability more than security, but related).

#### OTP / mail / Google

- OTP is **SHA-256**, fast to brute-force offline if the DB leaks; mitigated by 10 min TTL, 5 attempts, `otpLimiter`. Not bcrypt.
- **`OTP_DEV_MODE=true` in production only warns** — it does not `exit`. Codes can print to Render logs.
- Google PKCE **tickets are an in-memory `Map`.** Restart or a second instance drops in-flight logins; not shared state.
- `CSRF_SECRET` falls back to `JWT_SECRET` then **`dev-csrf-secret`** if both missing (dev). Production requires JWT_SECRET so the last fallback should not apply if deploy checks run.

#### Sensitive data leftovers

- `User.password` is **not** `select: false` on the schema. Controllers remember `.select('-password')` / `toUserResponse`. A future `res.json(user)` would leak hashes.
- Admin call log returns **callerEmail / callerPhone**.
- Mobile JWT in **AsyncStorage** is not encrypted at rest (normal for RN; rooted device can read it).
- `GET /health` exposes `mailConfigured`, `mailTransport`, `otpDevMode` (useful for ops, slightly informative to attackers).
- Morgan `combined` in production logs request metadata (not body by default).

#### Missing controls (do not claim)

| Control | Status |
| --- | --- |
| HTTPS inside Express / HSTS custom config | Rely on **Render TLS**; Helmet default HSTS may apply behind `trust proxy`, CSP is off |
| 2FA app (TOTP) / SMS OTP | **Email OTP only** |
| WAF / captcha | No |
| Account lockout after N passwords | Only IP `authLimiter` + OTP attempt counter |
| Audit log of admin approves | Status change has `lastVerifiedAt`; no dedicated audit collection |
| Field-level encryption | No |
| Refresh rotation | No |
| Content-Security-Policy | **Explicitly false** |
| Pagination as abuse control | Caps only (200 / 300) |

---

### 16.1 Viva table (feature → file)

| Topic | Implemented in | Honest gap |
| --- | --- | --- |
| Password hashing | `User.js` bcryptjs 8 | Not argon2; not 12 rounds |
| Authentication | `loginUser` → OTP → `verifyOtp` | Session JWT never expires |
| Authorization | `authorizeRoles` + owner 403 | `authenticate` skips suspended |
| JWT | `{ id, role }` | No blacklist, no logout route |
| Env vars | `dotenv` + gitignore + prod JWT check | `OTP_DEV_MODE` not fatal in prod |
| CORS | allowlist in production | Dev reflects any origin |
| Validation | express-validator + multer | Directory regex unescaped |
| NoSQL injection | Mongoose + typed strings | No mongo-sanitize package |
| Uploads | mime, 5 MB, basename | Public GET, no magic bytes |
| RBAC | three roles, admin seed | Directory not beneficiary-only |
| API protection | Helmet, CSRF, 5 limiters | CSP off |
| Sensitive data | hash, omit password, hide `imageData` | Call log PII; tokens in storage |

---

### 16.2 Model answers

**“How do you hash passwords?”**  
bcryptjs, salt 8, `pre('save')` in `User.js`. We compare with `comparePassword`. We do not store plaintext.

**“How is the API protected?”**  
Helmet, CORS allowlist in production, JSON size limit, `apiLimiter`, CSRF on writes, `writeLimiter`, then per-route `authLimiter`/`otpLimiter`/`authenticate`/`authorizeRoles`/validators/multer.

**“Can a provider read another provider’s listing via the API?”**  
`getProviderById` returns 403 unless owner or admin. Citizens never use `/api/providers`; they use `/api/directory/contacts` which only returns **approved** rows.

**“What is the biggest security gap?”**  
Session JWT has no expiry, and `authenticate` does not re-check `suspended`. I would add `expiresIn`, refresh tokens, and a status check in `authenticate`.

Part 16 is the security brief. Implemented vs gap — never mix the two.

---

---

<a id="sec-18"></a>
## 18. Performance

> What is actually fast (`lean`, limits, debounce, FlashList) and what is not (no Redis, no Sharp).

This project is sized for **Kandahar listings**, not a national feed. Techniques below are from live code. Do not claim Redis, CDN image transforms, GraphQL DataLoader, SQL pagination UI, `React.lazy` route splitting on the websites, or gzip middleware — those packages are not in `backend/package.json`.

---

### One-minute summary

**Implemented:** Mongo indexes on the hot fields; directory `lean()` + `limit` (100/200); `imageData` excluded from list JSON; `Promise.all` on directory/about; client AsyncStorage cache; search debounce 300 ms; `FlashList` + `memo(ContactCard)`; timeouts, `AbortController`, fire-and-forget call POST; photo HTTP cache 1 day.

**Not implemented:** page/skip pagination UI; Redis; server image resize; website `React.lazy`; tab lazy-load (tabs are `lazy: false`); `compression` middleware; escaping directory `$regex` (also a perf/ReDoS issue).

---

### Pagination

**Not implemented as a UI.** There is no `page` / `skip` / “Load more” on mobile, admin, or provider.

**What exists instead — caps:**

| API | Default | Max | File / function |
| --- | --- | --- | --- |
| `GET /api/directory/contacts` | 100 | 200 (`MAX_LIMIT`) | `listDirectoryContacts` |
| `GET /api/directory/about` recent | 6 | 6 | `getAboutOverview` `.limit(6)` |
| `GET /api/calls` | 300 | 500 | `listCallEvents` |
| `GET /api/providers`, `/mine`, `GET /api/users` | **no limit** | all matching rows | `getProviders`, `getMyProviders`, `listMobileUsers` |

**Viva line:** “We cap the citizen directory and the call log. We do not paginate. Admin provider/user tables load the full filtered set.”

---

### Database indexes

**Implemented.** `connectDb` uses `autoIndex: true`.

| Model | Index | Why |
| --- | --- | --- |
| `User` | unique `{ email, role }`, unique sparse `{ googleId, role }` | login / Google upsert |
| `ProviderProfile` | `{ status, serviceType }`, `{ district, status }`, `{ imageUrl }` | directory + photo lookup |
| `CallEvent` | `caller`, `serviceType`, `calledAt`, compound `{ calledAt: -1, serviceType }` | admin call log |
| `EmailOtp` | `email`; `{ email, purpose, role }`; TTL `{ expiresAt }` `expireAfterSeconds: 0` | OTP lookup + auto-delete |
| `CriticalContact` | unique sparse `slug`; `{ category, sortOrder }` | hotlines |
| `Policy` / `SiteContact` | unique `key` | CMS get-by-key |

**Not an index:** directory `$regex` on name/phone/description — leading-wildcard regex **will not** use those indexes. Fine at current size; not Atlas Search.

---

### Efficient queries

**Implemented**

- Directory list: `ProviderProfile.find(filters).sort({ updatedAt: -1 }).limit(limit).lean()` plus `listCriticalContactsFromDb()` in **`Promise.all`** (`listDirectoryContacts`).
- About: **`Promise.all`** of three aggregations + `.select(...)` + `.lean()` + `.limit(6)` (`getAboutOverview`).
- Auth: `User.findById(...).select('-password')`.
- Photos: `imageData` `select: false` so list/detail JSON does not ship buffers; serve path `select('+imageData')`.
- `getDirectoryContact` uses `.lean()` for approved rows.
- No `.populate()` (avoids extra joins we do not need).

**Not implemented / weaker**

- `getProviders` / `getMyProviders` / `listMobileUsers` / `listCallEvents`: **no `.lean()`**, no field `select` except users omit password, **no skip**.
- Directory search `$regex` unescaped, case-insensitive, several fields — CPU-heavy if the collection grows.
- `authenticate` hits Mongo on **every** protected request (`findById`). No user cache.

---

### Image optimization

**Implemented**

- List APIs return `imageUrl` only, not `imageData`.
- `GET /uploads/:filename`: `Cache-Control: public, max-age=86400` (1 day). JSON APIs are `no-store`.
- Upload cap **5 MB**, one file, mime allowlist (also limits RAM/disk).
- Client `validateProviderImage` avoids sending oversized files.

**Not implemented**

- No Sharp / ImageMagick / Netlify Image CDN / Cloudinary transforms.
- No thumbnail vs full-size. RN `<Image>` loads the stored file as-is.
- Multer `memoryStorage` keeps the whole file in RAM during the request.
- GIF allowed (can be large/animated within 5 MB).

**Viva line:** “We optimize by not sending the buffer on list endpoints and by caching the GET for a day. We do not resize images on the server.”

---

### Lazy loading

**Mostly not.** Do not say “we lazy-load screens.”

| Place | Actual setting |
| --- | --- |
| Mobile tabs | `lazy: false`, `detachInactiveScreens={false}` — **all four tabs mount** (`BottomTabNavigator.tsx`) |
| Admin `App.jsx` | static `import` of every page |
| Provider `App.jsx` | static `import` of every page — **no `React.lazy`** |
| `ContactCard` | `memo(ContactCard)` — re-render skip, not lazy load |
| Lists | `@shopify/flash-list` recycles rows (Category, Search) — **windowing**, which is the real list optimization |

Expo Router file routes can still split native bundles; the JS websites do not use lazy route components.

---

### Caching

**Implemented (client + photo HTTP)**

| Cache | Key / header | Code |
| --- | --- | --- |
| Directory lists | AsyncStorage `bashper.contacts-cache` | `persistContacts` / `hydrate` |
| Hotlines | `bashper.critical-contacts-v2` + APK `CRITICAL_CONTACTS` | `refreshCritical`, `seedCriticalDirectory` |
| Session | `bashper.token` / user JSON | `persistAuthState` (written **off** the OTP critical path) |
| District chip | `bashper.district-filter` | `setSelectedDistrict` |
| In-memory CSRF | module `csrfToken` | `api.ts` / admin+provider `http.js` |
| Photo CDN-style | `max-age=86400` | `serveProviderImage` |
| `loadContacts` | skip network if `cached && !force` | `AppContext` |

**Deliberately not cached**

- API JSON: `Cache-Control: no-store` and `app.disable('etag')` so approved listings are not stuck as HTTP 304.
- No Redis, no in-memory directory cache on the server.

Favorites are local storage, not a cache of the API.

---

### API optimization

**Implemented**

- One directory GET returns merged approved listings + critical rows (fewer round trips than two sequential waits — they still run in parallel).
- About totals computed in one handler with aggregations, not N count queries in a loop on the client.
- `toEmergencyContact` / `serializeProvider` / `toUserResponse` send small DTOs.
- Call log POST is **not** on the critical path of the dialer.

**Not implemented**

- No GraphQL, no batching beyond `Promise.all` in two controllers.
- No HTTP/2 push, no `compression` npm middleware (Render may gzip at the proxy; we do not configure it).
- Admin health poll every **45 s** (`Sidebar.jsx`) — extra traffic, tiny.

---

### Network handling

**Implemented** (this is the real “poor internet” story)

| Technique | Where |
| --- | --- |
| Abort 45 s auth / 60 s other | `mobileProject/src/services/api.ts` `apiRequest` |
| `AbortController` on filter refetch | admin Users/Providers/Calls, provider About/Profile, etc. |
| Search debounce **300 ms**, ≥ 2 characters | `SearchScreen.tsx` |
| CSRF in-memory + one retry | all three `apiRequest`s |
| Fire-and-forget `POST /api/calls` | `callContact` `.catch(() => {})` |
| Offline fallback | `loadContacts` / `performSearch` catch → cache + 119/102 |
| `isOffline` badge | `AppContext` |
| Pull-to-refresh | `usePullToRefresh` |
| Persist JWT off OTP navigation path | `persistAuthState` comment in `AppContext` |

**Not implemented:** service worker, prefetch of all categories at login (only `fetchCategories` after auth), request coalescing library.

---

### Rendering optimization

**Implemented**

- `FlashList` on `CategoryScreen` and `SearchScreen` (recycles cells).
- `memo(ContactCard)`.
- Theme/language from context; StyleSheet objects (not NativeWind `className` on screens).
- `useDesktopTable` only switches admin table vs cards (layout, not virtualization).

**Not implemented / opposite**

- Tabs **eager** (`lazy: false`) — faster tab switch, heavier first paint.
- Admin/provider lists are full `.map()` tables, not virtualized.
- Min splash **1200 ms** (`app/_layout.tsx`) — UX delay, not a speedup.
- bcryptjs **8 rounds** is a **CPU** choice on register/login hash, not a query optimization (named in `User.js` as faster than 10+).

---

### 17.1 Implemented vs not (panel cheat sheet)

| Technique | In this project? | Evidence |
| --- | --- | --- |
| Pagination UI | **No** | Caps only |
| DB indexes | **Yes** | schemas above |
| `lean()` / `limit` / `select` | **Yes on directory/about** | not on admin full lists |
| `Promise.all` | **Yes** | directory + about |
| Exclude image buffers | **Yes** | `select: false` |
| Server image resize | **No** | no Sharp |
| HTTP cache photos | **Yes** | 1 day |
| HTTP cache JSON | **No** | `no-store` |
| Redis / CDN app cache | **No** | AsyncStorage only |
| `FlashList` / `memo` | **Yes** | Category/Search, ContactCard |
| `React.lazy` websites | **No** | static imports |
| Tab lazy load | **No** | `lazy: false` |
| Debounce / timeouts / abort | **Yes** | search 300 ms; 45/60 s |
| gzip in Express | **No** | no `compression` package |

---

### 17.2 Model answers

**“Do you paginate?”**  
No page UI. Citizen directory `limit` 100 cap 200. Call log default 300 cap 500. Admin provider/user lists are unpaginated.

**“How do you keep list APIs fast?”**  
`status + serviceType` index, `.lean()`, exclude `imageData`, merge critical in `Promise.all`, cap 200. Regex search is acceptable because the dataset is Kandahar-scale.

**“How does the app stay usable on slow internet?”**  
Timeouts, debounce, cached last directory, bundled 119/102, and `tel:` does not wait for `POST /api/calls`.

**“What would you add if usage grew nationwide?”**  
`skip/limit` or cursor pagination, escaped/text-index search, Sharp thumbnails + object storage, Redis for hot directory, `authenticate` user cache, and lazy admin routes.

Part 17 is the performance brief. Caps and caches — not a pagination feature.

---

---

<a id="sec-19"></a>
## 19. Error Handling

> JSON `{ message }`. Auth is loud; call logging and cached directory are quiet.

Errors are **JSON `{ message }`** from Express, then each client turns that string into a dialog, banner, or silent fallback. There is no shared error class across the three apps. Controllers mostly `try/catch` themselves; `errorHandler` is only for throws that escape.

---

### End-to-end path

```
User action
↓
Client validation?  (SignupScreen / validateProviderImage / HTML required)
  → stop; AppDialog / red feedback; no HTTP
↓
apiRequest  (fetch + timeout + CSRF)
  → network/timeout Error
↓
Express: Helmet → CORS → JSON → limiters → CSRF → route validators → controller
↓
res.status(n).json({ message, errors?, code? })
  or notFound / errorHandler
↓
apiRequest throws Error with .status and server message
↓
Screen catch → user-facing UI
  or AppContext catch → isOffline / cache (directory)
  or callContact .catch(() => {})  (dialer still opens)
```

---

### Frontend errors

#### Mobile (`mobileProject`)

| Situation | File | Function | What the user sees |
| --- | --- | --- | --- |
| Signup/login field fail | `SignupScreen.tsx` / `LoginScreen.tsx` | `handleSubmit` / `showError` | `AppDialog` + haptic |
| API throw | same | `catch` | `error.message` or `t("loginFailedTitle")` |
| OTP | `OtpScreen.tsx` | `handleVerify` | inline `error` string |
| Directory load fail | `AppContext.tsx` | `loadContacts` catch | `isOffline`; cached list + 119/102; no crash |
| Search fail | `AppContext.tsx` | `performSearch` catch | local `filterContactsByQuery` |
| Call POST fail | `AppContext.tsx` | `callContact` | **nothing** — `tel:` still runs |
| SMS unsupported | `ContactCard.tsx` | `handleSms` | `Alert` `smsUnavailable` |
| Favorites while guest | `toggleFavorite` | `Alert` login gate |
| Copy fail | `copyNumber` | toast `t("retry")` |
| Missing contact | `getContact` | `null` → screen empty / retry |
| Google Expo Go | `googleNative.ts` | `needs-native-build` | dialog from Google button |

HTTP wrapper: `mobileProject/src/services/api.ts` `apiRequest`.

- Timeout → `"Request timed out. Check your connection and try again."`
- Non-OK → `payload.message` or joined `errors[].msg`
- CSRF 403 `code: "CSRF"` → **one retry**
- Sets `error.status` for hydrate (401 clears token)

`AppDialog.tsx` is the modal (`variant` error/danger/info). Lists use `EmptyState.tsx` when data is empty (not always an error).

#### Admin (`admin/src`)

| Situation | File | UI |
| --- | --- | --- |
| Login/OTP | `Login.jsx` / `Otp.jsx` / `AuthContext` | `.form-error` / `authError` / `localError` |
| Network down | `api/http.js` `apiRequest` | `"Unable to reach the emergency contacts API. Ensure the server is running."` (`isNetworkError`) |
| Abort filter change | pages `AbortController` | ignored `AbortError` |
| List/CRUD fail | `Providers.jsx` `Users.jsx` `Calls.jsx` … | `.form-error` or `alert(...)` |
| 401 | `api/http.js` | `broadcastAuthReset` → `ProtectedRoute` → `/login` |
| Unknown route | `NotFound.jsx` | i18n not-found copy |

#### Provider (`provider/src`)

| Situation | File | UI |
| --- | --- | --- |
| Login/signup/OTP | `Login.jsx` `SignUp.jsx` `Otp.jsx` | `feedback` / `error` text |
| Create/update | `AddContact.jsx` `EditContact.jsx` | red `feedback` |
| Delete listing | `Home.jsx` | `statusMessage` |
| 401/403 on view | `EditContact.jsx` / `ViewContact.jsx` | “not authorized” |
| Router crash | `ErrorPage.jsx` `errorElement` | “Something went wrong” / 404 |
| 401 on API | `api/http.js` | throw only — **session kept** |

Provider `apiRequest` has **no** try/catch around `fetch` — a down server surfaces as a raw TypeError unless the page catch uses `err.message`.

---

### API errors

**File:** each `backend/controllers/*.js` plus `backend/middleware/errorMiddleware.js`.

Controllers **do not rethrow**. Pattern:

```js
try {
  // work
} catch (error) {
  console.error('…', error.message);
  res.status(500).json({ message: 'Unable to …' });
}
```

Examples: `listDirectoryContacts` → 500 `'Unable to load directory contacts'`. `createProviderProfile` → 500 `'Unable to create provider profile'`.

**Escape hatch:** `notFound` (unmatched URL) and `errorHandler` (4-arg) at the bottom of `index.js`. `errorHandler` uses `err.statusCode || 500` and `{ message, details }`. Multer errors on provider routes are **not** left to this: `handleUpload` maps them to 400 before the controller.

**CORS failure:** `resolveCorsOrigin` calls `callback(new Error(...))` — the browser sees a CORS block, not a JSON body.

---

### Validation errors

**Server — express-validator**

| Route file | How it is returned |
| --- | --- |
| `authRoutes.js` | `validationResult` in controller → **400** `{ errors: errors.array() }` (register/login) or `{ message: joined msgs, errors }` (OTP, profile, calls) |
| `providerRoutes.js` | `formatValidationErrors` → **400** `{ message, errors }` |
| `criticalContactRoutes.js` | same idea in that controller |

User-facing text is the validator `.withMessage(...)` string (e.g. `'Password must be at least 8 characters'`, `'Select a valid Kandahar district'`).

Mobile `apiRequest` joins `errors[].msg` if `message` is missing. Admin prefers `payload.message`.

**Multer:** `handleUpload` → 400 `'The image size must be under 5 MB.'` or `error.message`.

**Client:** `SignupScreen.handleSubmit` never sends invalid Afghan phones; `validateProviderImage` clears the file input.

Mongoose `runValidators: true` on `findByIdAndUpdate` can still 500 if a schema enum fails after the express-validator layer.

---

### Database errors

**File:** `backend/config/db.js` `connectDb` — connect fail → `process.exit(1)` (process does not serve traffic).

**Duplicate key:** `registerUser` catch `error.code === 11000` → **409** `'Account already exists for this email'`.

**Cast / missing:** `getProviderById` null → **404** `'Provider not found'`. `getDirectoryContact` invalid ObjectId → 404 `'Contact not found'` (does not wait for CastError). `deleteMobileUser` uses `mongoose.isValidObjectId` → 400.

**TTL:** expired `EmailOtp` documents are removed by Mongo; `verifyOtp` also checks `expiresAt` and returns 400 `'Verification code expired...'`.

Most other Mongo failures become generic **500** `'Unable to …'` after `console.error`. The client never sees the stack.

---

### Authentication errors

| Status | Message (actual strings) | Function |
| --- | --- | --- |
| 401 | `Authentication token missing` | `authenticate` |
| 401 | `Invalid token subject` | user deleted |
| 401 | `Invalid or expired token` | `jwt.verify` throw (wording says expired; session JWT has **no** `expiresIn`) |
| 401 | `Invalid credentials` | `loginUser` bad email/password |
| 400 | Google-only account, use Google | `loginUser` |
| 400 | `This email is used on more than one app...` | `findUserForLogin` |
| 403 | `Account suspended. Contact support.` | `loginUser` / `verifyOtp` / `upsertGoogleUser` |
| 403 | `Direct admin registration not permitted` | `registerUser` |
| 403 | `Forbidden for this role` | `authorizeRoles` |
| 403 | `Forbidden` | owner check `updateProvider` / `deleteProvider` |
| 400 | `No verification code found...` / `Incorrect verification code` / expired | `verifyOtp` |
| 429 | `Too many invalid attempts. Request a new code.` | OTP `attempts >= 5` |
| 409 | account exists | `registerUser` |
| 503 | Google / mail not configured | `verifyGoogleIdToken`, `respondMailError` |

**After the response**

- Mobile 401 on `hydrate` `/me` → wipe `bashper.token`.
- Admin any 401 on `apiRequest` → logout.
- Provider 401 → stay logged in; page shows `err.message`.
- Wrong-app Google/OTP: client checks `user.role` and shows “use the mobile app” / “use the provider portal”.

---

### Network errors

| Client | Detection | User-facing |
| --- | --- | --- |
| Mobile | `AbortError` after 45s/60s | `"Request timed out. Check your connection and try again."` |
| Mobile | `fetch` throw (offline) | native TypeError message unless mapped; directory catch sets `isOffline` |
| Admin | `fetch` throw | `"Unable to reach the emergency contacts API. Ensure the server is running."` |
| Admin | `AbortError` on list | rethrown / ignored by page |
| Provider | `fetch` throw | uncaught TypeError unless page `catch (err.message)` |
| Mail from API | SMTP/HTTP fail | **503** via `respondMailError` (Render SMTP blocked copy) |
| Call telemetry | POST fail | swallowed |

CSRF retry is **not** a user error unless the second try also fails.

---

### HTTP status codes (what this API actually uses)

| Code | When |
| --- | --- |
| **200** | OTP challenge `{ requiresOtp: true }`; most GET/PATCH success |
| **201** | `createProviderProfile`, `createCallEvent` |
| **204** | possible empty; mobile treats as `undefined` |
| **400** | validators, bad OTP, bad id, Google-only password login, `removeImage` style issues, multer message |
| **401** | missing/bad JWT, bad password |
| **403** | CSRF (`code: 'CSRF'`), wrong role, not owner, suspended, admin register |
| **404** | `notFound` `'Route not found'`; provider/contact/image missing |
| **409** | duplicate email+role |
| **429** | `authLimiter` / `otpLimiter` / `apiLimiter` / `writeLimiter` / OTP 5 attempts |
| **500** | controller catch-all `'Unable to …'`; `errorHandler` `'Internal server error'` |
| **503** | mail/Google not configured |

Rate-limit body: e.g. `'Too many sign-in attempts. Please wait 15 minutes and try again.'` (`rateLimit.js`).

---

### User-facing error messages (map)

The UI prefers the **server `message`**. Fallbacks if the network dies before JSON:

| Audience | Fallback copy | File |
| --- | --- | --- |
| Citizen login | `t("loginFailedTitle")` | `LoginScreen.tsx` |
| Citizen signup | `t("signupFailedTitle")` | `SignupScreen.tsx` |
| Citizen timeout | English timeout string | `api.ts` |
| Offline directory | SOS still shown; badge `isOffline` | `Header` / `AppContext` |
| Admin | `.form-error` or API `message` or network sentence | `http.js` |
| Provider | `translate("Invalid credentials" / "Unable to save contact" / …)` | pages |
| Empty list | `EmptyState` (not always an error) | `EmptyState.tsx` |

Do not claim toast-for-every-API-error. Directory failures are **silent degradations**. Call log failures are **silent**. Auth failures are **loud**.

---

### 18.1 Files to open in viva

| Layer | File | Function |
| --- | --- | --- |
| Mobile HTTP | `mobileProject/src/services/api.ts` | `apiRequest` |
| Mobile UI | `LoginScreen.tsx`, `AppDialog.tsx` | `handleSubmit`, `AppDialog` |
| Mobile degrade | `AppContext.tsx` | `loadContacts`, `performSearch`, `callContact`, `hydrate` |
| Admin HTTP | `admin/src/api/http.js` | `apiRequest`, `broadcastAuthReset` |
| Provider HTTP | `provider/src/api/http.js` | `apiRequest` |
| Provider crash | `ErrorPage.jsx` | `errorElement` |
| Validators | `authRoutes.js`, `providerRoutes.js` | `body(...)`, `formatValidationErrors` |
| Auth JSON | `authController.js` | `loginUser`, `verifyOtp`, `respondMailError` |
| Upload 400 | `providerRoutes.js` | `handleUpload` |
| Mongo boot | `db.js` | `connectDb` |
| Catch-all | `errorMiddleware.js` | `notFound`, `errorHandler` |

---

### 18.2 Model answers

**“What happens if Mongo is down after boot?”**  
Controllers catch and return 500 `{ message: 'Unable to load …' }`. The app shows that string or falls back to cache for directory GET.

**“What happens if Mongo is down at boot?”**  
`connectDb` logs and `process.exit(1)`. No HTTP server.

**“What does the user see if they type the wrong OTP?”**  
`verifyOtp` 400 `'Incorrect verification code'`. `OtpScreen` / `Otp.jsx` show `error.message`. After 5 tries: 429.

**“Is every error shown?”**  
No. Failed call logging is ignored. Failed directory GET uses cache. Failed `/me` with non-401 keeps the cached session.

Part 18 is the error map. Auth is loud; emergency call and offline directory are quiet on purpose.

---

---

<a id="sec-20"></a>
## 20. Limitations

> Scope first, then session, then scale. Do not invent maps, tests, or JWT expiry.

Panel prompt: **“What are the limitations of your project?”**

Answer with **scope first**, then **security/session**, then **scale**. Do not invent maps, tests, or expiry that we forgot to mention. Every row below is visible in the repo.

---

### Spoken 60-second answer

The product is **Kandahar-only**: district chips, no map, no citizen-submitted listings. Offline means **bundled 119/102 plus last cache**, not a full hospital replica. Login JWT has **no `expiresIn`**, there is **no logout API**, and `authenticate` does **not** re-check `suspended`. Directory search is **`$regex` with a cap of 200**, not pagination. Photos are **Mongo buffers**, not a CDN. Google web tickets live in **RAM**. Automated tests are **not** in `package.json`. Those are the real limits; the rest of the system is OTP-gated JWT, admin approval, and `tel:` calling.

---

### 19.1 Current limitations

#### A. Product / scope

| Limitation | Why it exists | Effect | Future improvement |
| --- | --- | --- | --- |
| **Kandahar only.** `KANDAHAR_DISTRICTS`; no province field | FYP geographic scope | Cannot list Helmand/Kabul without a schema + UI change | Add `province`, drop the hardcoded list, keep `serviceType` |
| **No map, no turn-by-turn** | `expo-location` is sort-only (`requestLocation`) | User gets a nearer-district sort, not a pin or route | Maps SDK later; not required to place a call |
| **Citizens cannot add listings** | Trust: only providers POST `/api/providers`; directory is `approved` | Slow onboarding; fewer numbers until a provider + admin act | Optional citizen “suggest” flow with the same pending status |
| **Not a dispatch / call-center** | `callContact` opens `tel:`; `CallEvent` is telemetry | Admin sees taps, not live radio or ambulance tracking | Out of scope; do not promise it |
| **Email OTP, not SMS** | `sendOtpEmail` / Brevo / Resend; no SMS gateway | Needs inbox access; slower than SMS 2FA | SMS OTP or TOTP app |
| **Google on Expo Go fails** | `signInWithGoogleNative` throws `needs-native-build` | Demo in Expo Go is password+OTP only | Custom/dev build (already the Play path) |
| **Favorites do not sync** | `toggleFavorite` → AsyncStorage only | New phone / logout memory clear vs keyed storage | `favorites` collection if multi-device matters |
| **Three i18n copies** | `constants.ts` / admin `messages.js` / provider `translate` | Strings can drift | One phrase catalog; Policy CMS already shared for legal |
| **Provider Profile has no edit form** | `Profile.jsx` is read + delete; `PATCH /api/auth/me` is mobile | Providers change name/phone only from the API or not at all in UI | Reuse `updateProfile` on the provider site |
| **Admin cannot suspend from UI** | `usersRoutes` is GET list + DELETE only | Suspend exists on `User.status` but only at login/OTP | `PATCH /api/users/:id` + check in `authenticate` |
| **Edit does not unpublish** | `updateProvider` never writes `status` | An approved hospital stays public after a bad edit | Set `pending` on material field change |
| **Legal consent checkbox not stored** | Client `required` only | Cannot prove consent in DB | Persist a timestamp on `User` |
| **Home search bar does not search** | It only `router.push('/search')` | Easy to mis-explain in viva | Say “it navigates”; or wire `onChangeText` if you want |

#### B. Security / session (also Part 16)

| Limitation | Why it exists | Effect | Future improvement |
| --- | --- | --- | --- |
| **Session JWT has no `expiresIn`** | `generateToken` is `jwt.sign({ id, role }, secret)` only | Stolen Bearer works until client delete or user delete | `expiresIn` + refresh token |
| **No `POST /logout`, no blacklist** | Stateless JWT | Server cannot kill a token | Short TTL; optional denylist |
| **`authenticate` skips `suspended`** | Status checked at login/OTP/Google only | Old JWT still works after suspend | `if (user.status === 'suspended') 403` |
| **Helmet CSP is `false`** | `index.js` helmet config | XSS on admin/provider can read `localStorage` tokens | CSP + consider httpOnly cookies for web |
| **Tokens in AsyncStorage / localStorage** | Three clients, Bearer | Device/XSS exposure | Keystore / httpOnly where possible |
| **Google tickets are an in-memory `Map`** | `googleOAuth.js`; no Redis | Restart or second instance drops in-flight web Google login | Redis / DB tickets |
| **`OTP_DEV_MODE=true` in production only warns** | `index.js` `console.warn` | Codes can print to logs | `process.exit(1)` like JWT_SECRET |
| **OTP stored as SHA-256** | Fast compare | DB leak is easier to brute than bcrypt OTP | Slow hash or keep TTL+attempts (current mitigation) |
| **`GET /uploads/:filename` is public** | Images must render in `<img>` without JWT | Anyone with the URL can fetch the photo | Signed URLs or auth on GET |
| **Upload is mime+size, not magic bytes** | Multer `fileFilter` | Fake Content-Type possible | File-type sniff + object storage |
| **Directory GET is any logged-in role** | `authenticate` without `authorizeRoles('beneficiary')` | Provider/admin JWT can list the directory | Tighten role if required |
| **CORS: missing Origin allowed** | Native `fetch` has no Origin | Also allows non-browser clients | Acceptable for mobile; keep production browser allowlist |
| **User.password is not `select: false`** | Controllers remember `.select('-password')` | A future `res.json(user)` could leak hashes | Schema `select: false` |
| **Call log stores caller email/phone** | `createCallEvent` | Admin PII store; not deleted with account | Retention policy; cascade or anonymize |
| **No account lockout on password** | Only `authLimiter` (IP) + OTP attempts | Distributed guessing weaker than per-account lock | Lock after N failures on the User |

#### C. Scale / performance (also Part 17)

| Limitation | Why it exists | Effect | Future improvement |
| --- | --- | --- | --- |
| **No pagination UI** | Kandahar-sized lists | Admin `/providers` and `/users` load **all** matches; directory cap 200 | `skip/limit` or cursor |
| **Directory `$regex` unescaped** | `buildDirectoryFilters` | ReDoS / special chars; cannot use indexes well | `escapeRegex` (already on users/calls) + text index |
| **`getProviders` / `getMyProviders` no `.lean()` / no limit** | Simple find | Heavier as listings grow | lean + pagination |
| **`authenticate` hits Mongo every request** | No user cache | Extra latency | short TTL cache |
| **No Sharp / CDN transforms** | Mongo `imageData` for Render disk | Full-size photos; RAM during multer | Thumbnails + object storage |
| **Tabs `lazy: false`** | Instant tab switch | Heavier first paint | `lazy: true` if startup jank |
| **Websites: no `React.lazy`** | Static imports in `App.jsx` | Larger first JS | Route-level split |
| **No Redis, no Express `compression`** | Not in `package.json` | No shared cache; gzip only if the host adds it | Add when traffic needs it |
| **Admin search is not debounced** | every keystroke hits the API | Extra load vs mobile 300 ms | Debounce like `SearchScreen` |

#### D. Offline / network

| Limitation | Why it exists | Effect | Future improvement |
| --- | --- | --- | --- |
| **Offline ≠ full directory** | Cache last `GET /contacts` + bundled 119/102 | New hospitals missing; search empty without token | Periodic sync / larger cache |
| **No service worker** | RN app, not a PWA | Web admin/provider need network | Optional PWA later |
| **Render free spin-down** | Platform limit (~15 min idle) | First request after idle is slow/cold | Paid instance or cron ping (`GET /health` already exists) |
| **Ephemeral disk** | Render filesystem | `uploads/` folder empty after restart | Already mitigated by Mongo `imageData` — **folder loss is not a data loss** if buffers exist |
| **Provider `fetch` has no timeout wrapper** | Unlike mobile 45s/60s | Hung UI until the browser gives up | Same AbortController timeout as mobile |
| **Call POST ignored on failure** | Dialer must win | Admin log incomplete | Retry queue; do not block `tel:` |

#### E. Platform / process

| Limitation | Why it exists | Effect | Future improvement |
| --- | --- | --- | --- |
| **`npm test` is a stub** | `"test": "echo \"Error: no test specified\" && exit 1"` in `backend/package.json` | No automated regression suite | Jest/Supertest on auth + directory |
| **`mobileProject/` is gitignored** | Root `.gitignore` — app kept locally | GitHub clone has no Android screens | Publish a public mobile folder or submodule |
| **No `.populate()` / little reporting** | Simple refs | Admin About uses aggregations; no SQL-style joins | Fine until analytics grow |
| **Health JSON exposes mail transport** | `GET /health` | Slight recon | Auth the route or strip fields |
| **Unused API surface** | `GET /api/directory/districts`, `fetchDistricts`, provider `reviewProviderStatus` export, `PUT /api/auth/me` | Confusion in viva if you open the wrong helper | Delete or use; chips stay hardcoded on purpose |
| **NativeWind wired, screens use StyleSheet** | Incomplete adoption | Do not claim NativeWind UI | Finish or remove |

---

### 19.2 What is *not* a limitation of the design (do not apologize for these)

- **Pending until admin approve** — that is the trust model, not an unfinished feature.
- **Directory JWT** — intentional; 119/102 stay public.
- **JSON `Cache-Control: no-store`** — so approved lists are not stuck in HTTP cache.
- **Photos in Mongo** — chosen so Render restart does not wipe pictures.
- **OTP after password** — extra factor; UX cost is accepted.

---

### 19.3 If they ask “what would you do next?”

Order that matches the code gaps:

1. Session JWT `expiresIn` + `suspended` in `authenticate`.
2. Persist Google tickets (Redis).
3. `escapeRegex` on directory search; pagination on admin lists.
4. Provider profile PATCH form; optional unpublish-on-edit.
5. Automated tests for `loginUser` / `verifyOtp` / `buildDirectoryFilters`.
6. Province field only if the product leaves Kandahar.

---

### 19.4 Model answer (full)

**Question:** What are the limitations of your project?  
**Answer:** Scope is Kandahar: no map and no citizen uploads. Offline is hotlines plus last cache. The session JWT does not expire, logout is client-only, and a suspended user can keep an old token because `authenticate` does not read `status`. Google web login tickets are in RAM. Lists are capped, not paginated, and directory search is regex. Images are not resized; `/uploads` is public. There are no automated tests, and the mobile folder is not on GitHub. I would fix JWT expiry and the suspend check first.

**Files to name:** `generateToken`, `authenticate`, `googleOAuth.js` `tickets`, `buildDirectoryFilters`, `KANDAHAR_DISTRICTS`, `seedCriticalDirectory`, `backend/package.json` `test` script.

Part 19 is the honesty section. Scope, session, scale — in that order.

---

<a id="sec-21"></a>
## 21. Defense Questions

> **240 questions** (40 per level) for **this repo only**. If the panel names maps, chat, Cloudinary, Axios, Redux, Formik, `.populate()`, a `backend/services/` folder, pagination UI, admin self-signup, or session JWT `expiresIn`, say we did **not** build that.

Practice: say the **Answer** out loud, then name the **file** and **function**. If you cannot name the function, you are not ready for Level 3–6.

Open order if they say “show code”: `loginUser` → `verifyOtp` → `authenticate` → `buildDirectoryFilters` → `createProviderProfile` → `callContact`.

---

### Level 1 — Basic

**Q1.1**  
**Question:** What is Bashper Khidmatuna?  
**Answer:** A Kandahar emergency directory: citizens find and call approved numbers; providers submit listings; admins approve them and manage 119/102-style hotlines.  
**Relevant file:** `backend/index.js`  
**Relevant function:** `startServer` / root `GET /` JSON `name: 'Bashper Khidmatuna API'`  
**Why this answer is correct:** The API identifies itself that way; the three clients are `mobileProject/`, `provider/`, `admin/`.

**Q1.2**  
**Question:** How many applications did you build?  
**Answer:** Four pieces: Expo mobile, Vite admin site, Vite provider site, Express API. MongoDB is the database, not an app we coded.  
**Relevant file:** `backend/index.js`, `mobileProject/package.json`, `admin/package.json`, `provider/package.json`  
**Relevant function:** `startServer`  
**Why this answer is correct:** Three frontends call one REST API; none of them open Mongo.

**Q1.3**  
**Question:** Who are the three users?  
**Answer:** `beneficiary` (citizen, phone), `provider` (listing owner, website), `admin` (dashboard).  
**Relevant file:** `backend/models/User.js`  
**Relevant function:** `ROLES` / `userSchema.role` enum  
**Why this answer is correct:** `role` may only be `admin`, `provider`, or `beneficiary`.

**Q1.4**  
**Question:** What does the citizen app do?  
**Answer:** Find approved services, save favorites on the phone, call with the real dialer, keep 119/102 even as a guest.  
**Relevant file:** `mobileProject/src/context/AppContext.tsx`  
**Relevant function:** `loadContacts`, `callContact`, `toggleFavorite`  
**Why this answer is correct:** Directory GET needs a JWT; favorites are AsyncStorage; Call is log then `tel:`.

**Q1.5**  
**Question:** What does the provider website do?  
**Answer:** Sign up, OTP, add/edit/delete their listings. New listings start `pending`.  
**Relevant file:** `backend/controllers/providerController.js`  
**Relevant function:** `createProviderProfile`  
**Why this answer is correct:** Non-admin `initialStatus` is forced to `'pending'`.

**Q1.6**  
**Question:** What does the admin website do?  
**Answer:** Approve/reject listings, manage users, call log, 119/102, legal pages, site contact. Admins cannot self-register.  
**Relevant file:** `backend/utils/ensureAdminUser.js`  
**Relevant function:** `ensureAdminUser`  
**Why this answer is correct:** Register rejects `role: 'admin'` with 403; first admin comes from env.

**Q1.7**  
**Question:** What database do you use?  
**Answer:** MongoDB only, through Mongoose.  
**Relevant file:** `backend/config/db.js`  
**Relevant function:** `connectDb`  
**Why this answer is correct:** `mongoose.connect(process.env.MONGO_URI)`. Failed connect exits the process.

**Q1.8**  
**Question:** Do the apps talk to MongoDB directly?  
**Answer:** No. Only Express uses `MONGO_URI`.  
**Relevant file:** `backend/config/db.js`  
**Relevant function:** `connectDb`  
**Why this answer is correct:** Mobile/admin/provider use `fetch` to `/api/...`, not Mongoose.

**Q1.9**  
**Question:** What is an API in this project?  
**Answer:** HTTP JSON URLs on the Express server, such as `POST /api/auth/login`.  
**Relevant file:** `backend/index.js`  
**Relevant function:** `app.use('/api/auth', authRoutes)`  
**Why this answer is correct:** Eight routers are mounted under `/api`.

**Q1.10**  
**Question:** What is the live API URL?  
**Answer:** `https://bashperkhidmatuna-api.onrender.com`  
**Relevant file:** `admin/src/api/http.js`, `provider/src/api/http.js`, `mobileProject/src/utils/constants.ts`  
**Relevant function:** `API_BASE_URL` / `PRODUCTION_API`  
**Why this answer is correct:** Production fallbacks in those files use that host.

**Q1.11**  
**Question:** What local port is the API?  
**Answer:** `.env` is typically **4000**; `index.js` default if `PORT` missing is **3000**.  
**Relevant file:** `backend/index.js`  
**Relevant function:** `const PORT = process.env.PORT || 3000`  
**Why this answer is correct:** Render sets `$PORT`; local `.env.example` documents 4000.

**Q1.12**  
**Question:** How do clients send HTTP?  
**Answer:** Browser/phone `fetch`. Not Axios.  
**Relevant file:** `mobileProject/src/services/api.ts`, `admin/src/api/http.js`  
**Relevant function:** `apiRequest`  
**Why this answer is correct:** Those files call `fetch`; Axios is not a dependency used in source.

**Q1.13**  
**Question:** What is the mobile stack?  
**Answer:** React Native + Expo SDK 57 + Expo Router + TypeScript.  
**Relevant file:** `mobileProject/package.json`  
**Relevant function:** n/a (dependencies)  
**Why this answer is correct:** Declared versions match Expo 57 / RN 0.86 / React 19.

**Q1.14**  
**Question:** What is the admin stack?  
**Answer:** Vite + React + React Router + hand-written CSS. Dev port **5175**.  
**Relevant file:** `admin/vite.config.js`  
**Relevant function:** `defineConfig` `VITE_DEV_SERVER_PORT || 5175`  
**Why this answer is correct:** Admin is a SPA, not React Native.

**Q1.15**  
**Question:** What is the provider stack?  
**Answer:** Vite + React + Tailwind 4. Dev port **5176**. No Vite `/api` proxy.  
**Relevant file:** `provider/vite.config.js`  
**Relevant function:** `defineConfig`  
**Why this answer is correct:** Provider `http.js` calls full `API_BASE_URL`.

**Q1.16**  
**Question:** What happens when the citizen taps Call?  
**Answer:** The app tries `POST /api/calls`, then opens `tel:<number>`. A failed log still dials.  
**Relevant file:** `mobileProject/src/context/AppContext.tsx`  
**Relevant function:** `callContact`  
**Why this answer is correct:** `reportCallEvent(...).catch(() => {})` then `openDialer`.

**Q1.17**  
**Question:** What is OTP here?  
**Answer:** A 6-digit email code, hashed in Mongo, valid 10 minutes, 5 wrong tries.  
**Relevant file:** `backend/models/EmailOtp.js`, `backend/controllers/authController.js`  
**Relevant function:** `issueOtp`, `verifyOtp`, `hashOtp`  
**Why this answer is correct:** `OTP_TTL_MS` is 10 minutes; `MAX_ATTEMPTS` is 5; `codeHash` is SHA-256.

**Q1.18**  
**Question:** What is a JWT here?  
**Answer:** A signed string `{ id, role }` stored on the device and sent as `Authorization: Bearer`. Session JWT has no timer expiry.  
**Relevant file:** `backend/controllers/authController.js`  
**Relevant function:** `generateToken`  
**Why this answer is correct:** `jwt.sign({ id: userId, role }, JWT_SECRET)` with no `expiresIn`.

**Q1.19**  
**Question:** Can an admin register on the website?  
**Answer:** No. `role: 'admin'` on register is 403.  
**Relevant file:** `backend/controllers/authController.js`  
**Relevant function:** `registerUser`  
**Why this answer is correct:** Direct admin registration is not permitted; `ensureAdminUser` seeds from env.

**Q1.20**  
**Question:** When does a new clinic appear on the phone?  
**Answer:** After an admin sets listing `status` to `approved`.  
**Relevant file:** `backend/controllers/directoryController.js`  
**Relevant function:** `buildDirectoryFilters`  
**Why this answer is correct:** Filters always start `{ status: 'approved' }`.

**Q1.21**  
**Question:** Is the product only for Kandahar?  
**Answer:** Yes. Districts are a hardcoded Kandahar list. There is no province field.  
**Relevant file:** `backend/data/serviceTypes.js`  
**Relevant function:** `KANDAHAR_DISTRICTS` export  
**Why this answer is correct:** Provider validation uses `.isIn(KANDAHAR_DISTRICTS)`.

**Q1.22**  
**Question:** Is there a map?  
**Answer:** No. GPS only helps sort by a district name string on the phone.  
**Relevant file:** `mobileProject/src/utils/helpers.ts`, `AppContext.tsx`  
**Relevant function:** `requestLocation`, `sortContactsByLocation`  
**Why this answer is correct:** `listDirectoryContacts` sorts `updatedAt: -1`, not geo.

**Q1.23**  
**Question:** Which languages?  
**Answer:** English, Pashto, Dari (`en`, `ps`, `dr`). Not i18next.  
**Relevant file:** `mobileProject/src/utils/constants.ts`  
**Relevant function:** `t` in `AppContext`  
**Why this answer is correct:** Copy is a `translations` object; admin uses `messages.js`.

**Q1.24**  
**Question:** What are 119 and 102?  
**Answer:** Critical hotlines (admin `CriticalContact`), also bundled on the phone. Public `GET /api/directory/critical`.  
**Relevant file:** `backend/routes/directoryRoutes.js`  
**Relevant function:** `listCriticalContacts`  
**Why this answer is correct:** That route has **no** `authenticate`.

**Q1.25**  
**Question:** How many service types?  
**Answer:** Eight: police, ambulance, firefighters, hospital, pharmacy, clinic, ngo, rescue.  
**Relevant file:** `backend/data/serviceTypes.js`  
**Relevant function:** `SERVICE_TYPES`  
**Why this answer is correct:** Listing `serviceType` enum is that array.

**Q1.26**  
**Question:** Where are favorites stored?  
**Answer:** On the phone in AsyncStorage, keyed by user id. Not in Mongo.  
**Relevant file:** `mobileProject/src/utils/constants.ts`  
**Relevant function:** `favoritesStorageKey`, `toggleFavorite`  
**Why this answer is correct:** There is no favorites collection or API.

**Q1.27**  
**Question:** What does listing `pending` mean?  
**Answer:** The provider submitted it; citizens cannot see it until admin approves.  
**Relevant file:** `backend/models/ProviderProfile.js`  
**Relevant function:** `createProviderProfile`  
**Why this answer is correct:** Default/forced status is `pending`; directory requires `approved`.

**Q1.28**  
**Question:** What is Express?  
**Answer:** The Node library that maps URLs to functions in `backend/`.  
**Relevant file:** `backend/index.js`  
**Relevant function:** `express()` app  
**Why this answer is correct:** Express 5 is the API framework in `backend/package.json`.

**Q1.29**  
**Question:** What is Mongoose?  
**Answer:** The library that defines schemas and queries Mongo. It is not a second database.  
**Relevant file:** `backend/models/User.js`  
**Relevant function:** `mongoose.model('User', userSchema)`  
**Why this answer is correct:** Seven models in `backend/models/`.

**Q1.30**  
**Question:** How are passwords stored?  
**Answer:** bcryptjs hash, salt rounds 8. Never in JWT or `toUserResponse`.  
**Relevant file:** `backend/models/User.js`  
**Relevant function:** `hashPassword`, `comparePassword`  
**Why this answer is correct:** `pre('save')` hashes when the password field changes.

**Q1.31**  
**Question:** Did you use Axios, Cloudinary, or Redux?  
**Answer:** No. `fetch`, Mongo `imageData`, `AppContext`.  
**Relevant file:** `mobileProject/src/services/api.ts`  
**Relevant function:** `apiRequest`  
**Why this answer is correct:** Those libraries are not how the inspected source works.

**Q1.32**  
**Question:** What is `tel:`?  
**Answer:** A URL that opens the phone’s real dialer.  
**Relevant file:** `mobileProject/src/utils/helpers.ts`  
**Relevant function:** `openDialer`  
**Why this answer is correct:** `Linking.openURL('tel:' + number)`.

**Q1.33**  
**Question:** Can a guest see hospitals?  
**Answer:** No. Guest sees 119/102. Full directory needs a beneficiary JWT.  
**Relevant file:** `backend/routes/directoryRoutes.js`  
**Relevant function:** `authenticate` on `GET /contacts`  
**Why this answer is correct:** Missing Bearer → 401.

**Q1.34**  
**Question:** What is `/health`?  
**Answer:** A public JSON check: API up, mail transport, OTP_DEV_MODE.  
**Relevant file:** `backend/index.js`  
**Relevant function:** `app.get('/health')`  
**Why this answer is correct:** Returns `status: 'ok'` and `mailTransport`.

**Q1.35**  
**Question:** Where is the backend front door?  
**Answer:** `backend/index.js`.  
**Relevant file:** `backend/index.js`  
**Relevant function:** `startServer`  
**Why this answer is correct:** `package.json` start is `node index.js`.

**Q1.36**  
**Question:** Where do you host the API?  
**Answer:** Render. Bind `0.0.0.0` and `$PORT`.  
**Relevant file:** `backend/index.js`  
**Relevant function:** `app.listen(PORT, host)`  
**Why this answer is correct:** Production `HOST` defaults to `0.0.0.0`.

**Q1.37**  
**Question:** How is the Android app shipped?  
**Answer:** EAS production AAB for Google Play Closed Testing.  
**Relevant file:** `mobileProject/eas.json`  
**Relevant function:** n/a (EAS config)  
**Why this answer is correct:** Play path is EAS, not a random APK from Expo Go Google Sign-In.

**Q1.38**  
**Question:** What is middleware?  
**Answer:** A function that runs before the controller. It can stop the request (401/403) or call `next()`.  
**Relevant file:** `backend/middleware/authMiddleware.js`  
**Relevant function:** `authenticate`  
**Why this answer is correct:** JWT check happens before `listDirectoryContacts`.

**Q1.39**  
**Question:** What is 401 vs 403?  
**Answer:** 401 = not logged in / bad token. 403 = logged in but not allowed (role, CSRF, suspended at login).  
**Relevant file:** `backend/middleware/authMiddleware.js`  
**Relevant function:** `authenticate`, `authorizeRoles`  
**Why this answer is correct:** Missing token → 401; wrong role → 403 `Forbidden for this role`.

**Q1.40**  
**Question:** How many Mongo collections / models?  
**Answer:** Seven: User, ProviderProfile, CallEvent, EmailOtp, CriticalContact, Policy, SiteContact.  
**Relevant file:** `backend/models/`  
**Relevant function:** each `mongoose.model(...)`  
**Why this answer is correct:** Those seven files exist; there is no Favorites or Services model.

---

### Level 2 — Project-specific

**Q2.1**  
**Question:** Why three frontends instead of one website?  
**Answer:** Citizens need a Play app with `tel:` and offline 119/102. Providers and admins work in a browser. Admin is separate so a clinic cannot approve itself.  
**Relevant file:** `admin/src/components/auth/ProtectedRoute.jsx`  
**Relevant function:** `ProtectedRoute`  
**Why this answer is correct:** Admin UI requires `role === 'admin'`; provider app has no such wrapper.

**Q2.2**  
**Question:** Why must listings wait for admin?  
**Answer:** Trust. Anyone with a provider account could otherwise publish a fake hospital number.  
**Relevant file:** `backend/controllers/providerController.js`  
**Relevant function:** `createProviderProfile`, `reviewProviderStatus`  
**Why this answer is correct:** Status is pending unless the caller is admin; directory filters `approved`.

**Q2.3**  
**Question:** Why email OTP instead of SMS?  
**Answer:** We already send mail (Brevo/Resend/Gmail). There is no SMS gateway in the repo.  
**Relevant file:** `backend/utils/emailService.js`  
**Relevant function:** `sendOtpEmail`, `getMailTransport`  
**Why this answer is correct:** OTP delivery is email-only.

**Q2.4**  
**Question:** Why store photos in Mongo?  
**Answer:** Render’s disk is wiped on deploy/restart. `imageData` on the listing survives.  
**Relevant file:** `backend/models/ProviderProfile.js`  
**Relevant function:** schema field `imageData`; `serveProviderImage`  
**Why this answer is correct:** Comment on the field states ephemeral disk; Multer uses memoryStorage.

**Q2.5**  
**Question:** Why does the directory require a JWT?  
**Answer:** `GET /api/directory/contacts` uses `authenticate`. Guests still get public critical lines.  
**Relevant file:** `backend/routes/directoryRoutes.js`  
**Relevant function:** `authenticate`, `listDirectoryContacts`  
**Why this answer is correct:** `/contacts` is protected; `/critical` is not.

**Q2.6**  
**Question:** Why can guests still call 119/102?  
**Answer:** Those numbers are bundled in `CRITICAL_CONTACTS` and cached; API `/critical` is public.  
**Relevant file:** `mobileProject/src/utils/constants.ts`  
**Relevant function:** `seedCriticalDirectory`, `listCriticalContacts`  
**Why this answer is correct:** Offline emergency path does not wait for login.

**Q2.7**  
**Question:** Why is `CallEvent` not a “call recording”?  
**Answer:** It only stores who tapped Call and which number. The OS dialer handles the voice call.  
**Relevant file:** `backend/models/CallEvent.js`  
**Relevant function:** `createCallEvent`  
**Why this answer is correct:** No audio fields; `callContact` opens `tel:`.

**Q2.8**  
**Question:** Why copy caller name onto `CallEvent` instead of `.populate()`?  
**Answer:** Admin log still shows a name if the user is later deleted. The repo never calls `.populate()`.  
**Relevant file:** `backend/controllers/callController.js`  
**Relevant function:** `createCallEvent`  
**Why this answer is correct:** `callerName` is set from `req.user` at insert time.

**Q2.9**  
**Question:** Why unique `{ email, role }` not unique email alone?  
**Answer:** One Gmail can be a citizen and a provider. Old unique `email_1` is dropped at boot.  
**Relevant file:** `backend/models/User.js`  
**Relevant function:** `userSchema.index`, `ensureEmailRoleIndex`  
**Why this answer is correct:** Compound unique plus migration drop of `email_1`.

**Q2.10**  
**Question:** Why is there no `TermsScreen.tsx`?  
**Answer:** `app/terms.tsx` renders `PrivacyScreen` with `kind="terms"`.  
**Relevant file:** `mobileProject/src/screens/PrivacyScreen.tsx`  
**Relevant function:** `PrivacyScreen`  
**Why this answer is correct:** One screen, two legal kinds.

**Q2.11**  
**Question:** Is NativeWind used on screens?  
**Answer:** Wired in Metro/Babel, but screens use `StyleSheet`, not `className`.  
**Relevant file:** `mobileProject/babel.config.js`  
**Relevant function:** n/a  
**Why this answer is correct:** Inspected screens have zero `className`.

**Q2.12**  
**Question:** What is `DirectoryAuthGate`?  
**Answer:** UI that keeps guests on hotlines and signed-in users on the full directory.  
**Relevant file:** mobile directory/auth gate component (used from Home/Category)  
**Relevant function:** `DirectoryAuthGate` / `loadContacts` without token  
**Why this answer is correct:** `loadContacts` without token returns only critical lines for that category.

**Q2.13**  
**Question:** Why does admin have `ProtectedRoute` and provider does not?  
**Answer:** Admin pages must never render for a non-admin. Provider pages check `isAuthenticated` themselves.  
**Relevant file:** `admin/src/App.jsx`, `provider/src/App.jsx`  
**Relevant function:** `ProtectedRoute`  
**Why this answer is correct:** Provider router mounts Home/AddContact without that guard.

**Q2.14**  
**Question:** Why admin Vite proxy but not provider?  
**Answer:** Admin can call `/api` on port 5175 and Vite forwards to 4000. Provider always uses full `VITE_API_URL` / localhost 4000.  
**Relevant file:** `admin/vite.config.js`, `provider/vite.config.js`  
**Relevant function:** `server.proxy['/api']`  
**Why this answer is correct:** Only admin config sets proxy.

**Q2.15**  
**Question:** Why can the phone not use `localhost` in dev?  
**Answer:** On the device, localhost is the phone. `constants.ts` uses a LAN IP in `__DEV__`.  
**Relevant file:** `mobileProject/src/utils/constants.ts`  
**Relevant function:** `API_BASE_URL`  
**Why this answer is correct:** `DEV_FALLBACK` is a `192.168...:4000` style URL.

**Q2.16**  
**Question:** Why copy `index.html` to `404.html`?  
**Answer:** Render static hosting serves `404.html` for unknown paths. Copying the SPA shell keeps React Router reloads working.  
**Relevant file:** `admin/vite.config.js`  
**Relevant function:** `spa404Fallback`  
**Why this answer is correct:** Same plugin exists on provider Vite config.

**Q2.17**  
**Question:** `SiteContact` vs a hospital listing?  
**Answer:** `SiteContact` is one HQ “contact us” document. A hospital is `ProviderProfile`.  
**Relevant file:** `backend/models/SiteContact.js`  
**Relevant function:** `ensureSiteContact`  
**Why this answer is correct:** Unique `key: 'provider-contact'`.

**Q2.18**  
**Question:** What does `Policy` store?  
**Answer:** Legal/about HTML keyed documents (privacy, terms, Benawa), edited by admin.  
**Relevant file:** `backend/models/Policy.js`  
**Relevant function:** `ensurePolicy`, `ensureTerms`, `ensureBenawa`  
**Why this answer is correct:** Boot seeds those keys; public pages GET them.

**Q2.19**  
**Question:** Why debounce search 300 ms?  
**Answer:** Avoid a regex GET on every keystroke. Minimum 2 characters.  
**Relevant file:** `mobileProject/src/screens/SearchScreen.tsx`  
**Relevant function:** debounce then `performSearch`  
**Why this answer is correct:** Search hits `GET /api/directory/contacts?search=`.

**Q2.20**  
**Question:** Does the API sort by GPS?  
**Answer:** No. API sorts `updatedAt`. Phone `sortContactsByLocation` after reverse-geocode.  
**Relevant file:** `backend/controllers/directoryController.js`  
**Relevant function:** `listDirectoryContacts`  
**Why this answer is correct:** `.sort({ updatedAt: -1 })`.

**Q2.21**  
**Question:** Do you call `GET /api/directory/districts` from the phone?  
**Answer:** The endpoint exists (JWT), but chips use hardcoded `KANDAHAR_DISTRICTS`.  
**Relevant file:** `backend/routes/directoryRoutes.js`, `constants.ts`  
**Relevant function:** `listDistricts`  
**Why this answer is correct:** Route is wired; mobile UI does not use `fetchDistricts`.

**Q2.22**  
**Question:** Why Google Sign-In fails in Expo Go?  
**Answer:** Native Google module needs a custom/dev/Play build. Code throws `needs-native-build`.  
**Relevant file:** `mobileProject/src/services/googleNative.ts`  
**Relevant function:** `signInWithGoogleNative`  
**Why this answer is correct:** Expo Go cannot load that native module.

**Q2.23**  
**Question:** Why PKCE on websites?  
**Answer:** Static sites must not hold `GOOGLE_CLIENT_SECRET`. Server starts the flow; tickets sit in RAM.  
**Relevant file:** `backend/utils/googleOAuth.js`  
**Relevant function:** `startGoogleLogin`, `pkcePair`, `createTicket`  
**Why this answer is correct:** Secret is env on the API only.

**Q2.24**  
**Question:** What is `allowCreate`?  
**Answer:** Google upsert may create a beneficiary always; a provider only on signup (`allowCreate: true`).  
**Relevant file:** `backend/controllers/authController.js`  
**Relevant function:** `upsertGoogleUser`, `startGoogleLogin`  
**Why this answer is correct:** Stops a random Google login from creating a provider.

**Q2.25**  
**Question:** Two meanings of `pending`?  
**Answer:** `User.status` pending = OTP not finished. `ProviderProfile.status` pending = listing waiting for admin.  
**Relevant file:** `backend/models/User.js`, `ProviderProfile.js`  
**Relevant function:** `verifyOtp`, `createProviderProfile`  
**Why this answer is correct:** Different enums on different models.

**Q2.26**  
**Question:** What does “offline” mean here?  
**Answer:** Bundled/cached 119/102 plus last directory cache if logged in before. Not a full hospital replica.  
**Relevant file:** `AppContext.tsx`  
**Relevant function:** `hydrate`, `seedCriticalDirectory`  
**Why this answer is correct:** Cache is AsyncStorage; no Mongo on the device.

**Q2.27**  
**Question:** When is `FormData` used?  
**Answer:** Provider add/edit listing with a photo. JSON cannot carry the file the same way. Multer reads field `image`.  
**Relevant file:** `provider/src/utils/providerForm.js`  
**Relevant function:** `buildProviderFormData`  
**Why this answer is correct:** POST `/api/providers` uses `upload.single('image')`.

**Q2.28**  
**Question:** Why send CSRF from the mobile app?  
**Answer:** Same API: writes need `X-CSRF-Token`. GET skips CSRF.  
**Relevant file:** `backend/middleware/csrf.js`  
**Relevant function:** `csrfProtection`, `shouldSkipCsrf`  
**Why this answer is correct:** `SAFE_METHODS` are GET/HEAD/OPTIONS.

**Q2.29**  
**Question:** Who can see the call log?  
**Answer:** Admin only: `GET /api/calls` is `authenticate` + `authorizeRoles('admin')`.  
**Relevant file:** `backend/routes/callRoutes.js`  
**Relevant function:** `listCallEvents`  
**Why this answer is correct:** Providers get 403 on that GET.

**Q2.30**  
**Question:** What does delete account remove?  
**Answer:** That user, their OTPs, their listings and photos. Not `CallEvent` rows.  
**Relevant file:** `backend/controllers/authController.js`  
**Relevant function:** `deleteAccount`  
**Why this answer is correct:** `deleteMany` profiles and OTPs; no `CallEvent.deleteMany`.

**Q2.31**  
**Question:** How is the app trilingual without i18next?  
**Answer:** Dictionaries in `constants.ts` / `admin/.../messages.js` plus `t(key)`.  
**Relevant file:** `mobileProject/src/context/AppContext.tsx`  
**Relevant function:** `t`  
**Why this answer is correct:** `translations[key][language]`.

**Q2.32**  
**Question:** Why FlashList?  
**Answer:** Virtualize long contact lists on the phone.  
**Relevant file:** mobile list screens / `ContactCard`  
**Relevant function:** FlashList render  
**Why this answer is correct:** `@shopify/flash-list` is the list used for contacts.

**Q2.33**  
**Question:** Does logout clear favorites?  
**Answer:** No. Logout removes token, user, contacts cache. Per-account favorite keys stay.  
**Relevant file:** `AppContext.tsx`  
**Relevant function:** `logout`  
**Why this answer is correct:** `multiRemove` does not include `favoritesStorageKey`.

**Q2.34**  
**Question:** Why Helmet CORP `cross-origin`?  
**Answer:** So listing photos on the API origin can display on admin/provider origins.  
**Relevant file:** `backend/index.js`  
**Relevant function:** `helmet({ crossOriginResourcePolicy })`  
**Why this answer is correct:** CSP is false; CORP is set so images load.

**Q2.35**  
**Question:** Why `toJSON`/`toObject` delete `imageData`?  
**Answer:** List JSON should only have `imageUrl`, not megabytes of bytes.  
**Relevant file:** `backend/models/ProviderProfile.js`  
**Relevant function:** schema `transform`  
**Why this answer is correct:** `delete ret.imageData` on both conversions.

**Q2.36**  
**Question:** What is `optionalAuthenticate` for?  
**Answer:** Call logging: attach `req.user` if a token exists, else guest `caller: null`.  
**Relevant file:** `backend/middleware/authMiddleware.js`  
**Relevant function:** `optionalAuthenticate`  
**Why this answer is correct:** POST `/api/calls` uses it, not hard `authenticate`.

**Q2.37**  
**Question:** Why eight `serviceType` values instead of a Services collection?  
**Answer:** A listing **is** `ProviderProfile` with a slug. Hospitals are not a separate table.  
**Relevant file:** `backend/models/ProviderProfile.js`  
**Relevant function:** `serviceType` enum  
**Why this answer is correct:** `SERVICE_TYPES` is the only category list.

**Q2.38**  
**Question:** What does admin Overview show?  
**Answer:** Counts from directory/about aggregations (and related admin fetches), not a second database.  
**Relevant file:** `backend/controllers/directoryController.js`  
**Relevant function:** `getAboutOverview`  
**Why this answer is correct:** `Promise.all` aggregations on the same Mongo.

**Q2.39**  
**Question:** Is this a dispatch / ambulance-tracking system?  
**Answer:** No. It is a directory plus `tel:`. Admin sees taps, not live radio.  
**Relevant file:** `AppContext.tsx`  
**Relevant function:** `callContact`  
**Why this answer is correct:** No maps SDK, no WebSocket dispatch.

**Q2.40**  
**Question:** Why seed data at API boot?  
**Answer:** First deploy should have admin (if env set), legal docs, site contact, and 119/102.  
**Relevant file:** `backend/index.js`  
**Relevant function:** `startServer`  
**Why this answer is correct:** `ensureAdminUser`, `ensurePolicy`, `ensureCriticalContacts`, etc. run before `listen`.

---

### Level 3 — Code-specific

**Q3.1**  
**Question:** Show where the session JWT is created.  
**Answer:** `generateToken` inside `verifyOtp` (and Google `upsertGoogleUser`), not in `loginUser`.  
**Relevant file:** `backend/controllers/authController.js`  
**Relevant function:** `generateToken`, `verifyOtp`  
**Why this answer is correct:** `loginUser` returns `requiresOtp: true` only.

**Q3.2**  
**Question:** What does `loginUser` return on success?  
**Answer:** JSON with `requiresOtp`, `purpose: 'login'`, email, message. No `token`.  
**Relevant file:** `backend/controllers/authController.js`  
**Relevant function:** `loginUser`  
**Why this answer is correct:** The `res.json` block has no `generateToken`.

**Q3.3**  
**Question:** How is the OTP hashed?  
**Answer:** SHA-256 hex via Node `crypto`, function `hashOtp`.  
**Relevant file:** `backend/controllers/authController.js`  
**Relevant function:** `hashOtp`  
**Why this answer is correct:** `crypto.createHash('sha256').update(String(code)).digest('hex')`.

**Q3.4**  
**Question:** What happens on a wrong OTP?  
**Answer:** `attempts += 1`, 400 `'Incorrect verification code'`. After 5, 429 and document deleted.  
**Relevant file:** `backend/controllers/authController.js`  
**Relevant function:** `verifyOtp`  
**Why this answer is correct:** `MAX_ATTEMPTS` is 5.

**Q3.5**  
**Question:** How does `authenticate` read the token?  
**Answer:** `Authorization` header, strip `Bearer `.  
**Relevant file:** `backend/middleware/authMiddleware.js`  
**Relevant function:** `authenticate`  
**Why this answer is correct:** `authHeader.startsWith('Bearer ') ? split(' ')[1]`.

**Q3.6**  
**Question:** Does `authorizeRoles` read the JWT `role` claim?  
**Answer:** No. It reads `req.user.role` after `User.findById`.  
**Relevant file:** `backend/middleware/authMiddleware.js`  
**Relevant function:** `authorizeRoles`  
**Why this answer is correct:** `roles.includes(req.user.role)`.

**Q3.7**  
**Question:** Show the line that forces pending listings.  
**Answer:** `initialStatus = requesterRole === 'admin' ? requestedStatus || 'approved' : 'pending'`.  
**Relevant file:** `backend/controllers/providerController.js`  
**Relevant function:** `createProviderProfile`  
**Why this answer is correct:** Providers cannot set approved on create.

**Q3.8**  
**Question:** Show the line that keeps pending listings off the phone.  
**Answer:** `const filters = { status: 'approved' };`  
**Relevant file:** `backend/controllers/directoryController.js`  
**Relevant function:** `buildDirectoryFilters`  
**Why this answer is correct:** Every directory query starts there.

**Q3.9**  
**Question:** How does `callContact` ignore a failed log?  
**Answer:** `void reportCallEvent(...).catch(() => {})` then `openDialer`.  
**Relevant file:** `mobileProject/src/context/AppContext.tsx`  
**Relevant function:** `callContact`  
**Why this answer is correct:** Empty catch; dialer still runs.

**Q3.10**  
**Question:** Where is bcrypt salt 8?  
**Answer:** `bcrypt.genSalt(8)` in `hashPassword`.  
**Relevant file:** `backend/models/User.js`  
**Relevant function:** `hashPassword`  
**Why this answer is correct:** Comment says 8 rounds for speed vs 10+.

**Q3.11**  
**Question:** How is CSRF skipped on GET?  
**Answer:** `SAFE_METHODS` includes GET, HEAD, OPTIONS.  
**Relevant file:** `backend/middleware/csrf.js`  
**Relevant function:** `shouldSkipCsrf`  
**Why this answer is correct:** Those methods return `next()` immediately.

**Q3.12**  
**Question:** Where is the CSRF token issued?  
**Answer:** `GET /api/csrf-token` → `getCsrfToken` → `{ csrfToken, expiresIn }`.  
**Relevant file:** `backend/index.js`, `csrf.js`  
**Relevant function:** `getCsrfToken`, `issueCsrfToken`  
**Why this answer is correct:** HMAC payload + 2 hour TTL.

**Q3.13**  
**Question:** How does admin `apiRequest` treat 401?  
**Answer:** Clears session and broadcasts `bk-auth-expired`.  
**Relevant file:** `admin/src/api/http.js`  
**Relevant function:** `broadcastAuthReset`  
**Why this answer is correct:** Provider `http.js` does not auto-clear on 401.

**Q3.14**  
**Question:** How does provider `http.js` send a photo?  
**Answer:** If `body instanceof FormData`, it deletes `Content-Type` so the browser sets the boundary.  
**Relevant file:** `provider/src/api/http.js`  
**Relevant function:** `apiRequest`  
**Why this answer is correct:** Multer needs multipart, not `application/json`.

**Q3.15**  
**Question:** What does `serializeProvider` remove?  
**Answer:** `imageData` from the object returned to clients.  
**Relevant file:** `backend/controllers/providerController.js`  
**Relevant function:** `serializeProvider`  
**Why this answer is correct:** `delete doc.imageData` plus absolute `imageUrl`.

**Q3.16**  
**Question:** How are directory reads sped up?  
**Answer:** `.lean()`, `limit` cap 100 (max 200), `Promise.all` with critical list.  
**Relevant file:** `backend/controllers/directoryController.js`  
**Relevant function:** `listDirectoryContacts`  
**Why this answer is correct:** `MAX_LIMIT = 200`.

**Q3.17**  
**Question:** How is search implemented?  
**Answer:** Mongo `$regex` with `i` on name, local name, description, location, district, phone.  
**Relevant file:** `backend/controllers/directoryController.js`  
**Relevant function:** `buildDirectoryFilters`  
**Why this answer is correct:** No Atlas Search / text index in this path.

**Q3.18**  
**Question:** What does `toUserResponse` omit?  
**Answer:** Password and anything not in that object.  
**Relevant file:** `backend/controllers/authController.js`  
**Relevant function:** `toUserResponse`  
**Why this answer is correct:** Fields are id, role, status, names, email, phone, emailVerified, createdAt.

**Q3.19**  
**Question:** How does `comparePassword` behave for Google-only users?  
**Answer:** If no password, it resolves `false`. Login also returns 400 to use Google.  
**Relevant file:** `backend/models/User.js`  
**Relevant function:** `comparePassword`, `loginUser`  
**Why this answer is correct:** `if (!this.password) return Promise.resolve(false)`.

**Q3.20**  
**Question:** Where is the reset JWT different from the session JWT?  
**Answer:** `generateResetToken` sets `purpose: 'reset'` and `expiresIn: '10m'`.  
**Relevant file:** `backend/controllers/authController.js`  
**Relevant function:** `generateResetToken`  
**Why this answer is correct:** Session `generateToken` has no `expiresIn`.

**Q3.21**  
**Question:** What does `issueOtp` do to old codes?  
**Answer:** `deleteOtps` for that email/purpose/role, then create a new row.  
**Relevant file:** `backend/controllers/authController.js`  
**Relevant function:** `issueOtp`  
**Why this answer is correct:** Only the latest code should match.

**Q3.22**  
**Question:** How does Multer store the file?  
**Answer:** `memoryStorage()`, 5 MB, field `image`, then `applyUploadedImage` copies buffer to `imageData`.  
**Relevant file:** `backend/middleware/uploadMiddleware.js`  
**Relevant function:** `buildStoredImage`, `applyUploadedImage`  
**Why this answer is correct:** Not `diskStorage` for the Mongo path.

**Q3.23**  
**Question:** How does `serveProviderImage` find the photo?  
**Answer:** Find listing by `imageUrl`, `.select('+imageData')`, send buffer; else leftover disk file.  
**Relevant file:** `backend/controllers/mediaController.js`  
**Relevant function:** `serveProviderImage`  
**Why this answer is correct:** Mongo first, `uploadsRoot` fallback.

**Q3.24**  
**Question:** What does `reviewProviderStatus` set besides status?  
**Answer:** `lastVerifiedAt` to now when reviewing.  
**Relevant file:** `backend/controllers/providerController.js`  
**Relevant function:** `reviewProviderStatus`  
**Why this answer is correct:** Admin PATCH `/:id/status`.

**Q3.25**  
**Question:** How does a provider update get blocked from changing status?  
**Answer:** Owner update leaves status unchanged (403 if they try to self-approve — status not taken from body for providers).  
**Relevant file:** `backend/controllers/providerController.js`  
**Relevant function:** `updateProvider`  
**Why this answer is correct:** Only `reviewProviderStatus` is admin PATCH status.

**Q3.26**  
**Question:** How is ownership checked?  
**Answer:** `provider.owner.toString() === req.user.id`; admins skip.  
**Relevant file:** `backend/controllers/providerController.js`  
**Relevant function:** `getProviderById` / `updateProvider` / `deleteProvider`  
**Why this answer is correct:** Mismatch → 403 `Forbidden`.

**Q3.27**  
**Question:** What does `persistAuthState` save on mobile?  
**Answer:** Token and user JSON in AsyncStorage keys `bashper.token` / `bashper.user`.  
**Relevant file:** `AppContext.tsx`  
**Relevant function:** `persistAuthState`  
**Why this answer is correct:** `multiSet` those two keys.

**Q3.28**  
**Question:** How does `loadContacts` work without a token?  
**Answer:** Returns critical lines for that category after district/GPS sort helpers.  
**Relevant file:** `AppContext.tsx`  
**Relevant function:** `loadContacts`  
**Why this answer is correct:** `if (!token)` branch filters `criticalLines`.

**Q3.29**  
**Question:** How does `performSearch` fall back offline?  
**Answer:** On fetch error, filter cached contacts + critical with `filterContactsByQuery`.  
**Relevant file:** `AppContext.tsx`  
**Relevant function:** `performSearch`  
**Why this answer is correct:** `catch` sets `isOffline` and searches cache.

**Q3.30**  
**Question:** Where is admin role checked after OTP?  
**Answer:** `completeOtp` rejects `response.user.role !== 'admin'`; `ProtectedRoute` also checks.  
**Relevant file:** `admin/src/context/AuthContext.jsx`  
**Relevant function:** `completeOtp`  
**Why this answer is correct:** A provider JWT cannot enter the dashboard.

**Q3.31**  
**Question:** What rate limits exist?  
**Answer:** 15-minute windows: API 400, CSRF 80, auth 20, OTP 12, writes 80.  
**Relevant file:** `backend/middleware/rateLimit.js`  
**Relevant function:** `apiLimiter`, `authLimiter`, `otpLimiter`, `writeLimiter`  
**Why this answer is correct:** Those `limit` numbers are in the file.

**Q3.32**  
**Question:** What does `connectDb` do on failure?  
**Answer:** Log and `process.exit(1)`. No HTTP server.  
**Relevant file:** `backend/config/db.js`  
**Relevant function:** `connectDb`  
**Why this answer is correct:** Catch block exits.

**Q3.33**  
**Question:** How are JSON APIs told not to cache?  
**Answer:** Middleware sets `Cache-Control: no-store` except `/uploads/`. ETag disabled.  
**Relevant file:** `backend/index.js`  
**Relevant function:** first `app.use` after `app.disable('etag')`  
**Why this answer is correct:** Photos set `max-age=86400` in `serveProviderImage`.

**Q3.34**  
**Question:** What does `mergeCriticalContacts` do?  
**Answer:** Prepends matching critical hotlines onto approved listings, de-duped by id.  
**Relevant file:** `backend/controllers/directoryController.js`  
**Relevant function:** `mergeCriticalContacts`  
**Why this answer is correct:** `unshift` if id not in `seen`.

**Q3.35**  
**Question:** How is `contactId` stored on a call?  
**Answer:** String, max 80 on the route, not `ObjectId`.  
**Relevant file:** `backend/models/CallEvent.js`  
**Relevant function:** `createCallEvent`  
**Why this answer is correct:** Schema type String; can be a listing id or a critical slug.

**Q3.36**  
**Question:** What does `ensureEmailRoleIndex` drop?  
**Answer:** Old unique indexes `email_1` and `googleId_1`, then `syncIndexes()`.  
**Relevant file:** `backend/models/User.js`  
**Relevant function:** `ensureEmailRoleIndex`  
**Why this answer is correct:** Error 27 IndexNotFound is ignored.

**Q3.37**  
**Question:** Where is Afghan phone validated on register?  
**Answer:** express-validator `.matches(/^(\+93|0)?[\d\s-]{8,15}$/)`.  
**Relevant file:** `backend/routes/authRoutes.js`  
**Relevant function:** `body('phoneNumber')` on `POST /register`  
**Why this answer is correct:** Same idea as `isValidAfghanPhone` on mobile.

**Q3.38**  
**Question:** What does `getCurrentUser` / `GET /api/auth/me` need?  
**Answer:** `authenticate`. Returns `toUserResponse`.  
**Relevant file:** `backend/routes/authRoutes.js`  
**Relevant function:** `getCurrentUser`  
**Why this answer is correct:** Router: `router.get('/me', authenticate, getCurrentUser)`.

**Q3.39**  
**Question:** How does `errorHandler` respond?  
**Answer:** JSON `{ message }` (and details when present), not an HTML stack page for API clients.  
**Relevant file:** `backend/middleware/errorMiddleware.js`  
**Relevant function:** `errorHandler`, `notFound`  
**Why this answer is correct:** Mounted last in `index.js`.

**Q3.40**  
**Question:** What does `User.findById(payload.id).select('-password')` do?  
**Answer:** Load the user for `req.user` without the hash.  
**Relevant file:** `backend/middleware/authMiddleware.js`  
**Relevant function:** `authenticate`  
**Why this answer is correct:** Password never attached to `req.user` on this path.

---

### Level 4 — Backend / database

**Q4.1**  
**Question:** How does Express connect to Mongo?  
**Answer:** `mongoose.connect(MONGO_URI, { autoIndex: true })`.  
**Relevant file:** `backend/config/db.js`  
**Relevant function:** `connectDb`  
**Why this answer is correct:** Only connection in the repo.

**Q4.2**  
**Question:** What does `autoIndex: true` mean here?  
**Answer:** Mongoose creates schema indexes on connect (fine for FYP size).  
**Relevant file:** `backend/config/db.js`  
**Relevant function:** `connectDb`  
**Why this answer is correct:** Passed as connect option.

**Q4.3**  
**Question:** Name the seven collections.  
**Answer:** `users`, `providerprofiles`, `callevents`, `emailotps`, `criticalcontacts`, `policies`, `sitecontacts`.  
**Relevant file:** `backend/models/*.js`  
**Relevant function:** `mongoose.model`  
**Why this answer is correct:** Default pluralization of those model names.

**Q4.4**  
**Question:** What real ObjectId refs exist?  
**Answer:** Listing `owner` → User. Call `caller` → User (optional).  
**Relevant file:** `ProviderProfile.js`, `CallEvent.js`  
**Relevant function:** schema `ref: 'User'`  
**Why this answer is correct:** OTP/policy/site are not foreign keys to User.

**Q4.5**  
**Question:** Why is `contactId` not an ObjectId?  
**Answer:** It might be a listing `_id` or a critical slug. One string field covers both.  
**Relevant file:** `backend/models/CallEvent.js`  
**Relevant function:** `createCallEvent`  
**Why this answer is correct:** Schema type String.

**Q4.6**  
**Question:** How does Mongo auto-delete OTPs?  
**Answer:** TTL index on `expiresAt` with `expireAfterSeconds: 0`.  
**Relevant file:** `backend/models/EmailOtp.js`  
**Relevant function:** `emailOtpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })`  
**Why this answer is correct:** Mongo TTL monitor drops expired docs.

**Q4.7**  
**Question:** Why `sparse` on `{ googleId, role }`?  
**Answer:** Many users have no Google id. Sparse unique only applies when `googleId` exists.  
**Relevant file:** `backend/models/User.js`  
**Relevant function:** `userSchema.index({ googleId: 1, role: 1 }, { unique: true, sparse: true })`  
**Why this answer is correct:** Password users would collide if unique without sparse.

**Q4.8**  
**Question:** What indexes help the directory?  
**Answer:** `{ status, serviceType }` and `{ district, status }` on listings.  
**Relevant file:** `backend/models/ProviderProfile.js`  
**Relevant function:** `providerSchema.index`  
**Why this answer is correct:** Matches `buildDirectoryFilters` fields.

**Q4.9**  
**Question:** Why `select: false` on `imageData`?  
**Answer:** Normal `find()` does not load the buffer. Image route uses `.select('+imageData')`.  
**Relevant file:** `backend/models/ProviderProfile.js`  
**Relevant function:** `serveProviderImage`  
**Why this answer is correct:** List APIs stay small.

**Q4.10**  
**Question:** Is there a sessions collection?  
**Answer:** No. The JWT is the session.  
**Relevant file:** `backend/controllers/authController.js`  
**Relevant function:** `generateToken`  
**Why this answer is correct:** Logout only deletes client storage.

**Q4.11**  
**Question:** How are critical contacts stored vs bundled?  
**Answer:** Mongo `CriticalContact` plus mobile `CRITICAL_CONTACTS` seed/cache.  
**Relevant file:** `backend/models/CriticalContact.js`  
**Relevant function:** `ensureCriticalContacts`  
**Why this answer is correct:** Boot ensures DB rows; phone has a fallback list.

**Q4.12**  
**Question:** What is `Policy.key`?  
**Answer:** Unique string such as privacy/terms/Benawa so one doc per legal page.  
**Relevant file:** `backend/models/Policy.js`  
**Relevant function:** `ensurePolicy`  
**Why this answer is correct:** Singleton-style documents.

**Q4.13**  
**Question:** How does `SiteContact` stay a single HQ block?  
**Answer:** Unique `key` default `'provider-contact'`.  
**Relevant file:** `backend/models/SiteContact.js`  
**Relevant function:** `ensureSiteContact`  
**Why this answer is correct:** `findOne({ key })` then create if missing.

**Q4.14**  
**Question:** Do controllers use `.populate()`?  
**Answer:** Never in this backend.  
**Relevant file:** `backend/controllers/`  
**Relevant function:** n/a  
**Why this answer is correct:** Grep of the repo is zero `populate()`.

**Q4.15**  
**Question:** What does `.lean()` change?  
**Answer:** Plain JS objects, faster, no Mongoose document methods.  
**Relevant file:** `backend/controllers/directoryController.js`  
**Relevant function:** `listDirectoryContacts`  
**Why this answer is correct:** `.find(filters).sort(...).limit(...).lean()`.

**Q4.16**  
**Question:** How are call logs queried for admin?  
**Answer:** Optional filters + `$regex` search, `sort({ calledAt: -1 })`, limit 300–500.  
**Relevant file:** `backend/controllers/callController.js`  
**Relevant function:** `listCallEvents`  
**Why this answer is correct:** No skip/page UI.

**Q4.17**  
**Question:** How is a listing deleted?  
**Answer:** `deleteProvider` after authz/ownership; photo helper may run; call rows remain.  
**Relevant file:** `backend/controllers/providerController.js`  
**Relevant function:** `deleteProvider`  
**Why this answer is correct:** `deleteOne` on `ProviderProfile` only.

**Q4.18**  
**Question:** What validation layers exist on create listing?  
**Answer:** Multer type/size, express-validator `body()`, Mongoose required/enum.  
**Relevant file:** `backend/routes/providerRoutes.js`  
**Relevant function:** `providerValidation`, `createProviderProfile`  
**Why this answer is correct:** District must be in `KANDAHAR_DISTRICTS`.

**Q4.19**  
**Question:** How does `findUserForLogin` choose a user?  
**Answer:** Email + requested role (normalized). Same email different role is a different row.  
**Relevant file:** `backend/controllers/authController.js`  
**Relevant function:** `findUserForLogin`  
**Why this answer is correct:** Compound unique `{ email, role }`.

**Q4.20**  
**Question:** What happens if forgot-password email exists on two roles?  
**Answer:** 400: reset from the matching app.  
**Relevant file:** `backend/controllers/authController.js`  
**Relevant function:** `forgotPassword`  
**Why this answer is correct:** `users.length > 1` without a role.

**Q4.21**  
**Question:** How are Google tickets stored?  
**Answer:** In-process `Map` in `googleOAuth.js`, not Mongo. Lost on restart.  
**Relevant file:** `backend/utils/googleOAuth.js`  
**Relevant function:** `createTicket`, `getTicket`  
**Why this answer is correct:** RAM only.

**Q4.22**  
**Question:** How does production pick a mail transport?  
**Answer:** OTP_DEV_MODE → log; else Brevo key; else Resend; else Gmail SMTP; else none.  
**Relevant file:** `backend/utils/emailService.js`  
**Relevant function:** `getMailTransport`  
**Why this answer is correct:** Order in that function.

**Q4.23**  
**Question:** Why not Gmail SMTP on Render free?  
**Answer:** Comment: free web services block SMTP. Use Brevo/Resend HTTPS.  
**Relevant file:** `backend/utils/emailService.js`  
**Relevant function:** `assertMailReady`  
**Why this answer is correct:** Error text tells you to set BREVO_API_KEY or RESEND_API_KEY.

**Q4.24**  
**Question:** What JSON body size is allowed?  
**Answer:** `express.json({ limit: '10mb' })`.  
**Relevant file:** `backend/index.js`  
**Relevant function:** `app.use(express.json...)`  
**Why this answer is correct:** Uploads themselves are multipart 5 MB via Multer.

**Q4.25**  
**Question:** How does CORS decide origins?  
**Answer:** `CLIENT_URL` comma list, plus localhost aliases; missing origin allowed (mobile).  
**Relevant file:** `backend/index.js`  
**Relevant function:** `resolveCorsOrigin`  
**Why this answer is correct:** `if (!origin) callback(null, true)`.

**Q4.26**  
**Question:** What is `trust proxy` for?  
**Answer:** Production: trust Render so rate limits see the real client IP.  
**Relevant file:** `backend/index.js`  
**Relevant function:** `app.set('trust proxy', 1)`  
**Why this answer is correct:** Only when `NODE_ENV === 'production'`.

**Q4.27**  
**Question:** How does `listMobileUsers` filter?  
**Answer:** Admin users API lists beneficiaries (mobile users), not all roles mixed without filter.  
**Relevant file:** `backend/controllers/usersController.js`  
**Relevant function:** `listMobileUsers`  
**Why this answer is correct:** `usersRoutes` is admin-only entire router.

**Q4.28**  
**Question:** Can admin delete a mobile user?  
**Answer:** Yes via users controller delete; listings owned by them are handled in that delete path.  
**Relevant file:** `backend/controllers/usersController.js`  
**Relevant function:** `deleteMobileUser`  
**Why this answer is correct:** Admin `authorizeRoles('admin')` on `/api/users`.

**Q4.29**  
**Question:** How are categories defined?  
**Answer:** `CATEGORY_DEFINITIONS` in `backend/data/categories.js` (icons, trilingual titles).  
**Relevant file:** `backend/data/categories.js`  
**Relevant function:** `listDirectoryCategories`  
**Why this answer is correct:** GET `/api/directory/categories` returns that array.

**Q4.30**  
**Question:** What keeps `serviceType` valid?  
**Answer:** Mongoose enum + express-validator `.isIn(SERVICE_TYPES)`.  
**Relevant file:** `backend/models/ProviderProfile.js`  
**Relevant function:** `serviceType` enum  
**Why this answer is correct:** Invalid slug cannot save.

**Q4.31**  
**Question:** How does `getDirectoryContact` treat a bad id?  
**Answer:** If not a 24-char hex ObjectId and not a critical id → 404.  
**Relevant file:** `backend/controllers/directoryController.js`  
**Relevant function:** `getDirectoryContact`  
**Why this answer is correct:** Regex `/^[a-fA-F0-9]{24}$/` before `findOne`.

**Q4.32**  
**Question:** Does listing GET include pending if you know the id?  
**Answer:** Public directory `getDirectoryContact` still requires `status: 'approved'` for provider docs.  
**Relevant file:** `backend/controllers/directoryController.js`  
**Relevant function:** `getDirectoryContact`  
**Why this answer is correct:** `findOne({ _id, status: 'approved' })`.

**Q4.33**  
**Question:** What is `__v`?  
**Answer:** Mongoose version key on documents.  
**Relevant file:** any model  
**Relevant function:** default schema  
**Why this answer is correct:** Automatic unless disabled.

**Q4.34**  
**Question:** How are timestamps enabled?  
**Answer:** `{ timestamps: true }` on schemas → `createdAt`/`updatedAt`.  
**Relevant file:** `backend/models/User.js`  
**Relevant function:** schema options  
**Why this answer is correct:** Same pattern on listings, calls, OTP.

**Q4.35**  
**Question:** What query operator is `$or` used for?  
**Answer:** District match on `district` or `location`; search across several fields.  
**Relevant file:** `backend/controllers/directoryController.js`  
**Relevant function:** `buildDirectoryFilters`  
**Why this answer is correct:** Combined with `$and` if both district and search.

**Q4.36**  
**Question:** Why `escapeRegex` on call-log search?  
**Answer:** So user search cannot inject regex special characters.  
**Relevant file:** `backend/controllers/callController.js`  
**Relevant function:** `escapeRegex`  
**Why this answer is correct:** Directory search does not escape the same way (honest gap if asked).

**Q4.37**  
**Question:** What happens to indexes if `ensureEmailRoleIndex` is skipped?  
**Answer:** An old unique `email_1` could still block a second role for the same email.  
**Relevant file:** `backend/models/User.js`  
**Relevant function:** `ensureEmailRoleIndex`  
**Why this answer is correct:** Schema compounds do not auto-drop leftover unique singles.

**Q4.38**  
**Question:** How is `payload` used on EmailOtp?  
**Answer:** Mixed type; often `{ userId, role }` so `resolveUserFromOtp` can `findById`.  
**Relevant file:** `backend/models/EmailOtp.js`  
**Relevant function:** `resolveUserFromOtp`  
**Why this answer is correct:** Prefer payload userId then email+role.

**Q4.39**  
**Question:** What does `startServer` do before listen?  
**Answer:** connectDb, ensureEmailRoleIndex, ensureAdminUser, site contact, policies, critical contacts.  
**Relevant file:** `backend/index.js`  
**Relevant function:** `startServer`  
**Why this answer is correct:** Ordered awaits in that function.

**Q4.40**  
**Question:** Why `HOST=0.0.0.0` on Render?  
**Answer:** Bind all interfaces so the platform proxy can reach the process.  
**Relevant file:** `backend/index.js`  
**Relevant function:** `app.listen(PORT, host)`  
**Why this answer is correct:** Render port-binding docs; code sets host in production.

---

### Level 5 — Difficult technical questions

**Q5.1**  
**Question:** Explain CORS vs CSRF vs JWT in *this* API.  
**Answer:** JWT proves the user. CORS limits which **websites** may call from a browser. CSRF HMAC header blocks cross-site POSTs using the browser. Mobile is not a browser but still sends CSRF because the API is shared.  
**Relevant file:** `backend/index.js`, `csrf.js`, `authMiddleware.js`  
**Relevant function:** `resolveCorsOrigin`, `csrfProtection`, `authenticate`  
**Why this answer is correct:** Three independent middleware layers.

**Q5.2**  
**Question:** Is CSRF implemented as a cookie session?  
**Answer:** No. JSON token in a client JS variable, header `X-CSRF-Token`, HMAC with `CSRF_SECRET` or `JWT_SECRET`.  
**Relevant file:** `backend/middleware/csrf.js`  
**Relevant function:** `issueCsrfToken`, `verifyCsrfToken`  
**Why this answer is correct:** `getCsrfToken` returns JSON; no `Set-Cookie` in that file. CORS `credentials: true` exists but login is still Bearer JWT.

**Q5.3**  
**Question:** Why `timingSafeEqual` in CSRF verify?  
**Answer:** Avoid timing attacks when comparing HMAC signatures.  
**Relevant file:** `backend/middleware/csrf.js`  
**Relevant function:** `verifyCsrfToken`  
**Why this answer is correct:** Length check then `crypto.timingSafeEqual`.

**Q5.4**  
**Question:** Why does `authenticate` not re-check `suspended`?  
**Answer:** It only verifies JWT and loads the user. Suspend is enforced at login/OTP/Google. An old token still works until the client deletes it.  
**Relevant file:** `backend/middleware/authMiddleware.js`  
**Relevant function:** `authenticate`  
**Why this answer is correct:** No `user.status === 'suspended'` in that function. Known limitation.

**Q5.5**  
**Question:** Why no `expiresIn` on session JWT?  
**Answer:** Product choice: valid until logout. Reset tokens *do* expire in 10 minutes. This is a security gap if the token is stolen.  
**Relevant file:** `backend/controllers/authController.js`  
**Relevant function:** `generateToken` vs `generateResetToken`  
**Why this answer is correct:** Comment: session tokens stay valid until client logout.

**Q5.6**  
**Question:** Why PKCE `code_challenge` S256 on web Google?  
**Answer:** Proof the same client that started login finishes it, without embedding the client secret in the SPA.  
**Relevant file:** `backend/utils/googleOAuth.js`  
**Relevant function:** `pkcePair`, `startGoogleLogin`  
**Why this answer is correct:** `code_challenge_method: 'S256'` in the Google URL.

**Q5.7**  
**Question:** Why in-memory Google tickets are a limitation?  
**Answer:** Render restart or second instance loses the `Map`. User mid-login fails.  
**Relevant file:** `backend/utils/googleOAuth.js`  
**Relevant function:** `createTicket`  
**Why this answer is correct:** Not Redis, not Mongo.

**Q5.8**  
**Question:** Native Google vs web Google?  
**Answer:** Android sends Google **ID token** to `POST /api/auth/google`. Web uses start URL + callback + ticket poll. Both end in `upsertGoogleUser`.  
**Relevant file:** `googleNative.ts`, `authController.js`  
**Relevant function:** `loginWithGoogle`, `upsertGoogleUser`  
**Why this answer is correct:** Two doors, one user upsert.

**Q5.9**  
**Question:** Why Helmet `contentSecurityPolicy: false`?  
**Answer:** Avoid breaking SPA/image loading with a default CSP. Other Helmet headers still apply.  
**Relevant file:** `backend/index.js`  
**Relevant function:** `helmet({ contentSecurityPolicy: false })`  
**Why this answer is correct:** Explicit option.

**Q5.10**  
**Question:** Why disable ETag?  
**Answer:** Stop caches from treating directory JSON as unchanged when listings change.  
**Relevant file:** `backend/index.js`  
**Relevant function:** `app.disable('etag')`  
**Why this answer is correct:** Combined with `Cache-Control: no-store` on non-upload paths.

**Q5.11**  
**Question:** How does CSRF retry work on the client?  
**Answer:** 403 `code: 'CSRF'` → clear token, fetch a new one, retry once (`_csrfRetry`).  
**Relevant file:** `admin/src/api/http.js`  
**Relevant function:** `apiRequest`  
**Why this answer is correct:** Same pattern in mobile `api.ts`.

**Q5.12**  
**Question:** Why regex search is a scale limit?  
**Answer:** `$regex` cannot use a simple equality index well; unescaped user input on directory; cap 200. Not pagination.  
**Relevant file:** `backend/controllers/directoryController.js`  
**Relevant function:** `buildDirectoryFilters`  
**Why this answer is correct:** No Atlas Search in this project.

**Q5.13**  
**Question:** Why `lean()` plus `toEmergencyContact`?  
**Answer:** Shape Mongo docs into the mobile `EmergencyContact` JSON (id, category, imageUrl, …).  
**Relevant file:** `backend/controllers/directoryController.js`  
**Relevant function:** `toEmergencyContact`  
**Why this answer is correct:** Listing field names differ from the app type.

**Q5.14**  
**Question:** How can the same person have two accounts?  
**Answer:** Two User documents, same email, different `role`. Login must send the role.  
**Relevant file:** `backend/models/User.js`  
**Relevant function:** unique `{ email: 1, role: 1 }`  
**Why this answer is correct:** Mobile login sends `role: 'beneficiary'`.

**Q5.15**  
**Question:** What if JWT `role` is `admin` but Mongo role was changed to `provider`?  
**Answer:** Next request `authorizeRoles('admin')` fails because it uses Mongo. Token still verifies.  
**Relevant file:** `backend/middleware/authMiddleware.js`  
**Relevant function:** `authorizeRoles`  
**Why this answer is correct:** Claim is not the source of truth.

**Q5.16**  
**Question:** Why `optionalAuthenticate` swallows verify errors?  
**Answer:** Guest/expired token should still be allowed to POST a call log so the dialer UX is not blocked.  
**Relevant file:** `backend/middleware/authMiddleware.js`  
**Relevant function:** `optionalAuthenticate`  
**Why this answer is correct:** Catch is empty; `next()` always.

**Q5.17**  
**Question:** Why password `required()` is a function?  
**Answer:** Google-only users have `googleId` and no password.  
**Relevant file:** `backend/models/User.js`  
**Relevant function:** `password.required()`  
**Why this answer is correct:** `return !this.googleId`.

**Q5.18**  
**Question:** How does `hashPassword` avoid re-hashing?  
**Answer:** Skip if password missing or not modified.  
**Relevant file:** `backend/models/User.js`  
**Relevant function:** `hashPassword`  
**Why this answer is correct:** `isModified('password')`.

**Q5.19**  
**Question:** Why `writeLimiter` skips GET?  
**Answer:** Listing/directory reads are frequent; writes are the abuse surface.  
**Relevant file:** `backend/middleware/rateLimit.js`  
**Relevant function:** `writeLimiter.skip`  
**Why this answer is correct:** Skip GET/HEAD/OPTIONS.

**Q5.20**  
**Question:** Why auth limiter 20 / OTP 12?  
**Answer:** Stop password and code guessing without blocking normal directory traffic (`apiLimiter` 400).  
**Relevant file:** `backend/middleware/rateLimit.js`  
**Relevant function:** `authLimiter`, `otpLimiter`  
**Why this answer is correct:** Mounted on auth routes in `authRoutes.js`.

**Q5.21**  
**Question:** How does `resolveUserFromOtp` avoid mixing roles?  
**Answer:** Prefer `payload.userId`, else email+role; if no role and multiple users, null.  
**Relevant file:** `backend/controllers/authController.js`  
**Relevant function:** `resolveUserFromOtp`  
**Why this answer is correct:** `users.length === 1` fallback only.

**Q5.22**  
**Question:** Why `dns.setDefaultResultOrder('ipv4first')`?  
**Answer:** Node 17+ may try IPv6 first; Gmail SMTP on some hosts needs IPv4.  
**Relevant file:** `backend/utils/emailService.js`  
**Relevant function:** top-level dns call  
**Why this answer is correct:** Comment about smtp.gmail.com.

**Q5.23**  
**Question:** Production vs local OTP send?  
**Answer:** Production awaits `sendOtpEmail` so “sent” means mailed. Dev uses background send so UI stays fast.  
**Relevant file:** `backend/controllers/authController.js`  
**Relevant function:** `issueOtp`  
**Why this answer is correct:** `NODE_ENV === 'production'` branch.

**Q5.24**  
**Question:** Why `JWT_SECRET === 'change-me-in-production'` exits?  
**Answer:** Refuse to run live with a default secret.  
**Relevant file:** `backend/index.js`  
**Relevant function:** production checks before listen  
**Why this answer is correct:** `process.exit(1)` in production.

**Q5.25**  
**Question:** Why `OTP_DEV_MODE` only warns in production?  
**Answer:** Codes print to logs; we warn but do not kill the process.  
**Relevant file:** `backend/index.js`  
**Relevant function:** production `console.warn`  
**Why this answer is correct:** Honest ops gap: could accidentally ship with OTP in logs.

**Q5.26**  
**Question:** How does `spa404Fallback` differ from API `notFound`?  
**Answer:** Static sites need HTML shell for client routes. API `notFound` returns JSON 404.  
**Relevant file:** `admin/vite.config.js`, `errorMiddleware.js`  
**Relevant function:** `spa404Fallback`, `notFound`  
**Why this answer is correct:** Two different 404 strategies.

**Q5.27**  
**Question:** Why merge critical contacts in Node, not a Mongo `$unionWith`?  
**Answer:** Different collections/shapes; small lists; `Promise.all` then `mergeCriticalContacts`.  
**Relevant file:** `backend/controllers/directoryController.js`  
**Relevant function:** `listDirectoryContacts`  
**Why this answer is correct:** In-memory merge.

**Q5.28**  
**Question:** Why `imageUrl` index?  
**Answer:** `serveProviderImage` looks up by `/uploads/filename`.  
**Relevant file:** `backend/models/ProviderProfile.js`  
**Relevant function:** `providerSchema.index({ imageUrl: 1 })`  
**Why this answer is correct:** Fast find for GET `/uploads/:filename`.

**Q5.29**  
**Question:** How does path traversal get blocked on uploads?  
**Answer:** `path.basename` must equal `req.params.filename`.  
**Relevant file:** `backend/controllers/mediaController.js`  
**Relevant function:** `serveProviderImage`  
**Why this answer is correct:** `filename !== req.params.filename` → 404.

**Q5.30**  
**Question:** Why FlashList + `memo(ContactCard)`?  
**Answer:** Avoid re-rendering every row on parent state changes.  
**Relevant file:** mobile `ContactCard`  
**Relevant function:** `React.memo`  
**Why this answer is correct:** Performance section of this FYP; no Redis.

**Q5.31**  
**Question:** Why `tabs lazy: false`?  
**Answer:** Keep Home/Search/Saved/Profile mounted so cache/state is ready (trade memory for snappy tabs).  
**Relevant file:** `mobileProject/src/navigation/BottomTabNavigator.tsx`  
**Relevant function:** tab navigator options  
**Why this answer is correct:** Explicit `lazy: false`.

**Q5.32**  
**Question:** Why search debounce on the client not the server?  
**Answer:** Server is stateless; 300 ms reduces request count. Server still regex-caps.  
**Relevant file:** `SearchScreen.tsx`  
**Relevant function:** debounce → `performSearch`  
**Why this answer is correct:** No server-side debounce middleware.

**Q5.33**  
**Question:** How does `filterContactsByDistrict` treat critical rows?  
**Answer:** Critical contacts always pass the district filter.  
**Relevant file:** `mobileProject/src/utils/helpers.ts`  
**Relevant function:** `filterContactsByDistrict`  
**Why this answer is correct:** `if (contact.isCritical) return true`.

**Q5.34**  
**Question:** Why admin Overview uses `Promise.all`?  
**Answer:** Independent aggregations in parallel.  
**Relevant file:** `backend/controllers/directoryController.js`  
**Relevant function:** `getAboutOverview`  
**Why this answer is correct:** Same pattern as directory providers + critical.

**Q5.35**  
**Question:** What does `flushSync` after admin OTP do?  
**Answer:** Force React to apply session before navigate so `ProtectedRoute` sees admin immediately.  
**Relevant file:** `admin/src/context/AuthContext.jsx`  
**Relevant function:** `completeOtp`  
**Why this answer is correct:** Avoids a frame where role is still empty.

**Q5.36**  
**Question:** Why provider 401 does not log out automatically?  
**Answer:** Implementation difference: only admin `http.js` calls `broadcastAuthReset`.  
**Relevant file:** `provider/src/api/http.js`  
**Relevant function:** `apiRequest`  
**Why this answer is correct:** Honest inconsistency if asked.

**Q5.37**  
**Question:** How is listing `status` an enum at DB level?  
**Answer:** `enum: ['pending', 'approved', 'rejected']`, default pending.  
**Relevant file:** `backend/models/ProviderProfile.js`  
**Relevant function:** schema `status`  
**Why this answer is correct:** Invalid status cannot persist.

**Q5.38**  
**Question:** Why `CallEvent.serviceType` allows `'unknown'`?  
**Answer:** Bad/missing type from the client is stored rather than failing the log (dialer still matters).  
**Relevant file:** `backend/controllers/callController.js`  
**Relevant function:** `createCallEvent`  
**Why this answer is correct:** `SERVICE_TYPES.includes(...) ? ... : 'unknown'`.

**Q5.39**  
**Question:** How does `getPublicApiBase` help images?  
**Answer:** Builds absolute `https://host/uploads/...` so SPAs on another origin can load the file.  
**Relevant file:** `backend/middleware/uploadMiddleware.js`  
**Relevant function:** `absoluteImageUrl`  
**Why this answer is correct:** `serializeProvider` uses it.

**Q5.40**  
**Question:** Why JSON `no-store` but photo `max-age=86400`?  
**Answer:** Listings change often; photos are immutable bytes per filename.  
**Relevant file:** `backend/index.js`, `mediaController.js`  
**Relevant function:** cache middleware vs `serveProviderImage`  
**Why this answer is correct:** Two Cache-Control policies.

---

### Level 6 — Challenging panel questions

**Q6.1**  
**Question:** If we steal a JWT from AsyncStorage, what happens?  
**Answer:** It works until the client deletes it. No expiry, no blacklist, `authenticate` does not check suspended.  
**Relevant file:** `backend/middleware/authMiddleware.js`  
**Relevant function:** `authenticate`, `generateToken`  
**Why this answer is correct:** Those gaps are in the code; I would add `expiresIn` and a status check first.

**Q6.2**  
**Question:** Why no `POST /logout`?  
**Answer:** Stateless JWT. Logout is `clearSession` / AsyncStorage remove. Server cannot revoke.  
**Relevant file:** `admin/src/context/AuthContext.jsx`  
**Relevant function:** `logout`  
**Why this answer is correct:** No logout route in `authRoutes.js`.

**Q6.3**  
**Question:** Could a provider approve their own clinic?  
**Answer:** Not through the intended API: create forces pending; PATCH status is `authorizeRoles('admin')`.  
**Relevant file:** `backend/routes/providerRoutes.js`  
**Relevant function:** `reviewProviderStatus`  
**Why this answer is correct:** Provider JWT on that PATCH → 403.

**Q6.4**  
**Question:** Could a citizen POST a hospital?  
**Answer:** `authorizeRoles('provider', 'admin')` on POST `/api/providers` → 403 for beneficiary.  
**Relevant file:** `backend/routes/providerRoutes.js`  
**Relevant function:** `createProviderProfile`  
**Why this answer is correct:** Role allow-list.

**Q6.5**  
**Question:** If someone GETs `/api/directory/contacts` without a token?  
**Answer:** 401 `Authentication token missing`.  
**Relevant file:** `backend/middleware/authMiddleware.js`  
**Relevant function:** `authenticate`  
**Why this answer is correct:** No Bearer.

**Q6.6**  
**Question:** If they know a pending listing’s ObjectId, does directory GET return it?  
**Answer:** No. `getDirectoryContact` requires `status: 'approved'` (or a critical id).  
**Relevant file:** `backend/controllers/directoryController.js`  
**Relevant function:** `getDirectoryContact`  
**Why this answer is correct:** `findOne({ _id, status: 'approved' })`.

**Q6.7**  
**Question:** Why not let citizens submit listings?  
**Answer:** Fake emergency numbers. Provider + admin is the trust model.  
**Relevant file:** `backend/routes/providerRoutes.js`  
**Relevant function:** `authorizeRoles('provider', 'admin')`  
**Why this answer is correct:** Design, not a missing button only.

**Q6.8**  
**Question:** Why not Google Maps?  
**Answer:** Scope is Kandahar directory + `tel:`. `expo-location` is sort-only. Maps would be a new SDK and data.  
**Relevant file:** `AppContext.tsx`  
**Relevant function:** `requestLocation`  
**Why this answer is correct:** No map component in the app.

**Q6.9**  
**Question:** Why Mongo for files instead of S3/Cloudinary?  
**Answer:** FYP simplicity + Render ephemeral disk. Cost: large BSON, no Sharp resize.  
**Relevant file:** `backend/models/ProviderProfile.js`  
**Relevant function:** `imageData` field  
**Why this answer is correct:** We did not integrate Cloudinary.

**Q6.10**  
**Question:** What breaks if Mongo is down at boot?  
**Answer:** `connectDb` exits 1; no API.  
**Relevant file:** `backend/config/db.js`  
**Relevant function:** `connectDb`  
**Why this answer is correct:** No listen without DB.

**Q6.11**  
**Question:** What if mail is not configured?  
**Answer:** `assertMailReady` throws; login/register OTP path fails with a mail error JSON. `/health` shows `mailTransport: 'none'`.  
**Relevant file:** `backend/utils/emailService.js`  
**Relevant function:** `assertMailReady`, `issueOtp`  
**Why this answer is correct:** Production cannot pretend the code was sent.

**Q6.12**  
**Question:** Is regex search injectable?  
**Answer:** Directory search interpolates the string into `$regex` without the call-log `escapeRegex`. A crafted search could be expensive. Cap 200 mitigates size, not ReDoS fully.  
**Relevant file:** `backend/controllers/directoryController.js`  
**Relevant function:** `buildDirectoryFilters`  
**Why this answer is correct:** Honest comparison with `callController.escapeRegex`.

**Q6.13**  
**Question:** Why are `/uploads` files in gitignore/ephemeral if photos are in Mongo?  
**Answer:** Leftover disk fallback in `serveProviderImage`. New uploads are memory → Mongo. Disk files can vanish.  
**Relevant file:** `backend/controllers/mediaController.js`  
**Relevant function:** `serveProviderImage`  
**Why this answer is correct:** `express.static` still mounted.

**Q6.14**  
**Question:** How would a second Render instance break Google web login?  
**Answer:** Ticket `Map` is per process; callback may hit a instance that has no ticket.  
**Relevant file:** `backend/utils/googleOAuth.js`  
**Relevant function:** `getTicket`  
**Why this answer is correct:** In-memory, not shared store.

**Q6.15**  
**Question:** If you added JWT expiry tomorrow, what else must change?  
**Answer:** Clients refresh or re-OTP; `authenticate` already maps verify errors to 401 `'Invalid or expired token'`.  
**Relevant file:** `backend/middleware/authMiddleware.js`  
**Relevant function:** `authenticate` catch  
**Why this answer is correct:** Message already mentions expired even though session tokens currently do not expire.

**Q6.16**  
**Question:** Why bcryptjs not native bcrypt?  
**Answer:** Pure JS, easier on Windows/Render without native compile. Salt 8.  
**Relevant file:** `backend/models/User.js`  
**Relevant function:** `require('bcryptjs')`  
**Why this answer is correct:** `package.json` dependency is bcryptjs.

**Q6.17**  
**Question:** Is Helmet “authentication”?  
**Answer:** No. Headers only. Auth is JWT + OTP.  
**Relevant file:** `backend/index.js`  
**Relevant function:** `helmet(...)`  
**Why this answer is correct:** Helmet does not read Bearer.

**Q6.18**  
**Question:** Why not Redux?  
**Answer:** One `AppContext` is enough for this app’s state.  
**Relevant file:** `mobileProject/src/context/AppContext.tsx`  
**Relevant function:** `AppProvider`  
**Why this answer is correct:** Redux is unused.

**Q6.19**  
**Question:** Why not pagination UI?  
**Answer:** Caps (`limit` 100/200/300). Fine for Kandahar FYP size; not a skip/page API for the phone lists.  
**Relevant file:** `backend/controllers/directoryController.js`  
**Relevant function:** `listDirectoryContacts`  
**Why this answer is correct:** No `page` query used by the mobile UI.

**Q6.20**  
**Question:** What automated tests do you have?  
**Answer:** No defending API test script in `backend/package.json`.  
**Relevant file:** `backend/package.json`  
**Relevant function:** n/a  
**Why this answer is correct:** Limitation we admit.

**Q6.21**  
**Question:** Is the mobile folder on GitHub?  
**Answer:** `mobileProject/` is gitignored from the public repo in this FYP setup; local disk still has it.  
**Relevant file:** `.gitignore`  
**Relevant function:** n/a  
**Why this answer is correct:** Do not claim the Play source is on GitHub if it is ignored.

**Q6.22**  
**Question:** How do you defend using Cursor AI?  
**Answer:** Assistant for boilerplate/docs. Architecture and rules (OTP before JWT, pending listings, approved-only directory) I can open and explain.  
**Relevant file:** `backend/controllers/authController.js`  
**Relevant function:** `loginUser`, `verifyOtp`  
**Why this answer is correct:** Ownership is demonstrated by explaining the code, not by denying tools.

**Q6.23**  
**Question:** What is the weakest security choice you shipped?  
**Answer:** Session JWT without expiry **and** `authenticate` skipping `suspended`.  
**Relevant file:** `authController.js`, `authMiddleware.js`  
**Relevant function:** `generateToken`, `authenticate`  
**Why this answer is correct:** Both are visible in source.

**Q6.24**  
**Question:** What is the weakest product choice?  
**Answer:** Kandahar-only hardcoded districts, no map, no citizen submit — or regex search at scale.  
**Relevant file:** `backend/data/serviceTypes.js`  
**Relevant function:** `KANDAHAR_DISTRICTS`  
**Why this answer is correct:** Geographic scope is explicit.

**Q6.25**  
**Question:** If Render sleeps 15 minutes, what does the user see?  
**Answer:** First request is slow (cold start). OTP email waits on a waking API. Phone may use cache/hotlines.  
**Relevant file:** `mobileProject/src/services/api.ts`  
**Relevant function:** `apiRequest` timeout  
**Why this answer is correct:** Auth timeout 45s; others 60s.

**Q6.26**  
**Question:** Why `CallEvent` is not deleted with the user?  
**Answer:** Admin statistics / audit of numbers dialed. Names were copied at tap time.  
**Relevant file:** `backend/controllers/authController.js`  
**Relevant function:** `deleteAccount`  
**Why this answer is correct:** No CallEvent delete in that function.

**Q6.27**  
**Question:** Could you fake a call log for another user?  
**Answer:** `caller` is taken from `req.user`, not from the body. Guest is `null` + name Guest. You can still POST a number you did not dial.  
**Relevant file:** `backend/controllers/callController.js`  
**Relevant function:** `createCallEvent`  
**Why this answer is correct:** Telemetry is not a proof of a completed call.

**Q6.28**  
**Question:** Why 5 MB image cap?  
**Answer:** Mongo document size and RAM (`memoryStorage`). Message `'The image size must be under 5 MB.'`  
**Relevant file:** `backend/routes/providerRoutes.js`  
**Relevant function:** `handleUpload`  
**Why this answer is correct:** `LIMIT_FILE_SIZE` from Multer.

**Q6.29**  
**Question:** What if two admins?  
**Answer:** `ensureAdminUser` migrates the earliest admin email to `ADMIN_EMAIL` rather than creating duplicates; extra admins would be a Mongo insert outside register.  
**Relevant file:** `backend/utils/ensureAdminUser.js`  
**Relevant function:** `ensureAdminUser`  
**Why this answer is correct:** Finds existing `role: 'admin'` and may retarget email.

**Q6.30**  
**Question:** Why CLI `upsertAdmin.js` as well as boot ensure?  
**Answer:** Manual repair if env bootstrap was skipped.  
**Relevant file:** `backend/scripts/upsertAdmin.js`  
**Relevant function:** script main  
**Why this answer is correct:** Separate from HTTP register.

**Q6.31**  
**Question:** Is `GET /uploads/:id` authenticated?  
**Answer:** No. Anyone with the filename URL can fetch the image. Filenames are timestamp-random.  
**Relevant file:** `backend/index.js`  
**Relevant function:** `serveProviderImage`  
**Why this answer is correct:** Route is public; security is obscurity of name + listing must exist.

**Q6.32**  
**Question:** Why not encrypt OTPs (reversible)?  
**Answer:** We only need to check equality. Hashing is enough and we cannot leak digits from Mongo.  
**Relevant file:** `backend/controllers/authController.js`  
**Relevant function:** `hashOtp`  
**Why this answer is correct:** SHA-256 compare in `verifyOtp`.

**Q6.33**  
**Question:** Why JWT is signed not encrypted?  
**Answer:** Payload `{ id, role }` is not secret. Integrity is. Password never goes in the payload.  
**Relevant file:** `backend/controllers/authController.js`  
**Relevant function:** `generateToken`  
**Why this answer is correct:** `jwt.sign` HMAC with `JWT_SECRET`.

**Q6.34**  
**Question:** How do you prevent listing XSS in the app?  
**Answer:** React Native text nodes / React DOM escape text. Policy HTML is a CMS risk if rendered unsafely — say we store HTML for legal pages and must not blindly `dangerouslySetInnerHTML` without care.  
**Relevant file:** `backend/models/Policy.js`  
**Relevant function:** policy GET controllers  
**Why this answer is correct:** Legal content is HTML in Mongo; UI must treat it as trusted admin content.

**Q6.35**  
**Question:** If the panel asks for Redis / Sharp / compression?  
**Answer:** Not in this repo. We have `lean`, limits, debounce, FlashList, photo Cache-Control 1 day.  
**Relevant file:** `backend/controllers/directoryController.js`  
**Relevant function:** `listDirectoryContacts`  
**Why this answer is correct:** Do not invent unused tech.

**Q6.36**  
**Question:** What happens on duplicate register?  
**Answer:** Same email+role verified → 409. Unverified → resend OTP, no second user.  
**Relevant file:** `backend/controllers/authController.js`  
**Relevant function:** `registerUser`  
**Why this answer is correct:** `findOne({ email, role })` branches.

**Q6.37**  
**Question:** How would you add Helmand tomorrow?  
**Answer:** Stop hardcoding only `KANDAHAR_DISTRICTS`; add `province` on listings and UI chips; keep `serviceType`.  
**Relevant file:** `backend/data/serviceTypes.js`  
**Relevant function:** `KANDAHAR_DISTRICTS`  
**Why this answer is correct:** Schema has no province field today.

**Q6.38**  
**Question:** Why is pending-until-admin not a bug?  
**Answer:** It is the product rule so fake numbers never hit `buildDirectoryFilters`.  
**Relevant file:** `backend/controllers/directoryController.js`  
**Relevant function:** `buildDirectoryFilters`  
**Why this answer is correct:** Empty citizen list until `reviewProviderStatus`.

**Q6.39**  
**Question:** What will you say if they open a file you do not remember?  
**Answer:** “This is a helper; the rule is in `loginUser` / `createProviderProfile` / `buildDirectoryFilters`.” Then Ctrl+P that name.  
**Relevant file:** those controllers  
**Relevant function:** as named  
**Why this answer is correct:** Viva is about the safety path, not every import.

**Q6.40**  
**Question:** Summarize the system in one chain they can verify in code.  
**Answer:** Password `loginUser` → email `issueOtp` → `verifyOtp`+`generateToken` → `authenticate` on GET contacts → `buildDirectoryFilters` approved → `callContact` logs `CallEvent` then `tel:`. Listings: `createProviderProfile` pending → admin `reviewProviderStatus`.  
**Relevant file:** `authController.js`, `directoryController.js`, `providerController.js`, `AppContext.tsx`  
**Relevant function:** those names  
**Why this answer is correct:** That is the actual control flow of this repository.

---

### 14.1 How to practice

Say the **Answer** out loud, then name the **file** and **function**. If you cannot name the function, you are not ready for Level 3–6.

Open order if they say “show code”: `loginUser` → `verifyOtp` → `authenticate` → `buildDirectoryFilters` → `createProviderProfile` → `callContact`.

This is the question bank (former Part 14). Use it with [§16 Important Code](#sec-16) and [§23](#sec-23).

---

<a id="sec-22"></a>
## 22. Quick Revision Guide

Read this the night before and again 30 minutes before the panel. If JWT, middleware, or CORS still feel unclear, read **[§0](#sec-00) first**. Then open **one** file per topic from [§23](#sec-23). Do not reread the whole booklet.

---

### 22.1 The 60-second pitch

Bashper Khidmatuna is a **Kandahar-only emergency directory**. Citizens use the **Expo app** to find and **call** approved services. Providers use a **website** to submit listings. Admins use a **separate website** to approve those listings and to manage 119/102-style hotlines. All three talk to **one Express REST API** on Render; **MongoDB** is the only database; the apps never open it. A listing starts **`pending`**. The citizen directory query always includes **`status: 'approved'`**. Tapping Call **logs** a `CallEvent` then opens **`tel:`** — we do not record the conversation.

---

### 22.2 Ten minutes (in this order)

| Min | Say this | Open |
| --- | --- | --- |
| 0–1 | Three users, three apps, one API | [§1](#sec-01) |
| 1–3 | Diagram 1 (boxes) then Diagram 7 (pending → approved → call) | `fyp-diagrams/01-high-level.png`, `07-feature-flow.png` |
| 3–5 | Password login **does not** return a JWT. `verifyOtp` calls `generateToken`. Session JWT has **no `expiresIn`**. Admin **cannot** `POST /register`. | `authController.js` |
| 5–7 | `createProviderProfile` forces `pending`. `reviewProviderStatus` is admin-only. `buildDirectoryFilters` starts with `approved`. | `providerController.js`, `directoryController.js` |
| 7–8 | `callContact` → `POST /api/calls` (ignored on failure) → `Linking.openURL('tel:…')`. | `AppContext.tsx` |
| 8–9 | Limits: Kandahar, no map, JWT no expiry, no logout API, `authenticate` skips `suspended`, regex search, no tests. | [§20](#sec-20) |
| 9–10 | Must-not-claim list (below). | — |

---

### 22.3 Must-name functions

| Topic | Function | File |
| --- | --- | --- |
| Register | `registerUser` | `backend/controllers/authController.js` |
| Password step | `loginUser` (OTP only, **no** JWT) | same |
| Session birth | `verifyOtp` → `generateToken` | same |
| Google web | `startGoogleLogin` / `upsertGoogleUser` | same + `googleOAuth.js` |
| Gate | `authenticate` then `authorizeRoles` | `backend/middleware/authMiddleware.js` |
| Admin seed | `ensureAdminUser` | `backend/utils/ensureAdminUser.js` |
| New listing | `createProviderProfile` | `backend/controllers/providerController.js` |
| Approve | `reviewProviderStatus` | same |
| Directory | `buildDirectoryFilters`, `listDirectoryContacts` | `backend/controllers/directoryController.js` |
| Call log | `createCallEvent` | `backend/controllers/callController.js` |
| Mobile call | `callContact` | `mobileProject/src/context/AppContext.tsx` |
| Hash | `hashPassword` / `comparePassword` | `backend/models/User.js` |
| CSRF | `issueCsrfToken` / `verifyCsrfToken` | `backend/middleware/csrf.js` |

---

### 22.4 Must **not** claim

| If they ask… | Truth in this repo |
| --- | --- |
| Axios? | **`fetch`** in `api.ts` / `http.js` |
| Cloudinary / S3? | **`imageData` Buffer** on the listing + `/uploads/:id` |
| Redux / Formik? | **`AppContext`** / React state |
| `bcrypt` native? | **`bcryptjs`**, salt **8** |
| `TermsScreen.tsx`? | **`PrivacyScreen kind="terms"`** |
| Map / chat / push? | **Not built.** GPS is **sort only**. |
| Pagination UI? | **Caps** (`limit(100/200/300)`), no skip/page controls |
| `.populate()`? | **Zero** uses |
| `backend/services/`? | **No such folder** — logic in controllers + `utils/` |
| Admin self-signup? | **403** + `ensureAdminUser` from env |
| JWT expiry? | Session token: **no `expiresIn`**. Reset JWT: **10 minutes** |
| Logout API? | **None.** Clients delete storage. |
| Favorites in Mongo? | **AsyncStorage** only |
| Citizen-added hospitals? | **Providers POST**; directory is **approved** only |

---

### 22.5 One-line answers (highest frequency)

**What is the project?** Kandahar emergency directory: find, save, call approved services.  
**Who are the users?** `beneficiary` (mobile), `provider` (provider site), `admin` (admin site).  
**Where is the API?** Express 5 in `backend/index.js`; production `https://bashperkhidmatuna-api.onrender.com`.  
**How do you log in?** Email+password → `loginUser` issues OTP → `verifyOtp` issues JWT `{ id, role }`.  
**Why OTP?** Password success is not a session; email must be proved.  
**How is the password stored?** `bcryptjs` hash, salt 8, `pre('save')`; never in JWT or `toUserResponse`.  
**Can an admin register?** No. `role: 'admin'` on register → 403.  
**When does a clinic appear on the phone?** After admin `PATCH .../status` → `approved`.  
**What does Call do?** `POST /api/calls` then `tel:`. Failure of the POST still dials.  
**Is there a map?** No. `expo-location` only sorts districts.  
**Offline?** Bundled/cached **119/102**, plus last directory cache — not a full hospital replica.  
**How many collections?** Seven Mongoose models. Two real refs: listing `owner`, optional call `caller`.  
**Authorization vs JWT role claim?** `authorizeRoles` reads **`req.user.role` from Mongo**, not the JWT string.  
**Suspended user with an old token?** `authenticate` does **not** re-check `status` (known gap).  
**CSRF?** HMAC cookie/header, 2 hours; extra check on writes, not a login replacement.  
**Google on the websites?** PKCE; tickets in an **in-memory `Map`** (lost on restart). Native app uses ID token.  
**Search?** Mongo `$regex` on approved listings, cap 200.  
**Tests?** No test script that defends the API in `package.json`.

---

### 22.6 Demo path (if they ask you to click)

1. Provider site → Sign up / OTP → **Add contact** (lands **pending**).  
2. Admin site → Login / OTP → **Providers** → **Approve**.  
3. Mobile (signed-in beneficiary) → category → listing visible → **Call** (dialer).  
4. Admin → **Calls** page shows the `CallEvent`.  
5. Optional: guest mobile still shows **119 / 102**.

If Expo Go Google fails, that is expected (`needs-native-build`). Use email+OTP.

---

### 22.7 If they say “open the code”

| They say | You open |
| --- | --- |
| Login | `loginUser` then `verifyOtp` in `authController.js` |
| Middleware | `backend/index.js` (Helmet → CORS → limiters → CSRF) then `authMiddleware.js` |
| Approval | `createProviderProfile` + `reviewProviderStatus` + `buildDirectoryFilters` |
| Mobile state | `AppContext.tsx` |
| Admin guard | `admin/src/components/auth/ProtectedRoute.jsx` |
| Image | `uploadMiddleware.js` + `applyUploadedImage` + `serveProviderImage` |
| Token create | `generateToken` (no `expiresIn`) vs `generateResetToken` (`10m`) |

Full tables: [§16 Important Code](#sec-16) and [§23](#sec-23).

---

### 22.8 Security vs limits (do not mix)

**We did implement:** bcryptjs passwords, hashed OTPs (SHA-256, 10 min, 5 tries), JWT Bearer, role middleware, ownership checks, Helmet, CORS allowlist, rate limits, CSRF on writes, pending-until-admin, directory `approved` only, `toUserResponse` strips password, Multer 5 MB memory.

**We did not implement (say so):** session JWT expiry, token blacklist / logout route, `authenticate` re-reading `suspended`, Redis, Sharp/image CDN, pagination, automated tests, SMS OTP.

Lead with **scope** (Kandahar, no map, no citizen submit), then **session**, then **scale**. That order is [§20](#sec-20).

---

---

<a id="sec-23"></a>
## 23. Code Location Index

> When they say “show me X”, use the row: UI → function → HTTP → route → middleware → controller → model.

Use this in viva when they say **“show me login”** or **“where is service creation?”** Read the row top to bottom: UI → function → HTTP → route file → middleware → controller → model.

**Legend**

| Word | Meaning in this repo |
| --- | --- |
| Frontend | Screen/page the user touches |
| Function | Client function that fires |
| API | HTTP method + path |
| Route | Express file under `backend/routes/` |
| Middleware | Extra gates on that path (plus global Helmet/CORS/`apiLimiter`/CSRF/`writeLimiter` on writes) |
| Controller | Function in `backend/controllers/` |
| Model | Mongoose model |
| — | That layer does not exist for this feature |

Global write stack (every POST/PUT/PATCH/DELETE except skipped paths): `csrfProtection` then `writeLimiter` in `backend/index.js`. GET directory skips CSRF.

---

### Jump table (ask → section)

| You ask | Go to |
| --- | --- |
| Where is login? | 15.1 |
| Registration / signup | 15.2 |
| Logout | 15.3 |
| User (citizen account) | 15.4 |
| Provider | 15.5 |
| Admin | 15.6 |
| Services / listings / hospitals | 15.7 |
| Search | 15.8 |
| Filtering / district | 15.9 |
| Emergency call | 15.10 |
| Image upload | 15.11 |
| Language | 15.12 |
| Offline | 15.13 |
| Pagination | 15.14 |
| Validation | 15.15 |
| Error handling | 15.16 |
| Database connection | 15.17 |
| Authentication | 15.18 |
| Authorization | 15.19 |
| OTP / Google / approve / favorites / CSRF | 15.20 extras |

---

### 15.1 Login

Password login is **two hops**: `POST /login` then `POST /verify-otp`. JWT is created only in `verifyOtp`.

#### Citizen (mobile)

| Layer | Location |
| --- | --- |
| Frontend | `mobileProject/src/screens/LoginScreen.tsx` then `OtpScreen.tsx` |
| Function | `handleSubmit` → `AppContext.login` → `loginRequest`; then `verifyEmailOtp` → `verifyOtpRequest` |
| API | `POST /api/auth/login` then `POST /api/auth/verify-otp` |
| Route | `backend/routes/authRoutes.js` `POST /login`, `POST /verify-otp` |
| Middleware | `authLimiter` + validators; then `otpLimiter` + validators; CSRF + `writeLimiter` |
| Controller | `loginUser` then `verifyOtp` in `authController.js` |
| Model | `User` (`role: beneficiary`) + `EmailOtp` |

#### Provider website

| Layer | Location |
| --- | --- |
| Frontend | `provider/src/pages/Login.jsx` then `Otp.jsx` |
| Function | `handleSubmit` → `loginUser({ role: 'provider' })`; then `verifyOtp` → `AuthContext.persistSession` |
| API | Same `/api/auth/login` and `/verify-otp` with `role: 'provider'` |
| Route | `authRoutes.js` |
| Middleware | Same as citizen |
| Controller | `loginUser`, `verifyOtp` (`normalizeRole`) |
| Model | `User` role `provider` + `EmailOtp` |

Token key: `ec_auth_token` (`provider/src/utils/authStorage.js`).

#### Admin website

| Layer | Location |
| --- | --- |
| Frontend | `admin/src/pages/Login.jsx` then `Otp.jsx` |
| Function | `AuthContext.login` (forces `role: 'admin'`) then `completeOtp` (`flushSync`) |
| API | Same `/api/auth/login` and `/verify-otp` with `role: 'admin'` |
| Route | `authRoutes.js` |
| Middleware | Same + later dashboard APIs use `authorizeRoles('admin')` |
| Controller | `loginUser`, `verifyOtp` |
| Model | `User` role `admin` (seeded by `ensureAdminUser`) |

Token key: `bk_admin_token`. Router guard: `ProtectedRoute.jsx`.

Google login is **not** this path: mobile `signInWithGoogleNative` → `POST /api/auth/google`; web `startGoogleLogin` → ticket poll. See 15.20.

---

### 15.2 Registration

**No admin register.** Validator + `registerUser` block `role: 'admin'`.

#### Citizen

| Layer | Location |
| --- | --- |
| Frontend | `SignupScreen.tsx` then `OtpScreen.tsx` |
| Function | `handleSubmit` → `AppContext.register` → `registerRequest`; then `verifyEmailOtp` |
| API | `POST /api/auth/register` then `POST /api/auth/verify-otp` (`purpose: 'register'`) |
| Route | `authRoutes.js` `POST /register`, `POST /verify-otp` |
| Middleware | `authLimiter` + body validators (name, Afghan phone, password min 8, role provider/beneficiary); then `otpLimiter` |
| Controller | `registerUser` then `verifyOtp` |
| Model | `User.create` pending → OTP → `status: 'active'` |

#### Provider

| Layer | Location |
| --- | --- |
| Frontend | `provider/src/pages/SignUp.jsx` then `Otp.jsx` |
| Function | `handleSubmit` → `registerUser({ role: 'provider' })` |
| API / route / controller / model | Same as citizen with `role: 'provider'` |

Google **signup** on provider passes `allowCreate: true` into `startGoogleLogin`. Google **login** does not.

---

### 15.3 Logout

**There is no `POST /logout` and no token blacklist.**

| Layer | Location |
| --- | --- |
| Frontend | Mobile `ProfileScreen.tsx`; provider `Header.jsx` / `Profile.jsx`; admin sidebar / `AuthContext` |
| Function | Mobile `AppContext.logout`; provider `logout` + `clearAuthSession`; admin `logout` + `clearSession` |
| API | — |
| Route | — |
| Middleware | — |
| Controller | — |
| Model | — |

Clears `bashper.token` / `ec_auth_token` / `bk_admin_token`. Admin **also** auto-logout on any `apiRequest` 401 (`broadcastAuthReset`). Provider 401 does **not**.

---

### 15.4 User (citizen account)

| Concern | Frontend | Function | API | Route | Middleware | Controller | Model |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Current user | `hydrate` / Account | `fetchCurrentUser` | `GET /api/auth/me` | `authRoutes.js` | `authenticate` | `getCurrentUser` | `User` |
| Edit name/phone | `AccountScreen.tsx` | `updateProfile` → `updateProfileRequest` | `PATCH /api/auth/me` | `authRoutes.js` | `authenticate` + validators | `updateProfile` | `User` |
| Delete self | `ProfileScreen.tsx` | `deleteAccount` | `DELETE /api/auth/delete` | `authRoutes.js` | `authenticate` | `deleteAccount` | `User` + owned `ProviderProfile` + `EmailOtp` |
| Admin list/delete citizens | `admin/src/pages/Users.jsx` | `fetchAppUsers`, `deleteAppUser` | `GET /api/users`, `DELETE /api/users/:id` | `usersRoutes.js` | `authenticate` + `authorizeRoles('admin')` | `listMobileUsers`, `deleteMobileUser` | `User` (`role: beneficiary` only) |

`PUT /api/auth/me` exists and calls the same `updateProfile`; **clients use PATCH**.

---

### 15.5 Provider (account + own listings)

| Concern | Frontend | Function | API | Route | Middleware | Controller | Model |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Login/signup | `Login.jsx` / `SignUp.jsx` / `Otp.jsx` | `loginUser` / `registerUser` / `verifyOtp` / `persistSession` | `/api/auth/*` `role: provider` | `authRoutes.js` | limiters + CSRF | `loginUser` / `registerUser` / `verifyOtp` | `User` |
| Dashboard list | `Home.jsx` | `fetchMyProviders` | `GET /api/providers/mine` | `providerRoutes.js` `GET /mine` | `authenticate` + `authorizeRoles('provider','admin')` | `getMyProviders` | `ProviderProfile` `owner = req.user.id` |
| Create listing | `AddContact.jsx` | `createProviderProfile` | `POST /api/providers` | `POST /` | auth + roles + **multer** + `providerValidation` | `createProviderProfile` | `ProviderProfile` **pending** |
| Read one | `ViewContact.jsx` / `EditContact.jsx` | `getProviderById` | `GET /api/providers/:id` | `GET /:id` | auth + roles + **owner 403** | `getProviderById` | `ProviderProfile` |
| Update | `EditContact.jsx` | `updateProviderProfile` | `PUT /api/providers/:id` | `PUT /:id` | auth + multer + validators + owner | `updateProvider` | `ProviderProfile` (status **unchanged**) |
| Delete listing | `Home.jsx` `handleDelete` | `deleteProviderProfile` | `DELETE /api/providers/:id` | `DELETE /:id` | auth + roles + owner | `deleteProvider` | `ProviderProfile` |
| Account | `Profile.jsx` | `fetchCurrentUser`, `deleteAccount` | `GET /api/auth/me`, `DELETE /api/auth/delete` | `authRoutes.js` | `authenticate` | `getCurrentUser`, `deleteAccount` | `User` |
| Approve | **not this app** | unused export `reviewProviderStatus` | `PATCH /api/providers/:id/status` | admin only | see 15.6 | `reviewProviderStatus` | `status` |

Provider `App.jsx` has **no `ProtectedRoute`**. Security is the API + owner check.

---

### 15.6 Admin

| Concern | Frontend | Function | API | Route | Middleware | Controller | Model |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Login | `admin/src/pages/Login.jsx` + `Otp.jsx` | `AuthContext.login`, `completeOtp` | `/api/auth/login` + `/verify-otp` | `authRoutes.js` | `authLimiter` / `otpLimiter` | `loginUser`, `verifyOtp` | `User` admin |
| Seed admin | — | boot | — | `index.js` `startServer` | — | `ensureAdminUser` | `User` |
| Router lock | `ProtectedRoute.jsx` wrapping `DashboardLayout` | `isAuthenticated && role === 'admin'` | — | `admin/src/App.jsx` | — | — | — |
| Review listings | `Providers.jsx` | `fetchProviders`, `reviewProviderStatus`, `deleteProviderProfile` | `GET /api/providers`, `PATCH .../status`, `DELETE /api/providers/:id` | `providerRoutes.js` | `authorizeRoles('admin')` on list + patch | `getProviders`, `reviewProviderStatus`, `deleteProvider` | `ProviderProfile` |
| Users | `Users.jsx` | `fetchAppUsers`, `deleteAppUser` | `/api/users` | `usersRoutes.js` | admin JWT | `listMobileUsers`, `deleteMobileUser` | `User` |
| Call log | `Calls.jsx` | `fetchCallEvents` | `GET /api/calls` | `callRoutes.js` | admin JWT | `listCallEvents` | `CallEvent` |
| Hotlines | `CriticalContacts.jsx` | create/update/delete helpers | `/api/critical-contacts` | `criticalContactRoutes.js` | admin JWT | `criticalContactController.js` | `CriticalContact` |
| Legal / HQ | `Policy.jsx` `Terms.jsx` `Benawa.jsx` `SiteContact.jsx` | `updatePolicy` / `updateSiteContact` | `PUT /api/policy*`, `PUT /api/site/contact` | `policyRoutes.js`, `siteRoutes.js` | admin on PUT | policy + site controllers | `Policy`, `SiteContact` |
| Health footnote | `Sidebar.jsx` | `pingHealth` | `GET /health` | `index.js` | `apiLimiter` skip health | inline handler | — |

Admin **cannot** `POST /api/auth/register`.

---

### 15.7 Services (listings / hospitals / pharmacies / NGOs)

Eight slugs, **one** pipeline: `police`, `ambulance`, `firefighters`, `hospital`, `pharmacy`, `clinic`, `ngo`, `rescue` (`backend/data/serviceTypes.js`).

#### Citizen views a category

| Layer | Location |
| --- | --- |
| Frontend | `HomeScreen.tsx` `CategoryCard` → `CategoryScreen.tsx` → `ContactCard` → `ContactScreen.tsx` |
| Function | `navigateToCategory` → `loadContacts(slug)` → `fetchContactsByCategory` |
| API | `GET /api/directory/contacts?category=hospital` (Bearer) |
| Route | `directoryRoutes.js` `GET /contacts` |
| Middleware | `authenticate` (GET skips CSRF) |
| Controller | `listDirectoryContacts` → `buildDirectoryFilters` `{ status: 'approved', serviceType }` |
| Model | `ProviderProfile` + merged `CriticalContact` |

Guest UI: `DirectoryAuthGate.tsx`. Detail: `GET /api/directory/contacts/:id` → `getDirectoryContact`.

#### Provider creates a service (“where is service creation?”)

| Layer | Location |
| --- | --- |
| Frontend | `provider/src/pages/AddContact.jsx` |
| Function | `handleSubmit` → `validateProviderImage` → `buildProviderFormData` → `createProviderProfile` |
| API | `POST /api/providers` multipart field `image` |
| Route | `providerRoutes.js` `POST /` |
| Middleware | `authenticate`, `authorizeRoles('provider','admin')`, `handleUpload` (`upload.single('image')`), `providerValidation` |
| Controller | `createProviderProfile` (`status` forced `pending`) |
| Model | `ProviderProfile` `owner: req.user.id` |

Invisible on the phone until admin **15.6 Review listings**.

---

### 15.8 Search

| Layer | Location |
| --- | --- |
| Frontend | `SearchScreen.tsx` (Home `SearchBar` only **navigates** to `/search`) |
| Function | debounce 300 ms, ≥ 2 chars → `performSearch` → `searchContactsRemote` |
| API | `GET /api/directory/contacts?search=...` optional `&district=` |
| Route | `directoryRoutes.js` `GET /contacts` |
| Middleware | `authenticate` |
| Controller | `listDirectoryContacts` / `buildDirectoryFilters` `$regex` |
| Model | approved `ProviderProfile` |

Offline fallback: `filterContactsByQuery` in `helpers.ts` on cache. Admin search boxes: `Users.jsx` / `Providers.jsx` / `Calls.jsx` (`?search=` on those list APIs). **`fetchDistricts` is never called.**

---

### 15.9 Filtering (location / category / status)

| Layer | Location |
| --- | --- |
| Frontend | `CategoryScreen.tsx` chips `KANDAHAR_DISTRICTS`; admin `<select>` status/serviceType |
| Function | `setSelectedDistrict`; `requestLocation`; `filterContactsByDistrict`; `sortContactsByLocation`; admin `setFilters` |
| API | Directory `?category=` `&district=`; admin `?status=` `?serviceType=` |
| Route | `directoryRoutes.js` / `providerRoutes.js` / `usersRoutes.js` / `callRoutes.js` |
| Middleware | Directory: `authenticate`. Admin lists: `authorizeRoles('admin')` |
| Controller | `buildDirectoryFilters` / provider `buildFilters` |
| Model | `ProviderProfile.district` |

**No province picker. No map.** Critical rows always pass the mobile district filter (`isCritical`).

---

### 15.10 Emergency call

| Layer | Location |
| --- | --- |
| Frontend | `HomeScreen.tsx` SOS; `ContactCard.tsx`; `ContactScreen.tsx` |
| Function | `callContact` → `reportCallEvent` (fire-and-forget) + `openDialer` |
| API | `POST /api/calls` **and** `tel:` (not HTTP) |
| Route | `callRoutes.js` `POST /` |
| Middleware | `optionalAuthenticate` + validators + CSRF + `writeLimiter` |
| Controller | `createCallEvent` |
| Model | `CallEvent` (`caller` null if guest) |

If POST fails, **the call still happens**. Admin read: `GET /api/calls` → `listCallEvents` (cap 300).

Hotlines 119/102: `CRITICAL_CONTACTS` / `GET /api/directory/critical` → `listCriticalContacts` (no JWT).

---

### 15.11 Image upload

| Layer | Location |
| --- | --- |
| Frontend | `AddContact.jsx` / `EditContact.jsx` file input; display: mobile `ContactCard` / `Image`, admin `ProviderImage.jsx` |
| Function | `validateProviderImage`; `buildProviderFormData`; `resolveImageUrl` |
| API | `POST` or `PUT /api/providers` field `image`; later `GET /uploads/:filename` |
| Route | `providerRoutes.js` `handleUpload`; `index.js` `app.get('/uploads/:filename', serveProviderImage)` |
| Middleware | `multer` `memoryStorage` 5 MB `fileFilter` |
| Controller | `applyUploadedImage` / `buildStoredImage`; `serveProviderImage` |
| Model | `ProviderProfile.imageData` (Buffer, `select: false`), `imageUrl`, `imageMimeType` |

**Not Cloudinary.** Disk folder is a cache; Mongo buffer is source of truth.

---

### 15.12 Language

| Layer | Location |
| --- | --- |
| Frontend | Mobile Profile language panel; admin sidebar + `AuthLanguageBar.jsx`; provider `LanguageSwitcher.jsx` |
| Function | Mobile `setLanguageCode` / `t()`; admin `LanguageContext` `t`; provider `translate(en, ps, dr)` |
| API | **None** for switching UI language. Legal/HQ: `GET /api/policy`, `/terms`, `/benawa`, `GET /api/site/contact` |
| Route | `policyRoutes.js`, `siteRoutes.js` |
| Middleware | GET public; PUT admin JWT |
| Controller | `getPolicy` / `updatePolicy` (and terms/benawa); `getSiteContact` |
| Model | `Policy`, `SiteContact` (`{ en, ps, dr }`). Chrome strings are **not** in Mongo |

Storage: `bashper.language`. Websites set `document.dir` rtl for ps/dr.

---

### 15.13 Offline mode

| Layer | Location |
| --- | --- |
| Frontend | Home SOS + Header offline badge |
| Function | `hydrate`, `seedCriticalDirectory`, `loadContacts` / `performSearch` `catch`, `sanitizeCriticalContacts` |
| API | None required for 119/102. Cache from last `GET /api/directory/contacts` and `/critical` |
| Route | — while offline |
| Middleware | — |
| Controller | — |
| Model | AsyncStorage `bashper.contacts-cache`, `bashper.critical-contacts-v2`, `bashper.token`. **Not** a Mongo replica |

Favorites still work offline after they were saved. Search without a token stays empty.

---

### 15.14 Pagination

**There is no page/skip pagination UI.**

| Layer | Location |
| --- | --- |
| Frontend | — (lists dump one response) |
| Function | — |
| API | Optional `?limit=` on directory; call log default 300 max 500 |
| Route | `directoryRoutes.js`, `callRoutes.js` |
| Middleware | as those list routes |
| Controller | `listDirectoryContacts` `MAX_LIMIT = 200`; `listCallEvents` clamps 300/500 |
| Model | `ProviderProfile`, `CallEvent` |

Do not claim pagination. Say **caps**.

---

### 15.15 Validation

| Where | File | Function | What |
| --- | --- | --- | --- |
| Citizen signup UI | `SignupScreen.tsx` | `handleSubmit` | name, `@`, `isValidAfghanPhone`, password ≥ 8, legal checkbox |
| Register API | `authRoutes.js` | `body(...)` | email, Afghan phone regex, password min 8, role enum |
| Listing UI | `AddContact.jsx` | HTML `required` + `validateProviderImage` | mime + 5 MB |
| Listing API | `providerRoutes.js` | `providerValidation` | `serviceType` `isIn(SERVICE_TYPES)`, district `isIn(KANDAHAR_DISTRICTS)`, phone regex |
| Upload API | `uploadMiddleware.js` | `fileFilter`, `handleUpload` | mime + `LIMIT_FILE_SIZE` → 400 |
| OTP API | `authRoutes.js` | `body('code')` | 6 numeric digits, purpose login/register/reset |
| Call API | `callRoutes.js` | `body('phoneNumber')` | required; `serviceType` `isIn(SERVICE_TYPES)` optional |

Client and server **both** exist. Bypass the form and express-validator still rejects.

---

### 15.16 Error handling

| Layer | File | Function | Behavior |
| --- | --- | --- | --- |
| Express unmatched | `errorMiddleware.js` | `notFound` | 404 `{ message: 'Route not found' }` |
| Express thrown | `errorMiddleware.js` | `errorHandler` | 500 JSON `{ message }` |
| Controllers | each `*Controller.js` | `try/catch` | Most return `res.status(400|401|403|500).json({ message })` |
| CSRF | `csrf.js` | `csrfProtection` | 403 `{ code: 'CSRF' }` |
| Rate limit | `rateLimit.js` | `authLimiter` etc. | JSON “Too many …” |
| Mobile HTTP | `api.ts` | `apiRequest` | timeout Error; CSRF retry once |
| Mobile UI | screens + `AppDialog` | `showError` / `setError` | dialogs / inline text |
| Admin HTTP | `admin/src/api/http.js` | `apiRequest` | network string; **401 → logout** |
| Provider HTTP | `provider/src/api/http.js` | `apiRequest` | throw; **401 keeps session** |
| Call POST | `AppContext.tsx` | `callContact` | `.catch(() => {})` — dialer still opens |

---

### 15.17 Database connection

| Layer | Location |
| --- | --- |
| Frontend | — |
| Function | — |
| API | — (no client DB) |
| Route | — |
| Middleware | — |
| Controller | `backend/config/db.js` `connectDb` called from `startServer` |
| Model | All seven models after connect |

`mongoose.connect(process.env.MONGO_URI, { autoIndex: true })`. Failure `process.exit(1)`. Indexes live on schemas (`User`, `ProviderProfile`, `EmailOtp` TTL, `CallEvent`). **No `populate()`.**

---

### 15.18 Authentication (whole mechanism)

| Piece | File | Function |
| --- | --- | --- |
| Hash password | `models/User.js` | `hashPassword` (bcryptjs salt 8), `comparePassword` |
| Issue OTP | `authController.js` | `issueOtp`, `hashOtp` (SHA-256) |
| Mint session JWT | `authController.js` | `generateToken` `{ id, role }` **no `expiresIn`** |
| Mint reset JWT | `authController.js` | `generateResetToken` **10 m** |
| Verify Bearer | `authMiddleware.js` | `authenticate` → `User.findById` |
| Optional Bearer | `authMiddleware.js` | `optionalAuthenticate` |
| CSRF | `csrf.js` | `getCsrfToken`, `csrfProtection` |
| Client token store | `AppContext.persistAuthState`; `authStorage.js`; `session.js` | `bashper.token` / `ec_auth_token` / `bk_admin_token` |
| Google native | `googleNative.ts` | `signInWithGoogleNative` |
| Google web | `googleOAuth.js` + `startGoogleLogin` | PKCE ticket `Map` |

Forgot password: `ForgotPasswordScreen.tsx` / admin+provider `ForgotPassword.jsx` → `POST /api/auth/forgot-password` → OTP purpose `reset` → `POST /api/auth/reset-password`.

---

### 15.19 Authorization

| Rule | File | Function |
| --- | --- | --- |
| Role allow-list | `authMiddleware.js` | `authorizeRoles('admin')` etc. Uses **Mongo `req.user.role`**, not only JWT claim |
| Directory JWT | `directoryRoutes.js` | `authenticate` — any logged-in role can GET contacts |
| Provider CRUD | `providerRoutes.js` | `authorizeRoles('provider','admin')` then owner check in controller |
| Owner 403 | `providerController.js` | `getProviderById`, `updateProvider`, `deleteProvider` |
| Admin-only list/approve | `providerRoutes.js` | `GET /` and `PATCH /:id/status` |
| Admin-only users/calls/hotlines | `usersRoutes.js`, `callRoutes.js`, `criticalContactRoutes.js` | `router.use(authenticate, authorizeRoles('admin'))` |
| UI admin lock | `ProtectedRoute.jsx` | `role !== 'admin'` → `/login` |
| UI provider | pages | `isAuthenticated` CTA; **no** `ProtectedRoute` |
| UI citizen directory | `DirectoryAuthGate.tsx` | hide grid if no `user` |
| Suspended | `loginUser` / `verifyOtp` / `upsertGoogleUser` | **not** re-checked in `authenticate` |

---

### 15.20 Extra lookups the panel still asks

| You ask | Frontend | Function | API | Route | Controller | Model |
| --- | --- | --- | --- | --- | --- | --- |
| OTP resend | `OtpScreen.tsx` | `resendOtpRequest` | `POST /api/auth/resend-otp` | `authRoutes.js` | `resendOtp` | `EmailOtp` |
| Google (Android) | `GoogleSignInButton.tsx` | `signInWithGoogleNative` → `loginWithGoogle` | `POST /api/auth/google` | `authRoutes.js` | `loginWithGoogle` / `upsertGoogleUser` | `User` |
| Google (web) | `useGoogleLogin.js` / admin `googleAuth.js` | `startGoogleLogin`, `getGoogleTicket` | `/google/start`, `/google/callback`, `/google/ticket/:id` | `authRoutes.js` | `startGoogleLogin`, `googleOAuthCallback`, `getGoogleTicket` | in-memory ticket + `User` |
| Approve listing | `admin/.../Providers.jsx` | `reviewProviderStatus` | `PATCH /api/providers/:id/status` | `providerRoutes.js` | `reviewProviderStatus` | `ProviderProfile.status` |
| Favorites | heart on `ContactCard` / `FavoritesScreen.tsx` | `toggleFavorite` | **none** | — | — | AsyncStorage |
| CSRF token | all `apiRequest` | `fetchCsrfToken` | `GET /api/csrf-token` | `index.js` | `getCsrfToken` | — |
| Health | admin sidebar | `pingHealth` | `GET /health` | `index.js` | inline | — |
| Categories list | Home grid | `fetchCategories` / `refreshCategories` | `GET /api/directory/categories` | `directoryRoutes.js` | `listDirectoryCategories` | `categories.js` data + counts |
| About totals | `AboutScreen.tsx` | `fetchAboutOverview` | `GET /api/directory/about` | `directoryRoutes.js` | `getAboutOverview` | computed, not stored |

---

### 15.21 One-breath answers

**“Where is login code?”**  
`LoginScreen.tsx` `login` → `POST /api/auth/login` → `authRoutes` → `loginUser` → `EmailOtp` → `OtpScreen` `verifyEmailOtp` → `POST /verify-otp` → `verifyOtp` → JWT in `bashper.token`.

**“Where is the service creation code?”**  
`AddContact.jsx` `handleSubmit` → `POST /api/providers` → `providerRoutes` POST `/` (JWT + multer + validators) → `createProviderProfile` → `ProviderProfile` pending → admin `PATCH .../status` before `GET /api/directory/contacts` shows it.

**“Where is logout?”**  
Client `logout` only. No backend route.

**“Where is pagination?”**  
It is not. Directory cap 200; calls cap 300.

Part 15 is the map. If the panel names a feature, open the frontend file first, then the controller.

---


<a id="sec-24"></a>
## 24. Glossary

Terms as **this repo** uses them. If a textbook meaning differs, use this column in the viva.

| Term | Meaning here |
| --- | --- |
| **`allowCreate`** | Google upsert flag. `true` for beneficiary always and for **provider signup** only. Stops a random Google login from creating a provider. |
| **`approved` / `pending` / `rejected`** | **Listing** field `ProviderProfile.status`. New listings are **pending**. Directory reads **approved** only. This is **not** `User.status`. |
| **`authenticate`** | JWT Bearer middleware: verify token, `User.findById`, set `req.user`. Does **not** reject `suspended`. |
| **`authorizeRoles(...)`** | After authenticate. Compares **`req.user.role` from Mongo** to an allow-list. 403 if not listed. |
| **Beneficiary** | Citizen role (`User.role === 'beneficiary'`). Mobile app. |
| **`bcryptjs`** | Password hasher (salt rounds **8**). Not native `bcrypt`. |
| **`buildDirectoryFilters`** | Always sets `status: 'approved'`, then optional `serviceType` / district / regex. |
| **`CallEvent`** | Telemetry row: who tapped Call, which number, `contactId` **string**. Not a recording. |
| **`codeHash`** | SHA-256 of the OTP on `EmailOtp`. Plain OTP is emailed, not stored. |
| **CORP / Helmet** | `Cross-Origin-Resource-Policy: cross-origin` so listing photos can load on other origins. CSP is **disabled** (`contentSecurityPolicy: false`). |
| **Critical contact** | Admin-managed hotline (`CriticalContact`), e.g. 119/102. Merged into directory in Node; also bundled on the phone. |
| **CSRF token** | HMAC string from `GET /api/csrf-token`, kept in a **JS variable**, sent as header `X-CSRF-Token` on POST/PATCH/PUT/DELETE. **Not** a login cookie. 2 hours. |
| **CORS** | Browser-only origin allowlist (`CLIENT_URL` in `index.js`). Not the same as CSRF or JWT. |
| **`DirectoryAuthGate`** | Mobile UI: guest sees hotlines; signed-in beneficiary loads the full approved directory. |
| **`ec_auth_token` / `bk_admin_token` / `bashper.token`** | localStorage / AsyncStorage keys for the **same** JWT idea on provider / admin / mobile. |
| **`EmailOtp`** | Collection for hashed OTP, expiry, attempt count. Mongo TTL can delete the doc when `expiresAt` passes. |
| **`ensureAdminUser`** | Boot helper: creates/updates the first admin from `ADMIN_EMAIL` / `ADMIN_PASSWORD`. |
| **Ephemeral disk** | Render wipes local files on deploy. That is why listing photos are `imageData` in Mongo. |
| **`expiresIn`** | Used on **reset** JWT (**10m**). **Not** set on session `generateToken`. |
| **`fetch`** | HTTP client on all three apps. **Axios is not used.** |
| **FlashList** | Mobile list virtualization for contacts (`@shopify/flash-list`). |
| **`generateToken`** | `jwt.sign({ id, role }, JWT_SECRET)` — **no** timer expiry. |
| **`generateResetToken`** | Short-lived JWT for forgot-password, **10 minutes**. |
| **Hash vs encryption** | Hash (bcrypt, SHA-256) cannot be reversed. Encryption can. We **hash** passwords and OTPs. JWT is **signed**, not encrypted. |
| **`imageData`** | BSON Binary/Buffer of the listing photo on `ProviderProfile`. `select: false` on normal queries. |
| **`issueOtp`** | Creates/refreshes `EmailOtp` and emails the code (`emailService`). |
| **JWT** | Session proof. Payload `{ id, role }`. Stored on the client; sent `Authorization: Bearer`. |
| **`KANDAHAR_DISTRICTS`** | Hardcoded district list. There is **no** province field. Mobile chips use this constant; `GET /api/directory/districts` exists but the UI does not call it. |
| **`lean()`** | Mongoose: plain objects for directory reads (faster, no document methods). |
| **`listDirectoryContacts`** | Approved listings + critical contacts, `updatedAt` sort, `limit` cap. **Does not** GPS-sort. Phone sort is `sortContactsByLocation`. |
| **Middleware** | Function that runs before the controller (Helmet, CORS, CSRF, JWT, roles). |
| **Multer `memoryStorage`** | Upload stays in RAM (5 MB cap), then saved onto the Mongo document — not a disk folder for new uploads. |
| **NativeWind** | Installed/wired on mobile; **zero `className` screens** in the inspected UI. |
| **`optionalAuthenticate`** | Call logging: attaches `req.user` if a token exists, else guest (`caller: null`). |
| **`OTP_DEV_MODE`** | If set, OTP may be logged for development. Warns; does **not** `process.exit`. |
| **Owner check** | `provider.owner.toString() === req.user.id` (admins bypass via role). |
| **`.populate()`** | Mongoose join helper. **Not used** anywhere in this backend. |
| **`PrivacyScreen`** | One screen; `kind="terms"` for terms. There is **no** `TermsScreen.tsx`. |
| **`ProtectedRoute`** | Admin React guard: token **and** `role === 'admin'`. Provider app has **no** equivalent. |
| **`ProviderProfile`** | A **listing** (hospital, police, …). There is no separate Services collection. |
| **`req.user`** | Mongo user document (minus password) attached by `authenticate`. |
| **`reviewProviderStatus`** | Admin PATCH: `pending`/`approved`/`rejected` + `lastVerifiedAt`. |
| **`serviceType`** | Listing category slug: `police`, `ambulance`, `firefighters`, `hospital`, `pharmacy`, `clinic`, `ngo`, `rescue`. |
| **`SiteContact` / `Policy`** | Singleton-style docs (`key`) for footer contact and legal HTML. |
| **`sortContactsByLocation`** | Phone helper: after `expo-location` reverse-geocode, listings whose district string matches bubble up. Not a map. |
| **SPA `404.html`** | Admin/provider Vite plugin copies `index.html` to `404.html` so Render reloads keep React alive. |
| **`suspended`** | `User.status`. Enforced at login/OTP/Google. **Not** re-checked in `authenticate`. |
| **`tel:`** | OS dialer URL. The product places a **phone call**, not an in-app call. |
| **Ticket (`googleOAuth.js`)** | In-memory PKCE login ticket for **web** Google. Lost on process restart. |
| **`toUserResponse`** | Safe user JSON: id, role, status, names, email, phone, `emailVerified`. **No password.** |
| **`upsertGoogleUser`** | Finds or creates a user from a Google profile, then issues the session JWT. |
| **`User.status`** | `pending` (until OTP), `active`, `suspended`. Different from listing `ProviderProfile.status`. |
| **`verifyOtp`** | Checks hash, attempts, expiry; sets `emailVerified`; **issues the session JWT**. |
| **401 vs 403** | 401 = not logged in / bad token. 403 = logged in but not allowed (role, CSRF, suspended at login). |

**Seven collections:** `users`, `providerprofiles`, `callevents`, `emailotps`, `criticalcontacts`, `policies`, `sitecontacts`.

**Three frontends, one API:** mobile + admin + provider → `backend/index.js` → Mongoose → MongoDB.

---

*End of FYP defense documentation. If the jargon is hard, start at [§0](#sec-00). If you only have minutes, start at [§22](#sec-22).*
