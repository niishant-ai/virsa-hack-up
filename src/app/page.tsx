import Link from "next/link";
import { eq, and, isNull, desc } from "drizzle-orm";
import { ArrowRight, QrCode, ShieldCheck, Layers } from "lucide-react";
import { db, products, districts, crafts, artisans, workshops, craftPassports } from "@/db";
import { getLocaleFromCookie } from "@/server/auth";
import { formatInr } from "@/lib/utils";
import enMessages from "@/i18n/messages/en.json";
import hiMessages from "@/i18n/messages/hi.json";
import { DistrictDiscovery } from "@/components/home/DistrictDiscovery";
import { TrustBadge } from "@/components/ui/TrustBadge";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const locale = getLocaleFromCookie();
  const t = locale === "hi" ? hiMessages : enMessages;

  const featuredProducts = await db
    .select({
      product: products,
      district: districts,
      workshop: workshops,
    })
    .from(products)
    .innerJoin(districts, eq(products.districtId, districts.id))
    .innerJoin(workshops, eq(products.workshopId, workshops.id))
    .where(and(eq(products.isFeatured, true), isNull(products.deletedAt)))
    .orderBy(desc(products.createdAt))
    .limit(6);

  const allDistricts = await db.select().from(districts);
  const [featuredArtisan] = await db
    .select({
      artisan: artisans,
      workshop: workshops,
      district: districts,
    })
    .from(artisans)
    .innerJoin(workshops, eq(artisans.workshopId, workshops.id))
    .innerJoin(districts, eq(workshops.districtId, districts.id))
    .where(eq(artisans.slug, "shabana-begum"))
    .limit(1);

  const [samplePassport] = await db
    .select({
      passport: craftPassports,
      product: products,
      craft: crafts,
    })
    .from(craftPassports)
    .innerJoin(products, eq(craftPassports.productId, products.id))
    .innerJoin(crafts, eq(products.craftId, crafts.id))
    .where(eq(craftPassports.publicId, "LKO-CHK-2026-0042"))
    .limit(1);

  return (
    <div className="bg-ivory">
      {/* 1. ASYMMETRIC EDITORIAL HERO */}
      <section className="max-w-editorial mx-auto px-4 sm:px-6 lg:px-10 pt-8 pb-16 lg:pt-14 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5 space-y-6">
            <p className="text-xs tracking-[0.14em] text-brass font-medium">
              UTTAR PRADESH · ONE DISTRICT ONE PRODUCT
            </p>
            <h1 className="font-editorial text-5xl sm:text-6xl lg:text-[68px] leading-[1.03] text-forest">
              {t.hero.headlineLine1}
              <br />
              <span className="italic text-forest-deep">{t.hero.headlineLine2}</span>
            </h1>
            <p className="text-base sm:text-lg text-charcoal/80 leading-relaxed max-w-md">
              {t.hero.subcopy}
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/marketplace"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-terracotta hover:bg-terracotta-dark text-white text-sm font-medium transition-colors"
              >
                {t.hero.primaryCta}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/verify"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-sm border border-forest/30 bg-white hover:bg-linen text-forest text-sm font-medium transition-colors"
              >
                <QrCode className="w-4 h-4" />
                {t.hero.secondaryCta}
              </Link>
            </div>
            <div className="pt-4 border-t border-hairline flex flex-wrap gap-6 text-xs text-subdued">
              <span>8 UP ODOP Craft Districts</span>
              <span>Traceable Craft Passports</span>
              <span>Multi-Workshop Wholesale</span>
            </div>
          </div>

          <div className="lg:col-span-7">
            <figure className="space-y-2.5">
              <div className="overflow-hidden rounded-md border border-hairline bg-linen aspect-[4/3]">
                <img
                  src="/images/hero-chikankari.webp"
                  alt="Artisan hands stitching white Lucknow Chikankari embroidery over sage-green handloom cotton"
                  className="w-full h-full object-cover"
                />
              </div>
              <figcaption className="text-xs text-subdued flex items-center justify-between gap-2">
                <span>{t.hero.caption}</span>
                <Link
                  href="/passport/LKO-CHK-2026-0042"
                  className="text-forest underline underline-offset-4 shrink-0"
                >
                  Passport LKO-CHK-2026-0042
                </Link>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* 2. CURATED SELECTION OF FEATURED CRAFTS */}
      <section className="border-t border-hairline bg-white/60 py-16 lg:py-24">
        <div className="max-w-editorial mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2">
              <p className="text-xs tracking-[0.14em] text-brass font-medium">CURATED COLLECTION</p>
              <h2 className="font-editorial text-4xl sm:text-5xl text-forest">
                {locale === "hi" ? "चुने हुए पारंपरिक शिल्प" : "From the workshop bench"}
              </h2>
            </div>
            <Link
              href="/marketplace"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:text-terracotta transition-colors"
            >
              View all 24 pieces <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10">
            {featuredProducts.map(({ product, district, workshop }) => (
              <Link
                key={product.id}
                href={`/products/${product.slug}`}
                className="group block space-y-3"
              >
                <div className="overflow-hidden rounded-md border border-hairline bg-linen aspect-[3/4]">
                  <img
                    src={product.primaryImage}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                </div>
                <div className="flex items-start justify-between gap-3 pt-1">
                  <div>
                    <p className="text-xs text-subdued">
                      {district.name} · {workshop.name}
                    </p>
                    <h3 className="text-base font-medium text-charcoal group-hover:text-forest mt-0.5">
                      {locale === "hi" ? product.nameHi : product.name}
                    </h3>
                  </div>
                  <p className="text-sm font-semibold text-forest tabular-nums shrink-0">
                    {formatInr(product.retailPricePaise)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE DISTRICT DISCOVERY */}
      <section className="border-t border-hairline py-16 lg:py-24">
        <div className="max-w-editorial mx-auto px-4 sm:px-6 lg:px-10">
          <div className="max-w-2xl space-y-2 mb-10">
            <p className="text-xs tracking-[0.14em] text-brass font-medium">
              EIGHT DISTRICTS OF UTTAR PRADESH
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl text-forest">
              {locale === "hi" ? "जिला-वार शिल्प मानचित्र" : "Every district carries a distinct hand"}
            </h2>
            <p className="text-sm text-subdued leading-relaxed">
              Anchored in Lucknow Chikankari and spanning seven signature ODOP craft clusters across Uttar Pradesh.
            </p>
          </div>
          <DistrictDiscovery districts={allDistricts} locale={locale} />
        </div>
      </section>

      {/* 4. VISUAL EXPLANATION OF THE CRAFT PASSPORT */}
      <section className="border-t border-hairline bg-forest-deep text-ivory py-16 lg:py-24">
        <div className="max-w-editorial mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs tracking-[0.14em] text-brass font-medium">
              CRAFT PASSPORT · VERIFIABLE PROVENANCE
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl text-ivory leading-[1.08]">
              A digital ledger of every hand that shaped the piece.
            </h2>
            <p className="text-sm sm:text-base text-ivory/80 leading-relaxed max-w-xl">
              Each piece can carry a unique identifier such as{" "}
              <code className="px-1.5 py-0.5 rounded bg-ivory/10 text-ivory font-mono text-xs">
                LKO-CHK-2026-0042
              </code>{" "}
              linked to an append-only, hash-chained production record. A database lookup never claims authenticity automatically — every passport states its evidence tier clearly.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs text-ivory/85">
              <div className="p-4 rounded-sm border border-ivory/15 bg-ivory/5 space-y-1">
                <ShieldCheck className="w-4 h-4 text-brass" />
                <p className="font-medium text-ivory">Explicit Trust States</p>
                <p className="text-ivory/70">
                  Separates self-declared, cooperative-reviewed, independently verified, under review, and revoked records.
                </p>
              </div>
              <div className="p-4 rounded-sm border border-ivory/15 bg-ivory/5 space-y-1">
                <QrCode className="w-4 h-4 text-brass" />
                <p className="font-medium text-ivory">Privacy by Design</p>
                <p className="text-ivory/70">
                  Public QR pages show consented maker names and workshop locality only — never home addresses or phone numbers.
                </p>
              </div>
            </div>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/passport/LKO-CHK-2026-0042"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-ivory text-forest text-sm font-medium hover:bg-linen transition-colors"
              >
                Inspect Sample Passport <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/verify"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm border border-ivory/30 text-ivory text-sm font-medium hover:bg-ivory/10 transition-colors"
              >
                Scan or Enter a Code
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            {samplePassport && (
              <div className="bg-ivory text-charcoal rounded-md border border-brass/40 p-6 sm:p-8 space-y-5">
                <div className="flex items-start justify-between gap-4 border-b border-hairline pb-4">
                  <div>
                    <p className="text-[11px] tracking-[0.12em] text-brass font-medium">
                      TAANA CRAFT PASSPORT
                    </p>
                    <p className="font-mono text-lg font-semibold text-forest mt-0.5">
                      {samplePassport.passport.publicId}
                    </p>
                  </div>
                  <TrustBadge status={samplePassport.passport.trustStatus} locale={locale} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                  <div className="sm:col-span-7 space-y-2 text-sm">
                    <p className="font-medium text-charcoal">{samplePassport.product.name}</p>
                    <p className="text-xs text-subdued">
                      {samplePassport.craft.name} · Chowk, Lucknow
                    </p>
                    <ol className="space-y-1.5 pt-2 text-xs text-charcoal/85">
                      <li>1. Cotton fabric received · Receipt #FAB-2026-114</li>
                      <li>2. Traditional wooden block printing completed</li>
                      <li>3. Bakhiya & phanda hand embroidery completed</li>
                      <li>4. Quality inspection & cooperative sign-off recorded</li>
                    </ol>
                  </div>
                  <div className="sm:col-span-5 flex flex-col items-center">
                    <img
                      src="/api/passports/LKO-CHK-2026-0042/qr?format=svg"
                      alt="QR code for Craft Passport LKO-CHK-2026-0042"
                      className="w-36 h-36 rounded-sm border border-hairline bg-ivory p-1"
                    />
                    <span className="text-[11px] text-subdued mt-1.5">
                      Scan to verify live record
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5. AUTHENTIC ARTISAN PROFILE STORY */}
      {featuredArtisan && (
        <section className="border-t border-hairline py-16 lg:py-24">
          <div className="max-w-editorial mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-md border border-hairline bg-linen aspect-[4/3]">
                <img
                  src={featuredArtisan.artisan.portraitImage}
                  alt={featuredArtisan.artisan.consentedPublicName}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs tracking-[0.14em] text-brass font-medium">
                MEET THE MAKER · SAMPLE WORKSHOP PROFILE
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl text-forest">
                {locale === "hi"
                  ? featuredArtisan.artisan.consentedPublicNameHi
                  : featuredArtisan.artisan.consentedPublicName}
              </h2>
              <p className="text-sm font-medium text-charcoal">
                {featuredArtisan.workshop.name} · {featuredArtisan.workshop.locality} ·{" "}
                {featuredArtisan.artisan.yearsOfExperience} years of craft
              </p>
              <p className="text-base text-charcoal/80 leading-relaxed max-w-2xl">
                {locale === "hi" ? featuredArtisan.artisan.bioHi : featuredArtisan.artisan.bio}
              </p>
              <p className="text-xs text-subdued">
                Identified sample artisan profile created for the Hack Uttar Pradesh 2026 demonstration dataset.
              </p>
              <div className="pt-2">
                <Link
                  href={`/artisans/${featuredArtisan.artisan.slug}`}
                  className="inline-flex items-center gap-2 text-sm font-medium text-forest underline underline-offset-4 hover:text-terracotta"
                >
                  Read workshop story & view pieces <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 6. CAPACITY-AWARE WHOLESALE EXPERIENCE */}
      <section className="border-t border-hairline bg-linen/70 py-16 lg:py-24">
        <div className="max-w-editorial mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs tracking-[0.14em] text-brass font-medium">
              CAPACITY-AWARE WHOLESALE ENGINE
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl text-forest leading-[1.08]">
              Order 60 handmade pieces without overloading a single loom.
            </h2>
            <p className="text-base text-charcoal/80 leading-relaxed max-w-2xl">
              When a boutique requests more pieces than one Lucknow workshop can craft in 30 days, TAANA deterministically computes free weekly capacity across eligible workshops, respects existing commitments, and coordinates cooperative allocation with individual artisan acceptance.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/wholesale"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-forest hover:bg-forest-deep text-ivory text-sm font-medium transition-colors"
              >
                <Layers className="w-4 h-4" />
                Plan a Wholesale Order
              </Link>
              <Link
                href="/demo"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-sm border border-forest/30 bg-white hover:bg-ivory text-forest text-sm font-medium transition-colors"
              >
                Try the 150-Second Demo Roles
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-md border border-hairline p-6 space-y-4">
            <div className="flex items-center justify-between text-xs border-b border-hairline pb-3">
              <span className="font-semibold text-forest">Sample Allocation · 60 Kurtas / 30 Days</span>
              <span className="text-subdued">Budget ≤ ₹2,500</span>
            </div>
            <div className="space-y-3 text-sm">
              {[
                { name: "Nazaakat Chikankari Collective", loc: "Chowk", qty: 18, price: "₹2,150" },
                { name: "Gomti Heritage Craft Collective", loc: "Kakori Rd", qty: 22, price: "₹2,100" },
                { name: "Amina Chikan Studio", loc: "Aminabad", qty: 11, price: "₹2,250" },
                { name: "Aftab Chikan Ghar", loc: "Nakhas", qty: 9, price: "₹2,350" },
              ].map((row) => (
                <div key={row.name} className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-medium text-charcoal text-xs sm:text-sm">{row.name}</p>
                    <p className="text-[11px] text-subdued">{row.loc}, Lucknow</p>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="font-semibold text-forest text-xs sm:text-sm">{row.qty} pcs</p>
                    <p className="text-[11px] text-subdued">{row.price}/pc</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
