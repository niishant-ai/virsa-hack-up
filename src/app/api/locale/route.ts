import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";

const LocaleSchema = z.object({
  locale: z.enum(["en", "hi"]),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const parsed = LocaleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Supported locales: en, hi" }, { status: 400 });
  }
  cookies().set("taana_locale", parsed.data.locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  return NextResponse.json({ ok: true, locale: parsed.data.locale });
}
