"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, Calculator, AlertTriangle, CheckCircle2, ArrowRight, Layers } from "lucide-react";
import type { AllocationPlanResult } from "@/lib/allocation-engine";
import { formatInr, formatIndicativeCurrency } from "@/lib/utils";
import { TrustBadge } from "@/components/ui/TrustBadge";

export function WholesalePlannerClient({
  crafts,
  isSignedIn,
}: {
  crafts: Array<{ id: string; name: string }>;
  isSignedIn: boolean;
}) {
  const router = useRouter();

  // Feature B: Natural-language interpreter state
  const [nlPrompt, setNlPrompt] = useState(
    "I need 60 white embroidered Chikankari cotton kurtas for my London boutique within 30 days under ₹2,500 per piece."
  );
  const [interpreting, setInterpreting] = useState(false);
  const [missingReqs, setMissingReqs] = useState<string[]>([]);
  const [aiNote, setAiNote] = useState<string | null>(null);

  // Structured wholesale request fields
  const [title, setTitle] = useState("60 Handmade Lucknow Chikankari Cotton Kurtas");
  const [buyerOrganization, setBuyerOrganization] = useState("Mayfair Atelier Ltd., London");
  const [destinationCountry, setDestinationCountry] = useState("United Kingdom");
  const [preferredCurrency, setPreferredCurrency] = useState<"INR" | "GBP" | "USD" | "EUR">("GBP");
  const [craftId, setCraftId] = useState("craft_chikankari");
  const [material, setMaterial] = useState("Cotton");
  const [qualityTier, setQualityTier] = useState<"STANDARD" | "PREMIUM" | "HEIRLOOM">("PREMIUM");
  const [requestedQuantity, setRequestedQuantity] = useState(60);
  const [deliveryWindowDays, setDeliveryWindowDays] = useState(30);
  const [maxUnitBudgetInr, setMaxUnitBudgetInr] = useState(2500);
  const [notes, setNotes] = useState("Individual Craft Passport QR tags required per garment.");

  const [computing, setComputing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [plan, setPlan] = useState<AllocationPlanResult | null>(null);
  const [planExplanation, setPlanExplanation] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  async function handleInterpret() {
    setInterpreting(true);
    setAiNote(null);
    setMissingReqs([]);
    try {
      const res = await fetch("/api/ai/wholesale-interpret", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: nlPrompt }),
      });
      const json = await res.json();
      if (res.ok && json.data) {
        const d = json.data;
        setTitle(d.title);
        setMaterial(d.material);
        setQualityTier(d.qualityTier);
        setDestinationCountry(d.destinationCountry);
        if (d.requestedQuantity) setRequestedQuantity(d.requestedQuantity);
        if (d.deliveryWindowDays) setDeliveryWindowDays(d.deliveryWindowDays);
        if (d.maxUnitBudgetInr) setMaxUnitBudgetInr(d.maxUnitBudgetInr);
        setMissingReqs(d.missingRequirements || []);
        setAiNote(
          json.source === "gemini"
            ? `Parsed via Gemini (${json.modelUsed}). Please confirm all fields before running capacity allocation.`
            : json.warning || "Parsed via deterministic local extractor. Confirm fields below."
        );
      }
    } finally {
      setInterpreting(false);
    }
  }

  async function runAllocation(previewOnly: boolean) {
    setError(null);
    if (previewOnly) setComputing(true);
    else setSubmitting(true);

    try {
      const res = await fetch("/api/wholesale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          buyerOrganization,
          destinationCountry,
          preferredCurrency,
          craftId,
          material,
          qualityTier,
          requestedQuantity: Number(requestedQuantity),
          deliveryWindowDays: Number(deliveryWindowDays),
          maxUnitBudgetInr: Number(maxUnitBudgetInr),
          notes,
          previewOnly,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to compute wholesale allocation.");
      } else {
        setPlan(data.plan);
        setPlanExplanation(data.aiExplanation);
        if (!previewOnly && data.referenceCode) {
          setSubmittedRef(data.referenceCode);
          router.refresh();
        }
      }
    } finally {
      setComputing(false);
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Natural Language Intake (Gemini Feature B) */}
      <div className="bg-linen/70 rounded-md border border-hairline p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-forest flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-brass" />
            Natural-Language Requirement Interpreter (Gemini Assisted)
          </p>
          <span className="text-[11px] text-subdued">
            Extracts parameters only — never calculates capacity or prices
          </span>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            value={nlPrompt}
            onChange={(e) => setNlPrompt(e.target.value)}
            className="flex-1 px-3.5 py-2.5 rounded-sm border border-hairline bg-white text-sm"
            placeholder="e.g. I need 40 white embroidered kurtas for my London boutique next month."
          />
          <button
            type="button"
            onClick={handleInterpret}
            disabled={interpreting}
            className="px-4 py-2.5 rounded-sm bg-forest hover:bg-forest-deep text-ivory text-xs font-medium shrink-0 disabled:opacity-50"
          >
            {interpreting ? "Interpreting..." : "Fill Structured Form"}
          </button>
        </div>
        {aiNote && <p className="text-xs text-subdued">{aiNote}</p>}
        {missingReqs.length > 0 && (
          <div className="p-3 rounded-sm bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-1">
            <p className="font-semibold">Missing requirements to confirm before ordering:</p>
            <ul className="list-disc pl-4 space-y-0.5">
              {missingReqs.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Main Two-Column Planner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 bg-white rounded-md border border-hairline p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-hairline pb-3">
            <h2 className="font-editorial text-2xl text-forest">Wholesale Specification</h2>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setRequestedQuantity(60);
                  setDeliveryWindowDays(30);
                  setMaxUnitBudgetInr(2500);
                  setTitle("60 Handmade Lucknow Chikankari Cotton Kurtas");
                }}
                className="text-[11px] px-2 py-1 rounded-sm bg-linen text-forest hover:bg-hairline"
              >
                60 / 30d
              </button>
              <button
                type="button"
                onClick={() => {
                  setRequestedQuantity(120);
                  setDeliveryWindowDays(14);
                  setMaxUnitBudgetInr(2500);
                  setTitle("120 Rush Chikankari Kurtas (Shortfall Test)");
                }}
                className="text-[11px] px-2 py-1 rounded-sm bg-linen text-terracotta hover:bg-hairline"
              >
                120 / 14d (Shortfall)
              </button>
            </div>
          </div>

          <div className="space-y-3 text-sm">
            <div>
              <label className="block text-xs text-subdued mb-1">Order Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-sm border border-hairline bg-ivory text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-subdued mb-1">Buyer Organization</label>
                <input
                  value={buyerOrganization}
                  onChange={(e) => setBuyerOrganization(e.target.value)}
                  className="w-full px-3 py-2 rounded-sm border border-hairline bg-ivory text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-subdued mb-1">Destination Country</label>
                <input
                  value={destinationCountry}
                  onChange={(e) => setDestinationCountry(e.target.value)}
                  className="w-full px-3 py-2 rounded-sm border border-hairline bg-ivory text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-subdued mb-1">Craft Cluster</label>
                <select
                  value={craftId}
                  onChange={(e) => setCraftId(e.target.value)}
                  className="w-full px-3 py-2 rounded-sm border border-hairline bg-ivory text-sm"
                >
                  {crafts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-subdued mb-1">Material</label>
                <input
                  value={material}
                  onChange={(e) => setMaterial(e.target.value)}
                  className="w-full px-3 py-2 rounded-sm border border-hairline bg-ivory text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-subdued mb-1">Quantity (pcs)</label>
                <input
                  type="number"
                  min={5}
                  max={1000}
                  value={requestedQuantity}
                  onChange={(e) => setRequestedQuantity(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-sm border border-hairline bg-ivory text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs text-subdued mb-1">Window (days)</label>
                <input
                  type="number"
                  min={7}
                  max={180}
                  value={deliveryWindowDays}
                  onChange={(e) => setDeliveryWindowDays(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-sm border border-hairline bg-ivory text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs text-subdued mb-1">Max Budget (₹)</label>
                <input
                  type="number"
                  min={200}
                  max={500000}
                  value={maxUnitBudgetInr}
                  onChange={(e) => setMaxUnitBudgetInr(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-sm border border-hairline bg-ivory text-sm tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-subdued mb-1">Quality Tier</label>
                <select
                  value={qualityTier}
                  onChange={(e) =>
                    setQualityTier(e.target.value as "STANDARD" | "PREMIUM" | "HEIRLOOM")
                  }
                  className="w-full px-3 py-2 rounded-sm border border-hairline bg-ivory text-sm"
                >
                  <option value="STANDARD">Standard</option>
                  <option value="PREMIUM">Premium</option>
                  <option value="HEIRLOOM">Heirloom</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-subdued mb-1">Display Currency</label>
                <select
                  value={preferredCurrency}
                  onChange={(e) =>
                    setPreferredCurrency(e.target.value as "INR" | "GBP" | "USD" | "EUR")
                  }
                  className="w-full px-3 py-2 rounded-sm border border-hairline bg-ivory text-sm"
                >
                  <option value="GBP">GBP (£ indicative)</option>
                  <option value="INR">INR (₹)</option>
                  <option value="USD">USD ($ indicative)</option>
                  <option value="EUR">EUR (€ indicative)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-subdued mb-1">Specification Notes</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-sm border border-hairline bg-ivory text-sm"
              />
            </div>

            {error && (
              <p className="text-xs text-terracotta bg-terracotta/10 p-3 rounded-sm">{error}</p>
            )}

            <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => runAllocation(true)}
                disabled={computing || submitting}
                className="flex-1 py-2.5 px-4 rounded-sm bg-forest hover:bg-forest-deep text-ivory text-sm font-medium inline-flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Calculator className="w-4 h-4" />
                {computing ? "Calculating..." : "Check Cluster Capacity"}
              </button>
              <button
                type="button"
                onClick={() => runAllocation(false)}
                disabled={computing || submitting}
                className="flex-1 py-2.5 px-4 rounded-sm bg-terracotta hover:bg-terracotta-dark text-white text-sm font-medium disabled:opacity-50"
              >
                {submitting ? "Submitting..." : "Submit Wholesale Request"}
              </button>
            </div>

            {!isSignedIn && (
              <p className="text-[11px] text-subdued">
                Tip: You can preview capacity without signing in. To persist a request to the cooperative queue,{" "}
                <Link href="/demo" className="text-forest underline">
                  activate Demo Buyer
                </Link>{" "}
                or sign in.
              </p>
            )}
          </div>
        </div>

        {/* Deterministic Allocation Engine Output */}
        <div className="lg:col-span-7 space-y-5">
          {submittedRef && (
            <div className="p-5 rounded-md bg-forest/10 border border-forest/30 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-forest flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Wholesale Request {submittedRef} Submitted to Cooperative
                </p>
                <p className="text-xs text-charcoal/80">
                  Proposed workshop allocations are ready for cooperative review and individual artisan acceptance.
                </p>
              </div>
              <Link
                href="/buyer/quotes"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-forest text-ivory text-xs font-medium"
              >
                View Buyer Quotes <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          {!plan ? (
            <div className="bg-white rounded-md border border-hairline p-10 text-center space-y-3">
              <Layers className="w-8 h-8 text-brass mx-auto" />
              <h3 className="font-editorial text-3xl text-forest">
                Run the Capacity Allocation Engine
              </h3>
              <p className="text-sm text-subdued max-w-md mx-auto">
                Click &ldquo;Check Cluster Capacity&rdquo; to inspect eligible Lucknow workshops, committed weekly bookings, proposed split, merchandise pricing, and shortfall alternatives.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-md border border-hairline p-6 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-hairline pb-4">
                <div>
                  <p className="text-xs tracking-[0.12em] text-brass font-medium">
                    DETERMINISTIC CAPACITY ALLOCATION RESULT
                  </p>
                  <h3 className="font-editorial text-3xl text-forest mt-0.5">
                    {plan.feasible
                      ? `Fulfillable across ${plan.allocations.length} eligible workshops`
                      : `Capacity shortfall of ${plan.capacityShortfall} units in requested window`}
                  </h3>
                </div>
                {plan.feasible ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-forest/10 text-forest text-xs font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Feasible
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-terracotta/12 text-terracotta-dark text-xs font-medium">
                    <AlertTriangle className="w-3.5 h-3.5" /> Shortfall Detected
                  </span>
                )}
              </div>

              {/* Plain-language explanation */}
              <p className="text-sm text-charcoal/85 leading-relaxed bg-ivory p-4 rounded-sm border border-hairline">
                {planExplanation || plan.summaryExplanation}
              </p>

              {/* Key Numbers */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                <div className="p-3 rounded-sm bg-ivory border border-hairline">
                  <p className="text-[11px] text-subdued">Allocated / Requested</p>
                  <p className="font-semibold text-forest tabular-nums mt-0.5">
                    {plan.allocatedQuantity} / {plan.requestedQuantity} pcs
                  </p>
                </div>
                <div className="p-3 rounded-sm bg-ivory border border-hairline">
                  <p className="text-[11px] text-subdued">Merchandise Subtotal</p>
                  <p className="font-semibold text-forest tabular-nums mt-0.5">
                    {formatInr(plan.merchandiseSubtotalPaise)}
                  </p>
                  {preferredCurrency !== "INR" && (
                    <p className="text-[10px] text-subdued tabular-nums">
                      {formatIndicativeCurrency(plan.merchandiseSubtotalPaise, preferredCurrency)}
                    </p>
                  )}
                </div>
                <div className="p-3 rounded-sm bg-ivory border border-hairline">
                  <p className="text-[11px] text-subdued">Target Date</p>
                  <p className="font-semibold text-charcoal tabular-nums mt-0.5">
                    {plan.targetDeliveryDate}
                  </p>
                </div>
                <div className="p-3 rounded-sm bg-ivory border border-hairline">
                  <p className="text-[11px] text-subdued">Earliest Full Date</p>
                  <p className="font-semibold text-charcoal tabular-nums mt-0.5">
                    {plan.earliestFeasibleDate || "Unavailable"}
                  </p>
                </div>
              </div>

              {/* Shortfall options */}
              {!plan.feasible && (
                <div className="p-4 rounded-sm bg-terracotta/10 border border-terracotta/30 space-y-2 text-xs text-charcoal">
                  <p className="font-semibold text-terracotta-dark">
                    Options to resolve {plan.capacityShortfall}-unit shortfall:
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {plan.partialFulfilmentAvailable && (
                      <button
                        type="button"
                        onClick={() => {
                          setRequestedQuantity(plan.allocatedQuantity);
                        }}
                        className="px-3 py-1.5 rounded-sm bg-white border border-terracotta/40 text-terracotta-dark font-medium"
                      >
                        Switch to Partial Fulfilment ({plan.allocatedQuantity} pcs)
                      </button>
                    )}
                    {plan.earliestFeasibleDate && (
                      <button
                        type="button"
                        onClick={() => {
                          setDeliveryWindowDays(deliveryWindowDays + 21);
                        }}
                        className="px-3 py-1.5 rounded-sm bg-forest text-ivory font-medium"
                      >
                        Extend Window (+21 days)
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Workshop Allocation Table */}
              {plan.allocations.length > 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-hairline text-subdued">
                        <th className="py-2 pr-3 font-medium">Workshop</th>
                        <th className="py-2 px-2 font-medium text-right">Free Cap.</th>
                        <th className="py-2 px-2 font-medium text-right">Proposed</th>
                        <th className="py-2 px-2 font-medium text-right">Unit Price</th>
                        <th className="py-2 px-2 font-medium">Est. Completion</th>
                        <th className="py-2 pl-2 font-medium">Trust</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-hairline">
                      {plan.allocations.map((a) => (
                        <tr key={a.workshopId}>
                          <td className="py-3 pr-3">
                            <p className="font-medium text-charcoal">{a.workshopName}</p>
                            <p className="text-[11px] text-subdued">{a.locality}</p>
                          </td>
                          <td className="py-3 px-2 text-right tabular-nums text-subdued">
                            {a.availableCapacityInWindow}
                          </td>
                          <td className="py-3 px-2 text-right tabular-nums font-semibold text-forest">
                            {a.proposedQuantity} pcs
                          </td>
                          <td className="py-3 px-2 text-right tabular-nums">
                            {formatInr(a.unitPricePaise)}
                          </td>
                          <td className="py-3 px-2 tabular-nums">{a.estimatedCompletionDate}</td>
                          <td className="py-3 pl-2">
                            <TrustBadge status={a.verificationStatus} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <p className="text-[11px] text-subdued">
                Merchandise subtotal excludes GST, export courier charges, and destination customs duties. Capacity is only reserved transactionally after individual workshop acceptance.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
