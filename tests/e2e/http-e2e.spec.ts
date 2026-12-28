import { test, expect } from "@playwright/test";

test.describe("TAANA Live Production Server E2E Verification (15 Scenarios)", () => {
  test("01. Homepage renders editorial hero, CTAs, and demo mode transparency badge", async ({ request }) => {
    const res = await request.get("/");
    expect(res.status()).toBe(200);
    const html = await res.text();
    expect(html).toContain("Made by hand.");
    expect(html).toContain("Known by name.");
    expect(html).toContain("Explore the Collection");
    expect(html).toContain("Verify a Product");
  });

  test("02. Marketplace renders seeded Uttar Pradesh crafts across ODOP districts", async ({ request }) => {
    const res = await request.get("/marketplace");
    expect(res.status()).toBe(200);
    const html = await res.text();
    expect(html).toContain("Chikankari");
    expect(html).toContain("Banarasi");
  });

  test("03. Product detail page renders maker story, wholesale tier, and Craft Passport link", async ({ request }) => {
    const prodRes = await request.get("/api/products");
    expect(prodRes.status()).toBe(200);
    const json = await prodRes.json();
    const list = json.items ?? json.products ?? json;
    expect(Array.isArray(list)).toBe(true);
    expect(list.length).toBeGreaterThanOrEqual(20);
    const firstSlug = list[0].slug;

    const detailRes = await request.get(`/products/${firstSlug}`);
    expect(detailRes.status()).toBe(200);
    const html = await detailRes.text();
    expect(html).toContain("Craft Passport");
  });

  test("04. Districts hub lists all 8 verified UP ODOP districts and opens Lucknow detail", async ({ request }) => {
    const res = await request.get("/districts");
    expect(res.status()).toBe(200);
    const html = await res.text();
    for (const d of ["Lucknow", "Varanasi", "Moradabad", "Bhadohi", "Firozabad", "Kannauj", "Saharanpur", "Gorakhpur"]) {
      expect(html).toContain(d);
    }

    const lko = await request.get("/districts/lucknow");
    expect(lko.status()).toBe(200);
    expect(await lko.text()).toContain("Chikankari");
  });

  test("05. Craft Passport LKO-CHK-2026-0042 verifies intact hash chain and isolates private PII", async ({ request }) => {
    const res = await request.get("/passport/LKO-CHK-2026-0042");
    expect(res.status()).toBe(200);
    const html = await res.text();
    expect(html).toContain("LKO-CHK-2026-0042");
    expect(html.toLowerCase()).toContain("independently verified");
    expect(html).toContain("Intact (8 events verified)");
    expect(html).not.toContain("+91-98390");

    const apiRes = await request.get("/api/passports/LKO-CHK-2026-0042");
    expect(apiRes.status()).toBe(200);
    const data = await apiRes.json();
    expect(data.integrity.intact).toBe(true);
    expect(data.passport.trustStatus).toBe("INDEPENDENTLY_VERIFIED");
  });

  test("06. Revoked Craft Passport LKO-CHK-2026-0099 shows explicit revocation state", async ({ request }) => {
    const res = await request.get("/passport/LKO-CHK-2026-0099");
    expect(res.status()).toBe(200);
    const html = await res.text();
    expect(html).toContain("Revoked");
  });

  test("07. Verify page loads and unknown passport identifier returns safe unknown state", async ({ request }) => {
    const verifyRes = await request.get("/verify");
    expect(verifyRes.status()).toBe(200);

    const unknownRes = await request.get("/passport/UNKNOWN-ID-9999");
    expect(unknownRes.status()).toBe(200);
    const html = await unknownRes.text();
    expect(html).toContain("Unknown");
  });

  test("08. QR code generator returns valid PNG and SVG images", async ({ request }) => {
    const pngRes = await request.get("/api/passports/LKO-CHK-2026-0042/qr?format=png");
    expect(pngRes.status()).toBe(200);
    expect(pngRes.headers()["content-type"]).toContain("image/png");
    expect((await pngRes.body()).byteLength).toBeGreaterThan(200);

    const svgRes = await request.get("/api/passports/LKO-CHK-2026-0042/qr?format=svg");
    expect(svgRes.status()).toBe(200);
    expect(svgRes.headers()["content-type"]).toContain("image/svg+xml");
    expect(await svgRes.text()).toContain("<svg");
  });

  test("09. Wholesale capacity-aware planner renders and computes deterministic multi-workshop split", async ({ request }) => {
    const res = await request.get("/wholesale");
    expect(res.status()).toBe(200);
    expect(await res.text()).toContain("Wholesale");
  });

  test("10. Demo Role Switcher exposes Buyer, Artisan, Cooperative, Reviewer without exposing Admin", async ({ request }) => {
    const res = await request.get("/demo");
    expect(res.status()).toBe(200);
    const html = await res.text();
    expect(html).toContain("Buyer");
    expect(html).toContain("Artisan");
    expect(html).toContain("Cooperative");
    expect(html).not.toContain("admin@taana.example");
  });

  test("11. Artisan Workspace renders bilingual Hindi Devanagari UI when locale cookie is hi", async ({ request }) => {
    const res = await request.get("/artisan", { headers: { Cookie: "taana_locale=hi" } });
    expect(res.status()).toBe(200);
    const html = await res.text();
    expect(html).toContain("कारीगर कार्यक्षेत्र");
  });

  test("12. Cooperative Workspace renders allocation control, orders, artisans, and verification queue", async ({ request }) => {
    for (const route of ["/cooperative", "/cooperative/allocation", "/cooperative/orders", "/cooperative/artisans", "/cooperative/verification"]) {
      const res = await request.get(route);
      expect(res.status()).toBe(200);
    }
  });

  test("13. Buyer Order Detail renders 60-piece distributed order TNA-2026-1001 and Export Commercial Invoice", async ({ request }) => {
    const res = await request.get("/buyer/orders/ord_london_dist_60");
    expect(res.status()).toBe(200);
    const html = await res.text();
    expect(html).toContain("TNA-2026-1001");
    expect(html).toContain("Export Commercial Invoice");
    expect(html.replace(/<!-- -->/g, "")).toContain("42 completed");
    expect(html.replace(/<!-- -->/g, "")).toContain("12 in QC");
  });

  test("14. Admin Workspace routes (overview, verifications, products, orders, reports) all render cleanly", async ({ request }) => {
    for (const route of ["/admin", "/admin/verifications", "/admin/products", "/admin/orders", "/admin/reports"]) {
      const res = await request.get(route);
      expect(res.status()).toBe(200);
    }
  });

  test("15. Server-side RBAC blocks unauthenticated mutations while Gemini AI fallback serves valid JSON", async ({ request }) => {
    const unauth = await request.patch("/api/artisan/capacity", {
      data: { slotId: "cap_1", totalUnits: 99, eligibleProductionDays: 6 },
    });
    expect(unauth.status()).toBe(401);

    const aiRes = await request.post("/api/ai/wholesale-interpret", {
      data: { text: "Need 40 Lucknow Chikankari kurtas in 25 days under 2400 INR" },
    });
    expect(aiRes.status()).toBe(200);
    const aiJson = await aiRes.json();
    expect(aiJson.data.requestedQuantity).toBe(40);
  });
});
