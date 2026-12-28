import { addDaysIso } from "./utils";

export interface CapacityWeekSlot {
  weekStartDate: string; // ISO YYYY-MM-DD (Monday)
  totalUnits: number;
  committedUnits: number;
  eligibleProductionDays: number;
}

export interface WorkshopCandidate {
  workshopId: string;
  workshopName: string;
  locality: string;
  craftId: string;
  districtId: string;
  supportedMaterials: string[];
  qualityTier: "STANDARD" | "PREMIUM" | "HEIRLOOM";
  unitPricePaise: number;
  finishingBufferDays: number;
  verificationStatus: string;
  weeklyCapacityUnits: number;
  weeklySlots: CapacityWeekSlot[];
}

export interface AllocationRequestInput {
  craftId: string;
  material: string;
  qualityTier: "STANDARD" | "PREMIUM" | "HEIRLOOM";
  requestedQuantity: number;
  startDateIso: string; // ISO YYYY-MM-DD
  deliveryWindowDays: number;
  maxUnitBudgetPaise: number;
}

export interface WeekReservationPlan {
  weekStartDate: string;
  units: number;
}

export interface WorkshopAllocationProposal {
  workshopId: string;
  workshopName: string;
  locality: string;
  availableCapacityInWindow: number;
  proposedQuantity: number;
  unitPricePaise: number;
  lineTotalPaise: number;
  estimatedCompletionDate: string;
  weeklyBreakdown: WeekReservationPlan[];
  verificationStatus: string;
}

export interface AllocationPlanResult {
  feasible: boolean;
  requestedQuantity: number;
  allocatedQuantity: number;
  capacityShortfall: number;
  targetDeliveryDate: string;
  estimatedCompletionDate: string | null;
  earliestFeasibleDate: string | null;
  merchandiseSubtotalPaise: number;
  weightedAverageUnitPricePaise: number;
  eligibleWorkshopCount: number;
  ineligibleReasons: Array<{ workshopName: string; reason: string }>;
  allocations: WorkshopAllocationProposal[];
  partialFulfilmentAvailable: boolean;
  summaryExplanation: string;
}

const QUALITY_RANK: Record<"STANDARD" | "PREMIUM" | "HEIRLOOM", number> = {
  STANDARD: 1,
  PREMIUM: 2,
  HEIRLOOM: 3,
};

const TRUST_RANK: Record<string, number> = {
  INDEPENDENTLY_VERIFIED: 3,
  COOPERATIVE_REVIEWED: 2,
  SELF_DECLARED: 1,
  UNDER_REVIEW: 0,
  REVOKED: -1,
};

function diffDays(fromIso: string, toIso: string): number {
  const a = new Date(`${fromIso}T00:00:00.000Z`).getTime();
  const b = new Date(`${toIso}T00:00:00.000Z`).getTime();
  return Math.floor((b - a) / (24 * 60 * 60 * 1000));
}

/**
 * Compute how many units of a workshop's weekly slot fall inside [startDateIso, productionCutoffIso].
 * Accounts for partial weeks and eligibleProductionDays cleanly with integer math.
 */
function computeUsableSlotsForWindow(
  workshop: WorkshopCandidate,
  startDateIso: string,
  targetDeliveryDateIso: string
): Array<{ weekStartDate: string; availableUnits: number; slotCompletionDate: string }> {
  const productionCutoffIso = addDaysIso(
    targetDeliveryDateIso,
    -Math.max(0, workshop.finishingBufferDays)
  );
  const windowDays = diffDays(startDateIso, productionCutoffIso);
  if (windowDays < 1) return [];

  const sortedSlots = [...workshop.weeklySlots].sort((a, b) =>
    a.weekStartDate.localeCompare(b.weekStartDate)
  );

  const usable: Array<{
    weekStartDate: string;
    availableUnits: number;
    slotCompletionDate: string;
  }> = [];

  for (const slot of sortedSlots) {
    const slotStart = slot.weekStartDate;
    const slotEnd = addDaysIso(slotStart, 6);

    // Slot ends before start date or starts after production cutoff
    if (slotEnd < startDateIso || slotStart > productionCutoffIso) {
      continue;
    }

    const effectiveStart = slotStart < startDateIso ? startDateIso : slotStart;
    const effectiveEnd = slotEnd > productionCutoffIso ? productionCutoffIso : slotEnd;
    const overlapDays = Math.min(7, diffDays(effectiveStart, effectiveEnd) + 1);
    const eligibleDays = Math.max(1, Math.min(7, slot.eligibleProductionDays));

    const freeUnits = Math.max(0, slot.totalUnits - slot.committedUnits);
    if (freeUnits === 0) continue;

    // Prorate capacity if only a partial week falls within the delivery window
    const proratedUnits =
      overlapDays >= eligibleDays
        ? freeUnits
        : Math.floor((freeUnits * overlapDays) / eligibleDays);

    if (proratedUnits > 0) {
      usable.push({
        weekStartDate: slot.weekStartDate,
        availableUnits: proratedUnits,
        slotCompletionDate: addDaysIso(effectiveEnd, workshop.finishingBufferDays),
      });
    }
  }

  return usable;
}

/**
 * Deterministic, pure business algorithm for capacity-aware multi-workshop wholesale allocation.
 * Never delegates arithmetic to an LLM.
 */
export function computeWholesaleAllocation(
  request: AllocationRequestInput,
  workshops: WorkshopCandidate[]
): AllocationPlanResult {
  const targetDeliveryDate = addDaysIso(request.startDateIso, request.deliveryWindowDays);
  const normalizedMaterial = request.material.trim().toLowerCase();

  if (request.requestedQuantity <= 0) {
    return {
      feasible: false,
      requestedQuantity: request.requestedQuantity,
      allocatedQuantity: 0,
      capacityShortfall: 0,
      targetDeliveryDate,
      estimatedCompletionDate: null,
      earliestFeasibleDate: null,
      merchandiseSubtotalPaise: 0,
      weightedAverageUnitPricePaise: 0,
      eligibleWorkshopCount: 0,
      ineligibleReasons: [],
      allocations: [],
      partialFulfilmentAvailable: false,
      summaryExplanation: "Requested quantity must be at least 1 unit.",
    };
  }

  const eligible: WorkshopCandidate[] = [];
  const ineligibleReasons: Array<{ workshopName: string; reason: string }> = [];

  for (const w of workshops) {
    if (w.verificationStatus === "REVOKED") {
      ineligibleReasons.push({
        workshopName: w.workshopName,
        reason: "Workshop verification is currently revoked.",
      });
      continue;
    }
    if (w.craftId !== request.craftId) {
      ineligibleReasons.push({
        workshopName: w.workshopName,
        reason: "Specializes in a different craft.",
      });
      continue;
    }
    const materialOk = w.supportedMaterials.some(
      (m) => m.trim().toLowerCase() === normalizedMaterial
    );
    if (!materialOk) {
      ineligibleReasons.push({
        workshopName: w.workshopName,
        reason: `Does not produce with ${request.material}.`,
      });
      continue;
    }
    if (QUALITY_RANK[w.qualityTier] < QUALITY_RANK[request.qualityTier]) {
      ineligibleReasons.push({
        workshopName: w.workshopName,
        reason: `Quality tier (${w.qualityTier}) is below requested ${request.qualityTier}.`,
      });
      continue;
    }
    if (w.unitPricePaise > request.maxUnitBudgetPaise) {
      ineligibleReasons.push({
        workshopName: w.workshopName,
        reason: `Unit price (₹${Math.round(w.unitPricePaise / 100)}) exceeds max budget (₹${Math.round(request.maxUnitBudgetPaise / 100)}).`,
      });
      continue;
    }
    eligible.push(w);
  }

  // Deterministic ranking: higher trust tier first, then lower unit price, then higher available capacity, then workshopId
  const scored = eligible
    .map((w) => {
      const usableSlots = computeUsableSlotsForWindow(
        w,
        request.startDateIso,
        targetDeliveryDate
      );
      const availableInWindow = usableSlots.reduce((sum, s) => sum + s.availableUnits, 0);
      return { workshop: w, usableSlots, availableInWindow };
    })
    .sort((a, b) => {
      const trustDiff =
        (TRUST_RANK[b.workshop.verificationStatus] ?? 0) -
        (TRUST_RANK[a.workshop.verificationStatus] ?? 0);
      if (trustDiff !== 0) return trustDiff;
      const priceDiff = a.workshop.unitPricePaise - b.workshop.unitPricePaise;
      if (priceDiff !== 0) return priceDiff;
      const capDiff = b.availableInWindow - a.availableInWindow;
      if (capDiff !== 0) return capDiff;
      return a.workshop.workshopId.localeCompare(b.workshop.workshopId);
    });

  let remaining = request.requestedQuantity;
  const allocations: WorkshopAllocationProposal[] = [];

  for (const item of scored) {
    if (remaining <= 0) break;
    if (item.availableInWindow <= 0) continue;

    const take = Math.min(remaining, item.availableInWindow);
    let leftForWorkshop = take;
    const weeklyBreakdown: WeekReservationPlan[] = [];
    let latestCompletion = request.startDateIso;

    for (const slot of item.usableSlots) {
      if (leftForWorkshop <= 0) break;
      const useFromSlot = Math.min(leftForWorkshop, slot.availableUnits);
      weeklyBreakdown.push({
        weekStartDate: slot.weekStartDate,
        units: useFromSlot,
      });
      if (slot.slotCompletionDate > latestCompletion) {
        latestCompletion = slot.slotCompletionDate;
      }
      leftForWorkshop -= useFromSlot;
    }

    allocations.push({
      workshopId: item.workshop.workshopId,
      workshopName: item.workshop.workshopName,
      locality: item.workshop.locality,
      availableCapacityInWindow: item.availableInWindow,
      proposedQuantity: take,
      unitPricePaise: item.workshop.unitPricePaise,
      lineTotalPaise: take * item.workshop.unitPricePaise,
      estimatedCompletionDate: latestCompletion,
      weeklyBreakdown,
      verificationStatus: item.workshop.verificationStatus,
    });

    remaining -= take;
  }

  const allocatedQuantity = request.requestedQuantity - remaining;
  const capacityShortfall = Math.max(0, remaining);
  const feasible = capacityShortfall === 0 && allocatedQuantity === request.requestedQuantity;
  const merchandiseSubtotalPaise = allocations.reduce((sum, a) => sum + a.lineTotalPaise, 0);
  const weightedAverageUnitPricePaise =
    allocatedQuantity > 0 ? Math.round(merchandiseSubtotalPaise / allocatedQuantity) : 0;

  const estimatedCompletionDate =
    allocations.length > 0
      ? allocations.reduce(
          (latest, a) => (a.estimatedCompletionDate > latest ? a.estimatedCompletionDate : latest),
          allocations[0]!.estimatedCompletionDate
        )
      : null;

  // If infeasible within requested window, compute earliest feasible date by scanning forward up to 180 days
  let earliestFeasibleDate: string | null = feasible ? estimatedCompletionDate : null;
  if (!feasible && eligible.length > 0) {
    const totalWeeklyFreeRate = eligible.reduce((sum, w) => {
      // Average free weekly capacity across known slots, or fallback to 50% of weeklyCapacityUnits for future unbooked weeks
      const knownFree = w.weeklySlots.reduce(
        (s, sl) => s + Math.max(0, sl.totalUnits - sl.committedUnits),
        0
      );
      const futureWeekly = Math.max(1, w.weeklyCapacityUnits);
      return sum + (w.weeklySlots.length > 0 ? Math.max(1, Math.round(knownFree / w.weeklySlots.length)) : futureWeekly);
    }, 0);

    if (totalWeeklyFreeRate > 0) {
      // First check if extended slots already cover it
      for (let extraDays = 7; extraDays <= 180; extraDays += 7) {
        const candidateDate = addDaysIso(targetDeliveryDate, extraDays);
        const capAtDate = eligible.reduce(
          (sum, w) =>
            sum +
            computeUsableSlotsForWindow(w, request.startDateIso, candidateDate).reduce(
              (s, sl) => s + sl.availableUnits,
              0
            ),
          0
        );
        if (capAtDate >= request.requestedQuantity) {
          earliestFeasibleDate = candidateDate;
          break;
        }
      }

      // If scheduled slots don't extend far enough, extrapolate deterministically from weekly capacity
      if (!earliestFeasibleDate) {
        const extraWeeksNeeded = Math.ceil(capacityShortfall / totalWeeklyFreeRate);
        earliestFeasibleDate = addDaysIso(targetDeliveryDate, extraWeeksNeeded * 7);
      }
    }
  }

  let summaryExplanation: string;
  if (eligible.length === 0) {
    summaryExplanation =
      "No eligible workshops matched the requested craft, material, quality tier, and unit budget.";
  } else if (feasible) {
    summaryExplanation = `Full order of ${request.requestedQuantity} units can be fulfilled across ${allocations.length} eligible workshop${allocations.length > 1 ? "s" : ""} by ${estimatedCompletionDate}, with a merchandise subtotal of ₹${Math.round(merchandiseSubtotalPaise / 100).toLocaleString("en-IN")}.`;
  } else if (allocatedQuantity > 0) {
    summaryExplanation = `Eligible workshops can produce ${allocatedQuantity} of ${request.requestedQuantity} units within ${request.deliveryWindowDays} days (shortfall: ${capacityShortfall} units). Partial fulfilment is available now, or full fulfilment by ${earliestFeasibleDate ?? "a later date"}.`;
  } else {
    summaryExplanation = `All ${eligible.length} eligible workshops have zero free capacity in the requested ${request.deliveryWindowDays}-day window. Earliest feasible delivery is estimated at ${earliestFeasibleDate ?? "a later date"}.`;
  }

  return {
    feasible,
    requestedQuantity: request.requestedQuantity,
    allocatedQuantity,
    capacityShortfall,
    targetDeliveryDate,
    estimatedCompletionDate,
    earliestFeasibleDate,
    merchandiseSubtotalPaise,
    weightedAverageUnitPricePaise,
    eligibleWorkshopCount: eligible.length,
    ineligibleReasons,
    allocations,
    partialFulfilmentAvailable: !feasible && allocatedQuantity > 0,
    summaryExplanation,
  };
}
