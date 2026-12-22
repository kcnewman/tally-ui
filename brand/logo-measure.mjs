// Measures the live logo (glyph x positions, baseline, slash line) at 200px with opsz fixed at 30, like the header.
import { chromium } from "playwright";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 600 } });
await p.goto("http://localhost:3000/");
await p.evaluate(() => {
  const logo = document.querySelector(".logo");
  logo.style.cssText = "position:fixed;left:100px;top:100px;font-size:200px;font-variation-settings:'opsz' 30;z-index:99";
  const probe = document.createElement("span");
  probe.id = "probe";
  probe.style.cssText = "display:inline-block;width:0;height:0";
  logo.append(probe);
});
await p.waitForTimeout(500);
const m = await p.evaluate(() => {
  const logo = document.querySelector(".logo");
  const base = document.getElementById("probe").getBoundingClientRect().bottom;
  const left = logo.getBoundingClientRect().left;
  const xs = [];
  const walker = document.createTreeWalker(logo, NodeFilter.SHOW_TEXT);
  for (let n; (n = walker.nextNode()); )
    for (let i = 0; i < n.length; i++) {
      const r = document.createRange();
      r.setStart(n, i); r.setEnd(n, i + 1);
      xs.push([n.data[i], r.getBoundingClientRect().left - left]);
    }
  const svg = document.querySelector(".logo-ll svg").getBoundingClientRect();
  return { xs, slash: [svg.left - left, svg.bottom - base, svg.right - left, svg.top - base] };
});
console.log(JSON.stringify(m));
await b.close();
