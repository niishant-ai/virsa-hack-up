import Link from "next/link";
import { eq, asc } from "drizzle-orm";
import {
  ShieldCheck,
  AlertTriangle,
  Download,
  Lock,
  FileCheck2,
  ExternalLink,
} from "lucide-react";
import {
  db,
  craftPassports,
  provenanceEvents,
  products,
  workshops,
  artisans,
  districts,
  crafts,
  evidenceFiles,
} from "@/db";
import { getLocaleFromCookie } from "@/server/auth";
import { publicPassportStatus, verifyProvenanceChain } from "@/lib/provenance";
import { formatReadableDate } from "@/lib/utils";
import { TrustBadge } from "@/components/ui/TrustBadge";
import { SuspiciousReportForm } from "@/components/passport/SuspiciousReportForm";

export const dynamic = "force-dynamic";

export default async function CraftPassportPage({
  params,
}: {
  params: { publicId: string };
}) {
  const locale = getLocaleFromCookie();
  const publicId = decodeURIComponent(params.publicId).trim().toUpperCase();

  const [row] = await db
    .select({
      passport: craftPassports,
      product: products,
      workshop: workshops,
      artisan: artisans,
      district: districts,
      craft: crafts,
    })
    .from(craftPassports)
    .innerJoin(products, eq(craftPassports.productId, products.id))
    .innerJoin(workshops, eq(craftPassports.workshopId, workshops.id))
    .innerJoin(artisans, eq(craftPassports.artisanId, artisans.id))
    .innerJoin(districts, eq(products.districtId, districts.id))
    .innerJoin(crafts, eq(products.craftId, crafts.id))
    .where(eq(craftPassports.publicId, publicId))
    .limit(1);

  if (!row) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 space-y-6">
        <div className="p-8 rounded-md bg-white border border-terracotta/40 space-y-4">
          <TrustBadge status="UNKNOWN_IDENTIFIER" locale={locale} />
          <h1 className="font-editorial text-4xl text-[#2b251f]">
            Unknown Craft Passport Identifier
          </h1>
          <p className="text-sm text-charcoal/80 leading-relaxed">
            No record was found for{" "}
            <code className="font-mono bg-linen px-1.5 py-0.5 rounded">{publicId}</code>.
            A missing record means VIRSA cannot verify this piece&apos;s workshop origin. Please double-check the printed code or report a suspicious label below.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              href="/verify"
              className="px-4 py-2 rounded-sm bg-forest text-ivory text-sm font-medium"
            >
              Try Another Identifier
            </Link>
            <Link
              href="/passport/LKO-CHK-2026-0042"
              className="px-4 py-2 rounded-sm border border-hairline bg-ivory text-forest text-sm font-medium"
            >
              View Sample (LKO-CHK-2026-0042)
            </Link>
          </div>
        </div>
        <SuspiciousReportForm publicId={publicId} />
      </div>
    );
  }

  const [events, files] = await Promise.all([
    db
      .select()
      .from(provenanceEvents)
      .where(eq(provenanceEvents.passportId, row.passport.id))
      .orderBy(asc(provenanceEvents.sequenceNumber)),
    db
      .select()
      .from(evidenceFiles)
      .where(eq(evidenceFiles.passportId, row.passport.id)),
  ]);

  const integrity = verifyProvenanceChain(row.passport.publicId, events);

  return (
    <div className="max-w-editorial mx-auto px-4 sm:px-6 lg:px-10 py-8 lg:py-12 space-y-8">
      {/* Revoked Warning Banner */}
      {row.passport.trustStatus === "REVOKED" && (
        <div
          role="alert"
          className="p-5 rounded-md bg-terracotta/10 border border-terracotta/40 flex items-start gap-3.5"
        >
          <AlertTriangle className="w-5 h-5 text-terracotta shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="font-semibold text-terracotta-dark text-sm">
              This Craft Passport Has Been Revoked
            </h2>
            <p className="text-xs text-charcoal/85 leading-relaxed">
              {row.passport.revocationReason ||
                "This identifier has been withdrawn by the issuing cooperative or reviewer. Do not rely on this tag as proof of workshop origin."}
            </p>
          </div>
        </div>
      )}

      {/* Museum-Certificate Provenance Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4 space-y-5">
          <div className="overflow-hidden rounded-sm border border-hairline bg-linen aspect-[3/4]">
            <img
              src={row.product.primaryImage}
              alt={row.product.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Archival QR Seal Card */}
          <div className="p-5 rounded-[20px] bg-[#fffdf6] border border-[#ddcfa9]/80 shadow-xs flex flex-col items-center text-center space-y-3">
            <p className="text-[10px] uppercase tracking-[0.16em] text-subdued font-medium">
              Scannable Provenance Tag
            </p>
            <img
              src={`/api/passports/${encodeURIComponent(row.passport.publicId)}/qr?format=svg`}
              alt={`QR code for ${row.passport.publicId}`}
              className="w-40 h-40 rounded-sm border border-hairline p-1.5 bg-ivory"
            />
            <p className="font-mono text-sm font-semibold text-forest tracking-wide">
              {row.passport.publicId}
            </p>
            <div className="flex gap-2 w-full pt-1">
              <a
                href={`/api/passports/${encodeURIComponent(row.passport.publicId)}/qr?format=png&download=1`}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-sm bg-forest text-ivory text-xs font-medium hover:bg-forest-deep transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                PNG QR
              </a>
              <a
                href={`/api/passports/${encodeURIComponent(row.passport.publicId)}/qr?format=svg&download=1`}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-sm border border-hairline bg-ivory text-forest text-xs font-medium hover:bg-linen transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                SVG QR
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-7">
          {/* Framed Archival Certificate Card */}
          <div className="bg-white rounded-sm border border-hairline p-1.5">
            <div className="border border-hairline/80 p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-hairline pb-5">
                <div className="space-y-1.5">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-brass font-semibold">
                    VIRSA Craft Passport · Record {row.passport.publicId}
                  </p>
                  <h1 className="font-editorial text-3xl sm:text-4xl text-[#2b251f]-deep leading-tight">
                    {locale === "hi" ? row.product.nameHi : row.product.name}
                  </h1>
                  <p className="text-sm text-subdued">
                    {row.craft.name} · {row.district.name}, Uttar Pradesh
                  </p>
                </div>
                <TrustBadge status={publicPassportStatus(row.passport.trustStatus, integrity.intact)} locale={locale} />
              </div>

              {/* Prominent Cryptographic Integrity Seal Bar */}
              <div
                className={`px-4 py-3 rounded-sm border flex flex-wrap items-center justify-between gap-3 text-xs ${
                  integrity.intact
                    ? "bg-forest/[0.05] border-forest/25 text-forest-deep"
                    : "bg-terracotta/10 border-terracotta/30 text-terracotta-dark"
                }`}
              >
                <div className="flex items-center gap-2">
                  {integrity.intact ? (
                    <ShieldCheck className="w-4 h-4 text-forest shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-terracotta shrink-0" />
                  )}
                  <span className="font-medium">
                    Append-only SHA-256 hash chain &amp; HMAC check:{" "}
                    {integrity.intact
                      ? `Intact (${integrity.verifiedEvents} events verified)`
                      : `Integrity warning — ${integrity.reason}`}
                  </span>
                </div>
                <Link
                  href={`/products/${row.product.slug}`}
                  className="inline-flex items-center gap-1 text-forest font-medium underline underline-offset-4 shrink-0"
                >
                  View Product Listing <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Structured Archival Metadata Ledger */}
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
                <div className="border-t border-hairline pt-3">
                  <dt className="text-[11px] uppercase tracking-[0.08em] text-subdued">Workshop</dt>
                  <dd className="font-medium text-charcoal mt-1">
                    {row.workshop.name} ({row.workshop.locality})
                  </dd>
                </div>
                <div className="border-t border-hairline pt-3">
                  <dt className="text-[11px] uppercase tracking-[0.08em] text-subdued">
                    Consented Maker Name
                  </dt>
                  <dd className="font-medium text-charcoal mt-1">
                    <Link
                      href={`/artisans/${row.artisan.slug}`}
                      className="text-forest underline underline-offset-4"
                    >
                      {row.artisan.publicConsentGranted
                        ? row.artisan.consentedPublicName
                        : "Withheld by maker consent"}
                    </Link>
                  </dd>
                </div>
                <div className="border-t border-hairline pt-3">
                  <dt className="text-[11px] uppercase tracking-[0.08em] text-subdued">Material</dt>
                  <dd className="text-charcoal mt-1">{row.passport.materialSummary}</dd>
                </div>
                <div className="border-t border-hairline pt-3">
                  <dt className="text-[11px] uppercase tracking-[0.08em] text-subdued">
                    Production Date
                  </dt>
                  <dd className="text-charcoal mt-1">
                    {formatReadableDate(row.passport.productionDate, locale)}
                  </dd>
                </div>
                <div className="border-t border-hairline pt-3">
                  <dt className="text-[11px] uppercase tracking-[0.08em] text-subdued">Issuer</dt>
                  <dd className="text-charcoal mt-1">{row.passport.issuerName}</dd>
                </div>
                <div className="border-t border-hairline pt-3">
                  <dt className="text-[11px] uppercase tracking-[0.08em] text-subdued">
                    Current Status
                  </dt>
                  <dd className="text-charcoal mt-1">{row.passport.currentLifecycleStatus}</dd>
                </div>
              </dl>

              {/* Honest Evidence Scope Note */}
              <div className="p-4 rounded-sm bg-linen/70 border border-hairline text-xs text-charcoal/85 space-y-1.5">
                <p className="font-semibold text-forest flex items-center gap-1.5">
                  <FileCheck2 className="w-4 h-4 text-brass" />
                  What this record supports (and what it does not)
                </p>
                <p className="leading-relaxed">{row.passport.evidenceSummary}</p>
                <p className="text-subdued">
                  A database lookup confirms that this identifier was issued on VIRSA; it does not by itself guarantee physical authenticity outside the recorded evidence chain.
                </p>
              </div>
            </div>
          </div>

          {/* Accessible Vertical Production Timeline */}
          <section className="bg-white rounded-sm border border-hairline p-6 sm:p-8 space-y-6">
            <div className="border-b border-hairline pb-4">
              <p className="text-[11px] uppercase tracking-[0.14em] text-brass font-semibold">
                Verified Chain of Custody
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl text-[#2b251f]-deep mt-0.5">
                Production &amp; Provenance Timeline
              </h2>
              <p className="text-xs text-subdued mt-1">
                Append-only sequence of workshop, cooperative, and dispatch events. Original records are preserved if corrections are issued.
              </p>
            </div>

            <ol className="relative border-l border-hairline ml-3 space-y-6">
              {events.map((ev) => (
                <li key={ev.id} className="ml-6 space-y-1">
                  <span
                    className="absolute -left-[11px] w-5 h-5 rounded-full bg-ivory border border-forest text-[10px] font-mono font-semibold text-forest flex items-center justify-center"
                    aria-hidden="true"
                  >
                    {ev.sequenceNumber}
                  </span>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-charcoal">
                      {locale === "hi" ? ev.titleHi : ev.title}
                      {ev.isCorrection && (
                        <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-900">
                          Correction Event
                        </span>
                      )}
                    </h3>
                    <time className="text-xs text-subdued tabular-nums">
                      {formatReadableDate(ev.occurredAt, locale)}
                    </time>
                  </div>
                  <p className="text-xs text-charcoal/80 leading-relaxed">{ev.description}</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-subdued pt-0.5">
                    <span>Recorded by: {ev.actorName}</span>
                    <span>Location: {ev.locationLabel}</span>
                    {ev.evidenceReference && <span>Evidence: {ev.evidenceReference}</span>}
                    <span className="font-mono text-forest/80">
                      SHA-256: {ev.eventHash.slice(0, 12)}…
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Evidence Files & Privacy Boundary */}
          <section id="evidence" className="bg-white rounded-sm border border-hairline p-6 space-y-4">
            <h2 className="font-editorial text-2xl text-[#2b251f]-deep">Evidence References</h2>
            <ul className="space-y-2 text-xs">
              {files.map((f) => (
                <li
                  key={f.id}
                  className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-sm bg-ivory border border-hairline"
                >
                  <span className="font-medium text-charcoal">{f.label}</span>
                  <span className="font-mono text-[11px] text-subdued">
                    Digest: {f.sha256Digest.slice(0, 18)}…
                  </span>
                </li>
              ))}
            </ul>
            <p className="text-[11px] text-subdued flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              Artisan private addresses, phone numbers, and KYC documents are never exposed via public QR codes.
            </p>
          </section>

          <SuspiciousReportForm publicId={row.passport.publicId} />
        </div>
      </div>
    </div>
  );
}
