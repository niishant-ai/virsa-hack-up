import Link from "next/link";
import { eq, desc } from "drizzle-orm";
import { ArrowRight } from "lucide-react";
import { db, orderAllocations, orders, workshops, workshopMembers } from "@/db";
import { getSession, getLocaleFromCookie } from "@/server/auth";
import { formatInr } from "@/lib/utils";
import { ArtisanNav } from "@/components/artisan/ArtisanNav";

export const dynamic = "force-dynamic";

export default async function ArtisanOrdersPage() {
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
  const allocRows = await db
    .select({
      allocation: orderAllocations,
      order: orders,
    })
    .from(orderAllocations)
    .leftJoin(orders, eq(orderAllocations.orderId, orders.id))
    .where(eq(orderAllocations.workshopId, workshopId))
    .orderBy(desc(orderAllocations.updatedAt));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="space-y-1">
        <p className="text-xs tracking-[0.12em] text-brass font-medium">
          {locale === "hi" ? "कारीगर ऑर्डर" : "ARTISAN ORDERS"}
        </p>
        <h1 className="font-editorial text-4xl text-forest">
          {locale === "hi" ? "सक्रिय उत्पादन बैच" : "Assigned Production Batches"}
        </h1>
        <p className="text-sm text-subdued">{ws?.name}</p>
      </div>

      <ArtisanNav locale={locale} activeHref="/artisan/orders" />

      <div className="space-y-3">
        {allocRows.map(({ allocation, order }) => {
          const qty = allocation.acceptedQuantity || allocation.proposedQuantity;
          const pct = qty > 0 ? Math.round((allocation.completedUnits / qty) * 100) : 0;
          return (
            <div
              key={allocation.id}
              className="p-5 rounded-md bg-white border border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs px-2 py-0.5 rounded-sm bg-linen text-forest">
                    {order?.orderNumber ?? allocation.id}
                  </span>
                  <span className="text-xs font-medium text-brass">{allocation.status}</span>
                </div>
                <p className="font-medium text-charcoal">
                  {qty} {locale === "hi" ? "पीस" : "pieces"} ·{" "}
                  {formatInr(qty * allocation.unitPricePaise)}
                </p>
                <p className="text-xs text-subdued">
                  {locale === "hi" ? "पूर्ण" : "Completed"}: {allocation.completedUnits}/{qty} ({pct}%) ·{" "}
                  {locale === "hi" ? "लक्ष्य तिथि" : "Target"}: {allocation.estimatedCompletionDate}
                </p>
              </div>
              {order ? (
                <Link
                  href={`/artisan/orders/${order.id}`}
                  className="px-4 py-2.5 rounded-sm bg-forest text-ivory text-sm font-medium inline-flex items-center gap-1.5 self-start sm:self-center"
                >
                  {locale === "hi" ? "प्रगति अपडेट करें" : "Update Progress"}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <Link
                  href="/artisan/requests"
                  className="px-4 py-2.5 rounded-sm border border-hairline text-forest text-sm font-medium self-start sm:self-center"
                >
                  {locale === "hi" ? "प्रस्ताव देखें" : "Review Offer"}
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
