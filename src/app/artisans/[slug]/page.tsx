import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, artisans, workshops, districts, products } from "@/db";
import { getLocaleFromCookie } from "@/server/auth";
import { formatInr } from "@/lib/utils";
import { TrustBadge } from "@/components/ui/TrustBadge";

export const dynamic = "force-dynamic";

export default async function ArtisanProfilePage({
  params,
}: {
  params: { slug: string };
}) {
  const locale = getLocaleFromCookie();

  const [row] = await db
    .select({
      artisan: artisans,
      workshop: workshops,
      district: districts,
    })
    .from(artisans)
    .innerJoin(workshops, eq(artisans.workshopId, workshops.id))
    .innerJoin(districts, eq(workshops.districtId, districts.id))
    .where(eq(artisans.slug, params.slug))
    .limit(1);

  if (!row) notFound();

  const craftedProducts = await db
    .select()
    .from(products)
    .where(eq(products.artisanId, row.artisan.id));

  const otherArtisans = await db.select().from(artisans).limit(6);

  return (
    <div className="max-w-editorial mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-md border border-hairline bg-linen aspect-[4/3]">
            <img
              src={row.artisan.portraitImage}
              alt={row.artisan.consentedPublicName}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs tracking-[0.14em] text-brass font-medium">
              {row.district.name.toUpperCase()} · {row.workshop.locality.toUpperCase()}
            </span>
            <TrustBadge status={row.workshop.verificationStatus} locale={locale} />
          </div>
          <h1 className="font-editorial text-5xl text-forest">
            {locale === "hi"
              ? row.artisan.consentedPublicNameHi
              : row.artisan.consentedPublicName}
          </h1>
          <p className="text-sm font-medium text-charcoal">
            {row.artisan.craftSpecialty} · {row.artisan.yearsOfExperience} years of experience ·{" "}
            {row.workshop.name}
          </p>
          <p className="text-base text-charcoal/80 leading-relaxed max-w-2xl">
            {locale === "hi" ? row.artisan.bioHi : row.artisan.bio}
          </p>
          <p className="text-xs text-subdued">
            Public profile shows consented maker name and locality only. Private addresses and phone numbers are strictly withheld. Sample demonstration profile.
          </p>
        </div>
      </div>

      <section className="space-y-5 pt-6 border-t border-hairline">
        <h2 className="font-editorial text-3xl text-forest">
          Crafted by {row.artisan.consentedPublicName}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {craftedProducts.map((p) => (
            <Link key={p.id} href={`/products/${p.slug}`} className="group block space-y-2.5">
              <div className="overflow-hidden rounded-md border border-hairline bg-linen aspect-[3/4]">
                <img
                  src={p.primaryImage}
                  alt={p.name}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                />
              </div>
              <div className="flex items-start justify-between gap-2">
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

      <section className="space-y-4 pt-6 border-t border-hairline">
        <h2 className="font-editorial text-2xl text-forest">Other Artisans in the Collective</h2>
        <div className="flex flex-wrap gap-2.5">
          {otherArtisans.map((a) => (
            <Link
              key={a.id}
              href={`/artisans/${a.slug}`}
              className="px-3.5 py-2 rounded-sm border border-hairline bg-white hover:bg-linen text-xs font-medium text-charcoal"
            >
              {locale === "hi" ? a.consentedPublicNameHi : a.consentedPublicName}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
