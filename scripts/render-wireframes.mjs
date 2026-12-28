import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const repoDir = "/working_dir/c_dbafbe89b711e629/taana";
const outWire = path.join(repoDir, "docs/wireframes");
const outShots = path.join(repoDir, "docs/screenshots");
fs.mkdirSync(outWire, { recursive: true });
fs.mkdirSync(outShots, { recursive: true });

const wfStyles = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    background: #FFFFFF;
    color: #172D27;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    padding: 40px 48px;
  }
  .eyebrow {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #A17A48;
    margin-bottom: 8px;
  }
  h1 {
    font-family: Georgia, "Times New Roman", serif;
    font-weight: 400;
    font-size: 36px;
    letter-spacing: -0.02em;
    color: #172D27;
    margin-bottom: 8px;
  }
  .subtitle {
    font-size: 14px;
    color: #5E6860;
    max-width: 820px;
    line-height: 1.5;
    margin-bottom: 32px;
  }
  .box {
    background: #EEE9DE;
    border: 1.5px solid #4E5851;
    border-radius: 6px;
    padding: 12px 14px;
  }
  .box-light {
    background: #F8F6EF;
    border: 1.25px dashed #7D867F;
    border-radius: 6px;
    padding: 10px 12px;
  }
  .box-dark {
    background: #173F35;
    border: 1.5px solid #172D27;
    color: #F8F6EF;
    border-radius: 6px;
    padding: 12px 14px;
  }
  .box-accent {
    background: #F7EAE6;
    border: 1.5px solid #A44832;
    color: #A44832;
    border-radius: 6px;
    padding: 10px 12px;
  }
  .label { font-size: 11.5px; font-weight: 700; letter-spacing: 0.04em; color: #172D27; }
  .label-light { color: #F8F6EF; }
  .meta { font-size: 10.5px; color: #5E6860; margin-top: 3px; line-height: 1.35; }
  .meta-light { color: #DCE6E2; }
  .arrow-down {
    width: 1.5px;
    height: 22px;
    background: #4E5851;
    margin: 0 auto;
    position: relative;
  }
  .arrow-down::after {
    content: "";
    position: absolute;
    bottom: -1px;
    left: -4px;
    border-left: 4.5px solid transparent;
    border-right: 4.5px solid transparent;
    border-top: 6px solid #4E5851;
  }
  .tag {
    display: inline-block;
    font-size: 9.5px;
    font-weight: 700;
    padding: 2px 6px;
    border-radius: 4px;
    border: 1px solid #4E5851;
    background: #FFFFFF;
    color: #172D27;
    margin-top: 6px;
  }
`;

// Wireframe 1: Desktop Editorial Layout Wireframe
const desktopWf = `<!doctype html><html><head><meta charset="utf-8"><style>${wfStyles}
  body { width: 1080px; }
  .browser {
    border: 1.5px solid #4E5851;
    border-radius: 10px;
    overflow: hidden;
    background: #F8F6EF;
  }
  .chrome {
    background: #EEE9DE;
    border-bottom: 1.5px solid #4E5851;
    padding: 10px 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11px;
    color: #4E5851;
  }
  .dots { display: flex; gap: 6px; }
  .dot { width: 9px; height: 9px; border-radius: 50%; border: 1.2px solid #4E5851; background: #FFF; }
  .canvas { padding: 20px 24px 28px; display: grid; gap: 16px; }
  .row-nav {
    display: flex; justify-content: space-between; align-items: center;
    border: 1.5px solid #4E5851; background: #FFF; border-radius: 6px; padding: 10px 16px;
  }
  .row-hero { display: grid; grid-template-columns: 5fr 7fr; gap: 16px; }
  .row-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
  .row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  .row-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
</style></head><body>
  <div class="eyebrow">TAANA · HACK UTTAR PRADESH 2026 · TEAM QUAD</div>
  <h1>Desktop Application Wireframe</h1>
  <p class="subtitle">Low-fidelity structural blueprint for the TAANA web platform across storefront discovery, Craft Passport provenance verification, deterministic wholesale allocation, and distributed order tracking.</p>

  <div class="browser">
    <div class="chrome">
      <div class="dots"><span class="dot"></span><span class="dot"></span><span class="dot"></span></div>
      <span>https://taana.app / marketplace · 1440px Grid (12 Columns)</span>
      <span>EN / हिन्दी</span>
    </div>
    <div class="canvas">
      <!-- Nav -->
      <div class="row-nav">
        <span class="label">TAANA (Logo Mark + Serif Wordmark)</span>
        <span class="meta" style="margin:0;">Explore Crafts &nbsp;·&nbsp; Districts &nbsp;·&nbsp; Verify Passport &nbsp;·&nbsp; Wholesale &nbsp;·&nbsp; Order Tracking</span>
        <span class="tag" style="margin:0;">हिन्दी / EN</span>
      </div>

      <!-- Hero -->
      <div class="row-hero">
        <div class="box" style="display:flex;flex-direction:column;justify-content:center;min-height:155px;">
          <div class="meta" style="color:#A17A48;font-weight:700;text-transform:uppercase;margin:0 0 6px;">ODOP · Uttar Pradesh</div>
          <div class="label" style="font-family:Georgia,serif;font-size:24px;font-weight:400;">Made by hand. Known by name.</div>
          <div class="meta">Supporting copy introducing workshop provenance &amp; wholesale capacity.</div>
          <div style="display:flex;gap:8px;margin-top:12px;">
            <span class="tag" style="background:#173F35;color:#F8F6EF;border-color:#173F35;margin:0;">Plan Wholesale Order</span>
            <span class="tag" style="margin:0;">Verify a Product</span>
          </div>
        </div>
        <div class="box-light" style="display:flex;flex-direction:column;justify-content:space-between;min-height:155px;">
          <div class="meta" style="text-align:center;margin:auto 0;">[ HERO PHOTOGRAPH · 4:3 ASPECT ]<br/>Lucknow Chikankari · Bakhiya &amp; Phanda on Cotton Mulmul</div>
          <div style="border-top:1px dashed #7D867F;padding-top:6px;font-size:10px;color:#5E6860;display:flex;justify-content:space-between;">
            <span>Caption: Craft &amp; Technique</span><span>Chowk, Lucknow</span>
          </div>
        </div>
      </div>

      <!-- 3 Pillars -->
      <div class="row-3">
        <div class="box"><div class="label">01 · 8 ODOP Districts</div><div class="meta">Lucknow, Varanasi, Moradabad, Bhadohi, Firozabad, Kannauj, Saharanpur, Gorakhpur</div></div>
        <div class="box"><div class="label">02 · SHA-256 Passports</div><div class="meta">Append-only hash chain, HMAC signature, explicit trust state, zero PII</div></div>
        <div class="box"><div class="label">03 · Real Capacity</div><div class="meta">Deterministic multi-workshop split with 5-day QC buffer</div></div>
      </div>

      <!-- Curated Cards -->
      <div>
        <div class="meta" style="font-weight:700;text-transform:uppercase;margin-bottom:8px;">Curated Collection Grid (Equal-Height Cards · 4:3 Media)</div>
        <div class="row-3">
          <div class="box-light"><div class="meta">[Image 4:3]</div><div class="label" style="margin-top:6px;">Bakhiya Mulmul Kurta</div><div class="meta">₹2,450 · Independently Verified</div><span class="tag">View Passport</span></div>
          <div class="box-light"><div class="meta">[Image 4:3]</div><div class="label" style="margin-top:6px;">Banarasi Katan Saree</div><div class="meta">₹18,500 · Cooperative Reviewed</div><span class="tag">Plan Order</span></div>
          <div class="box-light"><div class="meta">[Image 4:3]</div><div class="label" style="margin-top:6px;">Moradabad Brass Urli</div><div class="meta">₹4,200 · Cooperative Reviewed</div><span class="tag">Plan Order</span></div>
        </div>
      </div>

      <!-- Wholesale + Order -->
      <div class="row-2">
        <div class="box">
          <div class="label">Wholesale Capacity Planner</div>
          <div class="meta">Sliders: Quantity (10–150) · Delivery Window (14–60d) · Budget Cap</div>
          <div class="row-4" style="margin-top:8px;">
            <div class="box-light" style="padding:6px;text-align:center;"><div class="meta" style="margin:0;">Nazaakat<br/><strong>22 pcs</strong></div></div>
            <div class="box-light" style="padding:6px;text-align:center;"><div class="meta" style="margin:0;">Amina<br/><strong>20 pcs</strong></div></div>
            <div class="box-light" style="padding:6px;text-align:center;"><div class="meta" style="margin:0;">Gomti<br/><strong>12 pcs</strong></div></div>
            <div class="box-light" style="padding:6px;text-align:center;"><div class="meta" style="margin:0;">Chowk<br/><strong>6 pcs</strong></div></div>
          </div>
        </div>
        <div class="box-dark">
          <div class="label label-light">Order TNA-2026-1001 &amp; Export Invoice</div>
          <div class="meta meta-light">Aggregate progress: 42 Completed · 12 Quality Check · 6 In Production</div>
          <div style="height:8px;border-radius:4px;background:#0F2A23;margin:10px 0;display:flex;overflow:hidden;">
            <div style="width:70%;background:#A17A48;"></div>
            <div style="width:20%;background:#D9C39E;"></div>
            <div style="width:10%;background:#A44832;"></div>
          </div>
          <div class="meta meta-light">INV-TNA-2026-1001 · FOB DEL · ₹1,45,300 INR (~$1,729 USD)</div>
        </div>
      </div>
    </div>
  </div>
</body></html>`;

// Wireframe 2: 3 Mobile Screens Side by Side
const mobileWf = `<!doctype html><html><head><meta charset="utf-8"><style>${wfStyles}
  body { width: 1080px; }
  .phones { display: grid; grid-template-columns: repeat(3, 1fr); gap: 28px; align-items: start; }
  .phone-col { display: flex; flex-direction: column; align-items: center; }
  .phone-caption { font-size: 12px; font-weight: 700; color: #173F35; margin-bottom: 10px; letter-spacing: 0.04em; text-transform: uppercase; }
  .phone {
    width: 100%;
    border: 2px solid #172D27;
    border-radius: 22px;
    background: #F8F6EF;
    padding: 14px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    min-height: 540px;
  }
  .notch { width: 64px; height: 5px; border-radius: 4px; background: #4E5851; margin: 0 auto 2px; }
  .top-bar {
    display: flex; justify-content: space-between; align-items: center;
    padding-bottom: 8px; border-bottom: 1px solid #DCDAD0;
    font-size: 11px; font-weight: 700; color: #173F35;
  }
  .pill { border: 1px solid #4E5851; border-radius: 4px; padding: 2px 6px; font-size: 9.5px; background: #FFF; color: #172D27; }
  .tl-row { border-left: 1.5px solid #173F35; padding-left: 10px; margin-left: 4px; display: grid; gap: 7px; }
  .btn-mock { background: #173F35; color: #F8F6EF; text-align: center; padding: 9px; border-radius: 6px; font-size: 11px; font-weight: 700; }
  .btn-outline-mock { border: 1.25px solid #4E5851; background: #FFF; color: #172D27; text-align: center; padding: 8px; border-radius: 6px; font-size: 11px; font-weight: 600; }
</style></head><body>
  <div class="eyebrow">TAANA · MOBILE-FIRST UX WIREFRAMES · 390px VIEWPORT</div>
  <h1>Mobile Screens — Citizen Verify &amp; Bilingual Artisan Flow</h1>
  <p class="subtitle">Side-by-side low-fidelity blueprints for the compact 64px header with drawer navigation, public Craft Passport verification, and low-digital-literacy Hindi artisan controls.</p>

  <div class="phones">
    <!-- Phone 1 -->
    <div class="phone-col">
      <div class="phone-caption">01 · Storefront &amp; Drawer</div>
      <div class="phone">
        <div class="notch"></div>
        <div class="top-bar"><span>TAANA</span><span><span class="pill">हिन्दी</span> &nbsp;☰</span></div>
        <div class="box" style="padding:14px;">
          <div class="meta" style="color:#A17A48;font-weight:700;margin:0 0 4px;">ODOP · UTTAR PRADESH</div>
          <div class="label" style="font-family:Georgia,serif;font-size:21px;font-weight:400;">Made by hand.<br/>Known by name.</div>
          <div class="meta">Discover crafts &amp; trace makers.</div>
        </div>
        <div class="btn-mock">Plan a Wholesale Order</div>
        <div class="btn-outline-mock">Verify a Product</div>
        <div class="box-light" style="height:125px;display:flex;align-items:center;justify-content:center;text-align:center;">
          <div class="meta">[ HERO IMAGE 4:3 ]<br/>Lucknow Chikankari</div>
        </div>
        <div class="box" style="margin-top:auto;">
          <div class="label">8 Districts · Craft Atlas</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px;">
            <span class="pill" style="text-align:center;background:#173F35;color:#FFF;">Lucknow</span>
            <span class="pill" style="text-align:center;">Varanasi</span>
            <span class="pill" style="text-align:center;">Moradabad</span>
            <span class="pill" style="text-align:center;">Bhadohi</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Phone 2 -->
    <div class="phone-col">
      <div class="phone-caption">02 · Craft Passport Verify</div>
      <div class="phone">
        <div class="notch"></div>
        <div class="top-bar"><span>TAANA</span><span class="pill">Verify QR</span></div>
        <div class="box-light" style="padding:8px 10px;">
          <div class="meta" style="margin:0;">Input: <strong>LKO-CHK-2026-0042</strong></div>
        </div>
        <div class="btn-mock">Verify Passport</div>
        <div style="display:flex;gap:5px;overflow:hidden;">
          <span class="pill" style="background:#172D27;color:#FFF;">0042</span>
          <span class="pill">0099</span>
          <span class="pill">0050</span>
          <span class="pill">0046</span>
        </div>
        <div class="box">
          <span class="pill" style="background:#E5F0EB;border-color:#173F35;color:#173F35;">Independently Verified</span>
          <div class="label" style="margin-top:6px;font-size:13px;">Bakhiya Mulmul Kurta</div>
          <div class="meta">Nazaakat Collective · Chowk</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px;">
            <div class="box-light" style="padding:5px;"><div class="meta" style="margin:0;">Chain: <strong>6/6 OK</strong></div></div>
            <div class="box-light" style="padding:5px;"><div class="meta" style="margin:0;">Privacy: <strong>No PII</strong></div></div>
          </div>
        </div>
        <div class="tl-row">
          <div class="meta" style="margin:0;"><strong>1.</strong> Material Sourced · <span style="font-family:monospace;">sha256:a7c9</span></div>
          <div class="meta" style="margin:0;"><strong>2.</strong> Block Printing · <span style="font-family:monospace;">sha256:4d11</span></div>
          <div class="meta" style="margin:0;"><strong>3.</strong> Hand Embroidery · <span style="font-family:monospace;">sha256:89ef</span></div>
          <div class="meta" style="margin:0;"><strong>4.</strong> Independent Audit · <span style="font-family:monospace;">sha256:f381</span></div>
        </div>
      </div>
    </div>

    <!-- Phone 3 -->
    <div class="phone-col">
      <div class="phone-caption">03 · Artisan Workspace (हिन्दी)</div>
      <div class="phone">
        <div class="notch"></div>
        <div class="top-bar"><span>TAANA</span><span class="pill">English</span></div>
        <div class="box">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="label">नमस्ते, शबाना बेगम</span>
            <span class="pill" style="background:#E5F0EB;color:#173F35;">सत्यापित</span>
          </div>
          <div class="meta">नज़ाकत चिकनकारी कलेक्टिव · लखनऊ</div>
        </div>
        <div class="box-light">
          <div class="meta" style="margin:0 0 6px;">साप्ताहिक उत्पादन क्षमता</div>
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong style="font-size:16px;">12 पीस / सप्ताह</strong>
            <div style="display:flex;gap:6px;">
              <span class="pill" style="padding:4px 10px;">−</span>
              <span class="pill" style="padding:4px 10px;background:#173F35;color:#FFF;">+</span>
            </div>
          </div>
        </div>
        <div class="box">
          <div class="meta" style="color:#A17A48;font-weight:700;margin:0 0 4px;">थोक ऑर्डर प्रस्ताव</div>
          <div class="label" style="font-size:12px;">लंदन बुटीक · 22 कुर्ते · ₹2,150/पीस</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:10px;">
            <div class="btn-mock" style="padding:7px;">स्वीकार करें</div>
            <div class="btn-outline-mock" style="padding:7px;">बदलाव सुझाएँ</div>
          </div>
        </div>
        <div class="box-accent" style="margin-top:auto;">
          <div class="label" style="color:#A44832;">QR लेबल: LKO-CHK-2026-0042</div>
          <div class="meta" style="color:#7A3A2B;">Tap to view &amp; download printable SVG/PNG tag</div>
        </div>
      </div>
    </div>
  </div>
</body></html>`;

const executablePath = fs.existsSync("/usr/bin/chromium")
  ? "/usr/bin/chromium"
  : "/usr/bin/google-chrome";

const browser = await chromium.launch({
  executablePath,
  args: ["--no-sandbox", "--disable-setuid-sandbox"],
});

try {
  // 1. Desktop Wireframe
  let page = await browser.newPage({ viewport: { width: 1080, height: 800 }, deviceScaleFactor: 2 });
  await page.setContent(desktopWf, { waitUntil: "domcontentloaded" });
  await page.screenshot({ path: path.join(outWire, "01-desktop-wireframe.png"), fullPage: true });
  await page.close();

  // 2. Mobile 3-Screen Wireframe
  page = await browser.newPage({ viewport: { width: 1080, height: 780 }, deviceScaleFactor: 2 });
  await page.setContent(mobileWf, { waitUntil: "domcontentloaded" });
  await page.screenshot({ path: path.join(outWire, "02-mobile-wireframe.png"), fullPage: true });
  await page.close();

  // 3. Real rendered Mobile Screenshots from /tmp/taana-gh-pages/index.html (inlined images)
  const ghHtmlRaw = fs.readFileSync("/tmp/taana-gh-pages/index.html", "utf-8");
  const inlinedHtml = ghHtmlRaw.replace(/\.\/(brand|images)\/([^"')]+)/g, (_m, dir, file) => {
    const fp = path.join(repoDir, "public", dir, file);
    if (!fs.existsSync(fp)) return _m;
    const ext = path.extname(file).slice(1);
    const mime = ext === "svg" ? "image/svg+xml" : `image/${ext}`;
    return `data:${mime};base64,${fs.readFileSync(fp).toString("base64")}`;
  });

  // Mobile Home
  page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await page.setContent(inlinedHtml, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(outShots, "07-mobile-home.png"), fullPage: false });

  // Mobile Passport
  await page.evaluate(() => openPassport("LKO-CHK-2026-0042"));
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(outShots, "08-mobile-passport.png"), fullPage: false });

  // Mobile Artisan HI
  await page.evaluate(() => switchTab("artisan"));
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(outShots, "09-mobile-artisan-hi.png"), fullPage: false });

  await page.close();
  console.log("Generated wireframes and mobile screenshots successfully.");
} finally {
  await browser.close();
}
