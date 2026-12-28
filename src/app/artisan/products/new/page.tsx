import { eq } from "drizzle-orm";
import { db, workshopMembers } from "@/db";
import { getSession, getLocaleFromCookie } from "@/server/auth";
import { ArtisanNav } from "@/components/artisan/ArtisanNav";
import { NewProductFormClient } from "@/components/artisan/NewProductFormClient";

export const dynamic = "force-dynamic";

export default async function NewArtisanProductPage() {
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

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <p className="text-xs tracking-[0.12em] text-brass font-medium">
          {locale === "hi" ? "नया उत्पाद · जेमिनी हिंदी सहायक" : "NEW PRODUCT · GEMINI HINDI ASSISTANT"}
        </p>
        <h1 className="font-editorial text-4xl text-forest mt-1">
          {locale === "hi" ? "नया शिल्प उत्पाद जोड़ें" : "Add a Handmade Product"}
        </h1>
      </div>

      <ArtisanNav locale={locale} activeHref="/artisan/products" />

      <NewProductFormClient workshopId={workshopId} locale={locale} />
    </div>
  );
}
