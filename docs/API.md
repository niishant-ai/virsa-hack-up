# REST API Reference

All routes are implemented as Next.js App Router Route Handlers under `src/app/api/**` with Zod input validation and server-side RBAC.

## Authentication & Locale
- `POST /api/auth/login` — Verifies bcrypt password hash and issues `HttpOnly` JWT session cookie.
- `POST /api/auth/register` — Creates a new `BUYER` or `ARTISAN` account with Zod validation.
- `POST /api/auth/logout` — Clears session cookie.
- `POST /api/auth/demo` — Switches between seeded `isDemoAccount = true` roles (`BUYER`, `ARTISAN`, `COOPERATIVE`, `REVIEWER`). Explicitly rejects `ADMIN`.
- `POST /api/locale` — Sets `taana_locale` cookie (`en` | `hi`).

## Commerce & Orders
- `GET /api/products` — Lists published products with optional district, craft, search, and wholesale filters.
- `POST /api/products` — (`ARTISAN`, `COOPERATIVE`, `ADMIN`) Creates a new workshop product.
- `PATCH /api/products/[id]` — Enforces workshop ownership before updating price/stock/details.
- `GET / POST / DELETE /api/cart` — Session-scoped shopping bag management.
- `POST /api/wishlist` — Toggles saved craft items.
- `POST /api/orders` — Places clearly labelled simulated retail order from bag items.
- `POST /api/orders/[id]/status` — Enforces 12-stage `validateOrderTransition` state machine, role checks, and workshop ownership; appends immutable `production_updates`.

## Craft Passport & Verification
- `GET /api/passports/[publicId]` — Public endpoint projecting strictly consented fields + real-time SHA-256/HMAC chain verification.
- `POST /api/passports/[publicId]` — Appends hash-chained provenance event or revokes passport (`COOPERATIVE`, `REVIEWER`, `ADMIN`).
- `GET /api/passports/[publicId]/qr?format=png|svg` — Streams crisp QR code pointing to `/passport/[publicId]`.
- `POST /api/verify/report` — Logs buyer suspicious-scan report into `qr_scan_events`.
- `POST /api/verifications` — (`COOPERATIVE`, `REVIEWER`, `ADMIN`) Approves or rejects verification queue items.

## Wholesale, Capacity & Gemini AI
- `POST /api/wholesale` — Runs deterministic `computeWholesaleAllocation` and persists wholesale request + proposed workshop allocations.
- `POST /api/allocations/[id]/respond` — (`ARTISAN`, `COOPERATIVE`) Accepts (transactionally reserving weekly capacity), counteroffers, or declines an allocation.
- `PATCH /api/artisan/capacity` — (`ARTISAN`, `COOPERATIVE`) Updates weekly `total_units` (never below `committed_units`) and `eligible_production_days`.
- `POST /api/ai/listing-assist` — Hindi-to-bilingual structured product draft (`@google/genai` + fallback).
- `POST /api/ai/wholesale-interpret` — Extracts structured wholesale constraints from natural-language buyer briefs.
- `POST /api/ai/translate` — Translates English/Hindi workshop updates.
