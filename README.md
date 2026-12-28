<p align="center">
  <img src="public/brand/taana-banner.svg" alt="TAANA — Made by hand. Known by name." width="100%" />
</p>

# TAANA — Craft Provenance & Capacity-Aware Wholesale Infrastructure for Uttar Pradesh ODOP

> **Hack Uttar Pradesh 2026 · Problem Statement 02 — ODOP & Cultural Heritage Tech**
> **Team QUAD** · Centre for Advanced Studies, AKTU Lucknow

TAANA connects traditional Uttar Pradesh artisans, artisan cooperatives, domestic buyers, and international wholesale buyers through four integrated, database-backed capabilities:

1. **Craft Passport** — Unique public identifiers (e.g., `LKO-CHK-2026-0042`), downloadable PNG/SVG QR labels, an append-only SHA-256 hash-chained & HMAC-signed provenance timeline, explicit verification trust states, privacy isolation, and `/verify` camera/manual verification.
2. **Artisan Workspace** — Mobile-first, low-digital-literacy bilingual workspace (English / हिन्दी with `Noto Sans Devanagari`) for managing products, weekly capacity, wholesale offers, production stage updates, QR tags, and earnings.
3. **Capacity-Aware Wholesale Marketplace** — Deterministic, unit-tested multi-workshop allocation engine (never LLM arithmetic) matching buyer craft, material, quality tier, deadline, and budget against real uncommitted workshop capacity with transactional double-booking prevention.
4. **Supply Chain & Order Intelligence** — 12-stage role-governed order lifecycle, distributed multi-workshop fulfilment tracking (e.g., 60 pieces across 4 Lucknow workshops), clearly labelled simulated checkout, and international Export Commercial Invoice preview.

---

## Visual Preview (Real Application Screenshots)

| Editorial Storefront (Desktop 1440px) | Craft Passport & Provenance Timeline |
| --- | --- |
| ![Homepage](docs/screenshots/01-homepage-desktop.png) | ![Craft Passport](docs/screenshots/03-craft-passport.png) |

| Capacity-Aware Wholesale Planner | Mobile-First Hindi Artisan Workspace (390px) |
| --- | --- |
| ![Wholesale Planner](docs/screenshots/04-wholesale-planner.png) | ![Artisan Mobile Hindi](docs/screenshots/05-artisan-mobile-hi.png) |

---

## Primary & Secondary ODOP Demonstration Districts

All 8 Uttar Pradesh district–product associations were verified against official UP ODOP documentation (`odopup.in` / Invest India UP ODOP compendium — see [`docs/REFERENCES.md`](docs/REFERENCES.md)):

| District | Verified ODOP Craft / Product | Role in TAANA |
| --- | --- | --- |
| **Lucknow** | Chikankari & Zari-Zardozi | Primary focus (4 workshops, flagship 60-piece London wholesale demo) |
| **Varanasi** | Banarasi Silk Saree | Secondary demonstration district |
| **Moradabad** | Metal Craft (Brassware) | Secondary demonstration district |
| **Bhadohi** | Carpets (Kaleen / Dari) | Secondary demonstration district |
| **Firozabad** | Glassware | Secondary demonstration district |
| **Kannauj** | Perfume (Attar) | Secondary demonstration district |
| **Saharanpur** | Wood Craft | Secondary demonstration district |
| **Gorakhpur** | Terracotta | Secondary demonstration district |

---

## Quick Start (Zero-Credential Local Demonstration Mode)

TAANA runs out of the box with zero external API keys using embedded PostgreSQL (`@electric-sql/pglite` persisted in `.taana-demo-pg`) and deterministic AI fallbacks, clearly badged in the top banner.

```bash
# 1. Install dependencies
npm install

# 2. Apply version-controlled Drizzle SQL migrations & seed realistic ODOP dataset
npm run db:migrate
npm run db:seed

# 3. Start development server
npm run dev
```

Open `http://localhost:3000`. Visit `/demo` to switch seamlessly between **Buyer**, **Artisan (Shabana Begum)**, **Cooperative Coordinator (Rafiq Ahmad)**, and **Verification Reviewer (Meera Verma)**.

> **Demo Mode Transparency:** All demo workshop/artisan records are fictional sample data clearly marked in the UI and database (`isDemoRecord: true`). Craft photography is AI-generated illustrative imagery. No real payment charges occur during simulated checkout.

### Connected Production Mode (Neon PostgreSQL + Google Gemini)

Copy `.env.example` to `.env.local` and configure:
- `DATABASE_URL` — Neon serverless PostgreSQL connection string
- `GEMINI_API_KEY` — Google Gemini API key (server-only, never exposed to client)
- `GEMINI_MODEL` — Defaults to `gemini-2.5-flash` (never hardcodes deprecated models)
- `AUTH_SECRET` — Strong 32+ byte secret for JWT sessions
- `PROVENANCE_SIGNING_SECRET` — HMAC-SHA256 signing key for Craft Passport event digests

---

## Architecture & Diagrams

![System Architecture](docs/diagrams/01-system-architecture.png)

All 12 architecture, database, provenance, allocation, state-machine, and security diagrams are available in `.mmd`, `.svg`, and high-resolution `.png` formats under [`docs/diagrams/`](docs/diagrams/).

---

## Technology Stack

- **Frontend:** Next.js 14 (App Router), TypeScript (strict), React 18, Tailwind CSS, Lucide Icons, Recharts, Framer Motion, Zod
- **Backend & Database:** Next.js Route Handlers, Drizzle ORM, 33-table normalized PostgreSQL schema, Neon Serverless PostgreSQL (production) / PGlite (local demo), JWT session cookies (`jose`) + `bcryptjs`, server-enforced RBAC & workshop ownership
- **AI:** Official `@google/genai` SDK (server-only) with strict Zod output validation and deterministic fallback
- **Provenance & QR:** Node `crypto` SHA-256 hash chaining + HMAC-SHA256 signatures, `qrcode` PNG/SVG generation, camera QR scanning (`BarcodeDetector`) + manual lookup fallback
- **Testing & CI:** Vitest (20 unit tests), Playwright (15 E2E scenarios), GitHub Actions CI, Vercel deployment config

---

## Verification & Quality Checks

```bash
npm run typecheck   # Strict TypeScript (tsc --noEmit) — 0 errors
npm run lint        # Next.js ESLint — 0 errors
npm test            # Vitest (20 unit tests across allocation, provenance, state machine, AI fallback)
npm run build       # Next.js production build (52 routes)
npx playwright test tests/e2e/http-e2e.spec.ts  # 15 live production E2E scenarios
```

---

## Documentation Index

| Document | Contents |
| --- | --- |
| [`docs/PROJECT_PROPOSAL.md`](docs/PROJECT_PROPOSAL.md) | Executive pitch, problem-solution fit, and hackathon alignment |
| [`docs/PROBLEM_RESEARCH.md`](docs/PROBLEM_RESEARCH.md) | Grounded ODOP district research and artisan pain points |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Full-stack architecture, dual-mode DB, and trust boundaries |
| [`docs/DATABASE.md`](docs/DATABASE.md) | 33-table relational schema, migrations, and indexing strategy |
| [`docs/API.md`](docs/API.md) | Complete REST route handler contracts and RBAC rules |
| [`docs/ALLOCATION_ENGINE.md`](docs/ALLOCATION_ENGINE.md) | Deterministic multi-workshop allocation algorithm & math |
| [`docs/PROVENANCE.md`](docs/PROVENANCE.md) | Craft Passport hash-chain, HMAC, trust states, and PII isolation |
| [`docs/AI_INTEGRATION.md`](docs/AI_INTEGRATION.md) | Server-only Gemini features, Zod schemas, and fallback rules |
| [`docs/TESTING.md`](docs/TESTING.md) | Unit test matrix, E2E suite, and verification results |
| [`docs/DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md) | Precise 150-second live hackathon judge walkthrough |
| [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) | Vercel + Neon deployment and environment setup |
| [`docs/PILOT_PLAN.md`](docs/PILOT_PLAN.md) | 90-day Lucknow Chikankari cooperative pilot roadmap |
| [`docs/LIMITATIONS.md`](docs/LIMITATIONS.md) | Honest boundaries, non-claims, and future roadmap |
| [`docs/REFERENCES.md`](docs/REFERENCES.md) | Verified UP ODOP sources and attribution |

---

## Team QUAD · CAS, AKTU Lucknow

- **Vikki Kharwar** — Team Leader & Product
- **Shivam Shukla** — Backend & Architecture
- **Shubh Rai** — Frontend & User Experience
- **Nishant Kumar** — Quality Engineering & Deployment
