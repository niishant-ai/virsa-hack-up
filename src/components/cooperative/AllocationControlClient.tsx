"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { formatInr } from "@/lib/utils";

interface AllocRow {
  id: string;
  requestCode: string;
  requestTitle: string;
  workshopName: string;
  locality: string;
  proposedQuantity: number;
  acceptedQuantity: number;
  unitPricePaise: number;
  estimatedCompletionDate: string;
  status: string;
  capacityReserved: boolean;
}

export function AllocationControlClient({ allocations }: { allocations: AllocRow[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function triggerAction(id: string, action: "ACCEPT" | "CANCEL") {
    setBusyId(id);
    setMessage(null);
    try {
      const res = await fetch(`/api/allocations/${id}/respond`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || "Action failed.");
      } else {
        setMessage(
          action === "CANCEL"
            ? `Allocation cancelled; ${data.restoredUnits ?? 0} reserved units restored to workshop capacity.`
            : `Allocation accepted; ${data.reservedTotal ?? 0} units reserved transactionally.`
        );
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      {message && (
        <div className="p-3.5 rounded-sm bg-linen border border-forest/25 text-xs text-forest">
          {message}
        </div>
      )}

      <div className="bg-white rounded-md border border-hairline overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-hairline bg-linen/50 text-subdued">
              <th className="py-3 px-4 font-medium">Request</th>
              <th className="py-3 px-4 font-medium">Workshop</th>
              <th className="py-3 px-4 font-medium text-right">Qty</th>
              <th className="py-3 px-4 font-medium text-right">Unit Price</th>
              <th className="py-3 px-4 font-medium">Est. Completion</th>
              <th className="py-3 px-4 font-medium">Status</th>
              <th className="py-3 px-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {allocations.map((a) => (
              <tr key={a.id}>
                <td className="py-3 px-4">
                  <p className="font-mono font-semibold text-forest">{a.requestCode}</p>
                  <p className="text-subdued line-clamp-1 max-w-[220px]">{a.requestTitle}</p>
                </td>
                <td className="py-3 px-4">
                  <p className="font-medium text-charcoal">{a.workshopName}</p>
                  <p className="text-[11px] text-subdued">{a.locality}</p>
                </td>
                <td className="py-3 px-4 text-right tabular-nums font-medium">
                  {a.acceptedQuantity || a.proposedQuantity} pcs
                </td>
                <td className="py-3 px-4 text-right tabular-nums">
                  {formatInr(a.unitPricePaise)}
                </td>
                <td className="py-3 px-4 tabular-nums">{a.estimatedCompletionDate}</td>
                <td className="py-3 px-4">
                  <span className="px-2 py-0.5 rounded-sm bg-linen text-forest font-medium">
                    {a.status}
                  </span>
                  {a.capacityReserved && (
                    <span className="block text-[10px] text-subdued mt-0.5">Capacity reserved</span>
                  )}
                </td>
                <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                  {a.status === "PROPOSED" && (
                    <button
                      type="button"
                      disabled={busyId === a.id}
                      onClick={() => triggerAction(a.id, "ACCEPT")}
                      className="px-2.5 py-1 rounded-sm bg-forest text-ivory font-medium disabled:opacity-50"
                    >
                      Confirm &amp; Reserve
                    </button>
                  )}
                  {a.status !== "CANCELLED" && (
                    <button
                      type="button"
                      disabled={busyId === a.id}
                      onClick={() => triggerAction(a.id, "CANCEL")}
                      className="px-2.5 py-1 rounded-sm border border-terracotta/40 text-terracotta font-medium disabled:opacity-50"
                    >
                      Cancel &amp; Release
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
