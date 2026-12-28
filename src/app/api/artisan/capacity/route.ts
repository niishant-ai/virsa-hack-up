import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db, workshopCapacity } from "@/db";
import { requireRole, requireWorkshopAccess, AuthError } from "@/server/auth";

const UpdateCapacitySchema = z.object({
  slotId: z.string().min(2),
  totalUnits: z.number().int().min(0).max(200),
  eligibleProductionDays: z.number().int().min(1).max(7).default(6),
});

export async function PATCH(request: Request) {
  try {
    const user = await requireRole(["ARTISAN", "COOPERATIVE", "ADMIN"]);
    const body = await request.json();
    const parsed = UpdateCapacitySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid capacity parameters." }, { status: 400 });
    }

    const [slot] = await db
      .select()
      .from(workshopCapacity)
      .where(eq(workshopCapacity.id, parsed.data.slotId))
      .limit(1);

    if (!slot) {
      return NextResponse.json({ error: "Capacity slot not found." }, { status: 404 });
    }

    await requireWorkshopAccess(user, slot.workshopId);

    if (parsed.data.totalUnits < slot.committedUnits) {
      return NextResponse.json(
        {
          error: `Total capacity (${parsed.data.totalUnits}) cannot be reduced below already committed units (${slot.committedUnits}).`,
        },
        { status: 400 }
      );
    }

    await db
      .update(workshopCapacity)
      .set({
        totalUnits: parsed.data.totalUnits,
        eligibleProductionDays: parsed.data.eligibleProductionDays,
        updatedAt: new Date(),
      })
      .where(eq(workshopCapacity.id, slot.id));

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Unable to update capacity." }, { status: 500 });
  }
}
