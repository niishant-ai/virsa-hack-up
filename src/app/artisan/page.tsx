import Link from "next/link";
import { eq } from "drizzle-orm";
import { ArrowRight, Bell, CalendarClock, IndianRupee, PackageCheck } from "lucide-react";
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

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="space-y-1">
        <p className="text-xs tracking-[0.12em] text-brass font-medium">
          {locale === "hi" ? "कारीगर कार्यक्षेत्र" : "ARTISAN WORKSPACE"}
        </p>
        <h1 className="font-editorial text-4xl text-forest">
          {locale === "hi" ? ws?.nameHi || "नज़ाकत चिकनकारी कलेक्टिव" : ws?.name || "Nazaakat Chikankari Collective"}
        </h1>
        <p className="text-sm text-subdued">{ws?.locality}</p>
      </div>

      <ArtisanNav locale={locale} activeHref="/artisan" />

      {!session || session.role !== "ARTISAN" ? (
        <div className="p-4 rounded-sm bg-linen border border-hairline flex flex-wrap items-center justify-between gap-3 text-sm">
          <span>
            {locale === "hi"
              ? "आप कारीगर कार्यक्षेत्र का पूर्वावलोकन देख रहे हैं। कार्य करने के लिए डेमो कारीगर भूमिका चुनें।"
              : "Previewing Artisan Workspace. Activate the Demo Artisan role to accept offers or update work status."}
          </span>
          <Link href="/demo" className="px-4 py-2 rounded-sm bg-forest text-ivory text-xs font-medium">
            {locale === "hi" ? "कारीगर भूमिका चुनें" : "Enter Demo Artisan"}
          </Link>
        </div>
      ) : null}

      {/* Four Clear, Large-Control Cards Answering Today's Needs (No complex mobile charts) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          href="/artisan/requests"
          className="p-6 rounded-md bg-white border border-terracotta/35 hover:border-terracotta space-y-2 block"
        >
          <div className="flex items-center justify-between">
            <Bell className="w-5 h-5 text-terracotta" />
            <span className="text-2xl font-bold text-terracotta tabular-nums">
              {pendingOffers.length}
            </span>
          </div>
          <h2 className="text-base font-semibold text-charcoal">{t.todayAttention}</h2>
          <p className="text-sm text-subdued">
            {locale === "hi"
              ? `${pendingOffers.length} नए थोक प्रस्ताव स्वीकृति के लिए प्रतीक्षारत हैं।`
              : `${pendingOffers.length} new wholesale allocation offer awaiting your acceptance.`}
          </p>
          <span className="inline-flex items-center gap-1 text-sm font-medium text-terracotta pt-1">
            {t.acceptOffer} <ArrowRight className="w-4 h-4" />
          </span>
        </Link>

        <Link
          href="/artisan/orders"
          className="p-6 rounded-md bg-white border border-hairline hover:border-forest/40 space-y-2 block"
        >
          <div className="flex items-center justify-between">
            <PackageCheck className="w-5 h-5 text-forest" />
            <span className="text-2xl font-bold text-forest tabular-nums">
              {activeOrders.length}
            </span>
          </div>
          <h2 className="text-base font-semibold text-charcoal">{t.arrivedOrders}</h2>
          <p className="text-sm text-subdued">
            {locale === "hi"
              ? `${activeOrders.length} सक्रिय बैच उत्पादन में हैं।`
              : `${activeOrders.length} active production batches assigned to your workshop.`}
          </p>
          <span className="inline-flex items-center gap-1 text-sm font-medium text-forest pt-1">
            {t.updateStage} <ArrowRight className="w-4 h-4" />
          </span>
        </Link>

        <Link
          href="/artisan/capacity"
          className="p-6 rounded-md bg-white border border-hairline hover:border-forest/40 space-y-2 block"
        >
          <div className="flex items-center justify-between">
            <CalendarClock className="w-5 h-5 text-brass" />
            <span className="text-lg font-bold text-charcoal tabular-nums">{nextDeadline}</span>
          </div>
          <h2 className="text-base font-semibold text-charcoal">{t.approachingDeadline}</h2>
          <p className="text-sm text-subdued">
            {locale === "hi"
              ? "साप्ताहिक उत्पादन क्षमता देखें और बदलें।"
              : "Review and adjust your weekly piece capacity."}
          </p>
        </Link>

        <Link
          href="/artisan/earnings"
          className="p-6 rounded-md bg-white border border-hairline hover:border-forest/40 space-y-2 block"
        >
          <div className="flex items-center justify-between">
            <IndianRupee className="w-5 h-5 text-forest" />
            <span className="text-2xl font-bold text-forest tabular-nums">
              {formatInr(expectedEarningsPaise)}
            </span>
          </div>
          <h2 className="text-base font-semibold text-charcoal">{t.expectedPayments}</h2>
          <p className="text-sm text-subdued">
            {locale === "hi"
              ? `${prodRows.length} उत्पाद · ${passRows.length} क्यूआर पासपोर्ट`
              : `${prodRows.length} listed products · ${passRows.length} active QR passports`}
          </p>
        </Link>
      </div>

      {/* Quick Large Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
        <Link
          href="/artisan/products/new"
          className="py-4 px-5 rounded-sm bg-forest text-ivory text-center text-sm font-medium hover:bg-forest-deep"
        >
          + {t.aiAssist}
        </Link>
        <Link
          href="/artisan/passports"
          className="py-4 px-5 rounded-sm bg-white border border-forest/30 text-forest text-center text-sm font-medium hover:bg-linen"
        >
          {t.downloadQr}
        </Link>
        <Link
          href="/artisan/capacity"
          className="py-4 px-5 rounded-sm bg-white border border-hairline text-charcoal text-center text-sm font-medium hover:bg-linen"
        >
          {t.capacity}
        </Link>
      </div>
    </div>
  );
}
