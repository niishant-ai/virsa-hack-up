# VIRSA — Project Proposal

**Hackathon:** Hack Uttar Pradesh 2026
**Track:** Problem Statement 02 — ODOP & Cultural Heritage Tech
**Team:** QUAD (Vikki Kharwar, Shivam Shukla, Shubh Rai, Nishant Kumar)
**Institution:** Centre for Advanced Studies, AKTU Lucknow

## Executive Summary
Uttar Pradesh's One District One Product (ODOP) initiative spans 75 districts and represents centuries of living craft heritage—from Lucknow Chikankari to Varanasi Banarasi Silk, Moradabad Brassware, Bhadohi Carpets, and Kannauj Attar. Yet small artisan workshops remain locked out of direct international commerce by five structural gaps: unverifiable provenance, invisible workshop capacity, inability to fulfil large wholesale orders alone, opaque production/dispatch tracking, and English-first software barriers.

**VIRSA** bridges these five gaps in a single connected platform:
1. **Craft Passport:** Cryptographically hash-chained, QR-verifiable provenance records with honest trust tiers and strict artisan PII isolation.
2. **Artisan Workspace:** Mobile-first Hindi/English workflow designed for low digital literacy, paired with Gemini-assisted bilingual listing and message translation.
3. **Capacity-Aware Wholesale Marketplace:** A deterministic multi-workshop allocation engine that splits bulk international orders across verified workshops according to real uncommitted weekly capacity—never LLM guesswork.
4. **Supply Chain & Order Intelligence:** Role-governed 12-stage order tracking, distributed batch progress, and export commercial invoice previews.

## Why VIRSA Wins on Real-World Viability
- Zero-credential Local Demonstration Mode runs end-to-end immediately while keeping a clean seam for Neon PostgreSQL and Google Gemini in production.
- Every number, capacity reservation, and provenance digest is backed by real PostgreSQL tables, Drizzle migrations, and unit-tested TypeScript logic.
