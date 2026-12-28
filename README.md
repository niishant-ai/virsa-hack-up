<p align="center">
  <img src="public/brand/taana-banner.svg" alt="TAANA — Made by hand. Known by name." width="100%" />
</p>

<p align="center">
  <strong>Craft Provenance &amp; Capacity-Aware Wholesale Infrastructure for Uttar Pradesh ODOP</strong>
</p>

<p align="center">
  <a href="https://niishant-ai.github.io/taana-hack-up/"><img src="https://img.shields.io/badge/Live%20Preview-GitHub%20Pages-173F35?style=for-the-badge" alt="Live Preview" /></a>
  <a href="#verification"><img src="https://img.shields.io/badge/Tests-20%20Unit%20%7C%2015%20E2E-2E6F5E?style=for-the-badge" alt="Tests" /></a>
  <a href="#tech-stack"><img src="https://img.shields.io/badge/Next.js-14%20App%20Router-172D27?style=for-the-badge" alt="Next.js" /></a>
  <a href="#quick-start"><img src="https://img.shields.io/badge/PostgreSQL-Neon%20%2F%20PGlite-A17A48?style=for-the-badge" alt="PostgreSQL" /></a>
</p>

<p align="center">
  <strong>Hack Uttar Pradesh 2026</strong> · Problem Statement 02 — ODOP &amp; Cultural Heritage Tech · <strong>Team QUAD</strong> (CAS, AKTU Lucknow)
</p>

---

## Core Capabilities

- **Craft Passport** — Unique IDs (`LKO-CHK-2026-0042`), downloadable PNG/SVG QR codes, append-only SHA-256 hash-chained & HMAC-signed timeline, explicit trust states, revocation audit trail, and strict PII isolation.
- **Bilingual Artisan Workspace** — Mobile-first English / हिन्दी (`Noto Sans Devanagari`) workspace tailored for low digital literacy with large action cards, weekly capacity controls, and wholesale offer responses.
- **Capacity-Aware Wholesale Engine** — Deterministic TypeScript multi-workshop allocator (zero LLM arithmetic) splitting bulk orders by uncommitted weekly capacity, 5-day QC buffer, deadline, and budget cap.
- **Supply Chain & Export Intelligence** — 12-stage order lifecycle tracking distributed fulfilment (`TNA-2026-1001`: 60 kurtas across 4 Lucknow workshops) with Export Commercial Invoice preview.

---

## Mobile Screens (390px Responsive Views)

<table width="100%">
  <tr>
    <th width="33%" align="center">Storefront &amp; Craft Atlas</th>
    <th width="33%" align="center">Craft Passport Verification</th>
    <th width="33%" align="center">Artisan Workspace (हिन्दी)</th>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/07-mobile-home.png" alt="TAANA Mobile Storefront" width="100%" /></td>
    <td align="center"><img src="docs/screenshots/08-mobile-passport.png" alt="TAANA Mobile Craft Passport" width="100%" /></td>
    <td align="center"><img src="docs/screenshots/09-mobile-artisan-hi.png" alt="TAANA Mobile Artisan Hindi Workspace" width="100%" /></td>
  </tr>
</table>

---

## Desktop Screens (Full-Width, Top-Down)

### 1. Editorial Storefront & Hero (`1440px`)
![TAANA Desktop Homepage](docs/screenshots/01-homepage-desktop.png)

### 2. Curated ODOP Marketplace
![TAANA Marketplace](docs/screenshots/02-marketplace.png)

### 3. Craft Passport & Hash-Chained Provenance
![TAANA Craft Passport](docs/screenshots/03-craft-passport.png)

### 4. Capacity-Aware Wholesale Planner
![TAANA Wholesale Planner](docs/screenshots/04-wholesale-planner.png)

### 5. Distributed Order `TNA-2026-1001` & Export Invoice
![TAANA Buyer Order and Export Invoice](docs/screenshots/06-buyer-order-invoice.png)

---

## UI Wireframes

### Desktop Application Wireframe
![Desktop Application Wireframe](docs/wireframes/01-desktop-wireframe.png)

### Mobile Screens Wireframe (Storefront · Passport Verify · Hindi Artisan)
![Mobile Application Wireframes](docs/wireframes/02-mobile-wireframe.png)

---

## Architecture & System Diagrams

### 1. Deterministic Wholesale Allocation Algorithm
![Deterministic Wholesale Allocation Flow](docs/diagrams/05-wholesale-allocation-flow.png)

### 2. Full-Stack System Architecture
![System Architecture](docs/diagrams/01-system-architecture.png)

### 3. Craft Passport Provenance Pipeline
![Craft Passport Provenance](docs/diagrams/03-craft-passport-provenance.png)

### 4. 33-Table PostgreSQL ER Diagram
![Database ER Diagram](docs/diagrams/02-database-er-diagram.png)

### 5. 12-Stage Order Lifecycle State Machine
![Order Lifecycle State Machine](docs/diagrams/06-order-lifecycle-state-machine.png)

### 6. Server-Side Gemini AI & Fallback Architecture
![Gemini AI Architecture](docs/diagrams/09-gemini-ai-architecture.png)

> Additional diagrams in [`docs/diagrams/`](docs/diagrams/): [Trust State Model](docs/diagrams/04-trust-state-model.png) · [Multi-Workshop Fulfilment](docs/diagrams/07-multi-workshop-fulfilment.png) · [Artisan Low-Literacy Journey](docs/diagrams/08-artisan-low-literacy-journey.png) · [RBAC & PII Privacy](docs/diagrams/10-rbac-security-privacy.png) · [Capacity Reservation Sequence](docs/diagrams/11-capacity-reservation-sequence.png) · [CI/CD Deployment Pipeline](docs/diagrams/12-deployment-ci-pipeline.png)

---

## Verified UP ODOP Districts

| District | Craft | Role |
| :--- | :--- | :--- |
| **Lucknow** | Chikankari & Zari-Zardozi | Primary focus — 4 workshops, flagship 60-piece order `TNA-2026-1001` |
| **Varanasi** | Banarasi Silk Saree | Secondary demo district |
| **Moradabad** | Metal Craft (Brassware) | Secondary demo district |
| **Bhadohi** | Hand-Knotted Carpets | Secondary demo district |
| **Firozabad** | Glassware | Secondary demo district |
| **Kannauj** | Attar Perfume | Secondary demo district |
| **Saharanpur** | Wood Craft | Secondary demo district |
| **Gorakhpur** | Terracotta | Secondary demo district |

---

## Tech Stack

- **Frontend**: Next.js 14 App Router, TypeScript (strict), Tailwind CSS, Lucide icons, bilingual EN/हिन्दी (`Instrument Serif`, `Manrope`, `Noto Sans Devanagari`).
- **Backend & Database**: Next.js Route Handlers & Server Actions, Drizzle ORM, dual-mode PostgreSQL (**Neon Serverless** in Connected Mode / embedded **PGlite** in zero-credential Demo Mode).
- **AI**: `@google/genai` server-side only (`GEMINI_API_KEY`, `GEMINI_MODEL`, default `gemini-2.5-flash`) with strict Zod validation and deterministic offline fallbacks.
- **Security**: Server-enforced RBAC across 5 roles, SHA-256 hash chain + HMAC-SHA256 provenance signatures, public PII stripping.

---

## Quick Start

```bash
git clone https://github.com/niishant-ai/taana-hack-up.git
cd taana-hack-up
npm install
npm run db:seed
npm run dev
```

Open `http://localhost:3000` (or `/demo` for one-click role switching). All seeded demo accounts use password `TaanaDemo2026!`:

| Role | Email |
| :--- | :--- |
| Buyer | `buyer@mayfair-atelier.example` |
| Artisan | `shabana@nazaakat.example` |
| Cooperative | `rafiq@lucknow-coop.example` |
| Reviewer | `meera.verma@taana-review.example` |

**Key Passport IDs**: `LKO-CHK-2026-0042` (`INDEPENDENTLY_VERIFIED`), `LKO-CHK-2026-0099` (`REVOKED`), `LKO-CHK-2026-0050` (`UNDER_REVIEW`), `LKO-CHK-2026-0046` (`SELF_DECLARED`).

**Deploy Full-Stack**: Import `niishant-ai/taana-hack-up` into **Vercel**, attach a free **Neon** PostgreSQL database (`DATABASE_URL`), add `AUTH_SECRET` and `PROVENANCE_HMAC_SECRET`, and run `DATABASE_URL="<url>" npm run db:seed` once.

---

## Verification

- `npm run typecheck` — **0 errors**
- `npm run lint` — **0 errors**
- `npm run build` — **52/52 routes compiled**
- `npm test` (Vitest) — **20/20 passed**
- Live Production E2E (`tests/e2e/http-e2e.spec.ts`) — **15/15 passed**

---

## Team QUAD & Docs

**Centre for Advanced Studies, AKTU Lucknow** — Vikki Kharwar (Team Leader & Product) · Shivam Shukla (Backend & Architecture) · Shubh Rai (Frontend & UX) · Nishant Kumar (Quality Engineering & Deployment).

**Key Docs**: [`ARCHITECTURE.md`](docs/ARCHITECTURE.md) · [`DATABASE.md`](docs/DATABASE.md) · [`ALLOCATION_ENGINE.md`](docs/ALLOCATION_ENGINE.md) · [`PROVENANCE.md`](docs/PROVENANCE.md) · [`DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md) · [`LIMITATIONS.md`](docs/LIMITATIONS.md) · [`REFERENCES.md`](docs/REFERENCES.md)

*Note: Provenance uses a server-side SHA-256 hash chain + HMAC signatures (not a public blockchain), and checkout flows are simulated demonstrations.*
