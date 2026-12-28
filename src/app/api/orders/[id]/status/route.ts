import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { eq, sql } from "drizzle-orm";
import { db, orders, orderAllocations, productionUpdates } from "@/db";
import { requireAuth, requireWorkshopAccess, AuthError } from "@/server/auth";
import { validateOrderTransition, type OrderStatus } from "@/lib/order-state-machine";

const TransitionSchema = z.object({
  newStage: z.enum([
    "DRAFT",
    "REQUESTED",
    "UNDER_REVIEW",
    "QUOTED",
    "ACCEPTED",
    "IN_PRODUCTION",
    "QUALITY_CHECK",
    "PACKED",
    "DISPATCHED",
    "DELIVERED",
    "CANCELLED",
    "DISPUTED",
  ]),
  notes: z.string().min(3).max(500),
  notesHi: z.string().max(500).optional(),
  allocationId: z.string().optional(),
  unitsCompletedDelta: z.number().int().min(0).max(500).default(0),
});

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const parsed = TransitionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid status update payload." }, { status: 400 });
    }

    const [order] = await db.select().from(orders).where(eq(orders.id, params.id)).limit(1);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    // If artisan is updating a specific allocation, enforce workshop ownership
    if (parsed.data.allocationId) {
      const [alloc] = await db
        .select()
        .from(orderAllocations)
        .where(eq(orderAllocations.id, parsed.data.allocationId))
        .limit(1);
      if (!alloc) {
        return NextResponse.json({ error: "Allocation not found." }, { status: 404 });
      }
      await requireWorkshopAccess(user, alloc.workshopId);
    } else if (user.role === "BUYER" && order.buyerId !== user.id) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const currentStage = order.status as OrderStatus;
    const isProgressUpdateOnly =
      currentStage === parsed.data.newStage && parsed.data.unitsCompletedDelta > 0;

    if (!isProgressUpdateOnly) {
      const check = validateOrderTransition(currentStage, parsed.data.newStage, user.role);
      if (!check.ok) {
        return NextResponse.json({ error: check.reason }, { status: 400 });
      }
    }

    await db.transaction(async (tx) => {
      if (!isProgressUpdateOnly) {
        await tx
          .update(orders)
          .set({ status: parsed.data.newStage, updatedAt: new Date() })
          .where(eq(orders.id, order.id));
      }

      if (parsed.data.allocationId && parsed.data.unitsCompletedDelta > 0) {
        await tx
          .update(orderAllocations)
          .set({
            completedUnits: sql`LEAST(${orderAllocations.acceptedQuantity}, ${orderAllocations.completedUnits} + ${parsed.data.unitsCompletedDelta})`,
            inProductionUnits: sql`GREATEST(0, ${orderAllocations.inProductionUnits} - ${parsed.data.unitsCompletedDelta})`,
            updatedAt: new Date(),
          })
          .where(eq(orderAllocations.id, parsed.data.allocationId));
      }

      await tx.insert(productionUpdates).values({
        id: `pup_${crypto.randomUUID().slice(0, 10)}`,
        orderId: order.id,
        orderAllocationId: parsed.data.allocationId ?? null,
        actorUserId: user.id,
        actorName: user.name,
        previousStage: currentStage,
        newStage: parsed.data.newStage,
        unitsCompletedDelta: parsed.data.unitsCompletedDelta,
        notes: parsed.data.notes.trim(),
        notesHi: parsed.data.notesHi?.trim() || null,
      });
    });

    return NextResponse.json({ ok: true, status: parsed.data.newStage });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Unable to update order status." }, { status: 500 });
  }
}
