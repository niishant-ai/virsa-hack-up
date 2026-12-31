# Testing VIRSA

GitHub Actions runs type checking, linting, unit tests and the production build on pushes and pull requests to main. Run [the browser suite](../README.md#verification) separately against a production build with a disposable seeded database.

| Suite | Coverage |
| --- | --- |
| [Unit tests](../tests/unit) | Allocation constraints, order transitions, Gemini fallback, signed histories and public passport status |
| [HTTP tests](../tests/e2e/http-e2e.spec.ts) | Public pages, QR responses, sample records, role restrictions and the fallback for AI requests |
| [Browser tests](../tests/e2e/taana.spec.ts) | Marketplace, passport checks, wholesale previews, role switching and mobile layouts |
| [Submission tests](../tests/e2e/submission.spec.ts) | Playback, chapter seeking, duration, both PDF responses, and direct mobile links |

## Check a deployment without changing orders

1. Open the [viewer](https://virsa-hack-up.vercel.app/submission/index.html) in a signed-out window. Jump to 1:07 and confirm the planner plays. Select each document and check that playback pauses.
2. Compare the live passport for 0042 with revoked 0099. Treat an integrity warning as a failed check. See the [deployment guide](DEPLOYMENT.md#passport-verification-after-deployment) before investigating.
3. Run both example wholesale previews. Check the sum of assigned quantities against the requested amount and any shortfall. The recording uses its own workshop schedules.

Local fixtures cannot establish that a deployed database uses the right signing key or has the same capacity.
