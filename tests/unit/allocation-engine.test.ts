import { describe, it, expect } from "vitest";
import {
  computeWholesaleAllocation,
  type WorkshopCandidate,
  type AllocationRequestInput,
} from "@/lib/allocation-engine";

function makeWorkshop(overrides: Partial<WorkshopCandidate> = {}): WorkshopCandidate {
  return {
    workshopId: "ws_1",
    workshopName: "Nazaakat Chikankari Collective",
    locality: "Chowk, Lucknow",
    craftId: "craft_chikankari",
    districtId: "dist_lucknow",
    supportedMaterials: ["Cotton", "Muslin"],
    qualityTier: "PREMIUM",
    unitPricePaise: 185000,
    finishingBufferDays: 2,
    verificationStatus: "INDEPENDENTLY_VERIFIED",
    weeklyCapacityUnits: 12,
    weeklySlots: [
      { weekStartDate: "2026-04-06", totalUnits: 12, committedUnits: 0, eligibleProductionDays: 6 },
      { weekStartDate: "2026-04-13", totalUnits: 12, committedUnits: 0, eligibleProductionDays: 6 },
      { weekStartDate: "2026-04-20", totalUnits: 12, committedUnits: 0, eligibleProductionDays: 6 },
      { weekStartDate: "2026-04-27", totalUnits: 12, committedUnits: 0, eligibleProductionDays: 6 },
    ],
    ...overrides,
  };
}

const baseReq: AllocationRequestInput = {
  craftId: "craft_chikankari",
  material: "Cotton",
  qualityTier: "PREMIUM",
  requestedQuantity: 24,
  startDateIso: "2026-04-06",
  deliveryWindowDays: 28,
  maxUnitBudgetPaise: 250000,
};

describe("computeWholesaleAllocation — deterministic multi-workshop engine", () => {
  it("1. allocates exact capacity across a single workshop", () => {
    const ws = makeWorkshop({
      weeklySlots: [
        { weekStartDate: "2026-04-06", totalUnits: 12, committedUnits: 0, eligibleProductionDays: 6 },
        { weekStartDate: "2026-04-13", totalUnits: 12, committedUnits: 0, eligibleProductionDays: 6 },
      ],
    });
    const res = computeWholesaleAllocation(baseReq, [ws]);
    expect(res.feasible).toBe(true);
    expect(res.allocatedQuantity).toBe(24);
    expect(res.capacityShortfall).toBe(0);
    expect(res.allocations).toHaveLength(1);
    expect(res.allocations[0]?.proposedQuantity).toBe(24);
  });

  it("2. detects shortfall and computes earliest feasible date on excess demand", () => {
    const ws = makeWorkshop({
      weeklySlots: [
        { weekStartDate: "2026-04-06", totalUnits: 10, committedUnits: 0, eligibleProductionDays: 6 },
        { weekStartDate: "2026-04-13", totalUnits: 10, committedUnits: 0, eligibleProductionDays: 6 },
        { weekStartDate: "2026-04-20", totalUnits: 10, committedUnits: 0, eligibleProductionDays: 6 },
        { weekStartDate: "2026-04-27", totalUnits: 10, committedUnits: 0, eligibleProductionDays: 6 },
        { weekStartDate: "2026-05-04", totalUnits: 10, committedUnits: 0, eligibleProductionDays: 6 },
      ],
    });
    const res = computeWholesaleAllocation({ ...baseReq, requestedQuantity: 45, deliveryWindowDays: 21 }, [ws]);
    expect(res.feasible).toBe(false);
    expect(res.capacityShortfall).toBeGreaterThan(0);
    expect(res.allocatedQuantity + res.capacityShortfall).toBe(45);
    expect(res.earliestFeasibleDate).not.toBeNull();
  });

  it("3. handles zero available capacity cleanly", () => {
    const ws = makeWorkshop({
      weeklySlots: [
        { weekStartDate: "2026-04-06", totalUnits: 10, committedUnits: 10, eligibleProductionDays: 6 },
        { weekStartDate: "2026-04-13", totalUnits: 10, committedUnits: 10, eligibleProductionDays: 6 },
      ],
    });
    const res = computeWholesaleAllocation(baseReq, [ws]);
    expect(res.feasible).toBe(false);
    expect(res.allocatedQuantity).toBe(0);
    expect(res.capacityShortfall).toBe(24);
  });

  it("4. respects existing committed reservations and never overbooks", () => {
    const ws1 = makeWorkshop({
      workshopId: "ws_a",
      workshopName: "Workshop A",
      weeklySlots: [
        { weekStartDate: "2026-04-06", totalUnits: 12, committedUnits: 8, eligibleProductionDays: 6 },
        { weekStartDate: "2026-04-13", totalUnits: 12, committedUnits: 6, eligibleProductionDays: 6 },
      ],
    });
    const ws2 = makeWorkshop({
      workshopId: "ws_b",
      workshopName: "Workshop B",
      weeklySlots: [
        { weekStartDate: "2026-04-06", totalUnits: 10, committedUnits: 2, eligibleProductionDays: 6 },
        { weekStartDate: "2026-04-13", totalUnits: 10, committedUnits: 4, eligibleProductionDays: 6 },
      ],
    });
    const res = computeWholesaleAllocation({ ...baseReq, requestedQuantity: 20, deliveryWindowDays: 21 }, [ws1, ws2]);
    expect(res.feasible).toBe(true);
    expect(res.allocatedQuantity).toBe(20);
    const aProp = res.allocations.find((a) => a.workshopId === "ws_a");
    const bProp = res.allocations.find((a) => a.workshopId === "ws_b");
    expect((aProp?.proposedQuantity ?? 0) <= 10).toBe(true);
    expect((bProp?.proposedQuantity ?? 0) <= 14).toBe(true);
  });

  it("5. returns partial fulfilment plan when total network capacity is below demand", () => {
    const ws1 = makeWorkshop({
      workshopId: "ws_1",
      weeklySlots: [{ weekStartDate: "2026-04-06", totalUnits: 8, committedUnits: 0, eligibleProductionDays: 6 }],
    });
    const ws2 = makeWorkshop({
      workshopId: "ws_2",
      workshopName: "Zardozi Collective",
      weeklySlots: [{ weekStartDate: "2026-04-06", totalUnits: 7, committedUnits: 0, eligibleProductionDays: 6 }],
    });
    const res = computeWholesaleAllocation({ ...baseReq, requestedQuantity: 30, deliveryWindowDays: 14 }, [ws1, ws2]);
    expect(res.feasible).toBe(false);
    expect(res.allocatedQuantity).toBe(15);
    expect(res.capacityShortfall).toBe(15);
  });

  it("6. computes exact weighted average price across workshops with different unit prices", () => {
    const wsCheap = makeWorkshop({
      workshopId: "ws_cheap",
      workshopName: "Aminabad Guild",
      unitPricePaise: 150000,
      weeklySlots: [{ weekStartDate: "2026-04-06", totalUnits: 10, committedUnits: 0, eligibleProductionDays: 6 }],
    });
    const wsMid = makeWorkshop({
      workshopId: "ws_mid",
      workshopName: "Chowk Atelier",
      unitPricePaise: 200000,
      weeklySlots: [{ weekStartDate: "2026-04-06", totalUnits: 10, committedUnits: 0, eligibleProductionDays: 6 }],
    });
    const res = computeWholesaleAllocation({ ...baseReq, requestedQuantity: 20, deliveryWindowDays: 14 }, [wsCheap, wsMid]);
    expect(res.feasible).toBe(true);
    expect(res.merchandiseSubtotalPaise).toBe(10 * 150000 + 10 * 200000);
    expect(res.weightedAverageUnitPricePaise).toBe(175000);
  });

  it("7. excludes workshops whose unit price exceeds buyer budget cap", () => {
    const expensive = makeWorkshop({
      workshopId: "ws_exp",
      workshopName: "Heirloom House",
      unitPricePaise: 320000,
    });
    const res = computeWholesaleAllocation({ ...baseReq, maxUnitBudgetPaise: 250000 }, [expensive]);
    expect(res.eligibleWorkshopCount).toBe(0);
    expect(res.ineligibleReasons.length).toBeGreaterThan(0);
    expect(res.allocatedQuantity).toBe(0);
  });

  it("8. enforces finishing buffer against tight delivery deadlines", () => {
    const slowFinish = makeWorkshop({
      workshopId: "ws_slow",
      finishingBufferDays: 10,
      weeklySlots: [
        { weekStartDate: "2026-04-06", totalUnits: 20, committedUnits: 0, eligibleProductionDays: 6 },
      ],
    });
    const res = computeWholesaleAllocation({ ...baseReq, requestedQuantity: 10, deliveryWindowDays: 7 }, [slowFinish]);
    expect(res.feasible).toBe(false);
    expect(res.allocatedQuantity).toBe(0);
  });

  it("9. prevents double-booking when second concurrent allocation runs after first reserves capacity", () => {
    const initialSlots = [
      { weekStartDate: "2026-04-06", totalUnits: 15, committedUnits: 0, eligibleProductionDays: 6 },
    ];
    const wsBefore = makeWorkshop({ weeklySlots: initialSlots });
    const first = computeWholesaleAllocation({ ...baseReq, requestedQuantity: 12, deliveryWindowDays: 14 }, [wsBefore]);
    expect(first.feasible).toBe(true);

    // Apply first reservation into committedUnits (simulating DB transaction commit)
    const reserved = first.allocations[0]?.weeklyBreakdown[0]?.units ?? 0;
    const wsAfter = makeWorkshop({
      weeklySlots: [
        { weekStartDate: "2026-04-06", totalUnits: 15, committedUnits: reserved, eligibleProductionDays: 6 },
      ],
    });
    const second = computeWholesaleAllocation({ ...baseReq, requestedQuantity: 10, deliveryWindowDays: 14 }, [wsAfter]);
    expect(second.feasible).toBe(false);
    expect(second.allocatedQuantity).toBe(3);
    expect(second.capacityShortfall).toBe(7);
  });

  it("10. restores full capacity when a cancelled order releases its reservation", () => {
    const bookedSlot = { weekStartDate: "2026-04-06", totalUnits: 15, committedUnits: 12, eligibleProductionDays: 6 };
    const beforeCancel = computeWholesaleAllocation(
      { ...baseReq, requestedQuantity: 12, deliveryWindowDays: 14 },
      [makeWorkshop({ weeklySlots: [bookedSlot] })]
    );
    expect(beforeCancel.feasible).toBe(false);

    // Release 12 reserved units on cancellation
    const restoredSlot = { ...bookedSlot, committedUnits: bookedSlot.committedUnits - 12 };
    const afterCancel = computeWholesaleAllocation(
      { ...baseReq, requestedQuantity: 12, deliveryWindowDays: 14 },
      [makeWorkshop({ weeklySlots: [restoredSlot] })]
    );
    expect(afterCancel.feasible).toBe(true);
    expect(afterCancel.allocatedQuantity).toBe(12);
    expect(afterCancel.capacityShortfall).toBe(0);
  });
});
