<p align="center">
  <img src="public/brand/virsa-banner.svg" alt="VIRSA विरासत — Made by hand. Known by name." width="100%" />
</p>

<p align="center">
  <strong>Verified Craft Provenance, Capacity-Aware Wholesale &amp; Bilingual Artisan Commerce for Uttar Pradesh ODOP</strong>
</p>

<p align="center">
  <a href="https://virsa-hack-up.vercel.app"><img src="https://img.shields.io/badge/Live%20App-Vercel%20Production-14594a?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Production App" /></a>
  <a href="https://niishant-ai.github.io/virsa-hack-up/"><img src="https://img.shields.io/badge/Showcase-GitHub%20Pages-2b251f?style=for-the-badge&logo=github&logoColor=white" alt="GitHub Pages Showcase" /></a>
  <a href="#tech-stack"><img src="https://img.shields.io/badge/Next.js%2014-App%20Router-0d3d33?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 14" /></a>
  <a href="#tech-stack"><img src="https://img.shields.io/badge/Database-Neon%20PostgreSQL-8a6532?style=for-the-badge&logo=postgresql&logoColor=white" alt="Neon PostgreSQL" /></a>
  <a href="#verification"><img src="https://img.shields.io/badge/AI-Gemini%20Powered-eaa92f?style=for-the-badge&logo=googlegemini&logoColor=2b251f" alt="Gemini Powered" /></a>
</p>

<p align="center">
  <strong>Hack Uttar Pradesh 2026</strong> · Problem Statement 02 — ODOP &amp; Cultural Heritage Tech · <strong>Team QUAD</strong> (CAS, AKTU Lucknow)
</p>

---

## Hack Uttar Pradesh 2026 — Arena 02: ODOP + Cultural Heritage

### 1. Project Intro Video

https://github.com/user-attachments/assets/3f49dcd7-fd1d-4a1c-9e56-8fc2d339f39f

### 2. Full Live Product Demo

https://github.com/user-attachments/assets/1e938d07-a485-447d-99d9-f78243fcf5ca

### Submission Documents (Interactive Viewers & Downloads)

| Deliverable | Interactive Viewer | Download |
| :--- | :--- | :--- |
| **Project Proposal** *(3 Pages · PDF)* | [GitHub PDF Viewer](submission/VIRSA_HackUP2026_Proposal.pdf) · [Google Viewer](https://docs.google.com/viewer?url=https%3A%2F%2Fraw.githubusercontent.com%2Fniishant-ai%2Fvirsa-hack-up%2Fmain%2Fsubmission%2FVIRSA_HackUP2026_Proposal.pdf) | [Download PDF](submission/VIRSA_HackUP2026_Proposal.pdf?raw=true) |
| **Pitch Deck — PDF** *(13 Slides)* | [GitHub PDF Viewer](submission/VIRSA_HackUP2026_Deck.pdf) · [Google Viewer](https://docs.google.com/viewer?url=https%3A%2F%2Fraw.githubusercontent.com%2Fniishant-ai%2Fvirsa-hack-up%2Fmain%2Fsubmission%2FVIRSA_HackUP2026_Deck.pdf) | [Download PDF](submission/VIRSA_HackUP2026_Deck.pdf?raw=true) |
| **Pitch Deck — PPTX** *(13 Slides)* | [Office Online Slide Viewer](https://view.officeapps.live.com/op/view.aspx?src=https%3A%2F%2Fraw.githubusercontent.com%2Fniishant-ai%2Fvirsa-hack-up%2Fmain%2Fsubmission%2FVIRSA_HackUP2026_Deck.pptx) | [Download PPTX](submission/VIRSA_HackUP2026_Deck.pptx?raw=true) |

### 60-Second Judge Walkthrough (Zero Login Required)

| Step | Route | What It Proves |
| :--- | :--- | :--- |
| **1. Bilingual Storefront** | [`/`](https://virsa-hack-up.vercel.app/) · [`/marketplace`](https://virsa-hack-up.vercel.app/marketplace) | Live **EN ↔ हिन्दी** toggle across 8 UP ODOP districts & 24 verified crafts |
| **2. Cryptographic Provenance** | [`/passport/LKO-CHK-2026-0042`](https://virsa-hack-up.vercel.app/passport/LKO-CHK-2026-0042) | Append-only **SHA-256 hash chain + HMAC** signature, zero login, zero artisan PII |
| **3. Counterfeit Revocation** | [`/passport/LKO-CHK-2026-0099`](https://virsa-hack-up.vercel.app/passport/LKO-CHK-2026-0099) | Instant red public revocation banner when co-op QC flags a counterfeit swap |
| **4. Gemini + TypeScript Split** | [`/wholesale`](https://virsa-hack-up.vercel.app/wholesale) | Bilingual brief parsed by **Gemini** → deterministic **4-workshop 60-piece split** (`22 + 18 + 12 + 8`) + 5-day QC buffer (zero LLM math) |
| **5. One-Click Role Switcher** | [`/demo`](https://virsa-hack-up.vercel.app/demo) | Switch live between **Buyer**, **Master Artisan (हिन्दी)**, **Cooperative Manager**, and **Verification Reviewer** |

---

## Why VIRSA (विरासत)

Uttar Pradesh's **One District One Product (ODOP)** clusters produce globally sought-after handmade crafts—yet artisans face two structural bottlenecks: **machine-made counterfeits** eroding buyer trust, and **bulk export inquiries** that exceed any single family workshop's weekly loom capacity.

**VIRSA** solves both in one unified, bilingual platform:

- **Cryptographic Craft Passport & QR Verification** — Every verified piece carries a unique Craft Passport (e.g., `LKO-CHK-2026-0042`), downloadable PNG/SVG QR tags, an append-only **SHA-256 hash-chained & HMAC-signed** provenance timeline, explicit trust states (`INDEPENDENTLY_VERIFIED`, `COOPERATIVE_REVIEWED`, `UNDER_REVIEW`, `SELF_DECLARED`, `REVOKED`), and strict public PII isolation.
- **Editorial ODOP Marketplace** — Curated 24-piece catalog across **8 Uttar Pradesh craft districts**, featuring 2-column responsive product cards, auto-sliding craft galleries, direct `+ Add` cart actions, retail + wholesale pricing, and verified workshop attribution.
- **Deterministic Capacity-Aware Wholesale Engine** — Splits large B2B/export orders across multiple verified workshops in TypeScript (**zero LLM arithmetic**) by live uncommitted weekly capacity, a 5-day QC buffer, delivery window, and unit budget ceiling.
- **Live Gemini AI Copilots** — Server-side **Gemini** integration with strict Zod schema validation, automatic failover, and deterministic fallbacks powering:
  - Natural-language **Wholesale Brief Parsing** (English & Hindi) into structured quantity, craft, deadline, and budget parameters.
  - **Artisan Listing Assistant** for generating bilingual craft titles, material notes, and care instructions.
  - **Bilingual EN / हिन्दी Translation** for workshop notes and product copy.
- **Bilingual English / हिन्दी Experience** — Instant `EN | हि` toggle in the floating pill header, Devanagari-optimized typography (`Noto Sans Devanagari`), and a mobile-first Hindi workspace designed for low-digital-literacy artisans.
- **12-Stage Role-Governed Fulfilment & Export Invoice** — Tracks distributed multi-workshop orders (`TNA-2026-1001`: 60 Lucknow Chikankari kurtas across 4 workshops) from acceptance to Export Commercial Invoice preview.

---

## Mobile Experience (`390px` Responsive Views)

<table>
  <tr>
    <td align="center" width="33.33%">
      <img src="docs/screenshots/virsa-mobile-home.png" alt="VIRSA Mobile Home" width="260" /><br />
      <sub><b>Home</b></sub>
    </td>
    <td align="center" width="33.33%">
      <img src="docs/screenshots/virsa-mobile-marketplace.png" alt="VIRSA Mobile Marketplace" width="260" /><br />
      <sub><b>Catalog</b></sub>
    </td>
    <td align="center" width="33.33%">
      <img src="docs/screenshots/virsa-mobile-product.png" alt="VIRSA Mobile Product" width="260" /><br />
      <sub><b>Product</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33.33%">
      <img src="docs/screenshots/virsa-mobile-passport.png" alt="VIRSA Mobile Passport" width="260" /><br />
      <sub><b>Passport</b></sub>
    </td>
    <td align="center" width="33.33%">
      <img src="docs/screenshots/virsa-mobile-wholesale.png" alt="VIRSA Mobile Wholesale" width="260" /><br />
      <sub><b>Wholesale AI</b></sub>
    </td>
    <td align="center" width="33.33%">
      <img src="docs/screenshots/virsa-mobile-hindi.png" alt="VIRSA Mobile Hindi" width="260" /><br />
      <sub><b>हिन्दी Mode</b></sub>
    </td>
  </tr>
</table>

---

## Desktop Experience (`1440px` Full-Width)

### 1. Editorial Storefront & GSAP Motion Hero
![VIRSA Desktop Homepage](docs/screenshots/virsa-desktop-home.png)

### 2. Curated ODOP Marketplace
![VIRSA Desktop Marketplace](docs/screenshots/virsa-desktop-marketplace.png)

### 3. Craft Passport & Hash-Chained Provenance
![VIRSA Desktop Craft Passport](docs/screenshots/virsa-desktop-passport.png)

### 4. Capacity-Aware Wholesale Planner (Gemini Assisted)
![VIRSA Desktop Wholesale Planner](docs/screenshots/virsa-desktop-wholesale.png)

---

## System Architecture & Technical Diagrams

Every diagram in [`docs/diagrams/`](docs/diagrams/) reflects the implemented codebase and is provided in four formats: **3840px PNG**, **vector SVG**, **Mermaid (`.mmd`)**, and **draw.io XML (`.drawio`)**.

### 01 — Full-Stack System Architecture
![01 System Architecture](docs/diagrams/01-system-architecture.png)
[`mmd`](docs/diagrams/01-system-architecture.mmd) · [`drawio`](docs/diagrams/01-system-architecture.drawio) · [`svg`](docs/diagrams/01-system-architecture.svg)

### 02 — Relational Database Schema (33 Tables)
![02 Entity Relationship Diagram](docs/diagrams/02-entity-relationship-diagram.png)
[`mmd`](docs/diagrams/02-entity-relationship-diagram.mmd) · [`drawio`](docs/diagrams/02-entity-relationship-diagram.drawio) · [`svg`](docs/diagrams/02-entity-relationship-diagram.svg)

### 04 — QR Provenance Verification Sequence
![04 QR Provenance Sequence](docs/diagrams/04-qr-provenance-sequence.png)
[`mmd`](docs/diagrams/04-qr-provenance-sequence.mmd) · [`drawio`](docs/diagrams/04-qr-provenance-sequence.drawio) · [`svg`](docs/diagrams/04-qr-provenance-sequence.svg)

### 07 — Deterministic Capacity Allocation Algorithm
![07 Capacity Allocation Algorithm](docs/diagrams/07-capacity-allocation-algorithm.png)
[`mmd`](docs/diagrams/07-capacity-allocation-algorithm.mmd) · [`drawio`](docs/diagrams/07-capacity-allocation-algorithm.drawio) · [`svg`](docs/diagrams/07-capacity-allocation-algorithm.svg)

### 11 — Server-Side Gemini AI & Deterministic Fallback
![11 Gemini AI Integration](docs/diagrams/11-gemini-ai-integration.png)
[`mmd`](docs/diagrams/11-gemini-ai-integration.mmd) · [`drawio`](docs/diagrams/11-gemini-ai-integration.drawio) · [`svg`](docs/diagrams/11-gemini-ai-integration.svg)

### 12 — Production Deployment Architecture (Vercel + Neon)
![12 Deployment Architecture](docs/diagrams/12-deployment-architecture.png)
[`mmd`](docs/diagrams/12-deployment-architecture.mmd) · [`drawio`](docs/diagrams/12-deployment-architecture.drawio) · [`svg`](docs/diagrams/12-deployment-architecture.svg)

<details>
<summary><strong>View All 7 Additional Architecture &amp; Process Diagrams</strong></summary>

| Diagram | Formats |
| :--- | :--- |
| **03 — Craft Passport Verification & Trust States** | [`png`](docs/diagrams/03-craft-passport-verification.png) · [`svg`](docs/diagrams/03-craft-passport-verification.svg) · [`mmd`](docs/diagrams/03-craft-passport-verification.mmd) · [`drawio`](docs/diagrams/03-craft-passport-verification.drawio) |
| **05 — Artisan Onboarding Flow** | [`png`](docs/diagrams/05-artisan-onboarding.png) · [`svg`](docs/diagrams/05-artisan-onboarding.svg) · [`mmd`](docs/diagrams/05-artisan-onboarding.mmd) · [`drawio`](docs/diagrams/05-artisan-onboarding.drawio) |
| **06 — Buyer Discovery & Checkout Journey** | [`png`](docs/diagrams/06-buyer-journey.png) · [`svg`](docs/diagrams/06-buyer-journey.svg) · [`mmd`](docs/diagrams/06-buyer-journey.mmd) · [`drawio`](docs/diagrams/06-buyer-journey.drawio) |
| **08 — Distributed Multi-Workshop Fulfilment (`TNA-2026-1001`)** | [`png`](docs/diagrams/08-distributed-order-fulfilment.png) · [`svg`](docs/diagrams/08-distributed-order-fulfilment.svg) · [`mmd`](docs/diagrams/08-distributed-order-fulfilment.mmd) · [`drawio`](docs/diagrams/08-distributed-order-fulfilment.drawio) |
| **09 — Production Lifecycle** | [`png`](docs/diagrams/09-production-lifecycle.png) · [`svg`](docs/diagrams/09-production-lifecycle.svg) · [`mmd`](docs/diagrams/09-production-lifecycle.mmd) · [`drawio`](docs/diagrams/09-production-lifecycle.drawio) |
| **10 — 12-Stage Role-Governed Order State Machine** | [`png`](docs/diagrams/10-order-state-machine.png) · [`svg`](docs/diagrams/10-order-state-machine.svg) · [`mmd`](docs/diagrams/10-order-state-machine.mmd) · [`drawio`](docs/diagrams/10-order-state-machine.drawio) |
| **13 — Data Privacy, RBAC Matrix & Public PII Isolation** | [`png`](docs/diagrams/13-data-privacy-and-access-control.png) · [`svg`](docs/diagrams/13-data-privacy-and-access-control.svg) · [`mmd`](docs/diagrams/13-data-privacy-and-access-control.mmd) · [`drawio`](docs/diagrams/13-data-privacy-and-access-control.drawio) |

</details>

---

## Covered Uttar Pradesh ODOP Districts

| District | Signature ODOP Craft | Platform Coverage |
| :--- | :--- | :--- |
| **Lucknow** | Chikankari & Zari-Zardozi | Flagship cluster — 4 verified workshops, distributed 60-piece order `TNA-2026-1001` |
| **Varanasi** | Banarasi Silk Saree | Handloom brocade catalog & workshop provenance |
| **Moradabad** | Metal Craft (Brassware) | Hand-engraved brassware & export-ready wholesale |
| **Bhadohi** | Hand-Knotted Carpets | Loom-knotted wool & silk carpets with GI reference notes |
| **Firozabad** | Glassware | Mouth-blown fluted decanters & studio glassware |
| **Kannauj** | Attar Perfume | Traditional *deg-bhapka* hydro-distilled attars |
| **Saharanpur** | Wood Craft | Hand-carved sheesham & heritage woodwork |
| **Gorakhpur** | Terracotta | Kiln-fired ritual & architectural terracotta pieces |

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend & Motion** | Next.js 14 App Router, TypeScript (strict), Tailwind CSS, GSAP + ScrollTrigger, Lenis smooth scroll, Lucide icons, `Bricolage Grotesque`, `Instrument Sans`, `Noto Sans Devanagari` |
| **Backend & Database** | Next.js Route Handlers & Server Actions, Drizzle ORM, **Neon Serverless PostgreSQL** (production) + embedded **PGlite** (zero-config local demo mode) |
| **AI Layer** | Server-side **Gemini** via `@google/genai` with Zod schema validation, automatic failover, and deterministic fallbacks |
| **Security & Provenance** | 5-role server-enforced RBAC (`BUYER`, `ARTISAN`, `COOPERATIVE`, `REVIEWER`, `ADMIN`), SHA-256 hash chains, HMAC-SHA256 provenance signatures, public PII stripping |
| **Hosting & CI** | **Vercel** (auto-deployed from `main`), **Neon** (managed PostgreSQL + serverless functions), **GitHub Pages** (static editorial showcase on `gh-pages`) |

---

## Quick Start

```bash
git clone https://github.com/niishant-ai/virsa-hack-up.git
cd virsa-hack-up
npm install
npm run db:seed
npm run dev
```

Open `http://localhost:3000` (or visit the live production deployment at **[virsa-hack-up.vercel.app](https://virsa-hack-up.vercel.app)**).

### Demo Accounts & Role Switching

Visit **`/demo`** for one-click role switching, or sign in at **`/login`** using password `TaanaDemo2026!`:

| Role | Email | Portal |
| :--- | :--- | :--- |
| **Buyer** | `buyer@mayfair-atelier.example` | `/buyer` · `/wholesale` |
| **Artisan** | `shabana@nazaakat.example` | `/artisan` |
| **Cooperative** | `rafiq@lucknow-coop.example` | `/cooperative` |
| **Reviewer** | `meera.verma@taana-review.example` | `/reviewer` |

### Sample Craft Passports to Verify (`/passport`)

| Passport ID | Status |
| :--- | :--- |
| [`LKO-CHK-2026-0042`](https://virsa-hack-up.vercel.app/passport/LKO-CHK-2026-0042) | `INDEPENDENTLY_VERIFIED` |
| [`LKO-CHK-2026-0050`](https://virsa-hack-up.vercel.app/passport/LKO-CHK-2026-0050) | `UNDER_REVIEW` |
| [`LKO-CHK-2026-0046`](https://virsa-hack-up.vercel.app/passport/LKO-CHK-2026-0046) | `SELF_DECLARED` |
| [`LKO-CHK-2026-0099`](https://virsa-hack-up.vercel.app/passport/LKO-CHK-2026-0099) | `REVOKED` (with public revocation audit trail) |

---

## Verification

All checks verified against both local builds and the live Vercel + Neon production deployment:

- **TypeScript (`npm run typecheck`)** — 0 errors
- **Production Build (`npm run build`)** — 52/52 routes compiled cleanly
- **Unit Test Suite (`npm test`, Vitest)** — 20/20 passed (allocator math, provenance hashing, RBAC, PII isolation)
- **Live Production Gemini AI Benchmarks (`https://virsa-hack-up.vercel.app`)** — 4/4 endpoints passing (`wholesale-interpret` EN/HI, `translate` EN→HI, authenticated `listing-assist`)

---

## Team QUAD & Documentation

Built by **Team QUAD** — *Centre for Advanced Studies, AKTU Lucknow*:

- **Vikki Kharwar** — Team Leader & Product
- **Shivam Shukla** — Backend & Architecture
- **Shubh Rai** — Frontend & UX
- **Nishant Kumar** — Quality Engineering & Deployment

**Technical Docs**: [`ARCHITECTURE.md`](docs/ARCHITECTURE.md) · [`DATABASE.md`](docs/DATABASE.md) · [`ALLOCATION_ENGINE.md`](docs/ALLOCATION_ENGINE.md) · [`PROVENANCE.md`](docs/PROVENANCE.md) · [`DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md) · [`LIMITATIONS.md`](docs/LIMITATIONS.md) · [`REFERENCES.md`](docs/REFERENCES.md)

*Note: Craft provenance is secured via server-side SHA-256 hash chains and HMAC-SHA256 signatures (not a public blockchain), and checkout flows are simulated demonstrations for hackathon evaluation.*
