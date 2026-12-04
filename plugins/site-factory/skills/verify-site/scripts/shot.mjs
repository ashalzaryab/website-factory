// shot.mjs: one screenshot of a page, the factory's way, so no session improvises (node -e, image libraries).
// What: opens <url> headless at the given size and saves a PNG: the viewport, the full page, one element, or a
//   box (crop without any image library). Options for theme and reduced motion; waits for fonts and a settle time.
// When: any step that needs a picture of the site (verify sweeps, owner views, side by side, docs/verify/...).
// Inputs: node shot.mjs <url> <out.png> [--width 1440] [--height 900] [--full] [--selector <css>]
//   [--clip x,y,w,h] [--scroll <px>] [--reduce] [--dark] [--wait 1200]   env PW_CORE, CHROME.
//   --selector shoots that element; --clip crops a box in page coordinates; --scroll scrolls first (viewport shots).
// Returns: writes <out.png> (folders created), prints its path and size; exit 0, 1 on load failure or a selector
//   that matches nothing, 2 on bad arguments.
// DO NOT USE FOR: measuring (interact-pixels, runway, continuity), comparing two pictures, or pages behind a login.
import fs from "node:fs";
import path from "node:path";
import { chromium, launchOpts, gotoSafe } from "../../../scripts/browser.mjs";

const a = process.argv.slice(2);
const flag = (k) => a.includes(`--${k}`);
const opt = (k, d) => { const i = a.indexOf(`--${k}`); return i < 0 ? d : a[i + 1]; };
const pos = a.filter((x, i) => !x.startsWith("--") && !(i > 0 && a[i - 1].startsWith("--") && !["full", "reduce", "dark"].includes(a[i - 1].slice(2))));
const [url, out] = pos;
const W = Number(opt("width", 1440)), H = Number(opt("height", 900)), wait = Number(opt("wait", 1200)), scroll = Number(opt("scroll", 0));
const clip = opt("clip") ? opt("clip").split(",").map(Number) : null;
if (!url || !/^https?:\/\//.test(url) || !out || !out.endsWith(".png") || !(W > 0 && H > 0) || (clip && (clip.length !== 4 || clip.some((n) => !Number.isFinite(n))))) {
  console.error("usage: node shot.mjs <url> <out.png> [--width 1440] [--height 900] [--full] [--selector css] [--clip x,y,w,h] [--scroll px] [--reduce] [--dark] [--wait ms]");
  process.exit(2);
}
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
const browser = await chromium.launch(launchOpts());
let code = 0;
try {
  const ctx = await browser.newContext({ serviceWorkers: "block", viewport: { width: W, height: H }, reducedMotion: flag("reduce") ? "reduce" : "no-preference", colorScheme: flag("dark") ? "dark" : "light" });
  const page = await ctx.newPage();
  page.setDefaultTimeout(30000);
  const res = await gotoSafe(page, url, { waitUntil: "networkidle" });
  if (!res || res.status() >= 400) throw new Error(`status ${res ? res.status() : "none"}`);
  await page.evaluate(() => document.fonts?.ready);
  if (scroll) await page.evaluate((y) => window.scrollTo(0, y), scroll);
  await page.waitForTimeout(wait);
  const sel = opt("selector");
  if (sel) {
    const el = page.locator(sel).first();
    if (!(await el.count())) throw new Error(`selector matches nothing: ${sel}`);
    await el.scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
    await el.screenshot({ path: out });
  } else if (clip) {
    await page.screenshot({ path: out, fullPage: true, clip: { x: clip[0], y: clip[1], width: clip[2], height: clip[3] } });
  } else {
    await page.screenshot({ path: out, fullPage: flag("full") });
  }
  console.log(`${out} ${fs.statSync(out).size} bytes`);
} catch (e) { console.error(`shot.mjs: ${e.message}`); code = 1; }
await browser.close();
process.exit(code);
