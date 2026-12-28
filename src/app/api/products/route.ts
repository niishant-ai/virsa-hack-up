import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { eq, and, isNull, desc } from "drizzle-orm";
import { db, products, productImages, artisans, workshops, districts, crafts } from "@/db";
import { requireRole, requireWorkshopAccess, AuthError } from "@/server/auth";
import { slugify } from "@/lib/utils";

const CreateProductSchema = z.object({
  name: z.string().min(3).max(140),
  nameHi: z.string().min(2).max(140).optional(),
  workshopId: z.string().min(2),
  materials: z.string().min(2).max(120),
  dimensions: z.string().min(2).max(120).default("Standard Craft Dimensions"),
  retailPriceInr: z.number().int().min(100).max(500000),
  wholesalePriceInr: z.number().int().min(100).max(500000),
  minimumOrderQty: z.number().int().min(1).max(1000).default(10),
  wholesaleAvailable: z.boolean().default(true),
  productionLeadDays: z.number().int().min(1).max(180).default(7),
  stockQuantity: z.number().int().min(0).max(1000).default(5),
  careInstructions: z.string().min(4).max(400).default("Gentle hand wash in cool water."),
  story: z.string().min(10).max(1200),
  storyHi: z.string().max(1200).optional(),
  primaryImage: z.string().min(2).default("/images/lucknow-chikankari-kurta.webp"),
  tags: z.string().max(300).default(""),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim().toLowerCase() ?? "";
  const districtSlug = searchParams.get("district") ?? "";
  const craftSlug = searchParams.get("craft") ?? "";
  const material = searchParams.get("material")?.trim().toLowerCase() ?? "";
  const wholesaleOnly = searchParams.get("wholesale") === "true";
  const maxPriceInr = Number(searchParams.get("maxPrice") || 0);
  const maxLeadDays = Number(searchParams.get("maxLead") || 0);
  const sort = searchParams.get("sort") || "featured";

  const rows = await db
    .select({
      product: products,
      district: districts,
      craft: crafts,
      workshop: workshops,
      artisan: artisans,
    })
    .from(products)
    .innerJoin(districts, eq(products.districtId, districts.id))
    .innerJoin(crafts, eq(products.craftId, crafts.id))
    .innerJoin(workshops, eq(products.workshopId, workshops.id))
    .innerJoin(artisans, eq(products.artisanId, artisans.id))
    .where(and(eq(products.isPublished, true), isNull(products.deletedAt)))
    .orderBy(desc(products.isFeatured), desc(products.createdAt));

  let filtered = rows.filter((r) => {
    if (districtSlug && r.district.slug !== districtSlug) return false;
    if (craftSlug && r.craft.slug !== craftSlug) return false;
    if (wholesaleOnly && !r.product.wholesaleAvailable) return false;
    if (material && !r.product.materials.toLowerCase().includes(material)) return false;
    if (maxPriceInr > 0 && r.product.retailPricePaise > maxPriceInr * 100) return false;
    if (maxLeadDays > 0 && r.product.productionLeadDays > maxLeadDays) return false;
    if (q) {
      const hay = `${r.product.name} ${r.product.nameHi} ${r.district.name} ${r.craft.name} ${r.product.materials} ${r.product.tags}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (sort === "price_asc") {
    filtered = filtered.sort((a, b) => a.product.retailPricePaise - b.product.retailPricePaise);
  } else if (sort === "price_desc") {
    filtered = filtered.sort((a, b) => b.product.retailPricePaise - a.product.retailPricePaise);
  } else if (sort === "lead_asc") {
    filtered = filtered.sort((a, b) => a.product.productionLeadDays - b.product.productionLeadDays);
  }

  return NextResponse.json({
    items: filtered.map((r) => ({
      ...r.product,
      districtName: r.district.name,
      districtSlug: r.district.slug,
      craftName: r.craft.name,
      craftSlug: r.craft.slug,
      workshopName: r.workshop.name,
      workshopLocality: r.workshop.locality,
      artisanName: r.artisan.consentedPublicName,
      artisanSlug: r.artisan.slug,
    })),
    total: filtered.length,
  });
}

export async function POST(request: Request) {
  try {
    const user = await requireRole(["ARTISAN", "COOPERATIVE", "ADMIN"]);
    const body = await request.json();
    const parsed = CreateProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid product data." },
        { status: 400 }
      );
    }

    await requireWorkshopAccess(user, parsed.data.workshopId);

    const [ws] = await db
      .select()
      .from(workshops)
      .where(eq(workshops.id, parsed.data.workshopId))
      .limit(1);
    if (!ws) {
      return NextResponse.json({ error: "Workshop not found." }, { status: 404 });
    }

    const [art] = await db
      .select()
      .from(artisans)
      .where(eq(artisans.workshopId, ws.id))
      .limit(1);
    if (!art) {
      return NextResponse.json({ error: "Artisan profile not found for workshop." }, { status: 404 });
    }

    const id = `prod_${crypto.randomUUID().slice(0, 10)}`;
    const slug = `${slugify(parsed.data.name)}-${id.slice(-4)}`;

    await db.insert(products).values({
      id,
      slug,
      name: parsed.data.name.trim(),
      nameHi: parsed.data.nameHi?.trim() || parsed.data.name.trim(),
      workshopId: ws.id,
      artisanId: art.id,
      districtId: ws.districtId,
      craftId: ws.craftId,
      materials: parsed.data.materials.trim(),
      dimensions: parsed.data.dimensions.trim(),
      retailPricePaise: parsed.data.retailPriceInr * 100,
      wholesalePricePaise: parsed.data.wholesalePriceInr * 100,
      minimumOrderQty: parsed.data.minimumOrderQty,
      wholesaleAvailable: parsed.data.wholesaleAvailable,
      productionLeadDays: parsed.data.productionLeadDays,
      stockQuantity: parsed.data.stockQuantity,
      careInstructions: parsed.data.careInstructions.trim(),
      story: parsed.data.story.trim(),
      storyHi: parsed.data.storyHi?.trim() || parsed.data.story.trim(),
      evidenceStatus: "SELF_DECLARED",
      primaryImage: parsed.data.primaryImage,
      tags: parsed.data.tags,
      isFeatured: false,
      isPublished: true,
    });

    await db.insert(productImages).values({
      id: `img_${id}_1`,
      productId: id,
      url: parsed.data.primaryImage,
      altText: parsed.data.name.trim(),
      sortOrder: 0,
    });

    return NextResponse.json({ ok: true, id, slug }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Unable to create product." }, { status: 500 });
  }
}
