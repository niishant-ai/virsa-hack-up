# TAANA Implementation Progress Tracker

Honest phase-by-phase build tracker for **TAANA** (Hack Uttar Pradesh 2026 — Problem Statement 02: ODOP & Cultural Heritage Tech, Team QUAD).

## Phase 1: Repository Setup, Visual Identity, Design System & Database Schema
- [x] Verify UP ODOP district-product associations against official sources
- [/] Initialize repository, `package.json`, TypeScript strict config, Tailwind design tokens
- [ ] Generate art-directed editorial craft imagery & original TAANA warp-weft brand assets
- [ ] Design normalized Drizzle PostgreSQL schema (30+ tables, constraints, indexes)
- [ ] Generate initial SQL migrations

## Phase 2: Authentication, Migrations, Seed Data & Role Management
- [ ] Dual-mode PostgreSQL adapter (Neon Serverless + PGlite local demonstration mode)
- [ ] Role-based authentication & server-side authorization guards (`BUYER`, `ARTISAN`, `COOPERATIVE`, `REVIEWER`, `ADMIN`)
- [ ] Isolated `/demo` role switcher restricted to demonstration dataset
- [ ] Repeatable seed script (8 districts, 8 crafts, 12 artisans, 4 Lucknow workshops, 24 products, 20 passports, 8 wholesale requests, 12 orders)

## Phase 3: Homepage, Marketplace, Product Details & District Discovery
- [ ] Editorial homepage ("Made by hand. Known by name.")
- [ ] Marketplace with search, multi-facet URL-persisted filters, sorting, bag, wishlist
- [ ] Product detail page with gallery, workshop profile, price breakdown, provenance, wholesale CTA
- [ ] Districts directory, District detail pages, Artisan profile pages, About page

## Phase 4: Craft Passport, QR Generation & Verification
- [ ] Cryptographic provenance event hash-chain & HMAC verification (`node:crypto`)
- [ ] Public `/passport/[publicId]` with accessible vertical timeline, trust states, evidence references
- [ ] Downloadable QR code PNG/SVG generation (`/api/passports/[publicId]/qr`)
- [ ] `/verify` page with camera QR scanner + manual ID entry + unknown/revoked/suspicious reporting

## Phase 5: Capacity-Aware Wholesale Engine & Cooperative Allocation
- [ ] Deterministic capacity calculation & multi-workshop allocation algorithm
- [ ] Wholesale request submission (`/wholesale`) & shortfall/earliest-date/partial-fulfilment analysis
- [ ] Cooperative workspace (`/cooperative`, `/cooperative/allocation`, `/cooperative/orders`, `/cooperative/artisans`, `/cooperative/verification`)
- [ ] Transactional capacity reservation, double-booking prevention, and cancellation restoration

## Phase 6: Artisan Workspace, Hindi Support & Order Tracking
- [ ] Bilingual English / हिन्दी (`Noto Sans Devanagari`) i18n across app & Artisan Workspace
- [ ] Mobile-first Artisan Workspace (`/artisan/*`) with large controls, product creation, capacity editing, wholesale acceptance/counteroffer, order updates, QR labels, earnings
- [ ] Buyer Workspace (`/buyer/*`) with order timeline, quotes, saved items, international export invoice preview
- [ ] Admin / Reviewer Workspace (`/admin/*`)

## Phase 7: Gemini AI Integration
- [ ] Official `@google/genai` server-only service with `GEMINI_MODEL` & `GEMINI_API_KEY`
- [ ] Feature A: Hindi-to-bilingual Product Listing Assistant (Zod validated, anti-hallucination guardrails)
- [ ] Feature B: Natural-language Wholesale Request Interpreter
- [ ] Feature C: Buyer-Artisan English/Hindi Translator
- [ ] Feature D: Deterministic Allocation Natural-Language Explainer
- [ ] Graceful manual fallback when API key is unavailable

## Phase 8: Testing, Security Review, Accessibility & Performance
- [ ] Unit tests (Vitest): allocation engine (10+ scenarios), provenance integrity, order state machine, RBAC, AI schema validation
- [ ] End-to-end tests (Playwright): all 15 required scenarios against live running app
- [ ] Typecheck, lint, security audit, and mobile/desktop viewport verification

## Phase 9: Documentation, Rendered Diagrams, Screenshots & Demo Script
- [ ] Root docs (`README.md`, `CONTRIBUTING.md`, `SECURITY.md`, `CHANGELOG.md`)
- [ ] 14 technical docs under `docs/` including 150-second `DEMO_SCRIPT.md`
- [ ] 12 Mermaid diagrams rendered to `.mmd`, `.svg`, and high-resolution `.png`
- [ ] Real application screenshots captured via Playwright

## Phase 10: Final Production Build & Deployment Readiness
- [ ] GitHub Actions CI workflow (`.github/workflows/ci.yml`)
- [ ] Vercel deployment config (`vercel.json`)
- [ ] Verified production build (`npm run build`) and clean Git history
