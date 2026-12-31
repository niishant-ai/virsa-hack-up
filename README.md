[![VIRSA • Made by hand. Known by name.](public/submission/poster.webp)](https://virsa-hack-up.vercel.app/submission/index.html)

# VIRSA · विरासत

**[Watch the 2:40 demo](https://virsa-hack-up.vercel.app/submission/index.html#demo) · [Intro · 1:50](https://virsa-hack-up.vercel.app/submission/index.html#intro) · [Pitch deck](https://virsa-hack-up.vercel.app/submission/index.html#deck) · [Proposal](https://virsa-hack-up.vercel.app/submission/index.html#proposal) · [Live marketplace](https://virsa-hack-up.vercel.app/) · [Try all four roles](https://virsa-hack-up.vercel.app/demo)**

[Hack Uttar Pradesh 2026](https://unstop.com/hackathons/hack-uttar-pradesh-2026-riwa-creatives-1817499) · Arena 02, ODOP and Cultural Heritage Tech · Team QUAD, CAS, AKTU Lucknow

A boutique wants **60 Lucknow Chikankari kurtas in 30 days**. How can the buyer check who made the sample? Can the cooperative deliver the order without overbooking its workshops?

VIRSA connects a public QR history for each piece with a wholesale planner that checks weekly workshop availability. The English and Hindi storefront showcases 24 sample products from eight Uttar Pradesh districts under One District One Product (ODOP).

## Try it in three minutes

| Step | What to try | What to look for |
| --- | --- | --- |
| 1 · Check the tag | Open [0042](https://virsa-hack-up.vercel.app/passport/LKO-CHK-2026-0042) and [revoked 0099](https://virsa-hack-up.vercel.app/passport/LKO-CHK-2026-0099) without signing in. | Inspect the maker, timeline and verification result. A failed integrity check means the history is unverified. |
| 2 · Price an order | In [Wholesale](https://virsa-hack-up.vercel.app/wholesale), select **60 / 30d** and run the capacity preview. | Check the pieces assigned to each workshop, unit price and time for quality checks. A preview leaves capacity available. |
| 3 · Stress the plan | Reload and select **120 / 14d (Shortfall)**. | See how many pieces can ship before the deadline and how many remain unassigned. |
| 4 · Switch perspectives | Open [Demo](https://virsa-hack-up.vercel.app/demo), choose Artisan and switch to हिन्दी on a phone. | Check weekly capacity, order offers and printable tags. Switch to Cooperative Manager or Verification Reviewer for oversight. |

### Follow the recorded order

The [chapter player](https://virsa-hack-up.vercel.app/submission/index.html) starts with the storefront and prices. Jump to **0:40** for QR verification, **1:07** for a bilingual Gemini brief, **1:47** for the mobile artisan workflow or **2:13** for review.

The recording uses isolated sample schedules. Four workshops take **22 + 18 + 12 + 8 = 60 pieces**, with five days reserved for finishing and quality checks. Live availability varies with dates and bookings. A local API client demonstrates packing after quality review and passport revocation. The public demo grants limited reviewer access.

[PowerPoint viewer](https://virsa-hack-up.vercel.app/submission/index.html#powerpoint) · [Download PPTX](submission/VIRSA_HackUP2026_Deck.pptx) · [Deck PDF · 13 pages](submission/VIRSA_HackUP2026_Deck.pdf) · [Original proposal · 3 pages](submission/VIRSA_HackUP2026_Proposal.pdf) · [Download MP4](https://raw.githubusercontent.com/niishant-ai/virsa-hack-up/main/submission/VIRSA-Demo.mp4) · [English captions](submission/VIRSA-Demo.srt) · [Alternate links](submission/README.md#alternate-links)

## How it works

- **Craft Passports.** A public QR code opens the maker’s consented details and event history. The server validates linked SHA-256 hashes and HMAC signatures. A copied QR label can still point to a genuine record. VIRSA does not issue government GI certificates.
- **Wholesale planning.** The [TypeScript allocator](src/lib/allocation-engine.ts) checks material, craft, quality, unit price and weekly slots. The buyer sees any shortfall before submitting a request.
- **Language support.** Gemini can parse a brief and assist with listings. Zod validates structured responses. The planner computes quantities and prices in code. The demo has a fallback when no API key is configured.

Workshops and orders are fictional demo records. Craft images are illustrative and checkout is simulated. See the [limitations](docs/LIMITATIONS.md) and [proposed Lucknow pilot](docs/PILOT_PLAN.md).

## Run locally

Use Node.js 20 or later and npm. For a separate local demo, leave database credentials unset.

```bash
git clone https://github.com/niishant-ai/virsa-hack-up.git
cd virsa-hack-up
npm ci
npm run db:migrate
npm run db:seed
npm run dev
```

Open [localhost:3000](http://localhost:3000). Local PGlite data persists in `.taana-demo-pg/`. Use the [deployment guide](docs/DEPLOYMENT.md) for Neon and Vercel. The existing `TAANA_` environment names remain compatible.

## Verification

Run `npm run typecheck`, `npm run lint`, `npm test` and `npm run build`. For browser tests, start the seeded build with `npm start`, then run `CHROMIUM_PATH=/usr/bin/chromium npm run test:e2e` in another terminal. Adjust the path for your Chromium installation. Use a disposable local database for these tests.

## Frameworks, services and attribution

[Next.js](https://nextjs.org/) and [React](https://react.dev/) serve the interface and routes. Styling and motion use [Tailwind CSS](https://tailwindcss.com/), [GSAP](https://gsap.com/), [Lenis](https://lenis.darkroom.engineering/) and [Lucide](https://lucide.dev/). Data access uses [Drizzle](https://orm.drizzle.team/) with [Neon](https://neon.com/) or [PGlite](https://pglite.dev/). The server uses the [Gemini API](https://ai.google.dev/), [Zod](https://zod.dev/) and [node-qrcode](https://github.com/soldair/node-qrcode). [Vercel](https://vercel.com/) hosts the app. See [all dependencies](package.json), [locked versions](package-lock.json), [sources](docs/REFERENCES.md) and [MIT license](LICENSE).

## Team QUAD

Vikki Kharwar led product work, Shivam Shukla built the backend, Shubh Rai designed the frontend and Nishant Kumar handled quality engineering and deployment.

[Architecture](docs/ARCHITECTURE.md) · [Database](docs/DATABASE.md) · [Allocation](docs/ALLOCATION_ENGINE.md) · [Provenance](docs/PROVENANCE.md) · [Demo script](docs/DEMO_SCRIPT.md)
