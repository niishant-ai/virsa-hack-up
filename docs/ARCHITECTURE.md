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

![RBAC & Security Boundaries](diagrams/10-rbac-security-privacy.png)
