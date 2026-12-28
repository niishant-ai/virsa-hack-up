import { NextResponse } from "next/server";
import { z } from "zod";
import { translateArtisanMessage } from "@/server/gemini";

const TranslateSchema = z.object({
  text: z.string().min(2).max(1000),
  sourceLanguage: z.enum(["en", "hi"]),
  targetLanguage: z.enum(["en", "hi"]),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const parsed = TranslateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid translation request." }, { status: 400 });
  }
  const result = await translateArtisanMessage(parsed.data);
  return NextResponse.json({ ok: true, ...result });
}
