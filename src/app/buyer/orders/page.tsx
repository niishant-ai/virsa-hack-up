import Link from "next/link";
import { eq, desc } from "drizzle-orm";
import { ArrowRight } from "lucide-react";
import { db, orders } from "@/db";
import { getSession } from "@/server/auth";
import { formatInr } from "@/lib/utils";
import { BuyerNav } from "@/components/buyer/BuyerNav";

export const dynamic = "force-dynamic";

export default async function BuyerOrdersPage() {
  const session = await getSession();
  const buyerId = session?.role === "BUYER" ? session.id : "usr_buyer_london";

  const orderRows = await db
    .select()
    .from(orders)
    .where(eq(orders.buyerId, buyerId))
    .orderBy(desc(orders.createdAt));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <p className="text-xs tracking-[0.12em] text-brass font-medium">BUYER ORDERS</p>
        <h1 className="font-editorial text-4xl text-forest">Order & Dispatch Ledger</h1>
      </div>

      <BuyerNav activeHref="/buyer/orders" />

      <div className="space-y-3">
        {orderRows.map((o) => (
          <div
            key={o.id}
            className="p-5 rounded-md bg-white border border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs px-2 py-0.5 rounded-sm bg-linen text-forest">
                  {o.orderNumber}
                </span>
                <span className="text-xs font-medium text-brass">{o.orderType}</span>
                <span className="text-xs px-2 py-0.5 rounded-sm bg-forest/10 text-forest font-medium">
                  {o.status.replace(/_/g, " ")}
                </span>
              </div>
              <p className="text-sm text-subdued">
                Destination: {o.shippingCity}, {o.destinationCountry} ·{" "}
                {o.isSimulatedCheckout ? "Simulated Demo Checkout" : "Connected Settlement"}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <p className="text-base font-semibold text-forest tabular-nums">
                {formatInr(o.totalPaise)}
              </p>
              <Link
                href={`/buyer/orders/${o.id}`}
                className="px-4 py-2 rounded-sm bg-forest text-ivory text-xs font-medium inline-flex items-center gap-1"
              >
                Track Order <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
