import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const OUT_DIR = path.resolve(process.cwd(), "docs/screenshots");
fs.mkdirSync(OUT_DIR, { recursive: true });

const BASE_URL = "http://127.0.0.1:3000";

async function inlineResources(html) {
  // Strip external Google Font links and Next JS scripts so offline setContent renders instantly
  let cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<link[^>]*fonts\.googleapis\.com[^>]*>/gi, "")
    .replace(/<link[^>]*fonts\.gstatic\.com[^>]*>/gi, "");

  // Inline compiled Next.js CSS stylesheets
  const cssMatches = [...cleaned.matchAll(/<link[^>]*href="(\/_next\/static\/css\/[^"]+)"[^>]*>/gi)];
  for (const m of cssMatches) {
    const cssUrl = m[1];
    const cssRes = await fetch(`${BASE_URL}${cssUrl}`);
    if (cssRes.ok) {
      const cssText = await cssRes.text();
      cleaned = cleaned.replace(m[0], `<style>${cssText}</style>`);
    }
  }

  // Inline local images and SVG QR endpoints as base64 data URIs
  const imgMatches = [...cleaned.matchAll(/src="(\/(?:images|brand|api\/passports)\/[^"]+)"/gi)];
  const seen = new Set();
  for (const m of imgMatches) {
    const rawPath = m[1].replace(/&amp;/g, "&");
    if (seen.has(m[1])) continue;
    seen.add(m[1]);
    try {
      const res = await fetch(`${BASE_URL}${rawPath}`);
      if (!res.ok) continue;
      const mime = res.headers.get("content-type")?.split(";")[0] || "image/webp";
      const buf = Buffer.from(await res.arrayBuffer());
      const dataUri = `data:${mime};base64,${buf.toString("base64")}`;
      cleaned = cleaned.split(`src="${m[1]}"`).join(`src="${dataUri}"`);
    } catch {
      // ignore missing asset
    }
  }

  return cleaned;
}

const TARGETS = [
  { route: "/", file: "01-homepage-desktop.png", width: 1440, height: 900 },
  { route: "/marketplace", file: "02-marketplace.png", width: 1440, height: 900 },
  { route: "/passport/LKO-CHK-2026-0042", file: "03-craft-passport.png", width: 1440, height: 960 },
  { route: "/wholesale", file: "04-wholesale-planner.png", width: 1440, height: 900 },
  { route: "/artisan", file: "05-artisan-mobile-hi.png", width: 390, height: 844, cookie: "taana_locale=hi" },
  { route: "/buyer/orders/ord_london_dist_60", file: "06-buyer-order-invoice.png", width: 1440, height: 960 },
];

async function run() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/google-chrome",
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
  });

  try {
    for (const t of TARGETS) {
      const res = await fetch(`${BASE_URL}${t.route}`, {
        headers: t.cookie ? { Cookie: t.cookie } : undefined,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status} on ${t.route}`);
      const html = await inlineResources(await res.text());
      const page = await browser.newPage({
        viewport: { width: t.width, height: t.height },
        deviceScaleFactor: 2,
      });
      await page.setContent(html, { waitUntil: "load" });
      await page.screenshot({ path: path.join(OUT_DIR, t.file), fullPage: false });
      await page.close();
      console.log(`Captured ${t.file} (${t.width}x${t.height})`);
    }
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
