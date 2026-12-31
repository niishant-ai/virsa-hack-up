# Capacity-Aware Wholesale Allocation Engine

![Wholesale Allocation Flow](diagrams/07-capacity-allocation-algorithm.png)

## Design Principle: Deterministic Math, Never LLM Arithmetic
All wholesale capacity matching, workshop splits, pricing totals, and delivery date calculations run in pure, unit-tested TypeScript (`src/lib/allocation-engine.ts`). Gemini AI is used strictly to interpret unstructured buyer prose into typed parameters and explain the computed plan in plain language.

## Algorithm Steps
1. **Eligibility Filtering:** Filters candidate workshops by `craftId`, supported material match, quality tier (`STANDARD <= PREMIUM <= HEIRLOOM`), and `unitPricePaise <= maxUnitBudgetPaise`. Ineligible workshops are recorded with explicit human-readable reasons.
2. **Effective Production Window:** For each eligible workshop, subtracts `finishingBufferDays` (washing, ironing, QC, packing) from the buyer's `deliveryWindowDays`.
3. **Uncommitted Weekly Capacity:** Iterates over `workshop_capacity` weekly slots falling within the effective window, summing `freeUnits = max(0, totalUnits - committedUnits)` prorated by `eligibleProductionDays` for partial boundary weeks.
4. **Deterministic Ranking:** Orders eligible workshops by verification tier (`INDEPENDENTLY_VERIFIED` > `COOPERATIVE_REVIEWED` > `SELF_DECLARED`), then lowest `unitPricePaise`, then earliest completion date.
5. **Multi-Workshop Split & Shortfall Detection:** Allocates units greedily across ranked workshops without ever exceeding any week's `freeUnits`. If `allocatedQuantity < requestedQuantity`, sets `feasible: false`, reports exact `capacityShortfall`, and scans forward weeks to compute `earliestFeasibleDate`.
6. **Transactional Reservation:** When an artisan accepts an allocation via `POST /api/allocations/[id]/respond`, `src/server/capacity-service.ts` increments `committed_units` and inserts `capacity_reservations` atomically, preventing double-booking. Order cancellation releases those exact slots.

![Distributed Order Fulfilment](diagrams/08-distributed-order-fulfilment.png)
