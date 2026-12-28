import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { eq, and } from "drizzle-orm";
import { db, cartItems, products } from "@/db";
import { requireAuth, AuthError } from "@/server/auth";

const CartAddSchema = z.object({
  productId: z.string().min(2),
  quantity: z.number().int().min(1).max(50).default(1),
});

export async function GET() {
  try {
    const user = await requireAuth();
    const rows = await db
      .select({
        cartItem: cartItems,
        product: products,
      })
      .from(cartItems)
      .innerJoin(products, eq(cartItems.productId, products.id))
      .where(eq(cartItems.userId, user.id));

    return NextResponse.json({
      items: rows.map((r) => ({
        id: r.cartItem.id,
        productId: r.product.id,
        slug: r.product.slug,
        name: r.product.name,
        primaryImage: r.product.primaryImage,
        retailPricePaise: r.product.retailPricePaise,
        quantity: r.cartItem.quantity,
      })),
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ items: [] }, { status: 200 });
    }
    return NextResponse.json({ error: "Failed to load bag." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const parsed = CartAddSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid bag item." }, { status: 400 });
    }

    const [existing] = await db
      .select()
      .from(cartItems)
      .where(
        and(eq(cartItems.userId, user.id), eq(cartItems.productId, parsed.data.productId))
      )
      .limit(1);

    if (existing) {
      await db
        .update(cartItems)
        .set({ quantity: existing.quantity + parsed.data.quantity, updatedAt: new Date() })
        .where(eq(cartItems.id, existing.id));
    } else {
      await db.insert(cartItems).values({
        id: `cart_${crypto.randomUUID().slice(0, 10)}`,
        userId: user.id,
        productId: parsed.data.productId,
        quantity: parsed.data.quantity,
      });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: "Please sign in or activate a demo Buyer role to add items to your bag." }, { status: 401 });
    }
    return NextResponse.json({ error: "Unable to add to bag." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get("productId");
    if (!productId) {
      return NextResponse.json({ error: "productId required" }, { status: 400 });
    }
    await db
      .delete(cartItems)
      .where(and(eq(cartItems.userId, user.id), eq(cartItems.productId, productId)));
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Unable to remove item." }, { status: 500 });
  }
}
