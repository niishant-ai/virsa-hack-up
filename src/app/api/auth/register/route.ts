import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db, users, profiles } from "@/db";
import { createSessionCookie, hashPassword } from "@/server/auth";

const RegisterSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(100),
  role: z.enum(["BUYER", "ARTISAN"]).default("BUYER"),
  organizationName: z.string().max(120).optional(),
  country: z.string().max(80).default("India"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid registration details." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    const userId = `usr_${crypto.randomUUID().slice(0, 12)}`;
    const passwordHash = await hashPassword(parsed.data.password);

    await db.insert(users).values({
      id: userId,
      email,
      name: parsed.data.name.trim(),
      passwordHash,
      role: parsed.data.role,
      preferredLocale: parsed.data.role === "ARTISAN" ? "hi" : "en",
      isDemoAccount: false,
    });

    await db.insert(profiles).values({
      id: `prof_${crypto.randomUUID().slice(0, 12)}`,
      userId,
      organizationName: parsed.data.organizationName?.trim() || null,
      country: parsed.data.country,
      preferredCurrency: parsed.data.country === "India" ? "INR" : "GBP",
    });

    await createSessionCookie({
      id: userId,
      email,
      name: parsed.data.name.trim(),
      role: parsed.data.role,
      preferredLocale: parsed.data.role === "ARTISAN" ? "hi" : "en",
      isDemoAccount: false,
    });

    return NextResponse.json({
      ok: true,
      redirectPath: parsed.data.role === "ARTISAN" ? "/artisan" : "/buyer",
    });
  } catch {
    return NextResponse.json({ error: "Registration failed." }, { status: 500 });
  }
}
