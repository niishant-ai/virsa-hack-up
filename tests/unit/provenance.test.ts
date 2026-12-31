import { describe, it, expect } from "vitest";
import {
  GENESIS_HASH,
  publicPassportStatus,
  computeProvenanceEventHash,
  signProvenanceHash,
  verifyProvenanceChain,
  type VerifiableEventRecord,
} from "@/lib/provenance";

const PUBLIC_ID = "LKO-CHK-2026-0042";

function buildChain(): VerifiableEventRecord[] {
  const e1Input = {
    passportPublicId: PUBLIC_ID,
    sequenceNumber: 1,
    stageCode: "CRAFTING_INITIATED",
    title: "Bakhiya embroidery initiated on mulmul cotton",
    actorUserId: "usr_artisan_shabana",
    locationLabel: "Chowk, Lucknow",
    evidenceReference: "ev_photo_01",
    occurredAtIso: "2026-03-01T10:00:00.000Z",
    previousHash: GENESIS_HASH,
    isCorrection: false,
    correctionOfEventId: null,
  };
  const h1 = computeProvenanceEventHash(e1Input);
  const s1 = signProvenanceHash(h1);

  const e2Input = {
    passportPublicId: PUBLIC_ID,
    sequenceNumber: 2,
    stageCode: "COOPERATIVE_INSPECTION",
    title: "Stitch density & wash inspection passed",
    actorUserId: "usr_coop_rafiq",
    locationLabel: "Lucknow Cooperative Hub",
    evidenceReference: "ev_qc_02",
    occurredAtIso: "2026-03-05T14:30:00.000Z",
    previousHash: h1,
    isCorrection: false,
    correctionOfEventId: null,
  };
  const h2 = computeProvenanceEventHash(e2Input);
  const s2 = signProvenanceHash(h2);

  return [
    {
      sequenceNumber: e1Input.sequenceNumber,
      stageCode: e1Input.stageCode,
      title: e1Input.title,
      actorUserId: e1Input.actorUserId,
      locationLabel: e1Input.locationLabel,
      evidenceReference: e1Input.evidenceReference,
      occurredAt: e1Input.occurredAtIso,
      previousHash: e1Input.previousHash,
      eventHash: h1,
      signature: s1,
      isCorrection: e1Input.isCorrection,
      correctionOfEventId: e1Input.correctionOfEventId,
    },
    {
      sequenceNumber: e2Input.sequenceNumber,
      stageCode: e2Input.stageCode,
      title: e2Input.title,
      actorUserId: e2Input.actorUserId,
      locationLabel: e2Input.locationLabel,
      evidenceReference: e2Input.evidenceReference,
      occurredAt: e2Input.occurredAtIso,
      previousHash: e2Input.previousHash,
      eventHash: h2,
      signature: s2,
      isCorrection: e2Input.isCorrection,
      correctionOfEventId: e2Input.correctionOfEventId,
    },
  ];
}

describe("Craft Passport provenance hash-chain & HMAC integrity", () => {
  it("verifies an untampered append-only provenance chain", () => {
    const chain = buildChain();
    const res = verifyProvenanceChain(PUBLIC_ID, chain);
    expect(res.intact).toBe(true);
    expect(res.verifiedEvents).toBe(2);
    expect(res.brokenAtSequence).toBeNull();
  });

  it("detects tampering when an event title is modified", () => {
    const chain = buildChain();
    chain[0]!.title = "Tampered title";
    const res = verifyProvenanceChain(PUBLIC_ID, chain);
    expect(res.intact).toBe(false);
    expect(res.brokenAtSequence).toBe(1);
  });

  it("detects a forged HMAC signature", () => {
    const chain = buildChain();
    chain[1]!.signature = "0".repeat(64);
    const res = verifyProvenanceChain(PUBLIC_ID, chain);
    expect(res.intact).toBe(false);
    expect(res.brokenAtSequence).toBe(2);
  });
});

describe("public passport status", () => {
  it("withholds approval when integrity fails", () => {
    expect(publicPassportStatus("INDEPENDENTLY_VERIFIED", false)).toBe("INTEGRITY_WARNING");
  });
  it("keeps a revocation visible even when integrity fails", () => {
    expect(publicPassportStatus("REVOKED", false)).toBe("REVOKED");
  });
  it("retains the review decision on an intact chain", () => {
    expect(publicPassportStatus("UNDER_REVIEW", true)).toBe("UNDER_REVIEW");
  });
});
