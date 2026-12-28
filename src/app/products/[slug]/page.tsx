import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { QrCode, Calendar, MapPin, Layers } from "lucide-react";
import { db, products, districts, crafts, workshops, artisans, craftPassports } from "@/db";
import { getLocaleFromCookie } from "@/server/auth";
import { formatInr, formatIndicativeCurrency, addDaysIso, formatReadableDate } from "@/lib/utils";
import { TrustBadge } from "@/components/ui/TrustBadge";
import { ProductActions } from "@/components/marketplace/ProductActions";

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

  const [passport] = await db
    .select()
    .from(craftPassports)
    .where(eq(craftPassports.productId, row.product.id))
    .limit(1);

  const estDispatchIso = addDaysIso(
    new Date().toISOString().slice(0, 10),
    row.product.productionLeadDays + 2
  );

  return (
    <div className="max-w-editorial mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14">
      {/* Breadcrumb */}
      <nav className="text-xs text-subdued mb-6 flex flex-wrap items-center gap-2">
        <Link href="/marketplace" className="hover:text-forest">Marketplace</Link>
        <span>/</span>
        <Link href={`/districts/${row.district.slug}`} className="hover:text-forest">
          {row.district.name}
        </Link>
        <span>/</span>
        <span className="text-charcoal">{row.product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Large Editorial Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="overflow-hidden rounded-md border border-hairline bg-linen aspect-[3/4] group">
            <img
              src={row.product.primaryImage}
              alt={row.product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
          <p className="text-xs text-subdued">
            Illustrative craft photography · {row.craft.name}, {row.district.name}
          </p>
        </div>

        {/* Product Narrative & Actions */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-3 border-b border-hairline pb-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs tracking-[0.12em] text-brass font-medium">
                {row.district.name.toUpperCase()} · {row.craft.name.toUpperCase()}
              </span>
              <TrustBadge status={row.product.evidenceStatus} locale={locale} />
            </div>

            <h1 className="font-editorial text-4xl sm:text-5xl text-forest leading-[1.08]">
              {locale === "hi" ? row.product.nameHi : row.product.name}
            </h1>

            <p className="text-sm text-charcoal/80 leading-relaxed">
              {locale === "hi" ? row.product.storyHi : row.product.story}
            </p>
          </div>

          {/* Price Breakdown */}
          <div className="grid grid-cols-2 gap-4 p-4 rounded-sm bg-white border border-hairline">
            <div>
              <p className="text-xs text-subdued">Retail Piece Price</p>
              <p className="text-2xl font-semibold text-forest tabular-nums mt-0.5">
                {formatInr(row.product.retailPricePaise)}
              </p>
              <p className="text-[11px] text-subdued tabular-nums">
                Approx. {formatIndicativeCurrency(row.product.retailPricePaise, "GBP")} · indicative only
              </p>
            </div>
            <div className="border-l border-hairline pl-4">
              <p className="text-xs text-subdued">Wholesale Unit Price</p>
              <p className="text-2xl font-semibold text-charcoal tabular-nums mt-0.5">
                {formatInr(row.product.wholesalePricePaise)}
              </p>
              <p className="text-[11px] text-subdued tabular-nums">
                MOQ {row.product.minimumOrderQty} pcs · capacity-aware
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <ProductActions
            productId={row.product.id}
            productSlug={row.product.slug}
            wholesaleHref={`/wholesale?craft=${row.craft.id}&material=${encodeURIComponent(row.product.materials.split(" ")[0] || "Cotton")}`}
          />

          {/* Craft Passport Banner */}
          {passport && (
            <div className="p-4 rounded-sm bg-forest/5 border border-forest/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-forest flex items-center gap-1.5">
                  <QrCode className="w-4 h-4" />
                  Craft Passport Available · {passport.publicId}
                </p>
                <p className="text-xs text-subdued">
                  Inspect the workshop provenance timeline, evidence references, and downloadable QR tag.
                </p>
              </div>
              <Link
                href={`/passport/${passport.publicId}`}
                className="inline-flex items-center justify-center px-4 py-2 rounded-sm bg-forest text-ivory text-xs font-medium shrink-0 hover:bg-forest-deep"
              >
                View Craft Passport
              </Link>
            </div>
          )}

          {/* Specifications, Materials & Dispatch */}
          <div className="space-y-4 pt-2 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-3 border-y border-hairline">
              <div className="flex items-start gap-2.5">
                <Calendar className="w-4 h-4 text-brass mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-medium text-charcoal">Estimated Dispatch</p>
                  <p className="text-xs text-subdued">
                    {formatReadableDate(estDispatchIso, locale)} ({row.product.productionLeadDays} days hand production)
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Layers className="w-4 h-4 text-brass mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-medium text-charcoal">Stock & Availability</p>
                  <p className="text-xs text-subdued tabular-nums">
                    {row.product.stockQuantity} ready in workshop · Made-to-order wholesale available
                  </p>
                </div>
              </div>
            </div>

            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-xs font-medium text-subdued">Materials</dt>
                <dd className="text-charcoal mt-0.5">{row.product.materials}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-subdued">Dimensions</dt>
                <dd className="text-charcoal mt-0.5">{row.product.dimensions}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-subdued">Care Instructions</dt>
                <dd className="text-charcoal mt-0.5">{row.product.careInstructions}</dd>
              </div>
            </dl>

            {/* Workshop & Artisan Card */}
            <div className="p-5 rounded-sm bg-linen/70 border border-hairline space-y-2">
              <p className="text-xs tracking-[0.1em] text-brass font-medium flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                WORKSHOP PROFILE
              </p>
              <p className="font-medium text-forest">{row.workshop.name}</p>
              <p className="text-xs text-subdued">
                {row.workshop.locality} · Maker: {row.artisan.consentedPublicName}
              </p>
              <p className="text-xs text-charcoal/80 leading-relaxed">{row.workshop.story}</p>
              <Link
                href={`/artisans/${row.artisan.slug}`}
                className="inline-block text-xs font-medium text-forest underline underline-offset-4 pt-1"
              >
                Visit artisan profile
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
