import Link from "next/link";
import { eq } from "drizzle-orm";
import { db, wishlists, products } from "@/db";
import { getSession } from "@/server/auth";
import { formatInr } from "@/lib/utils";
import { BuyerNav } from "@/components/buyer/BuyerNav";

export const dynamic = "force-dynamic";

export default async function BuyerSavedPage() {
  const session = await getSession();
  const buyerId = session?.role === "BUYER" ? session.id : "usr_buyer_london";

  const rows = await db
    .select({ item: wishlists, product: products })
    .from(wishlists)
    .leftJoin(products, eq(wishlists.productId, products.id))
    .where(eq(wishlists.userId, buyerId));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <p className="text-xs tracking-[0.12em] text-brass font-medium">SAVED CRAFTS</p>
        <h1 className="font-editorial text-4xl text-forest">Curated Shortlist</h1>
      </div>

      <BuyerNav activeHref="/buyer/saved" />

      {rows.length === 0 ? (
        <div className="p-8 rounded-md bg-white border border-hairline text-center space-y-3">
          <p className="text-sm text-subdued">No saved crafts yet. Explore Uttar Pradesh collections to save pieces here.</p>
          <Link href="/marketplace" className="inline-block px-5 py-2.5 rounded-sm bg-forest text-ivory text-sm font-medium">
            Explore Marketplace
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {rows.map(({ item, product }) =>
            product ? (
              <Link
                key={item.id}
                href={`/products/${product.slug}`}
                className="rounded-md bg-white border border-hairline overflow-hidden hover:border-forest/40 block"
              >
                <div className="aspect-[4/3] bg-linen overflow-hidden">
                  <img src={product.primaryImage} alt={product.name} className="w-full h-full object-cover" />
                </div>
                <div className="p-4 space-y-1">
                  <p className="font-medium text-charcoal text-sm">{product.name}</p>
                  <p className="text-sm font-semibold text-forest tabular-nums">
                    {formatInr(product.retailPricePaise)}
                  </p>
                </div>
              </Link>
            ) : null
          )}
        </div>
      )}
    </div>
  );
}
