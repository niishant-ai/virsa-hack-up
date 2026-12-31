# Limitations, Non-Claims & Production Roadmap

VIRSA is engineered as an honest, production-minded hackathon MVP. We explicitly document what is simulated or out of scope today:

1. **No Real Payment Processing:** Checkout is clearly labelled as a simulated demonstration workflow. No real credit card, UPI, or wire settlements are executed.
2. **Application-Level Hash Chain (Not Public Blockchain):** Craft Passport provenance uses SHA-256 hash chaining and HMAC-SHA256 signatures stored in PostgreSQL. It provides tamper-evidence within VIRSA's ledger, not decentralized consensus.
3. **No Official GI Certification or Government Endorsement:** VIRSA does not display official government logos or claim authorized Geographical Indication (GI) certification.
4. **Physical-to-Digital Binding Limit:** A printed QR tag verifies that an identifier was issued on VIRSA; preventing physical tag cloning in full production requires tamper-evident NFC/holographic seals and scan-anomaly velocity alerts.
5. **Sample Dataset & Illustrative Imagery:** Seeded workshops, artisans, and orders are clearly flagged fictional demonstration records (`isDemoRecord: true`), and craft photographs are AI-generated illustrative visuals.
6. **External Object Storage & Live Logistics:** Production deployment should connect Cloudflare R2 / S3 for uploaded workshop evidence photos and carrier tracking webhooks (India Post Export / DHL).
