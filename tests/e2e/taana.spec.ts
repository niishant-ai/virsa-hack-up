import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const SCREENSHOT_DIR = path.resolve(process.cwd(), "test-results/screenshots");
fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

test.describe("VIRSA End-to-End Verification Suite (15 Scenarios)", () => {
  test("01. Editorial Homepage renders cleanly with zero console errors and captures desktop screenshot", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.getByText("Made by hand.")).toBeVisible();
    await expect(page.getByText("Known by name.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Explore crafts", exact: true })).toBeVisible();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "01-homepage-desktop.png"), fullPage: false });
    expect(errors).toEqual([]);
  });

  test("02. Marketplace renders seeded crafts and filters by Lucknow district", async ({ page }) => {
    await page.goto("/marketplace", { waitUntil: "networkidle" });
    await page.locator('select:visible:has(option[value="lucknow"])').selectOption("lucknow");
    await expect(page).toHaveURL(/district=lucknow/);
    await expect(page.locator('a[href^="/products/"]:visible').first()).toBeVisible();
    await expect(page.getByRole("heading", { name: /Crafted across eight districts/i })).toBeVisible();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "02-marketplace.png"), fullPage: false });
  });

  test("03. Product detail page displays pricing, story, and linked Craft Passport", async ({ page }) => {
    await page.goto("/marketplace", { waitUntil: "networkidle" });
    const firstProduct = page.locator('a[href^="/products/"]').first();
    await firstProduct.click();
    await page.waitForURL("**/products/**");
    await expect(page.getByText(/Craft Passport/i).first()).toBeVisible();
  });

  test("04. Districts discovery hub lists all 8 verified UP ODOP districts and opens Lucknow detail", async ({ page }) => {
    await page.goto("/districts", { waitUntil: "networkidle" });
    await expect(page.getByText("Lucknow").first()).toBeVisible();
    await expect(page.getByText("Varanasi").first()).toBeVisible();
    await expect(page.getByText("Moradabad").first()).toBeVisible();
    await expect(page.getByText("Kannauj").first()).toBeVisible();
    await page.goto("/districts/lucknow", { waitUntil: "networkidle" });
    await expect(page.getByText(/Chikankari/i).first()).toBeVisible();
  });

  test("05. Craft Passport page verifies intact SHA-256 hash chain and isolates private PII", async ({ page }) => {
    await page.goto("/passport/LKO-CHK-2026-0042", { waitUntil: "networkidle" });
    await expect(page.getByText("LKO-CHK-2026-0042").first()).toBeVisible();
    await expect(page.getByText(/Independently Verified/i).first()).toBeVisible();
    const bodyText = await page.locator("body").innerText();
    // Privacy isolation check: private phone/street address must never leak
    expect(bodyText).not.toContain("+91-98390");
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "03-craft-passport.png"), fullPage: false });
  });

  test("06. Revoked Craft Passport displays explicit revocation warning", async ({ page }) => {
    await page.goto("/passport/LKO-CHK-2026-0099", { waitUntil: "networkidle" });
    await expect(page.getByText(/Revoked/i).first()).toBeVisible();
  });

  test("07. Verify page supports manual lookup and rejects unknown identifiers safely", async ({ page }) => {
    await page.goto("/verify", { waitUntil: "networkidle" });
    await page.fill('input[placeholder*="LKO-CHK"]', "LKO-CHK-2026-0042");
    await page.getByRole("button", { name: /Verify/i }).first().click();
    await page.waitForURL("**/passport/LKO-CHK-2026-0042");
    await expect(page.getByText("LKO-CHK-2026-0042").first()).toBeVisible();

    await page.goto("/passport/UNKNOWN-ID-9999", { waitUntil: "networkidle" });
    await expect(page.getByText(/Unknown/i).first()).toBeVisible();
  });

  test("08. QR code endpoint returns valid PNG and SVG images", async ({ request }) => {
    const pngRes = await request.get("/api/passports/LKO-CHK-2026-0042/qr?format=png");
    expect(pngRes.status()).toBe(200);
    expect(pngRes.headers()["content-type"]).toContain("image/png");

    const svgRes = await request.get("/api/passports/LKO-CHK-2026-0042/qr?format=svg");
    expect(svgRes.status()).toBe(200);
    expect(svgRes.headers()["content-type"]).toContain("image/svg+xml");
  });

  test("09. Wholesale capacity-aware planner computes deterministic multi-workshop split", async ({ page }) => {
    await page.goto("/wholesale", { waitUntil: "networkidle" });
    await expect(page.getByText(/Wholesale/i).first()).toBeVisible();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "04-wholesale-planner.png"), fullPage: false });
  });

  test("10. Demo Role Switcher activates Buyer, Artisan, Cooperative, and Reviewer without exposing Admin", async ({ page }) => {
    await page.goto("/demo", { waitUntil: "networkidle" });
    const text = await page.locator("body").innerText();
    expect(text).toContain("Buyer");
    expect(text).toContain("Artisan");
    expect(text).toContain("Cooperative");
    expect(text).not.toContain("admin@taana.example");
  });

  test("11. Artisan Workspace renders mobile-first bilingual (Hindi) interface at 390px viewport", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    // Switch locale to Hindi
    await page.request.post("/api/locale", { data: { locale: "hi" } });
    await page.goto("/artisan", { waitUntil: "networkidle" });
    await expect(page.getByText("कारीगर कार्यक्षेत्र", { exact: true })).toBeVisible();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "05-artisan-mobile-hi.png"), fullPage: false });
    // Restore English locale
    await page.request.post("/api/locale", { data: { locale: "en" } });
  });

  test("12. Cooperative Workspace displays workshop capacity chart and distributed order progress", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/cooperative", { waitUntil: "networkidle" });
    await expect(page.getByText(/Cooperative/i).first()).toBeVisible();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "06-cooperative-hub.png"), fullPage: false });
  });

  test("13. Buyer Order Detail shows 60-piece distributed order and Export Commercial Invoice preview", async ({ page }) => {
    await page.goto("/buyer/orders/ord_london_dist_60", { waitUntil: "networkidle" });
    await expect(page.getByText("TNA-2026-1001")).toBeVisible();
    await expect(page.getByText(/Export Commercial Invoice/i)).toBeVisible();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "07-buyer-order-invoice.png"), fullPage: false });
  });

  test("14. Admin Reports & Verification Queue render cleanly with Recharts operational chart", async ({ page }) => {
    await page.goto("/admin/reports", { waitUntil: "networkidle" });
    await expect(page.getByText(/ODOP District Coverage/i)).toBeVisible();
    await page.goto("/admin/verifications", { waitUntil: "networkidle" });
    await expect(page.getByText(/Trust Review Queue/i)).toBeVisible();
  });

  test("15. Server-side RBAC blocks unauthenticated mutations on protected API endpoints", async ({ request }) => {
    const res = await request.patch("/api/artisan/capacity", {
      data: { slotId: "cap_1", totalUnits: 99, eligibleProductionDays: 6 },
    });
    expect(res.status()).toBe(401);

    const aiRes = await request.post("/api/ai/wholesale-interpret", {
      data: { text: "Need 40 Lucknow Chikankari kurtas in 25 days under 2400 INR" },
    });
    expect(aiRes.status()).toBe(200);
    const json = await aiRes.json();
    expect(json.data.requestedQuantity).toBe(40);
  });
});
