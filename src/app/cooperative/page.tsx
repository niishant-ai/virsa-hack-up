import Link from "next/link";
import { eq, desc } from "drizzle-orm";
import { ArrowUpRight } from "lucide-react";
import {
  db,
  workshops,
  workshopCapacity,
  wholesaleRequests,
  orderAllocations,
  orders,
} from "@/db";
import { getSession } from "@/server/auth";
import { formatInr } from "@/lib/utils";
import { CapacityChart } from "@/components/cooperative/CapacityChart";

export const dynamic = "force-dynamic";

export default async function CooperativeDashboardPage() {
  const session = await getSession();
  const [wsRows, capRows, reqRows, allocRows, orderRows] = await Promise.all([
    db.select().from(workshops).where(eq(workshops.districtId, "dist_lucknow")),
    db.select().from(workshopCapacity),
    db.select().from(wholesaleRequests).orderBy(desc(wholesaleRequests.createdAt)).limit(6),
    db.select().from(orderAllocations),
    db.select().from(orders).where(eq(orders.orderType, "WHOLESALE")),
  ]);

  const chartData = wsRows.map((w) => {
    const slots = capRows.filter((c) => c.workshopId === w.id).slice(0, 4);
    const total = slots.reduce((s, c) => s + c.totalUnits, 0);
    const committed = slots.reduce((s, c) => s + c.committedUnits, 0);
    return {
      name: w.name.split(" ")[0] || w.name,
      committed,
      free: Math.max(0, total - committed),
    };
  });

  // Aggregate distributed progress for TNA-2026-1001
  const londonAllocs = allocRows.filter((a) => a.orderId === "ord_london_dist_60");
  const totalOrdered = londonAllocs.reduce((s, a) => s + a.acceptedQuantity, 0);
  const completed = londonAllocs.reduce((s, a) => s + a.completedUnits, 0);
  const qc = londonAllocs.reduce((s, a) => s + a.qualityCheckUnits, 0);
  const inProd = londonAllocs.reduce((s, a) => s + a.inProductionUnits, 0);
  const safeTotal = Math.max(totalOrdered, 1);
  const pctCompleted = Math.round((completed / safeTotal) * 100);
  const pctQc = Math.round((qc / safeTotal) * 100);
  const pctInProd = Math.max(0, 100 - pctCompleted - pctQc);

  const totalFreeCluster = chartData.reduce((s, d) => s + d.free, 0);
  const totalCommittedCluster = chartData.reduce((s, d) => s + d.committed, 0);

  return (
    <div className="max-w-editorial mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-6">
      {/* Operational Business Software Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-hairline pb-5">
        <div className="space-y-1">
          <p className="text-[11px] uppercase tracking-[0.14em] text-brass font-semibold">
            Cooperative Operations · Lucknow Chikankari Cluster
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-forest-deep">
            Cluster Capacity &amp; Allocation Hub
          </h1>
        </div>
        <nav
          aria-label="Cooperative workspace sections"
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-md bg-linen border border-hairline text-xs"
        >
          {[
            { href: "/cooperative", label: "Overview", active: true },
            { href: "/cooperative/allocation", label: "Allocations", active: false },
            { href: "/cooperative/orders", label: "Distributed Orders", active: false },
            { href: "/cooperative/artisans", label: "Workshops", active: false },
            { href: "/cooperative/verification", label: "Verification", active: false },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={`px-3 py-1.5 rounded-sm font-medium transition-colors ${
                item.active
                  ? "bg-forest text-ivory"
                  : "text-charcoal/80 hover:text-forest hover:bg-white/70"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>

      {!session || !["COOPERATIVE", "ADMIN"].includes(session.role) ? (
        <div className="px-4 py-3 rounded-md bg-linen border border-hairline flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
          <p className="text-charcoal/85">
            Read-only cooperative preview. Switch to the Cooperative Manager role to adjust allocations or approve verifications.
          </p>
          <Link
            href="/demo"
            className="px-3.5 py-1.5 rounded-sm bg-forest text-ivory text-xs font-medium hover:bg-forest-deep transition-colors"
          >
            Switch to Cooperative Role
          </Link>
        </div>
      ) : null}

      {/* Live Distributed Order Operational Strip */}
      <section className="bg-white rounded-md border border-hairline overflow-hidden">
        <div className="px-5 py-4 border-b border-hairline flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold text-forest bg-forest/10 px-2 py-0.5 rounded-sm">
                TNA-2026-1001
              </span>
              <span className="text-[11px] uppercase tracking-[0.12em] text-subdued font-medium">
                Live Distributed Order · 4 Workshops
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-semibold text-forest-deep">
              Mayfair Atelier London — {totalOrdered} Chikankari Kurtas
            </h2>
          </div>
          <Link
            href="/cooperative/orders"
            className="inline-flex items-center gap-1 text-xs font-medium text-forest hover:underline underline-offset-4"
          >
            Inspect full order breakdown <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Hairline 4-Column KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-hairline border-b border-hairline">
          <div className="px-5 py-4">
            <p className="text-[11px] uppercase tracking-[0.08em] text-subdued">Pieces Ordered</p>
            <p className="text-2xl font-semibold text-forest-deep tabular-nums mt-1">{totalOrdered}</p>
            <p className="text-[11px] text-subdued mt-0.5">4 Lucknow workshops</p>
          </div>
          <div className="px-5 py-4">
            <p className="text-[11px] uppercase tracking-[0.08em] text-subdued">Embroidery Completed</p>
            <p className="text-2xl font-semibold text-forest tabular-nums mt-1">{completed}</p>
            <p className="text-[11px] text-forest mt-0.5 tabular-nums">{pctCompleted}% complete</p>
          </div>
          <div className="px-5 py-4">
            <p className="text-[11px] uppercase tracking-[0.08em] text-subdued">Under Quality Review</p>
            <p className="text-2xl font-semibold text-brass tabular-nums mt-1">{qc}</p>
            <p className="text-[11px] text-subdued mt-0.5 tabular-nums">{pctQc}% in QC</p>
          </div>
          <div className="px-5 py-4">
            <p className="text-[11px] uppercase tracking-[0.08em] text-subdued">In Production</p>
            <p className="text-2xl font-semibold text-charcoal tabular-nums mt-1">{inProd}</p>
            <p className="text-[11px] text-subdued mt-0.5 tabular-nums">{pctInProd}% active loom</p>
          </div>
        </div>

        {/* Visual Stacked Fulfilment Bar */}
        <div className="px-5 py-3.5 bg-ivory/60 space-y-2">
          <div
            className="h-2.5 w-full rounded-full overflow-hidden bg-hairline flex"
            role="img"
            aria-label={`Order progress: ${completed} completed, ${qc} in quality check, ${inProd} in production`}
          >
            <div style={{ width: `${pctCompleted}%` }} className="bg-forest h-full transition-all" />
            <div style={{ width: `${pctQc}%` }} className="bg-brass h-full transition-all" />
            <div style={{ width: `${pctInProd}%` }} className="bg-charcoal/35 h-full transition-all" />
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[11px] text-subdued">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-forest" /> Completed ({completed})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-brass" /> Quality Check ({qc})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-charcoal/35" /> In Production ({inProd})
            </span>
          </div>
        </div>
      </section>

      {/* Main Two-Column Operational Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white rounded-md border border-hairline p-5 space-y-4">
          <div className="flex items-start justify-between gap-3 border-b border-hairline pb-3">
            <div>
              <h2 className="text-base font-semibold text-forest-deep">
                4-Week Lucknow Cluster Capacity
              </h2>
              <p className="text-xs text-subdued mt-0.5">
                Committed vs. open weekly slots across active Chikankari workshops
              </p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-sm font-semibold text-forest tabular-nums">{totalFreeCluster} free</p>
              <p className="text-[11px] text-subdued tabular-nums">{totalCommittedCluster} committed</p>
            </div>
          </div>
          <CapacityChart data={chartData} />
        </div>

        <div className="lg:col-span-6 bg-white rounded-md border border-hairline flex flex-col">
          <div className="px-5 py-4 border-b border-hairline flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-forest-deep">Recent Wholesale Requests</h2>
              <p className="text-xs text-subdued mt-0.5">
                {orderRows.length} active wholesale orders in database
              </p>
            </div>
            <Link
              href="/cooperative/allocation"
              className="text-xs font-medium text-forest hover:underline underline-offset-4"
            >
              Manage allocations
            </Link>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-hairline bg-ivory/70 text-[11px] uppercase tracking-[0.06em] text-subdued">
                  <th className="py-2.5 px-5 font-medium">Request</th>
                  <th className="py-2.5 px-3 font-medium text-right">Qty / Cap</th>
                  <th className="py-2.5 px-5 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {reqRows.map((r) => (
                  <tr key={r.id} className="hover:bg-ivory/50 transition-colors">
                    <td className="py-3 px-5">
                      <p className="font-medium text-charcoal">
                        <span className="font-mono text-[11px] text-brass mr-1.5">{r.referenceCode}</span>
                        {r.title}
                      </p>
                      <p className="text-[11px] text-subdued mt-0.5">{r.buyerOrganization}</p>
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums whitespace-nowrap">
                      <p className="font-medium text-charcoal">{r.requestedQuantity} pcs</p>
                      <p className="text-[11px] text-subdued">≤ {formatInr(r.maxUnitBudgetPaise)}</p>
                    </td>
                    <td className="py-3 px-5 text-right">
                      <span className="inline-block px-2 py-0.5 rounded-sm bg-linen border border-hairline text-forest text-[11px] font-medium">
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
