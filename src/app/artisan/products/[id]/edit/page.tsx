import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, products } from "@/db";
import { getLocaleFromCookie } from "@/server/auth";
import { ArtisanNav } from "@/components/artisan/ArtisanNav";
import { EditProductClient } from "@/components/artisan/EditProductClient";

export const dynamic = "force-dynamic";

export default async function EditArtisanProductPage({
  params,
}: {
  params: { id: string };
}) {
  const locale = getLocaleFromCookie();
  const [product] = await db
    .select()
    .from(products)
    .where(eq(products.id, params.id))
    .limit(1);

  if (!product) notFound();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <h1 className="font-editorial text-4xl text-forest">
        {locale === "hi" ? "कीमत तय करें और स्टॉक अपडेट करें" : "Edit Product Pricing & Stock"}
      </h1>
      <ArtisanNav locale={locale} activeHref="/artisan/products" />
      <EditProductClient
        product={{
          id: product.id,
          name: product.name,
          nameHi: product.nameHi,
          retailPriceInr: Math.round(product.retailPricePaise / 100),
          wholesalePriceInr: Math.round(product.wholesalePricePaise / 100),
          stockQuantity: product.stockQuantity,
          productionLeadDays: product.productionLeadDays,
        }}
        locale={locale}
      />
    </div>
  );
}
