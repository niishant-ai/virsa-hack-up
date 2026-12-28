import Link from "next/link";
import { eq } from "drizzle-orm";
import { db, workshops, artisans, workshopMembers } from "@/db";
import { getSession, getLocaleFromCookie } from "@/server/auth";
import { ArtisanNav } from "@/components/artisan/ArtisanNav";
import { TrustBadge } from "@/components/ui/TrustBadge";

export const dynamic = "force-dynamic";

export default async function ArtisanProfilePage() {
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
  const makerRows = await db
    .select()
    .from(artisans)
    .where(eq(artisans.workshopId, workshopId));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="space-y-1">
        <p className="text-xs tracking-[0.12em] text-brass font-medium">
          {locale === "hi" ? "कार्यशाला प्रोफ़ाइल" : "WORKSHOP PROFILE"}
        </p>
        <h1 className="font-editorial text-4xl text-forest">
          {locale === "hi" ? ws?.nameHi || ws?.name : ws?.name}
        </h1>
      </div>

      <ArtisanNav locale={locale} activeHref="/artisan/profile" />

      {ws ? (
        <div className="p-6 rounded-md bg-white border border-hairline space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-editorial text-2xl text-forest">
              {locale === "hi" ? "सार्वजनिक परिचय" : "Public Workshop Identity"}
            </h2>
            <TrustBadge status={ws.verificationStatus} />
          </div>
          <p className="text-sm text-charcoal leading-relaxed">{ws.story}</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 border-t border-hairline text-sm">
            <div>
              <p className="text-xs text-subdued">Locality</p>
              <p className="font-medium text-charcoal">{ws.locality}</p>
            </div>
            <div>
              <p className="text-xs text-subdued">Quality Tier</p>
              <p className="font-medium text-charcoal">{ws.qualityTier}</p>
            </div>
            <div>
              <p className="text-xs text-subdued">Finishing Buffer</p>
              <p className="font-medium text-charcoal">{ws.finishingBufferDays} days</p>
            </div>
            <div>
              <p className="text-xs text-subdued">Weekly Capacity</p>
              <p className="font-medium text-charcoal">{ws.weeklyCapacityUnits} pcs / wk</p>
            </div>
          </div>
          <p className="text-xs text-subdued bg-linen p-3 rounded-sm">
            Privacy Guarantee: Private residential addresses, phone numbers, and KYC records are
            stored strictly outside public Craft Passport QR routes.
          </p>
        </div>
      ) : null}

      <div className="space-y-3">
        <h2 className="font-editorial text-2xl text-forest">
          {locale === "hi" ? "पंजीकृत कारीगर" : "Registered Makers"}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {makerRows.map((a) => (
            <Link
              key={a.id}
              href={`/artisans/${a.slug}`}
              className="p-5 rounded-md bg-white border border-hairline hover:border-forest/40 block space-y-1"
            >
              <p className="font-medium text-charcoal">{a.consentedPublicName}</p>
              <p className="text-xs text-brass">{a.craftSpecialty}</p>
              <p className="text-xs text-subdued">{a.yearsOfExperience} years experience</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
