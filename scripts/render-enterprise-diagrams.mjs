import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const REPO = "/working_dir/c_dbafbe89b711e629/taana";
const OUT = path.join(REPO, "docs/diagrams");

// Clean out old diagrams so docs/diagrams/ contains the exact 13 enterprise diagrams
if (fs.existsSync(OUT)) {
  for (const f of fs.readdirSync(OUT)) {
    fs.unlinkSync(path.join(OUT, f));
  }
} else {
  fs.mkdirSync(OUT, { recursive: true });
}

// Enterprise Palette (strictly per specification)
const C = {
  canvas: "#FAF8F2",
  white: "#FFFFFF",
  primary: "#173F35",
  secondary: "#DDE8DF",
  accent: "#A44832",
  accentSoft: "#F6E7E2",
  text: "#1C2924",
  muted: "#516258",
  connector: "#64756B",
  border: "#BFCAC2",
  laneBg: "#F3F0E7",
};

const esc = (s = "") =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function renderSvg({ w, h, code, title, subtitle, legend = [], lanes = [], nodes = [], edges = [], notes = [] }) {
  const parts = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`);
  parts.push(`<defs>
    <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${C.connector}"/>
    </marker>
    <marker id="arrow-primary" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${C.primary}"/>
    </marker>
    <marker id="arrow-accent" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${C.accent}"/>
    </marker>
  </defs>`);
  parts.push(`<style>
    text { font-family: "Inter", "Manrope", "Helvetica Neue", Arial, sans-serif; }
    .eyebrow { font-size: 12px; font-weight: 700; letter-spacing: 0.14em; fill: ${C.accent}; }
    .title { font-size: 28px; font-weight: 700; fill: ${C.text}; letter-spacing: -0.015em; }
    .subtitle { font-size: 13.5px; fill: ${C.muted}; }
    .lane-label { font-size: 11px; font-weight: 700; letter-spacing: 0.08em; fill: ${C.primary}; }
    .node-title { font-size: 13px; font-weight: 700; }
    .node-sub { font-size: 11px; font-weight: 400; }
    .edge-label { font-size: 10.5px; font-weight: 600; fill: ${C.text}; }
    .step-txt { font-size: 10px; font-weight: 700; fill: ${C.white}; }
  </style>`);

  // Canvas background
  parts.push(`<rect width="${w}" height="${h}" fill="${C.canvas}"/>`);
  parts.push(`<rect x="20" y="20" width="${w - 40}" height="${h - 40}" fill="none" stroke="${C.border}" stroke-width="1"/>`);

  // Header
  parts.push(`<text x="48" y="54" class="eyebrow">TAANA TECHNICAL ARCHITECTURE · ${esc(code)}</text>`);
  parts.push(`<text x="48" y="88" class="title">${esc(title)}</text>`);
  parts.push(`<text x="48" y="112" class="subtitle">${esc(subtitle)}</text>`);
  parts.push(`<line x1="48" y1="128" x2="${w - 48}" y2="128" stroke="${C.border}" stroke-width="1"/>`);

  // Lanes / Swimlanes
  for (const l of lanes) {
    const dash = l.dashed ? `stroke-dasharray="6 4"` : "";
    const fill = l.fill || C.laneBg;
    const stroke = l.dashed ? C.accent : C.border;
    parts.push(`<rect x="${l.x}" y="${l.y}" width="${l.w}" height="${l.h}" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="1.25" ${dash}/>`);
    parts.push(`<text x="${l.x + 14}" y="${l.y + 22}" class="lane-label" fill="${l.dashed ? C.accent : C.primary}">${esc(l.label.toUpperCase())}</text>`);
  }

  // Edges (drawn under nodes)
  for (const e of edges) {
    const pts = e.pts.map(([x, y]) => `${x},${y}`).join(" ");
    const stroke = e.tone === "primary" ? C.primary : e.tone === "accent" ? C.accent : C.connector;
    const marker = e.tone === "primary" ? "url(#arrow-primary)" : e.tone === "accent" ? "url(#arrow-accent)" : "url(#arrow)";
    const dash = e.dashed ? `stroke-dasharray="5 4"` : "";
    parts.push(`<polyline points="${pts}" fill="none" stroke="${stroke}" stroke-width="${e.width || 1.6}" stroke-linejoin="round" ${dash} marker-end="${marker}"/>`);
    if (e.label) {
      const [lx, ly] = e.labelPos || e.pts[Math.floor(e.pts.length / 2)];
      const lw = Math.max(36, e.label.length * 6.2 + 12);
      parts.push(`<rect x="${lx - lw / 2}" y="${ly - 10}" width="${lw}" height="18" rx="3" fill="${C.canvas}" stroke="${C.border}" stroke-width="0.75"/>`);
      parts.push(`<text x="${lx}" y="${ly + 3}" text-anchor="middle" class="edge-label">${esc(e.label)}</text>`);
    }
  }

  // Nodes
  for (const n of nodes) {
    const rx = n.shape === "pill" ? n.h / 2 : 6;
    let fill = C.white;
    let stroke = C.primary;
    let titleFill = C.text;
    let subFill = C.muted;
    let dash = "";

    if (n.variant === "primary") {
      fill = C.primary;
      stroke = C.primary;
      titleFill = C.white;
      subFill = "#DDE8DF";
    } else if (n.variant === "secondary") {
      fill = C.secondary;
      stroke = C.primary;
    } else if (n.variant === "accent") {
      fill = C.accentSoft;
      stroke = C.accent;
      titleFill = C.accent;
    } else if (n.variant === "accentSolid") {
      fill = C.accent;
      stroke = C.accent;
      titleFill = C.white;
      subFill = "#F6E7E2";
    } else if (n.variant === "future") {
      fill = C.canvas;
      stroke = C.accent;
      dash = `stroke-dasharray="5 4"`;
      titleFill = C.accent;
    } else if (n.variant === "db") {
      fill = C.secondary;
      stroke = C.primary;
    }

    if (n.shape === "diamond") {
      const cx = n.x + n.w / 2;
      const cy = n.y + n.h / 2;
      parts.push(`<polygon points="${cx},${n.y} ${n.x + n.w},${cy} ${cx},${n.y + n.h} ${n.x},${cy}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`);
    } else {
      parts.push(`<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="1.4" ${dash}/>`);
    }

    // Optional top header strip for DB/ER entities
    if (n.headerBar) {
      parts.push(`<rect x="${n.x}" y="${n.y}" width="${n.w}" height="24" rx="6" fill="${C.primary}"/>`);
      parts.push(`<rect x="${n.x}" y="${n.y + 18}" width="${n.w}" height="6" fill="${C.primary}"/>`);
      parts.push(`<text x="${n.x + 10}" y="${n.y + 16}" class="node-title" fill="${C.white}" style="font-size:11.5px;">${esc(n.title)}</text>`);
      const fields = n.sub || [];
      fields.forEach((line, idx) => {
        parts.push(`<text x="${n.x + 10}" y="${n.y + 40 + idx * 15}" class="node-sub" fill="${C.text}" style="font-size:10.5px;">${esc(line)}</text>`);
      });
    } else {
      const cx = n.x + n.w / 2;
      const lines = Array.isArray(n.sub) ? n.sub : n.sub ? [n.sub] : [];
      const totalH = 16 + lines.length * 14;
      const startY = n.y + (n.h - totalH) / 2 + 12;
      parts.push(`<text x="${cx}" y="${startY}" text-anchor="middle" class="node-title" fill="${titleFill}">${esc(n.title)}</text>`);
      lines.forEach((line, idx) => {
        parts.push(`<text x="${cx}" y="${startY + 16 + idx * 14}" text-anchor="middle" class="node-sub" fill="${subFill}">${esc(line)}</text>`);
      });
    }

    // Optional numbered step badge
    if (n.step != null) {
      parts.push(`<circle cx="${n.x}" cy="${n.y}" r="10" fill="${C.accent}"/>`);
      parts.push(`<text x="${n.x}" y="${n.y + 3.5}" text-anchor="middle" class="step-txt">${esc(n.step)}</text>`);
    }
  }

  // Notes
  for (const nt of notes) {
    parts.push(`<text x="${nt.x}" y="${nt.y}" font-size="11" fill="${C.muted}">${esc(nt.text)}</text>`);
  }

  // Legend
  if (legend.length > 0) {
    let lx = 48;
    const ly = h - 42;
    parts.push(`<line x1="48" y1="${ly - 16}" x2="${w - 48}" y2="${ly - 16}" stroke="${C.border}" stroke-width="1"/>`);
    for (const item of legend) {
      const dash = item.dashed ? `stroke-dasharray="4 3"` : "";
      parts.push(`<rect x="${lx}" y="${ly - 6}" width="16" height="12" rx="2" fill="${item.fill}" stroke="${item.stroke}" stroke-width="1.2" ${dash}/>`);
      parts.push(`<text x="${lx + 22}" y="${ly + 4}" font-size="11" fill="${C.muted}">${esc(item.label)}</text>`);
      lx += 22 + item.label.length * 6.5 + 24;
    }
  }

  // Footer stamp
  parts.push(`<text x="${w - 48}" y="${h - 38}" text-anchor="end" font-size="10.5" fill="${C.muted}">TAANA · Hack Uttar Pradesh 2026 · Team QUAD</text>`);
  parts.push(`</svg>`);
  return parts.join("\n");
}

function renderDrawio({ name, w, h, lanes = [], nodes = [], edges = [] }) {
  let idCounter = 2;
  const cells = [];
  const nodeIds = new Map();

  for (const l of lanes) {
    const id = `cell_${idCounter++}`;
    const stroke = l.dashed ? C.accent : C.border;
    const fill = l.fill || C.laneBg;
    const dashed = l.dashed ? "dashed=1;" : "";
    cells.push(
      `<mxCell id="${id}" value="${esc(l.label)}" style="rounded=1;whiteSpace=wrap;html=1;verticalAlign=top;align=left;spacingLeft=10;spacingTop=6;fontStyle=1;fontSize=11;fillColor=${fill};strokeColor=${stroke};fontColor=${l.dashed ? C.accent : C.primary};${dashed}" vertex="1" parent="1"><mxGeometry x="${l.x}" y="${l.y}" width="${l.w}" height="${l.h}" as="geometry"/></mxCell>`
    );
  }

  for (const n of nodes) {
    const id = n.id || `cell_${idCounter++}`;
    nodeIds.set(n.id, id);
    let fill = C.white;
    let stroke = C.primary;
    let font = C.text;
    let dashed = "";
    if (n.variant === "primary") { fill = C.primary; font = C.white; }
    else if (n.variant === "secondary" || n.variant === "db") { fill = C.secondary; }
    else if (n.variant === "accent") { fill = C.accentSoft; stroke = C.accent; font = C.accent; }
    else if (n.variant === "accentSolid") { fill = C.accent; stroke = C.accent; font = C.white; }
    else if (n.variant === "future") { fill = C.canvas; stroke = C.accent; font = C.accent; dashed = "dashed=1;"; }
    const shape = n.shape === "diamond" ? "rhombus;" : "rounded=1;";
    const valLines = [n.title, ...(Array.isArray(n.sub) ? n.sub : n.sub ? [n.sub] : [])];
    const val = esc(valLines.join("\n"));
    cells.push(
      `<mxCell id="${id}" value="${val}" style="${shape}whiteSpace=wrap;html=1;fontSize=11;fillColor=${fill};strokeColor=${stroke};fontColor=${font};${dashed}" vertex="1" parent="1"><mxGeometry x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" as="geometry"/></mxCell>`
    );
  }

  for (const e of edges) {
    const id = `cell_${idCounter++}`;
    const stroke = e.tone === "primary" ? C.primary : e.tone === "accent" ? C.accent : C.connector;
    const dashed = e.dashed ? "dashed=1;" : "";
    const [sx, sy] = e.pts[0];
    const [tx, ty] = e.pts[e.pts.length - 1];
    cells.push(
      `<mxCell id="${id}" value="${esc(e.label || "")}" style="edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=${stroke};fontColor=${C.text};fontSize=10;${dashed}" edge="1" parent="1"><mxGeometry relative="1" as="geometry"><mxPoint x="${sx}" y="${sy}" as="sourcePoint"/><mxPoint x="${tx}" y="${ty}" as="targetPoint"/></mxGeometry></mxCell>`
    );
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<mxfile host="app.diagrams.net" modified="2026-12-28T00:00:00.000Z" agent="TAANA" version="24.0.0">
  <diagram id="taana_${esc(name)}" name="${esc(name)}">
    <mxGraphModel dx="${w}" dy="${h}" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="${w}" pageHeight="${h}" background="${C.canvas}">
      <root>
        <mxCell id="0"/>
        <mxCell id="1" parent="0"/>
        ${cells.join("\n        ")}
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>`;
}

// ============================================================
// ALL 13 ENTERPRISE TAANA DIAGRAMS (100% REPOSITORY-ACCURATE)
// ============================================================
const DIAGRAMS = [
  // 01 — System Architecture
  {
    slug: "01-system-architecture",
    code: "DIAGRAM 01",
    title: "TAANA System Architecture",
    subtitle: "Implemented relationships across roles, Next.js 14 App Router, server modules, dual-mode PostgreSQL, and dashed future integrations.",
    w: 1440,
    h: 860,
    legend: [
      { fill: C.primary, stroke: C.primary, label: "Core Application" },
      { fill: C.secondary, stroke: C.primary, label: "Data & Domain Engine" },
      { fill: C.white, stroke: C.primary, label: "User Role / Client" },
      { fill: C.canvas, stroke: C.accent, dashed: true, label: "Future / Planned Service" },
    ],
    lanes: [
      { x: 48, y: 152, w: 220, h: 630, label: "User Roles (5 RBAC)" },
      { x: 296, y: 152, w: 300, h: 630, label: "Next.js 14 App Router" },
      { x: 624, y: 152, w: 340, h: 630, label: "Application Services & Engines" },
      { x: 992, y: 152, w: 400, h: 360, label: "Persistence & AI (Implemented)" },
      { x: 992, y: 534, w: 400, h: 248, label: "External / Future Integrations", dashed: true, fill: C.canvas },
    ],
    nodes: [
      { id: "buyer", x: 72, y: 204, w: 172, h: 72, title: "Buyer", sub: ["Domestic & Export", "/buyer · /wholesale"] },
      { id: "artisan", x: 72, y: 306, w: 172, h: 72, title: "Artisan", sub: ["EN / हिन्दी Mobile", "/artisan/*"] },
      { id: "coop", x: 72, y: 408, w: 172, h: 72, title: "Cooperative", sub: ["Cluster Manager", "/cooperative/*"] },
      { id: "reviewer", x: 72, y: 510, w: 172, h: 72, title: "Reviewer", sub: ["Craft Auditor", "/admin/verifications"] },
      { id: "admin", x: 72, y: 612, w: 172, h: 72, title: "Administrator", sub: ["Internal Oversight", "/admin/* (no /demo)"] },

      { id: "pages", x: 324, y: 204, w: 244, h: 112, variant: "primary", title: "Next.js App Router UI", sub: ["52 Compiled Routes", "Public + 4 Workspaces", "EN / हिन्दी Cookie Locale"] },
      { id: "api", x: 324, y: 354, w: 244, h: 132, variant: "primary", title: "Route Handlers (/api/*)", sub: ["21 REST Endpoints", "Zod Input Validation", "Public QR & Passport APIs"] },
      { id: "auth", x: 324, y: 526, w: 244, h: 116, variant: "secondary", title: "Authentication (auth.ts)", sub: ["HS256 JWT (jose) · 7d Cookie", "bcryptjs (10 rounds)", "requireRole · requireWorkshopAccess"] },
      { id: "qr", x: 324, y: 676, w: 244, h: 80, title: "QR Label Generator", sub: ["PNG & SVG Dynamic Output", "/api/passports/[id]/qr"] },

      { id: "alloc", x: 652, y: 204, w: 284, h: 98, variant: "secondary", title: "Capacity Allocation Engine", sub: ["allocation-engine.ts (pure TS)", "capacity-service.ts (DB tx)", "5-Day QC Buffer · Shortfall Date"] },
      { id: "passport", x: 652, y: 332, w: 284, h: 98, variant: "secondary", title: "Craft Passport Service", sub: ["provenance.ts (Node crypto)", "SHA-256 Chain + HMAC-SHA256", "Strict Public PII Stripping"] },
      { id: "order", x: 652, y: 460, w: 284, h: 96, variant: "secondary", title: "Order State Machine", sub: ["order-state-machine.ts", "12 States · Role-Guarded", "60-pc Multi-Workshop Split"] },
      { id: "geminiSvc", x: 652, y: 586, w: 284, h: 110, variant: "accent", title: "Gemini Service (gemini.ts)", sub: ["@google/genai Server-Only SDK", "GEMINI_MODEL (gemini-2.5-flash)", "Deterministic Offline Fallback"] },

      { id: "db", x: 1020, y: 204, w: 344, h: 100, variant: "db", title: "Neon PostgreSQL (Connected)", sub: ["drizzle-orm/neon-http · 33 Tables", "Local Demo Mode: Embedded PGlite"] },
      { id: "geminiExt", x: 1020, y: 332, w: 344, h: 74, title: "Google Gemini API", sub: ["Optional via GEMINI_API_KEY"] },
      { id: "localStore", x: 1020, y: 428, w: 344, h: 64, title: "Local Static / Upload Assets", sub: ["public/images/ & public/uploads/"] },

      { id: "cloudStore", x: 1020, y: 580, w: 164, h: 76, variant: "future", title: "Cloud Object Storage", sub: ["R2 / S3 / Blob (Future)"] },
      { id: "pay", x: 1200, y: 580, w: 164, h: 76, variant: "future", title: "Payment Gateway", sub: ["Razorpay / Stripe (Future)"] },
      { id: "ship", x: 1020, y: 676, w: 164, h: 76, variant: "future", title: "Shipping / Customs API", sub: ["Live Tracking (Future)"] },
      { id: "email", x: 1200, y: 676, w: 164, h: 76, variant: "future", title: "SMS / WhatsApp / Mail", sub: ["Artisan Alerts (Future)"] },
    ],
    edges: [
      { pts: [[244, 240], [324, 240]], tone: "primary" },
      { pts: [[244, 342], [284, 342], [284, 260], [324, 260]], tone: "primary" },
      { pts: [[244, 444], [284, 444], [284, 420], [324, 420]] },
      { pts: [[244, 546], [284, 546], [284, 440], [324, 440]] },
      { pts: [[244, 648], [284, 648], [284, 584], [324, 584]] },

      { pts: [[446, 316], [446, 354]], tone: "primary" },
      { pts: [[446, 486], [446, 526]] },
      { pts: [[568, 385], [610, 385], [610, 253], [652, 253]], tone: "primary" },
      { pts: [[568, 410], [652, 381]], tone: "primary" },
      { pts: [[568, 435], [610, 435], [610, 508], [652, 508]] },
      { pts: [[568, 460], [600, 460], [600, 641], [652, 641]], tone: "accent" },
      { pts: [[446, 642], [446, 676]] },

      { pts: [[936, 253], [1020, 253]], tone: "primary" },
      { pts: [[936, 381], [978, 381], [978, 270], [1020, 270]] },
      { pts: [[936, 508], [978, 508], [978, 286], [1020, 286]] },
      { pts: [[936, 641], [978, 641], [978, 369], [1020, 369]], tone: "accent" },
      { pts: [[936, 405], [964, 405], [964, 460], [1020, 460]], dashed: true },
      { pts: [[936, 530], [952, 530], [952, 618], [1020, 618]], dashed: true, tone: "accent" },
    ],
    mmd: `flowchart LR
  subgraph Roles["User Roles (RBAC)"]
    Buyer["Buyer"]
    Artisan["Artisan"]
    Coop["Cooperative"]
    Reviewer["Reviewer"]
    Admin["Administrator"]
  end
  subgraph NextApp["Next.js 14 App Router"]
    Pages["App Router UI (52 Routes)"]
    API["Route Handlers (/api/*)"]
    Auth["Auth (HS256 JWT / bcryptjs)"]
    QR["QR Generator (PNG / SVG)"]
  end
  subgraph Services["Application Services"]
    Alloc["Capacity Allocation Engine"]
    Passport["Craft Passport Service"]
    OrderSM["Order State Machine"]
    GeminiSvc["Gemini Service (@google/genai)"]
  end
  subgraph Data["Persistence & AI"]
    DB[("Neon PostgreSQL / Local PGlite")]
    GeminiAPI["Google Gemini API"]
    LocalAssets["public/images & uploads"]
  end
  subgraph Future["External / Future Integrations"]
    R2["Cloud Object Storage (Future)"]
    Pay["Payment Gateway (Future)"]
    Ship["Shipping API (Future)"]
  end
  Buyer & Artisan & Coop & Reviewer & Admin --> Pages --> API --> Auth
  API --> Alloc & Passport & OrderSM & GeminiSvc
  API --> QR
  Alloc & Passport & OrderSM --> DB
  GeminiSvc --> GeminiAPI
  Passport -.-> LocalAssets
  OrderSM -.-> Pay & Ship
  Passport -.-> R2`,
  },

  // 02 — Entity Relationship Diagram
  {
    slug: "02-entity-relationship-diagram",
    code: "DIAGRAM 02",
    title: "Database Entity Relationship Diagram (33 Tables)",
    subtitle: "Core PostgreSQL schema in src/db/schema.ts managed via Drizzle ORM and version-controlled SQL migrations.",
    w: 1440,
    h: 920,
    legend: [
      { fill: C.secondary, stroke: C.primary, label: "Primary Domain Entity" },
      { fill: C.white, stroke: C.primary, label: "Supporting / Join Table" },
    ],
    lanes: [
      { x: 48, y: 152, w: 310, h: 710, label: "Identity & Access" },
      { x: 382, y: 152, w: 320, h: 710, label: "Craft & Catalogue" },
      { x: 726, y: 152, w: 320, h: 710, label: "Provenance & Trust" },
      { x: 1070, y: 152, w: 322, h: 710, label: "Wholesale & Orders" },
    ],
    nodes: [
      { id: "users", x: 70, y: 196, w: 266, h: 112, headerBar: true, title: "users", sub: ["PK id · email (unique)", "role: BUYER | ARTISAN | COOP | ...", "password_hash · preferred_locale"] },
      { id: "sessions", x: 70, y: 332, w: 266, h: 90, headerBar: true, title: "accounts / sessions / profiles", sub: ["FK user_id -> users.id", "locale · bio · org_name"] },
      { id: "workshops", x: 70, y: 452, w: 266, h: 112, headerBar: true, title: "workshops", sub: ["PK id · slug (unique)", "FK district_id · FK craft_id", "name · weekly_base_capacity"] },
      { id: "members", x: 70, y: 588, w: 266, h: 92, headerBar: true, title: "artisans / workshop_members", sub: ["FK user_id · FK workshop_id", "member_role · verification_state"] },
      { id: "audit", x: 70, y: 706, w: 266, h: 92, headerBar: true, title: "notifications / audit_logs", sub: ["FK actor_user_id", "action · entity_type · payload"] },

      { id: "districts", x: 404, y: 196, w: 276, h: 98, headerBar: true, title: "districts (8 UP ODOP)", sub: ["PK id · code (LKO, VNS, ...)", "name · region · odop_product"] },
      { id: "crafts", x: 404, y: 320, w: 276, h: 92, headerBar: true, title: "crafts", sub: ["PK id · slug · FK district_id", "title_en · title_hi · technique"] },
      { id: "products", x: 404, y: 440, w: 276, h: 120, headerBar: true, title: "products", sub: ["PK id · slug · FK workshop_id", "price_inr · wholesale_price_inr", "quality_tier · material · moq"] },
      { id: "variants", x: 404, y: 586, w: 276, h: 96, headerBar: true, title: "product_images / variants", sub: ["FK product_id -> products.id", "sku · size · color · url"] },
      { id: "instances", x: 404, y: 706, w: 276, h: 96, headerBar: true, title: "product_instances", sub: ["PK id · FK product_id", "serial_code · FK workshop_id"] },

      { id: "passports", x: 748, y: 196, w: 276, h: 122, headerBar: true, title: "craft_passports", sub: ["PK id · public_id (unique)", "FK product_instance_id", "trust_state · revoked_reason"] },
      { id: "events", x: 748, y: 348, w: 276, h: 132, headerBar: true, title: "provenance_events (append)", sub: ["PK id · FK passport_id", "sequence_number · previous_hash", "event_hash · hmac_signature", "is_correction · occurred_at"] },
      { id: "verif", x: 748, y: 510, w: 276, h: 102, headerBar: true, title: "verification_requests", sub: ["PK id · FK passport_id", "FK reviewer_id · status · notes"] },
      { id: "evidence", x: 748, y: 638, w: 276, h: 86, headerBar: true, title: "evidence_files", sub: ["FK verification_request_id", "file_url · sha256_checksum"] },
      { id: "scans", x: 748, y: 748, w: 276, h: 86, headerBar: true, title: "qr_scan_events", sub: ["FK passport_id · scanned_at", "outcome · is_suspicious_flag"] },

      { id: "capacity", x: 1092, y: 196, w: 278, h: 98, headerBar: true, title: "workshop_capacity", sub: ["PK id · FK workshop_id", "week_start · total · committed"] },
      { id: "wholesale", x: 1092, y: 320, w: 278, h: 98, headerBar: true, title: "wholesale_requests / quotes", sub: ["FK buyer_id · requested_qty", "max_unit_budget · target_date"] },
      { id: "resv", x: 1092, y: 444, w: 278, h: 98, headerBar: true, title: "capacity_reservations", sub: ["FK allocation_id · FK workshop_id", "qty · status: ACTIVE|RELEASED"] },
      { id: "orders", x: 1092, y: 568, w: 278, h: 112, headerBar: true, title: "orders / order_items", sub: ["PK id · order_number (TNA-...)", "status (12 states) · total_inr"] },
      { id: "allocs", x: 1092, y: 706, w: 278, h: 128, headerBar: true, title: "order_allocations / updates", sub: ["FK order_id · FK workshop_id", "payments · shipments · cart_items", "wishlists · production_updates"] },
    ],
    edges: [
      { pts: [[203, 308], [203, 332]] },
      { pts: [[336, 250], [368, 250], [368, 566], [336, 566]] },
      { pts: [[336, 508], [404, 508]], tone: "primary" },
      { pts: [[542, 294], [542, 320]] },
      { pts: [[542, 412], [542, 440]] },
      { pts: [[542, 560], [542, 586]] },
      { pts: [[542, 682], [542, 706]] },
      { pts: [[680, 754], [714, 754], [714, 256], [748, 256]], tone: "primary" },
      { pts: [[886, 318], [886, 348]], tone: "primary" },
      { pts: [[886, 480], [886, 510]] },
      { pts: [[886, 612], [886, 638]] },
      { pts: [[1024, 256], [1058, 256], [1058, 790], [1024, 790]] },
      { pts: [[336, 480], [372, 480], [372, 178], [1230, 178], [1230, 196]] },
      { pts: [[1231, 294], [1231, 320]] },
      { pts: [[1231, 418], [1231, 444]], tone: "primary" },
      { pts: [[1231, 542], [1231, 568]], tone: "primary" },
      { pts: [[1231, 680], [1231, 706]] },
    ],
    mmd: `erDiagram
  users ||--o{ workshop_members : joins
  workshops ||--o{ workshop_members : has
  districts ||--o{ crafts : defines
  districts ||--o{ workshops : hosts
  workshops ||--o{ products : produces
  products ||--o{ product_instances : tracks
  product_instances ||--|| craft_passports : issues
  craft_passports ||--o{ provenance_events : chains
  craft_passports ||--o{ verification_requests : audited_by
  craft_passports ||--o{ qr_scan_events : scanned
  workshops ||--o{ workshop_capacity : tracks
  users ||--o{ wholesale_requests : submits
  wholesale_requests ||--o{ quotes : generates
  orders ||--o{ order_allocations : splits
  order_allocations ||--o{ capacity_reservations : locks`,
  },

  // 03 — Craft Passport Verification
  {
    slug: "03-craft-passport-verification",
    code: "DIAGRAM 03",
    title: "Craft Passport Verification & Trust States",
    subtitle: "Explicit verification lifecycle with append-only hash-chain validation and safe fallback for unknown or revoked identifiers.",
    w: 1380,
    h: 720,
    legend: [
      { fill: C.secondary, stroke: C.primary, label: "Trusted State" },
      { fill: C.accentSoft, stroke: C.accent, label: "Warning / Revoked State" },
    ],
    lanes: [
      { x: 48, y: 152, w: 1284, h: 250, label: "Verification Trust State Model" },
      { x: 48, y: 426, w: 1284, h: 230, label: "Cryptographic Integrity Check (src/lib/provenance.ts)" },
    ],
    nodes: [
      { id: "self", x: 84, y: 232, w: 196, h: 86, title: "SELF_DECLARED", sub: ["Artisan initial entry", "Awaiting cluster review"] },
      { id: "coop", x: 344, y: 232, w: 210, h: 86, variant: "secondary", title: "COOPERATIVE_REVIEWED", sub: ["Cluster quality check", "Materials & loom confirmed"] },
      { id: "indep", x: 620, y: 232, w: 224, h: 86, variant: "primary", title: "INDEPENDENTLY_VERIFIED", sub: ["External reviewer signed", "e.g. LKO-CHK-2026-0042"] },
      { id: "under", x: 910, y: 204, w: 190, h: 72, variant: "accent", title: "UNDER_REVIEW", sub: ["Suspicious scan flagged", "e.g. LKO-CHK-2026-0050"] },
      { id: "revoked", x: 910, y: 300, w: 190, h: 76, variant: "accentSolid", title: "REVOKED", sub: ["Permanent audit block", "e.g. LKO-CHK-2026-0099"] },
      { id: "unknown", x: 1134, y: 232, w: 164, h: 86, variant: "accent", title: "UNKNOWN_ID", sub: ["No DB match", "Safe warning + report"] },

      { id: "c1", x: 84, y: 492, w: 210, h: 96, step: 1, title: "Check Sequence", sub: ["seq = 1, 2, ... N", "Reject any gap"] },
      { id: "c2", x: 344, y: 492, w: 210, h: 96, step: 2, title: "Check Hash Link", sub: ["previousHash equals", "prior eventHash (or 0x00)"] },
      { id: "c3", x: 604, y: 492, w: 210, h: 96, step: 3, title: "Recompute SHA-256", sub: ["Canonical JSON payload", "Compare to eventHash"] },
      { id: "c4", x: 864, y: 492, w: 210, h: 96, step: 4, title: "Verify HMAC-SHA256", sub: ["crypto.timingSafeEqual", "PROVENANCE_SIGNING_SECRET"] },
      { id: "c5", x: 1124, y: 492, w: 174, h: 96, step: 5, variant: "primary", title: "Strip PII & Return", sub: ["Workshop & lineage only", "Log qr_scan_events"] },
    ],
    edges: [
      { pts: [[280, 275], [344, 275]], tone: "primary" },
      { pts: [[554, 275], [620, 275]], tone: "primary" },
      { pts: [[844, 260], [910, 240]], tone: "accent", label: "Flag" },
      { pts: [[1005, 276], [1005, 300]], tone: "accent" },
      { pts: [[294, 540], [344, 540]], tone: "primary" },
      { pts: [[554, 540], [604, 540]], tone: "primary" },
      { pts: [[814, 540], [864, 540]], tone: "primary" },
      { pts: [[1074, 540], [1124, 540]], tone: "primary" },
    ],
    mmd: `stateDiagram-v2
  [*] --> SELF_DECLARED
  SELF_DECLARED --> COOPERATIVE_REVIEWED : Cluster check
  COOPERATIVE_REVIEWED --> INDEPENDENTLY_VERIFIED : Reviewer audit
  INDEPENDENTLY_VERIFIED --> UNDER_REVIEW : Suspicious scan
  UNDER_REVIEW --> INDEPENDENTLY_VERIFIED : Cleared
  UNDER_REVIEW --> REVOKED : Confirmed discrepancy
  REVOKED --> [*]`,
  },

  // 04 — QR Provenance Sequence
  {
    slug: "04-qr-provenance-sequence",
    code: "DIAGRAM 04",
    title: "QR Provenance Verification Sequence",
    subtitle: "End-to-end request flow from physical garment QR scan or manual ID entry through hash verification and suspicious report logging.",
    w: 1360,
    h: 720,
    legend: [],
    lanes: [
      { x: 48, y: 152, w: 230, h: 500, label: "Buyer / Verifier" },
      { x: 302, y: 152, w: 240, h: 500, label: "Next.js /verify UI" },
      { x: 566, y: 152, w: 240, h: 500, label: "Passport API Route" },
      { x: 830, y: 152, w: 240, h: 500, label: "provenance.ts" },
      { x: 1094, y: 152, w: 218, h: 500, label: "PostgreSQL" },
    ],
    nodes: [
      { id: "s1", x: 74, y: 210, w: 178, h: 56, step: 1, title: "Scan QR / Type ID", sub: ["e.g. LKO-CHK-2026-0042"] },
      { id: "s2", x: 328, y: 210, w: 188, h: 56, step: 2, title: "Camera / Manual", sub: ["GET /passport/[id]"] },
      { id: "s3", x: 592, y: 280, w: 188, h: 64, step: 3, variant: "primary", title: "Load Passport", sub: ["GET /api/passports/[id]"] },
      { id: "s4", x: 1118, y: 280, w: 170, h: 64, step: 4, variant: "db", title: "Query Tables", sub: ["craft_passports + events"] },
      { id: "s5", x: 856, y: 382, w: 188, h: 72, step: 5, variant: "secondary", title: "verifyProvenanceChain", sub: ["SHA-256 + HMAC Check"] },
      { id: "s6", x: 1118, y: 478, w: 170, h: 64, step: 6, variant: "db", title: "Log Scan Event", sub: ["INSERT qr_scan_events"] },
      { id: "s7", x: 328, y: 556, w: 188, h: 66, step: 7, variant: "primary", title: "Render Public Card", sub: ["Trust State · Timeline · No PII"] },
      { id: "s8", x: 74, y: 556, w: 178, h: 66, step: 8, variant: "accent", title: "Flag Suspicious", sub: ["POST /api/verify/report"] },
    ],
    edges: [
      { pts: [[252, 238], [328, 238]], tone: "primary" },
      { pts: [[422, 266], [422, 312], [592, 312]], tone: "primary" },
      { pts: [[780, 312], [1118, 312]] },
      { pts: [[1203, 344], [1203, 418], [1044, 418]] },
      { pts: [[950, 454], [950, 510], [1118, 510]] },
      { pts: [[856, 418], [686, 418], [686, 589], [516, 589]], tone: "primary" },
      { pts: [[328, 589], [252, 589]], dashed: true, tone: "accent" },
    ],
    mmd: `sequenceDiagram
  actor Buyer
  participant UI as /verify UI
  participant API as /api/passports/[publicId]
  participant Crypto as provenance.ts
  participant DB as PostgreSQL
  Buyer->>UI: Scan QR or enter ID
  UI->>API: GET /api/passports/{publicId}
  API->>DB: Fetch passport & provenance_events
  DB-->>API: Ordered events
  API->>Crypto: verifyProvenanceChain()
  Crypto-->>API: intact, verifiedEvents, HMAC status
  API->>DB: INSERT qr_scan_events
  API-->>UI: Public payload (PII stripped)
  UI-->>Buyer: Trust badge & timeline`,
  },

  // 05 — Artisan Onboarding
  {
    slug: "05-artisan-onboarding",
    code: "DIAGRAM 05",
    title: "Artisan Onboarding & Low-Literacy Workflow",
    subtitle: "Designed for rural Lucknow Chikankari artisans on budget Android devices with Hindi Devanagari UI and server-side AI listing help.",
    w: 1360,
    h: 560,
    legend: [],
    lanes: [{ x: 48, y: 152, w: 1264, h: 350, label: "Bilingual Mobile Journey (EN / हिन्दी)" }],
    nodes: [
      { id: "a1", x: 80, y: 266, w: 196, h: 112, step: 1, title: "Register / Join", sub: ["POST /api/auth/register", "or Cooperative invite", "Select हिन्दी locale"] },
      { id: "a2", x: 330, y: 266, w: 196, h: 112, step: 2, variant: "secondary", title: "Workshop Profile", sub: ["District & craft linked", "Weekly base capacity", "Private contact shielded"] },
      { id: "a3", x: 580, y: 266, w: 196, h: 112, step: 3, variant: "accent", title: "AI Listing Draft", sub: ["POST /api/ai/listing-assist", "Hindi voice/text note ->", "Bilingual title & specs"] },
      { id: "a4", x: 830, y: 266, w: 196, h: 112, step: 4, variant: "primary", title: "Passport & QR Tag", sub: ["SELF_DECLARED created", "Download PNG / SVG tag", "Attach to finished piece"] },
      { id: "a5", x: 1080, y: 266, w: 196, h: 112, step: 5, variant: "secondary", title: "Accept Wholesale", sub: ["Capacity slider update", "Accept / Counteroffer", "One-tap stage updates"] },
    ],
    edges: [
      { pts: [[276, 322], [330, 322]], tone: "primary" },
      { pts: [[526, 322], [580, 322]], tone: "primary" },
      { pts: [[776, 322], [830, 322]], tone: "primary" },
      { pts: [[1026, 322], [1080, 322]], tone: "primary" },
    ],
    mmd: `flowchart LR
  A1["1. Register & Choose Hindi"] --> A2["2. Link Workshop & Capacity"]
  A2 --> A3["3. Gemini Bilingual Listing Draft"]
  A3 --> A4["4. Issue Craft Passport & QR"]
  A4 --> A5["5. Respond to Wholesale Offers"]`,
  },

  // 06 — Buyer Journey
  {
    slug: "06-buyer-journey",
    code: "DIAGRAM 06",
    title: "Domestic & International Buyer Journey",
    subtitle: "From ODOP discovery and Craft Passport verification to capacity-aware wholesale quoting, tracking, and Export Commercial Invoice.",
    w: 1360,
    h: 560,
    legend: [],
    lanes: [{ x: 48, y: 152, w: 1264, h: 350, label: "End-to-End Buyer Experience" }],
    nodes: [
      { id: "b1", x: 80, y: 266, w: 196, h: 112, step: 1, title: "Discover Crafts", sub: ["/ & /marketplace", "Filter by 8 ODOP districts", "Material & quality tier"] },
      { id: "b2", x: 330, y: 266, w: 196, h: 112, step: 2, variant: "secondary", title: "Verify Maker", sub: ["/passport/[publicId]", "Check hash chain & state", "Inspect workshop capacity"] },
      { id: "b3", x: 580, y: 266, w: 196, h: 112, step: 3, variant: "accent", title: "Submit Wholesale", sub: ["/wholesale natural text", "Gemini interprets brief", "Allocator splits qty"] },
      { id: "b4", x: 830, y: 266, w: 196, h: 112, step: 4, variant: "primary", title: "Approve & Track", sub: ["Simulated checkout", "TNA-2026-1001 live split", "Stage updates across 4 units"] },
      { id: "b5", x: 1080, y: 266, w: 196, h: 112, step: 5, variant: "secondary", title: "Export Invoice", sub: ["INV-TNA-2026-1001", "HSN 6206 30 00 · FOB DEL", "QR batch provenance"] },
    ],
    edges: [
      { pts: [[276, 322], [330, 322]], tone: "primary" },
      { pts: [[526, 322], [580, 322]], tone: "primary" },
      { pts: [[776, 322], [830, 322]], tone: "primary" },
      { pts: [[1026, 322], [1080, 322]], tone: "primary" },
    ],
    mmd: `flowchart LR
  B1["1. Discover UP ODOP Crafts"] --> B2["2. Verify Craft Passport"]
  B2 --> B3["3. Submit Wholesale Request"]
  B3 --> B4["4. Track Multi-Workshop Order"]
  B4 --> B5["5. Export Commercial Invoice"]`,
  },

  // 07 — Capacity Allocation Algorithm
  {
    slug: "07-capacity-allocation-algorithm",
    code: "DIAGRAM 07",
    title: "Deterministic Capacity Allocation Algorithm",
    subtitle: "Pure TypeScript engine (src/lib/allocation-engine.ts) — zero LLM arithmetic, 5-day finishing buffer, shortfall detection, and earliest feasible date.",
    w: 1320,
    h: 870,
    legend: [
      { fill: C.secondary, stroke: C.primary, label: "Deterministic Calculation" },
      { fill: C.accentSoft, stroke: C.accent, label: "Shortfall / Decision Branch" },
    ],
    lanes: [],
    nodes: [
      { id: "w1", x: 470, y: 164, w: 380, h: 66, step: 1, variant: "primary", title: "Wholesale Request Input", sub: ["qty · craft · material · quality · deadline · budget"] },
      { id: "w2", x: 470, y: 262, w: 380, h: 62, step: 2, title: "Filter Eligible Workshops", sub: ["Match craft, district, material, quality & unitPrice <= budget"] },
      { id: "w3", x: 470, y: 356, w: 380, h: 66, step: 3, variant: "secondary", title: "Compute Net Uncommitted Capacity", sub: ["net = total - committed (Mon-Sat, minus 5-day QC buffer)"] },
      { id: "w4", x: 470, y: 454, w: 380, h: 62, step: 4, title: "Sort & Greedy Split", sub: ["Lowest unit price first, then highest available capacity"] },
      { id: "w5", x: 520, y: 544, w: 280, h: 92, shape: "diamond", variant: "accent", title: "Shortfall == 0?", sub: [] },
      { id: "w6", x: 180, y: 676, w: 340, h: 86, variant: "secondary", title: "Return Feasible Plan", sub: ["Allocations · Weighted avg price · Total INR"] },
      { id: "w7", x: 800, y: 676, w: 340, h: 86, variant: "accent", title: "Scan +180 Days Forward", sub: ["Partial plan · Shortfall qty · Earliest feasible date"] },
    ],
    edges: [
      { pts: [[660, 230], [660, 262]], tone: "primary" },
      { pts: [[660, 324], [660, 356]], tone: "primary" },
      { pts: [[660, 422], [660, 454]], tone: "primary" },
      { pts: [[660, 516], [660, 544]], tone: "primary" },
      { pts: [[520, 590], [350, 590], [350, 676]], tone: "primary", label: "Yes" },
      { pts: [[800, 590], [970, 590], [970, 676]], tone: "accent", label: "No" },
    ],
    mmd: `flowchart TD
  W1["Wholesale Request Input"] --> W2["Filter Eligible Workshops"]
  W2 --> W3["Compute Net Capacity (minus 5-day QC buffer)"]
  W3 --> W4["Sort by Lowest Price & Split"]
  W4 --> W5{"Shortfall == 0?"}
  W5 -->|Yes| W6["Return Feasible Plan"]
  W5 -->|No| W7["Scan +180 Days & Return Earliest Date"]`,
  },

  // 08 — Distributed Order Fulfilment
  {
    slug: "08-distributed-order-fulfilment",
    code: "DIAGRAM 08",
    title: "Distributed Multi-Workshop Fulfilment (TNA-2026-1001)",
    subtitle: "Flagship seeded order of 60 Lucknow Chikankari kurtas split across 4 verified workshops with transactional capacity reservation.",
    w: 1360,
    h: 680,
    legend: [
      { fill: C.primary, stroke: C.primary, label: "Completed (42 pcs)" },
      { fill: C.secondary, stroke: C.primary, label: "Quality Check (12 pcs)" },
      { fill: C.accentSoft, stroke: C.accent, label: "Active Production (6 pcs)" },
    ],
    lanes: [
      { x: 48, y: 152, w: 300, h: 460, label: "International Buyer Order" },
      { x: 378, y: 152, w: 310, h: 460, label: "Cooperative Hub" },
      { x: 718, y: 152, w: 320, h: 460, label: "4 Lucknow Workshops" },
      { x: 1068, y: 152, w: 244, h: 460, label: "Consolidated Export" },
    ],
    nodes: [
      { id: "o1", x: 78, y: 316, w: 240, h: 120, variant: "primary", title: "Order TNA-2026-1001", sub: ["Mayfair Atelier (London, UK)", "60 Chikankari Kurtas", "₹1,45,300 INR (~$1,729 est.)"] },
      { id: "o2", x: 408, y: 266, w: 250, h: 96, variant: "secondary", title: "acceptAllocationAndReserve", sub: ["db.transaction() lock", "Prevents double-booking"] },
      { id: "o3", x: 408, y: 400, w: 250, h: 96, title: "Live Aggregate Rollup", sub: ["42 Completed (70%)", "12 QC (20%) · 6 Active (10%)"] },
      { id: "ws1", x: 744, y: 204, w: 268, h: 78, variant: "primary", title: "Nazaakat Collective", sub: ["22 pcs · COMPLETED"] },
      { id: "ws2", x: 744, y: 300, w: 268, h: 78, variant: "primary", title: "Amina Zardozi Atelier", sub: ["20 pcs · COMPLETED"] },
      { id: "ws3", x: 744, y: 396, w: 268, h: 78, variant: "secondary", title: "Gomti Heritage Guild", sub: ["12 pcs · QUALITY_CHECK"] },
      { id: "ws4", x: 744, y: 492, w: 268, h: 78, variant: "accent", title: "Chowk Fine Mulmul", sub: ["6 pcs · IN_PRODUCTION"] },
      { id: "exp", x: 1094, y: 316, w: 192, h: 120, variant: "secondary", title: "INV-TNA-2026-1001", sub: ["HSN 6206 30 00", "FOB New Delhi (DEL)", "60 QR Passports"] },
    ],
    edges: [
      { pts: [[318, 376], [360, 376], [360, 314], [408, 314]], tone: "primary" },
      { pts: [[658, 314], [700, 314], [700, 243], [744, 243]] },
      { pts: [[658, 314], [700, 314], [700, 339], [744, 339]] },
      { pts: [[658, 314], [700, 314], [700, 435], [744, 435]] },
      { pts: [[658, 314], [700, 314], [700, 531], [744, 531]] },
      { pts: [[1012, 243], [1052, 243], [1052, 376], [1094, 376]], tone: "primary" },
      { pts: [[1012, 339], [1052, 339], [1052, 376], [1094, 376]], tone: "primary" },
      { pts: [[1012, 435], [1052, 435], [1052, 376], [1094, 376]] },
      { pts: [[1012, 531], [1052, 531], [1052, 376], [1094, 376]], dashed: true },
    ],
    mmd: `flowchart LR
  O["Order TNA-2026-1001 (60 pcs)"] --> Tx["Cooperative Reservation Tx"]
  Tx --> W1["Nazaakat (22 · Completed)"]
  Tx --> W2["Amina (20 · Completed)"]
  Tx --> W3["Gomti (12 · QC)"]
  Tx --> W4["Chowk (6 · Active)"]
  W1 & W2 & W3 & W4 --> Exp["Consolidated Export Invoice (FOB DEL)"]`,
  },

  // 09 — Production Lifecycle
  {
    slug: "09-production-lifecycle",
    code: "DIAGRAM 09",
    title: "Craft Production Lifecycle (Chikankari)",
    subtitle: "Physical craft stages logged as append-only provenance_events from raw cotton sourcing to QR-tagged export packing.",
    w: 1360,
    h: 540,
    legend: [],
    lanes: [{ x: 48, y: 152, w: 1264, h: 330, label: "Logged Provenance Events (SHA-256 Hash Chained)" }],
    nodes: [
      { id: "p1", x: 76, y: 266, w: 176, h: 100, step: 1, title: "Fabric Sourcing", sub: ["Cotton mulmul logged", "Workshop batch ref"] },
      { id: "p2", x: 284, y: 266, w: 176, h: 100, step: 2, title: "Chhapai Printing", sub: ["Washable block motifs", "Chowk printer unit"] },
      { id: "p3", x: 492, y: 266, w: 176, h: 100, step: 3, variant: "secondary", title: "Hand Embroidery", sub: ["Bakhiya, Phanda, Jaali", "Maker attributed"] },
      { id: "p4", x: 700, y: 266, w: 176, h: 100, step: 4, title: "Wash & Finishing", sub: ["Starch, press & trim", "5-day buffer stage"] },
      { id: "p5", x: 908, y: 266, w: 176, h: 100, step: 5, variant: "secondary", title: "Quality Check", sub: ["Cooperative audit", "Reviewer sign-off"] },
      { id: "p6", x: 1116, y: 266, w: 176, h: 100, step: 6, variant: "primary", title: "QR Tag & Pack", sub: ["LKO-CHK-2026-xxxx", "Ready for dispatch"] },
    ],
    edges: [
      { pts: [[252, 316], [284, 316]], tone: "primary" },
      { pts: [[460, 316], [492, 316]], tone: "primary" },
      { pts: [[668, 316], [700, 316]], tone: "primary" },
      { pts: [[876, 316], [908, 316]], tone: "primary" },
      { pts: [[1084, 316], [1116, 316]], tone: "primary" },
    ],
    mmd: `flowchart LR
  P1["1. Fabric Sourcing"] --> P2["2. Chhapai Printing"]
  P2 --> P3["3. Hand Embroidery"]
  P3 --> P4["4. Wash & Finishing"]
  P4 --> P5["5. Quality Check"]
  P5 --> P6["6. QR Tag & Dispatch Pack"]`,
  },

  // 10 — Order State Machine
  {
    slug: "10-order-state-machine",
    code: "DIAGRAM 10",
    title: "12-Stage Role-Governed Order State Machine",
    subtitle: "Exact transitions enforced by validateOrderTransition(current, next, role) in src/lib/order-state-machine.ts.",
    w: 1440,
    h: 640,
    legend: [
      { fill: C.primary, stroke: C.primary, label: "Happy-Path Fulfilment" },
      { fill: C.accentSoft, stroke: C.accent, label: "Exception / Terminal State" },
    ],
    lanes: [{ x: 48, y: 152, w: 1344, h: 420, label: "Allowed Order Status Transitions & Guard Roles" }],
    nodes: [
      { id: "st1", x: 74, y: 212, w: 120, h: 58, title: "DRAFT", sub: ["System"] },
      { id: "st2", x: 222, y: 212, w: 128, h: 58, title: "REQUESTED", sub: ["BUYER"] },
      { id: "st3", x: 378, y: 212, w: 140, h: 58, title: "UNDER_REVIEW", sub: ["COOP"] },
      { id: "st4", x: 546, y: 212, w: 120, h: 58, title: "QUOTED", sub: ["COOP"] },
      { id: "st5", x: 694, y: 212, w: 128, h: 58, variant: "secondary", title: "ACCEPTED", sub: ["BUYER/COOP"] },
      { id: "st6", x: 850, y: 212, w: 142, h: 58, variant: "primary", title: "IN_PRODUCTION", sub: ["ARTISAN/COOP"] },
      { id: "st7", x: 1020, y: 212, w: 144, h: 58, variant: "primary", title: "QUALITY_CHECK", sub: ["COOP/REV"] },
      { id: "st8", x: 1192, y: 212, w: 174, h: 58, variant: "primary", title: "PACKED", sub: ["ARTISAN/COOP"] },

      { id: "st9", x: 1020, y: 356, w: 150, h: 62, variant: "primary", title: "DISPATCHED", sub: ["ARTISAN/COOP"] },
      { id: "st10", x: 1206, y: 356, w: 160, h: 62, variant: "secondary", title: "DELIVERED", sub: ["COOP/ADMIN"] },

      { id: "st11", x: 378, y: 458, w: 186, h: 68, variant: "accentSolid", title: "CANCELLED", sub: ["Terminal · Releases Capacity"] },
      { id: "st12", x: 716, y: 458, w: 234, h: 68, variant: "accent", title: "DISPUTED", sub: ["Resolution -> QC / Cancel / Deliver"] },
    ],
    edges: [
      { pts: [[194, 241], [222, 241]], tone: "primary" },
      { pts: [[350, 241], [378, 241]], tone: "primary" },
      { pts: [[518, 241], [546, 241]], tone: "primary" },
      { pts: [[666, 241], [694, 241]], tone: "primary" },
      { pts: [[822, 241], [850, 241]], tone: "primary" },
      { pts: [[992, 241], [1020, 241]], tone: "primary" },
      { pts: [[1164, 241], [1192, 241]], tone: "primary" },
      { pts: [[1279, 270], [1279, 314], [1095, 314], [1095, 356]], tone: "primary" },
      { pts: [[1170, 387], [1206, 387]], tone: "primary" },
      { pts: [[448, 270], [448, 458]], dashed: true, tone: "accent" },
      { pts: [[921, 270], [921, 412], [833, 412], [833, 458]], dashed: true, tone: "accent" },
      { pts: [[716, 492], [564, 492]], dashed: true, tone: "accent" },
    ],
    mmd: `stateDiagram-v2
  DRAFT --> REQUESTED
  REQUESTED --> UNDER_REVIEW
  UNDER_REVIEW --> QUOTED
  QUOTED --> ACCEPTED
  ACCEPTED --> IN_PRODUCTION
  IN_PRODUCTION --> QUALITY_CHECK
  QUALITY_CHECK --> PACKED
  PACKED --> DISPATCHED
  DISPATCHED --> DELIVERED
  IN_PRODUCTION --> DISPUTED
  QUALITY_CHECK --> DISPUTED
  REQUESTED --> CANCELLED`,
  },

  // 11 — Gemini AI Integration
  {
    slug: "11-gemini-ai-integration",
    code: "DIAGRAM 11",
    title: "Server-Side Gemini AI & Deterministic Fallback",
    subtitle: "Official @google/genai SDK isolated exclusively on the server (src/server/gemini.ts) with strict Zod output validation.",
    w: 1360,
    h: 640,
    legend: [
      { fill: C.accentSoft, stroke: C.accent, label: "AI Endpoint / External LLM" },
      { fill: C.secondary, stroke: C.primary, label: "Deterministic Validation / Fallback" },
    ],
    lanes: [
      { x: 48, y: 152, w: 300, h: 420, label: "API Route Handlers" },
      { x: 378, y: 152, w: 340, h: 420, label: "src/server/gemini.ts" },
      { x: 748, y: 152, w: 290, h: 420, label: "Inference Path" },
      { x: 1068, y: 152, w: 244, h: 420, label: "Safe Typed Output" },
    ],
    nodes: [
      { id: "g1", x: 76, y: 214, w: 244, h: 72, title: "/api/ai/listing-assist", sub: ["generateProductListingDraft"] },
      { id: "g2", x: 76, y: 318, w: 244, h: 72, title: "/api/ai/wholesale-interpret", sub: ["interpretWholesaleRequest"] },
      { id: "g3", x: 76, y: 422, w: 244, h: 72, title: "/api/ai/translate", sub: ["translateArtisanMessage (EN/HI)"] },

      { id: "gs", x: 410, y: 254, w: 276, h: 112, variant: "primary", title: "Server-Only Guard", sub: ["Reads GEMINI_API_KEY", "Reads GEMINI_MODEL", "Default: gemini-2.5-flash"] },
      { id: "gz", x: 410, y: 404, w: 276, h: 96, variant: "secondary", title: "Zod Schema Validation", sub: ["Rejects malformed JSON", "Never computes pricing/capacity"] },

      { id: "glive", x: 778, y: 224, w: 230, h: 96, variant: "accent", title: "Google Gemini API", sub: ["When GEMINI_API_KEY set", "Returns source: 'gemini'"] },
      { id: "gfb", x: 778, y: 394, w: 230, h: 96, variant: "secondary", title: "Deterministic Fallback", sub: ["Zero-credential Demo Mode", "Returns source: 'fallback'"] },

      { id: "gout", x: 1094, y: 300, w: 192, h: 120, variant: "primary", title: "Verified UI Payload", sub: ["Bilingual draft JSON", "Parsed wholesale params", "Never leaks API key"] },
    ],
    edges: [
      { pts: [[320, 250], [365, 250], [365, 310], [410, 310]] },
      { pts: [[320, 354], [410, 310]] },
      { pts: [[320, 458], [365, 458], [365, 310], [410, 310]] },
      { pts: [[686, 290], [778, 272]], tone: "accent", label: "Key Present" },
      { pts: [[686, 332], [778, 442]], tone: "primary", label: "No Key" },
      { pts: [[893, 320], [893, 352], [548, 352], [548, 404]], dashed: true },
      { pts: [[686, 452], [730, 452], [730, 360], [1094, 360]], tone: "primary" },
      { pts: [[1008, 442], [1050, 442], [1050, 360], [1094, 360]], tone: "primary" },
    ],
    mmd: `flowchart LR
  R1["/api/ai/listing-assist"] & R2["/api/ai/wholesale-interpret"] & R3["/api/ai/translate"] --> Guard["Server-Only Guard (gemini.ts)"]
  Guard -->|Key Present| Live["Google Gemini API (gemini-2.5-flash)"]
  Guard -->|No Key| FB["Deterministic Fallback"]
  Live --> Zod["Zod Schema Validation"]
  FB --> Out["Typed JSON Output"]
  Zod --> Out`,
  },

  // 12 — Deployment Architecture
  {
    slug: "12-deployment-architecture",
    code: "DIAGRAM 12",
    title: "CI/CD & Dual-Mode Deployment Architecture",
    subtitle: "Verified GitHub Actions pipeline (.github/workflows/ci.yml), Vercel region bom1 deployment, GitHub Pages static preview, and Neon/PGlite modes.",
    w: 1360,
    h: 640,
    legend: [
      { fill: C.primary, stroke: C.primary, label: "Production Target" },
      { fill: C.canvas, stroke: C.accent, dashed: true, label: "Planned / Future Infra" },
    ],
    lanes: [
      { x: 48, y: 152, w: 340, h: 420, label: "GitHub Repository & CI" },
      { x: 418, y: 152, w: 410, h: 420, label: "Active Deployment Targets" },
      { x: 858, y: 152, w: 454, h: 420, label: "Runtime Data & Future Backing Services" },
    ],
    nodes: [
      { id: "repo", x: 76, y: 214, w: 284, h: 86, title: "niishant-ai/taana-hack-up", sub: ["main (Next.js App) · gh-pages (Preview)"] },
      { id: "ci", x: 76, y: 330, w: 284, h: 170, variant: "secondary", title: "GitHub Actions CI (Node 20)", sub: ["1. npm ci", "2. npm run typecheck (0 errors)", "3. npm run lint (0 errors)", "4. npm test (20/20 Vitest)", "5. npm run build (52/52 routes)"] },

      { id: "vercel", x: 448, y: 214, w: 350, h: 134, variant: "primary", title: "Vercel (vercel.json · bom1)", sub: ["Full-Stack Next.js 14 Runtime", "Server Actions + 21 API Routes", "Mumbai Edge/Region (bom1)"] },
      { id: "ghp", x: 448, y: 388, w: 350, h: 112, variant: "secondary", title: "GitHub Pages (gh-pages branch)", sub: ["Static Interactive Showcase", "niishant-ai.github.io/taana-hack-up", "No server / no secrets required"] },

      { id: "neon", x: 888, y: 214, w: 394, h: 92, variant: "db", title: "Neon Serverless PostgreSQL", sub: ["Connected Mode via DATABASE_URL", "drizzle-orm/neon-http"] },
      { id: "pglite", x: 888, y: 326, w: 394, h: 78, title: "Local Embedded PGlite", sub: ["Zero-credential Demo Mode (.taana-demo-pg)"] },
      { id: "futInfra", x: 888, y: 428, w: 394, h: 78, variant: "future", title: "Managed CDN / R2 Storage & Observability", sub: ["Future production hardening"] },
    ],
    edges: [
      { pts: [[218, 300], [218, 330]], tone: "primary" },
      { pts: [[360, 415], [404, 415], [404, 281], [448, 281]], tone: "primary", label: "CI Pass" },
      { pts: [[360, 257], [404, 257], [404, 444], [448, 444]] },
      { pts: [[798, 260], [888, 260]], tone: "primary" },
      { pts: [[798, 300], [842, 300], [842, 365], [888, 365]], dashed: true },
      { pts: [[798, 330], [826, 330], [826, 467], [888, 467]], dashed: true, tone: "accent" },
    ],
    mmd: `flowchart LR
  Repo["GitHub Repo (main / gh-pages)"] --> CI["GitHub Actions CI (typecheck, lint, test, build)"]
  CI --> Vercel["Vercel (bom1) — Full-Stack Next.js"]
  Repo --> GHP["GitHub Pages — Static Interactive Preview"]
  Vercel --> Neon[("Neon Serverless PostgreSQL")]
  Vercel -.-> PGlite[("Local PGlite Demo Mode")]
  Vercel -.-> R2["Managed Object Storage (Future)"]`,
  },

  // 13 — Data Privacy and Access Control
  {
    slug: "13-data-privacy-and-access-control",
    code: "DIAGRAM 13",
    title: "Data Privacy, RBAC Matrix & Public PII Isolation",
    subtitle: "Enforced server-side via requireRole(), requireWorkshopAccess(), and strict public projection stripping on Craft Passport routes.",
    w: 1360,
    h: 660,
    legend: [
      { fill: C.secondary, stroke: C.primary, label: "Authorized Access" },
      { fill: C.accentSoft, stroke: C.accent, label: "Blocked / Stripped Data" },
    ],
    lanes: [
      { x: 48, y: 152, w: 300, h: 440, label: "Request & Role Verification" },
      { x: 378, y: 152, w: 470, h: 440, label: "RBAC Permission Matrix (Server-Enforced)" },
      { x: 878, y: 152, w: 434, h: 440, label: "Public QR PII Firewall" },
    ],
    nodes: [
      { id: "r1", x: 76, y: 214, w: 244, h: 90, title: "taana_session Cookie", sub: ["HttpOnly · SameSite=Lax · 7d", "HS256 JWT (jose)"] },
      { id: "r2", x: 76, y: 334, w: 244, h: 90, variant: "secondary", title: "requireRole(allowedRoles)", sub: ["401 if unauthenticated", "403 if role mismatch"] },
      { id: "r3", x: 76, y: 454, w: 244, h: 96, variant: "primary", title: "requireWorkshopAccess()", sub: ["Verifies workshop_members", "row for ARTISAN mutations"] },

      { id: "m1", x: 406, y: 204, w: 414, h: 62, title: "BUYER -> /buyer · /wholesale · /api/orders", sub: ["Own quotes, orders & simulated checkout"] },
      { id: "m2", x: 406, y: 278, w: 414, h: 62, title: "ARTISAN -> /artisan/* · /api/artisan/capacity", sub: ["Own workshop products, offers & QR tags"] },
      { id: "m3", x: 406, y: 352, w: 414, h: 62, title: "COOPERATIVE -> /cooperative/* · /api/wholesale", sub: ["Cluster allocation, order oversight & review"] },
      { id: "m4", x: 406, y: 426, w: 414, h: 62, title: "REVIEWER -> /admin/verifications · /api/verifications", sub: ["Approve, hold, or revoke Craft Passports"] },
      { id: "m5", x: 406, y: 500, w: 414, h: 62, variant: "accent", title: "ADMIN -> /admin/* (Excluded from /demo)", sub: ["Full platform governance & audit_logs"] },

      { id: "pPub", x: 908, y: 214, w: 374, h: 136, variant: "secondary", title: "Exposed on Public /passport/[id]", sub: ["Passport publicId & trust_state", "Workshop name, district & craft", "Hash-chained event stages & timestamps", "HMAC integrity check boolean"] },
      { id: "pStrip", x: 908, y: 388, w: 374, h: 162, variant: "accent", title: "Strictly Stripped (Never Public)", sub: ["Artisan phone numbers & personal emails", "Exact residential home addresses", "Password hashes & session tokens", "Internal buyer quotes & unit margins"] },
    ],
    edges: [
      { pts: [[198, 304], [198, 334]], tone: "primary" },
      { pts: [[198, 424], [198, 454]], tone: "primary" },
      { pts: [[320, 379], [406, 309]], tone: "primary" },
      { pts: [[320, 379], [406, 383]], tone: "primary" },
      { pts: [[820, 383], [862, 383], [862, 282], [908, 282]], tone: "primary" },
      { pts: [[820, 383], [862, 383], [862, 469], [908, 469]], dashed: true, tone: "accent" },
    ],
    mmd: `flowchart LR
  Cookie["taana_session (HS256 JWT)"] --> Role["requireRole() -> 401/403"]
  Role --> Ws["requireWorkshopAccess()"]
  Ws --> Matrix["5-Role Matrix (BUYER / ARTISAN / COOP / REVIEWER / ADMIN)"]
  Matrix --> Pub["Public /passport/[id]: Workshop & Chain Only"]
  Matrix -.->|Stripped| Priv["Blocked: Phone, Address, Secrets, Margins"]`,
  },
];

// ============================================================
// RENDER .mmd, .svg, .drawio, AND 3840px HIGH-RES .png
// ============================================================
const executablePath = fs.existsSync("/usr/bin/chromium")
  ? "/usr/bin/chromium"
  : "/usr/bin/google-chrome";

const browser = await chromium.launch({
  executablePath,
  args: ["--no-sandbox", "--disable-setuid-sandbox"],
});

try {
  // Load mermaid for syntax validation of every .mmd file
  const mermaidJs = fs.readFileSync(path.join(REPO, "node_modules/mermaid/dist/mermaid.min.js"), "utf-8");
  const validator = await browser.newPage();
  await validator.setContent(`<!doctype html><html><head><script>${mermaidJs}</script></head><body></body></html>`);
  await validator.evaluate(() => { mermaid.initialize({ startOnLoad: false }); });

  for (const d of DIAGRAMS) {
    // 1. Write .mmd and validate via Mermaid parser
    const mmdPath = path.join(OUT, `${d.slug}.mmd`);
    fs.writeFileSync(mmdPath, d.mmd.trim() + "\n", "utf-8");
    const valid = await validator.evaluate(async (src) => {
      try {
        await mermaid.parse(src);
        return { ok: true };
      } catch (err) {
        return { ok: false, error: String(err) };
      }
    }, d.mmd);
    if (!valid.ok) {
      throw new Error(`Mermaid validation failed for ${d.slug}: ${valid.error}`);
    }

    // 2. Write .svg
    const svg = renderSvg(d);
    fs.writeFileSync(path.join(OUT, `${d.slug}.svg`), svg, "utf-8");

    // 3. Write editable .drawio XML
    const drawio = renderDrawio({ name: d.slug, w: d.w, h: d.h, lanes: d.lanes, nodes: d.nodes, edges: d.edges });
    fs.writeFileSync(path.join(OUT, `${d.slug}.drawio`), drawio, "utf-8");

    // 4. Render exact 3840px-wide high-resolution PNG
    const scale = 3840 / d.w;
    const targetH = Math.round(d.h * scale);
    const page = await browser.newPage({
      viewport: { width: 3840, height: targetH },
      deviceScaleFactor: 1,
    });
    const html = `<!doctype html><html><head><meta charset="utf-8"><style>
      html, body { margin: 0; padding: 0; background: ${C.canvas}; width: 3840px; height: ${targetH}px; overflow: hidden; }
      svg { width: 3840px; height: ${targetH}px; display: block; }
    </style></head><body>${svg}</body></html>`;
    await page.setContent(html, { waitUntil: "domcontentloaded" });
    await page.screenshot({ path: path.join(OUT, `${d.slug}.png`), fullPage: false });
    await page.close();

    console.log(`✓ ${d.slug} (.mmd validated, .drawio, .svg, 3840x${targetH} .png)`);
  }

  await validator.close();
  console.log(`\nDone: generated all ${DIAGRAMS.length} diagrams (52 files total) in docs/diagrams/`);
} finally {
  await browser.close();
}
