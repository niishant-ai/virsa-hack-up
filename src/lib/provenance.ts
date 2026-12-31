import crypto from "node:crypto";

export interface ProvenanceHashInput {
  passportPublicId: string;
  sequenceNumber: number;
  stageCode: string;
  title: string;
  actorUserId: string;
  locationLabel: string;
  evidenceReference: string | null;
  occurredAtIso: string;
  previousHash: string;
  isCorrection: boolean;
  correctionOfEventId: string | null;
}

export const GENESIS_HASH =
  "0000000000000000000000000000000000000000000000000000000000000000";

function getSigningSecret(): string {
  return (
    process.env.PROVENANCE_SIGNING_SECRET ||
    "taana-local-demo-provenance-hmac-key-2026"
  );
}

/**
 * Deterministic SHA-256 digest of a provenance event chained to the prior event hash.
 * Note: This is an application-level tamper-evident cryptographic hash chain using
 * Node's built-in crypto module — NOT a blockchain claim.
 */
export function computeProvenanceEventHash(input: ProvenanceHashInput): string {
  const canonicalPayload = JSON.stringify({
    passportPublicId: input.passportPublicId,
    sequenceNumber: input.sequenceNumber,
    stageCode: input.stageCode,
    title: input.title,
    actorUserId: input.actorUserId,
    locationLabel: input.locationLabel,
    evidenceReference: input.evidenceReference ?? "",
    occurredAtIso: input.occurredAtIso,
    previousHash: input.previousHash,
    isCorrection: input.isCorrection,
    correctionOfEventId: input.correctionOfEventId ?? "",
  });

  return crypto.createHash("sha256").update(canonicalPayload).digest("hex");
}

export function signProvenanceHash(eventHash: string): string {
  return crypto
    .createHmac("sha256", getSigningSecret())
    .update(eventHash)
    .digest("hex");
}

export function verifyProvenanceSignature(
  eventHash: string,
  signature: string
): boolean {
  const expected = signProvenanceHash(eventHash);
  const a = Buffer.from(expected, "hex");
  const b = Buffer.from(signature, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export interface VerifiableEventRecord {
  sequenceNumber: number;
  stageCode: string;
  title: string;
  actorUserId: string;
  locationLabel: string;
  evidenceReference: string | null;
  occurredAt: Date | string;
  previousHash: string;
  eventHash: string;
  signature: string;
  isCorrection: boolean;
  correctionOfEventId: string | null;
}

export interface ChainVerificationResult {
  intact: boolean;
  verifiedEvents: number;
  brokenAtSequence: number | null;
  reason: string;
}

export function verifyProvenanceChain(
  passportPublicId: string,
  events: VerifiableEventRecord[]
): ChainVerificationResult {
  if (events.length === 0) {
    return {
      intact: false,
      verifiedEvents: 0,
      brokenAtSequence: 0,
      reason: "No provenance events recorded.",
    };
  }

  const ordered = [...events].sort((a, b) => a.sequenceNumber - b.sequenceNumber);
  let expectedPrevHash = GENESIS_HASH;

  for (let i = 0; i < ordered.length; i++) {
    const ev = ordered[i]!;
    const expectedSeq = i + 1;
    if (ev.sequenceNumber !== expectedSeq) {
      return {
        intact: false,
        verifiedEvents: i,
        brokenAtSequence: ev.sequenceNumber,
        reason: `Sequence gap detected: expected #${expectedSeq}, found #${ev.sequenceNumber}.`,
      };
    }

    if (ev.previousHash !== expectedPrevHash) {
      return {
        intact: false,
        verifiedEvents: i,
        brokenAtSequence: ev.sequenceNumber,
        reason: `Hash link mismatch at event #${ev.sequenceNumber}.`,
      };
    }

    const occurredAtIso =
      ev.occurredAt instanceof Date
        ? ev.occurredAt.toISOString()
        : new Date(ev.occurredAt).toISOString();

    const recomputedHash = computeProvenanceEventHash({
      passportPublicId,
      sequenceNumber: ev.sequenceNumber,
      stageCode: ev.stageCode,
      title: ev.title,
      actorUserId: ev.actorUserId,
      locationLabel: ev.locationLabel,
      evidenceReference: ev.evidenceReference,
      occurredAtIso,
      previousHash: ev.previousHash,
      isCorrection: ev.isCorrection,
      correctionOfEventId: ev.correctionOfEventId,
    });

    if (recomputedHash !== ev.eventHash) {
      return {
        intact: false,
        verifiedEvents: i,
        brokenAtSequence: ev.sequenceNumber,
        reason: `Event payload digest mismatch at event #${ev.sequenceNumber}.`,
      };
    }

    if (!verifyProvenanceSignature(ev.eventHash, ev.signature)) {
      return {
        intact: false,
        verifiedEvents: i,
        brokenAtSequence: ev.sequenceNumber,
        reason: `HMAC signature check failed at event #${ev.sequenceNumber}.`,
      };
    }

    expectedPrevHash = ev.eventHash;
  }

  return {
    intact: true,
    verifiedEvents: ordered.length,
    brokenAtSequence: null,
    reason: "All append-only provenance event hashes and HMAC signatures verified.",
  };
}

// A review decision cannot override a failed verification of its record.
export function publicPassportStatus(status: string, intact: boolean) {
  return intact || status === "REVOKED" ? status : "INTEGRITY_WARNING";
}
