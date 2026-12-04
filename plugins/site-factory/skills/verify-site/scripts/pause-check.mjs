// pause-check.mjs: proves motion settles on its own and reduced motion stops it, by pixels (WCAG 2.2.2).
// What: run 1 ("settled") scrolls each <section> into view, waits 5 s, then compares two screenshots 1.5 s
//   apart; anything still moving fails, except the one video given with --video, which is hidden for the
//   comparison and must hold its own pause button inside its frame. Run 2 does the same under
//   prefers-reduced-motion: reduce. It also fails a page-wide Pause control (fixed or sticky button whose name
//   says pause): a page-wide pause control is not allowed (build-site motion.md). A section passes when under
//   0.2% of its pixels change. A run that measures no section (no visible <section> on the page) fails.
// When: verify-site gate 4, on every site with ambient motion. Why: loops can keep running
//   unnoticed, and a page-wide pause control is not used.
// Inputs: node pause-check.mjs <url> [--video <selector>] [width=1440]   env PW_CORE, CHROME.
// Returns: one line per section per run; exit 0 when nothing fails, 1 otherwise, 2 on bad arguments.
// DO NOT USE FOR: scroll-driven motion (scrolling is the visitor's own input), or proving controls change a
//   visual (interact-pixels.mjs).
import { chromium, launchOpts, gotoSafe } from "../../../scripts/browser.mjs";
const args = process.argv.slice(2);
const vi = args.indexOf("--video"), videoSel = vi < 0 ? null : args[vi + 1];
const [url, widthArg] = args.filter((x, i) => x !== "--video" && (vi < 0 || i !== vi + 1));
if (!url || (vi >= 0 && !videoSel)) { console.error("usage: node pause-check.mjs <url> [--video <selector>] [width=1440]"); process.exit(2); }
const W = Number(widthArg ?? 1440), LIMIT = 0.2, SETTLE = 5000;
const browser = await chromium.launch(launchOpts());
const cmpPage = await browser.newPage({ serviceWorkers: "block" });
const diff = (a, b) => cmpPage.evaluate(async ([a, b]) => {
  const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = "data:image/png;base64," + s; });
  const [ia, ib] = await Promise.all([load(a), load(b)]);
  const w = Math.max(ia.width, ib.width), h = Math.max(ia.height, ib.height), c = new OffscreenCanvas(w, h), x = c.getContext("2d");
  x.drawImage(ia, 0, 0); const da = x.getImageData(0, 0, w, h).data; x.clearRect(0, 0, w, h); x.drawImage(ib, 0, 0); const db = x.getImageData(0, 0, w, h).data;
  let n = 0; for (let i = 0; i < da.length; i += 4) if (Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]) > 24) n++;
  return (100 * n) / (w * h);
}, [a.toString("base64"), b.toString("base64")]);

let bad = 0;
async function run(label, reduce) {
  const ctx = await browser.newContext({ serviceWorkers: "block", viewport: { width: W, height: 900 }, reducedMotion: reduce ? "reduce" : "no-preference" });
  const page = await ctx.newPage();
  await gotoSafe(page, url, { waitUntil: "networkidle" }); await page.waitForTimeout(800);
  if (!reduce) {
    const global = await page.evaluate(() => [...document.querySelectorAll("button, [role=button]")].filter((b) => {
      const name = (b.getAttribute("aria-label") || b.textContent || "").trim();
      let e = b; while (e && e !== document.body) { const pos = getComputedStyle(e).position; if (pos === "fixed" || pos === "sticky") return /pause|motion/i.test(name) && !b.closest("figure, video, [data-video]"); e = e.parentElement; }
      return false;
    }).length);
    if (global) { bad++; console.log(`FAIL ${global} page-wide pause control(s): motion must settle by design instead (build-site motion.md "Reduced motion and the 5 second rule", item 3).`); }
    if (videoSel) {
      const v = await page.evaluate((sel) => [...document.querySelectorAll(sel)].map((el) => !!(el.closest("figure, [data-video]") || el.parentElement).querySelector("button")), videoSel);
      if (!v.length) { bad++; console.log(`FAIL --video ${videoSel} matches nothing.`); }
      else if (v.some((ok) => !ok)) { bad++; console.log(`FAIL the video has no pause button inside its own frame (imagery.md 7.3).`); }
    }
  }
  if (videoSel) await page.addStyleTag({ content: `${videoSel}{visibility:hidden!important}` });
  const n = await page.evaluate(() => { const s = [...document.querySelectorAll("section")]; s.forEach((e, i) => e.setAttribute("data-pc", String(i))); return s.length; });
  let measured = 0;
  for (let i = 0; i < n; i++) {
    const loc = page.locator(`[data-pc="${i}"]`);
    await loc.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" })); await page.waitForTimeout(reduce ? 1200 : SETTLE);
    const box = await loc.boundingBox(); if (!box || box.height < 2) continue;
    const clip = { x: 0, y: Math.max(0, box.y), width: W, height: Math.max(1, Math.min(900 - Math.max(0, box.y), box.height)) };
    const a = await page.screenshot({ clip }); await page.waitForTimeout(1500); const b = await page.screenshot({ clip });
    measured++;
    const pct = await diff(a, b), id = await loc.evaluate((e) => e.id || `section-${e.dataset.pc}`);
    if (pct >= LIMIT) bad++;
    console.log(`${pct >= LIMIT ? "FAIL" : "PASS"} ${label} #${id}: ${pct.toFixed(3)}% changed in 1.5 s`);
  }
  if (!measured) { bad++; console.log(`FAIL ${label}: no <section> measured (${n} found, none visible): wrap each part of the page in a <section>.`); }
  await ctx.close();
}
await run("settled after 5 s", false);
await run("reduced motion", true);
console.log(bad ? `\nFAIL: motion keeps running past 5 s, under reduced motion, behind a page-wide pause control, or nothing was measured.` : "\nPASS: motion settles within 5 s and reduced motion stops it.");
await browser.close();
process.exit(bad ? 1 : 0);
