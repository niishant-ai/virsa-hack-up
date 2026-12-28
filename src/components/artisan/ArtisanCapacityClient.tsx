"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";

interface SlotItem {
  id: string;
  weekStartDate: string;
  totalUnits: number;
  committedUnits: number;
  eligibleProductionDays: number;
}

export function ArtisanCapacityClient({
  slots,
  locale,
}: {
  slots: SlotItem[];
  locale: "en" | "hi";
}) {
  const router = useRouter();
  const [values, setValues] = useState<Record<string, { total: number; days: number }>>(
    Object.fromEntries(
      slots.map((s) => [s.id, { total: s.totalUnits, days: s.eligibleProductionDays }])
    )
  );
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function saveSlot(slotId: string) {
    const cur = values[slotId];
    if (!cur) return;
    setSavingId(slotId);
    setSavedId(null);
    setError(null);
    try {
      const res = await fetch("/api/artisan/capacity", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slotId,
          totalUnits: Number(cur.total),
          eligibleProductionDays: Number(cur.days),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to update capacity.");
      } else {
        setSavedId(slotId);
        router.refresh();
      }
    } catch {
      setError("Network error while saving capacity.");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-4">
      {error ? (
        <div className="p-3 rounded-sm bg-terracotta/10 border border-terracotta/30 text-sm text-terracotta">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {slots.map((slot) => {
          const cur = values[slot.id] ?? { total: slot.totalUnits, days: slot.eligibleProductionDays };
          const available = Math.max(0, cur.total - slot.committedUnits);
          return (
            <div key={slot.id} className="p-5 rounded-md bg-white border border-hairline space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-subdued">
                    {locale === "hi" ? "सप्ताह प्रारंभ" : "Week Starting"}
                  </p>
                  <p className="font-medium text-charcoal tabular-nums">{slot.weekStartDate}</p>
                </div>
                <span className="text-xs px-2.5 py-1 rounded-sm bg-linen text-forest font-medium tabular-nums">
                  {available} {locale === "hi" ? "उपलब्ध" : "free"} / {slot.committedUnits}{" "}
                  {locale === "hi" ? "बुक" : "booked"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs space-y-1">
                  <span className="text-subdued">
                    {locale === "hi" ? "कुल साप्ताहिक क्षमता" : "Total Weekly Units"}
                  </span>
                  <input
                    type="number"
                    min={slot.committedUnits}
                    max={200}
                    value={cur.total}
                    onChange={(e) =>
                      setValues((prev) => ({
                        ...prev,
                        [slot.id]: { ...cur, total: Number(e.target.value) },
                      }))
                    }
                    className="w-full h-10 px-3 rounded-sm border border-hairline bg-ivory text-charcoal tabular-nums"
                  />
                </label>

                <label className="block text-xs space-y-1">
                  <span className="text-subdued">
                    {locale === "hi" ? "कार्य दिवस / सप्ताह" : "Working Days / Wk"}
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={7}
                    value={cur.days}
                    onChange={(e) =>
                      setValues((prev) => ({
                        ...prev,
                        [slot.id]: { ...cur, days: Number(e.target.value) },
                      }))
                    }
                    className="w-full h-10 px-3 rounded-sm border border-hairline bg-ivory text-charcoal tabular-nums"
                  />
                </label>
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => saveSlot(slot.id)}
                  disabled={savingId === slot.id}
                  className="px-4 py-2 rounded-sm bg-forest text-ivory text-xs font-medium inline-flex items-center gap-1.5 hover:bg-deep-ink disabled:opacity-60"
                >
                  {savingId === slot.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  {locale === "hi" ? "क्षमता सहेजें" : "Save Week"}
                </button>
                {savedId === slot.id ? (
                  <span className="text-xs text-forest inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {locale === "hi" ? "सहेजा गया" : "Saved"}
                  </span>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
