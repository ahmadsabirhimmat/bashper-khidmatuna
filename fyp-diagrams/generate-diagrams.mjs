import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const GREEN = { fill: "#0b3d1c", stroke: "#0b3d1c", text: "#86efac", sub: "#86efac" };
const C = {
  client: GREEN,
  backend: GREEN,
  security: GREEN,
  data: GREEN,
  actor: GREEN,
  error: GREEN,
  google: GREEN,
  admin: GREEN,
};
const ARROW = "#86efac";

function esc(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function wrap(width, height, title, body) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="100%" height="100%" fill="#000000"/>
  <text x="${width / 2}" y="32" text-anchor="middle" fill="#ecfdf5" font-size="20" font-weight="700" font-family="Segoe UI, Arial, sans-serif">${esc(title)}</text>
  <defs>
    <marker id="arrow" viewBox="0 0 10 7" refX="9" refY="3.5" markerWidth="10" markerHeight="7" orient="auto">
      <polygon points="0 0, 10 3.5, 0 7" fill="${ARROW}"/>
    </marker>
    <marker id="arrowBlue" viewBox="0 0 10 7" refX="9" refY="3.5" markerWidth="10" markerHeight="7" orient="auto">
      <polygon points="0 0, 10 3.5, 0 7" fill="${ARROW}"/>
    </marker>
  </defs>
  ${body}
</svg>`;
}

function node(x, y, w, h, title, sub, theme = "backend") {
  const c = C[theme];
  const lines = Array.isArray(sub) ? sub.filter(Boolean) : sub ? [sub] : [];
  const titleY = lines.length ? y + 28 : y + h / 2 + 5;
  const texts = [
    `<text x="${x + w / 2}" y="${titleY}" text-anchor="middle" fill="${c.text}" font-family="Segoe UI, Arial, sans-serif" font-size="15" font-weight="700">${esc(title)}</text>`,
    ...lines.map(
      (line, i) =>
        `<text x="${x + w / 2}" y="${titleY + 18 + i * 16}" text-anchor="middle" fill="${c.sub}" font-family="Segoe UI, Arial, sans-serif" font-size="12">${esc(line)}</text>`
    ),
  ];
  return {
    x,
    y,
    w,
    h,
    svg: `<g>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.round(h / 2)}" fill="${c.fill}" stroke="${c.stroke}" stroke-width="1"/>
      ${texts.join("\n")}
    </g>`,
  };
}

function diamond(x, y, w, h, title, theme = "security") {
  const c = C[theme];
  const cx = x + w / 2;
  const cy = y + h / 2;
  const points = `${cx},${y} ${x + w},${cy} ${cx},${y + h} ${x},${cy}`;
  return {
    x,
    y,
    w,
    h,
    svg: `<g>
      <polygon points="${points}" fill="${c.fill}" stroke="${c.stroke}" stroke-width="2"/>
      <text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="${c.text}" font-size="13" font-weight="700" font-family="Segoe UI, Arial, sans-serif">${esc(title)}</text>
    </g>`,
  };
}

function cylinder(x, y, w, h, title, sub) {
  const c = C.data;
  const rx = w / 2;
  const ry = 14;
  const cx = x + w / 2;
  return {
    x,
    y,
    w,
    h,
    svg: `<g>
      <ellipse cx="${cx}" cy="${y + ry}" rx="${rx}" ry="${ry}" fill="${c.fill}" stroke="${c.stroke}" stroke-width="2"/>
      <rect x="${x}" y="${y + ry}" width="${w}" height="${h - 2 * ry}" fill="${c.fill}"/>
      <ellipse cx="${cx}" cy="${y + h - ry}" rx="${rx}" ry="${ry}" fill="${c.fill}" stroke="${c.stroke}" stroke-width="2"/>
      <line x1="${x}" y1="${y + ry}" x2="${x}" y2="${y + h - ry}" stroke="${c.stroke}" stroke-width="2"/>
      <line x1="${x + w}" y1="${y + ry}" x2="${x + w}" y2="${y + h - ry}" stroke="${c.stroke}" stroke-width="2"/>
      <text x="${cx}" y="${y + h / 2 + 2}" text-anchor="middle" fill="${c.text}" font-size="15" font-weight="700" font-family="Segoe UI, Arial, sans-serif">${esc(title)}</text>
      ${sub ? `<text x="${cx}" y="${y + h / 2 + 20}" text-anchor="middle" fill="${c.sub}" font-size="12" font-family="Segoe UI, Arial, sans-serif">${esc(sub)}</text>` : ""}
    </g>`,
  };
}

function cluster(x, y, w, h, title) {
  return `<g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="#000000" stroke="#86efac" stroke-width="1.2" stroke-dasharray="7 5"/>
    <text x="${x + 18}" y="${y + 24}" fill="#86efac" font-size="12" font-weight="700" letter-spacing="1.2" font-family="Segoe UI, Arial, sans-serif">${esc(title)}</text>
  </g>`;
}

function line(x1, y1, x2, y2, label, dashed = false) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dash = dashed
    ? `stroke-dasharray="7 5" stroke="${ARROW}" marker-end="url(#arrowBlue)"`
    : `stroke="${ARROW}" marker-end="url(#arrow)"`;
  const lab = label
    ? `<rect x="${mx - (label.length * 3.4)}" y="${my - 18}" width="${label.length * 6.8 + 10}" height="16" rx="4" fill="#000000"/>
       <text x="${mx}" y="${my - 6}" text-anchor="middle" fill="${ARROW}" font-size="11" font-family="Segoe UI, Arial, sans-serif">${esc(label)}</text>`
    : "";
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="2" ${dash}/>${lab}`;
}

function down(a, b, label, dashed) {
  return line(a.x + a.w / 2, a.y + a.h, b.x + b.w / 2, b.y, label, dashed);
}

function downTo(a, b, tx, label, dashed) {
  return line(a.x + a.w / 2, a.y + a.h, tx, b.y, label, dashed);
}

function right(a, b, label, dashed) {
  return line(a.x + a.w, a.y + a.h / 2, b.x, b.y + b.h / 2, label, dashed);
}

function downRight(a, b, label, dashed) {
  const x1 = a.x + a.w / 2;
  const y1 = a.y + a.h;
  const x2 = b.x + b.w / 2;
  const y2 = b.y;
  const midY = (y1 + y2) / 2;
  const dash = dashed
    ? `stroke-dasharray="7 5" stroke="${ARROW}" marker-end="url(#arrowBlue)"`
    : `stroke="${ARROW}" marker-end="url(#arrow)"`;
  const mx = x2;
  const my = midY;
  const lab = label
    ? `<text x="${mx + 8}" y="${my - 4}" fill="${ARROW}" font-size="11" font-family="Segoe UI, Arial, sans-serif">${esc(label)}</text>`
    : "";
  return `<path d="M ${x1} ${y1} L ${x1} ${midY} L ${x2} ${midY} L ${x2} ${y2}" fill="none" stroke-width="2" ${dash}/>${lab}`;
}

function diagram1() {
  const mobile = node(40, 70, 280, 78, "Mobile App", "React Native + Expo", "client");
  const admin = node(360, 70, 280, 78, "Admin Website", "React + Vite", "client");
  const provider = node(680, 70, 280, 78, "Provider Website", "React + Vite", "client");
  const api = node(250, 200, 500, 72, "REST API", "HTTPS + JSON", "backend");
  const server = node(250, 320, 500, 72, "Backend", "Node.js + Express", "backend");
  const mw = node(250, 440, 500, 78, "Middleware", "Helmet / CORS / CSRF / Rate Limit", "security");
  const routes = node(250, 570, 500, 72, "Routes", null, "backend");
  const auth = node(250, 690, 500, 78, "Authentication / Authorization", "JWT + Roles", "security");
  const ctrl = node(250, 820, 500, 72, "Controllers", null, "backend");
  const odm = node(250, 940, 500, 72, "Mongoose", null, "data");
  const db = cylinder(350, 1060, 300, 96, "MongoDB");
  const parts = [mobile, admin, provider, api, server, mw, routes, auth, ctrl, odm, db];
  const arrows = [
    downTo(mobile, api, 380),
    down(admin, api),
    downTo(provider, api, 620),
    down(api, server),
    down(server, mw),
    down(mw, routes),
    down(routes, auth),
    down(auth, ctrl),
    down(ctrl, odm),
    down(odm, db),
  ];
  return wrap(1000, 1180, "High-Level Architecture — Bashper Khidmatuna", [...arrows, ...parts.map((p) => p.svg)].join("\n"));
}

function diagram2() {
  const g1 = cluster(30, 58, 1040, 118, "SYSTEM USERS");
  const citizen = node(60, 90, 300, 70, "Citizen", "Beneficiary", "actor");
  const provUser = node(390, 90, 300, 70, "Service Provider", null, "actor");
  const adminUser = node(720, 90, 300, 70, "Administrator", null, "actor");

  const g2 = cluster(30, 210, 1040, 118, "CLIENT APPLICATIONS");
  const mobile = node(60, 242, 300, 70, "Android App", "Expo SDK 57", "client");
  const provWeb = node(390, 242, 300, 70, "Provider Website", "React + Vite", "client");
  const adminWeb = node(720, 242, 300, 70, "Admin Website", "React + Vite", "client");

  const api = node(250, 380, 600, 78, "Node.js API on Render", "bashperkhidmatuna-api", "backend");
  const db = cylinder(80, 520, 260, 100, "MongoDB", "MONGO_URI");
  const google = node(390, 535, 280, 78, "Google Identity", "ID token + Web OAuth", "google");
  const email = node(720, 535, 280, 78, "OTP Email", "Brevo / Resend / Gmail", "security");
  const dialer = node(60, 680, 300, 70, "Phone Dialer", "tel: link", "google");
  const eas = node(390, 680, 280, 70, "Expo EAS Build", "AAB", "actor");
  const play = node(720, 680, 280, 70, "Google Play", "Closed Testing", "actor");

  const parts = [citizen, provUser, adminUser, mobile, provWeb, adminWeb, api, db, google, email, dialer, eas, play];
  const arrows = [
    down(citizen, mobile),
    down(provUser, provWeb),
    down(adminUser, adminWeb),
    downTo(mobile, api, 420, "REST API"),
    down(provWeb, api, "REST API"),
    downTo(adminWeb, api, 680, "REST API"),
    downTo(api, db, 210, "Mongoose"),
    down(api, google, "Verify identity"),
    downTo(api, email, 860, "Send OTP"),
    down(mobile, dialer, "Call number"),
    right(eas, play, "Build AAB"),
    line(play.x + play.w / 2, play.y, mobile.x + mobile.w, mobile.y + mobile.h / 2, "Distribute", true),
  ];
  return wrap(1100, 790, "Overall System Architecture", [g1, g2, ...arrows, ...parts.map((p) => p.svg)].join("\n"));
}

function diagram3() {
  const req = node(360, 60, 380, 64, "Incoming HTTP Request", null, "actor");
  const helmet = node(360, 150, 380, 56, "1. Helmet security headers", null, "security");
  const cors = node(360, 228, 380, 56, "2. CORS origin checking", null, "security");
  const body = node(360, 306, 380, 56, "3. JSON / URL-encoded parsing", null, "security");
  const limit = node(360, 384, 380, 56, "4. API rate limiter", null, "security");
  const csrf = node(360, 462, 380, 56, "5. CSRF protection", "skipped for GET / HEAD / OPTIONS", "security");
  const write = node(360, 548, 380, 56, "6. Write rate limiter", null, "security");
  const routes = node(360, 640, 380, 70, "7. Express route matching", "auth, directory, providers, calls, users...", "client");
  const pub = diamond(370, 740, 360, 80, "Public or protected?");
  const auth = node(40, 860, 340, 70, "authenticate + roles", "JWT + User.findById", "security");
  const ctrl = node(420, 860, 340, 70, "Controller function", "Business rules", "backend");
  const odm = node(800, 860, 260, 70, "Mongoose model", null, "data");
  const db = cylinder(800, 980, 260, 96, "MongoDB");
  const json = node(360, 1120, 380, 70, "JSON response", "HTTP status + data or message", "actor");
  const err = node(40, 1120, 280, 70, "notFound / errorHandler", null, "error");

  const parts = [req, helmet, cors, body, limit, csrf, write, routes, pub, auth, ctrl, odm, db, json, err];
  const arrows = [
    down(req, helmet),
    down(helmet, cors),
    down(cors, body),
    down(body, limit),
    down(limit, csrf),
    down(csrf, write),
    down(write, routes),
    down(routes, pub),
    downRight(pub, auth, "Protected"),
    down(pub, ctrl, "Public"),
    right(auth, ctrl),
    right(ctrl, odm),
    down(odm, db),
    down(ctrl, json),
    line(routes.x, routes.y + routes.h / 2, err.x + err.w, err.y, "No match"),
    down(err, json),
  ];
  return wrap(1100, 1220, "Backend Architecture — Express Pipeline", [...arrows, ...parts.map((p) => p.svg)].join("\n"));
}

function diagram4() {
  const db = cylinder(420, 58, 260, 90, "MongoDB");
  const user = node(80, 220, 280, 90, "users", "User  |  role: beneficiary / provider / admin", "actor");
  const profile = node(430, 220, 300, 90, "providerprofiles", "ProviderProfile  |  owner + status", "client");
  const call = node(790, 220, 280, 90, "callevents", "CallEvent  |  caller optional", "client");
  const otp = node(80, 390, 280, 90, "emailotps", "EmailOtp  |  SHA-256 hash, 10 min", "security");
  const critical = node(430, 390, 300, 90, "criticalcontacts", "CriticalContact  |  119 / 102", "client");
  const policy = node(790, 390, 280, 90, "policies", "Policy  |  CMS document", "security");
  const site = node(430, 560, 300, 90, "sitecontacts", "SiteContact  |  admin CMS", "security");

  const note = `<text x="550" y="700" text-anchor="middle" fill="#94a3b8" font-size="13" font-family="Segoe UI, Arial, sans-serif">Solid arrow = Mongoose ObjectId ref. Dashed arrow = logical relation, not a schema ref.</text>`;

  const parts = [db, user, profile, call, otp, critical, policy, site];
  const arrows = [
    downTo(db, user, 220),
    down(db, profile),
    downTo(db, call, 930),
    right(user, profile, "owner (required)"),
    line(user.x + user.w, user.y + 30, call.x, call.y + 30, "caller (optional)", true),
    down(user, otp, "email + role", true),
    down(profile, critical, "merged when approved", true),
    line(db.x + db.w, db.y + 40, policy.x + policy.w / 2, policy.y, null, true),
    down(critical, site),
  ];
  return wrap(1100, 740, "Database and Entity Relationships", [note, ...arrows, ...parts.map((p) => p.svg)].join("\n"));
}

function diagram5() {
  const start = node(400, 58, 300, 64, "Choose sign-in method", null, "actor");
  const method = diamond(410, 148, 280, 78, "Which method?");

  const gEmail = cluster(20, 250, 340, 430, "EMAIL + PASSWORD + OTP");
  const login = node(40, 290, 300, 70, "POST /api/auth/login", "email + password + role", "data");
  const bcrypt = node(40, 380, 300, 64, "bcrypt.compare", "User.find by email + role", "data");
  const otp = node(40, 464, 300, 70, "Create 6-digit OTP", "SHA-256 hash, 10 minutes", "data");
  const verify = node(40, 554, 300, 70, "POST /api/auth/verify-otp", "OTP then JWT", "data");

  const gAnd = cluster(380, 250, 340, 430, "ANDROID GOOGLE");
  const gSign = node(400, 290, 300, 70, "GoogleSignin.signIn", "Native Android SDK", "google");
  const idTok = node(400, 380, 300, 64, "Google ID token", null, "google");
  const gApi = node(400, 464, 300, 70, "POST /api/auth/google", null, "google");
  const gVer = node(400, 554, 300, 70, "verifyIdToken", "upsertGoogleUser", "google");

  const gWeb = cluster(740, 250, 340, 430, "WEB GOOGLE (Admin / Provider)");
  const gStart = node(760, 290, 300, 70, "POST /api/auth/google/start", "PKCE ticket", "google");
  const gPage = node(760, 380, 300, 64, "Google authorization page", null, "google");
  const gCb = node(760, 464, 300, 70, "GET /google/callback", "Exchange auth code", "google");
  const gPoll = node(760, 554, 300, 70, "Poll /google/ticket/:id", "Website receives JWT", "google");

  const jwt = node(400, 710, 300, 70, "JWT created", "payload: { id, role }", "security");
  const store = node(400, 810, 300, 70, "Store token on the client", "AsyncStorage or localStorage", "client");
  const prot = node(400, 910, 300, 70, "Protected request", "Authorization: Bearer JWT", "security");
  const mw = node(400, 1010, 300, 70, "authenticate middleware", "jwt.verify + User.findById", "security");
  const allow = node(160, 1120, 280, 64, "Request allowed", null, "client");
  const deny = node(660, 1120, 280, 64, "401 / 403 denied", "invalid, suspended, or wrong role", "error");

  const parts = [start, method, login, bcrypt, otp, verify, gSign, idTok, gApi, gVer, gStart, gPage, gCb, gPoll, jwt, store, prot, mw, allow, deny];
  const arrows = [
    down(start, method),
    downRight(method, login, "Email"),
    down(method, gSign, "Android Google"),
    downRight(method, gStart, "Web Google"),
    down(login, bcrypt),
    down(bcrypt, otp),
    down(otp, verify),
    down(gSign, idTok),
    down(idTok, gApi),
    down(gApi, gVer),
    down(gStart, gPage),
    down(gPage, gCb),
    down(gCb, gPoll),
    downTo(verify, jwt, 470),
    down(gVer, jwt),
    downTo(gPoll, jwt, 630),
    down(jwt, store),
    down(store, prot),
    down(prot, mw),
    downRight(mw, allow, "Valid"),
    downRight(mw, deny, "Invalid"),
  ];
  return wrap(1100, 1220, "Authentication Flow", [gEmail, gAnd, gWeb, ...arrows, ...parts.map((p) => p.svg)].join("\n"));
}

function diagram6() {
  const a1 = node(360, 58, 380, 64, "1. User action", "screen or page", "client");
  const a2 = node(360, 148, 380, 64, "2. Client apiRequest helper", "mobile or website", "client");
  const csrfQ = diamond(370, 236, 360, 78, "Need CSRF?");
  const csrf = node(40, 350, 300, 70, "GET /api/csrf-token", "POST / PUT / PATCH / DELETE", "security");
  const headers = node(360, 350, 380, 70, "3. Build HTTP request", "JSON + Bearer JWT + optional CSRF", "client");
  const mw = node(360, 460, 380, 64, "4. Express global middleware", null, "security");
  const route = node(360, 550, 380, 64, "5. Match route", null, "backend");
  const authQ = diamond(370, 638, 360, 78, "Auth required?");
  const auth = node(40, 750, 300, 64, "authenticate / roles", null, "security");
  const ctrl = node(360, 750, 380, 64, "6. Controller business rule", null, "backend");
  const db = cylinder(410, 850, 280, 96, "7. MongoDB", "Mongoose query");
  const json = node(360, 990, 380, 64, "8. JSON response", "status + data or error", "backend");
  const ui = node(360, 1080, 380, 64, "9. Update UI / cache", null, "client");

  const parts = [a1, a2, csrfQ, csrf, headers, mw, route, authQ, auth, ctrl, db, json, ui];
  const arrows = [
    down(a1, a2),
    down(a2, csrfQ),
    downRight(csrfQ, csrf, "Write"),
    down(csrfQ, headers, "GET"),
    right(csrf, headers),
    down(headers, mw),
    down(mw, route),
    down(route, authQ),
    downRight(authQ, auth, "Yes"),
    down(authQ, ctrl, "No"),
    right(auth, ctrl),
    down(ctrl, db),
    down(db, json),
    down(json, ui),
  ];
  return wrap(1100, 1180, "Typical API Request and Response Flow", [...arrows, ...parts.map((p) => p.svg)].join("\n"));
}

function diagram7() {
  const gP = cluster(20, 58, 1060, 250, "PROVIDER WEBSITE");
  const p1 = node(40, 92, 240, 78, "1. Add Contact form", "AddContact.jsx", "data");
  const p2 = node(310, 92, 240, 78, "2. POST /api/providers", "JWT + CSRF + image", "backend");
  const p3 = node(580, 92, 240, 78, "3. createProviderProfile", "status = pending", "security");
  const p4 = cylinder(850, 84, 210, 96, "MongoDB", "pending listing");
  const p5 = node(310, 200, 510, 78, "4. Provider sees Await approval", "201 Created", "data");

  const gA = cluster(20, 330, 1060, 170, "ADMIN WEBSITE");
  const a1 = node(40, 370, 240, 90, "5. Admin Providers page", "GET /api/providers", "admin");
  const a2 = node(310, 370, 240, 90, "6. PATCH /status", "Approve", "backend");
  const a3 = node(580, 370, 240, 90, "7. reviewProviderStatus", "status = approved", "security");
  const a4 = cylinder(850, 370, 210, 96, "MongoDB", "approved listing");

  const gM = cluster(20, 530, 1060, 280, "MOBILE APP");
  const m1 = node(40, 570, 240, 90, "8. Citizen opens category", "loadContacts", "client");
  const m2 = node(310, 570, 240, 90, "9. GET /directory/contacts", "Bearer beneficiary JWT", "backend");
  const m3 = node(580, 570, 240, 90, "10. approved only", "buildDirectoryFilters", "security");
  const m4 = cylinder(850, 570, 210, 96, "MongoDB", "approved row");
  const m5 = node(40, 690, 240, 78, "11. ContactCard appears", null, "client");
  const m6 = node(310, 690, 240, 78, "12. Tap Call", "POST /api/calls", "backend");
  const m7 = node(580, 690, 240, 78, "13. CallEvent saved", "metadata only", "data");
  const m8 = node(850, 690, 210, 78, "14. Phone dialer", "tel: number", "google");

  const parts = [p1, p2, p3, p4, p5, a1, a2, a3, a4, m1, m2, m3, m4, m5, m6, m7, m8];
  const arrows = [
    right(p1, p2),
    right(p2, p3),
    right(p3, p4),
    downTo(p4, p5, 565),
    downTo(p4, a1, 160),
    right(a1, a2),
    right(a2, a3),
    right(a3, a4),
    downTo(a4, m1, 160),
    right(m1, m2),
    right(m2, m3),
    right(m3, m4),
    downTo(m4, m5, 160),
    right(m5, m6),
    right(m6, m7),
    right(m7, m8),
  ];
  return wrap(1100, 840, "Complete Feature Flow — Listing to Call", [gP, gA, gM, ...arrows, ...parts.map((p) => p.svg)].join("\n"));
}

function diagram8() {
  const gApps = cluster(30, 50, 1040, 120, "APPLICATIONS — no MongoDB drivers");
  const mobile = node(50, 82, 310, 72, "Mobile App", "Expo / React Native", "client");
  const admin = node(395, 82, 310, 72, "Admin Website", "Vite + React", "client");
  const provider = node(740, 82, 310, 72, "Provider Website", "Vite + React", "client");

  const api = node(250, 200, 600, 70, "REST API", "HTTPS + JSON  |  same backend", "backend");
  const mw = node(250, 300, 600, 78, "Middleware", "Helmet / CORS / rate limits / CSRF", "security");
  const routes = node(250, 410, 600, 78, "Routes", "/api/auth  providers  directory  calls  users  policy  site", "backend");
  const auth = node(250, 520, 600, 78, "Authentication / Authorization", "JWT authenticate  +  authorizeRoles  +  owner checks", "security");
  const ctrl = node(250, 630, 600, 70, "Controllers", "Business rules and Mongoose calls", "backend");
  const odm = node(250, 730, 600, 70, "Mongoose ODM", "7 schemas in backend/models/", "data");

  const gDb = cluster(30, 840, 1040, 430, "MONGODB");
  const users = node(50, 880, 240, 86, "users", "User", "actor");
  const listings = node(310, 880, 240, 86, "providerprofiles", "ProviderProfile", "client");
  const calls = node(570, 880, 240, 86, "callevents", "CallEvent", "client");
  const otp = node(830, 880, 220, 86, "emailotps", "EmailOtp", "security");
  const critical = node(50, 1020, 240, 86, "criticalcontacts", "119 / 102  |  no user ref", "client");
  const policy = node(310, 1020, 240, 86, "policies", "CMS  |  unique key", "security");
  const site = node(570, 1020, 240, 86, "sitecontacts", "HQ contact  |  unique key", "security");

  const note = `<text x="550" y="1240" text-anchor="middle" fill="#94a3b8" font-size="13" font-family="Segoe UI, Arial, sans-serif">Solid arrow = Mongoose ObjectId ref. Dashed = logical match only. Policy and SiteContact have no user foreign key.</text>
  <text x="550" y="1262" text-anchor="middle" fill="#94a3b8" font-size="13" font-family="Segoe UI, Arial, sans-serif">Frontends never open MongoDB. Controllers never call populate().</text>`;

  const parts = [mobile, admin, provider, api, mw, routes, auth, ctrl, odm, users, listings, calls, otp, critical, policy, site];
  const arrows = [
    downTo(mobile, api, 400),
    down(admin, api, "HTTPS + JSON"),
    downTo(provider, api, 700),
    down(api, mw),
    down(mw, routes),
    down(routes, auth),
    down(auth, ctrl),
    down(ctrl, odm),
    downTo(odm, users, 170),
    downTo(odm, listings, 430),
    downTo(odm, calls, 690),
    downTo(odm, otp, 940),
    right(users, listings, "owner (required)"),
    line(users.x + users.w, users.y + 28, calls.x, calls.y + 28, "caller (optional)", true),
    line(users.x + users.w / 2, users.y + users.h, otp.x, otp.y + 40, "email + role", true),
    down(listings, critical, "merged in directory", true),
  ];
  return wrap(
    1100,
    1290,
    "Part 5 — Apps, API, and MongoDB collections",
    [gApps, gDb, note, ...arrows, ...parts.map((p) => p.svg)].join("\n")
  );
}

function diagram9() {
  const user = node(400, 70, 300, 86, "User", "collection: users", "actor");
  const profile = node(40, 250, 300, 90, "ProviderProfile", "owner ObjectId  |  required ref", "client");
  const call = node(400, 250, 300, 90, "CallEvent", "caller ObjectId  |  optional ref", "client");
  const otp = node(760, 250, 300, 90, "EmailOtp", "email + role  |  NOT a ref", "security");
  const critical = node(40, 430, 300, 90, "CriticalContact", "119 / 102  |  no owner", "client");
  const policy = node(400, 430, 300, 90, "Policy", "unique key  |  no user ref", "security");
  const site = node(760, 430, 300, 90, "SiteContact", "unique key  |  no user ref", "security");
  const note = `<text x="550" y="580" text-anchor="middle" fill="#94a3b8" font-size="13" font-family="Segoe UI, Arial, sans-serif">Solid = Mongoose ref. Dashed = logical only. imageData lives on the listing document. CallEvent.contactId is a String, not a ref.</text>`;
  const parts = [user, profile, call, otp, critical, policy, site];
  const arrows = [
    downTo(user, profile, 190, "owns (1-to-many)"),
    down(user, call, "may log a call"),
    downTo(user, otp, 910, "matched for OTP"),
    down(profile, critical, "merged in directory", true),
  ];
  return wrap(1100, 620, "Part 5.2 — Actual database relationships", [note, ...arrows, ...parts.map((p) => p.svg)].join("\n"));
}

const files = [
  ["01-high-level.svg", diagram1()],
  ["02-overall-system.svg", diagram2()],
  ["03-backend.svg", diagram3()],
  ["04-database.svg", diagram4()],
  ["05-authentication.svg", diagram5()],
  ["06-api-flow.svg", diagram6()],
  ["07-feature-flow.svg", diagram7()],
  ["08-data-architecture.svg", diagram8()],
  ["09-relationship-tree.svg", diagram9()],
];

for (const [name, svg] of files) {
  fs.writeFileSync(path.join(__dirname, name), svg, "utf8");
  console.log("wrote", name);
}

const index = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1"/>
  <title>Bashper Khidmatuna — Architecture Diagrams</title>
  <style>
    :root { color-scheme: dark; }
    body { margin: 0; background: #000; color: #ecfdf5; font-family: Segoe UI, Arial, sans-serif; }
    nav { position: sticky; top: 0; z-index: 5; display: flex; flex-wrap: wrap; gap: 10px; justify-content: center;
          padding: 12px; background: #022c22; border-bottom: 1px solid #34d399; }
    nav a { color: #6ee7b7; text-decoration: none; font-size: 14px; padding: 6px 10px; border: 1px solid #065f46; border-radius: 8px; }
    nav a:hover { background: #064e3b; }
    header { text-align: center; padding: 28px 16px 8px; }
    header p { color: #94a3b8; max-width: 720px; margin: 8px auto 0; }
    section { max-width: 1120px; margin: 0 auto 48px; padding: 0 16px; }
    section h2 { color: #6ee7b7; border-bottom: 1px solid #064e3b; padding-bottom: 8px; }
    img { width: 100%; background: #000; border: 1px solid #064e3b; border-radius: 12px; }
    .note { color: #cbd5e1; line-height: 1.5; }
  </style>
</head>
<body>
  <nav>
    <a href="#d1">1 High-level</a>
    <a href="#d2">2 Overall system</a>
    <a href="#d3">3 Backend</a>
    <a href="#d4">4 Database</a>
    <a href="#d5">5 Authentication</a>
    <a href="#d6">6 API flow</a>
    <a href="#d7">7 Feature flow</a>
    <a href="#d8">8 Data architecture</a>
    <a href="#d9">9 Relationship tree</a>
    <a href="flows.html">12 Data flows</a>
  </nav>
  <header>
    <h1>Bashper Khidmatuna — Architecture Diagrams</h1>
    <p>These are pictures of the real project. Open this file in Chrome if Cursor Preview does not show the boxes.</p>
  </header>
  <section id="d1">
    <h2>Diagram 1 — High-Level Architecture</h2>
    <img src="01-high-level.svg" alt="High-level architecture"/>
    <p class="note">Three frontends share one REST API. Express runs middleware, routes, auth, controllers, then Mongoose talks to MongoDB.</p>
  </section>
  <section id="d2">
    <h2>Diagram 2 — Overall System Architecture</h2>
    <img src="02-overall-system.svg" alt="Overall system architecture"/>
    <p class="note">Users, apps, Render API, MongoDB, Google Identity, OTP email, phone dialer, and Play distribution.</p>
  </section>
  <section id="d3">
    <h2>Diagram 3 — Backend Architecture</h2>
    <img src="03-backend.svg" alt="Backend architecture"/>
    <p class="note">Request order matches backend/index.js, then route matching, JWT/roles, controller, Mongoose, JSON.</p>
  </section>
  <section id="d4">
    <h2>Diagram 4 — Database and Entity Relationships</h2>
    <img src="04-database.svg" alt="Database entity relationships"/>
    <p class="note">Seven Mongoose models. Only User→ProviderProfile.owner and User→CallEvent.caller are ObjectId refs.</p>
  </section>
  <section id="d5">
    <h2>Diagram 5 — Authentication Flow</h2>
    <img src="05-authentication.svg" alt="Authentication flow"/>
    <p class="note">Email+OTP, Android Google ID token, and web Google PKCE all end in a JWT stored on the client.</p>
  </section>
  <section id="d6">
    <h2>Diagram 6 — Typical API Request and Response</h2>
    <img src="06-api-flow.svg" alt="API request response flow"/>
    <p class="note">Writes fetch CSRF first. Then middleware, route, optional auth, controller, MongoDB, JSON, UI update.</p>
  </section>
  <section id="d7">
    <h2>Diagram 7 — Complete Feature Flow</h2>
    <img src="07-feature-flow.svg" alt="Complete feature flow"/>
    <p class="note">Provider submits pending listing → admin approves → citizen directory shows it → call opens the phone dialer.</p>
  </section>
  <section id="d8">
    <h2>Diagram 8 — Apps, API, and MongoDB collections</h2>
    <img src="08-data-architecture.svg" alt="Part 5 data architecture"/>
    <p class="note">Three frontends share one REST API. Express middleware, routes, JWT/roles, and controllers reach MongoDB only through Mongoose. Seven collections. Two ObjectId refs: listing owner and optional call caller.</p>
  </section>
  <section id="d9">
    <h2>Diagram 9 — Actual database relationships</h2>
    <img src="09-relationship-tree.svg" alt="Mongoose relationship tree"/>
    <p class="note">User owns ProviderProfile (required owner). User may appear on CallEvent (optional caller). EmailOtp matches by email and role. CriticalContact, Policy, and SiteContact have no user foreign key.</p>
  </section>
</body>
</html>
`;

fs.writeFileSync(path.join(__dirname, "index.html"), index, "utf8");
console.log("wrote index.html");
