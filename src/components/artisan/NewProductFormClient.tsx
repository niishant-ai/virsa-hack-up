"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, AlertCircle, CheckCircle2 } from "lucide-react";

export function NewProductFormClient({
  workshopId,
  locale,
}: {
  workshopId: string;
  locale: "en" | "hi";
}) {
  const router = useRouter();
  const [hindiNote, setHindiNote] = useState(
    "सफेद सूती कुर्ता, हाथ की चिकनकारी, बनाने में 5 दिन लगते हैं"
  );
  const [assisting, setAssisting] = useState(false);
  const [aiStatus, setAiStatus] = useState<string | null>(null);
  const [missingInfo, setMissingInfo] = useState<string[]>([]);

  const [name, setName] = useState("");
  const [nameHi, setNameHi] = useState("");
  const [materials, setMaterials] = useState("100% Handloom Cotton");
  const [dimensions, setDimensions] = useState("Length 112 cm · Sizes S–XL");
  const [retailPriceInr, setRetailPriceInr] = useState(3200);
  const [wholesalePriceInr, setWholesalePriceInr] = useState(2150);
  const [minimumOrderQty, setMinimumOrderQty] = useState(10);
  const [productionLeadDays, setProductionLeadDays] = useState(5);
  const [stockQuantity, setStockQuantity] = useState(6);
  const [story, setStory] = useState("");
  const [storyHi, setStoryHi] = useState("");
  const [tags, setTags] = useState("chikankari,cotton,lucknow");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function runHindiAssistant() {
    setAssisting(true);
    setAiStatus(null);
    setMissingInfo([]);
    try {
      const res = await fetch("/api/ai/listing-assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ artisanNote: hindiNote }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAiStatus(json.error || "Assistant unavailable — you can fill all fields manually below.");
      } else if (json.data) {
        const d = json.data;
        setName(d.titleEn);
        setNameHi(d.titleHi);
        setStory(d.descriptionEn);
        setStoryHi(d.descriptionHi);
        setMaterials(d.material);
        setProductionLeadDays(d.productionLeadDays);
        setTags((d.suggestedTags || []).join(","));
        setMissingInfo(d.missingInfoToConfirm || []);
        setAiStatus(
          json.source === "gemini"
            ? `Draft generated via Gemini (${json.modelUsed}). Please review every detail before publishing.`
            : json.warning || "Draft prepared with local structured fallback. Review all fields before publishing."
        );
      }
    } catch {
      setAiStatus("AI service unreachable — manual listing form remains fully available below.");
    } finally {
      setAssisting(false);
    }
  }

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workshopId,
          name,
          nameHi,
          materials,
          dimensions,
          retailPriceInr: Number(retailPriceInr),
          wholesalePriceInr: Number(wholesalePriceInr),
          minimumOrderQty: Number(minimumOrderQty),
          productionLeadDays: Number(productionLeadDays),
          stockQuantity: Number(stockQuantity),
          story,
          storyHi,
          tags,
          primaryImage: "/images/lucknow-chikankari-kurta.webp",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to publish product.");
      } else {
        router.push("/artisan/products");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Gemini Feature A Card */}
      <div className="bg-linen/80 rounded-md border border-hairline p-5 sm:p-6 space-y-4">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-forest flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brass" />
            {locale === "hi"
              ? "हिंदी में संक्षिप्त विवरण लिखें — सहायक अंग्रेजी व हिंदी ड्राफ्ट बनाएगा"
              : "Describe your piece in Hindi or English — Gemini Listing Assistant"}
          </p>
          <p className="text-xs text-subdued">
            Never invents GI status, certifications, awards, or purity claims. You must review and confirm before publishing.
          </p>
        </div>

        <textarea
          rows={2}
          value={hindiNote}
          onChange={(e) => setHindiNote(e.target.value)}
          className="w-full px-3.5 py-3 rounded-sm border border-hairline bg-white text-base font-devanagari"
        />

        <button
          type="button"
          onClick={runHindiAssistant}
          disabled={assisting}
          className="px-5 py-3 rounded-sm bg-forest hover:bg-forest-deep text-ivory text-sm font-medium disabled:opacity-50"
        >
          {assisting
            ? locale === "hi"
              ? "ड्राफ्ट तैयार हो रहा है..."
              : "Preparing structured draft..."
            : locale === "hi"
              ? "सहायक से विवरण बनाएं"
              : "Generate Bilingual Draft"}
        </button>

        {aiStatus && (
          <p className="text-xs text-forest flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {aiStatus}
          </p>
        )}

        {missingInfo.length > 0 && (
          <div className="p-3.5 rounded-sm bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-1">
            <p className="font-semibold flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5" />
              Confirm these details before publishing:
            </p>
            <ul className="list-disc pl-5 space-y-0.5">
              {missingInfo.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Full Manual & Reviewed Form */}
      <form
        onSubmit={handlePublish}
        className="bg-white rounded-md border border-hairline p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-subdued mb-1">
              Product Title (English)
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="White Hand-Embroidered Cotton Chikankari Kurta"
              className="w-full px-3 py-2.5 rounded-sm border border-hairline bg-ivory text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-subdued mb-1">
              उत्पाद का नाम (हिन्दी)
            </label>
            <input
              value={nameHi}
              onChange={(e) => setNameHi(e.target.value)}
              placeholder="सफेद हाथ की चिकनकारी सूती कुर्ता"
              className="w-full px-3 py-2.5 rounded-sm border border-hairline bg-ivory text-sm font-devanagari"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-subdued mb-1">
              Description (English)
            </label>
            <textarea
              required
              rows={3}
              value={story}
              onChange={(e) => setStory(e.target.value)}
              className="w-full px-3 py-2 rounded-sm border border-hairline bg-ivory text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-subdued mb-1">
              विवरण (हिन्दी)
            </label>
            <textarea
              rows={3}
              value={storyHi}
              onChange={(e) => setStoryHi(e.target.value)}
              className="w-full px-3 py-2 rounded-sm border border-hairline bg-ivory text-sm font-devanagari"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-medium text-subdued mb-1">
              {locale === "hi" ? "खुदरा कीमत (₹)" : "Retail Price (₹)"}
            </label>
            <input
              type="number"
              required
              min={100}
              value={retailPriceInr}
              onChange={(e) => setRetailPriceInr(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-sm border border-hairline bg-ivory text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-subdued mb-1">
              {locale === "hi" ? "थोक कीमत (₹)" : "Wholesale Price (₹)"}
            </label>
            <input
              type="number"
              required
              min={100}
              value={wholesalePriceInr}
              onChange={(e) => setWholesalePriceInr(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-sm border border-hairline bg-ivory text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-subdued mb-1">
              {locale === "hi" ? "बनाने के दिन" : "Lead Time (days)"}
            </label>
            <input
              type="number"
              required
              min={1}
              value={productionLeadDays}
              onChange={(e) => setProductionLeadDays(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-sm border border-hairline bg-ivory text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-subdued mb-1">
              {locale === "hi" ? "तैयार स्टॉक" : "Ready Stock"}
            </label>
            <input
              type="number"
              required
              min={0}
              value={stockQuantity}
              onChange={(e) => setStockQuantity(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-sm border border-hairline bg-ivory text-sm tabular-nums"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-subdued mb-1">Material</label>
            <input
              required
              value={materials}
              onChange={(e) => setMaterials(e.target.value)}
              className="w-full px-3 py-2 rounded-sm border border-hairline bg-ivory text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-subdued mb-1">Dimensions</label>
            <input
              required
              value={dimensions}
              onChange={(e) => setDimensions(e.target.value)}
              className="w-full px-3 py-2 rounded-sm border border-hairline bg-ivory text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-subdued mb-1">MOQ (Wholesale)</label>
            <input
              type="number"
              min={1}
              value={minimumOrderQty}
              onChange={(e) => setMinimumOrderQty(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-sm border border-hairline bg-ivory text-sm tabular-nums"
            />
          </div>
        </div>

        {error && <p className="text-xs text-terracotta">{error}</p>}

        <button
          type="submit"
          disabled={saving}
          className="w-full sm:w-auto px-6 py-3 rounded-sm bg-terracotta hover:bg-terracotta-dark text-white text-sm font-medium disabled:opacity-50"
        >
          {saving
            ? locale === "hi"
              ? "सहेजा जा रहा है..."
              : "Publishing..."
            : locale === "hi"
              ? "समीक्षा के बाद प्रकाशित करें"
              : "Approve & Publish Listing"}
        </button>
      </form>
    </div>
  );
}
