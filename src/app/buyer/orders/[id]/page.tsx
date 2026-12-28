import Link from "next/link";
import { notFound } from "next/navigation";
import { eq, desc } from "drizzle-orm";
import { ArrowLeft, Check, FileText, Globe, CheckCircle2 } from "lucide-react";
import {
  db,
  orders,
  orderItems,
  orderAllocations,
  workshops,
  productionUpdates,
  products,
  users,
} from "@/db";
import { formatInr, formatIndicativeCurrency } from "@/lib/utils";
import { BuyerNav } from "@/components/buyer/BuyerNav";

export const dynamic = "force-dynamic";

const STAGES = [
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

export default async function BuyerOrderDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const [order] = await db.select().from(orders).where(eq(orders.id, params.id)).limit(1);
  if (!order) notFound();

  const [[buyer], items, allocs, updates] = await Promise.all([
    db.select().from(users).where(eq(users.id, order.buyerId)).limit(1),
    db
      .select({ item: orderItems, product: products })
      .from(orderItems)
      .leftJoin(products, eq(orderItems.productId, products.id))
      .where(eq(orderItems.orderId, order.id)),
    db
      .select({ alloc: orderAllocations, workshop: workshops })
      .from(orderAllocations)
      .leftJoin(workshops, eq(orderAllocations.workshopId, workshops.id))
      .where(eq(orderAllocations.orderId, order.id)),
    db
      .select()
      .from(productionUpdates)
      .where(eq(productionUpdates.orderId, order.id))
      .orderBy(desc(productionUpdates.createdAt)),
  ]);

  const stageIndex = STAGES.indexOf(order.status);
  const totalAssigned = allocs.reduce(
    (s, r) => s + (r.alloc.acceptedQuantity || r.alloc.proposedQuantity),
    0
  );
  const totalCompleted = allocs.reduce((s, r) => s + r.alloc.completedUnits, 0);
  const totalQc = allocs.reduce((s, r) => s + r.alloc.qualityCheckUnits, 0);
  const totalInProd = allocs.reduce((s, r) => s + r.alloc.inProductionUnits, 0);
  const safeTotal = Math.max(totalAssigned, 1);
  const pctCompleted = Math.round((totalCompleted / safeTotal) * 100);
  const pctQc = Math.round((totalQc / safeTotal) * 100);
  const pctInProd = Math.max(0, 100 - pctCompleted - pctQc);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <Link
        href="/buyer/orders"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-forest hover:underline underline-offset-4"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Orders
      </Link>

      {/* Operational Order Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-hairline pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-semibold text-forest bg-forest/10 px-2 py-0.5 rounded-sm">
              {order.orderNumber}
            </span>
            <span className="inline-block px-2.5 py-0.5 rounded-sm bg-forest text-ivory text-[11px] font-medium">
              {order.status.replace(/_/g, " ")}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#2b251f]-deep">
            {order.orderType === "WHOLESALE" ? "Distributed Wholesale Order" : "Retail Craft Order"}
          </h1>
          <p className="text-sm text-subdued">
            Consignee: {buyer?.name ?? "Buyer"} · {order.shippingCity}, {order.destinationCountry}
          </p>
        </div>
        <div className="sm:text-right">
          <p className="text-[11px] uppercase tracking-[0.1em] text-subdued">Total Order Value</p>
          <p className="text-xl font-semibold text-forest-deep tabular-nums mt-0.5">
            {formatInr(order.totalPaise)}
          </p>
          <p className="text-xs text-subdued tabular-nums">
            {formatIndicativeCurrency(order.totalPaise, "USD")}
          </p>
        </div>
      </div>

      <BuyerNav activeHref="/buyer/orders" />

      {/* Connected 9-Stage Supply Chain Progress Rail */}
      <section className="p-5 sm:p-6 rounded-[24px] bg-[#fffdf6] border border-[#ddcfa9]/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[#2b251f]-deep">Supply Chain Stage</h2>
          <span className="text-xs text-subdued tabular-nums">
            Stage {Math.max(stageIndex + 1, 1)} of {STAGES.length}
          </span>
        </div>
        <div className="overflow-x-auto no-scrollbar pb-1">
          <ol className="flex items-start min-w-[680px]">
            {STAGES.map((st, idx) => {
              const done = stageIndex > idx;
              const current = stageIndex === idx;
              return (
                <li key={st} className="flex-1 flex flex-col items-center text-center relative">
                  {idx < STAGES.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={`absolute top-3 left-1/2 w-full h-[2px] ${
                        done ? "bg-forest" : "bg-hairline"
                      }`}
                    />
                  )}
                  <span
                    className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-semibold transition-colors ${
                      done
                        ? "bg-forest text-ivory"
                        : current
                          ? "bg-ivory text-forest border-2 border-forest ring-4 ring-forest/10"
                          : "bg-ivory text-subdued border border-hairline"
                    }`}
                  >
                    {done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                  </span>
                  <span
                    className={`mt-2 text-[10px] leading-tight px-1 ${
                      current
                        ? "font-semibold text-forest"
                        : done
                          ? "font-medium text-charcoal"
                          : "text-subdued"
                    }`}
                  >
                    {st.replace(/_/g, " ")}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Multi-Workshop Fulfilment with Aggregate + Per-Workshop Progress Bars */}
      {allocs.length > 0 ? (
        <section className="rounded-[24px] bg-[#fffdf6] border border-[#ddcfa9]/80 shadow-xs overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-hairline space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[#2b251f]-deep">Multi-Workshop Fulfilment</h2>
              <p className="text-xs font-medium text-forest tabular-nums">
                {totalCompleted} completed · {totalQc} in QC · {totalInProd} in production (of{" "}
                {totalAssigned} pcs)
              </p>
            </div>
            <div
              className="h-2.5 w-full rounded-full overflow-hidden bg-hairline flex"
              role="img"
              aria-label={`Aggregate fulfilment: ${totalCompleted} completed, ${totalQc} in QC, ${totalInProd} in production`}
            >
              <div style={{ width: `${pctCompleted}%` }} className="bg-forest h-full" />
              <div style={{ width: `${pctQc}%` }} className="bg-brass h-full" />
              <div style={{ width: `${pctInProd}%` }} className="bg-charcoal/35 h-full" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:gap-px bg-hairline">
            {allocs.map(({ alloc, workshop }) => {
              const qty = Math.max(alloc.acceptedQuantity || alloc.proposedQuantity, 1);
              const wDone = Math.round((alloc.completedUnits / qty) * 100);
              const wQc = Math.round((alloc.qualityCheckUnits / qty) * 100);
              const wAct = Math.max(0, 100 - wDone - wQc);
              return (
                <div key={alloc.id} className="p-4 sm:p-5 bg-white space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-charcoal text-sm">
                        {workshop?.name ?? alloc.workshopId}
                      </p>
                      <p className="text-xs text-subdued">{workshop?.locality}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded-sm bg-linen border border-hairline text-[11px] text-brass font-medium shrink-0">
                      {alloc.status.replace(/_/g, " ")}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full overflow-hidden bg-hairline flex">
                    <div style={{ width: `${wDone}%` }} className="bg-forest h-full" />
                    <div style={{ width: `${wQc}%` }} className="bg-brass h-full" />
                    <div style={{ width: `${wAct}%` }} className="bg-charcoal/35 h-full" />
                  </div>
                  <p className="text-xs text-forest tabular-nums">
                    {alloc.completedUnits}/{qty} completed · {alloc.qualityCheckUnits} QC ·{" "}
                    {alloc.inProductionUnits} active
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* Line Items + Export Commercial Invoice Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 sm:p-6 rounded-[24px] bg-[#fffdf6] border border-[#ddcfa9]/80 shadow-xs space-y-3">
          <h2 className="text-base font-semibold text-[#2b251f]-deep">Line Items</h2>
          <div className="divide-y divide-hairline">
            {items.map(({ item, product }) => (
              <div key={item.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                <div>
                  <p className="font-medium text-charcoal">{product?.name ?? item.productName}</p>
                  <p className="text-xs text-subdued tabular-nums">
                    Qty {item.quantity} × {formatInr(item.unitPricePaise)}
                  </p>
                </div>
                <p className="font-semibold text-forest-deep tabular-nums">
                  {formatInr(item.quantity * item.unitPricePaise)}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-md bg-linen/80 border border-hairline overflow-hidden flex flex-col justify-between">
          <div className="p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-hairline pb-3">
              <h2 className="text-base font-semibold text-[#2b251f]-deep flex items-center gap-2">
                <FileText className="w-4 h-4 text-brass" /> Export Commercial Invoice
              </h2>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-[20px] bg-[#fffdf6] border border-[#ddcfa9]/80 shadow-xs text-subdued">
                PREVIEW
              </span>
            </div>
            <dl className="divide-y divide-hairline text-xs">
              <div className="py-2 flex justify-between gap-4">
                <dt className="text-subdued shrink-0">Exporter of Record</dt>
                <dd className="text-charcoal text-right font-medium">
                  VIRSA Cooperative Dispatch Hub, Lucknow, UP, India
                </dd>
              </div>
              <div className="py-2 flex justify-between gap-4">
                <dt className="text-subdued shrink-0">Consignee</dt>
                <dd className="text-charcoal text-right">
                  {buyer?.name ?? "Buyer"} ({order.shippingCity}, {order.destinationCountry})
                </dd>
              </div>
              <div className="py-2 flex justify-between gap-4">
                <dt className="text-subdued shrink-0">HSN Reference</dt>
                <dd className="text-charcoal text-right font-mono">
                  6206.30 (Handcrafted Cotton Apparel)
                </dd>
              </div>
              <div className="py-2 flex justify-between gap-4">
                <dt className="text-subdued shrink-0">Incoterms</dt>
                <dd className="text-charcoal text-right font-medium">DAP {order.shippingCity}</dd>
              </div>
              <div className="py-2 flex justify-between gap-4">
                <dt className="text-subdued shrink-0">Settlement Mode</dt>
                <dd className="text-charcoal text-right">
                  {order.isSimulatedCheckout
                    ? "Demo Simulated Checkout (No Real Charge)"
                    : "Connected Settlement"}
                </dd>
              </div>
            </dl>
          </div>
          <div className="px-5 py-3.5 bg-white/80 border-t border-hairline flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-subdued flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-forest" /> Total Declared Value
            </span>
            <span className="font-semibold text-forest-deep tabular-nums">
              {formatInr(order.totalPaise)} ({formatIndicativeCurrency(order.totalPaise, "USD")})
            </span>
          </div>
        </div>
      </div>

      {/* Dispatch & Production Timeline */}
      <section className="p-5 sm:p-6 rounded-[24px] bg-[#fffdf6] border border-[#ddcfa9]/80 shadow-xs space-y-4">
        <h2 className="text-base font-semibold text-[#2b251f]-deep">Dispatch &amp; Production Timeline</h2>
        {updates.length === 0 ? (
          <p className="text-sm text-subdued">Order confirmed; awaiting first workshop milestone.</p>
        ) : (
          <ol className="space-y-4 border-l border-hairline pl-5 ml-2">
            {updates.map((u) => (
              <li key={u.id} className="relative space-y-0.5">
                <CheckCircle2 className="w-4 h-4 text-forest bg-white absolute -left-[29px] top-0.5" />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium text-charcoal">
                    {u.newStage.replace(/_/g, " ")} · {u.actorName}
                  </p>
                  <time className="text-xs text-subdued tabular-nums">
                    {new Date(u.createdAt).toLocaleString("en-IN")}
                  </time>
                </div>
                <p className="text-xs text-subdued leading-relaxed">{u.notes}</p>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
