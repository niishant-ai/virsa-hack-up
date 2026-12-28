import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db, products } from "@/db";
import { requireRole, requireWorkshopAccess, AuthError } from "@/server/auth";

const UpdateProductSchema = z.object({
  name: z.string().min(3).max(140).optional(),
  nameHi: z.string().min(2).max(140).optional(),
  retailPriceInr: z.number().int().min(100).max(500000).optional(),
  wholesalePriceInr: z.number().int().min(100).max(500000).optional(),
  stockQuantity: z.number().int().min(0).max(1000).optional(),
  productionLeadDays: z.number().int().min(1).max(180).optional(),
  story: z.string().min(10).max(1200).optional(),
  storyHi: z.string().max(1200).optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireRole(["ARTISAN", "COOPERATIVE", "ADMIN"]);
    const [existing] = await db
      .select()
      .from(products)
      .where(eq(products.id, params.id))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    await requireWorkshopAccess(user, existing.workshopId);

    const body = await request.json();
    const parsed = UpdateProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
    }

    await db
      .update(products)
      .set({
        ...(parsed.data.name ? { name: parsed.data.name } : {}),
        ...(parsed.data.nameHi ? { nameHi: parsed.data.nameHi } : {}),
        ...(parsed.data.retailPriceInr ? { retailPricePaise: parsed.data.retailPriceInr * 100 } : {}),
        ...(parsed.data.wholesalePriceInr ? { wholesalePricePaise: parsed.data.wholesalePriceInr * 100 } : {}),
        ...(parsed.data.stockQuantity !== undefined ? { stockQuantity: parsed.data.stockQuantity } : {}),
        ...(parsed.data.productionLeadDays ? { productionLeadDays: parsed.data.productionLeadDays } : {}),
        ...(parsed.data.story ? { story: parsed.data.story } : {}),
        ...(parsed.data.storyHi ? { storyHi: parsed.data.storyHi } : {}),
        updatedAt: new Date(),
      })
      .where(eq(products.id, params.id));

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Unable to update product." }, { status: 500 });
  }
}
