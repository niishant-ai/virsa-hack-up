# Database Schema & Migrations

![Database ER Diagram](diagrams/02-entity-relationship-diagram.png)

## Overview
VIRSA uses a normalized **33-table PostgreSQL schema** defined in `src/db/schema.ts` with version-controlled SQL migrations (`drizzle/0000_init_taana_schema.sql`), executed via `npm run db:migrate` and populated idempotently via `npm run db:seed`.

## Domain Table Groups
1. **Identity & Access (`5` tables):** `users`, `accounts`, `sessions`, `profiles`, `workshop_members` — separates public profile fields from strictly private columns (`private_phone`, `private_address`).
2. **ODOP Geography & Makers (`4` tables):** `districts`, `crafts`, `workshops`, `artisans` — models 8 verified UP districts, craft specialties, workshop quality tiers, finishing buffers, and explicit public-name consent (`public_consent_granted`).
3. **Catalog & Instances (`4` tables):** `products`, `product_images`, `product_variants`, `product_instances`.
4. **Craft Passport & Provenance (`5` tables):** `craft_passports`, `provenance_events` (append-only `previous_hash`, `event_hash`, `signature`, `is_correction`), `verification_requests`, `evidence_files`, `qr_scan_events`.
5. **Capacity & Wholesale (`5` tables):** `workshop_capacity`, `wholesale_requests`, `quotes`, `quote_items`, `capacity_reservations`.
6. **Orders & Fulfilment (`6` tables):** `orders`, `order_items`, `order_allocations`, `production_updates`, `payments`, `shipments`.
7. **Buyer Utility & Governance (`4` tables):** `wishlists`, `cart_items`, `notifications`, `audit_logs`.

## Monetary & Concurrency Conventions
- All currency values are stored as exact integer **paise** (`retail_price_paise`, `unit_price_paise`, `total_paise`) to eliminate floating-point drift.
- Capacity reservations execute inside database transactions verifying `committed_units + reserved_units <= total_units`.
