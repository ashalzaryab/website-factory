// pixel-contrast.mjs: text contrast measured against the pixels actually behind the text.
// What: for every visible element that holds its own text (or every match of the selector), scrolls it to the
//   centre, makes its text transparent (it and its descendants, through the CSSOM), screenshots its box, takes the
//   median background colour, restores the text, and compares that background with the computed text colour
//   (alpha and the element's effective opacity blended over the background). Axe cannot see a fixed, clipped or
//   textured backdrop and reports false failures over one; this reads the painted pixels instead.
// When: verify-site gate 4 contrast, on every site with a fixed, textured or image backdrop, in each theme;
//   continuity item 5 (ink across handovers: scroll to the handover first or pass a selector inside it).
// Inputs: node pixel-contrast.mjs <url> [selector] [width=1440] [theme=light|dark]   env PW_CORE, CHROME.
//   Reduced motion is on so reveals are finished and the backdrop is still.
// Returns: the 10 lowest ratios with text, colours and size, a FAIL line per element under its limit (4.5:1 body
//   text, 3:1 for 24px and up or 18.66px bold and up), a summary; exit 1 if any element fails.
// DO NOT USE FOR: text drawn inside images or canvas (no computed colour), focus or non-text contrast (icons,
//   borders), or a token-level palette check (`node <plugin>/skills/site-brief/scripts/colour-check.mjs <palettes.json>`).
import { chromium, launchOpts, gotoSafe } from "../../../scripts/browser.mjs";
const [url, selArg, wArg, theme = "light"] = process.argv.slice(2);
if (!url) { console.error("usage: node pixel-contrast.mjs <url> [selector] [width=1440] [theme=light|dark]"); process.exit(2); }
const W = Number(wArg || 1440), H = 900;
const SEL = selArg || "h1, h2, h3, h4, h5, h6, p, li, a, button, label, figcaption, blockquote, dt, dd, td, th, span, small, strong, em, b";

const browser = await chromium.launch(launchOpts());
const page = await browser.newPage({ serviceWorkers: "block", viewport: { width: W, height: H }, reducedMotion: "reduce", colorScheme: theme });
const blank = await browser.newPage({ serviceWorkers: "block" }); // decodes screenshots away from the site's own CSP
await gotoSafe(page, url, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(800);
const n = await page.evaluate((sel) => {
  const vis = (e) => { for (let x = e; x && x.nodeType === 1; x = x.parentElement) { const cs = getComputedStyle(x); if (cs.display === "none" || cs.visibility === "hidden" || +cs.opacity < 0.05) return false;
    if (cs.clip === "rect(0px, 0px, 0px, 0px)" || /inset\((50|100)%/.test(cs.clipPath)) return false; } return true; }; // screen-reader-only text is not painted
  const els = [...document.querySelectorAll(sel)].filter((e) => [...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim())
    && !e.closest("[aria-hidden=true], svg, .sr-only, .visually-hidden") && e.getBoundingClientRect().width > 4 && e.getBoundingClientRect().height > 4 && vis(e));
  els.forEach((e, i) => e.setAttribute("data-pxc", String(i)));
  return els.length;
}, SEL);
if (!n) { console.error(`no visible text elements match ${SEL}`); process.exit(2); }

const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
const rows = [], unmeasured = [];
for (let i = 0; i < n; i++) {
  const el = page.locator(`[data-pxc="${i}"]`);
  await el.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
  await page.waitForTimeout(80);
  // Read the style first (the computed style object is live), then hide the text of the element and its descendants.
  const info = await el.evaluate((e) => {
    const s = getComputedStyle(e); let op = 1; for (let x = e; x && x.nodeType === 1; x = x.parentElement) op *= +getComputedStyle(x).opacity;
    const r = { color: s.color, size: parseFloat(s.fontSize), weight: Number(s.fontWeight) || 400, op, text: e.textContent.trim().replace(/\s+/g, " ").slice(0, 50) };
    for (const x of [e, ...e.querySelectorAll("*")]) { x.__pxc = [x.style.getPropertyValue("color"), x.style.getPropertyPriority("color"), x.style.getPropertyValue("-webkit-text-fill-color"), x.style.getPropertyValue("text-shadow")];
      x.style.setProperty("color", "transparent", "important"); x.style.setProperty("-webkit-text-fill-color", "transparent", "important"); x.style.setProperty("text-shadow", "none", "important"); }
    return r;
  });
  const box = await el.boundingBox();
  let shot = null;
  if (box && box.width >= 2 && box.height >= 2) {
    const x = Math.max(0, box.x), y = Math.max(0, box.y), w = Math.min(box.x + box.width, W) - x, h = Math.min(box.y + box.height, H) - y;
    // Under half in view after centring: off-screen until focused (a skip link) or clipped; not measured, never a pass.
    if (w >= 2 && h >= 2 && w * h >= 0.5 * box.width * box.height) shot = await page.screenshot({ clip: { x, y, width: w, height: h } });
    else unmeasured.push(info.text);
  }
  await el.evaluate((e) => { for (const x of [e, ...e.querySelectorAll("*")]) { const [c, cp, f, t] = x.__pxc; x.style.setProperty("color", c, cp); x.style.setProperty("-webkit-text-fill-color", f); x.style.setProperty("text-shadow", t); delete x.__pxc; } });
  if (!shot) continue;
  const res = await blank.evaluate(async ([b64, color]) => {
    const im = new Image(); im.src = "data:image/png;base64," + b64; await im.decode();
    const c = new OffscreenCanvas(im.width, im.height), x = c.getContext("2d"); x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, im.width, im.height).data, px = [];
    for (let k = 0; k < d.length; k += 16) px.push([d[k], d[k + 1], d[k + 2]]);
    px.sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]));
    const p = new OffscreenCanvas(1, 1).getContext("2d"); p.fillStyle = color; p.fillRect(0, 0, 1, 1); // resolves oklch and friends to sRGB
    return { bg: px[px.length >> 1], fg: [...p.getImageData(0, 0, 1, 1).data] };
  }, [shot.toString("base64"), info.color]);
  const a = (res.fg[3] / 255) * info.op;
  if (a < 0.05) continue; // transparent text: gradient or clipped fills, not measurable here
  const fg = res.fg.slice(0, 3).map((v, k) => Math.round(v * a + res.bg[k] * (1 - a)));
  const L1 = lum(fg), L2 = lum(res.bg), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
  const large = info.size >= 24 || (info.size >= 18.66 && info.weight >= 700);
  rows.push({ ratio, need: large ? 3 : 4.5, fg, bg: res.bg, text: info.text, size: info.size, weight: info.weight });
}
rows.sort((a, b) => a.ratio - b.ratio);
const fails = rows.filter((r) => r.ratio < r.need);
console.log(`lowest ratios (${W}px, ${theme}):`);
for (const r of rows.slice(0, 10)) console.log(`  ${r.ratio.toFixed(2).padStart(5)} (need ${r.need})  ${r.size}px/${r.weight}  fg rgb(${r.fg}) bg rgb(${r.bg})  "${r.text}"`);
for (const r of fails) console.log(`FAIL ${r.ratio.toFixed(2)} < ${r.need}: "${r.text}" fg rgb(${r.fg}) bg rgb(${r.bg})`);
if (unmeasured.length) console.log(`not measured (under half in view, check by eye or focus them): ${unmeasured.length}: ${unmeasured.slice(0, 5).map((t) => `"${t}"`).join(", ")}`);
console.log(`\n${fails.length ? "FAIL" : "PASS"}: ${rows.length} text elements measured, ${fails.length} under their limit, lowest ${rows[0]?.ratio.toFixed(2) ?? "n/a"}.`);
await browser.close();
process.exit(fails.length ? 1 : 0);
