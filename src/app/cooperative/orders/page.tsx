import Link from "next/link";
import { eq, desc } from "drizzle-orm";
import { db, orders, orderAllocations, workshops } from "@/db";
import { formatInr } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function CooperativeOrdersPage() {
  const [orderRows, allocRows, wsRows] = await Promise.all([
    db.select().from(orders).orderBy(desc(orders.createdAt)),
    db.select().from(orderAllocations),
    db.select().from(workshops),
  ]);

  const wsMap = new Map(wsRows.map((w) => [w.id, w.name]));

  return (
    <div className="max-w-editorial mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-6">
      <div className="flex items-center justify-between border-b border-hairline pb-4">
        <div>
          <p className="text-xs tracking-[0.14em] text-brass font-medium">COOPERATIVE WORKSPACE</p>
          <h1 className="font-editorial text-4xl text-forest">Distributed &amp; Cluster Orders</h1>
        </div>
        <Link href="/cooperative" className="text-xs font-medium text-forest underline">
          ← Back to Cooperative Hub
        </Link>
      </div>

      <div className="space-y-4">
        {orderRows.map((o) => {
          const allocs = allocRows.filter((a) => a.orderId === o.id);
          return (
            <div key={o.id} className="bg-white rounded-md border border-hairline p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-sm font-semibold text-forest">{o.orderNumber}</span>
                  <span className="ml-2 text-xs px-2 py-0.5 rounded-sm bg-linen text-forest font-medium">
                    {o.orderType}
                  </span>
                  <span className="ml-2 text-xs text-subdued">
                    {o.shippingCity}, {o.destinationCountry}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-forest tabular-nums">
                    {formatInr(o.merchandiseSubtotalPaise)}
                  </span>
                  <span className="px-2.5 py-1 rounded-sm bg-forest/10 text-forest text-xs font-medium">
                    {o.status}
                  </span>
                </div>
              </div>

              {allocs.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2 border-t border-hairline text-xs">
                  {allocs.map((a) => (
                    <div key={a.id} className="p-3 rounded-sm bg-ivory border border-hairline">
                      <p className="font-medium text-charcoal">{wsMap.get(a.workshopId)}</p>
                      <p className="text-subdued mt-1 tabular-nums">
                        Done: {a.completedUnits} · QC: {a.qualityCheckUnits} · Active: {a.inProductionUnits}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
