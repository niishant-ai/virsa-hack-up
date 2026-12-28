import { describe, it, expect } from "vitest";
import {
  buildDeterministicListingFallback,
  buildDeterministicWholesaleFallback,
  translateArtisanMessage,
  ProductListingDraftSchema,
  WholesaleInterpretationSchema,
} from "@/server/gemini";

describe("Gemini AI deterministic fallback & Zod validation", () => {
  it("generates a valid bilingual listing draft from Hindi input without API key", () => {
    const draft = buildDeterministicListingFallback(
      "लखनऊ की हाथ से बनी सफेद मलमल कॉटन चिकनकारी कुर्ती, बखिया और फंदा टांका, 2200 रुपये"
    );
    const parsed = ProductListingDraftSchema.safeParse(draft);
    expect(parsed.success).toBe(true);
    expect(draft.titleEn.length).toBeGreaterThan(5);
    expect(draft.titleHi.length).toBeGreaterThan(5);
  });

  it("extracts structured wholesale parameters deterministically from buyer brief", () => {
    const parsed = buildDeterministicWholesaleFallback(
      "Need 60 handmade Lucknow Chikankari cotton kurtas within 30 days under ₹2500 each for London boutique"
    );
    expect(WholesaleInterpretationSchema.safeParse(parsed).success).toBe(true);
    expect(parsed.requestedQuantity).toBe(60);
    expect(parsed.deliveryWindowDays).toBe(30);
    expect(parsed.maxUnitBudgetInr).toBe(2500);
  });

  it("translates artisan message gracefully in fallback mode", async () => {
    const res = await translateArtisanMessage({
      text: "12 kurtas completed and ready for quality check.",
      sourceLanguage: "en",
      targetLanguage: "hi",
    });
    expect(res.data.translatedText.length).toBeGreaterThan(0);
    expect(res.source === "fallback" || res.source === "gemini").toBe(true);
  });
});
