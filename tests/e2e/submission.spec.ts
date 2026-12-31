import { test, expect } from "@playwright/test";

test("judges can seek through the demo and switch to either PDF", async ({ page }) => {
  await page.goto("/submission/index.html");
  const player = page.locator("#player video");
  await expect(player).toHaveAttribute("src", "VIRSA-Demo.mp4");
  await page.locator('[data-start="67"]').click();
  await expect.poll(() => player.evaluate((video: HTMLVideoElement) => video.currentTime)).toBeGreaterThan(67);
  await expect.poll(() => player.evaluate((video: HTMLVideoElement) => video.duration)).toBeCloseTo(160, 0);
  for (const type of ["Proposal", "Deck"]) {
    const file = "VIRSA_HackUP2026_" + type + ".pdf";
    await page.locator('nav a[href="#' + type.toLowerCase() + '"]').click();
    await expect(page.locator("iframe")).toHaveAttribute("src", file);
    const response = await page.request.get("/submission/" + file);
    expect(response.headers()["content-type"]).toContain("application/pdf");
    expect(await player.evaluate((video: HTMLVideoElement) => video.paused)).toBe(true);
  }
});

test("mobile deep links open the original document without horizontal scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/submission/index.html#deck");
  await expect(page.locator("#reader .row a")).toHaveAttribute("href", "VIRSA_HackUP2026_Deck.pdf");
  for (const view of ["deck", "proposal", "intro", "demo"]) {
    await page.locator('nav a[href="#' + view + '"]').click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  }
});

test("intro plays independently and deck includes an editable presentation", async ({ page }) => {
  await page.goto("/submission/index.html#intro");
  const intro = page.locator("#introPlayer video");
  await intro.evaluate((el: HTMLVideoElement) => el.play());
  await expect.poll(() => intro.evaluate((el: HTMLVideoElement) => el.currentTime)).toBeGreaterThan(0);
  await page.locator('nav a[href="#deck"]').click();
  await expect(page.locator("#slides a[download]")).toBeVisible();
  expect(await intro.evaluate((el: HTMLVideoElement) => el.paused)).toBe(true);
  const deck = await page.request.get("/submission/VIRSA_HackUP2026_Deck.pptx");
  expect((await deck.body()).subarray(0, 2).toString()).toBe("PK");
});
