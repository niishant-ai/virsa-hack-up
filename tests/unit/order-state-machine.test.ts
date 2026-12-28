import { describe, it, expect } from "vitest";
import { validateOrderTransition } from "@/lib/order-state-machine";

describe("Order lifecycle state machine & RBAC enforcement", () => {
  it("allows artisan to advance ACCEPTED -> IN_PRODUCTION -> QUALITY_CHECK", () => {
    expect(validateOrderTransition("ACCEPTED", "IN_PRODUCTION", "ARTISAN").ok).toBe(true);
    expect(validateOrderTransition("IN_PRODUCTION", "QUALITY_CHECK", "ARTISAN").ok).toBe(true);
  });

  it("blocks invalid stage skipping (REQUESTED -> DELIVERED)", () => {
    const res = validateOrderTransition("REQUESTED", "DELIVERED", "COOPERATIVE");
    expect(res.ok).toBe(false);
  });

  it("blocks buyer from marking an order DISPATCHED", () => {
    const res = validateOrderTransition("PACKED", "DISPATCHED", "BUYER");
    expect(res.ok).toBe(false);
  });

  it("allows cooperative to mark DISPATCHED -> DELIVERED and buyer to raise DISPUTED", () => {
    expect(validateOrderTransition("DISPATCHED", "DELIVERED", "COOPERATIVE").ok).toBe(true);
    expect(validateOrderTransition("DISPATCHED", "DISPUTED", "BUYER").ok).toBe(true);
  });
});
