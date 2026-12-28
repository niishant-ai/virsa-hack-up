import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db, users } from "@/db";
import { createSessionCookie, verifyPassword } from "@/server/auth";
import type { UserRole } from "@/lib/order-state-machine";

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please enter a valid email and password." }, { status: 400 });
    }

    const email = parsed.data.email.trim().toLowerCase();
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!user || user.deletedAt) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    await createSessionCookie({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role as UserRole,
      preferredLocale: user.preferredLocale === "hi" ? "hi" : "en",
      isDemoAccount: user.isDemoAccount,
    });

    const redirectMap: Record<UserRole, string> = {
      BUYER: "/buyer",
      ARTISAN: "/artisan",
      COOPERATIVE: "/cooperative",
      REVIEWER: "/admin/verifications",
      ADMIN: "/admin",
    };

    return NextResponse.json({
      ok: true,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      redirectPath: redirectMap[user.role as UserRole] ?? "/",
    });
  } catch {
    return NextResponse.json({ error: "Unable to sign in right now." }, { status: 500 });
  }
}
