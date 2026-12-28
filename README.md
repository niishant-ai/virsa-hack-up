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

## Enterprise Architecture & System Diagrams (3840px PNG · SVG · Mermaid · draw.io)

Every diagram reflects the **actual implemented TAANA codebase** (zero invented services; dashed terracotta boundaries mark future/planned integrations). Each diagram is provided in four formats inside [`docs/diagrams/`](docs/diagrams/): **3840px PNG**, **vector SVG**, **validated Mermaid (`.mmd`)**, and **editable draw.io XML (`.drawio`)**.

### 01 — System Architecture
![01 System Architecture](docs/diagrams/01-system-architecture.png)
[`mmd`](docs/diagrams/01-system-architecture.mmd) · [`drawio`](docs/diagrams/01-system-architecture.drawio) · [`svg`](docs/diagrams/01-system-architecture.svg)

### 02 — Entity Relationship Diagram (33 Tables)
![02 Entity Relationship Diagram](docs/diagrams/02-entity-relationship-diagram.png)
[`mmd`](docs/diagrams/02-entity-relationship-diagram.mmd) · [`drawio`](docs/diagrams/02-entity-relationship-diagram.drawio) · [`svg`](docs/diagrams/02-entity-relationship-diagram.svg)

### 03 — Craft Passport Verification & Trust States
![03 Craft Passport Verification](docs/diagrams/03-craft-passport-verification.png)
[`mmd`](docs/diagrams/03-craft-passport-verification.mmd) · [`drawio`](docs/diagrams/03-craft-passport-verification.drawio) · [`svg`](docs/diagrams/03-craft-passport-verification.svg)

### 04 — QR Provenance Verification Sequence
![04 QR Provenance Sequence](docs/diagrams/04-qr-provenance-sequence.png)
[`mmd`](docs/diagrams/04-qr-provenance-sequence.mmd) · [`drawio`](docs/diagrams/04-qr-provenance-sequence.drawio) · [`svg`](docs/diagrams/04-qr-provenance-sequence.svg)

### 07 — Deterministic Capacity Allocation Algorithm
![07 Capacity Allocation Algorithm](docs/diagrams/07-capacity-allocation-algorithm.png)
[`mmd`](docs/diagrams/07-capacity-allocation-algorithm.mmd) · [`drawio`](docs/diagrams/07-capacity-allocation-algorithm.drawio) · [`svg`](docs/diagrams/07-capacity-allocation-algorithm.svg)

### 08 — Distributed Multi-Workshop Fulfilment (`TNA-2026-1001`)
![08 Distributed Order Fulfilment](docs/diagrams/08-distributed-order-fulfilment.png)
[`mmd`](docs/diagrams/08-distributed-order-fulfilment.mmd) · [`drawio`](docs/diagrams/08-distributed-order-fulfilment.drawio) · [`svg`](docs/diagrams/08-distributed-order-fulfilment.svg)

### 10 — 12-Stage Role-Governed Order State Machine
![10 Order State Machine](docs/diagrams/10-order-state-machine.png)
[`mmd`](docs/diagrams/10-order-state-machine.mmd) · [`drawio`](docs/diagrams/10-order-state-machine.drawio) · [`svg`](docs/diagrams/10-order-state-machine.svg)

### 11 — Server-Side Gemini AI & Deterministic Fallback
![11 Gemini AI Integration](docs/diagrams/11-gemini-ai-integration.png)
[`mmd`](docs/diagrams/11-gemini-ai-integration.mmd) · [`drawio`](docs/diagrams/11-gemini-ai-integration.drawio) · [`svg`](docs/diagrams/11-gemini-ai-integration.svg)

### 12 — CI/CD & Dual-Mode Deployment Architecture
![12 Deployment Architecture](docs/diagrams/12-deployment-architecture.png)
[`mmd`](docs/diagrams/12-deployment-architecture.mmd) · [`drawio`](docs/diagrams/12-deployment-architecture.drawio) · [`svg`](docs/diagrams/12-deployment-architecture.svg)

### 13 — Data Privacy, RBAC Matrix & Public PII Isolation
![13 Data Privacy and Access Control](docs/diagrams/13-data-privacy-and-access-control.png)
[`mmd`](docs/diagrams/13-data-privacy-and-access-control.mmd) · [`drawio`](docs/diagrams/13-data-privacy-and-access-control.drawio) · [`svg`](docs/diagrams/13-data-privacy-and-access-control.svg)

| Additional Process Diagrams | Formats |
| :--- | :--- |
| **05 — Artisan Onboarding** | [`png`](docs/diagrams/05-artisan-onboarding.png) · [`svg`](docs/diagrams/05-artisan-onboarding.svg) · [`mmd`](docs/diagrams/05-artisan-onboarding.mmd) · [`drawio`](docs/diagrams/05-artisan-onboarding.drawio) |
| **06 — Buyer Journey** | [`png`](docs/diagrams/06-buyer-journey.png) · [`svg`](docs/diagrams/06-buyer-journey.svg) · [`mmd`](docs/diagrams/06-buyer-journey.mmd) · [`drawio`](docs/diagrams/06-buyer-journey.drawio) |
| **09 — Production Lifecycle** | [`png`](docs/diagrams/09-production-lifecycle.png) · [`svg`](docs/diagrams/09-production-lifecycle.svg) · [`mmd`](docs/diagrams/09-production-lifecycle.mmd) · [`drawio`](docs/diagrams/09-production-lifecycle.drawio) |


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

**Deploy Full-Stack**: Import `niishant-ai/taana-hack-up` into **Vercel**, attach a free **Neon** PostgreSQL database (`DATABASE_URL`), add `AUTH_SECRET` and `PROVENANCE_SIGNING_SECRET`, and run `DATABASE_URL="<url>" npm run db:seed` once.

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
