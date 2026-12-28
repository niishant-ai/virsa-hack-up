import { db, districts, products, craftPassports, workshops } from "@/db";
import { AdminNav } from "@/components/admin/AdminNav";
import { AdminReportsChart } from "@/components/admin/AdminReportsChart";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  const [distRows, prodRows, passRows, wsRows] = await Promise.all([
    db.select().from(districts),
    db.select().from(products),
    db.select().from(craftPassports),
    db.select().from(workshops),
  ]);

  const wsToDistrict = new Map(wsRows.map((w) => [w.id, w.districtId]));

  const chartData = distRows.map((d) => ({
    district: d.name,
    products: prodRows.filter((p) => p.districtId === d.id).length,
    passports: passRows.filter((cp) => wsToDistrict.get(cp.workshopId) === d.id).length,
  }));

  const verifiedCount = passRows.filter((p) => p.trustStatus === "INDEPENDENTLY_VERIFIED").length;
  const revokedCount = passRows.filter((p) => p.trustStatus === "REVOKED").length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <p className="text-xs tracking-[0.12em] text-brass font-medium">OPERATIONAL REPORTS</p>
        <h1 className="font-editorial text-4xl text-forest">ODOP District Coverage & Provenance</h1>
      </div>

      <AdminNav activeHref="/admin/reports" />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-md bg-white border border-hairline">
          <p className="text-xs text-subdued">Active ODOP Districts</p>
          <p className="text-3xl font-bold text-forest tabular-nums mt-1">{distRows.length}</p>
        </div>
        <div className="p-5 rounded-md bg-white border border-hairline">
          <p className="text-xs text-subdued">Independently Verified Passports</p>
          <p className="text-3xl font-bold text-forest tabular-nums mt-1">{verifiedCount}</p>
        </div>
        <div className="p-5 rounded-md bg-white border border-hairline">
          <p className="text-xs text-subdued">Revoked / Flagged Passports</p>
          <p className="text-3xl font-bold text-terracotta tabular-nums mt-1">{revokedCount}</p>
        </div>
      </div>

      <div className="p-6 rounded-md bg-white border border-hairline space-y-4">
        <h2 className="font-editorial text-2xl text-forest">Products & Passports by District</h2>
        <AdminReportsChart data={chartData} />
      </div>
    </div>
  );
}
