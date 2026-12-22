import { chromium } from "playwright";

const [out = "public/og.png", origin = "http://localhost:3000"] = process.argv.slice(2);

const card = `<!doctype html>
<link rel="stylesheet" href="${origin}/src/style.css">
<body style="margin:0">
  <div style="box-sizing:border-box;width:1200px;height:630px;padding:72px 84px;display:flex;flex-direction:column;justify-content:space-between;background:radial-gradient(circle at 85% 70%,var(--color-glow),transparent 55%),var(--color-page)">
    <span class="logo text-brand" style="font-size:64px"><span>ta</span><span class="logo-ll">ll<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 100 100 0" pathLength="1"/><path d="M0 100 100 0" pathLength="1"/></svg></span><span>y</span></span>
    <div>
      <div style="font-size:92px;font-weight:700;line-height:1;letter-spacing:-0.03em">Know where your<br>money goes.</div>
      <div style="margin-top:28px;font-size:32px;color:var(--color-mute)">tally reads your MoMo and bank SMS, right inside Telegram.</div>
    </div>
  </div>
</body>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(origin);
await page.setContent(card);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(1200);
await page.screenshot({ path: out });
await browser.close();
