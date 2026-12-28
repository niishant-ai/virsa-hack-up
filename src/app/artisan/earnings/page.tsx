import { eq } from "drizzle-orm";
import { db, orderAllocations, workshops, workshopMembers } from "@/db";
import { getSession, getLocaleFromCookie } from "@/server/auth";
import { formatInr } from "@/lib/utils";
import { ArtisanNav } from "@/components/artisan/ArtisanNav";

export const dynamic = "force-dynamic";

export default async function ArtisanEarningsPage() {
  const session = await getSession();
  const locale = getLocaleFromCookie();

  let workshopId = "ws_nazaakat";
  if (session?.role === "ARTISAN") {
    const [mem] = await db
      .select()
      .from(workshopMembers)
      .where(eq(workshopMembers.userId, session.id))
      .limit(1);
    if (mem) workshopId = mem.workshopId;
  }

  const [ws] = await db.select().from(workshops).where(eq(workshops.id, workshopId)).limit(1);
  const allocs = await db
    .select()
    .from(orderAllocations)
    .where(eq(orderAllocations.workshopId, workshopId));

  const confirmedPaise = allocs
    .filter((a) => a.status === "ACCEPTED" || a.status === "IN_PRODUCTION" || a.status === "COMPLETED")
    .reduce((sum, a) => sum + (a.acceptedQuantity || a.proposedQuantity) * a.unitPricePaise, 0);

  const completedPaise = allocs.reduce(
    (sum, a) => sum + a.completedUnits * a.unitPricePaise,
    0
  );

  const pendingOfferPaise = allocs
    .filter((a) => a.status === "PROPOSED")
    .reduce((sum, a) => sum + a.proposedQuantity * a.unitPricePaise, 0);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="space-y-1">
        <p className="text-xs tracking-[0.12em] text-brass font-medium">
          {locale === "hi" ? "आय विवरण" : "WORKSHOP EARNINGS"}
        </p>
        <h1 className="font-editorial text-4xl text-forest">
          {locale === "hi" ? "भुगतान और अनुमानित आय" : "Earnings & Payout Ledger"}
        </h1>
        <p className="text-sm text-subdued">{ws?.name}</p>
      </div>

      <ArtisanNav locale={locale} activeHref="/artisan/earnings" />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-md bg-white border border-hairline">
          <p className="text-xs text-subdued">{locale === "hi" ? "पूर्ण कार्य मूल्य" : "Earned (Completed Units)"}</p>
          <p className="text-3xl font-bold text-forest tabular-nums mt-1">{formatInr(completedPaise)}</p>
        </div>
        <div className="p-5 rounded-md bg-white border border-hairline">
          <p className="text-xs text-subdued">{locale === "hi" ? "स्वीकृत बैच मूल्य" : "Confirmed Pipeline"}</p>
          <p className="text-3xl font-bold text-charcoal tabular-nums mt-1">{formatInr(confirmedPaise)}</p>
        </div>
        <div className="p-5 rounded-md bg-white border border-hairline">
          <p className="text-xs text-subdued">{locale === "hi" ? "प्रतीक्षारत प्रस्ताव" : "Pending Offers"}</p>
          <p className="text-3xl font-bold text-brass tabular-nums mt-1">{formatInr(pendingOfferPaise)}</p>
        </div>
      </div>

      <div className="p-6 rounded-md bg-white border border-hairline space-y-3">
        <h2 className="font-editorial text-2xl text-forest">
          {locale === "hi" ? "बैच-वार विवरण" : "Allocation Breakdown"}
        </h2>
        <div className="divide-y divide-hairline">
          {allocs.map((a) => {
            const qty = a.acceptedQuantity || a.proposedQuantity;
            return (
              <div key={a.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                <div>
                  <p className="font-medium text-charcoal">
                    {qty} pcs × {formatInr(a.unitPricePaise)} ({a.status})
                  </p>
                  <p className="text-xs text-subdued">
                    {a.completedUnits} completed · Target {a.estimatedCompletionDate}
                  </p>
                </div>
                <p className="font-semibold text-forest tabular-nums">
                  {formatInr(qty * a.unitPricePaise)}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
