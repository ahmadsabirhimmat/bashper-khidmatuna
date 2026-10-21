import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const INIT = `%%{init: {'theme':'base','themeVariables': {'darkMode': true,'background':'#000000','primaryColor':'#0b3d1c','primaryTextColor':'#86efac','primaryBorderColor':'#0b3d1c','lineColor':'#86efac','secondaryColor':'#0b3d1c','tertiaryColor':'#0b3d1c','clusterBkg':'#00140a','clusterBorder':'#86efac','titleColor':'#86efac','edgeLabelBackground':'#000000','nodeTextColor':'#86efac','mainBkg':'#0b3d1c','nodeBorder':'#0b3d1c','tertiaryTextColor':'#86efac','secondaryTextColor':'#86efac'}}}%%`;

const diagrams = [
  [
    "01-high-level.png",
    `${INIT}
flowchart TB
  MOBILE["Mobile App<br/>React Native + Expo"]
  ADMIN["Admin Website<br/>React + Vite"]
  PROVIDER["Provider Website<br/>React + Vite"]
  API["REST API<br/>HTTPS + JSON"]
  SERVER["Backend<br/>Node.js + Express"]
  MW["Middleware<br/>Helmet / CORS / CSRF / Rate Limit"]
  ROUTES["Routes"]
  AUTH["Authentication / Authorization<br/>JWT + Roles"]
  CTRL["Controllers"]
  ODM["Mongoose"]
  DB[("MongoDB")]
  MOBILE --> API
  ADMIN --> API
  PROVIDER --> API
  API --> SERVER --> MW --> ROUTES --> AUTH --> CTRL --> ODM --> DB`,
  ],
  [
    "02-overall-system.png",
    `${INIT}
flowchart TB
  C["Citizen"] --> M["Android App"]
  P["Service Provider"] --> PW["Provider Website"]
  A["Administrator"] --> AW["Admin Website"]
  M --> API["Node.js API on Render"]
  PW --> API
  AW --> API
  API --> DB[("MongoDB")]
  API --> G["Google Identity"]
  API --> E["OTP Email"]
  M --> D["Phone Dialer"]`,
  ],
  [
    "03-backend.png",
    `${INIT}
flowchart TB
  REQ["HTTP Request"] --> H["Helmet"] --> CO["CORS"] --> B["Body Parser"] --> RL["Rate Limit"] --> CSRF["CSRF"] --> R["Routes"]
  R --> AUTH["JWT / Roles"] --> C["Controller"] --> M["Mongoose"] --> DB[("MongoDB")]
  C --> RES["JSON Response"]`,
  ],
  [
    "04-database.png",
    `${INIT}
flowchart TB
  U["User"] -->|owner| PP["ProviderProfile"]
  U -.->|optional caller| CE["CallEvent"]
  U -.->|email + role| OTP["EmailOtp"]
  CC["CriticalContact"]
  POL["Policy"]
  SC["SiteContact"]`,
  ],
  [
    "05-authentication.png",
    `${INIT}
flowchart TB
  S["Choose sign-in"] --> M{"Method"}
  M -->|Email| L["POST /login"] --> O["OTP email"] --> V["POST /verify-otp"] --> J["JWT"]
  M -->|Android Google| G["ID token"] --> J
  M -->|Web Google| T["PKCE ticket"] --> J
  J --> ST["Store token"] --> P["Protected request"] --> A["authenticate"]`,
  ],
  [
    "06-api-flow.png",
    `${INIT}
flowchart TB
  U["User action"] --> H["apiRequest"] --> C{"Need CSRF?"}
  C -->|Write| T["Get CSRF token"] --> REQ["HTTPS + JWT"]
  C -->|GET| REQ
  REQ --> MW["Middleware"] --> RT["Route"] --> CT["Controller"] --> DB[("MongoDB")] --> JSON["JSON"] --> UI["Update UI"]`,
  ],
  [
    "07-feature-flow.png",
    `${INIT}
flowchart TB
  P["Provider submits listing"] --> API1["POST /api/providers"] --> DB1[("status = pending")]
  DB1 --> A["Admin approves"] --> API2["PATCH /status"] --> DB2[("status = approved")]
  DB2 --> M["Citizen opens category"] --> API3["GET /directory/contacts"] --> UI["Contact appears"] --> CALL["Call"] --> DIAL["Phone dialer"]`,
  ],
  [
    "08-data-architecture.png",
    `${INIT}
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
  U -.->|"email + role"| O`,
  ],
  [
    "09-relationship-tree.png",
    `${INIT}
flowchart TB
  USER["User<br/>users"]
  PP["ProviderProfile<br/>providerprofiles"]
  CE["CallEvent<br/>callevents"]
  OTP["EmailOtp<br/>emailotps"]
  CC["CriticalContact<br/>criticalcontacts"]
  POL["Policy<br/>policies"]
  SC["SiteContact<br/>sitecontacts"]
  USER -->|"owns  owner ObjectId required"| PP
  USER -.->|"caller ObjectId optional"| CE
  USER -.->|"email + role  no ref"| OTP
  PP -.->|"directory merge  no FK"| CC`,
  ],
];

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

async function download(name, code) {
  const url = `https://mermaid.ink/img/${encodeMermaid(code)}?type=png&bgColor=000000`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`${name} ${res.status} ${res.statusText}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  const dest = path.join(__dirname, name);
  fs.writeFileSync(dest, buf);
  console.log("wrote", name, buf.length, "bytes");
}

for (const [name, code] of diagrams) {
  await download(name, code);
}
