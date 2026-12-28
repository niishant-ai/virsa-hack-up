<p align="center">
  <img src="public/brand/taana-banner.svg" alt="TAANA — Made by hand. Known by name." width="100%" />
</p>

<p align="center">
  <strong>Craft Provenance &amp; Capacity-Aware Wholesale Infrastructure for Uttar Pradesh ODOP</strong>
</p>

<p align="center">
  <a href="https://niishant-ai.github.io/taana-hack-up/"><img src="https://img.shields.io/badge/Live%20Preview-GitHub%20Pages-173F35?style=for-the-badge" alt="Live Preview on GitHub Pages" /></a>
  <a href="#-verification--test-results"><img src="https://img.shields.io/badge/Tests-20%20Unit%20%7C%2015%20E2E%20Passed-2E6F5E?style=for-the-badge" alt="Tests Passed" /></a>
  <a href="#-technology-stack"><img src="https://img.shields.io/badge/Next.js-14%20App%20Router-172D27?style=for-the-badge" alt="Next.js 14" /></a>
  <a href="#-dual-mode-architecture"><img src="https://img.shields.io/badge/PostgreSQL-Neon%20%2F%20PGlite-A17A48?style=for-the-badge" alt="PostgreSQL" /></a>
  <a href="#-ai-integration"><img src="https://img.shields.io/badge/AI-Google%20Gemini%20API-A44832?style=for-the-badge" alt="Google Gemini API" /></a>
</p>

<p align="center">
  <strong>Hack Uttar Pradesh 2026</strong> · Problem Statement 02 — ODOP &amp; Cultural Heritage Tech<br/>
  <strong>Team QUAD</strong> · Centre for Advanced Studies, AKTU Lucknow
</p>

---

## Live Links & Demo

| Resource | Link | What You Can Explore |
| :--- | :--- | :--- |
| **Interactive Preview (GitHub Pages)** | [niishant-ai.github.io/taana-hack-up](https://niishant-ai.github.io/taana-hack-up/) | Responsive editorial UI, 8-district Craft Atlas, live Craft Passport verifier, deterministic Wholesale Planner, bilingual EN/हिन्दी Artisan Workspace, Order `TNA-2026-1001` |
| **Full-Stack Repository (`main`)** | [github.com/niishant-ai/taana-hack-up](https://github.com/niishant-ai/taana-hack-up) | 52 Next.js routes, 33-table PostgreSQL schema, RBAC auth, SHA-256 provenance ledger, server-side Gemini AI, Vitest + Playwright tests |
| **150-Second Pitch Script** | [`docs/DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md) | Step-by-step live hackathon demo choreography |

---

## Why TAANA?

Traditional artisans in Uttar Pradesh face five structural barriers when participating in domestic and international wholesale trade:

1. **Untraceable Authorship** — Buyers cannot reliably verify whether a piece was handcrafted by a real workshop or substituted with machine-made stock.
2. **Invisible Capacity** — Wholesale buyers lack visibility into uncommitted weekly production capacity before committing deadlines.
3. **Unfulfilled Bulk Orders** — Single small workshops cannot safely accept 60–200 piece export orders alone without collaborative allocation.
4. **Opaque Supply Chains** — Status updates across cutting, embroidery, washing, finishing, QC, and dispatch are scattered across phone calls.
5. **Language & Digital Literacy Barriers** — Complex English-only dashboards exclude rural master artisans working primarily on budget Android phones.

### Four Integrated Product Capabilities

| Capability | Key Routes | What It Delivers |
| :--- | :--- | :--- |
| **A. Craft Passport** | `/passport/[publicId]`, `/verify`, `/api/passports/[publicId]/qr` | Unique IDs (`LKO-CHK-2026-0042`), downloadable PNG/SVG QR labels, append-only SHA-256 hash-chained & HMAC-SHA256-signed timeline, explicit trust states, revocation workflow, strict PII isolation. |
| **B. Artisan Workspace** | `/artisan/*` | Mobile-first bilingual workspace (English / हिन्दी with `Noto Sans Devanagari`) with large action cards, weekly capacity editor, wholesale offer accept/counteroffer, stage updates, and QR label downloads. |
| **C. Capacity-Aware Wholesale** | `/wholesale`, `/cooperative/allocation`, `/buyer/quotes/*` | Deterministic, unit-tested multi-workshop allocation engine (never LLM arithmetic) matching craft, material, finishing buffer, deadline, and budget with transactional double-booking prevention. |
| **D. Supply Chain Intelligence** | `/buyer/orders/[id]`, `/cooperative/*`, `/admin/*` | 12-stage role-governed order lifecycle, distributed multi-workshop tracking (`TNA-2026-1001`: 60 pieces across 4 Lucknow workshops), simulated checkout, and Export Commercial Invoice preview. |

---

## Application Screenshots (Live Rendered Views)

| Editorial Storefront (Desktop 1440px) | Curated ODOP Marketplace |
| :---: | :---: |
| ![TAANA Homepage](docs/screenshots/01-homepage-desktop.png) | ![TAANA Marketplace](docs/screenshots/02-marketplace.png) |

| Craft Passport & Hash-Chained Provenance | Capacity-Aware Wholesale Planner |
| :---: | :---: |
| ![Craft Passport](docs/screenshots/03-craft-passport.png) | ![Wholesale Planner](docs/screenshots/04-wholesale-planner.png) |

| Distributed Order & Export Invoice | Mobile-First Hindi Artisan Workspace (390px) |
| :---: | :---: |
| ![Buyer Order & Export Invoice](docs/screenshots/06-buyer-order-invoice.png) | ![Artisan Mobile Hindi](docs/screenshots/05-artisan-mobile-hi.png) |

---

## Architecture, Wireframes & System Diagrams

All 12 diagrams below were authored in Mermaid (`.mmd`), styled to the TAANA palette (`#173F35` forest green, `#F8F6EF` warm ivory, `#A44832` terracotta, `#A17A48` brass), and rendered to both vector (`.svg`) and high-DPI PNG (`.png`) inside [`docs/diagrams/`](docs/diagrams/).

### 1. System Architecture & Data Model

| Full-Stack System Architecture | 33-Table PostgreSQL ER Diagram |
| :---: | :---: |
| ![System Architecture](docs/diagrams/01-system-architecture.png) | ![Database ER Diagram](docs/diagrams/02-database-er-diagram.png) |
| [`source (.mmd)`](docs/diagrams/01-system-architecture.mmd) · [`vector (.svg)`](docs/diagrams/01-system-architecture.svg) | [`source (.mmd)`](docs/diagrams/02-database-er-diagram.mmd) · [`vector (.svg)`](docs/diagrams/02-database-er-diagram.svg) |

### 2. Craft Passport Provenance & Trust Model

| Hash-Chained Provenance Pipeline | Verification Trust State Machine |
| :---: | :---: |
| ![Craft Passport Provenance](docs/diagrams/03-craft-passport-provenance.png) | ![Trust State Model](docs/diagrams/04-trust-state-model.png) |
| [`source (.mmd)`](docs/diagrams/03-craft-passport-provenance.mmd) · [`vector (.svg)`](docs/diagrams/03-craft-passport-provenance.svg) | [`source (.mmd)`](docs/diagrams/04-trust-state-model.mmd) · [`vector (.svg)`](docs/diagrams/04-trust-state-model.svg) |

### 3. Wholesale Allocation Engine & Concurrency Control

| Multi-Workshop Allocation Flow | Transactional Capacity Reservation Sequence |
| :---: | :---: |
| ![Wholesale Allocation Flow](docs/diagrams/05-wholesale-allocation-flow.png) | ![Capacity Reservation Sequence](docs/diagrams/11-capacity-reservation-sequence.png) |
| [`source (.mmd)`](docs/diagrams/05-wholesale-allocation-flow.mmd) · [`vector (.svg)`](docs/diagrams/05-wholesale-allocation-flow.svg) | [`source (.mmd)`](docs/diagrams/11-capacity-reservation-sequence.mmd) · [`vector (.svg)`](docs/diagrams/11-capacity-reservation-sequence.svg) |

### 4. Order Lifecycle & Distributed Fulfilment

| 12-Stage Order Lifecycle State Machine | Multi-Workshop Fulfilment (60-Piece Order) |
| :---: | :---: |
| ![Order Lifecycle State Machine](docs/diagrams/06-order-lifecycle-state-machine.png) | ![Multi-Workshop Fulfilment](docs/diagrams/07-multi-workshop-fulfilment.png) |
| [`source (.mmd)`](docs/diagrams/06-order-lifecycle-state-machine.mmd) · [`vector (.svg)`](docs/diagrams/06-order-lifecycle-state-machine.svg) | [`source (.mmd)`](docs/diagrams/07-multi-workshop-fulfilment.mmd) · [`vector (.svg)`](docs/diagrams/07-multi-workshop-fulfilment.svg) |

### 5. UX Journey Wireframe & Server-Side AI Architecture

| Low-Literacy Bilingual Artisan Journey | Gemini AI + Deterministic Fallback Architecture |
| :---: | :---: |
| ![Artisan Low-Literacy Journey](docs/diagrams/08-artisan-low-literacy-journey.png) | ![Gemini AI Architecture](docs/diagrams/09-gemini-ai-architecture.png) |
| [`source (.mmd)`](docs/diagrams/08-artisan-low-literacy-journey.mmd) · [`vector (.svg)`](docs/diagrams/08-artisan-low-literacy-journey.svg) | [`source (.mmd)`](docs/diagrams/09-gemini-ai-architecture.mmd) · [`vector (.svg)`](docs/diagrams/09-gemini-ai-architecture.svg) |

### 6. Security, RBAC & CI/CD Deployment Pipeline

| RBAC Security & Public PII Isolation | Vercel + Neon + GitHub Actions CI Pipeline |
| :---: | :---: |
| ![RBAC Security and Privacy](docs/diagrams/10-rbac-security-privacy.png) | ![Deployment CI Pipeline](docs/diagrams/12-deployment-ci-pipeline.png) |
| [`source (.mmd)`](docs/diagrams/10-rbac-security-privacy.mmd) · [`vector (.svg)`](docs/diagrams/10-rbac-security-privacy.svg) | [`source (.mmd)`](docs/diagrams/12-deployment-ci-pipeline.mmd) · [`vector (.svg)`](docs/diagrams/12-deployment-ci-pipeline.svg) |

---

## Verified Uttar Pradesh ODOP Craft Districts

All 8 district–product associations were cross-checked against official UP ODOP documentation (see [`docs/REFERENCES.md`](docs/REFERENCES.md)).

| District | Verified ODOP Craft | Demonstration Role | Preview |
| :--- | :--- | :--- | :---: |
| **Lucknow** | Chikankari & Zari-Zardozi | Primary focus — 4 workshops, flagship 60-piece order `TNA-2026-1001` | <img src="public/images/lucknow-chikankari-kurta.webp" width="90" alt="Lucknow Chikankari" /> |
| **Varanasi** | Banarasi Silk Saree | Secondary district — handloom Katan silk & zari | <img src="public/images/varanasi-banarasi-silk.webp" width="90" alt="Varanasi Banarasi Silk" /> |
| **Moradabad** | Metal Craft (Brassware) | Secondary district — sand-cast & hand-chased brass | <img src="public/images/moradabad-metal-craft.webp" width="90" alt="Moradabad Brassware" /> |
| **Bhadohi** | Carpets (Kaleen / Dari) | Secondary district — hand-knotted wool & silk carpets | <img src="public/images/bhadohi-carpet.webp" width="90" alt="Bhadohi Carpet" /> |
| **Firozabad** | Glassware | Secondary district — mouth-blown lamps & craft glass | <img src="public/images/firozabad-glassware.webp" width="90" alt="Firozabad Glassware" /> |
| **Kannauj** | Perfume (Attar) | Secondary district — copper deg-bhapka hydro-distillation | <img src="public/images/kannauj-perfume.webp" width="90" alt="Kannauj Attar" /> |
| **Saharanpur** | Wood Craft | Secondary district — carved sheesham & jaali panels | <img src="public/images/saharanpur-gorakhpur-craft.webp" width="90" alt="Saharanpur Wood Craft" /> |
| **Gorakhpur** | Terracotta | Secondary district — kiln-fired clay sculpture | <img src="public/images/saharanpur-gorakhpur-craft.webp" width="90" alt="Gorakhpur Terracotta" /> |

---

## Technology Stack

- **Frontend**: Next.js 14 (App Router), TypeScript (strict mode), React, Tailwind CSS, customized UI primitives, Lucide icons, `next-intl`-compatible EN/हिन्दी i18n (`Instrument Serif`, `Manrope`, `Noto Sans Devanagari`).
- **Backend & Database**: Next.js Route Handlers & Server Actions, Drizzle ORM, version-controlled SQL migrations (`drizzle/0000_init_taana_schema.sql`), **dual-mode PostgreSQL** (Neon Serverless PostgreSQL in Connected Mode; embedded PGlite PostgreSQL in zero-credential Local Demo Mode).
- **Security & Provenance**: Server-enforced RBAC across 5 roles, SHA-256 hash-chained append-only provenance ledger, HMAC-SHA256 signatures, public PII stripping on QR verification routes.
- **AI Integration**: Official `@google/genai` SDK strictly server-side (`GEMINI_API_KEY`, `GEMINI_MODEL`, default `gemini-2.5-flash`), Zod schema validation, and deterministic offline fallback when no API key is configured.
- **Quality & Ops**: Vitest unit tests, Playwright E2E suites, GitHub Actions CI (`.github/workflows/ci.yml`), Vercel configuration (`vercel.json`).

---

## Dual-Mode Architecture

TAANA explicitly distinguishes **Local Demonstration Mode** and **Connected Production Mode** (never silently faking data when a configured production service fails):

| Mode | Trigger | Database | AI Layer |
| :--- | :--- | :--- | :--- |
| **Local Demo Mode** | No `DATABASE_URL` set | Embedded PGlite (`.taana-demo-pg/`) | Deterministic structured fallbacks |
| **Connected Mode** | `DATABASE_URL` (+ optional `GEMINI_API_KEY`) set | Neon Serverless PostgreSQL | Live Google Gemini API (`@google/genai`) |

---

## Quickstart (Run Full-Stack Locally)

```bash
git clone https://github.com/niishant-ai/taana-hack-up.git
cd taana-hack-up
npm install
npm run db:seed
npm run dev
```

Open `http://localhost:3000` (or `http://localhost:3000/demo` for one-click role switching).

### Deploying to Vercel + Neon

1. Import `niishant-ai/taana-hack-up` (`main` branch) into **Vercel**.
2. Create a free **Neon** PostgreSQL database and copy its `DATABASE_URL`.
3. Add environment variables in Vercel (see [`.env.example`](.env.example)): `DATABASE_URL`, `AUTH_SECRET`, `PROVENANCE_HMAC_SECRET`, and optionally `GEMINI_API_KEY` + `GEMINI_MODEL=gemini-2.5-flash`.
4. Seed your Neon database once:
   ```bash
   DATABASE_URL="your-neon-connection-string" npm run db:seed
   ```

---

## Seeded Demo Accounts & Flagship IDs

Password for all seeded accounts: `TaanaDemo2026!`

| Role | Email | Key Workflow |
| :--- | :--- | :--- |
| **Buyer** | `buyer@mayfair-atelier.example` | Wholesale planner, distributed order `TNA-2026-1001`, Export Invoice |
| **Artisan** | `shabana@nazaakat.example` | Mobile Hindi workspace, capacity editor, offer response, QR labels |
| **Cooperative** | `rafiq@lucknow-coop.example` | Multi-workshop allocation & verification queue |
| **Reviewer** | `meera.verma@taana-review.example` | Independent Craft Passport verification & revocation |
| **Admin** | `admin@taana.example` | Platform oversight (intentionally excluded from `/demo` quick-switch) |

**Craft Passport Verification IDs**: `LKO-CHK-2026-0042` (`INDEPENDENTLY_VERIFIED`), `LKO-CHK-2026-0099` (`REVOKED`), `LKO-CHK-2026-0050` (`UNDER_REVIEW`), `LKO-CHK-2026-0046` (`SELF_DECLARED`).

---

## Verification & Test Results

All checks run on the committed `main` branch:

- **`npm run typecheck`** (`tsc --noEmit`): **0 errors**
- **`npm run lint`** (`next lint`): **0 errors**
- **`npm run build`**: **Exit 0 — 52/52 routes compiled** (`87.4 kB` shared first-load JS)
- **`npm test`** (Vitest): **20/20 passed** across 4 suites (`allocation-engine`, `provenance`, `order-state-machine`, `gemini-fallback`)
- **Live Production E2E** (`tests/e2e/http-e2e.spec.ts`): **15/15 scenarios passed** against live `next start`

---

## Documentation Index

| Document | Topic |
| :--- | :--- |
| [`docs/PROJECT_PROPOSAL.md`](docs/PROJECT_PROPOSAL.md) | Executive pitch, scope, and hackathon alignment |
| [`docs/PROBLEM_RESEARCH.md`](docs/PROBLEM_RESEARCH.md) | Field challenges & ODOP supply-chain findings |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Full-stack architecture, dual-mode design, and security model |
| [`docs/DATABASE.md`](docs/DATABASE.md) | 33-table PostgreSQL schema & migration strategy |
| [`docs/API.md`](docs/API.md) | Complete REST/Route Handler contract |
| [`docs/ALLOCATION_ENGINE.md`](docs/ALLOCATION_ENGINE.md) | Deterministic multi-workshop math & concurrency guarantees |
| [`docs/PROVENANCE.md`](docs/PROVENANCE.md) | SHA-256 hash chain, HMAC signatures, and PII isolation |
| [`docs/AI_INTEGRATION.md`](docs/AI_INTEGRATION.md) | Server-only Gemini API, Zod validation, and fallback policy |
| [`docs/TESTING.md`](docs/TESTING.md) | Unit & E2E verification strategy |
| [`docs/DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md) | 150-second live hackathon pitch script |
| [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) | Vercel + Neon deployment guide |
| [`docs/PILOT_PLAN.md`](docs/PILOT_PLAN.md) | Lucknow Chikankari cooperative pilot rollout |
| [`docs/LIMITATIONS.md`](docs/LIMITATIONS.md) | Honest scope boundaries & simulated components |
| [`docs/REFERENCES.md`](docs/REFERENCES.md) | Verified UP ODOP portal & research citations |

---

## Transparency & Non-Claims

- **Not a public blockchain**: Provenance uses a server-side append-only SHA-256 hash chain and HMAC-SHA256 signatures for tamper-evidence without gas fees or wallet friction.
- **Simulated payments**: Retail and wholesale checkout flows are clearly labelled demonstrations; no real funds are processed.
- **No unauthorized government affiliation**: TAANA references publicly documented UP ODOP district–product mappings for demonstration without claiming official government endorsement or GI certification authority.
- **Illustrative imagery**: Craft photographs in `public/images/` are curated/generated illustrative editorial visuals representing Uttar Pradesh crafts.

---

## Team QUAD

**Institution**: Centre for Advanced Studies, Dr. A.P.J. Abdul Kalam Technical University (AKTU), Lucknow

| Member | Role |
| :--- | :--- |
| **Vikki Kharwar** | Team Leader & Product |
| **Shivam Shukla** | Backend & Architecture |
| **Shubh Rai** | Frontend & User Experience |
| **Nishant Kumar** | Quality Engineering & Deployment |

Licensed under MIT. See [`CONTRIBUTING.md`](CONTRIBUTING.md), [`SECURITY.md`](SECURITY.md), and [`CHANGELOG.md`](CHANGELOG.md) for details.
