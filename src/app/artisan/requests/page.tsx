import { eq, desc } from "drizzle-orm";
import { db, orderAllocations, wholesaleRequests, workshopMembers } from "@/db";
import { getSession, getLocaleFromCookie } from "@/server/auth";
import { ArtisanNav } from "@/components/artisan/ArtisanNav";
import { ArtisanRequestsClient } from "@/components/artisan/ArtisanRequestsClient";

export const dynamic = "force-dynamic";

export default async function ArtisanRequestsPage() {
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

  const rows = await db
    .select({
      allocation: orderAllocations,
      request: wholesaleRequests,
    })
    .from(orderAllocations)
    .innerJoin(wholesaleRequests, eq(orderAllocations.wholesaleRequestId, wholesaleRequests.id))
    .where(eq(orderAllocations.workshopId, workshopId))
    .orderBy(desc(orderAllocations.createdAt));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <h1 className="font-editorial text-4xl text-forest">
        {locale === "hi" ? "नए थोक प्रस्ताव" : "New Wholesale Requests"}
      </h1>
      <ArtisanNav locale={locale} activeHref="/artisan/requests" />
      <ArtisanRequestsClient
        items={rows.map((r) => ({
          id: r.allocation.id,
          requestCode: r.request.referenceCode,
          title: r.request.title,
          buyerOrganization: r.request.buyerOrganization,
          proposedQuantity: r.allocation.proposedQuantity,
          unitPricePaise: r.allocation.unitPricePaise,
          estimatedCompletionDate: r.allocation.estimatedCompletionDate,
          status: r.allocation.status,
          capacityReserved: r.allocation.capacityReserved,
        }))}
        locale={locale}
      />
    </div>
  );
}
