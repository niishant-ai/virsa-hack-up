import Link from "next/link";
import { notFound } from "next/navigation";
import { eq, desc } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { db, orders, orderAllocations, productionUpdates, workshopMembers } from "@/db";
import { getSession, getLocaleFromCookie } from "@/server/auth";
import { formatInr } from "@/lib/utils";
import { ArtisanNav } from "@/components/artisan/ArtisanNav";
import { ArtisanOrderActionClient } from "@/components/artisan/ArtisanOrderActionClient";

export const dynamic = "force-dynamic";

export default async function ArtisanOrderDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const session = await getSession();
  const locale = getLocaleFromCookie();

  const [order] = await db.select().from(orders).where(eq(orders.id, params.id)).limit(1);
  if (!order) notFound();

  let workshopId = "ws_nazaakat";
  if (session?.role === "ARTISAN") {
    const [mem] = await db
      .select()
      .from(workshopMembers)
      .where(eq(workshopMembers.userId, session.id))
      .limit(1);
    if (mem) workshopId = mem.workshopId;
  }

  const allocs = await db
    .select()
    .from(orderAllocations)
    .where(eq(orderAllocations.orderId, order.id));
  const myAlloc = allocs.find((a) => a.workshopId === workshopId) ?? allocs[0];

  const updates = await db
    .select()
    .from(productionUpdates)
    .where(eq(productionUpdates.orderId, order.id))
    .orderBy(desc(productionUpdates.createdAt));

  const targetUnits = myAlloc ? myAlloc.acceptedQuantity || myAlloc.proposedQuantity : 0;
  const remainingUnits = Math.max(0, targetUnits - (myAlloc?.completedUnits ?? 0));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <Link href="/artisan/orders" className="inline-flex items-center gap-1.5 text-sm text-forest hover:underline">
        <ArrowLeft className="w-4 h-4" />
        {locale === "hi" ? "सभी ऑर्डर पर वापस जाएं" : "Back to Orders"}
      </Link>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-brass">{order.orderNumber}</p>
          <h1 className="font-editorial text-4xl text-forest">
            {locale === "hi" ? "बैच उत्पादन विवरण" : "Workshop Batch Details"}
          </h1>
        </div>
        <div className="text-right">
          <p className="text-xs text-subdued">{locale === "hi" ? "वर्तमान चरण" : "Current Stage"}</p>
          <p className="text-sm font-semibold text-forest">{order.status.replace(/_/g, " ")}</p>
        </div>
      </div>

      <ArtisanNav locale={locale} activeHref="/artisan/orders" />

      {myAlloc ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-md bg-white border border-hairline">
            <p className="text-xs text-subdued">{locale === "hi" ? "कुल आवंटित" : "Assigned"}</p>
            <p className="text-2xl font-bold text-forest tabular-nums">{targetUnits}</p>
          </div>
          <div className="p-4 rounded-md bg-white border border-hairline">
            <p className="text-xs text-subdued">{locale === "hi" ? "पूर्ण" : "Completed"}</p>
            <p className="text-2xl font-bold text-forest tabular-nums">{myAlloc.completedUnits}</p>
          </div>
          <div className="p-4 rounded-md bg-white border border-hairline">
            <p className="text-xs text-subdued">{locale === "hi" ? "गुणवत्ता जांच" : "In QC"}</p>
            <p className="text-2xl font-bold text-brass tabular-nums">{myAlloc.qualityCheckUnits}</p>
          </div>
          <div className="p-4 rounded-md bg-white border border-hairline">
            <p className="text-xs text-subdued">{locale === "hi" ? "मूल्य" : "Batch Value"}</p>
            <p className="text-2xl font-bold text-charcoal tabular-nums">
              {formatInr(targetUnits * myAlloc.unitPricePaise)}
            </p>
          </div>
        </div>
      ) : null}

      <ArtisanOrderActionClient
        orderId={order.id}
        allocationId={myAlloc?.id}
        currentStage={order.status}
        remainingUnits={remainingUnits}
        locale={locale}
      />

      <div className="p-6 rounded-md bg-white border border-hairline space-y-4">
        <h2 className="font-editorial text-2xl text-forest">
          {locale === "hi" ? "उत्पादन इतिहास" : "Production Log"}
        </h2>
        {updates.length === 0 ? (
          <p className="text-sm text-subdued">No production events recorded yet.</p>
        ) : (
          <ol className="space-y-3 border-l border-hairline pl-5">
            {updates.map((u) => (
              <li key={u.id} className="relative space-y-0.5">
                <span className="absolute -left-[25px] top-1.5 w-2.5 h-2.5 rounded-full bg-forest" />
                <p className="text-sm font-medium text-charcoal">
                  {u.newStage.replace(/_/g, " ")} — {u.actorName}
                </p>
                <p className="text-sm text-subdued">{locale === "hi" && u.notesHi ? u.notesHi : u.notes}</p>
                <p className="text-xs text-subdued">
                  {new Date(u.createdAt).toLocaleString("en-IN")}
                </p>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
