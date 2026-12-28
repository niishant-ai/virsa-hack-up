import { eq, isNull, desc, sql } from "drizzle-orm";
import { db, products, districts, workshops, craftPassports } from "@/db";
import { getLocaleFromCookie } from "@/server/auth";
import {
  VirsaHomeExperience,
  type HomeProductItem,
  type HomeDistrictItem,
} from "@/components/home/VirsaHomeExperience";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const locale = getLocaleFromCookie();

  const [rawProducts, allDistricts, countRows] = await Promise.all([
    db
      .select({
        id: products.id,
        slug: products.slug,
        name: products.name,
        nameHi: products.nameHi,
        primaryImage: products.primaryImage,
        retailPricePaise: products.retailPricePaise,
        wholesalePricePaise: products.wholesalePricePaise,
        evidenceStatus: products.evidenceStatus,
        workshopName: workshops.name,
        districtName: districts.name,
        passportPublicId: craftPassports.publicId,
      })
      .from(products)
      .innerJoin(districts, eq(products.districtId, districts.id))
      .innerJoin(workshops, eq(products.workshopId, workshops.id))
      .leftJoin(craftPassports, eq(craftPassports.productId, products.id))
      .where(isNull(products.deletedAt))
      .orderBy(desc(products.isFeatured), desc(products.createdAt))
      .limit(8),
    db.select().from(districts),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(products)
      .where(isNull(products.deletedAt)),
  ]);

  const featuredProducts: HomeProductItem[] = rawProducts.map((p) => ({
    id: p.id,
    slug: p.slug,
    titleEn: p.name,
    titleHi: p.nameHi,
    imageUrl: p.primaryImage,
    workshopName: p.workshopName,
    districtName: p.districtName,
    verificationState: p.evidenceStatus,
    retailPriceInr: Math.round(p.retailPricePaise / 100),
    wholesalePriceInr: Math.round(p.wholesalePricePaise / 100),
    passportPublicId: p.passportPublicId ?? null,
  }));

  const homeDistricts: HomeDistrictItem[] = allDistricts.map((d) => ({
    slug: d.slug,
    nameEn: d.name,
    nameHi: d.nameHi,
    primaryCraft: d.odopProduct,
    tagline: d.summary,
  }));

  const totalProductCount = countRows[0]?.count ?? featuredProducts.length;

  return (
    <VirsaHomeExperience
      locale={locale}
      products={featuredProducts}
      districts={homeDistricts}
      totalProductCount={totalProductCount}
    />
  );
}
