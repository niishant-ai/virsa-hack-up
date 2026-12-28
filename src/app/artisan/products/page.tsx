import Link from "next/link";
import { eq } from "drizzle-orm";
import { db, products, workshopMembers } from "@/db";
import { getSession, getLocaleFromCookie } from "@/server/auth";
import { formatInr } from "@/lib/utils";
import { ArtisanNav } from "@/components/artisan/ArtisanNav";
import { TrustBadge } from "@/components/ui/TrustBadge";

export const dynamic = "force-dynamic";

export default async function ArtisanProductsPage() {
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

  const rows = await db.select().from(products).where(eq(products.workshopId, workshopId));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-editorial text-4xl text-forest">
          {locale === "hi" ? "मेरे उत्पाद" : "My Products"}
        </h1>
        <Link
          href="/artisan/products/new"
          className="px-4 py-2.5 rounded-sm bg-terracotta text-white text-sm font-medium"
        >
          {locale === "hi" ? "+ नया उत्पाद जोड़ें" : "+ Add New Product"}
        </Link>
      </div>

      <ArtisanNav locale={locale} activeHref="/artisan/products" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {rows.map((p) => (
          <div
            key={p.id}
            className="bg-white rounded-md border border-hairline p-4 flex gap-4 items-start"
          >
            <img
              src={p.primaryImage}
              alt={p.name}
              className="w-20 h-24 object-cover rounded-sm border border-hairline bg-linen shrink-0"
            />
            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-medium text-charcoal text-sm leading-snug">
                  {locale === "hi" ? p.nameHi : p.name}
                </h2>
                <TrustBadge status={p.evidenceStatus} locale={locale} />
              </div>
              <p className="text-xs text-subdued tabular-nums">
                Retail: {formatInr(p.retailPricePaise)} · Wholesale: {formatInr(p.wholesalePricePaise)}
              </p>
              <p className="text-xs text-subdued tabular-nums">
                Stock: {p.stockQuantity} · Lead: {p.productionLeadDays} days
              </p>
              <div className="pt-1 flex gap-3 text-xs">
                <Link
                  href={`/artisan/products/${p.id}/edit`}
                  className="font-medium text-forest underline underline-offset-4"
                >
                  {locale === "hi" ? "कीमत व स्टॉक बदलें" : "Edit Price & Stock"}
                </Link>
                <Link
                  href={`/products/${p.slug}`}
                  className="text-subdued hover:text-forest"
                >
                  View Public Page
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
