import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db, orderAllocations } from "@/db";
import { requireRole, requireWorkshopAccess, AuthError } from "@/server/auth";
import {
  acceptAllocationAndReserveCapacity,
  cancelAllocationAndRestoreCapacity,
} from "@/server/capacity-service";

const RespondSchema = z.object({
  action: z.enum(["ACCEPT", "COUNTEROFFER", "DECLINE", "CANCEL", "ADJUST"]),
  acceptedQuantity: z.number().int().min(1).max(500).optional(),
  counterOfferPriceInr: z.number().int().min(100).max(500000).optional(),
  notes: z.string().max(400).optional(),
  proposedQuantity: z.number().int().min(1).max(500).optional(),
});

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireRole(["ARTISAN", "COOPERATIVE", "ADMIN"]);
    const [alloc] = await db
      .select()
      .from(orderAllocations)
      .where(eq(orderAllocations.id, params.id))
      .limit(1);

    if (!alloc) {
      return NextResponse.json({ error: "Allocation not found." }, { status: 404 });
    }

    await requireWorkshopAccess(user, alloc.workshopId);

    const body = await request.json();
    const parsed = RespondSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid allocation response." }, { status: 400 });
    }

    if (parsed.data.action === "ACCEPT") {
      const result = await acceptAllocationAndReserveCapacity({
        allocationId: alloc.id,
        actorUserId: user.id,
        acceptedQuantity: parsed.data.acceptedQuantity,
      });
      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 409 });
      }
      return NextResponse.json({ ok: true, ...result });
    }

    if (parsed.data.action === "CANCEL") {
      const result = await cancelAllocationAndRestoreCapacity({
        allocationId: alloc.id,
        actorUserId: user.id,
        reason: parsed.data.notes,
      });
      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }
      return NextResponse.json({ ok: true, ...result });
    }

    if (parsed.data.action === "COUNTEROFFER") {
      await db
        .update(orderAllocations)
        .set({
          status: "COUNTEROFFERED",
          counterOfferPricePaise: parsed.data.counterOfferPriceInr
            ? parsed.data.counterOfferPriceInr * 100
            : alloc.unitPricePaise,
          counterOfferNotes: parsed.data.notes || "Counteroffer submitted by workshop.",
          respondedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(orderAllocations.id, alloc.id));
      return NextResponse.json({ ok: true, status: "COUNTEROFFERED" });
    }

    if (parsed.data.action === "ADJUST") {
      if (!["COOPERATIVE", "ADMIN"].includes(user.role)) {
        return NextResponse.json({ error: "Only cooperative managers can adjust allocations." }, { status: 403 });
      }
      await db
        .update(orderAllocations)
        .set({
          proposedQuantity: parsed.data.proposedQuantity ?? alloc.proposedQuantity,
          status: "PROPOSED",
          updatedAt: new Date(),
        })
        .where(eq(orderAllocations.id, alloc.id));
      return NextResponse.json({ ok: true, status: "PROPOSED" });
    }

    await db
      .update(orderAllocations)
      .set({
        status: "DECLINED",
        counterOfferNotes: parsed.data.notes || "Declined by workshop.",
        respondedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(orderAllocations.id, alloc.id));

    return NextResponse.json({ ok: true, status: "DECLINED" });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Unable to respond to allocation." }, { status: 500 });
  }
}
