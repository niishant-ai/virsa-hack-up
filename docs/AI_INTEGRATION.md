# Google Gemini AI Integration

![Gemini AI Architecture](diagrams/09-gemini-ai-architecture.png)

## Configuration & Guardrails
- **SDK:** Official `@google/genai` SDK (`src/server/gemini.ts`), executed strictly on the server.
- **Environment Variables:** `GEMINI_API_KEY` (server-only) and `GEMINI_MODEL` (defaults to `gemini-2.5-flash`; never hardcodes deprecated models).
- **Schema Validation:** Every Gemini response is parsed and validated through strict Zod schemas (`ProductListingDraftSchema`, `WholesaleInterpretationSchema`, `TranslationResultSchema`).
- **Anti-Hallucination Rule:** Gemini never computes wholesale capacity, inventory counts, delivery dates, or pricing totals. Those come exclusively from `src/lib/allocation-engine.ts` and PostgreSQL.
- **Explicit Fallback:** When `GEMINI_API_KEY` is absent in Local Demonstration Mode, TAANA returns deterministic rule-based outputs tagged with `source: "fallback"` and displays an explicit banner notice.

## Four Connected AI Capabilities
1. **Hindi-to-Bilingual Product Listing Assistant (`/api/ai/listing-assist`):** Turns a short Hindi artisan description into structured English + Hindi titles, material tags, care instructions, and editorial craft copy inside `/artisan/products/new`.
2. **Wholesale Brief Interpreter (`/api/ai/wholesale-interpret`):** Converts free-text international buyer briefs (e.g., *"Need 60 Lucknow Chikankari cotton kurtas within 30 days under ₹2,500"*) into structured filter inputs for the deterministic allocation engine.
3. **Artisan–Buyer Bilingual Translator (`/api/ai/translate`):** Translates workshop stage updates between Hindi and English inside `/artisan/orders/[id]`.
4. **Allocation Explainer (`explainAllocationPlan`):** Summarizes the deterministic multi-workshop allocation plan in clear buyer-facing prose.
