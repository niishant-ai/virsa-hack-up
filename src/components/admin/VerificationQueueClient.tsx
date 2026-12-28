"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TrustBadge } from "@/components/ui/TrustBadge";

interface QueueItem {
  id: string;
  passportPublicId: string;
  productName: string;
  currentTrustStatus: string;
  targetTrustStatus: string;
  status: string;
  evidenceNotes: string;
  reviewerNotes: string | null;
}

export function VerificationQueueClient({
  items,
  suspiciousScans,
}: {
  items: QueueItem[];
  suspiciousScans: Array<{
    id: string;
    publicIdQueried: string;
    suspiciousReportNote: string | null;
    reporterLocation: string | null;
  }>;
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function decide(id: string, decision: "APPROVED" | "REJECTED") {
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch("/api/verifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          verificationRequestId: id,
          decision,
          reviewerNotes:
            decision === "APPROVED"
              ? "Evidence register inspected and approved."
              : "Insufficient batch evidence provided; returned for clarification.",
        }),
      });
      const data = await res.json();
      if (!res.ok) setFeedback(data.error || "Unable to update verification.");
      else {
        setFeedback(`Verification request marked ${decision}.`);
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-8">
      {feedback && (
        <div className="p-3.5 rounded-sm bg-linen border border-forest/30 text-xs text-forest">
          {feedback}
        </div>
      )}

      <div className="space-y-4">
        {items.map((it) => (
          <div
            key={it.id}
            className="bg-white rounded-md border border-hairline p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/passport/${it.passportPublicId}`}
                  className="font-mono text-sm font-semibold text-forest underline"
                >
                  {it.passportPublicId}
                </Link>
                <TrustBadge status={it.currentTrustStatus} />
                <span className="text-xs text-subdued">→ Target: {it.targetTrustStatus}</span>
              </div>
              <p className="text-sm font-medium text-charcoal">{it.productName}</p>
              <p className="text-xs text-subdued">{it.evidenceNotes}</p>
              {it.reviewerNotes && (
                <p className="text-xs text-forest">Reviewer note: {it.reviewerNotes}</p>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {it.status === "PENDING" ? (
                <>
                  <button
                    type="button"
                    disabled={busyId === it.id}
                    onClick={() => decide(it.id, "APPROVED")}
                    className="px-3.5 py-2 rounded-sm bg-forest text-ivory text-xs font-medium disabled:opacity-50"
                  >
                    Approve Tier
                  </button>
                  <button
                    type="button"
                    disabled={busyId === it.id}
                    onClick={() => decide(it.id, "REJECTED")}
                    className="px-3.5 py-2 rounded-sm border border-terracotta/40 text-terracotta text-xs font-medium disabled:opacity-50"
                  >
                    Return
                  </button>
                </>
              ) : (
                <span className="text-xs font-medium px-2.5 py-1 rounded-sm bg-linen text-forest">
                  {it.status}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      <section className="space-y-3">
        <h2 className="font-editorial text-2xl text-forest">
          Suspicious QR Scan Reports ({suspiciousScans.length})
        </h2>
        {suspiciousScans.length === 0 ? (
          <p className="text-xs text-subdued">No suspicious scan reports logged yet.</p>
        ) : (
          <div className="space-y-2">
            {suspiciousScans.map((s) => (
              <div key={s.id} className="p-4 rounded-sm bg-white border border-terracotta/30 text-xs">
                <p className="font-mono font-semibold text-terracotta">{s.publicIdQueried}</p>
                <p className="text-charcoal mt-1">{s.suspiciousReportNote}</p>
                {s.reporterLocation && (
                  <p className="text-subdued mt-0.5">Location: {s.reporterLocation}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
