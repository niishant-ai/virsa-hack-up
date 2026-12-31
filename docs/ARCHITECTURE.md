# System Architecture

![System Architecture](diagrams/01-system-architecture.png)

## Architectural Layers
1. **Presentation Layer (Next.js 14 App Router + Tailwind CSS):** Server Components render initial editorial storefront and workspace views directly from PostgreSQL, minimizing client JavaScript (`87.4 kB` shared first-load JS). Client components handle interactive filters, shopping bag drawer, wholesale capacity simulation, QR camera scanning, and Recharts operational charts.
2. **Application & Domain Layer (`src/lib/*`, `src/server/*`):**
   - `src/lib/allocation-engine.ts`: Pure deterministic TypeScript algorithm for multi-workshop wholesale splitting.
   - `src/lib/provenance.ts`: Canonical SHA-256 hash chaining + HMAC-SHA256 signing and verification.
   - `src/lib/order-state-machine.ts`: 12-stage role-governed lifecycle transitions.
   - `src/server/capacity-service.ts`: Transactional capacity reservation and cancellation restoration.
   - `src/server/auth.ts`: Signed `HttpOnly` JWT sessions (`jose`) and server-enforced RBAC + workshop ownership.
   - `src/server/gemini.ts`: Server-only `@google/genai` client with strict Zod output schemas and deterministic offline fallback.
3. **Dual-Mode Persistence Layer (`src/db/index.ts`):**
   - **Connected Production Mode (`DATABASE_URL` set):** Connects to Neon serverless PostgreSQL via `@neondatabase/serverless` + Drizzle ORM.
   - **Local Demonstration Mode (default when unconfigured):** Runs embedded PostgreSQL (`@electric-sql/pglite` persisted in `.taana-demo-pg`) with identical SQL schema and migrations, wrapped in a lazy Proxy to avoid build-time lock contention.
   - **No Silent Fallback:** Setting `TAANA_RUNTIME_MODE=production` without `DATABASE_URL` throws an explicit startup error rather than silently substituting demo data.

![RBAC & Security Boundaries](diagrams/13-data-privacy-and-access-control.png)

## Enterprise Architecture Diagrams

All 13 diagrams below are generated directly from the implemented codebase (Next.js 14 App Router, 21 API routes, 33 Drizzle/PostgreSQL tables, `src/server/auth.ts`, `src/lib/provenance.ts`, `src/lib/allocation-engine.ts`, `src/lib/order-state-machine.ts`, `src/server/gemini.ts`, `vercel.json`, and `.github/workflows/ci.yml`).

- **01 — System Architecture**: [`png`](diagrams/01-system-architecture.png) · [`svg`](diagrams/01-system-architecture.svg) · [`mmd`](diagrams/01-system-architecture.mmd) · [`drawio`](diagrams/01-system-architecture.drawio)
- **02 — Entity Relationship Diagram**: [`png`](diagrams/02-entity-relationship-diagram.png) · [`svg`](diagrams/02-entity-relationship-diagram.svg) · [`mmd`](diagrams/02-entity-relationship-diagram.mmd) · [`drawio`](diagrams/02-entity-relationship-diagram.drawio)
- **03 — Craft Passport Verification**: [`png`](diagrams/03-craft-passport-verification.png) · [`svg`](diagrams/03-craft-passport-verification.svg) · [`mmd`](diagrams/03-craft-passport-verification.mmd) · [`drawio`](diagrams/03-craft-passport-verification.drawio)
- **04 — QR Provenance Sequence**: [`png`](diagrams/04-qr-provenance-sequence.png) · [`svg`](diagrams/04-qr-provenance-sequence.svg) · [`mmd`](diagrams/04-qr-provenance-sequence.mmd) · [`drawio`](diagrams/04-qr-provenance-sequence.drawio)
- **05 — Artisan Onboarding**: [`png`](diagrams/05-artisan-onboarding.png) · [`svg`](diagrams/05-artisan-onboarding.svg) · [`mmd`](diagrams/05-artisan-onboarding.mmd) · [`drawio`](diagrams/05-artisan-onboarding.drawio)
- **06 — Buyer Journey**: [`png`](diagrams/06-buyer-journey.png) · [`svg`](diagrams/06-buyer-journey.svg) · [`mmd`](diagrams/06-buyer-journey.mmd) · [`drawio`](diagrams/06-buyer-journey.drawio)
- **07 — Capacity Allocation Algorithm**: [`png`](diagrams/07-capacity-allocation-algorithm.png) · [`svg`](diagrams/07-capacity-allocation-algorithm.svg) · [`mmd`](diagrams/07-capacity-allocation-algorithm.mmd) · [`drawio`](diagrams/07-capacity-allocation-algorithm.drawio)
- **08 — Distributed Order Fulfilment**: [`png`](diagrams/08-distributed-order-fulfilment.png) · [`svg`](diagrams/08-distributed-order-fulfilment.svg) · [`mmd`](diagrams/08-distributed-order-fulfilment.mmd) · [`drawio`](diagrams/08-distributed-order-fulfilment.drawio)
- **09 — Production Lifecycle**: [`png`](diagrams/09-production-lifecycle.png) · [`svg`](diagrams/09-production-lifecycle.svg) · [`mmd`](diagrams/09-production-lifecycle.mmd) · [`drawio`](diagrams/09-production-lifecycle.drawio)
- **10 — Order State Machine**: [`png`](diagrams/10-order-state-machine.png) · [`svg`](diagrams/10-order-state-machine.svg) · [`mmd`](diagrams/10-order-state-machine.mmd) · [`drawio`](diagrams/10-order-state-machine.drawio)
- **11 — Gemini AI Integration**: [`png`](diagrams/11-gemini-ai-integration.png) · [`svg`](diagrams/11-gemini-ai-integration.svg) · [`mmd`](diagrams/11-gemini-ai-integration.mmd) · [`drawio`](diagrams/11-gemini-ai-integration.drawio)
- **12 — Deployment Architecture**: [`png`](diagrams/12-deployment-architecture.png) · [`svg`](diagrams/12-deployment-architecture.svg) · [`mmd`](diagrams/12-deployment-architecture.mmd) · [`drawio`](diagrams/12-deployment-architecture.drawio)
- **13 — Data Privacy and Access Control**: [`png`](diagrams/13-data-privacy-and-access-control.png) · [`svg`](diagrams/13-data-privacy-and-access-control.svg) · [`mmd`](diagrams/13-data-privacy-and-access-control.mmd) · [`drawio`](diagrams/13-data-privacy-and-access-control.drawio)

![01 System Architecture](diagrams/01-system-architecture.png)
![02 Entity Relationship Diagram](diagrams/02-entity-relationship-diagram.png)
![12 Deployment Architecture](diagrams/12-deployment-architecture.png)
![13 Data Privacy and Access Control](diagrams/13-data-privacy-and-access-control.png)
