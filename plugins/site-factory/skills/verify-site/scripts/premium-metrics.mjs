// premium-metrics.mjs: measures the premium craft rules (build-site references/premium.md) on a built page.
// What: for every <section> holding a drawing (svg, canvas or [data-illustration] at least 120px on both
//   sides) it screenshots the section and measures, in OKLCH: lightness steps of the coloured pixels and
//   the flat-fill share. For every such SVG it counts primitives (rect, circle, ellipse, line) against paths
//   and the mean commands per path. On the page it counts never-ending animations running in view at rest
//   and their periods, and any overshooting cubic-bezier on transitions and animations.
// When: verify-site gate 3, on every drawn site. Thresholds are working starting values, not research targets:
//   recalibrate on your own approved site.
// Inputs: node premium-metrics.mjs <url> [width=1440] [strict ids, comma separated] [--playful]
//   --playful: BRIEF.md "Audience and playfulness" says playful or for children; overshoot is then reported, not failed.
//   env PW_CORE, CHROME as in illustrations-alive.mjs. Strict sections are held to the rules; the others
//   are measured and reported only. Default strict: the first drawn section (the hero). Pass the hero and
//   the signature section named in DNA.md, for example: top,signature
//   Mark a page's one showcase loop (film, shader backdrop, hero object) with data-showcase so its loop
//   is exempt from the period and count rules.
// Returns: one line per section and per drawing, then FAIL lines; exit 1 if any rule fails. A section with 0
//   coloured pixels, or one that cannot reach the viewport, prints "not measured" (no pass, no fail): judge it by eye.
//   Thresholds (strict sections):
//   lightness steps >= 5, flat fill <= 0.45, primitives <= 40% and >= 7.5 commands per path for drawings
//   with 6 or more shapes. Whole page: no endless loop in view at rest outside [data-showcase]
//   (motion settles within 5 s, build-site motion.md "Reduced motion and the 5 second rule");
//   no overshoot (a cubic-bezier y outside 0..1) anywhere, unless --playful.
// DO NOT USE FOR: judging taste (it cannot see whether a drawing is good), proving interaction
//   (interact-pixels.mjs) or proving drawings move (illustrations-alive.mjs).
import { chromium, launchOpts, gotoSafe } from "../../../scripts/browser.mjs";

const playful = process.argv.includes("--playful");
const [url, widthArg, strictArg] = process.argv.slice(2).filter((a) => a !== "--playful");
if (!url) { console.error("usage: node premium-metrics.mjs <url> [width=1440] [strict ids] [--playful]"); process.exit(2); }
const STEPS = 5, FLAT = 0.45, PRIM = 0.4, CMDS = 7.5, LOOPS = 0, PERIOD = 4000; // LOOPS 0: no endless loop outside the showcase (build-site motion.md, the 5 second rule)
const W = Number(widthArg ?? 1440);
const browser = await chromium.launch(launchOpts());
const page = await browser.newPage({ serviceWorkers: "block", viewport: { width: W, height: 900 } });
const blank = await browser.newPage({ serviceWorkers: "block" }); // decodes screenshots, away from the site's own CSP
await gotoSafe(page, url, { waitUntil: "networkidle" });
const fails = [], unmeasured = [];

// Pixel measures, run in the blank page (OKLCH from sRGB).
async function pixels(png) {
  return blank.evaluate(async (b64) => {
    const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode();
    const cv = new OffscreenCanvas(img.width, img.height), cx = cv.getContext("2d"); cx.drawImage(img, 0, 0);
    const d = cx.getImageData(0, 0, img.width, img.height).data, Wd = img.width;
    const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    const ok = (r, g, b) => { r = lin(r); g = lin(g); b = lin(b); const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b); return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s)]; };
    let col = 0, flat = 0; const Lb = new Array(20).fill(0);
    // Flat only when the pixel 4px to the right AND the one 4px below both match, so a texture running one way is not flat.
    const same = (i, j) => Math.abs(d[i] - d[j]) + Math.abs(d[i + 1] - d[j + 1]) + Math.abs(d[i + 2] - d[j + 2]) <= 6;
    for (let y = 0; y < img.height - 4; y += 2) for (let x = 0; x < Wd - 4; x += 2) {
      const i = (y * Wd + x) * 4; const [L, C] = ok(d[i], d[i + 1], d[i + 2]);
      if (C > 0.05) { col++; Lb[Math.min(19, Math.floor(L * 20))]++;
        if (same(i, i + 16) && same(i, i + Wd * 16)) flat++; }
    }
    return { steps: col ? Lb.filter((b) => b / col > 0.02).length : 0, flat: col ? +(flat / col).toFixed(2) : 0, colour: col };
  }, png.toString("base64"));
}

const sections = await page.evaluate(() => {
  const big = (e) => { const r = e.getBoundingClientRect(); return r.width >= 120 && r.height >= 120; };
  return [...document.querySelectorAll("section")].map((s, i) => {
    s.setAttribute("data-pm-sec", String(i));
    const drawn = [...s.querySelectorAll("svg, canvas, [data-illustration]")].filter((e) => !e.parentElement?.closest("svg") && big(e));
    const svgs = drawn.filter((e) => e.tagName.toLowerCase() === "svg").map((svg) => {
      const shapes = [...svg.querySelectorAll("rect, circle, ellipse, line, path, polygon, polyline")];
      const prim = shapes.filter((e) => /^(rect|circle|ellipse|line)$/.test(e.tagName.toLowerCase())).length;
      const paths = shapes.filter((e) => e.tagName.toLowerCase() === "path");
      const cmds = paths.map((p) => ((p.getAttribute("d") || "").match(/[a-zA-Z]/g) || []).length);
      return { shapes: shapes.length, prim, cmds: cmds.length ? cmds.reduce((a, b) => a + b, 0) / cmds.length : 0 };
    });
    return { i, id: s.id || `section-${i}`, drawn: drawn.length, svgs };
  }).filter((s) => s.drawn);
});

const strict = new Set(strictArg ? strictArg.split(",") : sections.length ? [sections[0].id] : []);
for (const s of sections) {
  const held = strict.has(s.id), tag = (bad) => (!bad ? "PASS" : held ? "FAIL" : "note");
  const loc = page.locator(`[data-pm-sec="${s.i}"]`);
  await loc.evaluate((e) => e.scrollIntoView({ block: "start" })); await page.waitForTimeout(1200);
  const box = await loc.boundingBox(); if (!box) continue;
  // Near the page end a section cannot scroll to the top, so clip to what is actually in the viewport.
  const top = Math.max(0, box.y), clip = { x: 0, y: top, width: W, height: Math.max(1, Math.min(900 - top, box.y + box.height - top)) };
  if (top >= 900) { console.log(`n/m  section #${s.id}${held ? " (strict)" : ""}: not measured (could not be scrolled into the viewport)`); unmeasured.push(s.id); continue; }
  const m = await pixels(await page.screenshot({ clip }));
  // 0 coloured pixels gives 0 steps and 0 flat: that is no reading, not a pass or a fail.
  if (!m.colour) { console.log(`n/m  section #${s.id}${held ? " (strict)" : ""}: not measured (0 coloured pixels in view)`); unmeasured.push(s.id); continue; }
  const bad = m.steps < STEPS || m.flat > FLAT;
  console.log(`${tag(bad)} section #${s.id}${held ? " (strict)" : ""}: lightness steps ${m.steps} (>=${STEPS}), flat fill ${m.flat} (<=${FLAT})`);
  if (bad && held) fails.push(`section #${s.id} tone`);
  s.svgs.forEach((g, k) => {
    if (g.shapes < 6) return;
    const share = g.prim / g.shapes, badG = share > PRIM || g.cmds < CMDS;
    console.log(`${tag(badG)}   drawing ${k} in #${s.id}: primitives ${(share * 100).toFixed(0)}% (<=${PRIM * 100}), commands per path ${g.cmds.toFixed(1)} (>=${CMDS}), shapes ${g.shapes}`);
    if (badG && held) fails.push(`drawing ${k} in #${s.id} construction`);
  });
}

// Motion: per screen, loops at rest in view, and overshoot anywhere on the page.
const motion = await page.evaluate(async () => {
  const H = innerHeight, out = { screens: [], overshoot: new Set() };
  const over = (v) => (String(v).match(/cubic-bezier\(([^)]+)\)/g) || []).some((cb) => { const n = cb.slice(13, -1).split(",").map(Number); return n[1] < 0 || n[1] > 1 || n[3] < 0 || n[3] > 1; });
  for (const e of document.querySelectorAll("*")) { const cs = getComputedStyle(e); if (over(cs.transitionTimingFunction) || over(cs.animationTimingFunction)) out.overshoot.add(e.tagName.toLowerCase() + (e.className && typeof e.className === "string" ? "." + e.className.split(" ")[0] : "")); }
  for (const a of document.getAnimations()) { const t = a.effect?.getTiming?.(); if (t?.easing && over(t.easing)) out.overshoot.add("animation:" + (a.animationName || a.id || "js")); }
  for (let y = 0; y < document.documentElement.scrollHeight; y += H) {
    scrollTo(0, y); await new Promise((r) => setTimeout(r, 900));
    const loops = document.getAnimations().filter((a) => {
      const t = a.effect?.getComputedTiming?.(), el = a.effect?.target; if (!t || t.iterations !== Infinity || a.playState !== "running" || !el?.getBoundingClientRect) return false;
      if (el.closest?.("[data-showcase]")) return false;
      const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < H && r.width > 0;
    }).map((a) => ({ name: a.animationName || "js", ms: Number(a.effect.getComputedTiming().duration) || 0 }));
    out.screens.push({ y, loops });
  }
  out.overshoot = [...out.overshoot].slice(0, 12); return out;
});
for (const s of motion.screens) {
  const short = s.loops.filter((l) => l.ms < PERIOD), bad = s.loops.length > LOOPS || short.length;
  if (bad) { fails.push(`loops at y=${s.y}`); console.log(`FAIL screen y=${s.y}: ${s.loops.length} endless loops at rest (<=${LOOPS}: settle within 5 s, build-site motion.md "Reduced motion and the 5 second rule", item 3), under 4 s: ${short.map((l) => `${l.name} ${l.ms}ms`).join(", ") || "none"}`); }
}
if (motion.overshoot.length && playful) console.log(`note overshoot easing (allowed: --playful) on: ${motion.overshoot.join(", ")}`);
else if (motion.overshoot.length) { fails.push("overshoot"); console.log(`FAIL overshoot easing on: ${motion.overshoot.join(", ")}`); }
console.log(fails.length ? `\nFAIL: ${fails.length} premium rule(s) broken.` : "\nPASS: every premium rule measured here holds.");
if (unmeasured.length) console.log(`not measured: ${unmeasured.map((i) => "#" + i).join(", ")} (judge their tone by eye; a strict one left unmeasured is not a pass)`);
await browser.close();
process.exit(fails.length ? 1 : 0);
