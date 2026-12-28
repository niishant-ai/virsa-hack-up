import Link from "next/link";
import { eq, desc } from "drizzle-orm";
import { ArrowRight } from "lucide-react";
import { db, wholesaleRequests } from "@/db";
import { getSession } from "@/server/auth";
import { formatInr } from "@/lib/utils";
import { BuyerNav } from "@/components/buyer/BuyerNav";

export const dynamic = "force-dynamic";

export default async function BuyerQuotesPage() {
  const session = await getSession();
  const buyerId = session?.role === "BUYER" ? session.id : "usr_buyer_london";

  const rows = await db
    .select()
    .from(wholesaleRequests)
    .where(eq(wholesaleRequests.buyerId, buyerId))
    .orderBy(desc(wholesaleRequests.createdAt));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.12em] text-brass font-medium">WHOLESALE QUOTES</p>
          <h1 className="font-editorial text-4xl text-forest">Your Bulk Requests</h1>
        </div>
        <Link href="/wholesale" className="px-4 py-2.5 rounded-sm bg-forest text-ivory text-sm font-medium">
          New Wholesale Request
        </Link>
      </div>

      <BuyerNav activeHref="/buyer/quotes" />

      <div className="space-y-3">
        {rows.map((q) => (
          <div
            key={q.id}
            className="p-5 rounded-md bg-white border border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs px-2 py-0.5 rounded-sm bg-linen text-forest">
                  {q.referenceCode}
                </span>
                <span className="text-xs font-medium text-brass">{q.status}</span>
              </div>
              <p className="font-medium text-charcoal">{q.title}</p>
              <p className="text-xs text-subdued">
                {q.requestedQuantity} pcs · Budget cap {formatInr(q.maxUnitBudgetPaise)}/pc · Delivery by{" "}
                {q.targetDeliveryDate}
              </p>
            </div>
            <Link
              href={`/buyer/quotes/${q.id}`}
              className="px-4 py-2 rounded-sm border border-hairline text-forest text-xs font-medium inline-flex items-center gap-1 self-start sm:self-center"
            >
              Inspect Allocation <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
