import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import type { AllocationPlanResult } from "@/lib/allocation-engine";

// ============================================================================
// ZOD SCHEMAS FOR STRUCTURED GEMINI OUTPUTS
// ============================================================================

export const ProductListingDraftSchema = z.object({
  titleEn: z.string().min(3).max(120),
  titleHi: z.string().min(2).max(120),
  descriptionEn: z.string().min(10).max(800),
  descriptionHi: z.string().min(10).max(800),
  suggestedCategory: z.string().min(2).max(80),
  suggestedTags: z.array(z.string().min(1).max(40)).min(1).max(8),
  material: z.string().min(2).max(80),
  productionLeadDays: z.number().int().min(1).max(180),
  missingInfoToConfirm: z.array(z.string().min(2).max(160)).max(8),
});

export type ProductListingDraft = z.infer<typeof ProductListingDraftSchema>;

const nonEmptyStr = (fallback: string, min: number, max: number) =>
  z.preprocess(
    (v) => (typeof v === "string" && v.trim().length >= min ? v.trim().slice(0, max) : fallback),
    z.string().min(min).max(max)
  );

export const WholesaleInterpretationSchema = z.object({
  title: nonEmptyStr("Custom Uttar Pradesh Craft Wholesale Order", 3, 140),
  craftKeyword: nonEmptyStr("Handmade Craft", 2, 80),
  districtKeyword: nonEmptyStr("Uttar Pradesh", 2, 80),
  material: nonEmptyStr("Natural Craft Material", 2, 60),
  qualityTier: z.preprocess(
    (v) => (v === "STANDARD" || v === "PREMIUM" || v === "HEIRLOOM" ? v : "PREMIUM"),
    z.enum(["STANDARD", "PREMIUM", "HEIRLOOM"])
  ),
  requestedQuantity: z.number().int().min(1).max(5000).nullable().optional().transform((v) => v ?? null),
  deliveryWindowDays: z.number().int().min(5).max(365).nullable().optional().transform((v) => v ?? null),
  maxUnitBudgetInr: z.number().int().min(100).max(500000).nullable().optional().transform((v) => v ?? null),
  destinationCountry: nonEmptyStr("India", 2, 80),
  missingRequirements: z.array(z.string()).max(8).optional().default([]),
});

export type WholesaleInterpretation = z.infer<typeof WholesaleInterpretationSchema>;

export const TranslationResultSchema = z.object({
  translatedText: z.string().min(1).max(2000),
  sourceLanguage: z.enum(["en", "hi"]),
  targetLanguage: z.enum(["en", "hi"]),
  toneNote: z.string().max(160).optional(),
});

export type TranslationResult = z.infer<typeof TranslationResultSchema>;

export interface AiServiceEnvelope<T> {
  data: T;
  source: "gemini" | "fallback";
  modelUsed: string;
  warning?: string;
}

const DEFAULT_GEMINI_MODEL = "gemini-flash-lite-latest";

function getGeminiClient(): { client: GoogleGenAI; model: string } | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  return {
    client: new GoogleGenAI({ apiKey }),
    model,
  };
}

async function callGeminiJson<T>(
  prompt: string,
  schema: z.ZodType<T, z.ZodTypeDef, unknown>
): Promise<{ ok: true; data: T; model: string } | { ok: false; error: string }> {
  const cfg = getGeminiClient();
  if (!cfg) {
    return { ok: false, error: "GEMINI_API_KEY not configured." };
  }

  const candidateModels = Array.from(
    new Set([
      cfg.model,
      "gemini-flash-lite-latest",
      "gemini-3.5-flash-lite",
      "gemini-flash-latest",
    ])
  );

  let lastError = "Gemini request failed.";

  for (const model of candidateModels) {
    try {
      const response = await Promise.race([
        cfg.client.models.generateContent({
          model,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            temperature: 0.2,
          },
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("Gemini request timed out.")), 12_000)
        ),
      ]);

      const rawText = response.text?.trim() ?? "";
      if (!rawText) {
        lastError = "Empty response from Gemini.";
        continue;
      }

      const cleaned = rawText
        .replace(/^\`\`\`json\s*/i, "")
        .replace(/^\`\`\`\s*/i, "")
        .replace(/\s*\`\`\`$/, "")
        .trim();

      const parsedJson = JSON.parse(cleaned);
      const validated = schema.safeParse(parsedJson);
      if (!validated.success) {
        lastError = `Structured output validation failed: ${validated.error.issues[0]?.message ?? "invalid shape"}`;
        continue;
      }

      return { ok: true, data: validated.data, model: "Gemini" };
    } catch (err) {
      lastError = err instanceof Error ? err.message : "Gemini request failed.";
    }
  }

  return { ok: false, error: lastError };
}

// ============================================================================
// FEATURE A: PRODUCT LISTING ASSISTANT
// ============================================================================

export function buildDeterministicListingFallback(artisanInput: string): ProductListingDraft {
  const lower = artisanInput.toLowerCase();
  const daysMatch = artisanInput.match(/(\d+)\s*(?:दिन|days?|day)/i);
  const leadDays = daysMatch ? Math.max(1, Math.min(90, Number(daysMatch[1]))) : 5;

  const isChikan =
    lower.includes("चिकन") || lower.includes("chikan") || lower.includes("कुर्ता") || lower.includes("kurta");
  const isCotton = lower.includes("सूती") || lower.includes("cotton") || lower.includes("मलमल");
  const isWhite = lower.includes("सफेद") || lower.includes("white") || lower.includes("ivory");

  const material = isCotton ? "Cotton" : "Handloom Textile";
  const colorPrefix = isWhite ? "White " : "";
  const titleEn = isChikan
    ? `${colorPrefix}Hand-Embroidered Cotton Chikankari Kurta`
    : "Handcrafted Uttar Pradesh Artisan Piece";
  const titleHi = isChikan
    ? `${isWhite ? "सफेद " : ""}हाथ की चिकनकारी सूती कुर्ता`
    : "हस्तनिर्मित उत्तर प्रदेश शिल्प उत्पाद";

  return {
    titleEn,
    titleHi,
    descriptionEn: `Artisan-described piece crafted in ${material.toLowerCase()} with an estimated ${leadDays}-day hand production time. Review and add exact sizing, stitch details, and pricing before publishing.`,
    descriptionHi: `कारीगर द्वारा वर्णित ${isCotton ? "सूती" : "हस्तनिर्मित"} उत्पाद, जिसे हाथ से तैयार करने में लगभग ${leadDays} दिन लगते हैं। प्रकाशित करने से पहले माप, कढ़ाई और कीमत की पुष्टि करें।`,
    suggestedCategory: isChikan ? "Lucknow Chikankari" : "Handicrafts",
    suggestedTags: isChikan
      ? ["chikankari", "hand-embroidered", "cotton", "kurta", "lucknow"]
      : ["handmade", "uttar-pradesh", "artisan-craft"],
    material,
    productionLeadDays: leadDays,
    missingInfoToConfirm: [
      "Retail and wholesale prices (INR)",
      "Exact dimensions or garment sizes (S/M/L/XL)",
      "Minimum wholesale order quantity (MOQ)",
      "Care and washing instructions",
    ],
  };
}

export async function generateProductListingDraft(
  artisanInput: string
): Promise<AiServiceEnvelope<ProductListingDraft>> {
  const prompt = `You are a careful cataloguing assistant for TAANA, a heritage craft platform in Uttar Pradesh, India.
Convert the artisan's short note into a structured JSON draft matching these exact keys:
titleEn, titleHi, descriptionEn, descriptionHi, suggestedCategory, suggestedTags (string[]), material, productionLeadDays (integer), missingInfoToConfirm (string[]).

STRICT RULES:
- NEVER invent GI tag status, certifications, government approval, awards, material purity percentages, customer reviews, historical claims, or sustainability claims.
- Only use facts present in the artisan's input. Put any unstated commercial details (price, sizes, care, MOQ) into missingInfoToConfirm.
- Keep Hindi natural, respectful, and easy to read.

Artisan input: """${artisanInput.slice(0, 1000)}"""`;

  const result = await callGeminiJson(prompt, ProductListingDraftSchema);
  if (result.ok) {
    return { data: result.data, source: "gemini", modelUsed: result.model };
  }

  return {
    data: buildDeterministicListingFallback(artisanInput),
    source: "fallback",
    modelUsed: "deterministic-fallback",
    warning: `Gemini unavailable (${result.error}). Structured draft prepared locally for manual review.`,
  };
}

// ============================================================================
// FEATURE B: WHOLESALE REQUEST INTERPRETATION
// ============================================================================

export function buildDeterministicWholesaleFallback(text: string): WholesaleInterpretation {
  const lower = text.toLowerCase();
  const qtyMatch = text.match(/(\d+)\s*(?:pieces?|pcs|kurtas?|sarees?|stoles?|dupattas?|units?|carpets?|white)/i) || text.match(/\b(\d{2,4})\b/);
  const budgetMatch = text.match(/(?:₹|rs\.?|inr)\s*([\d,]+)/i);
  const daysMatch = text.match(/(\d+)\s*days?/i);
  const hasNextMonth = lower.includes("next month") || lower.includes("30 days") || lower.includes("month");

  const requestedQuantity = qtyMatch ? Number(qtyMatch[1]) : null;
  const maxUnitBudgetInr = budgetMatch ? Number(budgetMatch[1]!.replace(/,/g, "")) : null;
  const deliveryWindowDays = daysMatch ? Number(daysMatch[1]) : hasNextMonth ? 30 : null;

  const destinationCountry = lower.includes("london") || lower.includes("uk")
    ? "United Kingdom"
    : lower.includes("us") || lower.includes("new york") || lower.includes("america")
      ? "United States"
      : lower.includes("paris") || lower.includes("france")
        ? "France"
        : "India";

  const material = lower.includes("silk")
    ? "Silk"
    : lower.includes("georgette")
      ? "Georgette"
      : lower.includes("brass")
        ? "Brass"
        : "Cotton";

  const craftKeyword = lower.includes("banarasi")
    ? "Banarasi Silk"
    : lower.includes("brass")
      ? "Metal Craft"
      : "Lucknow Chikankari";

  const districtKeyword = lower.includes("varanasi")
    ? "Varanasi"
    : lower.includes("moradabad")
      ? "Moradabad"
      : "Lucknow";

  const missingRequirements: string[] = [];
  if (!requestedQuantity) missingRequirements.push("Exact order quantity (units)");
  if (!maxUnitBudgetInr) missingRequirements.push("Maximum unit budget in INR (e.g. ₹2,500)");
  if (!deliveryWindowDays) missingRequirements.push("Requested delivery window in days");
  if (!lower.includes("standard") && !lower.includes("premium") && !lower.includes("heirloom")) {
    missingRequirements.push("Quality tier preference (Standard, Premium, or Heirloom)");
  }

  return {
    title: `${requestedQuantity ?? "Bulk"} ${material} ${craftKeyword} Wholesale Order`,
    craftKeyword,
    districtKeyword,
    material,
    qualityTier: "PREMIUM",
    requestedQuantity,
    deliveryWindowDays,
    maxUnitBudgetInr,
    destinationCountry,
    missingRequirements,
  };
}

export async function interpretWholesaleRequest(
  naturalLanguageRequest: string
): Promise<AiServiceEnvelope<WholesaleInterpretation>> {
  const prompt = `You are a structured wholesale intake parser for TAANA (Uttar Pradesh ODOP crafts).
Parse the buyer's natural-language wholesale enquiry into JSON with exact keys:
title, craftKeyword, districtKeyword, material, qualityTier ("STANDARD" | "PREMIUM" | "HEIRLOOM"), requestedQuantity (integer or null), deliveryWindowDays (integer or null), maxUnitBudgetInr (integer or null), destinationCountry, missingRequirements (string[]).

RULES:
- Do NOT invent missing quantities, budgets, or deadlines; return null for missing numbers and list them in missingRequirements.
- Never promise delivery dates or capacity availability.

Buyer request: """${naturalLanguageRequest.slice(0, 1200)}"""`;

  const result = await callGeminiJson(prompt, WholesaleInterpretationSchema);
  if (result.ok) {
    return { data: result.data, source: "gemini", modelUsed: result.model };
  }

  return {
    data: buildDeterministicWholesaleFallback(naturalLanguageRequest),
    source: "fallback",
    modelUsed: "deterministic-fallback",
    warning: `Gemini unavailable (${result.error}). Parsed with deterministic extractor; confirm all fields below.`,
  };
}

// ============================================================================
// FEATURE C: ARTISAN COMMUNICATION TRANSLATION (EN <-> HI)
// ============================================================================

export async function translateArtisanMessage(params: {
  text: string;
  sourceLanguage: "en" | "hi";
  targetLanguage: "en" | "hi";
}): Promise<AiServiceEnvelope<TranslationResult>> {
  if (params.sourceLanguage === params.targetLanguage) {
    return {
      data: {
        translatedText: params.text,
        sourceLanguage: params.sourceLanguage,
        targetLanguage: params.targetLanguage,
      },
      source: "fallback",
      modelUsed: "identity",
    };
  }

  const prompt = `Translate this buyer-artisan craft order message accurately and respectfully from ${params.sourceLanguage === "hi" ? "Hindi" : "English"} to ${params.targetLanguage === "hi" ? "natural, clear Hindi (Devanagari)" : "clear English"}.
Return JSON with exact keys: translatedText, sourceLanguage ("${params.sourceLanguage}"), targetLanguage ("${params.targetLanguage}"), toneNote.
Do not alter any numbers, prices, quantities, or dates.

Message: """${params.text.slice(0, 1000)}"""`;

  const result = await callGeminiJson(prompt, TranslationResultSchema);
  if (result.ok) {
    return { data: result.data, source: "gemini", modelUsed: result.model };
  }

  const fallbackText =
    params.targetLanguage === "hi"
      ? `[स्थानीय अनुवाद पूर्वावलोकन — लाइव Gemini कुंजी उपलब्ध नहीं] मूल संदेश: ${params.text}`
      : `[Local preview — live Gemini key not configured] Original message: ${params.text}`;

  return {
    data: {
      translatedText: fallbackText,
      sourceLanguage: params.sourceLanguage,
      targetLanguage: params.targetLanguage,
      toneNote: "Manual review recommended while Gemini API is in fallback mode.",
    },
    source: "fallback",
    modelUsed: "deterministic-fallback",
    warning: `Gemini unavailable (${result.error}).`,
  };
}

// ============================================================================
// FEATURE D: ALLOCATION EXPLANATION (NEVER ALTERS DETERMINISTIC NUMBERS)
// ============================================================================

export async function explainAllocationPlan(
  plan: AllocationPlanResult,
  locale: "en" | "hi" = "en"
): Promise<AiServiceEnvelope<{ explanation: string }>> {
  const deterministicEn = plan.summaryExplanation;
  const deterministicHi = plan.feasible
    ? `${plan.requestedQuantity} पीस का पूरा ऑर्डर ${plan.allocations.length} पात्र कार्यशालाओं में बाँटकर ${plan.estimatedCompletionDate} तक तैयार किया जा सकता है। कुल माल मूल्य ₹${Math.round(plan.merchandiseSubtotalPaise / 100).toLocaleString("en-IN")} है।`
    : `वर्तमान समय-सीमा में ${plan.allocatedQuantity} पीस तैयार हो सकते हैं (${plan.capacityShortfall} पीस की कमी)। पूरा ऑर्डर लगभग ${plan.earliestFeasibleDate ?? "बाद की तिथि"} तक संभव है।`;

  const cfg = getGeminiClient();
  if (!cfg) {
    return {
      data: { explanation: locale === "hi" ? deterministicHi : deterministicEn },
      source: "fallback",
      modelUsed: "deterministic-fallback",
    };
  }

  const ExplanationSchema = z.object({ explanation: z.string().min(10).max(900) });
  const prompt = `Explain this deterministic multi-workshop wholesale allocation result in clear, calm ${locale === "hi" ? "Hindi (Devanagari)" : "English"} (2–3 sentences).
CRITICAL: Do NOT alter any quantity, price, workshop name, or date from the JSON below. Return JSON {"explanation": "..."}.

Allocation result: ${JSON.stringify({
    feasible: plan.feasible,
    requestedQuantity: plan.requestedQuantity,
    allocatedQuantity: plan.allocatedQuantity,
    capacityShortfall: plan.capacityShortfall,
    targetDeliveryDate: plan.targetDeliveryDate,
    estimatedCompletionDate: plan.estimatedCompletionDate,
    earliestFeasibleDate: plan.earliestFeasibleDate,
    merchandiseSubtotalInr: Math.round(plan.merchandiseSubtotalPaise / 100),
    allocations: plan.allocations.map((a) => ({
      workshopName: a.workshopName,
      proposedQuantity: a.proposedQuantity,
      unitPriceInr: Math.round(a.unitPricePaise / 100),
      estimatedCompletionDate: a.estimatedCompletionDate,
    })),
  })}`;

  const result = await callGeminiJson(prompt, ExplanationSchema);
  if (result.ok) {
    return { data: result.data, source: "gemini", modelUsed: result.model };
  }

  return {
    data: { explanation: locale === "hi" ? deterministicHi : deterministicEn },
    source: "fallback",
    modelUsed: "deterministic-fallback",
  };
}
