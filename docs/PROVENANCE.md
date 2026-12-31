# Craft Passport & Cryptographic Provenance

![Craft Passport Hash Chain](diagrams/04-qr-provenance-sequence.png)

## Honest Cryptographic Design (No False Blockchain Claims)
VIRSA does **not** claim to use a public blockchain or government GI certification mark. Instead, each Craft Passport (`LKO-CHK-2026-0042`) maintains an **application-level append-only SHA-256 hash chain** in PostgreSQL, signed with server-side **HMAC-SHA256** (`src/lib/provenance.ts`).

- Every event hashes a canonical JSON payload containing `passportPublicId`, `sequenceNumber`, `stageCode`, `title`, `actorUserId`, `locationLabel`, `evidenceReference`, `occurredAtIso`, `previousHash`, `isCorrection`, and `correctionOfEventId`.
- `verifyProvenanceChain()` replays the entire event sequence from `GENESIS_HASH` (`0000...0000`) on every public lookup and verifies every HMAC signature using `crypto.timingSafeEqual`.
- Corrections are appended as new events (`isCorrection: true`, referencing `correctionOfEventId`) rather than mutating historical rows.

## Explicit Separation of Trust States
![Trust State Model](diagrams/03-craft-passport-verification.png)

| Trust State | Meaning |
| --- | --- |
| `SELF_DECLARED` | Recorded by the workshop; awaiting cooperative or field review |
| `COOPERATIVE_REVIEWED` | Inspected and co-signed by a registered cooperative coordinator |
| `INDEPENDENTLY_VERIFIED` | Audited against receipts and field evidence by an independent reviewer |
| `UNDER_REVIEW` | Temporarily flagged following a suspicious scan report or audit query |
| `REVOKED` | Permanently invalidated; public QR page displays a prominent warning |
| `UNKNOWN_IDENTIFIER` | Safe fallback when a scanned/entered ID does not exist in VIRSA |

## Privacy Isolation
Public QR scans never expose `private_phone`, `private_street_address`, or KYC identifiers. Only the maker's `consentedPublicName` (or withheld notice) and broad `locality` (e.g., `Chowk, Lucknow`) are projected.
