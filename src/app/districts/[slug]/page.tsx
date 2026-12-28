import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { MapPin, ArrowRight } from "lucide-react";
import { db, districts, workshops, products } from "@/db";
import { getLocaleFromCookie } from "@/server/auth";
import { TrustBadge } from "@/components/ui/TrustBadge";
import { ProductImageSlideshow } from "@/components/ui/ProductImageSlideshow";
import { VirsaProductCard } from "@/components/ui/VirsaProductCard";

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

  const workshopMap = new Map(districtWorkshops.map((w) => [w.id, w.name]));

  return (
    <div className="pb-16 space-y-14">
      {/* Editorial Hero Band */}
      <section className="virsa-pat p-brocade pt-4 sm:pt-8 pb-10">
        <div className="virsa-w grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-[11px] tracking-[0.16em] text-[#8a6532] font-semibold flex items-center gap-1.5 uppercase">
              <MapPin className="w-3.5 h-3.5" />
              {district.region} · ODOP Cluster
            </p>
            <h1 className="virsa-disp text-4xl sm:text-5xl lg:text-6xl text-[#2b251f] leading-[1.03]">
              {locale === "hi" ? district.nameHi : district.name} —{" "}
              <span className="text-[#8a6532]">
                {locale === "hi" ? district.odopProductHi : district.odopProduct}
              </span>
            </h1>
            <p className="text-sm sm:text-base text-[#6a6055] leading-relaxed max-w-[56ch]">
              {district.heritageStory}
            </p>
            {district.giNote && (
              <p className="text-xs text-[#6a6055] border-l-2 border-[#eaa92f] pl-3.5 py-1 bg-[#f3e9cf]/45 rounded-r-xl">
                {district.giNote}
              </p>
            )}
            <div className="pt-2">
              <Link href={`/marketplace?district=${district.slug}`} className="virsa-btn text-sm">
                Filter Marketplace by {district.name}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="bg-[#fffdf6] p-2.5 rounded-[28px] border border-[#ddcfa9]/80 shadow-[0_18px_48px_rgba(43,37,31,0.08)]">
              <ProductImageSlideshow
                primaryImage={district.heroImage}
                alt={district.name}
                intervalMs={4200}
                aspectClass="aspect-[4/3]"
                roundedClass="rounded-[20px]"
                showDots
              />
            </div>
          </div>
        </div>
      </section>

      {/* Workshops in District */}
      <section className="virsa-band py-12 px-4 sm:px-8">
        <div className="virsa-w space-y-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="virsa-disp text-2xl sm:text-4xl text-[#2b251f]">
              Registered Workshops in {district.name} ({districtWorkshops.length})
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {districtWorkshops.map((w) => (
              <div
                key={w.id}
                className="p-5 rounded-[24px] bg-[#fffdf6] border border-[#ddcfa9]/80 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="virsa-disp text-xl text-[#2b251f]">{w.name}</h3>
                    <p className="text-xs font-medium text-[#8a6532] mt-0.5">{w.locality}</p>
                  </div>
                  <TrustBadge status={w.verificationStatus} locale={locale} />
                </div>
                <p className="text-xs sm:text-sm text-[#6a6055] leading-relaxed">{w.story}</p>
                <div className="pt-2 border-t border-[#ddcfa9]/50 flex items-center justify-between text-xs text-[#6a6055] tabular-nums">
                  <span>
                    Weekly capacity:{" "}
                    <strong className="text-[#2b251f]">{w.weeklyCapacityUnits} pcs</strong>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#f3e9cf] text-[#2b251f] font-semibold">
                    {w.qualityTier}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* District Products — 2-Column Mobile Grid with Auto-Sliding Images & Add Button */}
      <section className="virsa-w space-y-6">
        <h2 className="virsa-disp text-2xl sm:text-4xl text-[#2b251f]">
          Pieces from {district.name} ({districtProducts.length})
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
          {districtProducts.map((p, idx) => (
            <VirsaProductCard
              key={p.id}
              locale={locale}
              intervalOffsetMs={idx}
              product={{
                id: p.id,
                slug: p.slug,
                name: p.name,
                nameHi: p.nameHi,
                primaryImage: p.primaryImage,
                districtName: district.name,
                workshopName: workshopMap.get(p.workshopId) || `${district.name} Workshop`,
                retailPricePaise: p.retailPricePaise,
                wholesalePricePaise: p.wholesalePricePaise,
                evidenceStatus: p.evidenceStatus,
                wholesaleAvailable: p.wholesaleAvailable,
              }}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
