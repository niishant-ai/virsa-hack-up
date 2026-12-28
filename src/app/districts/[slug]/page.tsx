import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { MapPin, ArrowRight } from "lucide-react";
import { db, districts, workshops, products } from "@/db";
import { getLocaleFromCookie } from "@/server/auth";
import { formatInr } from "@/lib/utils";
import { TrustBadge } from "@/components/ui/TrustBadge";

export const dynamic = "force-dynamic";

export default async function DistrictDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const locale = getLocaleFromCookie();
  const [district] = await db
    .select()
    .from(districts)
    .where(eq(districts.slug, params.slug))
    .limit(1);

  if (!district) notFound();

  const [districtWorkshops, districtProducts] = await Promise.all([
    db.select().from(workshops).where(eq(workshops.districtId, district.id)),
    db.select().from(products).where(eq(products.districtId, district.id)),
  ]);

  return (
    <div className="max-w-editorial mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-4">
          <p className="text-xs tracking-[0.14em] text-brass font-medium flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            {district.region} · ODOP CLUSTER
          </p>
          <h1 className="font-editorial text-5xl text-forest">
            {locale === "hi" ? district.nameHi : district.name} —{" "}
            <span className="italic">
              {locale === "hi" ? district.odopProductHi : district.odopProduct}
            </span>
          </h1>
          <p className="text-base text-charcoal/80 leading-relaxed">
            {district.heritageStory}
          </p>
          {district.giNote && (
            <p className="text-xs text-subdued border-l-2 border-brass pl-3 py-1">
              {district.giNote}
            </p>
          )}
          <div className="pt-2">
            <Link
              href={`/marketplace?district=${district.slug}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-forest text-ivory text-sm font-medium hover:bg-forest-deep"
            >
              Filter Marketplace by {district.name} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-md border border-hairline aspect-[4/3] bg-linen">
            <img
              src={district.heroImage}
              alt={district.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Workshops in District */}
      <section className="space-y-4 pt-6 border-t border-hairline">
        <h2 className="font-editorial text-3xl text-forest">
          Registered Workshops in {district.name} ({districtWorkshops.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {districtWorkshops.map((w) => (
            <div
              key={w.id}
              className="p-5 rounded-md bg-white border border-hairline space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-medium text-forest">{w.name}</h3>
                  <p className="text-xs text-subdued">{w.locality}</p>
                </div>
                <TrustBadge status={w.verificationStatus} locale={locale} />
              </div>
              <p className="text-xs text-charcoal/80 leading-relaxed">{w.story}</p>
              <p className="text-xs text-subdued tabular-nums">
                Weekly capacity: {w.weeklyCapacityUnits} pcs · Quality tier: {w.qualityTier}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* District Products */}
      <section className="space-y-5 pt-6 border-t border-hairline">
        <h2 className="font-editorial text-3xl text-forest">
          Pieces from {district.name} ({districtProducts.length})
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {districtProducts.map((p) => (
            <Link key={p.id} href={`/products/${p.slug}`} className="group block space-y-2.5">
              <div className="overflow-hidden rounded-md border border-hairline bg-linen aspect-[3/4]">
                <img
                  src={p.primaryImage}
                  alt={p.name}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                />
              </div>
              <div className="flex items-start justify-between gap-2 pt-1">
                <h3 className="text-sm font-medium text-charcoal group-hover:text-forest">
                  {locale === "hi" ? p.nameHi : p.name}
                </h3>
                <span className="text-sm font-semibold text-forest tabular-nums">
                  {formatInr(p.retailPricePaise)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
