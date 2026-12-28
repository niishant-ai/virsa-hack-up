import Link from "next/link";
import { eq } from "drizzle-orm";
import { db, workshops, artisans, districts } from "@/db";
import { TrustBadge } from "@/components/ui/TrustBadge";
import { formatInr } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function CooperativeArtisansPage() {
  const [wsRows, artRows, distRows] = await Promise.all([
    db.select().from(workshops),
    db.select().from(artisans),
    db.select().from(districts),
  ]);

  const distMap = new Map(distRows.map((d) => [d.id, d.name]));

  return (
    <div className="max-w-editorial mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-6">
      <div className="flex items-center justify-between border-b border-hairline pb-4">
        <div>
          <p className="text-xs tracking-[0.14em] text-brass font-medium">COOPERATIVE WORKSPACE</p>
          <h1 className="font-editorial text-4xl text-forest">
            Cluster Workshops &amp; Artisans ({wsRows.length})
          </h1>
        </div>
        <Link href="/cooperative" className="text-xs font-medium text-forest underline">
          ← Back to Cooperative Hub
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {wsRows.map((w) => {
          const members = artRows.filter((a) => a.workshopId === w.id);
          return (
            <div key={w.id} className="bg-white rounded-md border border-hairline p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-medium text-forest">{w.name}</h2>
                  <p className="text-xs text-subdued">
                    {w.locality} · {distMap.get(w.districtId)}
                  </p>
                </div>
                <TrustBadge status={w.verificationStatus} />
              </div>
              <p className="text-xs text-charcoal/80">{w.story}</p>
              <div className="text-xs text-subdued flex flex-wrap gap-4 tabular-nums">
                <span>Weekly Cap: {w.weeklyCapacityUnits} pcs</span>
                <span>Wholesale Base: {formatInr(w.baseWholesalePricePaise)}</span>
                <span>Tier: {w.qualityTier}</span>
              </div>
              {members.length > 0 && (
                <div className="pt-2 border-t border-hairline flex flex-wrap gap-2">
                  {members.map((m) => (
                    <Link
                      key={m.id}
                      href={`/artisans/${m.slug}`}
                      className="text-xs px-2.5 py-1 rounded-sm bg-linen text-forest hover:underline"
                    >
                      {m.consentedPublicName}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
