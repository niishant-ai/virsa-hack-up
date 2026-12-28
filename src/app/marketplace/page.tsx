import { eq, and, isNull, desc } from "drizzle-orm";
import { db, products, districts, crafts, workshops, artisans } from "@/db";
import { getLocaleFromCookie } from "@/server/auth";
import { MarketplaceClient } from "@/components/marketplace/MarketplaceClient";

export const dynamic = "force-dynamic";

export default async function MarketplacePage() {
  const locale = getLocaleFromCookie();

  const [productRows, districtRows, craftRows] = await Promise.all([
    db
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
      .where(and(eq(products.isPublished, true), isNull(products.deletedAt)))
      .orderBy(desc(products.isFeatured), desc(products.createdAt)),
    db.select().from(districts),
    db.select().from(crafts),
  ]);

  const items = productRows.map((r) => ({
    id: r.product.id,
    slug: r.product.slug,
    name: r.product.name,
    nameHi: r.product.nameHi,
    materials: r.product.materials,
    retailPricePaise: r.product.retailPricePaise,
    wholesalePricePaise: r.product.wholesalePricePaise,
    minimumOrderQty: r.product.minimumOrderQty,
    wholesaleAvailable: r.product.wholesaleAvailable,
    productionLeadDays: r.product.productionLeadDays,
    stockQuantity: r.product.stockQuantity,
    evidenceStatus: r.product.evidenceStatus,
    primaryImage: r.product.primaryImage,
    tags: r.product.tags,
    districtSlug: r.district.slug,
    districtName: r.district.name,
    craftSlug: r.craft.slug,
    craftName: r.craft.name,
    workshopName: r.workshop.name,
    artisanName: r.artisan.consentedPublicName,
  }));

  return (
    <div className="max-w-editorial mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14">
      <div className="max-w-2xl space-y-2 mb-8">
        <p className="text-xs tracking-[0.14em] text-[#8a6532] font-medium">
          VIRSA MARKETPLACE · UTTAR PRADESH ODOP
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl text-[#2b251f]">
          {locale === "hi" ? "हस्तनिर्मित संग्रह" : "Crafted across eight districts"}
        </h1>
        <p className="text-sm text-subdued">
          Browse retail and wholesale-ready pieces directly from verified Uttar Pradesh workshops.
        </p>
      </div>

      <MarketplaceClient
        initialItems={items}
        districts={districtRows.map((d) => ({ slug: d.slug, name: d.name }))}
        crafts={craftRows.map((c) => ({ slug: c.slug, name: c.name }))}
        locale={locale}
      />
    </div>
  );
}
