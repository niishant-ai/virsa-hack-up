import { db, crafts } from "@/db";
import { getSession } from "@/server/auth";
import { WholesalePlannerClient } from "@/components/wholesale/WholesalePlannerClient";

export const dynamic = "force-dynamic";

export default async function WholesalePage() {
  const [craftRows, session] = await Promise.all([
    db.select().from(crafts),
    getSession(),
  ]);

  return (
    <div className="max-w-editorial mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14 space-y-10">
      <div className="max-w-3xl space-y-2.5">
        <p className="text-xs tracking-[0.14em] text-brass font-medium">
          CAPACITY-AWARE WHOLESALE INFRASTRUCTURE
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl text-[#2b251f]">
          Source handmade batches matched to real workshop capacity
        </h1>
        <p className="text-sm sm:text-base text-charcoal/80 leading-relaxed">
          Request quantities larger than any single Lucknow workshop can craft alone. VIRSA deterministically computes free weekly capacity across eligible workshops, respects existing bookings and finishing buffers, and prepares a transparent cooperative allocation before reserving loom time.
        </p>
      </div>

      <WholesalePlannerClient
        crafts={craftRows.map((c) => ({ id: c.id, name: c.name }))}
        isSignedIn={Boolean(session)}
      />
    </div>
  );
}
