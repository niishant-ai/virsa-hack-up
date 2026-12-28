import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const OUT_DIR = path.resolve(process.cwd(), "docs/diagrams");
fs.mkdirSync(OUT_DIR, { recursive: true });

const MERMAID_JS = fs.readFileSync(
  path.resolve(process.cwd(), "node_modules/mermaid/dist/mermaid.min.js"),
  "utf8"
);

const DIAGRAMS = [
  {
    name: "01-system-architecture",
    title: "TAANA System Architecture",
    code: `flowchart TB
  subgraph Clients["Client Surfaces (Responsive Desktop & Mobile-First Hindi/EN)"]
    B["Domestic & International Buyers"]
    A["Artisans (Mobile-First Hindi/EN)"]
    C["Cooperative Coordinators"]
    R["Verification Reviewers & Admin"]
  end

  subgraph App["Next.js 14 App Router (TypeScript Strict + Tailwind CSS)"]
    UI["Editorial Storefront & 4 Role Workspaces"]
    API["Server Route Handlers & RBAC Guard"]
    ALLOC["Deterministic Wholesale Allocation Engine"]
    PROV["SHA-256 Hash-Chained + HMAC Provenance Ledger"]
    SM["12-Stage Order State Machine"]
    AI["Gemini AI Service (@google/genai + Zod + Deterministic Fallback)"]
  end

  subgraph Data["Persistence & Services"]
    DB["PostgreSQL (Neon Production / PGlite Local Demo Mode)"]
    QR["QR Code Generator (PNG & SVG)"]
    GEMINI["Google Gemini API (Server-Only)"]
  end

  B & A & C & R --> UI --> API
  API --> ALLOC & PROV & SM & AI & QR
  ALLOC & PROV & SM --> DB
  AI -.->|Connected Mode| GEMINI`,
  },
  {
    name: "02-database-er-diagram",
    title: "Core Relational Schema (33-Table PostgreSQL Model)",
    code: `erDiagram
  DISTRICTS ||--o{ CRAFTS : hosts
  DISTRICTS ||--o{ WORKSHOPS : contains
  CRAFTS ||--o{ WORKSHOPS : specializes_in
  WORKSHOPS ||--o{ ARTISANS : employs
  WORKSHOPS ||--o{ PRODUCTS : produces
  WORKSHOPS ||--o{ WORKSHOP_CAPACITY : schedules
  PRODUCTS ||--o{ CRAFT_PASSPORTS : certifies
  CRAFT_PASSPORTS ||--o{ PROVENANCE_EVENTS : chains
  CRAFT_PASSPORTS ||--o{ QR_SCAN_EVENTS : logs
  USERS ||--o{ WHOLESALE_REQUESTS : submits
  WHOLESALE_REQUESTS ||--o{ ORDER_ALLOCATIONS : splits_into
  WORKSHOPS ||--o{ ORDER_ALLOCATIONS : fulfills
  ORDERS ||--o{ ORDER_ALLOCATIONS : tracks
  ORDERS ||--o{ PRODUCTION_UPDATES : audits`,
  },
  {
    name: "03-craft-passport-provenance",
    title: "Craft Passport Append-Only Hash Chain & Verification",
    code: `flowchart LR
  G["Genesis Hash (0000...0000)"] --> E1["Event 1: Fabric Received<br/>SHA-256 + HMAC"]
  E1 --> E2["Event 2: Hand Block Printing<br/>PrevHash = H(E1)"]
  E2 --> E3["Event 3: Hand Embroidery<br/>PrevHash = H(E2)"]
  E3 --> E4["Event 4: Cooperative QC<br/>PrevHash = H(E3)"]
  E4 --> E5["Event 5: Packed & Dispatched<br/>PrevHash = H(E4)"]
  E5 --> V["Public QR Scan (/passport/[publicId])<br/>Recomputes SHA-256 & HMAC + Isolates Private PII"]`,
  },
  {
    name: "04-trust-state-model",
    title: "Craft Passport Trust States & Revocation Governance",
    code: `stateDiagram-v2
  [*] --> SELF_DECLARED : Artisan issues lot
  SELF_DECLARED --> COOPERATIVE_REVIEWED : Cooperative inspects batch
  COOPERATIVE_REVIEWED --> INDEPENDENTLY_VERIFIED : Field reviewer approves evidence
  SELF_DECLARED --> UNDER_REVIEW : Suspicious scan reported
  COOPERATIVE_REVIEWED --> UNDER_REVIEW : Discrepancy flagged
  INDEPENDENTLY_VERIFIED --> UNDER_REVIEW : Audit triggered
  UNDER_REVIEW --> COOPERATIVE_REVIEWED : Cleared by reviewer
  UNDER_REVIEW --> REVOKED : Confirmed counterfeit / breach
  REVOKED --> [*] : Permanent warning on QR scan`,
  },
  {
    name: "05-wholesale-allocation-flow",
    title: "Deterministic Capacity-Aware Wholesale Allocation Flow",
    code: `flowchart TD
  REQ["Buyer Bulk Request<br/>(60 Lucknow Chikankari Kurtas, 30 Days, <= ₹2,500)"] --> FILTER["1. Filter Workshops<br/>Craft + Material + Quality Tier + Budget Cap"]
  FILTER --> WINDOW["2. Compute Effective Production Window<br/>Window = Delivery Days - Finishing Buffer"]
  WINDOW --> CAP["3. Sum Uncommitted Weekly Capacity<br/>Free = Total Units - Committed Units"]
  CAP --> RANK["4. Rank Eligible Workshops<br/>Verification Tier -> Unit Price -> Earliest Completion"]
  RANK --> SPLIT["5. Deterministic Multi-Workshop Split<br/>No LLM Arithmetic"]
  SPLIT --> CHECK{"Shortfall == 0?"}
  CHECK -->|Yes| PROP["Propose Full Allocation Plan"]
  CHECK -->|No| PART["Return Partial Plan + Earliest Feasible Date"]
  PROP & PART --> TX["Artisan Accepts -> Transactional Capacity Reservation"]`,
  },
  {
    name: "06-order-lifecycle-state-machine",
    title: "12-Stage Order Lifecycle & Role Transitions",
    code: `stateDiagram-v2
  DRAFT --> REQUESTED : Buyer
  REQUESTED --> UNDER_REVIEW : Cooperative
  UNDER_REVIEW --> QUOTED : Cooperative
  QUOTED --> ACCEPTED : Buyer / Cooperative
  ACCEPTED --> IN_PRODUCTION : Artisan
  IN_PRODUCTION --> QUALITY_CHECK : Artisan / Reviewer
  QUALITY_CHECK --> PACKED : Artisan / Cooperative
  PACKED --> DISPATCHED : Artisan / Cooperative
  DISPATCHED --> DELIVERED : Cooperative
  REQUESTED --> CANCELLED : Buyer / Cooperative
  ACCEPTED --> CANCELLED : Cooperative (Releases Capacity)
  DISPATCHED --> DISPUTED : Buyer / Reviewer`,
  },
  {
    name: "07-multi-workshop-fulfilment",
    title: "Distributed 60-Piece London Order Fulfilment (TNA-2026-1001)",
    code: `flowchart LR
  BUYER["Mayfair Botanical Atelier (London)<br/>Order TNA-2026-1001 · 60 Kurtas"] --> COOP["Awadh Artisans Cooperative<br/>Lucknow Hub"]
  COOP --> W1["Nazaakat Collective (Chowk)<br/>18 pcs: 12 done, 4 QC, 2 active"]
  COOP --> W2["Gomti Heritage Collective<br/>22 pcs: 16 done, 4 QC, 2 active"]
  COOP --> W3["Amina Shadow-Work Studio<br/>11 pcs: 8 done, 2 QC, 1 active"]
  COOP --> W4["Aftab Chikan Ghar (Nakhas)<br/>9 pcs: 6 done, 2 QC, 1 active"]
  W1 & W2 & W3 & W4 --> HUB["Consolidated Export Dispatch<br/>42 Completed · 12 QC · 6 Active"]`,
  },
  {
    name: "08-artisan-low-literacy-journey",
    title: "Mobile-First Bilingual Artisan Journey (Hindi / English)",
    code: `flowchart LR
  L1["1. One-Tap Hindi Toggle<br/>Noto Sans Devanagari"] --> L2["2. Today's 4 Clear Cards<br/>Offers, Orders, Capacity, Earnings"]
  L2 --> L3["3. Voice/Hindi Note -> AI Draft<br/>Bilingual Listing Assistant"]
  L3 --> L4["4. Accept Wholesale Offer<br/>Reserves Weekly Slots"]
  L4 --> L5["5. Update Stage + Print QR<br/>PNG/SVG Hangtag Ready"]`,
  },
  {
    name: "09-gemini-ai-architecture",
    title: "Server-Only Gemini AI Architecture & Deterministic Fallback",
    code: `flowchart TD
  CLIENT["Client Form (Hindi Note / Wholesale Brief / Stage Message)"] --> ROUTE["Next.js Server Route (/api/ai/*)"]
  ROUTE --> KEY{"GEMINI_API_KEY<br/>Configured?"}
  KEY -->|Yes| SDK["@google/genai SDK<br/>Model: GEMINI_MODEL (gemini-2.5-flash)"]
  SDK --> ZOD["Strict Zod Schema Validation<br/>Zero Hallucinated Pricing/Capacity"]
  KEY -->|No| FB["Deterministic Rule-Based Fallback<br/>Explicit fallback Badge in UI"]
  ZOD -->|Valid| OUT["Structured JSON Envelope"]
  ZOD -->|Parse Failure| FB --> OUT`,
  },
  {
    name: "10-rbac-security-privacy",
    title: "Server-Side RBAC & Craft Passport Privacy Boundary",
    code: `flowchart LR
  subgraph Public["Public Zone (Zero Auth Required)"]
    P1["Storefront & Districts"]
    P2["Public Passport (/passport/[id])<br/>Consented Name + Locality + Hash Chain ONLY"]
  end
  subgraph Protected["Server-Verified JWT Session + Workshop Ownership"]
    A1["ARTISAN: Own Workshop Products, Capacity, Offers"]
    C1["COOPERATIVE: Allocation Splits, Cluster Orders, Reviews"]
    B1["BUYER: Own Cart, Orders, Wholesale Quotes"]
    R1["REVIEWER / ADMIN: Verification Approvals & Revocations"]
  end
  subgraph Private["Strictly Isolated Private Columns"]
    PR["privatePhone · privateStreetAddress · KYC"]
  end
  Public -.->|Never Exposed| Private
  Protected --> Private`,
  },
  {
    name: "11-capacity-reservation-sequence",
    title: "Transactional Capacity Reservation & Cancellation Release",
    code: `sequenceDiagram
  participant Coop as Cooperative
  participant Engine as Allocation Engine
  participant Artisan as Artisan Workshop
  participant DB as PostgreSQL (Transaction)

  Coop->>Engine: Compute split for 60 kurtas
  Engine-->>Coop: 4-workshop weekly plan
  Coop->>DB: Create PROPOSED allocations
  Artisan->>DB: POST /api/allocations/[id]/respond (ACCEPT)
  DB->>DB: BEGIN TX -> Check committed + qty <= total
  DB->>DB: Increment committed_units & insert capacity_reservations
  DB-->>Artisan: COMMIT (Double-booking prevented)
  Note over Coop,DB: If Order Cancelled -> Release capacity_reservations & decrement committed_units`,
  },
  {
    name: "12-deployment-ci-pipeline",
    title: "Deployment, Local Demo Mode & GitHub Actions CI",
    code: `flowchart LR
  DEV["Developer Commit (main)"] --> CI["GitHub Actions CI<br/>npm ci -> typecheck -> lint -> vitest -> next build"]
  CI --> VERCEL["Vercel Production Deployment"]
  VERCEL --> NEON["Neon Serverless PostgreSQL<br/>(Connected Mode via DATABASE_URL)"]
  VERCEL --> GEM["Google Gemini API<br/>(Server-Only GEMINI_API_KEY)"]
  DEV --> DEMO["Zero-Credential Local Demo Mode<br/>Embedded PGlite + Deterministic AI Fallback"]`,
  },
];

async function run() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/google-chrome",
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
  });

  try {
    const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2 });

    for (const d of DIAGRAMS) {
      fs.writeFileSync(path.join(OUT_DIR, `${d.name}.mmd`), d.code.trim() + "\n", "utf8");

      const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  body {
    margin: 0;
    padding: 36px;
    background: #F8F6EF;
    font-family: "Manrope", system-ui, -apple-system, sans-serif;
    color: #202924;
  }
  .frame {
    background: #FFFFFF;
    border: 1px solid #DCDDD3;
    border-radius: 8px;
    padding: 28px 32px;
    display: inline-block;
    min-width: 960px;
  }
  .kicker {
    font-size: 11px;
    letter-spacing: 0.14em;
    color: #A17A48;
    font-weight: 600;
    text-transform: uppercase;
    margin-bottom: 4px;
  }
  .title {
    font-family: Georgia, serif;
    font-size: 24px;
    color: #173F35;
    margin: 0 0 20px 0;
    font-weight: 400;
  }
</style>
</head>
<body>
  <div class="frame" id="capture">
    <div class="kicker">TAANA · ARCHITECTURE DIAGRAM</div>
    <h1 class="title">${d.title}</h1>
    <div id="diagram"></div>
  </div>
  <script>${MERMAID_JS}</script>
  <script>
    mermaid.initialize({
      startOnLoad: false,
      theme: "base",
      themeVariables: {
        background: "#FFFFFF",
        primaryColor: "#EEE9DE",
        primaryTextColor: "#172D27",
        primaryBorderColor: "#173F35",
        secondaryColor: "#F8F6EF",
        tertiaryColor: "#FFFFFF",
        lineColor: "#173F35",
        textColor: "#202924",
        fontFamily: "Manrope, system-ui, sans-serif",
        fontSize: "14px",
        actorBkg: "#EEE9DE",
        actorBorder: "#173F35",
        actorTextColor: "#172D27",
        noteBkgColor: "#F8F6EF",
        noteBorderColor: "#A17A48"
      },
      flowchart: { htmlLabels: true, curve: "basis" }
    });
    window.__render = async (code) => {
      const { svg } = await mermaid.render("mmd-" + Math.random().toString(36).slice(2), code);
      document.getElementById("diagram").innerHTML = svg;
      return svg;
    };
  </script>
</body>
</html>`;

      await page.setContent(html, { waitUntil: "load" });
      const svg = await page.evaluate((code) => window.__render(code), d.code);
      fs.writeFileSync(path.join(OUT_DIR, `${d.name}.svg`), svg, "utf8");

      const el = page.locator("#capture");
      await el.screenshot({ path: path.join(OUT_DIR, `${d.name}.png`) });
      console.log(`Rendered ${d.name} (.mmd, .svg, .png)`);
    }
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
