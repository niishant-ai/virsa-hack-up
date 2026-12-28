import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { eq, and } from "drizzle-orm";
import { db, users, workshopMembers } from "@/db";
import type { UserRole } from "@/lib/order-state-machine";

const SESSION_COOKIE_NAME = "taana_session";
const LOCALE_COOKIE_NAME = "taana_locale";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  preferredLocale: "en" | "hi";
  isDemoAccount: boolean;
}

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.AUTH_SECRET || "taana-local-demo-auth-secret-change-in-production-2026";
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSessionCookie(user: SessionUser): Promise<void> {
  const token = await new SignJWT({
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    preferredLocale: user.preferredLocale,
    isDemoAccount: user.isDemoAccount,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());

  const cookieStore = cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearSessionCookie(): void {
  const cookieStore = cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getSession(): Promise<SessionUser | null> {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const { payload } = await jwtVerify(token, getJwtSecret());
    if (!payload.sub || typeof payload.email !== "string") return null;

    // Verify user still exists and is not soft-deleted
    const [row] = await db
      .select({
        id: users.id,
        email: users.email,
        name: users.name,
        role: users.role,
        preferredLocale: users.preferredLocale,
        isDemoAccount: users.isDemoAccount,
        deletedAt: users.deletedAt,
      })
      .from(users)
      .where(eq(users.id, payload.sub))
      .limit(1);

    if (!row || row.deletedAt) return null;

    return {
      id: row.id,
      email: row.email,
      name: row.name,
      role: row.role as UserRole,
      preferredLocale: row.preferredLocale === "hi" ? "hi" : "en",
      isDemoAccount: row.isDemoAccount,
    };
  } catch {
    return null;
  }
}

export function getLocaleFromCookie(): "en" | "hi" {
  try {
    const val = cookies().get(LOCALE_COOKIE_NAME)?.value;
    return val === "hi" ? "hi" : "en";
  } catch {
    return "en";
  }
}

export async function requireAuth(): Promise<SessionUser> {
  const session = await getSession();
  if (!session) {
    throw new AuthError("Authentication required.", 401);
  }
  return session;
}

export async function requireRole(allowedRoles: UserRole[]): Promise<SessionUser> {
  const session = await requireAuth();
  if (!allowedRoles.includes(session.role)) {
    throw new AuthError(
      `Access denied. Required role: ${allowedRoles.join(" or ")}.`,
      403
    );
  }
  return session;
}

export async function requireWorkshopAccess(
  user: SessionUser,
  workshopId: string
): Promise<void> {
  if (user.role === "ADMIN" || user.role === "COOPERATIVE") return;

  const [membership] = await db
    .select({ id: workshopMembers.id })
    .from(workshopMembers)
    .where(
      and(
        eq(workshopMembers.workshopId, workshopId),
        eq(workshopMembers.userId, user.id)
      )
    )
    .limit(1);

  if (!membership) {
    throw new AuthError(
      "Unauthorized: you do not have permission to modify this workshop's records.",
      403
    );
  }
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 403) {
    super(message);
    this.status = status;
    this.name = "AuthError";
  }
}

/**
 * Isolated demo role mapping. Never exposes ADMIN privileges via /demo.
 */
export const ALLOWED_DEMO_ROLES: Record<
  "buyer" | "artisan" | "cooperative" | "reviewer",
  { email: string; role: UserRole; redirectPath: string; label: string }
> = {
  buyer: {
    email: "buyer@mayfair-atelier.example",
    role: "BUYER",
    redirectPath: "/buyer",
    label: "International Buyer (Mayfair Atelier, London)",
  },
  artisan: {
    email: "shabana@nazaakat.example",
    role: "ARTISAN",
    redirectPath: "/artisan",
    label: "Master Artisan (Shabana Begum, Chowk, Lucknow)",
  },
  cooperative: {
    email: "rafiq@lucknow-coop.example",
    role: "COOPERATIVE",
    redirectPath: "/cooperative",
    label: "Cooperative Manager (Lucknow Chikankari Cluster)",
  },
  reviewer: {
    email: "meera.verma@taana-review.example",
    role: "REVIEWER",
    redirectPath: "/admin/verifications",
    label: "Craft Verification Reviewer (Sample Dataset)",
  },
};
