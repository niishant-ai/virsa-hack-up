import Link from "next/link";
import { eq } from "drizzle-orm";
import { Download, ExternalLink } from "lucide-react";
import { db, craftPassports, products, workshops, workshopMembers } from "@/db";
import { getSession, getLocaleFromCookie } from "@/server/auth";
import { ArtisanNav } from "@/components/artisan/ArtisanNav";
import { TrustBadge } from "@/components/ui/TrustBadge";

export const dynamic = "force-dynamic";

export default async function ArtisanPassportsPage() {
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
  const rows = await db
    .select({
      passport: craftPassports,
      product: products,
    })
    .from(craftPassports)
    .leftJoin(products, eq(craftPassports.productId, products.id))
    .where(eq(craftPassports.workshopId, workshopId));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="space-y-1">
        <p className="text-xs tracking-[0.12em] text-brass font-medium">
          {locale === "hi" ? "क्राफ्ट पासपोर्ट और QR लेबल" : "CRAFT PASSPORTS & QR LABELS"}
        </p>
        <h1 className="font-editorial text-4xl text-forest">
          {locale === "hi" ? "उत्पाद प्रमाणन टैग" : "Workshop Craft Passports"}
        </h1>
        <p className="text-sm text-subdued">{ws?.name}</p>
      </div>

      <ArtisanNav locale={locale} activeHref="/artisan/passports" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {rows.map(({ passport, product }) => (
          <div key={passport.id} className="p-5 rounded-md bg-white border border-hairline space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono text-sm font-semibold text-forest">{passport.publicId}</p>
                <p className="text-sm font-medium text-charcoal mt-0.5">
                  {locale === "hi" && product?.nameHi ? product.nameHi : product?.name ?? "Handcrafted Lot"}
                </p>
              </div>
              <TrustBadge status={passport.trustStatus} />
            </div>

            <p className="text-xs text-subdued">
              {passport.materialSummary} ·{" "}
              {locale === "hi" ? "बनाने की तिथि" : "Crafted"}: {passport.productionDate}
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-hairline">
              <a
                href={`/api/passports/${passport.publicId}/qr?format=png`}
                download={`${passport.publicId}.png`}
                className="px-3 py-2 rounded-sm bg-forest text-ivory text-xs font-medium inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> PNG QR
              </a>
              <a
                href={`/api/passports/${passport.publicId}/qr?format=svg`}
                download={`${passport.publicId}.svg`}
                className="px-3 py-2 rounded-sm border border-hairline text-forest text-xs font-medium inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> SVG QR
              </a>
              <Link
                href={`/passport/${passport.publicId}`}
                className="px-3 py-2 rounded-sm border border-hairline text-charcoal text-xs font-medium inline-flex items-center gap-1.5 ml-auto"
              >
                {locale === "hi" ? "पासपोर्ट देखें" : "Open Passport"}
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
