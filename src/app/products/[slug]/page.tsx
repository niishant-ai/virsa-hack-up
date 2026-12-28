import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { QrCode, Calendar, MapPin, Layers, ArrowRight } from "lucide-react";
import {
  db,
  products,
  productImages,
  districts,
  crafts,
  workshops,
  artisans,
  craftPassports,
} from "@/db";
import { getLocaleFromCookie } from "@/server/auth";
import {
  formatInr,
  formatIndicativeCurrency,
  addDaysIso,
  formatReadableDate,
} from "@/lib/utils";
import { TrustBadge } from "@/components/ui/TrustBadge";
import { ProductActions } from "@/components/marketplace/ProductActions";
import { ProductImageSlideshow } from "@/components/ui/ProductImageSlideshow";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const locale = getLocaleFromCookie();

  const [row] = await db
    .select({
      product: products,
      district: districts,
      craft: crafts,
      workshop: workshops,
      artisan: artisans,
    })
    .from(products)
    .innerJoin(districts, eq(products.districtId, districts.id))
    .innerJoin(crafts, eq(products.craftId, crafts.id))
    .innerJoin(workshops, eq(products.workshopId, workshops.id))
    .innerJoin(artisans, eq(products.artisanId, artisans.id))
    .where(eq(products.slug, params.slug))
    .limit(1);

  if (!row) notFound();

  const [passportRows, extraImageRows] = await Promise.all([
    db
      .select()
      .from(craftPassports)
      .where(eq(craftPassports.productId, row.product.id))
      .limit(1),
    db
      .select()
      .from(productImages)
      .where(eq(productImages.productId, row.product.id)),
  ]);

  const passport = passportRows[0];
  const extraImages = extraImageRows.map((img) => img.url);

  const estDispatchIso = addDaysIso(
    new Date().toISOString().slice(0, 10),
    row.product.productionLeadDays + 2
  );

  return (
    <div className="virsa-pat p-booti pb-16">
      <div className="virsa-w pt-4 sm:pt-8">
        {/* Breadcrumb */}
        <nav className="text-xs text-[#6a6055] mb-5 flex flex-wrap items-center gap-2">
          <Link href="/marketplace" className="hover:text-[#2b251f] transition-colors">
            Marketplace
          </Link>
          <span>/</span>
          <Link
            href={`/districts/${row.district.slug}`}
            className="hover:text-[#2b251f] transition-colors"
          >
            {row.district.name}
          </Link>
          <span>/</span>
          <span className="text-[#2b251f] font-medium">{row.product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Compact Framed Auto-Sliding Gallery */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-3">
            <div className="bg-[#fffdf6] p-2.5 sm:p-3 rounded-[28px] border border-[#ddcfa9]/80 shadow-[0_16px_44px_rgba(43,37,31,0.08)]">
              <ProductImageSlideshow
                primaryImage={row.product.primaryImage}
                extraImages={extraImages}
                alt={row.product.name}
                intervalMs={3600}
                aspectClass="aspect-square"
                roundedClass="rounded-[20px]"
                showDots
                showControls
              />
            </div>
            <p className="text-[11px] text-[#6a6055] px-2">
              Curated craft views · {row.craft.name}, {row.district.name}
            </p>
          </div>

          {/* Editorial Product Narrative & Actions */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3 border-b border-[#ddcfa9] pb-6">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-[11px] tracking-[0.14em] text-[#8a6532] font-semibold uppercase">
                  {row.district.name} · {row.craft.name}
                </span>
                <TrustBadge status={row.product.evidenceStatus} locale={locale} />
              </div>

              <h1 className="virsa-disp text-3xl sm:text-5xl text-[#2b251f] leading-[1.05]">
                {locale === "hi" ? row.product.nameHi : row.product.name}
              </h1>

              <p className="text-sm sm:text-base text-[#6a6055] leading-relaxed max-w-[58ch]">
                {locale === "hi" ? row.product.storyHi : row.product.story}
              </p>
            </div>

            {/* Price Breakdown Card */}
            <div className="grid grid-cols-2 gap-4 p-5 rounded-[24px] bg-[#fffdf6] border border-[#ddcfa9]/80 shadow-xs">
              <div>
                <p className="text-xs font-medium text-[#6a6055]">Retail Piece Price</p>
                <p className="virsa-disp text-2xl sm:text-3xl text-[#2b251f] tabular-nums mt-1">
                  {formatInr(row.product.retailPricePaise)}
                </p>
                <p className="text-[11px] text-[#6a6055] tabular-nums mt-0.5">
                  Approx. {formatIndicativeCurrency(row.product.retailPricePaise, "GBP")} · indicative
                </p>
              </div>
              <div className="border-l border-[#ddcfa9]/70 pl-4">
                <p className="text-xs font-medium text-[#6a6055]">Wholesale Unit Price</p>
                <p className="virsa-disp text-2xl sm:text-3xl text-[#8a6532] tabular-nums mt-1">
                  {formatInr(row.product.wholesalePricePaise)}
                </p>
                <p className="text-[11px] text-[#6a6055] tabular-nums mt-0.5">
                  MOQ {row.product.minimumOrderQty} pcs · capacity-aware
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <ProductActions
              productId={row.product.id}
              productSlug={row.product.slug}
              wholesaleHref={`/wholesale?craft=${row.craft.id}&material=${encodeURIComponent(
                row.product.materials.split(" ")[0] || "Cotton"
              )}`}
            />

            {/* Forest-Green VIRSA Craft Passport Card */}
            {passport && (
              <div className="rounded-[24px] bg-[#14594a] text-[#fffdf6] p-5 sm:p-6 shadow-[0_20px_48px_rgba(20,89,74,0.22)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#eaa92f] flex items-center gap-1.5">
                    <QrCode className="w-3.5 h-3.5" />
                    Craft Passport · {passport.publicId}
                  </p>
                  <p className="text-xs sm:text-sm text-[#e0ede5] leading-relaxed max-w-md">
                    Inspect the signed workshop provenance timeline, audit references, and scannable QR tag.
                  </p>
                </div>
                <Link
                  href={`/passport/${passport.publicId}`}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-[#fffdf6] text-[#2b251f] hover:bg-[#eaa92f] text-xs font-semibold shrink-0 transition-colors"
                >
                  View Craft Passport
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}

            {/* Specifications, Materials & Dispatch */}
            <div className="rounded-[24px] bg-[#fffdf6] border border-[#ddcfa9]/80 p-5 sm:p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-[#ddcfa9]/60">
                <div className="flex items-start gap-2.5">
                  <Calendar className="w-4 h-4 text-[#8a6532] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-[#2b251f]">Estimated Dispatch</p>
                    <p className="text-xs text-[#6a6055] mt-0.5">
                      {formatReadableDate(estDispatchIso, locale)} ({row.product.productionLeadDays} days handwork)
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Layers className="w-4 h-4 text-[#8a6532] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-[#2b251f]">Stock &amp; Availability</p>
                    <p className="text-xs text-[#6a6055] tabular-nums mt-0.5">
                      {row.product.stockQuantity} ready in workshop · Wholesale available
                    </p>
                  </div>
                </div>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#8a6532]">
                    Materials
                  </dt>
                  <dd className="text-[#2b251f] mt-1 text-xs sm:text-sm">{row.product.materials}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#8a6532]">
                    Dimensions
                  </dt>
                  <dd className="text-[#2b251f] mt-1 text-xs sm:text-sm">{row.product.dimensions}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#8a6532]">
                    Care Instructions
                  </dt>
                  <dd className="text-[#2b251f] mt-1 text-xs sm:text-sm">
                    {row.product.careInstructions}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Warm Butter Workshop & Artisan Card */}
            <div className="p-5 sm:p-6 rounded-[24px] bg-[#f3e9cf] border border-[#ddcfa9] space-y-2.5">
              <p className="text-[11px] tracking-[0.14em] text-[#8a6532] font-semibold flex items-center gap-1.5 uppercase">
                <MapPin className="w-3.5 h-3.5" />
                Workshop Profile
              </p>
              <p className="virsa-disp text-xl text-[#2b251f]">{row.workshop.name}</p>
              <p className="text-xs text-[#6a6055] font-medium">
                {row.workshop.locality} · Maker: {row.artisan.consentedPublicName}
              </p>
              <p className="text-xs sm:text-sm text-[#2b251f]/80 leading-relaxed">
                {row.workshop.story}
              </p>
              <Link
                href={`/artisans/${row.artisan.slug}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2b251f] underline decoration-[#eaa92f] decoration-2 underline-offset-4 pt-1 hover:text-[#14594a]"
              >
                Visit artisan profile
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
