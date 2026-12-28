import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { db, wholesaleRequests, orderAllocations, workshops } from "@/db";
import { formatInr } from "@/lib/utils";
import { BuyerNav } from "@/components/buyer/BuyerNav";

export const dynamic = "force-dynamic";

export default async function BuyerQuoteDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const [quote] = await db
    .select()
    .from(wholesaleRequests)
    .where(eq(wholesaleRequests.id, params.id))
    .limit(1);
  if (!quote) notFound();

  const allocs = await db
    .select({ alloc: orderAllocations, workshop: workshops })
    .from(orderAllocations)
    .leftJoin(workshops, eq(orderAllocations.workshopId, workshops.id))
    .where(eq(orderAllocations.wholesaleRequestId, quote.id));

  const totalAllocated = allocs.reduce((s, r) => s + r.alloc.proposedQuantity, 0);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <Link href="/buyer/quotes" className="inline-flex items-center gap-1.5 text-sm text-forest hover:underline">
        <ArrowLeft className="w-4 h-4" /> Back to Quotes
      </Link>

      <div>
        <p className="font-mono text-xs text-brass">{quote.referenceCode}</p>
        <h1 className="font-editorial text-4xl text-forest">{quote.title}</h1>
        <p className="text-sm text-subdued">
          {quote.requestedQuantity} pcs requested · Required by {quote.targetDeliveryDate} · Max{" "}
          {formatInr(quote.maxUnitBudgetPaise)}/unit
        </p>
      </div>

      <BuyerNav activeHref="/buyer/quotes" />

      <div className="p-6 rounded-md bg-white border border-hairline space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-editorial text-2xl text-forest">Workshop Allocation Plan</h2>
          <span className="text-xs px-2.5 py-1 rounded-sm bg-linen text-forest font-medium">
            {totalAllocated}/{quote.requestedQuantity} pcs allocated
          </span>
        </div>

        {quote.allocationExplanation ? (
          <p className="text-sm text-subdued bg-ivory p-4 rounded-sm border border-hairline">
            {quote.allocationExplanation}
          </p>
        ) : null}

        <div className="divide-y divide-hairline">
          {allocs.map(({ alloc, workshop }) => (
            <div key={alloc.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
              <div>
                <p className="font-medium text-charcoal">{workshop?.name ?? alloc.workshopId}</p>
                <p className="text-xs text-subdued">
                  {workshop?.locality} · Est. ready {alloc.estimatedCompletionDate} · {alloc.status}
                </p>
              </div>
              <p className="font-semibold text-forest tabular-nums">
                {alloc.proposedQuantity} pcs × {formatInr(alloc.unitPricePaise)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
