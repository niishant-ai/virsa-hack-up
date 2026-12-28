import { NextResponse } from "next/server";
import { z } from "zod";
import { interpretWholesaleRequest } from "@/server/gemini";

const InputSchema = z.object({
  text: z.string().min(3).max(1200),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const parsed = InputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please enter your wholesale requirement." }, { status: 400 });
  }
  const result = await interpretWholesaleRequest(parsed.data.text);
  return NextResponse.json({ ok: true, ...result });
}
