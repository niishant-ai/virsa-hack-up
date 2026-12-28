import { eq, asc } from "drizzle-orm";
import { db, workshopCapacity, workshops, workshopMembers } from "@/db";
import { getSession, getLocaleFromCookie } from "@/server/auth";
import { ArtisanNav } from "@/components/artisan/ArtisanNav";
import { ArtisanCapacityClient } from "@/components/artisan/ArtisanCapacityClient";

export const dynamic = "force-dynamic";

export default async function ArtisanCapacityPage() {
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
  const slots = await db
    .select()
    .from(workshopCapacity)
    .where(eq(workshopCapacity.workshopId, workshopId))
    .orderBy(asc(workshopCapacity.weekStartDate));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="space-y-1">
        <p className="text-xs tracking-[0.12em] text-brass font-medium">
          {locale === "hi" ? "साप्ताहिक उत्पादन क्षमता" : "WEEKLY PRODUCTION CAPACITY"}
        </p>
        <h1 className="font-editorial text-4xl text-forest">
          {locale === "hi" ? "क्षमता योजनाकार" : "Workshop Capacity Planner"}
        </h1>
        <p className="text-sm text-subdued">
          {ws?.name} —{" "}
          {locale === "hi"
            ? "थोक आवंटन इंजन केवल उपलब्ध और असुरक्षित क्षमता का उपयोग करता है।"
            : "The wholesale allocation engine books strictly against uncommitted weekly capacity."}
        </p>
      </div>

      <ArtisanNav locale={locale} activeHref="/artisan/capacity" />
      <ArtisanCapacityClient slots={slots} locale={locale} />
    </div>
  );
}
