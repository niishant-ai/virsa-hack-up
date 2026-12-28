import Link from "next/link";
import { eq, desc } from "drizzle-orm";
import { db, orderAllocations, workshops, wholesaleRequests } from "@/db";
import { AllocationControlClient } from "@/components/cooperative/AllocationControlClient";

export const dynamic = "force-dynamic";

export default async function CooperativeAllocationPage() {
  const rows = await db
    .select({
      allocation: orderAllocations,
      workshop: workshops,
      request: wholesaleRequests,
    })
    .from(orderAllocations)
    .innerJoin(workshops, eq(orderAllocations.workshopId, workshops.id))
    .innerJoin(wholesaleRequests, eq(orderAllocations.wholesaleRequestId, wholesaleRequests.id))
    .orderBy(desc(orderAllocations.createdAt));

  return (
    <div className="max-w-editorial mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
        <div>
          <p className="text-xs tracking-[0.14em] text-brass font-medium">COOPERATIVE WORKSPACE</p>
          <h1 className="font-editorial text-4xl text-forest">Workshop Allocations</h1>
        </div>
        <Link href="/cooperative" className="text-xs font-medium text-forest underline">
          ← Back to Cooperative Hub
        </Link>
      </div>

      <AllocationControlClient
        allocations={rows.map((r) => ({
          id: r.allocation.id,
          requestCode: r.request.referenceCode,
          requestTitle: r.request.title,
          workshopName: r.workshop.name,
          locality: r.workshop.locality,
          proposedQuantity: r.allocation.proposedQuantity,
          acceptedQuantity: r.allocation.acceptedQuantity,
          unitPricePaise: r.allocation.unitPricePaise,
          estimatedCompletionDate: r.allocation.estimatedCompletionDate,
          status: r.allocation.status,
          capacityReserved: r.allocation.capacityReserved,
        }))}
      />
    </div>
  );
}
