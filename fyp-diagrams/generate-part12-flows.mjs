import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const GREEN = { fill: "#0b3d1c", stroke: "#0b3d1c", text: "#86efac", sub: "#86efac" };
const ARROW = "#86efac";

const INIT = `%%{init: {'theme':'base','themeVariables': {'darkMode': true,'background':'#000000','primaryColor':'#0b3d1c','primaryTextColor':'#86efac','primaryBorderColor':'#0b3d1c','lineColor':'#86efac','secondaryColor':'#0b3d1c','tertiaryColor':'#0b3d1c','clusterBkg':'#00140a','clusterBorder':'#86efac','titleColor':'#86efac','edgeLabelBackground':'#000000','nodeTextColor':'#86efac','mainBkg':'#0b3d1c','nodeBorder':'#0b3d1c','tertiaryTextColor':'#86efac','secondaryTextColor':'#86efac'}}}%%`;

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
  <text x="${width / 2}" y="32" text-anchor="middle" fill="#ecfdf5" font-size="18" font-weight="700" font-family="Segoe UI, Arial, sans-serif">${esc(title)}</text>
  <defs>
    <marker id="arrow" viewBox="0 0 10 7" refX="9" refY="3.5" markerWidth="10" markerHeight="7" orient="auto">
      <polygon points="0 0, 10 3.5, 0 7" fill="${ARROW}"/>
    </marker>
  </defs>
  ${body}
</svg>`;
}

function node(x, y, w, h, title, sub) {
  const lines = Array.isArray(sub) ? sub.filter(Boolean) : sub ? [sub] : [];
  const titleY = lines.length ? y + 26 : y + h / 2 + 5;
  const texts = [
    `<text x="${x + w / 2}" y="${titleY}" text-anchor="middle" fill="${GREEN.text}" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="700">${esc(title)}</text>`,
    ...lines.map(
      (line, i) =>
        `<text x="${x + w / 2}" y="${titleY + 18 + i * 15}" text-anchor="middle" fill="${GREEN.sub}" font-family="Segoe UI, Arial, sans-serif" font-size="12">${esc(line)}</text>`
    ),
  ];
  return {
    x,
    y,
    w,
    h,
    svg: `<g>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.round(h / 2)}" fill="${GREEN.fill}" stroke="${GREEN.stroke}" stroke-width="1"/>
      ${texts.join("\n")}
    </g>`,
  };
}

function line(x1, y1, x2, y2) {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${ARROW}" stroke-width="2" marker-end="url(#arrow)"/>`;
}

function down(a, b) {
  return line(a.x + a.w / 2, a.y + a.h, b.x + b.w / 2, b.y);
}

function vflow(title, steps) {
  const boxW = 700;
  const boxH = 64;
  const gap = 12;
  const x = 30;
  let y = 56;
  const parts = [];
  const arrows = [];
  let prev = null;
  for (const [label, sub] of steps) {
    const n = node(x, y, boxW, boxH, label, sub);
    parts.push(n);
    if (prev) arrows.push(down(prev, n));
    prev = n;
    y += boxH + gap;
  }
  return wrap(760, y + 16, title, [...arrows, ...parts.map((p) => p.svg)].join("\n"));
}

function mermaidFlow(title, steps) {
  const nodes = steps.map((step, i) => {
    const [label, sub] = step;
    const text = sub ? `${label}<br/>${sub}` : label;
    return `  n${i}["${text}"]`;
  });
  const edges = steps.slice(1).map((_, i) => `  n${i} --> n${i + 1}`);
  return `${INIT}
flowchart TB
  ${nodes.join("\n")}
${edges.join("\n")}`;
}

function encodeMermaid(code) {
  const json = JSON.stringify({ code, mermaid: { theme: "base" } });
  const compressed = zlib.deflateSync(Buffer.from(json, "utf8"), { level: 9 });
  return (
    "pako:" +
    compressed
      .toString("base64")
      .replaceAll("+", "-")
      .replaceAll("/", "_")
      .replace(/=+$/g, "")
  );
}

async function downloadPng(name, code) {
  const url = `https://mermaid.ink/img/${encodeMermaid(code)}?type=png&bgColor=000000`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`${name} ${res.status} ${res.statusText}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(path.join(__dirname, name), buf);
  console.log("wrote", name, buf.length, "bytes");
}

const FLOWS = [
  {
    file: "12-00-how-to-read",
    title: "Part 12 — How to read every flow",
    steps: [
      ["User", "Who starts the action"],
      ["Frontend component", "Screen or page filename"],
      ["Function", "Client function that fires the request"],
      ["API request", "HTTP method + path  |  fetch via apiRequest"],
      ["Route", "Express router file + path"],
      ["Middleware", "CSRF / limiter / JWT / multer / validators"],
      ["Controller", "Business function in backend/controllers"],
      ["Model", "Mongoose model file"],
      ["MongoDB", "Collection write or read"],
      ["Response", "JSON status + body"],
      ["Frontend state", "Context / localStorage / AsyncStorage"],
      ["UI", "What the user sees next"],
    ],
  },
  {
    file: "12a-user-registration",
    title: "A — User registration (citizen mobile)",
    steps: [
      ["Citizen", "Bashper Khidmatuna Android app"],
      ["SignupScreen.tsx", "handleSubmit  |  role beneficiary"],
      ["AppContext.register", "registerRequest in auth.ts"],
      ["POST /api/auth/register", "apiRequest  |  CSRF GET first"],
      ["authRoutes.js  POST /register", "mounted at /api/auth"],
      ["Middleware", "csrfProtection + writeLimiter + authLimiter + validators"],
      ["registerUser", "authController.js  |  admin role blocked"],
      ["Models", "User.create pending  |  issueOtp → EmailOtp.create"],
      ["MongoDB", "users + emailotps  |  password bcryptjs salt 8"],
      ["JSON 200", "requiresOtp true  |  purpose register"],
      ["AppContext.setPendingOtp", "router.push /auth/otp"],
      ["OtpScreen handleVerify", "verifyEmailOtp → POST /api/auth/verify-otp"],
      ["verifyOtp", "otpLimiter  |  status active + JWT"],
      ["persistAuthState", "bashper.token  |  Profile tab"],
    ],
  },
  {
    file: "12b-user-login",
    title: "B — User login (citizen mobile)",
    steps: [
      ["Citizen", "Existing beneficiary account"],
      ["LoginScreen.tsx", "handleSubmit"],
      ["AppContext.login", "loginRequest  |  role beneficiary"],
      ["POST /api/auth/login", "apiRequest  |  CSRF GET first"],
      ["authRoutes.js  POST /login", "mounted at /api/auth"],
      ["Middleware", "csrfProtection + writeLimiter + authLimiter + validators"],
      ["loginUser", "findUserForLogin + comparePassword"],
      ["issueOtp", "EmailOtp.create  |  sendOtpEmail"],
      ["MongoDB", "users read  |  emailotps write  |  no JWT yet"],
      ["JSON 200", "requiresOtp true  |  purpose login"],
      ["setPendingOtp", "router.push /auth/otp"],
      ["verifyEmailOtp", "POST /api/auth/verify-otp  |  otpLimiter"],
      ["verifyOtp + generateToken", "JWT { id, role }  |  no expiresIn"],
      ["persistAuthState", "bashper.token  |  Home categories"],
    ],
  },
  {
    file: "12c-provider-login",
    title: "C — Provider login (provider website)",
    steps: [
      ["Service provider", "Vite app port 5176"],
      ["Login.jsx", "handleSubmit"],
      ["loginUser in api/auth.js", "body role provider"],
      ["POST /api/auth/login", "provider api/http.js apiRequest"],
      ["authRoutes.js  POST /login", "same API as mobile"],
      ["Middleware", "csrf + writeLimiter + authLimiter + validators"],
      ["loginUser", "normalizeRole → provider User row"],
      ["issueOtp", "EmailOtp purpose login"],
      ["MongoDB", "users + emailotps"],
      ["JSON requiresOtp", "setPendingOtp  |  navigate /otp"],
      ["Otp.jsx handleSubmit", "verifyOtp  |  role provider"],
      ["verifyOtp", "otpLimiter  |  generateToken"],
      ["AuthContext.persistSession", "ec_auth_token + ec_auth_user"],
      ["Home.jsx", "fetchMyProviders → GET /api/providers/mine"],
    ],
  },
  {
    file: "12d-admin-login",
    title: "D — Admin login (admin website)",
    steps: [
      ["Administrator", "Vite app port 5175  |  no self-register"],
      ["Login.jsx  LoginPage", "handleSubmit"],
      ["AuthContext.login", "loginUser  |  forces role admin"],
      ["POST /api/auth/login", "admin api/http.js  |  Vite /api proxy"],
      ["authRoutes.js  POST /login", "same API"],
      ["Middleware", "csrf + writeLimiter + authLimiter + validators"],
      ["loginUser", "admin User from ensureAdminUser"],
      ["issueOtp", "EmailOtp purpose login"],
      ["MongoDB", "users + emailotps"],
      ["JSON requiresOtp", "setPendingOtp  |  navigate /otp"],
      ["Otp.jsx completeOtp", "verifyOtp  |  role admin"],
      ["verifyOtp + generateToken", "reject if user.role !== admin"],
      ["persistSession + flushSync", "bk_admin_token  |  ProtectedRoute"],
      ["DashboardLayout", "Overview Pulse page"],
    ],
  },
  {
    file: "12e-viewing-services",
    title: "E — Viewing services (directory)",
    steps: [
      ["Logged-in citizen", "Guest sees DirectoryAuthGate"],
      ["HomeScreen.tsx", "CategoryCard tap → /category/:slug"],
      ["CategoryScreen.tsx", "fetchContacts → loadContacts"],
      ["fetchContactsByCategory", "api.ts  |  GET contacts?category="],
      ["GET /api/directory/contacts", "Bearer bashper.token"],
      ["directoryRoutes.js  GET /contacts", "authenticate required"],
      ["Middleware", "apiLimiter  |  CSRF skipped on GET  |  JWT"],
      ["listDirectoryContacts", "buildDirectoryFilters status approved"],
      ["ProviderProfile.find", "merge CriticalContact via store"],
      ["MongoDB", "providerprofiles + criticalcontacts"],
      ["JSON array", "toEmergencyContact  |  imageUrl absolute"],
      ["setContactsByCategory", "persistContacts bashper.contacts-cache"],
      ["FlashList ContactCard", "Hospital / pharmacy / NGO same pipeline"],
    ],
  },
  {
    file: "12f-searching-services",
    title: "F — Searching services",
    steps: [
      ["Logged-in citizen", "Home SearchBar only navigates"],
      ["SearchScreen.tsx", "query ≥ 2 chars  |  debounce 300 ms"],
      ["AppContext.performSearch", "searchContactsRemote"],
      ["GET /api/directory/contacts?search=", "optional district query"],
      ["directoryRoutes.js  GET /contacts", "authenticate"],
      ["Middleware", "apiLimiter + JWT  |  GET skips CSRF"],
      ["listDirectoryContacts", "buildDirectoryFilters $regex"],
      ["ProviderProfile.find", "name / phone / district / description"],
      ["MongoDB", "approved providerprofiles only"],
      ["JSON array", "contactMatchesSearch extra filter"],
      ["setSearchResults", "or cache + critical if empty / error"],
      ["FlashList ContactCard", "EmptyState if nothing matches"],
    ],
  },
  {
    file: "12g-filtering-services",
    title: "G — Filtering services (Kandahar district)",
    steps: [
      ["Logged-in citizen", "No province picker  |  Kandahar only"],
      ["CategoryScreen.tsx", "KANDAHAR_DISTRICTS chips"],
      ["setSelectedDistrict", "AsyncStorage bashper.district-filter"],
      ["loadContacts again", "fetchContactsByCategory + district="],
      ["GET /api/directory/contacts", "?category= & district="],
      ["directoryRoutes.js  GET /contacts", "authenticate"],
      ["Middleware", "apiLimiter + JWT"],
      ["buildDirectoryFilters", "$or district / location regex"],
      ["ProviderProfile.find", "status approved + serviceType"],
      ["MongoDB", "providerprofiles"],
      ["JSON list", "critical contacts always pass district filter"],
      ["filterContactsByDistrict", "sortContactsByLocation if GPS"],
      ["FlashList updates", "requestLocation is optional  |  no map"],
    ],
  },
  {
    file: "12h-creating-a-service",
    title: "H — Creating a service (provider listing)",
    steps: [
      ["Authenticated provider", "Pending until admin approves"],
      ["AddContact.jsx", "handleSubmit"],
      ["validateProviderImage + buildProviderFormData", "providerForm.js"],
      ["createProviderProfile", "POST /api/providers  multipart image"],
      ["providerRoutes.js  POST /", "mounted at /api/providers"],
      ["Middleware", "csrf + writeLimiter + authenticate + authorizeRoles + multer + validators"],
      ["createProviderProfile", "status forced pending for provider"],
      ["applyUploadedImage", "buildStoredImage → imageData Buffer"],
      ["ProviderProfile.create", "owner = req.user.id"],
      ["MongoDB", "providerprofiles  |  pending"],
      ["JSON 201", "serializeProvider  |  no imageData in JSON"],
      ["setFeedback await approval", "navigate /viewcontact/:id"],
      ["Mobile directory", "invisible until admin PATCH approved"],
    ],
  },
  {
    file: "12i-updating-a-service",
    title: "I — Updating a service",
    steps: [
      ["Authenticated provider", "Must own the listing"],
      ["EditContact.jsx", "load via getProviderById then handleSubmit"],
      ["GET /api/providers/:id", "then PUT same id  |  FormData"],
      ["updateProviderProfile", "api/providers.js"],
      ["providerRoutes.js  GET + PUT /:id", "authenticate + owner check"],
      ["Middleware", "PUT: csrf + multer + validators"],
      ["getProviderById then updateProvider", "403 if not owner"],
      ["findByIdAndUpdate $set", "status is NOT reset to pending"],
      ["MongoDB", "providerprofiles  |  maybe $unset imageData"],
      ["JSON listing", "serializeProvider"],
      ["setFeedback Contact updated", "navigate /viewcontact/:id"],
      ["Directory", "citizens still see last approved fields"],
    ],
  },
  {
    file: "12j-deleting-a-service",
    title: "J — Deleting a service",
    steps: [
      ["Authenticated provider", "or admin Users/Providers pages"],
      ["Home.jsx", "handleDelete  |  window.confirm"],
      ["deleteProviderProfile", "api/providers.js"],
      ["DELETE /api/providers/:id", "CSRF required"],
      ["providerRoutes.js  DELETE /:id", "authenticate + provider/admin"],
      ["Middleware", "csrfProtection + writeLimiter + JWT + roles"],
      ["deleteProvider", "owner or admin  |  else 403"],
      ["deleteUploadedFile + deleteOne", "ProviderProfile"],
      ["MongoDB", "providerprofiles document removed"],
      ["JSON", "message Provider deleted"],
      ["loadProviders", "fetchMyProviders refreshes table"],
      ["UI", "row gone  |  mobile directory drops it next fetch"],
    ],
  },
  {
    file: "12k-emergency-call",
    title: "K — Emergency call",
    steps: [
      ["Citizen", "Guest or logged-in  |  SOS or ContactCard"],
      ["HomeScreen / ContactCard / ContactScreen", "onPress Call now"],
      ["AppContext.callContact", "reportCallEvent then openDialer"],
      ["POST /api/calls  fire-and-forget", "plus tel: is not HTTP"],
      ["callRoutes.js  POST /", "optionalAuthenticate"],
      ["Middleware", "csrf + writeLimiter + optional JWT + validators"],
      ["createCallEvent", "callController.js"],
      ["CallEvent.create", "caller null if guest"],
      ["MongoDB", "callevents"],
      ["JSON 201", "ignored by the app  |  .catch empty"],
      ["openDialer", "Linking.openURL tel:number"],
      ["Phone dialer", "Call still happens if POST fails"],
    ],
  },
  {
    file: "12l-image-upload",
    title: "L — Image upload",
    steps: [
      ["Provider", "AddContact or EditContact file input"],
      ["validateProviderImage", "imageValidation.js  |  mime + 5 MB"],
      ["buildProviderFormData", "append field image"],
      ["POST or PUT /api/providers", "multipart  |  not Cloudinary"],
      ["providerRoutes handleUpload", "upload.single image"],
      ["Middleware", "multer memoryStorage  |  LIMIT_FILE_SIZE 400"],
      ["applyUploadedImage", "buildStoredImage filename + buffer"],
      ["ProviderProfile.imageData", "select false  |  imageUrl /uploads/"],
      ["MongoDB", "Buffer on the listing document"],
      ["JSON imageUrl only", "absolute URL  |  buffer never sent"],
      ["Later GET /uploads/:filename", "index.js → serveProviderImage"],
      ["<img> / Image", "mobile resolveImageUrl  |  admin ProviderImage"],
    ],
  },
  {
    file: "12m-offline",
    title: "M — Offline / poor internet",
    steps: [
      ["Citizen with no network", "or timeout 45s auth / 60s directory"],
      ["AppProvider boot", "hydrate in AppContext.tsx"],
      ["No live API required for 119/102", "seedCriticalDirectory"],
      ["AsyncStorage", "bashper.critical-contacts-v2 + contacts-cache"],
      ["Route / controller / MongoDB", "skipped while offline"],
      ["loadContacts catch", "isOffline true  |  cached category list"],
      ["performSearch catch", "filterContactsByQuery on cache"],
      ["callContact", "tel: still opens  |  POST /api/calls may fail"],
      ["Favorites", "local bashper.favorites.{userId}  |  no API"],
      ["UI", "SOS tiles + offline badge  |  DirectoryAuthGate if no token"],
    ],
  },
];

for (const flow of FLOWS) {
  const svg = vflow(flow.title, flow.steps);
  fs.writeFileSync(path.join(__dirname, `${flow.file}.svg`), svg, "utf8");
  console.log("wrote", `${flow.file}.svg`);
}

const sections = FLOWS.map(
  (flow) => `  <section id="${flow.file}">
    <h2>${esc(flow.title)}</h2>
    <img src="${flow.file}.svg" alt="${esc(flow.title)}"/>
  </section>`
).join("\n");

const nav = FLOWS.map((flow) => `<a href="#${flow.file}">${esc(flow.file.replace("12-", "").replace("12", ""))}</a>`).join("\n    ");

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1"/>
  <title>Part 12 — Complete Data Flows</title>
  <style>
    :root { color-scheme: dark; }
    body { margin: 0; background: #000; color: #ecfdf5; font-family: Segoe UI, Arial, sans-serif; }
    nav { position: sticky; top: 0; z-index: 5; display: flex; flex-wrap: wrap; gap: 8px; justify-content: center;
          padding: 12px; background: #022c22; border-bottom: 1px solid #34d399; }
    nav a { color: #6ee7b7; text-decoration: none; font-size: 13px; padding: 6px 10px; border: 1px solid #065f46; border-radius: 8px; }
    header { text-align: center; padding: 28px 16px 8px; }
    header p { color: #94a3b8; max-width: 760px; margin: 8px auto 0; }
    section { max-width: 800px; margin: 0 auto 40px; padding: 0 16px; }
    section h2 { color: #6ee7b7; }
    img { width: 100%; background: #000; border: 1px solid #064e3b; border-radius: 12px; }
  </style>
</head>
<body>
  <nav>
    <a href="index.html">Architecture</a>
    ${nav}
  </nav>
  <header>
    <h1>Part 12 — Complete Data Flows</h1>
    <p>Boxed pictures of live filename chains. Open this file in Chrome if Cursor Preview does not show the boxes.</p>
  </header>
${sections}
</body>
</html>
`;

fs.writeFileSync(path.join(__dirname, "flows.html"), html, "utf8");
console.log("wrote flows.html");

for (const flow of FLOWS) {
  try {
    await downloadPng(`${flow.file}.png`, mermaidFlow(flow.title, flow.steps));
  } catch (error) {
    console.error("png failed", flow.file, error.message);
  }
}
