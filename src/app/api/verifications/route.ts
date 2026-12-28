import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db, verificationRequests, craftPassports } from "@/db";
import { requireRole, AuthError } from "@/server/auth";

const ReviewSchema = z.object({
  verificationRequestId: z.string().min(2),
  decision: z.enum(["APPROVED", "REJECTED", "NEEDS_MORE_EVIDENCE"]),
  reviewerNotes: z.string().min(3).max(400),
});

export async function POST(request: Request) {
  try {
    const user = await requireRole(["REVIEWER", "COOPERATIVE", "ADMIN"]);
    const body = await request.json();
    const parsed = ReviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid verification decision." }, { status: 400 });
    }

    const [vreq] = await db
      .select()
      .from(verificationRequests)
      .where(eq(verificationRequests.id, parsed.data.verificationRequestId))
      .limit(1);

    if (!vreq) {
      return NextResponse.json({ error: "Verification request not found." }, { status: 404 });
    }

    await db.transaction(async (tx) => {
      await tx
        .update(verificationRequests)
        .set({
          status: parsed.data.decision,
          reviewedByUserId: user.id,
          reviewerNotes: parsed.data.reviewerNotes.trim(),
          reviewedAt: new Date(),
        })
        .where(eq(verificationRequests.id, vreq.id));

      if (parsed.data.decision === "APPROVED") {
        await tx
          .update(craftPassports)
          .set({
            trustStatus: vreq.targetTrustStatus,
            updatedAt: new Date(),
          })
          .where(eq(craftPassports.id, vreq.passportId));
      } else if (parsed.data.decision === "REJECTED") {
        await tx
          .update(craftPassports)
          .set({
            trustStatus: "UNDER_REVIEW",
            updatedAt: new Date(),
          })
          .where(eq(craftPassports.id, vreq.passportId));
      }
    });

    return NextResponse.json({ ok: true, decision: parsed.data.decision });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Unable to process verification decision." }, { status: 500 });
  }
}
