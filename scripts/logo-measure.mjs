import { chromium } from "playwright";

const url = process.argv[2] ?? "http://localhost:3000/";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 600 } });
await page.goto(url);

const layout = await page.evaluate(async () => {
  const logo = document.querySelector(".logo");
  logo.style.cssText = "position:fixed;left:100px;top:100px;font-size:200px;font-variation-settings:'opsz' 30";
  const baseline = document.createElement("span");
  baseline.style.cssText = "display:inline-block;width:0;height:0";
  logo.append(baseline);
  await document.fonts.ready;

  const left = logo.getBoundingClientRect().left;
  const base = baseline.getBoundingClientRect().bottom;
  const glyphs = [];
  const walker = document.createTreeWalker(logo, NodeFilter.SHOW_TEXT);
  for (let node; (node = walker.nextNode()); ) {
    for (let i = 0; i < node.length; i++) {
      if (!node.data[i].trim()) continue;
      const range = document.createRange();
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      glyphs.push([node.data[i], range.getBoundingClientRect().left - left]);
    }
  }
  const slash = document.querySelector(".logo-ll svg").getBoundingClientRect();
  return { glyphs, slash: [slash.left - left, slash.bottom - base, slash.right - left, slash.top - base] };
});

console.log(JSON.stringify(layout));
await browser.close();
