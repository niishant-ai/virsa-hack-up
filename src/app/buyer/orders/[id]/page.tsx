import Link from "next/link";
import { notFound } from "next/navigation";
import { eq, desc } from "drizzle-orm";
import { ArrowLeft, FileText, Globe, CheckCircle2 } from "lucide-react";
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

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <Link href="/buyer/orders" className="inline-flex items-center gap-1.5 text-sm text-forest hover:underline">
        <ArrowLeft className="w-4 h-4" /> Back to Orders
      </Link>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-brass">{order.orderNumber}</p>
          <h1 className="font-editorial text-4xl text-forest">
            {order.orderType === "WHOLESALE" ? "Distributed Wholesale Order" : "Retail Craft Order"}
          </h1>
          <p className="text-sm text-subdued">
            Shipping to {buyer?.name ?? "Buyer"}, {order.shippingCity}, {order.destinationCountry}
          </p>
        </div>
        <div className="text-right">
          <span className="inline-block px-3 py-1 rounded-sm bg-forest text-ivory text-xs font-medium">
            {order.status.replace(/_/g, " ")}
          </span>
          <p className="text-lg font-semibold text-forest tabular-nums mt-1">
            {formatInr(order.totalPaise)} ({formatIndicativeCurrency(order.totalPaise, "USD")})
          </p>
        </div>
      </div>

      <BuyerNav activeHref="/buyer/orders" />

      <div className="p-6 rounded-md bg-white border border-hairline space-y-3">
        <h2 className="font-editorial text-2xl text-forest">Supply Chain Stage</h2>
        <div className="grid grid-cols-3 sm:grid-cols-9 gap-2">
          {STAGES.map((st, idx) => {
            const done = stageIndex >= idx;
            return (
              <div
                key={st}
                className={`p-2 rounded-sm border text-center ${
                  done
                    ? "bg-forest/10 border-forest/40 text-forest font-medium"
                    : "bg-ivory border-hairline text-subdued"
                }`}
              >
                <p className="text-[10px] leading-tight">{st.replace(/_/g, " ")}</p>
              </div>
            );
          })}
        </div>
      </div>

      {allocs.length > 0 ? (
        <div className="p-6 rounded-md bg-white border border-hairline space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-editorial text-2xl text-forest">Multi-Workshop Fulfilment</h2>
            <p className="text-xs font-medium text-forest tabular-nums">
              {totalCompleted} completed · {totalQc} in QC · {totalInProd} in production (of {totalAssigned} pcs)
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {allocs.map(({ alloc, workshop }) => {
              const qty = alloc.acceptedQuantity || alloc.proposedQuantity;
              return (
                <div key={alloc.id} className="p-4 rounded-sm bg-ivory border border-hairline space-y-1.5">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-charcoal text-sm">{workshop?.name ?? alloc.workshopId}</p>
                    <span className="text-xs text-brass font-medium">{alloc.status}</span>
                  </div>
                  <p className="text-xs text-subdued">{workshop?.locality}</p>
                  <p className="text-xs text-forest tabular-nums">
                    {alloc.completedUnits}/{qty} completed · {alloc.qualityCheckUnits} QC · {alloc.inProductionUnits} active
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-md bg-white border border-hairline space-y-3">
          <h2 className="font-editorial text-2xl text-forest">Line Items</h2>
          <div className="divide-y divide-hairline">
            {items.map(({ item, product }) => (
              <div key={item.id} className="py-3 flex items-center justify-between gap-2 text-sm">
                <div>
                  <p className="font-medium text-charcoal">{product?.name ?? item.productName}</p>
                  <p className="text-xs text-subdued">
                    Qty {item.quantity} × {formatInr(item.unitPricePaise)}
                  </p>
                </div>
                <p className="font-semibold text-forest tabular-nums">
                  {formatInr(item.quantity * item.unitPricePaise)}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 rounded-md bg-linen border border-hairline space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-2xl text-forest flex items-center gap-2">
              <FileText className="w-5 h-5 text-brass" /> Export Commercial Invoice
            </h2>
            <span className="text-[11px] px-2 py-0.5 rounded-sm bg-white border border-hairline text-subdued">
              Preview
            </span>
          </div>
          <div className="text-xs space-y-1.5 text-charcoal">
            <p><span className="text-subdued">Exporter of Record:</span> TAANA Cooperative Dispatch Hub, Lucknow, UP, India</p>
            <p><span className="text-subdued">Consignee:</span> {buyer?.name ?? "Buyer"} ({order.shippingCity}, {order.destinationCountry})</p>
            <p><span className="text-subdued">HSN Reference:</span> 6206.30 (Handcrafted Cotton Apparel — Illustrative)</p>
            <p><span className="text-subdued">Incoterms:</span> DAP {order.shippingCity}</p>
            <p><span className="text-subdued">Settlement Mode:</span> {order.isSimulatedCheckout ? "Demo Simulated Checkout (No Real Charge)" : "Connected Settlement"}</p>
            <p className="pt-2 font-semibold text-forest flex items-center gap-1.5">
              <Globe className="w-4 h-4" /> Total Declared Value: {formatInr(order.totalPaise)} ({formatIndicativeCurrency(order.totalPaise, "USD")})
            </p>
          </div>
        </div>
      </div>

      <div className="p-6 rounded-md bg-white border border-hairline space-y-4">
        <h2 className="font-editorial text-2xl text-forest">Dispatch & Production Timeline</h2>
        {updates.length === 0 ? (
          <p className="text-sm text-subdued">Order confirmed; awaiting first workshop milestone.</p>
        ) : (
          <ol className="space-y-3 border-l border-hairline pl-5">
            {updates.map((u) => (
              <li key={u.id} className="relative space-y-0.5">
                <CheckCircle2 className="w-4 h-4 text-forest bg-white absolute -left-[29px] top-0.5" />
                <p className="text-sm font-medium text-charcoal">
                  {u.newStage.replace(/_/g, " ")} · {u.actorName}
                </p>
                <p className="text-sm text-subdued">{u.notes}</p>
                <p className="text-xs text-subdued">{new Date(u.createdAt).toLocaleString("en-IN")}</p>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
