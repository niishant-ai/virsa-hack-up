import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { eq, asc } from "drizzle-orm";
import {
  db,
  craftPassports,
  provenanceEvents,
  products,
  workshops,
  artisans,
  districts,
  crafts,
  evidenceFiles,
  qrScanEvents,
} from "@/db";
import {
  GENESIS_HASH,
  computeProvenanceEventHash,
  signProvenanceHash,
  verifyProvenanceChain,
  publicPassportStatus,
} from "@/lib/provenance";
import { requireRole, requireWorkshopAccess, AuthError } from "@/server/auth";

export async function GET(
  _request: Request,
  { params }: { params: { publicId: string } }
) {
  const publicId = decodeURIComponent(params.publicId).trim().toUpperCase();

  const [row] = await db
    .select({
      passport: craftPassports,
      product: products,
      workshop: workshops,
      artisan: artisans,
      district: districts,
      craft: crafts,
    })
    .from(craftPassports)
    .innerJoin(products, eq(craftPassports.productId, products.id))
    .innerJoin(workshops, eq(craftPassports.workshopId, workshops.id))
    .innerJoin(artisans, eq(craftPassports.artisanId, artisans.id))
    .innerJoin(districts, eq(products.districtId, districts.id))
    .innerJoin(crafts, eq(products.craftId, crafts.id))
    .where(eq(craftPassports.publicId, publicId))
    .limit(1);

  if (!row) {
    await db.insert(qrScanEvents).values({
      id: `scan_${crypto.randomUUID().slice(0, 10)}`,
      publicIdQueried: publicId,
      outcome: "UNKNOWN",
    });
    return NextResponse.json(
      {
        found: false,
        trustStatus: "UNKNOWN_IDENTIFIER",
        message:
          "No Craft Passport matches this identifier. Do not assume authenticity; verify the tag format or report a suspicious label.",
      },
      { status: 404 }
    );
  }

  const events = await db
    .select()
    .from(provenanceEvents)
    .where(eq(provenanceEvents.passportId, row.passport.id))
    .orderBy(asc(provenanceEvents.sequenceNumber));

  const files = await db
    .select({
      id: evidenceFiles.id,
      label: evidenceFiles.label,
      fileType: evidenceFiles.fileType,
      sha256Digest: evidenceFiles.sha256Digest,
      createdAt: evidenceFiles.createdAt,
    })
    .from(evidenceFiles)
    .where(eq(evidenceFiles.passportId, row.passport.id));

  const integrity = verifyProvenanceChain(row.passport.publicId, events);
  const status = publicPassportStatus(row.passport.trustStatus, integrity.intact);

  await db.insert(qrScanEvents).values({
    id: `scan_${crypto.randomUUID().slice(0, 10)}`,
    publicIdQueried: publicId,
    passportId: row.passport.id,
    outcome: status === "REVOKED" ? "REVOKED" : integrity.intact ? "VALID" : "INTEGRITY_WARNING",
  });

  // STRICT PRIVACY: Explicitly project ONLY consented public fields (never phone/street address/KYC)
  return NextResponse.json({
    found: true,
    passport: {
      publicId: row.passport.publicId,
      trustStatus: status,
      currentLifecycleStatus: row.passport.currentLifecycleStatus,
      materialSummary: row.passport.materialSummary,
      productionDate: row.passport.productionDate,
      issuerName: row.passport.issuerName,
      evidenceSummary: row.passport.evidenceSummary,
      revocationReason: row.passport.revocationReason,
      revokedAt: row.passport.revokedAt,
    },
    product: {
      slug: row.product.slug,
      name: row.product.name,
      nameHi: row.product.nameHi,
      primaryImage: row.product.primaryImage,
      materials: row.product.materials,
    },
    craft: {
      name: row.craft.name,
      nameHi: row.craft.nameHi,
    },
    district: {
      slug: row.district.slug,
      name: row.district.name,
      nameHi: row.district.nameHi,
    },
    workshop: {
      name: row.workshop.name,
      locality: row.workshop.locality,
    },
    artisan: {
      slug: row.artisan.slug,
      consentedPublicName: row.artisan.publicConsentGranted
        ? row.artisan.consentedPublicName
        : "Workshop Artisan (Name Withheld by Consent)",
    },
    integrity,
    events: events.map((e) => ({
      id: e.id,
      sequenceNumber: e.sequenceNumber,
      stageCode: e.stageCode,
      title: e.title,
      titleHi: e.titleHi,
      description: e.description,
      actorName: e.actorName,
      actorRole: e.actorRole,
      locationLabel: e.locationLabel,
      evidenceReference: e.evidenceReference,
      isCorrection: e.isCorrection,
      correctionOfEventId: e.correctionOfEventId,
      eventHashShort: e.eventHash.slice(0, 16),
      occurredAt: e.occurredAt,
    })),
    evidenceFiles: files,
  });
}

const AppendEventSchema = z.object({
  action: z.enum(["APPEND", "REVOKE"]).default("APPEND"),
  stageCode: z.string().min(2).max(40).default("WORKSHOP_UPDATE"),
  title: z.string().min(3).max(120).optional(),
  titleHi: z.string().max(120).optional(),
  description: z.string().min(5).max(500).optional(),
  evidenceReference: z.string().max(120).optional(),
  correctionOfEventId: z.string().optional(),
  revocationReason: z.string().min(5).max(300).optional(),
});

export async function POST(
  request: Request,
  { params }: { params: { publicId: string } }
) {
  try {
    const user = await requireRole(["ARTISAN", "COOPERATIVE", "REVIEWER", "ADMIN"]);
    const publicId = decodeURIComponent(params.publicId).trim().toUpperCase();
    const body = await request.json();
    const parsed = AppendEventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid provenance event payload." }, { status: 400 });
    }

    const [passport] = await db
      .select()
      .from(craftPassports)
      .where(eq(craftPassports.publicId, publicId))
      .limit(1);

    if (!passport) {
      return NextResponse.json({ error: "Craft Passport not found." }, { status: 404 });
    }

    if (parsed.data.action === "REVOKE") {
      if (!["COOPERATIVE", "REVIEWER", "ADMIN"].includes(user.role)) {
        return NextResponse.json(
          { error: "Only a Cooperative, Reviewer, or Admin can revoke a Craft Passport." },
          { status: 403 }
        );
      }
      await db
        .update(craftPassports)
        .set({
          trustStatus: "REVOKED",
          currentLifecycleStatus: "REVOKED",
          revocationReason: parsed.data.revocationReason || "Revoked by reviewer.",
          revokedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(craftPassports.id, passport.id));
      return NextResponse.json({ ok: true, trustStatus: "REVOKED" });
    }

    if (user.role === "ARTISAN") {
      await requireWorkshopAccess(user, passport.workshopId);
    }

    const existingEvents = await db
      .select()
      .from(provenanceEvents)
      .where(eq(provenanceEvents.passportId, passport.id))
      .orderBy(asc(provenanceEvents.sequenceNumber));

    const lastEvent = existingEvents[existingEvents.length - 1];
    const nextSeq = (lastEvent?.sequenceNumber ?? 0) + 1;
    const prevHash = lastEvent?.eventHash ?? GENESIS_HASH;
    const occurredAt = new Date();
    const title = parsed.data.title || "Production stage updated";

    const eventHash = computeProvenanceEventHash({
      passportPublicId: passport.publicId,
      sequenceNumber: nextSeq,
      stageCode: parsed.data.stageCode,
      title,
      actorUserId: user.id,
      locationLabel: "Lucknow, Uttar Pradesh",
      evidenceReference: parsed.data.evidenceReference ?? null,
      occurredAtIso: occurredAt.toISOString(),
      previousHash: prevHash,
      isCorrection: Boolean(parsed.data.correctionOfEventId),
      correctionOfEventId: parsed.data.correctionOfEventId ?? null,
    });

    const signature = signProvenanceHash(eventHash);

    await db.insert(provenanceEvents).values({
      id: `pev_${crypto.randomUUID().slice(0, 10)}`,
      passportId: passport.id,
      sequenceNumber: nextSeq,
      stageCode: parsed.data.stageCode,
      title,
      titleHi: parsed.data.titleHi || title,
      description: parsed.data.description || "Append-only provenance update recorded.",
      actorUserId: user.id,
      actorName: user.name,
      actorRole: user.role,
      locationLabel: "Lucknow, Uttar Pradesh",
      evidenceReference: parsed.data.evidenceReference ?? null,
      isCorrection: Boolean(parsed.data.correctionOfEventId),
      correctionOfEventId: parsed.data.correctionOfEventId ?? null,
      previousHash: prevHash,
      eventHash,
      signature,
      occurredAt,
    });

    return NextResponse.json({ ok: true, sequenceNumber: nextSeq, eventHash }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to record provenance event." }, { status: 500 });
  }
}
