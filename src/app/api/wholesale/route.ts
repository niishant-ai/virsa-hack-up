import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { eq, desc, asc } from "drizzle-orm";
import {
  db,
  wholesaleRequests,
  workshops,
  workshopCapacity,
  orderAllocations,
  quotes,
  quoteItems,
  crafts,
} from "@/db";
import { computeWholesaleAllocation, type WorkshopCandidate } from "@/lib/allocation-engine";
import { explainAllocationPlan } from "@/server/gemini";
import { getSession, requireAuth, AuthError } from "@/server/auth";
import { addDaysIso } from "@/lib/utils";

const CreateWholesaleSchema = z.object({
  title: z.string().min(4).max(160),
  buyerOrganization: z.string().min(2).max(120),
  destinationCountry: z.string().min(2).max(80).default("United Kingdom"),
  preferredCurrency: z.enum(["INR", "GBP", "USD", "EUR"]).default("GBP"),
  craftId: z.string().min(2).default("craft_chikankari"),
  material: z.string().min(2).max(60).default("Cotton"),
  qualityTier: z.enum(["STANDARD", "PREMIUM", "HEIRLOOM"]).default("PREMIUM"),
  requestedQuantity: z.number().int().min(5).max(1000),
  deliveryWindowDays: z.number().int().min(7).max(180),
  maxUnitBudgetInr: z.number().int().min(200).max(500000),
  notes: z.string().max(800).optional(),
  previewOnly: z.boolean().default(false),
});

async function loadWorkshopCandidates(craftId: string): Promise<WorkshopCandidate[]> {
  const wsRows = await db.select().from(workshops).where(eq(workshops.craftId, craftId));
  const capRows = await db
    .select()
    .from(workshopCapacity)
    .orderBy(asc(workshopCapacity.weekStartDate));

  return wsRows.map((w) => ({
    workshopId: w.id,
    workshopName: w.name,
    locality: w.locality,
    craftId: w.craftId,
    districtId: w.districtId,
    supportedMaterials: w.supportedMaterials.split(",").map((s) => s.trim()),
    qualityTier: (w.qualityTier as "STANDARD" | "PREMIUM" | "HEIRLOOM") || "PREMIUM",
    unitPricePaise: w.baseWholesalePricePaise,
    finishingBufferDays: w.finishingBufferDays,
    verificationStatus: w.verificationStatus,
    weeklyCapacityUnits: w.weeklyCapacityUnits,
    weeklySlots: capRows
      .filter((c) => c.workshopId === w.id)
      .map((c) => ({
        weekStartDate: c.weekStartDate,
        totalUnits: c.totalUnits,
        committedUnits: c.committedUnits,
        eligibleProductionDays: c.eligibleProductionDays,
      })),
  }));
}

export async function GET() {
  const session = await getSession();
  const rows = await db
    .select()
    .from(wholesaleRequests)
    .orderBy(desc(wholesaleRequests.createdAt));

  if (!session) {
    return NextResponse.json({ requests: rows.slice(0, 6) });
  }
  if (session.role === "BUYER") {
    return NextResponse.json({
      requests: rows.filter((r) => r.buyerId === session.id),
    });
  }
  return NextResponse.json({ requests: rows });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = CreateWholesaleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid wholesale request." },
        { status: 400 }
      );
    }

    const [craftRow] = await db
      .select()
      .from(crafts)
      .where(eq(crafts.id, parsed.data.craftId))
      .limit(1);

    if (!craftRow) {
      return NextResponse.json({ error: "Selected craft category not found." }, { status: 404 });
    }

    const candidates = await loadWorkshopCandidates(parsed.data.craftId);
    const startDateIso = new Date().toISOString().slice(0, 10);

    // Deterministic capacity calculation — never delegated to an LLM
    const plan = computeWholesaleAllocation(
      {
        craftId: parsed.data.craftId,
        material: parsed.data.material,
        qualityTier: parsed.data.qualityTier,
        requestedQuantity: parsed.data.requestedQuantity,
        startDateIso,
        deliveryWindowDays: parsed.data.deliveryWindowDays,
        maxUnitBudgetPaise: parsed.data.maxUnitBudgetInr * 100,
      },
      candidates
    );

    const explanationEnvelope = await explainAllocationPlan(plan, "en");

    if (parsed.data.previewOnly) {
      return NextResponse.json({
        ok: true,
        preview: true,
        plan,
        aiExplanation: explanationEnvelope.data.explanation,
        aiSource: explanationEnvelope.source,
      });
    }

    const user = await requireAuth();
    const requestId = `whl_${crypto.randomUUID().slice(0, 10)}`;
    const refCode = `WHL-2026-${Math.floor(100 + Math.random() * 899)}`;
    const quoteId = `qt_${crypto.randomUUID().slice(0, 10)}`;

    await db.transaction(async (tx) => {
      await tx.insert(wholesaleRequests).values({
        id: requestId,
        referenceCode: refCode,
        buyerId: user.id,
        buyerOrganization: parsed.data.buyerOrganization.trim(),
        destinationCountry: parsed.data.destinationCountry.trim(),
        preferredCurrency: parsed.data.preferredCurrency,
        districtId: craftRow.districtId,
        craftId: craftRow.id,
        title: parsed.data.title.trim(),
        material: parsed.data.material.trim(),
        qualityTier: parsed.data.qualityTier,
        requestedQuantity: parsed.data.requestedQuantity,
        deliveryWindowDays: parsed.data.deliveryWindowDays,
        targetDeliveryDate: addDaysIso(startDateIso, parsed.data.deliveryWindowDays),
        maxUnitBudgetPaise: parsed.data.maxUnitBudgetInr * 100,
        notes: parsed.data.notes?.trim() || null,
        status: plan.allocations.length > 0 ? "PENDING_ACCEPTANCE" : "REQUESTED",
        isFeasible: plan.feasible,
        capacityShortfall: plan.capacityShortfall,
        earliestFeasibleDate: plan.earliestFeasibleDate,
        allocationExplanation: explanationEnvelope.data.explanation,
      });

      if (plan.allocations.length > 0) {
        await tx.insert(quotes).values({
          id: quoteId,
          wholesaleRequestId: requestId,
          issuedByUserId: user.id,
          merchandiseSubtotalPaise: plan.merchandiseSubtotalPaise,
          estimatedShippingPaise:
            parsed.data.destinationCountry.toLowerCase() === "india" ? 350000 : 1450000,
          estimatedTaxesDutiesNote:
            "Merchandise value excludes GST, export freight insurance, and destination import customs/duties.",
          estimatedCompletionDate:
            plan.estimatedCompletionDate ?? plan.targetDeliveryDate,
          status: "DRAFT",
        });

        for (const a of plan.allocations) {
          await tx.insert(quoteItems).values({
            id: `qti_${crypto.randomUUID().slice(0, 10)}`,
            quoteId,
            workshopId: a.workshopId,
            allocatedQuantity: a.proposedQuantity,
            unitPricePaise: a.unitPricePaise,
            lineTotalPaise: a.lineTotalPaise,
            estimatedCompletionDate: a.estimatedCompletionDate,
          });

          await tx.insert(orderAllocations).values({
            id: `alloc_${crypto.randomUUID().slice(0, 10)}`,
            wholesaleRequestId: requestId,
            workshopId: a.workshopId,
            proposedQuantity: a.proposedQuantity,
            acceptedQuantity: 0,
            unitPricePaise: a.unitPricePaise,
            estimatedCompletionDate: a.estimatedCompletionDate,
            status: "PROPOSED",
            capacityReserved: false,
          });
        }
      }
    });

    return NextResponse.json(
      {
        ok: true,
        id: requestId,
        referenceCode: refCode,
        plan,
        aiExplanation: explanationEnvelope.data.explanation,
        aiSource: explanationEnvelope.source,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json(
        { error: "Please sign in or activate a Demo Buyer role to submit a wholesale request." },
        { status: 401 }
      );
    }
    return NextResponse.json({ error: "Unable to process wholesale request." }, { status: 500 });
  }
}
