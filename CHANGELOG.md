# Changelog

## [1.0.0] — 2026-12-28 (Hack Uttar Pradesh 2026 MVP)
### Added
- Complete Next.js 14 App Router full-stack MVP with 52 server/API routes across Public, Buyer, Artisan (bilingual EN/हिन्दी), Cooperative, and Admin workspaces.
- 33-table normalized PostgreSQL schema with Drizzle ORM, SQL migrations, and idempotent ODOP seed dataset covering 8 verified Uttar Pradesh districts.
- Craft Passport provenance engine with append-only SHA-256 hash chaining, HMAC-SHA256 signatures, PNG/SVG QR generation, `/verify` camera/manual scanner, revocation workflow, and strict PII isolation.
- Deterministic multi-workshop wholesale allocation engine with transactional capacity reservation and cancellation capacity restoration.
- Server-only Google Gemini AI integration (`@google/genai`, `GEMINI_MODEL`) with strict Zod schemas and deterministic offline fallbacks.
- Vitest unit test suite (20 tests), Playwright E2E verification suite (15 scenarios), 12 rendered Mermaid architecture diagrams, and complete project documentation.
