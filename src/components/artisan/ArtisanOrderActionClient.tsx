"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Languages, Loader2 } from "lucide-react";

const NEXT_STAGES: Record<string, { value: string; labelEn: string; labelHi: string }[]> = {
  ACCEPTED: [{ value: "IN_PRODUCTION", labelEn: "Start Production", labelHi: "उत्पादन शुरू करें" }],
  IN_PRODUCTION: [
    { value: "IN_PRODUCTION", labelEn: "Log Completed Units", labelHi: "पूर्ण पीस दर्ज करें" },
    { value: "QUALITY_CHECK", labelEn: "Move to Quality Check", labelHi: "गुणवत्ता जांच के लिए भेजें" },
  ],
  QUALITY_CHECK: [{ value: "PACKED", labelEn: "Mark as Packed", labelHi: "पैकिंग पूर्ण करें" }],
  PACKED: [{ value: "DISPATCHED", labelEn: "Mark as Dispatched", labelHi: "डिस्पैच किया गया" }],
};

export function ArtisanOrderActionClient({
  orderId,
  allocationId,
  currentStage,
  remainingUnits,
  locale,
}: {
  orderId: string;
  allocationId?: string;
  currentStage: string;
  remainingUnits: number;
  locale: "en" | "hi";
}) {
  const router = useRouter();
  const options = NEXT_STAGES[currentStage] ?? [];
  const [newStage, setNewStage] = useState(options[0]?.value ?? currentStage);
  const [unitsDelta, setUnitsDelta] = useState(remainingUnits > 0 ? Math.min(2, remainingUnits) : 0);
  const [notes, setNotes] = useState("");
  const [notesHi, setNotesHi] = useState("");
  const [loading, setLoading] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleTranslate(targetLanguage: "en" | "hi") {
    const sourceText = targetLanguage === "en" ? notesHi || notes : notes || notesHi;
    if (!sourceText.trim()) return;
    setTranslating(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: sourceText, targetLanguage }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Translation failed.");
      } else if (targetLanguage === "en") {
        setNotes(data.data?.translatedText ?? data.translatedText ?? "");
      } else {
        setNotesHi(data.data?.translatedText ?? data.translatedText ?? "");
      }
    } catch {
      setError("Network error while translating.");
    } finally {
      setTranslating(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newStage,
          notes: notes.trim() || "Workshop progress updated.",
          notesHi: notesHi.trim() || undefined,
          allocationId,
          unitsCompletedDelta: newStage === currentStage ? Number(unitsDelta) || 0 : 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to update status.");
      } else {
        setFeedback(locale === "hi" ? "स्थिति सफलतापूर्वक अपडेट हो गई।" : "Order stage updated.");
        setNotes("");
        setNotesHi("");
        router.refresh();
      }
    } catch {
      setError("Network error while saving.");
    } finally {
      setLoading(false);
    }
  }

  if (options.length === 0) {
    return (
      <div className="p-5 rounded-md bg-linen border border-hairline text-sm text-subdued">
        {locale === "hi"
          ? `वर्तमान चरण (${currentStage}) के लिए आगे कोई कारीगर अपडेट आवश्यक नहीं है।`
          : `No further workshop stage actions are required at stage ${currentStage}.`}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="p-6 rounded-md bg-white border border-hairline space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-editorial text-2xl text-forest">
          {locale === "hi" ? "कार्य प्रगति अपडेट करें" : "Update Production Progress"}
        </h3>
        <span className="text-xs px-2.5 py-1 rounded-sm bg-linen text-forest font-medium">
          {currentStage.replace(/_/g, " ")}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block space-y-1.5 text-sm">
          <span className="font-medium text-charcoal">
            {locale === "hi" ? "अगला चरण चुनें" : "Select Action"}
          </span>
          <select
            value={newStage}
            onChange={(e) => setNewStage(e.target.value)}
            className="w-full h-11 px-3 rounded-sm border border-hairline bg-ivory text-charcoal"
          >
            {options.map((opt) => (
              <option key={opt.value + opt.labelEn} value={opt.value}>
                {locale === "hi" ? opt.labelHi : opt.labelEn}
              </option>
            ))}
          </select>
        </label>

        {newStage === currentStage && remainingUnits > 0 ? (
          <label className="block space-y-1.5 text-sm">
            <span className="font-medium text-charcoal">
              {locale === "hi" ? "पूर्ण किए गए पीस जोड़ें" : "Completed Units to Add"}
            </span>
            <input
              type="number"
              min={0}
              max={remainingUnits}
              value={unitsDelta}
              onChange={(e) => setUnitsDelta(Number(e.target.value))}
              className="w-full h-11 px-3 rounded-sm border border-hairline bg-ivory text-charcoal tabular-nums"
            />
          </label>
        ) : null}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block space-y-1.5 text-sm">
          <div className="flex items-center justify-between">
            <span className="font-medium text-charcoal">
              {locale === "hi" ? "हिंदी नोट (कारीगर)" : "Hindi Note (Artisan)"}
            </span>
            <button
              type="button"
              onClick={() => handleTranslate("en")}
              disabled={translating}
              className="inline-flex items-center gap-1 text-xs text-forest hover:underline"
            >
              <Languages className="w-3.5 h-3.5" />
              {translating ? "Translating..." : "Translate to English"}
            </button>
          </div>
          <textarea
            rows={2}
            value={notesHi}
            onChange={(e) => setNotesHi(e.target.value)}
            placeholder="जैसे: 4 कुर्तों की बखिया कढ़ाई और धुलाई पूरी हो गई है।"
            className="w-full p-3 rounded-sm border border-hairline bg-ivory text-charcoal text-sm"
          />
        </label>

        <label className="block space-y-1.5 text-sm">
          <div className="flex items-center justify-between">
            <span className="font-medium text-charcoal">
              {locale === "hi" ? "अंग्रेज़ी नोट (खरीदार के लिए)" : "English Note (Buyer Update)"}
            </span>
            <button
              type="button"
              onClick={() => handleTranslate("hi")}
              disabled={translating}
              className="inline-flex items-center gap-1 text-xs text-forest hover:underline"
            >
              <Languages className="w-3.5 h-3.5" />
              {translating ? "Translating..." : "हिन्दी में अनुवाद"}
            </button>
          </div>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g., Bakhiya embroidery and washing completed for 4 kurtas."
            className="w-full p-3 rounded-sm border border-hairline bg-ivory text-charcoal text-sm"
          />
        </label>
      </div>

      {error ? <p className="text-sm text-terracotta">{error}</p> : null}
      {feedback ? (
        <p className="text-sm text-forest flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4" /> {feedback}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={loading}
        className="px-6 py-3 rounded-sm bg-forest text-ivory text-sm font-medium inline-flex items-center gap-2 hover:bg-deep-ink disabled:opacity-60"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
        {locale === "hi" ? "अपडेट सहेजें" : "Save Production Update"}
      </button>
    </form>
  );
}
