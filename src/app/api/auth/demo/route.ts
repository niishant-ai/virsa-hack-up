import { NextResponse } from "next/server";
import { z } from "zod";
import { eq, and } from "drizzle-orm";
import { db, users } from "@/db";
import { ALLOWED_DEMO_ROLES, createSessionCookie } from "@/server/auth";
import type { UserRole } from "@/lib/order-state-machine";

const DemoRoleSchema = z.object({
  roleKey: z.enum(["buyer", "artisan", "cooperative", "reviewer"]),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = DemoRoleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid demo role. Allowed roles: buyer, artisan, cooperative, reviewer." },
        { status: 400 }
      );
    }

    const cfg = ALLOWED_DEMO_ROLES[parsed.data.roleKey];
    const [user] = await db
      .select()
      .from(users)
      .where(and(eq(users.email, cfg.email), eq(users.isDemoAccount, true)))
      .limit(1);

    if (!user) {
      return NextResponse.json(
        { error: "Demo account not seeded. Run npm run db:seed first." },
        { status: 404 }
      );
    }

    await createSessionCookie({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role as UserRole,
      preferredLocale: user.preferredLocale === "hi" ? "hi" : "en",
      isDemoAccount: true,
    });

    return NextResponse.json({
      ok: true,
      role: user.role,
      name: user.name,
      redirectPath: cfg.redirectPath,
    });
  } catch {
    return NextResponse.json({ error: "Unable to activate demo role." }, { status: 500 });
  }
}
