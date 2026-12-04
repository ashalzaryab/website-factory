// third-colour.mjs: counts the third colour (or any one colour) on screen, with one stated method.
// What: converts the given colour to OKLCH. A pixel counts when its hue is within the hue window of it and its
//   chroma is at least minChroma (default half the colour's own chroma, never under 0.05), so tints, shades and the
//   dark-theme variant of the same hue count, and greys or a faint ground of the same hue do not. Samples every 2nd
//   pixel of a 1440x900 screenshot (a) once per chapter: every `section, [data-chapter]` at least
//   200px tall, scrolled to its centre (even steps can miss a chapter's peak), and (b) at 8 even
//   scroll steps from top to bottom. Per sample it also counts visible elements painted in the colour (background,
//   fill, stroke, text or border; nested ones count once, a drawing counts once, marks under 20x20 px are ignored, an element counts only when half of it or 40 px of it is in view).
// When: verify-site gate 3 (third colour) and continuity item 10 (attention colour: run it with the accent and judge
//   from its per-step lines (present on 80% of steps, at most 10% on any step, one beat per chapter, largest area on the
//   arrival object just before the final CTA); its own PASS or FAIL line is the third-colour gate, not that item).
// Inputs: node third-colour.mjs <url> <colour> [hueWindow=20] [minChroma]
//   colour: any CSS colour (oklch(0.64 0.23 2), #f23281, ...). Width 1440, reduced motion off. env PW_CORE, CHROME.
// Returns: one line per sample (area %, elements, rest or beat), the page average over the non-rest even steps,
//   the peak sample and where it is, and the gate verdict: average 1 to 5 percent, at least one rest step
//   (under 0.1 percent), at most 3 elements on any even step. Exit 1 if any of those fails. "Peak on a chapter"
//   and "last beat on the final call to action" are printed for the reviewer to judge.
//   Calibration: window 20 separates a saturated third colour from its ground; narrow it when the hues are close.
// DO NOT USE FOR: checking the colour's contrast (colour-check.mjs, pixel-contrast.mjs), or pages whose third
//   colour shares its hue with the ground or accent (the count cannot tell them apart: pick a narrower window).
import { chromium, launchOpts, gotoSafe } from "../../../scripts/browser.mjs";
const [url, colour, winArg, minCArg] = process.argv.slice(2);
if (!url || !colour) { console.error("usage: node third-colour.mjs <url> <colour> [hueWindow=20] [minChroma]"); process.exit(2); }
const W = 1440, H = 900, WIN = Number(winArg ?? 20), REST = 0.1;

const browser = await chromium.launch(launchOpts());
const page = await browser.newPage({ serviceWorkers: "block", viewport: { width: W, height: H } });
const blank = await browser.newPage({ serviceWorkers: "block" });
// OKLCH maths lives in the blank page only: a fresh about:blank, so no site CSP applies and no code is passed as text.
await blank.setContent(`<script>
window.ok = (r, g, b) => { const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  r = lin(r); g = lin(g); b = lin(b);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(A, B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360]; };
window.inWin = (C, h, h0, win, minC) => C >= minC && Math.abs(((h - h0 + 540) % 360) - 180) <= win;
// A CSS colour to [r, g, b, a] as the browser paints it (oklch, hex, rgb all resolve here).
window.rgba = (css) => { const x = (window._cx ||= new OffscreenCanvas(1, 1).getContext("2d", { willReadFrequently: true })); x.clearRect(0, 0, 1, 1); x.fillStyle = "#0000"; x.fillStyle = css; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data]; };
</script>`);
const target = await blank.evaluate((c) => { const probe = new OffscreenCanvas(1, 1).getContext("2d"); probe.fillStyle = "#123456"; probe.fillStyle = c; if (probe.fillStyle === "#123456") return null; const d = window.rgba(c); return window.ok(d[0], d[1], d[2]); }, colour);
if (!target) { console.error(`cannot parse colour: ${colour}`); process.exit(2); }
const MINC = Number(minCArg ?? Math.max(0.05, target[1] / 2));
console.log(`target ${colour}: L ${target[0].toFixed(2)} C ${target[1].toFixed(3)} h ${target[2].toFixed(0)}; counting hue ${target[2].toFixed(0)} +/- ${WIN}, chroma >= ${MINC.toFixed(3)}`);

await gotoSafe(page, url, { waitUntil: "networkidle" });
await page.waitForTimeout(1500);

async function sample(label) {
  await page.waitForTimeout(1100);
  // Visible elements with the colours they paint; classified in the blank page, nested hits count once.
  const boxes = await page.evaluate(() => {
    const list = [], idx = new Map();
    for (const e of document.querySelectorAll("body *")) {
      const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > innerHeight) continue;
      // Counted only when a visitor sees it: half of it in view, or 40 px of it (a 12 px sliver at the fold edge is not
      // an element on that screen).
      const vis = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0); if (vis < Math.min(40, r.height / 2)) continue;
      const cs = getComputedStyle(e); if (cs.visibility === "hidden" || +cs.opacity < 0.05) continue;
      const text = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      const cols = [cs.backgroundColor, text ? cs.color : "", cs.fill?.startsWith("url") || cs.fill === "none" ? "" : cs.fill, cs.stroke?.startsWith("url") || cs.stroke === "none" ? "" : cs.stroke, parseFloat(cs.borderTopWidth) > 0 ? cs.borderTopColor : ""].filter(Boolean);
      let p = e.parentElement; while (p && !idx.has(p)) p = p.parentElement;
      // A drawing counts once: shapes inside an svg report under the outermost svg; marks under 20x20 px are ignored.
      let svg = null; for (let q = e.parentElement; q; q = q.parentElement) if (q.tagName.toLowerCase() === "svg") svg = q;
      if (svg && !idx.has(svg)) { idx.set(svg, list.length); list.push({ cols: [], parent: -1, big: true }); }
      idx.set(e, list.length); list.push({ cols, parent: p ? idx.get(p) : -1, group: svg ? idx.get(svg) : -1, big: r.width * r.height >= 400 });
    }
    return list;
  });
  const uniq = [...new Set(boxes.flatMap((b) => b.cols))];
  const hitCols = new Set(await blank.evaluate(([cols, h0, win, minC]) => cols.filter((c) => { const d = window.rgba(c); if (d[3] < 128) return false; const [, C, h] = window.ok(d[0], d[1], d[2]); return window.inWin(C, h, h0, win, minC); }), [uniq, target[2], WIN, MINC]));
  const isHit = boxes.map((b) => b.big && b.cols.some((c) => hitCols.has(c)));
  boxes.forEach((b, i) => { if (isHit[i] && b.group >= 0) { isHit[b.group] = true; isHit[i] = false; } });
  const els = boxes.filter((b, i) => { if (!isHit[i]) return false; for (let p = b.parent; p >= 0; p = boxes[p].parent) if (isHit[p]) return false; return true; }).length;
  const png = await page.screenshot();
  const pct = await blank.evaluate(async ([b64, h0, win, minC]) => {
    const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode();
    const c = new OffscreenCanvas(img.width, img.height), x = c.getContext("2d"); x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, img.width, img.height).data; let n = 0, k = 0;
    for (let y = 0; y < img.height; y += 2) for (let xx = 0; xx < img.width; xx += 2) { const i = (y * img.width + xx) * 4; k++; const [, C, h] = window.ok(d[i], d[i + 1], d[i + 2]); if (window.inWin(C, h, h0, win, minC)) n++; }
    return (100 * n) / k;
  }, [png.toString("base64"), target[2], WIN, MINC]);
  const y = await page.evaluate(() => Math.round(scrollY));
  return { label, y, pct: +pct.toFixed(2), els };
}

const chapters = await page.evaluate(() => {
  const list = [...document.querySelectorAll("section, [data-chapter]")].filter((e) => e.getBoundingClientRect().height >= 200);
  list.forEach((e, i) => e.setAttribute("data-tc", String(i)));
  return list.map((e, i) => ({ i, name: e.id ? "#" + e.id : e.dataset.chapter ? `[data-chapter=${e.dataset.chapter}]` : `${e.tagName.toLowerCase()} ${i}` }));
});
const per = [];
for (const c of chapters) {
  await page.locator(`[data-tc="${c.i}"]`).evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
  per.push(await sample(`chapter ${c.name}`));
}
const docH = await page.evaluate(() => document.documentElement.scrollHeight);
const even = [];
for (let i = 0; i < 8; i++) {
  await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), Math.round((i * Math.max(0, docH - H)) / 7));
  even.push(await sample(`step ${i + 1}/8`));
}
for (const s of [...per, ...even]) console.log(`${s.pct < REST ? "rest" : "beat"}  ${String(s.pct).padStart(6)}%  ${String(s.els).padStart(2)} el  y=${s.y}  ${s.label}`);
const beats = even.filter((s) => s.pct >= REST), rest = even.length - beats.length;
const avg = beats.length ? +(beats.reduce((a, s) => a + s.pct, 0) / beats.length).toFixed(2) : 0;
const peak = [...per, ...even].sort((a, b) => b.pct - a.pct)[0];
const maxEls = Math.max(...even.map((s) => s.els));
const fails = [];
if (avg < 1 || avg > 5) fails.push(`page average ${avg}% over ${beats.length} non-rest even steps (1 to 5)`);
if (!rest) fails.push("no rest step (under 0.1%) among the 8 even steps");
if (maxEls > 3) fails.push(`${maxEls} elements on one even step (1 to 3)`);
console.log(`\npage average ${avg}% over ${beats.length} non-rest of 8 even steps; rest steps ${rest}; peak ${peak.pct}% at ${peak.label} (y=${peak.y}); most elements on an even step ${maxEls}`);
console.log("judge by eye: one peak step, and the last beat on the final primary call to action.");
console.log(fails.length ? `FAIL: ${fails.join("; ")}` : "PASS: average, rest step and element count within the gate.");
await browser.close();
process.exit(fails.length ? 1 : 0);
