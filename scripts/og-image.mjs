import { chromium } from "playwright";

const [out = "public/og.png", origin = "http://localhost:3000"] = process.argv.slice(2);

// Each spend and how often it happened; the card counts them by hand, the same way every run
const SPENDS = { airtime: 8, waakye: 10, Kofi: 3 };

let step = 0;
const wobble = (size) => Math.sin(++step * 12.9898) * size;

function tally(count) {
  let marks = "";
  for (let i = 0; i < count; i++) {
    const x = 14 + Math.floor(i / 5) * 118;
    marks +=
      i % 5 === 4
        ? `<path d="M${x - 14 + wobble(3)} ${60 + wobble(4)}L${x + 80 + wobble(3)} ${20 + wobble(4)}"/>`
        : `<path d="M${x + (i % 5) * 21 + wobble(2)} ${8 + wobble(4)}l${wobble(4)} ${64 + wobble(5)}"/>`;
  }
  return `<svg style="overflow:visible" width="230" height="82" viewBox="-4 0 230 82" fill="none" stroke="var(--color-brand)" stroke-width="7" stroke-linecap="round">${marks}</svg>`;
}

const card = `<!doctype html>
<html data-theme="dark">
<link rel="stylesheet" href="${origin}/src/styles/index.css">
<body style="margin:0">
  <div style="box-sizing:border-box;width:1200px;height:630px;padding:64px 76px;display:flex;flex-direction:column;justify-content:space-between;background:radial-gradient(circle at 82% 62%,var(--color-glow),transparent 52%),var(--color-page)">
    <span class="logo text-brand" style="font-size:60px"><span>ta</span><span class="logo-ll">ll<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 100 100 0" pathLength="1"/><path d="M0 100 100 0" pathLength="1"/></svg></span><span>y</span></span>
    <div style="display:flex;align-items:flex-end;justify-content:space-between">
      <div style="font-size:112px;font-weight:700;line-height:1;letter-spacing:-0.035em">Where did<br>all your<br><span class="word struck">money</span> go?</div>
      <div style="display:grid;grid-template-columns:auto auto;gap:26px 30px;align-items:center;font-size:44px;font-weight:550;letter-spacing:-0.02em">
        ${Object.entries(SPENDS).map(([name, count]) => `<span style="text-align:right">${name}</span>${tally(count)}`).join("")}
      </div>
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
