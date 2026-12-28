import crypto from "node:crypto";
import { eq, and, asc, sql } from "drizzle-orm";
import {
  db,
  workshopCapacity,
  capacityReservations,
  orderAllocations,
  wholesaleRequests,
  auditLogs,
} from "@/db";

export interface ReserveCapacityResult {
  success: boolean;
  reservedTotal: number;
  reservationsCreated: number;
  error?: string;
}

/**
 * Transactionally reserves workshop capacity when an artisan accepts an allocation.
 * Prevents double booking by re-verifying free units inside the transaction.
 */
export async function acceptAllocationAndReserveCapacity(params: {
  allocationId: string;
  actorUserId: string;
  acceptedQuantity?: number;
}): Promise<ReserveCapacityResult> {
  return db.transaction(async (tx) => {
    const [alloc] = await tx
      .select()
      .from(orderAllocations)
      .where(eq(orderAllocations.id, params.allocationId))
      .limit(1);

    if (!alloc) {
      return { success: false, reservedTotal: 0, reservationsCreated: 0, error: "Allocation not found." };
    }

    if (alloc.status === "ACCEPTED" && alloc.capacityReserved) {
      return {
        success: false,
        reservedTotal: 0,
        reservationsCreated: 0,
        error: "Allocation has already been accepted and its capacity is reserved.",
      };
    }

    if (alloc.status === "CANCELLED" || alloc.status === "DECLINED") {
      return {
        success: false,
        reservedTotal: 0,
        reservationsCreated: 0,
        error: `Cannot accept an allocation in status ${alloc.status}.`,
      };
    }

    const qtyToReserve = params.acceptedQuantity ?? alloc.proposedQuantity;
    if (qtyToReserve <= 0 || qtyToReserve > alloc.proposedQuantity) {
      return {
        success: false,
        reservedTotal: 0,
        reservationsCreated: 0,
        error: "Accepted quantity must be between 1 and proposed quantity.",
      };
    }

    const slots = await tx
      .select()
      .from(workshopCapacity)
      .where(eq(workshopCapacity.workshopId, alloc.workshopId))
      .orderBy(asc(workshopCapacity.weekStartDate));

    let remaining = qtyToReserve;
    const plan: Array<{ slotId: string; weekStartDate: string; units: number }> = [];

    for (const slot of slots) {
      if (remaining <= 0) break;
      const free = Math.max(0, slot.totalUnits - slot.committedUnits);
      if (free <= 0) continue;
      const take = Math.min(remaining, free);
      plan.push({ slotId: slot.id, weekStartDate: slot.weekStartDate, units: take });
      remaining -= take;
    }

    if (remaining > 0) {
      return {
        success: false,
        reservedTotal: 0,
        reservationsCreated: 0,
        error: `Insufficient free capacity in workshop schedule (shortfall of ${remaining} units). Double-booking prevented.`,
      };
    }

    for (const item of plan) {
      await tx
        .update(workshopCapacity)
        .set({
          committedUnits: sql`${workshopCapacity.committedUnits} + ${item.units}`,
          updatedAt: new Date(),
        })
        .where(eq(workshopCapacity.id, item.slotId));

      await tx.insert(capacityReservations).values({
        id: `res_${crypto.randomUUID().slice(0, 12)}`,
        workshopId: alloc.workshopId,
        wholesaleRequestId: alloc.wholesaleRequestId,
        orderAllocationId: alloc.id,
        weekStartDate: item.weekStartDate,
        reservedUnits: item.units,
        status: "ACTIVE",
      });
    }

    await tx
      .update(orderAllocations)
      .set({
        status: "ACCEPTED",
        acceptedQuantity: qtyToReserve,
        inProductionUnits: qtyToReserve,
        capacityReserved: true,
        respondedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(orderAllocations.id, alloc.id));

    // Update parent wholesale request status based on all its allocations
    const siblingAllocs = await tx
      .select()
      .from(orderAllocations)
      .where(eq(orderAllocations.wholesaleRequestId, alloc.wholesaleRequestId));

    const allAccepted = siblingAllocs.every(
      (a) => a.id === alloc.id || a.status === "ACCEPTED" || a.status === "IN_PRODUCTION" || a.status === "COMPLETED"
    );

    await tx
      .update(wholesaleRequests)
      .set({
        status: allAccepted ? "CONFIRMED" : "PARTIALLY_ACCEPTED",
        updatedAt: new Date(),
      })
      .where(eq(wholesaleRequests.id, alloc.wholesaleRequestId));

    await tx.insert(auditLogs).values({
      id: `aud_${crypto.randomUUID().slice(0, 12)}`,
      actorUserId: params.actorUserId,
      action: "ALLOCATION_ACCEPTED_AND_CAPACITY_RESERVED",
      entityType: "order_allocation",
      entityId: alloc.id,
      metadata: { qtyToReserve, plan },
    });

    return {
      success: true,
      reservedTotal: qtyToReserve,
      reservationsCreated: plan.length,
    };
  });
}

/**
 * Transactionally cancels an allocation and restores every reserved unit back to workshop_capacity.
 */
export async function cancelAllocationAndRestoreCapacity(params: {
  allocationId: string;
  actorUserId: string;
  reason?: string;
}): Promise<{ success: boolean; restoredUnits: number; error?: string }> {
  return db.transaction(async (tx) => {
    const [alloc] = await tx
      .select()
      .from(orderAllocations)
      .where(eq(orderAllocations.id, params.allocationId))
      .limit(1);

    if (!alloc) {
      return { success: false, restoredUnits: 0, error: "Allocation not found." };
    }
    if (alloc.status === "CANCELLED") {
      return { success: false, restoredUnits: 0, error: "Allocation is already cancelled." };
    }

    const activeReservations = await tx
      .select()
      .from(capacityReservations)
      .where(
        and(
          eq(capacityReservations.orderAllocationId, alloc.id),
          eq(capacityReservations.status, "ACTIVE")
        )
      );

    let restoredUnits = 0;

    for (const res of activeReservations) {
      await tx
        .update(workshopCapacity)
        .set({
          committedUnits: sql`GREATEST(0, ${workshopCapacity.committedUnits} - ${res.reservedUnits})`,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(workshopCapacity.workshopId, res.workshopId),
            eq(workshopCapacity.weekStartDate, res.weekStartDate)
          )
        );

      await tx
        .update(capacityReservations)
        .set({ status: "RELEASED", releasedAt: new Date() })
        .where(eq(capacityReservations.id, res.id));

      restoredUnits += res.reservedUnits;
    }

    await tx
      .update(orderAllocations)
      .set({
        status: "CANCELLED",
        capacityReserved: false,
        inProductionUnits: 0,
        updatedAt: new Date(),
      })
      .where(eq(orderAllocations.id, alloc.id));

    await tx.insert(auditLogs).values({
      id: `aud_${crypto.randomUUID().slice(0, 12)}`,
      actorUserId: params.actorUserId,
      action: "ALLOCATION_CANCELLED_CAPACITY_RESTORED",
      entityType: "order_allocation",
      entityId: alloc.id,
      metadata: { restoredUnits, reason: params.reason ?? "Cancelled" },
    });

    return { success: true, restoredUnits };
  });
}
