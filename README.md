<p align="center">
  <img src="public/brand/virsa-hero.svg" alt="VIRSA विरासत — Made by hand. Known by name." width="100%" />
</p>

<p align="center">
  <strong>Verified Craft Provenance, Capacity-Aware Wholesale &amp; Bilingual Artisan Commerce for Uttar Pradesh ODOP</strong>
</p>

<p align="center">
  <a href="https://virsa-hack-up.vercel.app"><strong>Live App</strong></a> &nbsp;·&nbsp;
  <a href="https://drive.google.com/file/d/1p8LyOXf-ZCLK0VZIK09if826JHyFy0x_/view?usp=drivesdk"><strong>Demo Video</strong></a> &nbsp;·&nbsp;
  <a href="submission/VIRSA_HackUP2026_Proposal.pdf"><strong>Proposal PDF</strong></a> &nbsp;·&nbsp;
  <a href="submission/VIRSA_HackUP2026_Deck.pdf"><strong>Pitch Deck</strong></a>
</p>

<p align="center">
  <sub><strong>Hack Uttar Pradesh 2026</strong> · Arena 02: ODOP &amp; Cultural Heritage · <strong>Team QUAD</strong> (CAS, AKTU Lucknow)</sub><br />
  <sub>8 UP ODOP Districts · 24 Verified Crafts · SHA-256 + HMAC Provenance · 60-pc → 4-Workshop Split · 33 Neon PG Tables · 20/20 Tests</sub>
</p>

---

## Submission Documents

- **Project Proposal** *(3 Pages · PDF)* — [GitHub Viewer](submission/VIRSA_HackUP2026_Proposal.pdf) · [Google Viewer](https://docs.google.com/viewer?url=https%3A%2F%2Fraw.githubusercontent.com%2Fniishant-ai%2Fvirsa-hack-up%2Fmain%2Fsubmission%2FVIRSA_HackUP2026_Proposal.pdf) · [Download](submission/VIRSA_HackUP2026_Proposal.pdf?raw=true)
- **Pitch Deck — PDF** *(13 Slides)* — [GitHub Viewer](submission/VIRSA_HackUP2026_Deck.pdf) · [Google Viewer](https://docs.google.com/viewer?url=https%3A%2F%2Fraw.githubusercontent.com%2Fniishant-ai%2Fvirsa-hack-up%2Fmain%2Fsubmission%2FVIRSA_HackUP2026_Deck.pdf) · [Download](submission/VIRSA_HackUP2026_Deck.pdf?raw=true)
- **Pitch Deck — PPTX** *(13 Slides)* — [Office Online Viewer](https://view.officeapps.live.com/op/view.aspx?src=https%3A%2F%2Fraw.githubusercontent.com%2Fniishant-ai%2Fvirsa-hack-up%2Fmain%2Fsubmission%2FVIRSA_HackUP2026_Deck.pptx) · [Download](submission/VIRSA_HackUP2026_Deck.pptx?raw=true)

---

## Demo Videos

### 1. Main Demo Video (Full HD)

<p align="center">
  <a href="https://drive.google.com/file/d/1p8LyOXf-ZCLK0VZIK09if826JHyFy0x_/view?usp=drivesdk">
    <img src="docs/screenshots/virsa-desktop-home.png" alt="Watch VIRSA Main Demo Video" width="100%" />
  </a>
</p>

<p align="center">
  <a href="https://drive.google.com/file/d/1p8LyOXf-ZCLK0VZIK09if826JHyFy0x_/view?usp=drivesdk"><strong>▶ Watch Main Demo Video (Full HD on Google Drive)</strong></a>
</p>

### 2. Project Intro Video (1:50)

https://github.com/user-attachments/assets/3f49dcd7-fd1d-4a1c-9e56-8fc2d339f39f

<details>
<summary><strong>Extended Walkthrough Video (2:40 Live Feature Recording)</strong></summary>

https://github.com/user-attachments/assets/1e938d07-a485-447d-99d9-f78243fcf5ca

</details>

---

## 60-Second Judge Walkthrough (Zero Login Required)

1. **[Bilingual Storefront (`/`)](https://virsa-hack-up.vercel.app/) & [ODOP Catalog (`/marketplace`)](https://virsa-hack-up.vercel.app/marketplace)** — Instant **EN ↔ हिन्दी** toggle across 8 UP districts and 24 verified crafts.
2. **[Cryptographic Passport (`/passport/LKO-CHK-2026-0042`)](https://virsa-hack-up.vercel.app/passport/LKO-CHK-2026-0042)** — Append-only **SHA-256 hash chain + HMAC** signature, zero login, zero artisan PII.
3. **[Counterfeit Revocation (`/passport/LKO-CHK-2026-0099`)](https://virsa-hack-up.vercel.app/passport/LKO-CHK-2026-0099)** — Instant public red revocation banner when co-op QC flags a swap.
4. **[Gemini + TypeScript Wholesale (`/wholesale`)](https://virsa-hack-up.vercel.app/wholesale)** — Bilingual brief parsed by **Gemini** → deterministic 4-workshop 60-piece split (`22 + 18 + 12 + 8`) + 5-day QC buffer.
5. **[One-Click Role Switcher (`/demo`)](https://virsa-hack-up.vercel.app/demo)** — Switch live between Buyer, Master Artisan (हिन्दी), Cooperative Manager, and Verification Reviewer.

---

## Why VIRSA (विरासत)

Uttar Pradesh's **One District One Product (ODOP)** clusters produce globally sought-after handmade crafts—yet artisans face two structural bottlenecks: **machine-made counterfeits** eroding buyer trust, and **bulk export inquiries** that exceed any single family workshop's weekly loom capacity.

**VIRSA** solves both in one unified, bilingual platform:

- **Cryptographic Craft Passport & QR Verification** — Unique Craft Passports (`LKO-CHK-2026-0042`), downloadable PNG/SVG QR tags, append-only **SHA-256 hash chains + HMAC-SHA256** signatures, explicit trust states (`INDEPENDENTLY_VERIFIED`, `COOPERATIVE_REVIEWED`, `UNDER_REVIEW`, `SELF_DECLARED`, `REVOKED`), and strict public PII isolation.
- **Deterministic Capacity-Aware Wholesale Engine** — Splits large B2B/export orders across multiple verified workshops in TypeScript (**zero LLM arithmetic**) by live uncommitted weekly capacity, a 5-day QC buffer, delivery window, and unit budget ceiling.
- **Live Gemini AI Copilots** — Server-side **Gemini** integration with strict Zod schema validation, automatic failover, and deterministic fallbacks powering bilingual **Wholesale Brief Parsing**, **Artisan Listing Assistance**, and **EN / हिन्दी Translation**.
- **Bilingual English / हिन्दी Experience** — Instant `EN | हि` toggle, Devanagari-optimized typography (`Noto Sans Devanagari`), and a mobile-first Hindi workspace built for artisans.
- **12-Stage Role-Governed Fulfilment & Export Invoice** — Tracks distributed multi-workshop orders (`TNA-2026-1001`: 60 Lucknow Chikankari kurtas across 4 workshops) from acceptance to Export Commercial Invoice preview.

---

## Product Screenshots

### Mobile Experience (6 Views)

<table>
  <tr>
    <td align="center" width="33.33%">
      <img src="docs/screenshots/virsa-mobile-home.png" alt="VIRSA Mobile Home" width="240" /><br />
      <sub><b>Storefront</b></sub>
    </td>
    <td align="center" width="33.33%">
      <img src="docs/screenshots/virsa-mobile-marketplace.png" alt="VIRSA Mobile Catalog" width="240" /><br />
      <sub><b>ODOP Catalog</b></sub>
    </td>
    <td align="center" width="33.33%">
      <img src="docs/screenshots/virsa-mobile-product.png" alt="VIRSA Mobile Product" width="240" /><br />
      <sub><b>Product Detail</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33.33%">
      <img src="docs/screenshots/virsa-mobile-passport.png" alt="VIRSA Craft Passport" width="240" /><br />
      <sub><b>Craft Passport QR</b></sub>
    </td>
    <td align="center" width="33.33%">
      <img src="docs/screenshots/virsa-mobile-wholesale.png" alt="VIRSA Wholesale AI" width="240" /><br />
      <sub><b>Wholesale AI</b></sub>
    </td>
    <td align="center" width="33.33%">
      <img src="docs/screenshots/virsa-mobile-hindi.png" alt="VIRSA Hindi Mode" width="240" /><br />
      <sub><b>हिन्दी Mode</b></sub>
    </td>
  </tr>
</table>

### Desktop Experience (4 Core Pages)

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/virsa-desktop-home.png" alt="VIRSA Desktop Storefront" width="100%" /><br />
      <sub><b>Editorial Storefront &amp; Motion Hero</b></sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/virsa-desktop-marketplace.png" alt="VIRSA Desktop Marketplace" width="100%" /><br />
      <sub><b>Curated ODOP Marketplace</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/virsa-desktop-passport.png" alt="VIRSA Desktop Craft Passport" width="100%" /><br />
      <sub><b>Craft Passport &amp; SHA-256 Provenance</b></sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/virsa-desktop-wholesale.png" alt="VIRSA Desktop Wholesale Planner" width="100%" /><br />
      <sub><b>Capacity-Aware Wholesale Planner</b></sub>
    </td>
  </tr>
</table>

---

## System Architecture & Engineering Diagrams

### 1. Full-Stack System Architecture
![01 System Architecture](docs/diagrams/01-system-architecture.png)

### 2. Relational Database Schema (33 Tables)
![02 Entity Relationship Diagram](docs/diagrams/02-entity-relationship-diagram.png)

### 3. Deterministic Capacity Allocation Algorithm
![07 Capacity Allocation Algorithm](docs/diagrams/07-capacity-allocation-algorithm.png)

<details>
<summary><strong>More Architecture, Provenance &amp; Workflow Diagrams (10 Additional Charts)</strong></summary>

#### QR Provenance Verification Sequence
![04 QR Provenance Sequence](docs/diagrams/04-qr-provenance-sequence.png)

#### Server-Side Gemini AI & Deterministic Fallback
![11 Gemini AI Integration](docs/diagrams/11-gemini-ai-integration.png)

#### Production Deployment Architecture (Vercel + Neon)
![12 Deployment Architecture](docs/diagrams/12-deployment-architecture.png)

| Diagram | Formats |
| :--- | :--- |
| **01 — Full-Stack System Architecture** | [`png`](docs/diagrams/01-system-architecture.png) · [`svg`](docs/diagrams/01-system-architecture.svg) · [`mmd`](docs/diagrams/01-system-architecture.mmd) · [`drawio`](docs/diagrams/01-system-architecture.drawio) |
| **02 — Relational Database Schema (33 Tables)** | [`png`](docs/diagrams/02-entity-relationship-diagram.png) · [`svg`](docs/diagrams/02-entity-relationship-diagram.svg) · [`mmd`](docs/diagrams/02-entity-relationship-diagram.mmd) · [`drawio`](docs/diagrams/02-entity-relationship-diagram.drawio) |
| **03 — Craft Passport Verification & Trust States** | [`png`](docs/diagrams/03-craft-passport-verification.png) · [`svg`](docs/diagrams/03-craft-passport-verification.svg) · [`mmd`](docs/diagrams/03-craft-passport-verification.mmd) · [`drawio`](docs/diagrams/03-craft-passport-verification.drawio) |
| **04 — QR Provenance Verification Sequence** | [`png`](docs/diagrams/04-qr-provenance-sequence.png) · [`svg`](docs/diagrams/04-qr-provenance-sequence.svg) · [`mmd`](docs/diagrams/04-qr-provenance-sequence.mmd) · [`drawio`](docs/diagrams/04-qr-provenance-sequence.drawio) |
| **05 — Artisan Onboarding Flow** | [`png`](docs/diagrams/05-artisan-onboarding.png) · [`svg`](docs/diagrams/05-artisan-onboarding.svg) · [`mmd`](docs/diagrams/05-artisan-onboarding.mmd) · [`drawio`](docs/diagrams/05-artisan-onboarding.drawio) |
| **06 — Buyer Discovery & Checkout Journey** | [`png`](docs/diagrams/06-buyer-journey.png) · [`svg`](docs/diagrams/06-buyer-journey.svg) · [`mmd`](docs/diagrams/06-buyer-journey.mmd) · [`drawio`](docs/diagrams/06-buyer-journey.drawio) |
| **07 — Deterministic Capacity Allocation Algorithm** | [`png`](docs/diagrams/07-capacity-allocation-algorithm.png) · [`svg`](docs/diagrams/07-capacity-allocation-algorithm.svg) · [`mmd`](docs/diagrams/07-capacity-allocation-algorithm.mmd) · [`drawio`](docs/diagrams/07-capacity-allocation-algorithm.drawio) |
| **08 — Distributed Multi-Workshop Fulfilment (`TNA-2026-1001`)** | [`png`](docs/diagrams/08-distributed-order-fulfilment.png) · [`svg`](docs/diagrams/08-distributed-order-fulfilment.svg) · [`mmd`](docs/diagrams/08-distributed-order-fulfilment.mmd) · [`drawio`](docs/diagrams/08-distributed-order-fulfilment.drawio) |
| **09 — Production Lifecycle** | [`png`](docs/diagrams/09-production-lifecycle.png) · [`svg`](docs/diagrams/09-production-lifecycle.svg) · [`mmd`](docs/diagrams/09-production-lifecycle.mmd) · [`drawio`](docs/diagrams/09-production-lifecycle.drawio) |
| **10 — 12-Stage Role-Governed Order State Machine** | [`png`](docs/diagrams/10-order-state-machine.png) · [`svg`](docs/diagrams/10-order-state-machine.svg) · [`mmd`](docs/diagrams/10-order-state-machine.mmd) · [`drawio`](docs/diagrams/10-order-state-machine.drawio) |
| **11 — Server-Side Gemini AI & Deterministic Fallback** | [`png`](docs/diagrams/11-gemini-ai-integration.png) · [`svg`](docs/diagrams/11-gemini-ai-integration.svg) · [`mmd`](docs/diagrams/11-gemini-ai-integration.mmd) · [`drawio`](docs/diagrams/11-gemini-ai-integration.drawio) |
| **12 — Production Deployment Architecture (Vercel + Neon)** | [`png`](docs/diagrams/12-deployment-architecture.png) · [`svg`](docs/diagrams/12-deployment-architecture.svg) · [`mmd`](docs/diagrams/12-deployment-architecture.mmd) · [`drawio`](docs/diagrams/12-deployment-architecture.drawio) |
| **13 — Data Privacy, RBAC Matrix & Public PII Isolation** | [`png`](docs/diagrams/13-data-privacy-and-access-control.png) · [`svg`](docs/diagrams/13-data-privacy-and-access-control.svg) · [`mmd`](docs/diagrams/13-data-privacy-and-access-control.mmd) · [`drawio`](docs/diagrams/13-data-privacy-and-access-control.drawio) |

</details>

---

## Covered Uttar Pradesh ODOP Districts

| District | Signature ODOP Craft |
| :--- | :--- |
| **Lucknow** | Chikankari & Zari-Zardozi *(Flagship 4-workshop cluster)* |
| **Varanasi** | Banarasi Silk Saree |
| **Moradabad** | Metal Craft (Brassware) |
| **Bhadohi** | Hand-Knotted Carpets |
| **Firozabad** | Glassware |
| **Kannauj** | Attar Perfume (*deg-bhapka* hydro-distillation) |
| **Saharanpur** | Wood Craft |
| **Gorakhpur** | Terracotta |

---

## Tech Stack

- **Frontend & Motion:** Next.js 14 App Router, TypeScript (strict), Tailwind CSS, GSAP + ScrollTrigger, Lenis, Lucide icons, `Bricolage Grotesque`, `Instrument Sans`, `Noto Sans Devanagari`
- **Backend & Database:** Next.js Route Handlers & Server Actions, Drizzle ORM, **Neon Serverless PostgreSQL** (production) + embedded **PGlite** (local zero-config demo)
- **AI Layer:** Server-side **Gemini** via `@google/genai` with Zod schema validation, automatic failover, and deterministic fallbacks
- **Security & Provenance:** 5-role RBAC (`BUYER`, `ARTISAN`, `COOPERATIVE`, `REVIEWER`, `ADMIN`), SHA-256 hash chains, HMAC-SHA256 signatures, public PII stripping
- **Hosting:** **Vercel** (auto-deployed from `main`) and **Neon** (managed PostgreSQL)

---

## Quick Start & Demo Credentials

```bash
git clone https://github.com/niishant-ai/virsa-hack-up.git
cd virsa-hack-up
npm install
npm run db:seed
npm run dev
```

Visit **[`/demo`](https://virsa-hack-up.vercel.app/demo)** for one-click role switching, or sign in at `/login` using password `TaanaDemo2026!`:

- **Buyer:** `buyer@mayfair-atelier.example` (`/buyer` · `/wholesale`)
- **Artisan:** `shabana@nazaakat.example` (`/artisan`)
- **Cooperative:** `rafiq@lucknow-coop.example` (`/cooperative`)
- **Reviewer:** `meera.verma@taana-review.example` (`/reviewer`)

**Sample Craft Passports:** [`LKO-CHK-2026-0042`](https://virsa-hack-up.vercel.app/passport/LKO-CHK-2026-0042) (`INDEPENDENTLY_VERIFIED`) · [`LKO-CHK-2026-0050`](https://virsa-hack-up.vercel.app/passport/LKO-CHK-2026-0050) (`UNDER_REVIEW`) · [`LKO-CHK-2026-0046`](https://virsa-hack-up.vercel.app/passport/LKO-CHK-2026-0046) (`SELF_DECLARED`) · [`LKO-CHK-2026-0099`](https://virsa-hack-up.vercel.app/passport/LKO-CHK-2026-0099) (`REVOKED`)

---

## Verification

- **TypeScript (`npm run typecheck`)** — 0 errors
- **Production Build (`npm run build`)** — 52/52 routes compiled cleanly
- **Unit Tests (`npm test`, Vitest)** — 20/20 passed (allocator math, provenance hashing, RBAC, PII isolation)
- **Live Production Gemini AI (`https://virsa-hack-up.vercel.app`)** — 4/4 endpoints passing (`wholesale-interpret` EN/HI, `translate` EN→HI, authenticated `listing-assist`)

---

## Team QUAD & Documentation

Built by **Team QUAD** — *Centre for Advanced Studies, AKTU Lucknow*:

- **Vikki Kharwar** — Team Leader & Product
- **Shivam Shukla** — Backend & Architecture
- **Shubh Rai** — Frontend & UX
- **Nishant Kumar** — Quality Engineering & Deployment

**Technical Docs:** [`ARCHITECTURE.md`](docs/ARCHITECTURE.md) · [`DATABASE.md`](docs/DATABASE.md) · [`ALLOCATION_ENGINE.md`](docs/ALLOCATION_ENGINE.md) · [`PROVENANCE.md`](docs/PROVENANCE.md) · [`DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md) · [`LIMITATIONS.md`](docs/LIMITATIONS.md) · [`REFERENCES.md`](docs/REFERENCES.md)

*Note: Craft provenance is secured via server-side SHA-256 hash chains and HMAC-SHA256 signatures (not a public blockchain), and checkout flows are simulated demonstrations for hackathon evaluation.*
