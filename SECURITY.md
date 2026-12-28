# Security & Privacy Policy — TAANA

## Core Security Controls
1. **Server-Side RBAC & Ownership:** Every mutating API route validates the signed `HttpOnly` JWT session cookie (`jose`) and enforces both role permissions (`BUYER`, `ARTISAN`, `COOPERATIVE`, `REVIEWER`, `ADMIN`) and workshop ownership (`requireWorkshopAccess`).
2. **Craft Passport PII Isolation:** Public routes (`/passport/[publicId]` and `/api/passports/[publicId]`) explicitly project only consented public fields (`consentedPublicName`, `locality`, craft metadata, hash-chained events). `privatePhone`, `privateStreetAddress`, and KYC fields are never returned.
3. **Demo Isolation:** The `/demo` switcher strictly limits one-click access to seeded accounts with `isDemoAccount = true` (`BUYER`, `ARTISAN`, `COOPERATIVE`, `REVIEWER`). Real `ADMIN` accounts are never exposed on `/demo`.
4. **Server-Only Secrets:** `GEMINI_API_KEY`, `DATABASE_URL`, `AUTH_SECRET`, and `PROVENANCE_SIGNING_SECRET` are accessed exclusively in server runtime code.
5. **Cryptographic Provenance Integrity:** Craft Passport events form an append-only SHA-256 hash chain signed with HMAC-SHA256 (`timingSafeEqual` verification).

## Reporting a Vulnerability
For security issues discovered during evaluation or pilot testing, contact Team QUAD via the repository issue tracker without posting live credentials or private data.
