import Link from "next/link";
import { eq, desc } from "drizzle-orm";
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

  return (
    <div className="max-w-editorial mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <p className="text-xs tracking-[0.14em] text-brass font-medium">
            COOPERATIVE WORKSPACE · LUCKNOW CHIKANKARI CLUSTER
          </p>
          <h1 className="font-editorial text-4xl text-forest mt-1">
            Cluster Capacity &amp; Allocation Hub
          </h1>
        </div>
        <nav className="flex flex-wrap gap-2 text-xs">
          {[
            { href: "/cooperative", label: "Overview" },
            { href: "/cooperative/allocation", label: "Allocations" },
            { href: "/cooperative/orders", label: "Distributed Orders" },
            { href: "/cooperative/artisans", label: "Workshops" },
            { href: "/cooperative/verification", label: "Verification" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="px-3 py-2 rounded-sm border border-hairline bg-white hover:bg-linen font-medium text-forest"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>

      {!session || !["COOPERATIVE", "ADMIN"].includes(session.role) ? (
        <div className="p-5 rounded-md bg-linen border border-hairline flex flex-wrap items-center justify-between gap-3 text-sm">
          <p>
            Viewing cooperative preview. Switch to the Cooperative Manager demo role to adjust allocations or approve verifications.
          </p>
          <Link href="/demo" className="px-4 py-2 rounded-sm bg-forest text-ivory text-xs font-medium">
            Switch to Cooperative Role
          </Link>
        </div>
      ) : null}

      {/* Distributed 60-piece Order Progress Banner */}
      <div className="bg-white rounded-md border border-hairline p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs text-brass font-medium">LIVE DISTRIBUTED ORDER · TNA-2026-1001</p>
            <h2 className="font-editorial text-2xl text-forest">
              Mayfair Atelier London — {totalOrdered} Chikankari Kurtas across 4 Workshops
            </h2>
          </div>
          <Link
            href="/cooperative/orders"
            className="text-xs font-medium text-forest underline underline-offset-4"
          >
            Inspect full order breakdown
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
          <div className="p-3.5 rounded-sm bg-ivory border border-hairline">
            <p className="text-xs text-subdued">Pieces Ordered</p>
            <p className="text-2xl font-semibold text-forest tabular-nums">{totalOrdered}</p>
          </div>
          <div className="p-3.5 rounded-sm bg-ivory border border-hairline">
            <p className="text-xs text-subdued">Embroidery Completed</p>
            <p className="text-2xl font-semibold text-forest tabular-nums">{completed}</p>
          </div>
          <div className="p-3.5 rounded-sm bg-ivory border border-hairline">
            <p className="text-xs text-subdued">Under Quality Review</p>
            <p className="text-2xl font-semibold text-brass tabular-nums">{qc}</p>
          </div>
          <div className="p-3.5 rounded-sm bg-ivory border border-hairline">
            <p className="text-xs text-subdued">Currently in Production</p>
            <p className="text-2xl font-semibold text-charcoal tabular-nums">{inProd}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 bg-white rounded-md border border-hairline p-6 space-y-3">
          <h2 className="font-editorial text-2xl text-forest">
            4-Week Lucknow Cluster Capacity
          </h2>
          <p className="text-xs text-subdued">
            Committed bookings vs. available free units across the four demonstration Chikankari workshops.
          </p>
          <CapacityChart data={chartData} />
        </div>

        <div className="lg:col-span-6 bg-white rounded-md border border-hairline p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-2xl text-forest">Recent Wholesale Requests</h2>
            <Link href="/cooperative/allocation" className="text-xs text-forest underline">
              Manage allocations
            </Link>
          </div>
          <div className="divide-y divide-hairline text-xs">
            {reqRows.map((r) => (
              <div key={r.id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="font-medium text-charcoal">
                    {r.referenceCode} · {r.title}
                  </p>
                  <p className="text-subdued">
                    {r.buyerOrganization} · {r.requestedQuantity} pcs · Budget ≤{" "}
                    {formatInr(r.maxUnitBudgetPaise)}
                  </p>
                </div>
                <span className="px-2 py-1 rounded-sm bg-linen text-forest font-medium shrink-0">
                  {r.status}
                </span>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-subdued">
            Active wholesale orders in database: {orderRows.length}
          </p>
        </div>
      </div>
    </div>
  );
}
