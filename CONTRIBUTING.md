# Contributing to TAANA

Thank you for contributing to TAANA (Hack Uttar Pradesh 2026 — Team QUAD).

## Development Workflow
1. Ensure Node.js 18+ and npm 9+ are installed.
2. Run `npm install`, `npm run db:migrate`, and `npm run db:seed`.
3. Follow strict TypeScript (`npm run typecheck`) and ESLint (`npm run lint`).
4. Add or update Vitest unit tests under `tests/unit/` for any business logic changes (especially `src/lib/allocation-engine.ts`, `src/lib/provenance.ts`, and `src/lib/order-state-machine.ts`).
5. Run `npm test` and `npm run build` before opening a pull request.

## Design & Honesty Principles
- Preserve the TAANA editorial palette (`#173F35` forest green, `#F8F6EF` warm ivory, `#A44832` terracotta, `#A17A48` muted brass) and `Instrument Serif` + `Manrope` + `Noto Sans Devanagari` typography.
- Never hardcode deprecated AI models or expose `GEMINI_API_KEY` to client bundles.
- Never claim blockchain immutability or unauthorized GI certification marks.
- Never expose private artisan contact details or addresses on public QR routes.
