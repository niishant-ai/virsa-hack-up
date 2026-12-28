import Link from "next/link";
import { eq } from "drizzle-orm";
import { db, craftPassports, orders, products, workshops, verificationRequests, qrScanEvents } from "@/db";
import { getSession } from "@/server/auth";
import { formatInr } from "@/lib/utils";
import { AdminNav } from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const session = await getSession();
  const [wsRows, prodRows, passRows, ordRows, verRows, flagRows] = await Promise.all([
    db.select().from(workshops),
    db.select().from(products),
    db.select().from(craftPassports),
    db.select().from(orders),
    db.select().from(verificationRequests),
    db.select().from(qrScanEvents).where(eq(qrScanEvents.outcome, "SUSPICIOUS_REPORTED")),
  ]);

  const gmvPaise = ordRows.reduce((s, o) => s + o.totalPaise, 0);
  const pendingVerifications = verRows.filter((v) => v.status === "PENDING" || v.status === "NEEDS_MORE_EVIDENCE").length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="space-y-1">
        <p className="text-xs tracking-[0.12em] text-brass font-medium">TRUST & OPERATIONS CONSOLE</p>
        <h1 className="font-editorial text-4xl text-forest">Platform Oversight</h1>
        <p className="text-sm text-subdued">
          Verification governance, provenance integrity, and ODOP order volume across Uttar Pradesh.
        </p>
      </div>

      <AdminNav activeHref="/admin" />

      {!session || (session.role !== "ADMIN" && session.role !== "REVIEWER") ? (
        <div className="p-4 rounded-sm bg-linen border border-hairline flex flex-wrap items-center justify-between gap-3 text-sm">
          <span>
            Read-only overview. Sign in as Verification Reviewer (on /demo) or internal Admin to approve or revoke records.
          </span>
          <Link href="/demo" className="px-4 py-2 rounded-sm bg-forest text-ivory text-xs font-medium">
            Demo Verification Reviewer
          </Link>
        </div>
      ) : null}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-md bg-white border border-hairline">
          <p className="text-xs text-subdued">Workshops Onboarded</p>
          <p className="text-3xl font-bold text-forest tabular-nums mt-1">{wsRows.length}</p>
        </div>
        <div className="p-5 rounded-md bg-white border border-hairline">
          <p className="text-xs text-subdued">Craft Passports Issued</p>
          <p className="text-3xl font-bold text-forest tabular-nums mt-1">{passRows.length}</p>
        </div>
        <div className="p-5 rounded-md bg-white border border-hairline">
          <p className="text-xs text-subdued">Pending Verifications</p>
          <p className="text-3xl font-bold text-terracotta tabular-nums mt-1">{pendingVerifications}</p>
        </div>
        <div className="p-5 rounded-md bg-white border border-hairline">
          <p className="text-xs text-subdued">Tracked Order Value</p>
          <p className="text-2xl font-bold text-charcoal tabular-nums mt-1">{formatInr(gmvPaise)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-md bg-white border border-hairline space-y-2">
          <h2 className="font-editorial text-2xl text-forest">Catalog Summary</h2>
          <p className="text-sm text-subdued">
            {prodRows.length} active craft listings across 8 Uttar Pradesh ODOP districts.
          </p>
          <Link href="/admin/products" className="text-xs font-medium text-forest hover:underline">
            Review catalog &rarr;
          </Link>
        </div>
        <div className="p-5 rounded-md bg-white border border-hairline space-y-2">
          <h2 className="font-editorial text-2xl text-forest">Suspicious Scan Alerts</h2>
          <p className="text-sm text-subdued">
            {flagRows.length} buyer-submitted authenticity alerts logged for reviewer inspection.
          </p>
          <Link href="/admin/verifications" className="text-xs font-medium text-forest hover:underline">
            Open verification queue &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
