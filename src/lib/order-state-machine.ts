export type OrderStatus =
  | "DRAFT"
  | "REQUESTED"
  | "UNDER_REVIEW"
  | "QUOTED"
  | "ACCEPTED"
  | "IN_PRODUCTION"
  | "QUALITY_CHECK"
  | "PACKED"
  | "DISPATCHED"
  | "DELIVERED"
  | "CANCELLED"
  | "DISPUTED";

export type UserRole = "BUYER" | "ARTISAN" | "COOPERATIVE" | "REVIEWER" | "ADMIN";

export const ORDER_STAGE_FLOW: OrderStatus[] = [
  "REQUESTED",
  "UNDER_REVIEW",
  "QUOTED",
  "ACCEPTED",
  "IN_PRODUCTION",
  "QUALITY_CHECK",
  "PACKED",
  "DISPATCHED",
  "DELIVERED",
];

const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  DRAFT: ["REQUESTED", "CANCELLED"],
  REQUESTED: ["UNDER_REVIEW", "ACCEPTED", "CANCELLED"],
  UNDER_REVIEW: ["QUOTED", "ACCEPTED", "CANCELLED"],
  QUOTED: ["ACCEPTED", "CANCELLED"],
  ACCEPTED: ["IN_PRODUCTION", "CANCELLED"],
  IN_PRODUCTION: ["QUALITY_CHECK", "DISPUTED", "CANCELLED"],
  QUALITY_CHECK: ["PACKED", "IN_PRODUCTION", "DISPUTED"],
  PACKED: ["DISPATCHED", "DISPUTED"],
  DISPATCHED: ["DELIVERED", "DISPUTED"],
  DELIVERED: ["DISPUTED"],
  CANCELLED: [],
  DISPUTED: ["IN_PRODUCTION", "QUALITY_CHECK", "CANCELLED", "DELIVERED"],
};

const ROLE_ALLOWED_TARGETS: Record<UserRole, OrderStatus[]> = {
  BUYER: ["REQUESTED", "ACCEPTED", "CANCELLED", "DISPUTED"],
  ARTISAN: ["IN_PRODUCTION", "QUALITY_CHECK", "PACKED", "DISPATCHED"],
  COOPERATIVE: [
    "UNDER_REVIEW",
    "QUOTED",
    "ACCEPTED",
    "IN_PRODUCTION",
    "QUALITY_CHECK",
    "PACKED",
    "DISPATCHED",
    "DELIVERED",
    "CANCELLED",
  ],
  REVIEWER: ["QUALITY_CHECK", "DISPUTED"],
  ADMIN: [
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
  ],
};

export function validateOrderTransition(
  current: OrderStatus,
  next: OrderStatus,
  role: UserRole
): { ok: true } | { ok: false; reason: string } {
  if (current === next) {
    return { ok: false, reason: `Order is already in stage ${current}.` };
  }
  const allowedTargets = ALLOWED_TRANSITIONS[current] ?? [];
  if (!allowedTargets.includes(next)) {
    return {
      ok: false,
      reason: `Invalid transition from ${current} to ${next}. Allowed next stages: ${allowedTargets.join(", ") || "none"}.`,
    };
  }
  const roleTargets = ROLE_ALLOWED_TARGETS[role] ?? [];
  if (!roleTargets.includes(next)) {
    return {
      ok: false,
      reason: `Role ${role} is not authorized to move an order to ${next}.`,
    };
  }
  return { ok: true };
}
