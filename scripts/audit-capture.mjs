import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const phase = process.argv[2] || "after";
const REPO = "/working_dir/c_dbafbe89b711e629/taana";
const OUT = path.join(REPO, "docs/audit", phase);
fs.mkdirSync(OUT, { recursive: true });

const BASE = process.env.BASE_URL || "http://127.0.0.1:3015";

async function fetchPageHtml(urlPath, cookie = "") {
  const res = await fetch(`${BASE}${urlPath}`, {
    headers: cookie ? { Cookie: cookie } : {},
  });
  let html = await res.text();

  const cssLinks = [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="(\/_next\/static\/css\/[^"]+)"[^>]*>/g)];
  for (const m of cssLinks) {
    const cssRes = await fetch(`${BASE}${m[1]}`);
    if (!cssRes.ok) throw new Error(`CSS fetch failed: ${m[1]} (${cssRes.status})`);
    const css = await cssRes.text();
    html = html.replaceAll(m[0], `<style>${css}</style>`);
  }

  const imgMatches = [...html.matchAll(/src="(\/(?:images|brand|api\/passports\/[^"]+\/qr[^"]*))"/g)];
  const seen = new Set();
  for (const m of imgMatches) {
    const rawAttr = m[0];
    if (seen.has(rawAttr)) continue;
    seen.add(rawAttr);
    const src = m[1];
    try {
      const r = await fetch(`${BASE}${src.replace(/&amp;/g, "&")}`);
      if (!r.ok) continue;
      const buf = Buffer.from(await r.arrayBuffer());
      const ct = r.headers.get("content-type") || "image/webp";
      html = html.replaceAll(rawAttr, `src="data:${ct};base64,${buf.toString("base64")}"`);
    } catch {}
  }

  return html;
}

const CAPTURES = [
  { name: "01-home-1440", url: "/", w: 1440, h: 900 },
  { name: "01-home-1920", url: "/", w: 1920, h: 1080 },
  { name: "01-home-768", url: "/", w: 768, h: 1024 },
  { name: "01-home-390", url: "/", w: 390, h: 844 },
  { name: "01-home-360", url: "/", w: 360, h: 800 },
  { name: "02-marketplace-1440", url: "/marketplace", w: 1440, h: 900 },
  { name: "03-product-1440", url: "/products/lucknow-chikankari-mulmul-kurta", w: 1440, h: 960 },
  { name: "04-passport-1440", url: "/passport/LKO-CHK-2026-0042", w: 1440, h: 960 },
  { name: "05-artisan-hi-390", url: "/artisan", w: 390, h: 844, cookie: "taana_locale=hi" },
  { name: "05-artisan-hi-360", url: "/artisan", w: 360, h: 800, cookie: "taana_locale=hi" },
  { name: "06-wholesale-1440", url: "/wholesale", w: 1440, h: 960 },
  { name: "07-order-1440", url: "/buyer/orders/ord_london_dist_60", w: 1440, h: 960 },
  { name: "08-cooperative-1440", url: "/cooperative", w: 1440, h: 960 },
];

const executablePath = fs.existsSync("/usr/bin/chromium")
  ? "/usr/bin/chromium"
  : "/usr/bin/google-chrome";

const browser = await chromium.launch({
  executablePath,
  args: ["--no-sandbox", "--disable-setuid-sandbox"],
});

try {
  const mpRes = await fetch(`${BASE}/marketplace`);
  const mpText = await mpRes.text();
  const slugMatch = mpText.match(/href="\/products\/([a-z0-9-]+)"/);
  if (slugMatch) {
    const prodCap = CAPTURES.find((c) => c.name === "03-product-1440");
    if (prodCap) prodCap.url = `/products/${slugMatch[1]}`;
  }

  for (const cap of CAPTURES) {
    const html = await fetchPageHtml(cap.url, cap.cookie || "");
    const page = await browser.newPage({
      viewport: { width: cap.w, height: cap.h },
      deviceScaleFactor: 1,
    });
    await page.setContent(html, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(200);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    await page.screenshot({ path: path.join(OUT, `${cap.name}.png`), fullPage: false });
    await page.close();
    console.log(
      `[${phase}] ${cap.name} (${cap.w}x${cap.h}) ${cap.url} ${overflow ? "⚠ HORIZONTAL_OVERFLOW" : "OK"}`
    );
  }
} finally {
  await browser.close();
}
