import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db, craftPassports, qrScanEvents } from "@/db";

const ReportSchema = z.object({
  publicId: z.string().min(2).max(60),
  note: z.string().min(5).max(500),
  reporterLocation: z.string().max(100).optional(),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const parsed = ReportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please provide details about the suspicious tag." }, { status: 400 });
  }

  const publicId = parsed.data.publicId.trim().toUpperCase();
  const [pass] = await db
    .select({ id: craftPassports.id })
    .from(craftPassports)
    .where(eq(craftPassports.publicId, publicId))
    .limit(1);

  await db.insert(qrScanEvents).values({
    id: `rep_${crypto.randomUUID().slice(0, 10)}`,
    publicIdQueried: publicId,
    passportId: pass?.id ?? null,
    outcome: "SUSPICIOUS_REPORTED",
    suspiciousReportNote: parsed.data.note.trim(),
    reporterLocation: parsed.data.reporterLocation?.trim() || null,
  });

  return NextResponse.json({
    ok: true,
    message: "Suspicious scan report recorded for cooperative and reviewer inspection.",
  });
}
