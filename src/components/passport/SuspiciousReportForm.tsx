"use client";

import React, { useState } from "react";
import { Flag, CheckCircle2 } from "lucide-react";

export function SuspiciousReportForm({ publicId }: { publicId: string }) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [location, setLocation] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/verify/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publicId, note, reporterLocation: location }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit report.");
      } else {
        setDone(true);
        setNote("");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-white rounded-md border border-hairline p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-medium text-charcoal">
          <Flag className="w-4 h-4 text-terracotta" />
          <span>Suspect a duplicated or altered QR label?</span>
        </div>
        {!open && !done && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="text-xs font-medium text-terracotta underline underline-offset-4"
          >
            Report suspicious scan
          </button>
        )}
      </div>

      {done && (
        <p className="text-xs text-forest flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4" />
          Thank you. Your report has been logged for cooperative and reviewer inspection.
        </p>
      )}

      {open && !done && (
        <form onSubmit={handleSubmit} className="space-y-3 pt-2">
          <div>
            <label className="block text-xs text-subdued mb-1">
              What looks unusual about this tag or item?
            </label>
            <textarea
              required
              minLength={5}
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., Printed tag appears photocopied or attached to a different garment..."
              className="w-full px-3 py-2 text-xs rounded-sm border border-hairline bg-ivory"
            />
          </div>
          <div>
            <label className="block text-xs text-subdued mb-1">City / Country (optional)</label>
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., London, UK"
              className="w-full px-3 py-1.5 text-xs rounded-sm border border-hairline bg-ivory"
            />
          </div>
          {error && <p className="text-xs text-terracotta">{error}</p>}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-sm bg-terracotta text-white text-xs font-medium disabled:opacity-50"
            >
              {submitting ? "Submitting..." : "Submit Suspicious Scan Report"}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-3 py-2 text-xs text-subdued"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
