import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { eq, and } from "drizzle-orm";
import { db, wishlists } from "@/db";
import { requireAuth, AuthError } from "@/server/auth";

const WishlistSchema = z.object({ productId: z.string().min(2) });

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const parsed = WishlistSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid productId" }, { status: 400 });
    }

    const [existing] = await db
      .select()
      .from(wishlists)
      .where(and(eq(wishlists.userId, user.id), eq(wishlists.productId, parsed.data.productId)))
      .limit(1);

    if (existing) {
      await db.delete(wishlists).where(eq(wishlists.id, existing.id));
      return NextResponse.json({ ok: true, saved: false });
    }

    await db.insert(wishlists).values({
      id: `wsh_${crypto.randomUUID().slice(0, 10)}`,
      userId: user.id,
      productId: parsed.data.productId,
    });
    return NextResponse.json({ ok: true, saved: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: "Sign in to save items." }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to toggle wishlist." }, { status: 500 });
  }
}
