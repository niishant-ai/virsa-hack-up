"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { formatInr } from "@/lib/utils";

interface RequestItem {
  id: string;
  requestCode: string;
  title: string;
  buyerOrganization: string;
  proposedQuantity: number;
  unitPricePaise: number;
  estimatedCompletionDate: string;
  status: string;
  capacityReserved: boolean;
}

export function ArtisanRequestsClient({
  items,
  locale,
}: {
  items: RequestItem[];
  locale: "en" | "hi";
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [counterPrice, setCounterPrice] = useState<Record<string, number>>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  async function respond(id: string, action: "ACCEPT" | "COUNTEROFFER" | "DECLINE") {
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/allocations/${id}/respond`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          ...(action === "COUNTEROFFER" && counterPrice[id]
            ? { counterOfferPriceInr: counterPrice[id] }
            : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Action failed.");
      } else {
        setFeedback(
          action === "ACCEPT"
            ? locale === "hi"
              ? `प्रस्ताव स्वीकार किया गया। ${data.reservedTotal} पीस की क्षमता सुरक्षित कर दी गई है।`
              : `Offer accepted! ${data.reservedTotal} units transactionally reserved in your workshop schedule.`
            : locale === "hi"
              ? "आपकी प्रतिक्रिया भेज दी गई है।"
              : `Response (${action}) recorded.`
        );
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      {feedback && (
        <div className="p-4 rounded-sm bg-forest/10 border border-forest/30 text-sm text-forest flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {items.map((it) => (
        <div
          key={it.id}
          className="bg-white rounded-md border border-hairline p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-mono text-xs font-semibold text-brass">{it.requestCode}</p>
              <h2 className="text-lg font-semibold text-forest mt-0.5">{it.title}</h2>
              <p className="text-xs text-subdued">{it.buyerOrganization}</p>
            </div>
            <span className="px-3 py-1 rounded-sm bg-linen text-forest text-xs font-semibold">
              {it.status}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 text-sm bg-ivory p-3.5 rounded-sm border border-hairline">
            <div>
              <p className="text-[11px] text-subdued">
                {locale === "hi" ? "मात्रा" : "Your Share"}
              </p>
              <p className="font-semibold text-forest tabular-nums">{it.proposedQuantity} pcs</p>
            </div>
            <div>
              <p className="text-[11px] text-subdued">
                {locale === "hi" ? "प्रति पीस कीमत" : "Unit Price"}
              </p>
              <p className="font-semibold text-charcoal tabular-nums">
                {formatInr(it.unitPricePaise)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-subdued">
                {locale === "hi" ? "पूर्णता तिथि" : "Target Date"}
              </p>
              <p className="font-semibold text-charcoal tabular-nums">
                {it.estimatedCompletionDate}
              </p>
            </div>
          </div>

          {it.status === "PROPOSED" && (
            <div className="space-y-3 pt-1">
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  disabled={busyId === it.id}
                  onClick={() => respond(it.id, "ACCEPT")}
                  className="flex-1 py-3 px-5 rounded-sm bg-terracotta hover:bg-terracotta-dark text-white text-sm font-semibold disabled:opacity-50"
                >
                  {locale === "hi" ? "प्रस्ताव स्वीकार करें" : "Accept Offer & Reserve Capacity"}
                </button>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder={String(Math.round(it.unitPricePaise / 100) + 100)}
                    value={counterPrice[it.id] ?? ""}
                    onChange={(e) =>
                      setCounterPrice((prev) => ({
                        ...prev,
                        [it.id]: Number(e.target.value),
                      }))
                    }
                    className="w-28 px-3 py-2.5 rounded-sm border border-hairline bg-ivory text-sm tabular-nums"
                    aria-label="Counteroffer unit price INR"
                  />
                  <button
                    type="button"
                    disabled={busyId === it.id}
                    onClick={() => respond(it.id, "COUNTEROFFER")}
                    className="px-4 py-2.5 rounded-sm border border-forest/30 bg-white text-forest text-xs font-medium"
                  >
                    {locale === "hi" ? "नई कीमत भेजें" : "Counteroffer"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
