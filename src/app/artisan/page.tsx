import Link from "next/link";
import { eq } from "drizzle-orm";
import {
  ArrowRight,
  Bell,
  CalendarClock,
  ChevronRight,
  IndianRupee,
  PackageCheck,
  Plus,
  QrCode,
  SlidersHorizontal,
} from "lucide-react";
import {
  db,
  workshops,
  orderAllocations,
  products,
  craftPassports,
  workshopMembers,
} from "@/db";
import { getSession, getLocaleFromCookie } from "@/server/auth";
import { formatInr } from "@/lib/utils";
import enMessages from "@/i18n/messages/en.json";
import hiMessages from "@/i18n/messages/hi.json";
import { ArtisanNav } from "@/components/artisan/ArtisanNav";

export const dynamic = "force-dynamic";

export default async function ArtisanHomePage() {
  const session = await getSession();
  const locale = getLocaleFromCookie();
  const t = (locale === "hi" ? hiMessages : enMessages).artisan;

  // Determine active workshop (defaults to Nazaakat demo workshop if browsing as preview)
  let workshopId = "ws_nazaakat";
  if (session?.role === "ARTISAN") {
    const [mem] = await db
      .select()
      .from(workshopMembers)
      .where(eq(workshopMembers.userId, session.id))
      .limit(1);
    if (mem) workshopId = mem.workshopId;
  }

  const [wsRows, allocRows, prodRows, passRows] = await Promise.all([
    db.select().from(workshops).where(eq(workshops.id, workshopId)).limit(1),
    db.select().from(orderAllocations).where(eq(orderAllocations.workshopId, workshopId)),
    db.select().from(products).where(eq(products.workshopId, workshopId)),
    db.select().from(craftPassports).where(eq(craftPassports.workshopId, workshopId)),
  ]);

  const ws = wsRows[0];
  const pendingOffers = allocRows.filter((a) => a.status === "PROPOSED");
  const activeOrders = allocRows.filter(
    (a) => a.status === "ACCEPTED" || a.status === "IN_PRODUCTION"
  );
  const expectedEarningsPaise = activeOrders.reduce(
    (sum, a) => sum + (a.acceptedQuantity || a.proposedQuantity) * a.unitPricePaise,
    0
  );
  const nextDeadline = activeOrders[0]?.estimatedCompletionDate ?? "—";

  const localityDisplay =
    locale === "hi" && ws?.locality?.includes("Chowk")
      ? "चौक, लखनऊ · उत्तर प्रदेश"
      : ws?.locality || (locale === "hi" ? "चौक, लखनऊ" : "Chowk, Lucknow");

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
      {/* Simple, Familiar Mobile Tool Header */}
      <header className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-brass tracking-wide">
            {locale === "hi" ? "कारीगर कार्यक्षेत्र" : "ARTISAN WORKSPACE"}
          </p>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-forest/10 text-forest text-[11px] font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-forest" />
            {locale === "hi" ? "सत्यापित कार्यशाला" : "Verified Workshop"}
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-forest-deep leading-snug">
          {locale === "hi"
            ? ws?.nameHi || "नज़ाकत चिकनकारी कलेक्टिव"
            : ws?.name || "Nazaakat Chikankari Collective"}
        </h1>
        <p className="text-sm text-subdued">{localityDisplay}</p>
      </header>

      <ArtisanNav locale={locale} activeHref="/artisan" />

      {!session || session.role !== "ARTISAN" ? (
        <div className="p-4 rounded-lg bg-linen border border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
          <span className="text-charcoal/90 leading-relaxed">
            {locale === "hi"
              ? "आप कारीगर कार्यक्षेत्र का पूर्वावलोकन देख रहे हैं। प्रस्ताव स्वीकार करने के लिए डेमो कारीगर चुनें।"
              : "Previewing Artisan Workspace. Activate Demo Artisan to accept offers or update stages."}
          </span>
          <Link
            href="/demo"
            className="min-h-[44px] inline-flex items-center justify-center px-4 py-2 rounded-md bg-forest text-ivory text-xs font-medium shrink-0 hover:bg-forest-deep transition-colors"
          >
            {locale === "hi" ? "कारीगर भूमिका चुनें" : "Enter Demo Artisan"}
          </Link>
        </div>
      ) : null}

      {/* Priority 1: Today's Attention (Hero Action Card) */}
      <Link
        href="/artisan/requests"
        className="block p-5 rounded-xl bg-white border border-terracotta/40 border-l-4 border-l-terracotta shadow-xs hover:border-terracotta transition-colors space-y-3"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-lg bg-terracotta/10 text-terracotta flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-charcoal">{t.todayAttention}</h2>
              <p className="text-xs text-subdued mt-0.5">
                {locale === "hi" ? "तुरंत निर्णय आवश्यक" : "Action needed today"}
              </p>
            </div>
          </div>
          <span className="min-w-[40px] h-10 px-2.5 rounded-lg bg-terracotta/10 text-terracotta text-xl font-bold tabular-nums flex items-center justify-center">
            {pendingOffers.length}
          </span>
        </div>
        <p className="text-sm text-charcoal/85 leading-relaxed">
          {locale === "hi"
            ? `${pendingOffers.length} नए थोक प्रस्ताव स्वीकृति के लिए प्रतीक्षारत हैं।`
            : `${pendingOffers.length} new wholesale allocation offer awaiting your acceptance.`}
        </p>
        <div className="min-h-[48px] w-full rounded-lg bg-terracotta text-white text-sm font-medium flex items-center justify-center gap-2">
          {t.acceptOffer}
          <ArrowRight className="w-4 h-4" />
        </div>
      </Link>

      {/* Priority 2: Compact Two-Tile Summary (Orders & Expected Earnings) */}
      <div className="grid grid-cols-2 gap-3">
        <Link
          href="/artisan/orders"
          className="p-4 rounded-xl bg-white border border-hairline hover:border-forest/40 transition-colors flex flex-col justify-between min-h-[132px]"
        >
          <div className="flex items-center justify-between">
            <span className="w-9 h-9 rounded-lg bg-forest/10 text-forest flex items-center justify-center">
              <PackageCheck className="w-4 h-4" />
            </span>
            <ChevronRight className="w-4 h-4 text-subdued" />
          </div>
          <div className="pt-3 space-y-0.5">
            <p className="text-2xl font-bold text-forest tabular-nums">{activeOrders.length}</p>
            <p className="text-sm font-semibold text-charcoal leading-snug">{t.arrivedOrders}</p>
            <p className="text-xs text-subdued">
              {locale === "hi" ? "सक्रिय बैच" : "Active batches"}
            </p>
          </div>
        </Link>

        <Link
          href="/artisan/earnings"
          className="p-4 rounded-xl bg-white border border-hairline hover:border-forest/40 transition-colors flex flex-col justify-between min-h-[132px]"
        >
          <div className="flex items-center justify-between">
            <span className="w-9 h-9 rounded-lg bg-forest/10 text-forest flex items-center justify-center">
              <IndianRupee className="w-4 h-4" />
            </span>
            <ChevronRight className="w-4 h-4 text-subdued" />
          </div>
          <div className="pt-3 space-y-0.5">
            <p className="text-xl sm:text-2xl font-bold text-forest tabular-nums">
              {formatInr(expectedEarningsPaise)}
            </p>
            <p className="text-sm font-semibold text-charcoal leading-snug">{t.expectedPayments}</p>
            <p className="text-xs text-subdued">
              {locale === "hi"
                ? `${prodRows.length} उत्पाद · ${passRows.length} QR`
                : `${prodRows.length} products · ${passRows.length} QR`}
            </p>
          </div>
        </Link>
      </div>

      {/* Priority 3: Next Delivery Deadline */}
      <Link
        href="/artisan/capacity"
        className="p-4 rounded-xl bg-white border border-hairline hover:border-forest/40 transition-colors flex items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-10 h-10 rounded-lg bg-brass/15 text-brass flex items-center justify-center shrink-0">
            <CalendarClock className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-charcoal">{t.approachingDeadline}</p>
            <p className="text-xs text-subdued truncate">
              {locale === "hi"
                ? "साप्ताहिक उत्पादन क्षमता देखें और बदलें"
                : "Review and adjust your weekly piece capacity"}
            </p>
          </div>
        </div>
        <div className="text-right shrink-0">
          <p className="text-sm font-bold text-charcoal tabular-nums">{nextDeadline}</p>
          <p className="text-[11px] text-forest font-medium">
            {locale === "hi" ? "बदलें" : "Edit"}
          </p>
        </div>
      </Link>

      {/* Familiar Mobile Action List (56px+ Tactile Rows) */}
      <section aria-label={locale === "hi" ? "त्वरित कार्य" : "Quick actions"} className="space-y-2.5 pt-1">
        <p className="text-xs font-semibold text-subdued px-1">
          {locale === "hi" ? "त्वरित कार्य" : "Quick Actions"}
        </p>

        <Link
          href="/artisan/products/new"
          className="min-h-[56px] px-4 py-3 rounded-xl bg-forest text-ivory flex items-center justify-between gap-3 hover:bg-forest-deep transition-colors"
        >
          <span className="flex items-center gap-3 text-sm font-medium">
            <span className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
              <Plus className="w-4 h-4" />
            </span>
            {t.aiAssist}
          </span>
          <ChevronRight className="w-4 h-4 opacity-80 shrink-0" />
        </Link>

        <Link
          href="/artisan/passports"
          className="min-h-[56px] px-4 py-3 rounded-xl bg-white border border-hairline text-charcoal flex items-center justify-between gap-3 hover:bg-linen transition-colors"
        >
          <span className="flex items-center gap-3 text-sm font-medium">
            <span className="w-8 h-8 rounded-lg bg-linen text-forest flex items-center justify-center shrink-0">
              <QrCode className="w-4 h-4" />
            </span>
            {t.downloadQr}
          </span>
          <ChevronRight className="w-4 h-4 text-subdued shrink-0" />
        </Link>

        <Link
          href="/artisan/capacity"
          className="min-h-[56px] px-4 py-3 rounded-xl bg-white border border-hairline text-charcoal flex items-center justify-between gap-3 hover:bg-linen transition-colors"
        >
          <span className="flex items-center gap-3 text-sm font-medium">
            <span className="w-8 h-8 rounded-lg bg-linen text-forest flex items-center justify-center shrink-0">
              <SlidersHorizontal className="w-4 h-4" />
            </span>
            {t.capacity}
          </span>
          <ChevronRight className="w-4 h-4 text-subdued shrink-0" />
        </Link>
      </section>
    </div>
  );
}
