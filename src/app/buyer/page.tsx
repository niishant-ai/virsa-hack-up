import Link from "next/link";
import { eq, desc } from "drizzle-orm";
import { ArrowRight, Bookmark, FileText, Package } from "lucide-react";
import { db, orders, wholesaleRequests, wishlists } from "@/db";
import { getSession } from "@/server/auth";
import { formatInr } from "@/lib/utils";
import { BuyerNav } from "@/components/buyer/BuyerNav";

export const dynamic = "force-dynamic";

export default async function BuyerOverviewPage() {
  const session = await getSession();
  const buyerId = session?.role === "BUYER" ? session.id : "usr_buyer_london";

  const [orderRows, quoteRows, savedRows] = await Promise.all([
    db.select().from(orders).where(eq(orders.buyerId, buyerId)).orderBy(desc(orders.createdAt)),
    db.select().from(wholesaleRequests).where(eq(wholesaleRequests.buyerId, buyerId)).orderBy(desc(wholesaleRequests.createdAt)),
    db.select().from(wishlists).where(eq(wishlists.userId, buyerId)),
  ]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="space-y-1">
        <p className="text-xs tracking-[0.12em] text-brass font-medium">BUYER WORKSPACE</p>
        <h1 className="font-editorial text-4xl text-forest">
          {session?.role === "BUYER" ? session.name : "Mayfair Botanical Atelier (Demo Preview)"}
        </h1>
        <p className="text-sm text-subdued">
          Track retail orders, multi-workshop wholesale allocations, and export invoices.
        </p>
      </div>

      <BuyerNav activeHref="/buyer" />

      {!session || session.role !== "BUYER" ? (
        <div className="p-4 rounded-sm bg-linen border border-hairline flex flex-wrap items-center justify-between gap-3 text-sm">
          <span>Previewing International Buyer Workspace. Sign in as Demo Buyer to place orders or submit wholesale requests.</span>
          <Link href="/demo" className="px-4 py-2 rounded-sm bg-forest text-ivory text-xs font-medium">
            Enter Demo Buyer
          </Link>
        </div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link href="/buyer/orders" className="p-5 rounded-md bg-white border border-hairline hover:border-forest/40 block space-y-1">
          <Package className="w-5 h-5 text-forest" />
          <p className="text-2xl font-bold text-forest tabular-nums pt-1">{orderRows.length}</p>
          <p className="text-sm font-medium text-charcoal">Active & Historical Orders</p>
        </Link>
        <Link href="/buyer/quotes" className="p-5 rounded-md bg-white border border-hairline hover:border-forest/40 block space-y-1">
          <FileText className="w-5 h-5 text-brass" />
          <p className="text-2xl font-bold text-forest tabular-nums pt-1">{quoteRows.length}</p>
          <p className="text-sm font-medium text-charcoal">Wholesale Allocation Quotes</p>
        </Link>
        <Link href="/buyer/saved" className="p-5 rounded-md bg-white border border-hairline hover:border-forest/40 block space-y-1">
          <Bookmark className="w-5 h-5 text-terracotta" />
          <p className="text-2xl font-bold text-forest tabular-nums pt-1">{savedRows.length}</p>
          <p className="text-sm font-medium text-charcoal">Saved Craft Pieces</p>
        </Link>
      </div>

      <div className="p-6 rounded-md bg-white border border-hairline space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-2xl text-forest">Recent Orders</h2>
          <Link href="/buyer/orders" className="text-xs font-medium text-forest inline-flex items-center gap-1 hover:underline">
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="divide-y divide-hairline">
          {orderRows.slice(0, 5).map((o) => (
            <Link
              key={o.id}
              href={`/buyer/orders/${o.id}`}
              className="py-3 flex flex-wrap items-center justify-between gap-2 hover:bg-ivory/60 px-2 -mx-2 rounded-sm"
            >
              <div>
                <p className="font-mono text-xs text-brass">{o.orderNumber}</p>
                <p className="text-sm font-medium text-charcoal">
                  {o.orderType} · {o.status.replace(/_/g, " ")}
                </p>
              </div>
              <p className="text-sm font-semibold text-forest tabular-nums">{formatInr(o.totalPaise)}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
