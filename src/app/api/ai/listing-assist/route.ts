import { NextResponse } from "next/server";
import { z } from "zod";
import { generateProductListingDraft } from "@/server/gemini";
import { requireRole, AuthError } from "@/server/auth";

const InputSchema = z.object({
  artisanNote: z.string().min(4).max(1000),
});

export async function POST(request: Request) {
  try {
    await requireRole(["ARTISAN", "COOPERATIVE", "ADMIN"]);
    const body = await request.json();
    const parsed = InputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a short description in Hindi or English (at least 4 characters)." },
        { status: 400 }
      );
    }

    const result = await generateProductListingDraft(parsed.data.artisanNote);
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Listing assistant unavailable." }, { status: 500 });
  }
}
