// measure.mjs: measures background continuity and motion density of a one-page site, step by step.
// What: loads the page at 1440x900, wheel-scrolls it in 450px steps (ceil(page height / 450) + 1 steps), and per
//   step records gutter colours (left, right and 25% width, each a 24 wide by 8 tall block average so grain and
//   brick texture do not break runs; a block inside a narrow [data-through-line] box is skipped as null),
//   persistent fixed and sticky elements (a moved or resized one counts as scroll-changed, so a fixed through-line
//   that moves is alive), animations (sampled about 50 ms and 300 ms after each scroll and again at the settle, merged
//   per step by animation, so 400 to 700 ms entrances are caught; each with its animated properties), and the
//   still-frame motion area with every `video, [data-showcase]` box masked.
// When: verify-site gate 3 continuity, once normally and once with REDUCE=1, then analyze.mjs and checks.mjs.
// Inputs: node measure.mjs <slug> <url> [outDir=./continuity-out]   env REDUCE=1 (reduced motion run, writes
//   <slug>-reduced.json), PW_CORE, CHROME. The out dir is relative to the current folder, never next to this script.
// Returns: <outDir>/<slug>[-reduced].json and shots in <outDir>/shots/<slug>[-reduced]/, one summary line on stdout;
//   exit 2 on bad arguments. It exits 0 even when the page failed to load or measure: the error is in the summary line
//   and the JSON's "error" field, and analyze.mjs reports that page as ERROR.
// DO NOT USE FOR: pass or fail judgments on its own (run analyze.mjs then checks.mjs), the runway check (runway.mjs),
//   or pages behind a login.
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { chromium, launchOpts, gotoSafe } from '../../../../scripts/browser.mjs';
const [slugArg, url, outArg] = process.argv.slice(2);
if (!slugArg || !url) { console.error('usage: [REDUCE=1] node measure.mjs <slug> <url> [outDir=./continuity-out]'); process.exit(2); }
const REDUCE = process.env.REDUCE === '1';
const slug = REDUCE ? slugArg + '-reduced' : slugArg;
const OUT = resolve(outArg || 'continuity-out');
const W = 1440, H = 900, STEP_PX = 450; // 5 wheel ticks of H / 10
let MAX_STEPS = 24; // replaced by the page height after load
const shotDir = join(OUT, 'shots', slug); mkdirSync(shotDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch(launchOpts({ args: ['--enable-gpu', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }));
const ctx = await browser.newContext({ serviceWorkers: "block", viewport: { width: W, height: H }, deviceScaleFactor: 1, reducedMotion: REDUCE ? 'reduce' : 'no-preference' });
const page = await ctx.newPage();
const decoder = await ctx.newPage();
await decoder.setContent('<canvas id=c></canvas>');

// Decode a JPEG in the browser and return: left, right and 25% width column colours for the lower half (24x8 block
// means, null where the block overlaps a through-line box), and the fraction of pixels outside the masks that differ
// from a second frame (ambient motion area).
async function analyse(bufA, bufB, masks, lines) {
  return decoder.evaluate(async ([a, b, H, masks, lines]) => {
    const load = async (b64) => { const r = await fetch('data:image/jpeg;base64,' + b64); return createImageBitmap(await r.blob()); };
    const ia = await load(a), ib = await load(b);
    const c = document.getElementById('c'); c.width = ia.width; c.height = ia.height;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(ia, 0, 0); const da = g.getImageData(0, 0, c.width, c.height).data;
    g.drawImage(ib, 0, 0); const db = g.getImageData(0, 0, c.width, c.height).data;
    const px = (d, x, y) => { const i = (y * c.width + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };
    // 24 px wide: averaging across a brick and its mortar keeps texture noise inside the run tolerance.
    const x0of = (x) => Math.max(0, Math.min(c.width - 24, x - 12));
    const block = (x, y0) => { const s = [0, 0, 0]; let k = 0; for (let y = y0; y < Math.min(c.height, y0 + 8); y++) for (let xx = x0of(x); xx < x0of(x) + 24; xx++) { const p = px(da, xx, y); s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; k++; } return s.map((v) => Math.round(v / k)); };
    // A block that overlaps a through-line box samples the line, not the backdrop: null, skipped by analyze.mjs.
    const onLine = (x, y) => lines.some((m) => x0of(x) < m[2] && x0of(x) + 24 > m[0] && y < m[3] && y + 8 > m[1]);
    const col = (x) => { const out = []; for (let y = Math.floor(H / 2); y < H; y += 4) out.push(onLine(x, y) ? null : block(x, y)); return out; };
    const masked = (x, y) => masks.some((m) => x >= m[0] && x < m[2] && y >= m[1] && y < m[3]);
    let diff = 0, n = 0;
    for (let y = 0; y < c.height; y += 6) for (let x = 0; x < c.width; x += 6) {
      if (masked(x, y)) continue;
      const p = px(da, x, y), q = px(db, x, y); n++;
      if (Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]) > 30) diff++;
    }
    return { left: col(12), right: col(c.width - 12), quarter: col(c.width >> 2), center: px(da, c.width >> 1, H >> 1), motionArea: n ? +(diff / n).toFixed(4) : 0, maskedShare: +(1 - n / (Math.ceil(c.height / 6) * Math.ceil(c.width / 6))).toFixed(3) };
  }, [bufA.toString('base64'), bufB.toString('base64'), H, masks, lines]);
}

// One in-page sample: backgrounds, persistent elements, animations, libraries, element states.
const sampleFn = () => {
  const vh = innerHeight, vw = innerWidth;
  const bgOf = (el) => { while (el) { const c = getComputedStyle(el).backgroundColor; if (c && c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') return { c, tag: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '') }; el = el.parentElement; } return null; };
  const centerEls = document.elementsFromPoint(vw / 2, vh / 2);
  const canvasUnder = centerEls.some((e) => e.tagName === 'CANVAS' || e.tagName === 'VIDEO');
  const name = (el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  const persistent = [];
  const all = document.querySelectorAll('body *');
  const states = {};
  let i = 0;
  for (const el of all) {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const vis = r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw && r.width > 4 && r.height > 4 && cs.visibility !== 'hidden' && +cs.opacity > 0.02;
    if (!vis) continue;
    if (el.__mid === undefined) el.__mid = (window.__midC = (window.__midC || 0) + 1);
    if ((cs.position === 'fixed' || cs.position === 'sticky') && r.width * r.height > 400) {
      // Descendants too: a through-line tip moved by `top` inside a fixed rail changes only its own box.
      const kids = [...el.querySelectorAll('*')].slice(0, 300); for (const k of kids) if (k.__mid === undefined) k.__mid = (window.__midC = (window.__midC || 0) + 1);
      persistent.push({ id: el.__mid, n: name(el), pos: cs.position, x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), kids: kids.map((k) => k.__mid) });
    }
    if (i++ < 4000) states[el.__mid] = [name(el), el.parentElement?.__mid ?? 0, Math.round(r.left) + ',' + Math.round(r.top) + ',' + Math.round(r.width) + ',' + Math.round(r.height), [cs.transform, cs.opacity, cs.clipPath, cs.backgroundColor, cs.color, el.tagName === 'path' ? cs.strokeDashoffset : ''].join('|')];

  }
  const anims = document.getAnimations();
  const running = anims.filter((a) => a.playState === 'running');
  let gsapInfo = null;
  if (window.gsap) {
    try {
      const kids = gsap.globalTimeline.getChildren(true, true, false);
      gsapInfo = { version: gsap.version, tweens: kids.length, active: kids.filter((t) => t.isActive()).length,
        samples: kids.slice(0, 60).map((t) => ({ d: +t.duration().toFixed(3), ease: typeof t.vars.ease === 'string' ? t.vars.ease : (t.vars.ease ? 'fn' : 'default'), st: !!t.scrollTrigger, rep: t.vars.repeat || 0 })) };
    } catch (e) { gsapInfo = { error: String(e) }; }
  }
  const ST = window.ScrollTrigger || window.gsap?.core?.globals?.()?.ScrollTrigger;
  let stInfo = null;
  if (ST?.getAll) { const a = ST.getAll(); stInfo = { count: a.length, scrub: a.filter((t) => t.vars.scrub).length, pin: a.filter((t) => t.vars.pin).length }; }
  const html = document.documentElement;
  // Boxes masked out of the still-frame diff: the page's video and showcase loop (continuity item 9).
  // shortcut: each box is padded 6% per side so a loop that scales itself (down to 0.88) stays inside its mask; a loop
  // that travels further than that leaks into the count, upgrade to a union of boxes sampled over the loop if one does.
  const masks = [...document.querySelectorAll('video, [data-showcase]')].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 4 && r.height > 4 && r.bottom > 0 && r.top < vh).map((r) => { const px = r.width * 0.06, py = r.height * 0.06; return [Math.round(r.left - px), Math.round(r.top - py), Math.round(r.right + px), Math.round(r.bottom + py)]; });
  const lineEls = [...document.querySelectorAll('[data-through-line]')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < vh && getComputedStyle(e).visibility !== 'hidden'; });
  const throughLine = lineEls.length > 0;
  // Boxes the gutter columns skip. shortcut: only boxes narrower than 25% of the viewport (a rail); a full-width
  // overlay SVG would blind every column, so its thin stroke is left to analyze.mjs's texture tolerance. Upgrade to
  // the stroke's own path boxes if a wide through-line SVG ever breaks the backdrop runs.
  const lines = lineEls.map((e) => e.getBoundingClientRect()).filter((r) => r.width < vw * 0.25).map((r) => [Math.floor(r.left), Math.floor(r.top), Math.ceil(r.right), Math.ceil(r.bottom)]);
  return {
    scrollY: Math.round(scrollY), docH: Math.round(Math.max(document.body.scrollHeight, html.scrollHeight)),
    bodyBg: getComputedStyle(document.body).backgroundColor, htmlBg: getComputedStyle(html).backgroundColor,
    centerBg: bgOf(centerEls[0]), canvasUnder, persistent, masks, throughLine, lines, states,
    animsTotal: anims.length, animsRunning: running.length, gsap: gsapInfo, scrollTrigger: stInfo,
    libs: { gsap: !!window.gsap, lenis: html.classList.contains('lenis') || !!window.lenis || !!window.Lenis, locomotive: html.classList.contains('has-scroll-smooth') || !!document.querySelector('[data-scroll-container]'),
      three: !!window.__THREE__, framer: !!document.querySelector('[data-framer-name],[data-framer-component-type]'), webflow: !!window.Webflow, pinSpacers: document.querySelectorAll('.pin-spacer').length,
      canvases: document.querySelectorAll('canvas').length, videos: document.querySelectorAll('video').length, svgPaths: document.querySelectorAll('svg path').length },
  };
};

// Running animations with a stable id per Animation object (so samples merge without double counting) and the
// properties they animate (checks.mjs item 11 tells entrances from colour feedback by them).
const timingFn = () => document.getAnimations().filter((a) => a.playState === 'running').slice(0, 40).map((a) => {
  const t = a.effect?.getTiming?.() || {};
  if (a.__tid === undefined) a.__tid = (window.__tidC = (window.__tidC || 0) + 1);
  let props = [];
  if (a.transitionProperty) props = [a.transitionProperty];
  else try { props = [...new Set((a.effect?.getKeyframes?.() || []).flatMap(Object.keys))].filter((k) => !['offset', 'computedOffset', 'easing', 'composite'].includes(k)).map((k) => k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())); } catch {}
  return { id: a.__tid, type: a.constructor.name, dur: t.duration, ease: t.easing, iter: t.iterations, prop: a.transitionProperty || a.animationName || '', props };
});
const catchTimings = async (into) => { for (const t of await page.evaluate(timingFn)) into.set(t.id, t); };
// Triggered entrances (400 to 700 ms) end inside a long settle: sample at about 50 ms and 300 ms too, or they are missed.
async function settle(ms, into) {
  const t0 = Date.now();
  for (const at of [50, 300]) { await sleep(Math.max(0, at - (Date.now() - t0))); await catchTimings(into); }
  await sleep(Math.max(0, ms - (Date.now() - t0)));
}

// Count top-most elements whose geometry, transform, opacity, clip or colour differ between two samples.
// useRect=false compares only style state (transform, opacity, clip, colours, dashoffset), because scrolling moves every rect.
function moved(a, b, useRect, extra = []) {
  const ids = Object.keys(a.states).filter((k) => b.states[k]);
  const changed = new Set(extra.map(String).filter((k) => a.states[k]));
  for (const k of ids) { const p = a.states[k], q = b.states[k]; if (p[3] !== q[3] || (useRect && p[2] !== q[2])) changed.add(k); }
  // Distinct moving things: changed elements with no changed ancestor (a moving card counts once, not once per child).
  const top = [...changed].filter((k) => { let p = a.states[k][1]; while (p) { if (changed.has(String(p))) return false; p = a.states[p]?.[1]; } return true; });
  return { n: changed.size, distinct: top.length, names: top.slice(0, 12).map((k) => a.states[k][0]) };
}

// Fixed and sticky elements that moved or resized between two samples. One that only scrolled with the page
// (page position kept) or stayed stuck (viewport position kept) at the same size has not moved.
function persistMoved(a, b) {
  const pa = new Map(a.persistent.map((p) => [p.id, p])), ids = [];
  for (const q of b.persistent) { const p = pa.get(q.id); if (!p) continue;
    const resized = Math.abs(p.w - q.w) > 1 || Math.abs(p.h - q.h) > 1;
    const vpMoved = Math.abs(p.x - q.x) > 1 || Math.abs(p.y - q.y) > 1, pageMoved = Math.abs(p.x - q.x) > 1 || Math.abs(p.y + a.scrollY - (q.y + b.scrollY)) > 1;
    if (resized || (vpMoved && pageMoved)) ids.push(q.id);
    // Container held still on screen (fixed, or sticky and stuck): a descendant whose box changed moved on its own.
    else if (!vpMoved) for (const k of q.kids) if (a.states[k] && b.states[k] && a.states[k][2] !== b.states[k][2]) ids.push(k); }
  return [...new Set(ids)];
}

const out = { slug, url, reducedMotion: REDUCE, measuredAt: new Date().toISOString(), viewport: [W, H], steps: [] };
try {
  await gotoSafe(page, url, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForLoadState('load', { timeout: 20000 }).catch(() => {});
  await sleep(5000);
  // Dismiss common cookie banners without accepting tracking where possible.
  for (const t of ['Reject all', 'Reject', 'Decline', 'Only necessary', 'Necessary only']) {
    const b = page.getByRole('button', { name: t, exact: false }).first();
    if (await b.isVisible().catch(() => false)) { await b.click().catch(() => {}); await sleep(600); break; }
  }
  // Library detection from loaded script source (bundles hide globals).
  out.bundleLibs = await page.evaluate(async () => {
    const urls = performance.getEntriesByType('resource').filter((e) => e.initiatorType === 'script' || /\.m?js(\?|$)/.test(e.name)).map((e) => e.name);
    for (const s of document.scripts) if (!s.src && s.textContent.length > 200) urls.push('inline');
    const hits = { gsap: 0, scrollTrigger: 0, lenis: 0, three: 0, framerMotion: 0, locomotive: 0, swup: 0, barba: 0 };
    const test = (t) => { if (/GreenSock|gsap\.registerPlugin|_gsap/.test(t)) hits.gsap++; if (/ScrollTrigger/.test(t)) hits.scrollTrigger++; if (/lenis/i.test(t)) hits.lenis++; if (/WebGLRenderer|THREE\./.test(t)) hits.three++; if (/framer-motion|useScroll|motionValue/.test(t)) hits.framerMotion++; if (/LocomotiveScroll/.test(t)) hits.locomotive++; if (/swup/i.test(t)) hits.swup++; if (/barba/i.test(t)) hits.barba++; };
    for (const s of document.scripts) if (!s.src) test(s.textContent);
    await Promise.all(urls.filter((u) => u !== 'inline').slice(0, 40).map(async (u) => { try { test(await (await fetch(u)).text()); } catch {} }));
    return { scripts: urls.length, hits };
  }).catch((e) => ({ error: String(e) }));
  // Close region pickers and announcement modals so they do not pollute background samples.
  await page.keyboard.press('Escape').catch(() => {});
  for (const re of [/^close/i, /close$/i, /dismiss/i, /^[x\u00d7\u2715]$/i]) {
    const b = page.getByRole('button', { name: re }).first();
    if (await b.isVisible().catch(() => false)) { await b.click({ timeout: 3000 }).catch(() => {}); await sleep(600); }
  }
  for (const t of ['Deny', 'Reject all', 'Decline']) {
    const b = page.getByRole('button', { name: t, exact: false }).first();
    if (await b.isVisible().catch(() => false)) { await b.click({ timeout: 3000 }).catch(() => {}); await sleep(600); break; }
  }
  await page.screenshot({ path: join(shotDir, 'start.jpg'), type: 'jpeg', quality: 60 });
  await page.mouse.move(W / 2, H / 2);
  const docH0 = await page.evaluate(() => Math.max(document.body.scrollHeight, document.documentElement.scrollHeight));
  MAX_STEPS = Math.ceil(docH0 / STEP_PX) + 1; out.maxSteps = MAX_STEPS;
  let prev = null, caught = new Map();
  for (let s = 0; s < MAX_STEPS; s++) {
    // Smooth scrollers can still be gliding: a frame pair taken mid-glide counts the whole page as motion.
    for (let k = 0, y0 = -1; k < 30; k++) { const y1 = await page.evaluate(() => scrollY); if (y1 === y0) break; y0 = y1; await sleep(100); }
    const a = await page.evaluate(sampleFn);
    await catchTimings(caught);
    const shotA = await page.screenshot({ type: 'jpeg', quality: 70 });
    await sleep(400);
    const b = await page.evaluate(sampleFn);
    await catchTimings(caught);
    const shotB = await page.screenshot({ type: 'jpeg', quality: 70 });
    const px = await analyse(shotA, shotB, a.masks, a.lines);
    if (s % 2 === 0) writeFileSync(join(shotDir, String(s).padStart(2, '0') + '.jpg'), shotA);
    const ambient = moved(a, b, true);
    const pm = prev ? persistMoved(prev, a) : [];
    const scrollLinked = prev ? { ...moved(prev, a, false, pm), persistentMoved: pm.length } : { n: 0, distinct: 0, names: [], persistentMoved: 0 };
    const { states, ...rest } = a;
    rest.persistent = rest.persistent.map(({ kids, ...p }) => p); // keep the JSON small
    rest.timings = [...caught.values()]; caught = new Map(); // every animation seen since the previous step, once
    out.steps.push({ step: s, ...rest, ambientMoving: ambient, changedSinceLastStep: scrollLinked, pixels: px });
    prev = b;
    // Virtual scrollers (document no taller than the viewport, page moved by wheel listeners) get a fixed 16 wheel steps.
    if (s === 0) out.virtualScroll = a.docH <= H + 4;
    const atEnd = out.virtualScroll ? s >= 15 : a.scrollY + H >= a.docH - 4 && s > 0;
    if (atEnd) break;
    // Wheel scroll in small ticks so smooth-scroll libraries (Lenis, Locomotive) see real input.
    for (let k = 0; k < 5; k++) { await page.mouse.wheel(0, H / 10); await sleep(60); }
    await settle(1100, caught);
    const y = await page.evaluate(() => scrollY);
    if (y === a.scrollY && s > 0 && !out.virtualScroll) { out.note = 'scroll stalled (custom scroller or wheel blocked)'; await page.evaluate((h) => scrollBy(0, h), H / 2); await settle(900, caught); }
  }
} catch (e) { out.error = String(e); }
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, slug + '.json'), JSON.stringify(out, null, 1));
await browser.close();
console.log(slug, out.error || 'ok', 'steps', out.steps.length, 'of max', out.maxSteps, REDUCE ? 'reduced motion' : '', out.note || '', '->', join(OUT, slug + '.json'));
