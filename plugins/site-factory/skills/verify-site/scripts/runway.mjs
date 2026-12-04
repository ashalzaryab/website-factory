// runway.mjs: continuity checklist item 4b (no empty runway) at the five matrix widths.
// What: at 375x812, 640x900, 768x1024, 1024x768 and 1440x900 it scrolls the page in half-viewport steps and, per
//   step, collects the boxes of what a visitor can see: text blocks (p, li, headings: the block box) and loose text lines, svg, img, canvas, video, buttons, inputs,
//   [data-illustration], and card surfaces (an opaque background unlike the page's, narrower than 90% of the width).
//   Excluded: anything at effective opacity under 0.05 (not yet revealed counts as empty), anything inside a fixed
//   element (the header, a rail), full-screen backdrop layers, and the through-line `[data-through-line]` (a
//   page-height line on every row would make the check vacuous). It measures coverage on a
//   48x32 grid and the longest blank band below the fixed header. Then section padding: at most 160px at 640 and
//   wider, 96px below 640; the first section's top padding is measured below a fixed or sticky header.
// When: verify-site gate 2 (the matrix) and continuity 4b, on every build.
// Inputs: node runway.mjs <url> [widths=375,640,768,1024,1440]   env PW_CORE, CHROME.
// Returns: one line per width, the failing steps under it, then PASS or FAIL; exit 1 if any step is under 20%
//   covered, any blank band reaches 40 vh, or any section padding passes its limit.
// DO NOT USE FOR: horizontal overflow, console errors or header stacking (the matrix sweep), or judging whether
//   the content on screen is good.
import { chromium, launchOpts, gotoSafe } from "../../../scripts/browser.mjs";
const [url, wArg = "375,640,768,1024,1440"] = process.argv.slice(2);
if (!url) { console.error("usage: node runway.mjs <url> [widths=375,640,768,1024,1440]"); process.exit(2); }
const HEIGHTS = { 375: 812, 640: 900, 768: 1024, 1024: 768, 1440: 900 };
const MIN_COVER = 0.2, MAX_BLANK = 0.4;

const browser = await chromium.launch(launchOpts());
let fails = 0;
for (const w of wArg.split(",").map(Number)) {
  const h = HEIGHTS[w] || 900;
  const page = await browser.newPage({ serviceWorkers: "block", viewport: { width: w, height: h } });
  await gotoSafe(page, url, { waitUntil: "networkidle" }); await page.waitForTimeout(2000);
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  const steps = [];
  for (let y = 0; y < total - h / 4; y += Math.round(h / 2)) {
    await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y);
    await page.waitForTimeout(1000); // reveals on enter
    steps.push({ y, ...(await page.evaluate(() => {
      const vw = innerWidth, vh = innerHeight;
      const eff = (el) => { let o = 1; for (; el && el.nodeType === 1; el = el.parentElement) { const cs = getComputedStyle(el); if (cs.visibility === "hidden" || cs.display === "none") return 0; o *= +cs.opacity; } return o; };
      const fixedAnc = (el) => { for (; el && el.nodeType === 1; el = el.parentElement) if (getComputedStyle(el).position === "fixed") return true; return false; };
      const skip = (el) => !el || el.closest("[data-through-line]") || fixedAnc(el) || eff(el) < 0.05;
      const boxes = [], add = (r) => { if (r.bottom > 0 && r.top < vh && r.width > 1) boxes.push([r.left, r.top, r.right, r.bottom]); };
      const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      // Text in a text block counts as the block's box (lines plus their leading); loose text counts as its line boxes.
      const blocks = new Set();
      for (let n; (n = tw.nextNode());) { if (!n.textContent.trim() || skip(n.parentElement)) continue;
        const blk = n.parentElement.closest("p, li, h1, h2, h3, h4, h5, h6, blockquote, figcaption, dt, dd, label");
        if (blk) { if (!blocks.has(blk)) { blocks.add(blk); add(blk.getBoundingClientRect()); } continue; }
        const rg = document.createRange(); rg.selectNodeContents(n); for (const r of rg.getClientRects()) add(r); }
      for (const el of document.querySelectorAll("svg, img, canvas, video, button, input, select, textarea, [data-illustration]")) {
        if (el.parentElement?.closest("svg") || skip(el)) continue;
        const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || (r.width > vw * 0.95 && r.height > vh * 0.95)) continue; add(r);
      }
      const pageBg = [getComputedStyle(document.documentElement).backgroundColor, getComputedStyle(document.body).backgroundColor];
      for (const el of document.querySelectorAll("body *")) {
        const r = el.getBoundingClientRect(); if (r.width > vw * 0.9 || r.width < 40 || r.height < 40 || r.bottom < 0 || r.top > vh) continue;
        const bg = getComputedStyle(el).backgroundColor, m = bg.match(/[\d.]+/g); if (!m || (m.length > 3 && +m[3] < 0.5) || pageBg.includes(bg)) continue;
        if (skip(el)) continue; add(r);
      }
      const GX = 48, GY = 32; let cov = 0;
      for (let gy = 0; gy < GY; gy++) for (let gx = 0; gx < GX; gx++) { const x = (gx + 0.5) * vw / GX, yy = (gy + 0.5) * vh / GY; if (boxes.some((b) => x >= b[0] && x <= b[2] && yy >= b[1] && yy <= b[3])) cov++; }
      const header = document.querySelector("header"), hcs = header && getComputedStyle(header);
      const hb = header && /fixed|sticky/.test(hcs.position) ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
      const B = 50, rows = new Array(B).fill(false);
      for (const b of boxes) for (let k = 0; k < B; k++) if (b[1] < (k + 1) * vh / B && b[3] > k * vh / B) rows[k] = true;
      let run = 0, best = 0; for (let k = Math.ceil(hb / (vh / B)); k < B; k++) { run = rows[k] ? 0 : run + 1; best = Math.max(best, run); }
      return { cover: +(cov / (GX * GY)).toFixed(3), blankVh: +(best / B).toFixed(2) };
    })) });
  }
  const pad = await page.evaluate(() => {
    const header = document.querySelector("header"), hh = header && /fixed|sticky/.test(getComputedStyle(header).position) ? header.getBoundingClientRect().height : 0;
    let worst = { px: 0, at: "none" };
    [...document.querySelectorAll("section")].forEach((s, i) => { const c = getComputedStyle(s); const top = parseFloat(c.paddingTop) - (i === 0 ? hh : 0), bot = parseFloat(c.paddingBottom);
      for (const [px, side] of [[top, "top"], [bot, "bottom"]]) if (px > worst.px) worst = { px: Math.round(px), at: `${s.id ? "#" + s.id : "section " + i} ${side}` }; });
    return worst;
  });
  const padLimit = w < 640 ? 96 : 160;
  const bad = steps.filter((s) => s.cover < MIN_COVER || s.blankVh >= MAX_BLANK);
  const ok = !bad.length && pad.px <= padLimit;
  if (!ok) fails++;
  console.log(`${ok ? "PASS" : "FAIL"} ${w}x${h}: ${steps.length} steps, lowest cover ${Math.round(Math.min(...steps.map((s) => s.cover)) * 100)}% (>=20), longest blank ${Math.round(Math.max(...steps.map((s) => s.blankVh)) * 100)} vh (<40), widest section padding ${pad.px}px at ${pad.at} (<=${padLimit})`);
  for (const s of bad) console.log(`   step y=${s.y}: cover ${Math.round(s.cover * 100)}%, blank ${Math.round(s.blankVh * 100)} vh`);
  await page.close();
}
await browser.close();
console.log(fails ? `\nFAIL: ${fails} width(s) break continuity 4b.` : "\nPASS: no empty runway at any width.");
process.exit(fails ? 1 : 0);
