// interact-pixels.mjs: proves an interactive visual changes ON SCREEN for every input.
// What: for each control, loads the page fresh, screenshots the visual, clicks the control,
//   screenshots again, and measures how much of the visual changed. Then compares the
//   "after" images of controls in the same group (same fieldset, tablist or radiogroup).
// When: verify-site gate 3, for every chart, diagram, timeline, picker or process section,
//   and for any caption that promises behaviour (build-site 07-honesty.md rule 5b).
// Inputs: node interact-pixels.mjs <url> <visualSelector> <controlSelector> [minChangePct=2] [minDiffPct=1]
//   [--keys <Key> <n>]  focus the first control and press Key n times, one screenshot of the visual per press
//   [--drag <dx>]       drag the first control's centre dx px in 4 equal moves, one screenshot per move
//   env PW_CORE and CHROME override the tools from scripts/setup.mjs. Runs with reduced motion on, so ambient
//   motion stays still and only the control's own change is measured.
//   Each page waits for its finite animations to end, then takes two baseline shots 1 s apart: their difference
//   is the rest drift, printed and subtracted from every change. Controls already selected on load
//   (checked, aria-checked/selected/pressed/expanded true, aria-current) are measured from a sibling first.
// Returns: the command line, then one line per control or step and a verdict; exit code 1 if any input changes
//   less than minChangePct of the visual after drift, two controls in a group look the same, or the page drifts
//   more than 1% at rest (motion would hide a control that does nothing: stop the loop or pass a calmer visual).
// DO NOT USE FOR: checking logic or data (use unit tests), or visuals that only change on scroll
//   (use the continuity scripts).
import { chromium, launchOpts, gotoSafe } from "../../../scripts/browser.mjs";

const argv = process.argv.slice(2), pos = [], mode = {};
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === "--keys") { mode.keys = argv[++i]; mode.n = Number(argv[++i] ?? 3); }
  else if (argv[i] === "--drag") mode.drag = Number(argv[++i]);
  else pos.push(argv[i]);
}
const [url, visualSel, controlSel, minChangeArg, minDiffArg] = pos;
if (!url || !visualSel || !controlSel || (mode.keys !== undefined && !(mode.n > 0)) || (mode.drag !== undefined && !Number.isFinite(mode.drag))) {
  console.error("usage: node interact-pixels.mjs <url> <visualSelector> <controlSelector> [minChangePct=2] [minDiffPct=1] [--keys <Key> <n> | --drag <dx>]");
  process.exit(2);
}
// The exact command, so the report can be rerun as written.
console.log("$ node " + process.argv.slice(1).map((a) => (/^[\w./:=@%+,-]+$/.test(a) ? a : `'${a.replace(/'/g, "'\\''")}'`)).join(" "));
const DRIFT_LIMIT = 1;
const MIN_CHANGE = Number(minChangeArg ?? 2);
const MIN_DIFF = Number(minDiffArg ?? 1);

const browser = await chromium.launch(launchOpts());
const ctx = await browser.newContext({ serviceWorkers: "block", viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });

async function fresh() {
  const p = await ctx.newPage();
  await gotoSafe(p, url, { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  await settle(p);
  return p;
}
// Wait (up to 4 s) until no finite animation or transition is still running: entrances must not count as change.
async function settle(p) {
  await p.waitForFunction(() => document.getAnimations().every((a) => a.playState !== "running" || a.effect?.getComputedTiming?.().iterations === Infinity), null, { timeout: 4000 }).catch(() => {});
  await p.waitForTimeout(200);
}
let worstDrift = 0;
// Two shots 1 s apart: the second is the baseline, their difference the rest drift subtracted from each change.
async function baseline(p) {
  const a = await shot(p); await p.waitForTimeout(1000); const b = await shot(p);
  const drift = await diffPct(a, b); worstDrift = Math.max(worstDrift, drift);
  return { img: b, drift };
}
async function shot(p) {
  const v = p.locator(visualSel).first();
  await v.scrollIntoViewIfNeeded();
  await p.waitForTimeout(300);
  return (await v.screenshot()).toString("base64");
}

// Pixel comparison runs inside a blank page so no image library is needed.
// Note: page.evaluate and $$eval are Playwright APIs that run a fixed function from this file
// inside the test browser; nothing here calls JavaScript's eval() or runs page-supplied code.
const cmp = await ctx.newPage();
async function diffPct(a, b) {
  return cmp.evaluate(async ([a, b]) => {
    const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = "data:image/png;base64," + s; });
    const [ia, ib] = await Promise.all([load(a), load(b)]);
    // Union of both boxes: a visual that grows or shrinks (a list gaining rows) counts the new area as changed.
    const w = Math.max(ia.width, ib.width), h = Math.max(ia.height, ib.height);
    const c = new OffscreenCanvas(w, h), x = c.getContext("2d");
    x.drawImage(ia, 0, 0); const da = x.getImageData(0, 0, w, h).data;
    x.clearRect(0, 0, w, h); x.drawImage(ib, 0, 0); const db = x.getImageData(0, 0, w, h).data;
    let n = 0;
    for (let i = 0; i < da.length; i += 4) {
      if (Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]) > 48) n++;
    }
    return (100 * n) / (w * h);
  }, [a, b]);
}

let fail = 0;
if (mode.keys !== undefined || mode.drag !== undefined) {
  // Step mode: sliders, scrubbers and drag handles that a click cannot drive.
  const p = await fresh();
  const ctl = p.locator(controlSel).first();
  if (!(await ctl.count())) { console.error(`no control matches ${controlSel}`); process.exit(2); }
  const base = await baseline(p);
  console.log(`rest drift ${base.drift.toFixed(2)}% in 1 s (subtracted; over ${DRIFT_LIMIT}% fails the run)`);
  let prev = base.img;
  const steps = mode.keys !== undefined ? mode.n : 4;
  let box;
  if (mode.keys !== undefined) await ctl.focus();
  else { await ctl.scrollIntoViewIfNeeded(); box = await ctl.boundingBox(); await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await p.mouse.down(); }
  for (let i = 1; i <= steps; i++) {
    if (mode.keys !== undefined) await p.keyboard.press(mode.keys);
    else await p.mouse.move(box.x + box.width / 2 + (mode.drag * i) / steps, box.y + box.height / 2, { steps: 6 });
    await p.waitForTimeout(700);
    const cur = await shot(p);
    const raw = await diffPct(prev, cur), pct = raw - base.drift, ok = pct >= MIN_CHANGE;
    if (!ok) fail++;
    console.log(`${ok ? "PASS" : "FAIL"}  ${pct.toFixed(2).padStart(6)}% changed (raw ${raw.toFixed(2)})  ${mode.keys !== undefined ? `${mode.keys} #${i}` : `drag ${Math.round((mode.drag * i) / steps)}px`}`);
    prev = cur;
  }
  if (mode.drag !== undefined) await p.mouse.up();
  await p.close();
} else {
const probe = await fresh();
const controls = await probe.$$eval(controlSel, (els) => els.map((el, i) => {
  const g = el.closest("fieldset, [role=radiogroup], [role=tablist], [data-group]");
  const label = (el.innerText || el.getAttribute("aria-label") || el.value || "").trim().replace(/\s+/g, " ").slice(0, 40);
  const on = ':checked, [aria-checked="true"], [aria-selected="true"], [aria-pressed="true"], [aria-expanded="true"], [aria-current]:not([aria-current="false"])';
  const sel = el.matches(on) || !!el.querySelector(':checked, [aria-checked="true"]');
  return { i, label, sel, group: g ? (g.id || g.querySelector("legend")?.innerText?.slice(0, 30) || "group" + Array.from(document.querySelectorAll("fieldset, [role=radiogroup], [role=tablist], [data-group]")).indexOf(g)) : "page" };
}));
await probe.close();
if (!controls.length) { console.error(`no controls match ${controlSel}`); process.exit(2); }

const after = [];
for (const c of controls) {
  const p = await fresh();
  // A control already selected on load cannot change anything when clicked: select a sibling first.
  let from = "";
  if (c.sel) {
    const other = controls.find((o) => o.group === c.group && o.i !== c.i);
    if (other) { await p.locator(controlSel).nth(other.i).click(); await p.waitForTimeout(700); await settle(p); from = ` (from "${other.label}")`; }
  }
  const base = await baseline(p);
  await p.locator(controlSel).nth(c.i).click();
  await p.waitForTimeout(700);
  const a = await shot(p);
  const raw = await diffPct(base.img, a), pct = raw - base.drift;
  const ok = pct >= MIN_CHANGE;
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${pct.toFixed(2).padStart(6)}% changed (raw ${raw.toFixed(2)}, drift ${base.drift.toFixed(2)})  [${c.group}] ${c.label}${from}`);
  after.push({ ...c, img: a });
  await p.close();
}
const groups = {};
for (const a of after) (groups[a.group] ||= []).push(a);
for (const [g, list] of Object.entries(groups)) {
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const d = await diffPct(list[i].img, list[j].img);
    if (d < MIN_DIFF) { fail++; console.log(`FAIL  same result ${d.toFixed(2)}%  [${g}] "${list[i].label}" vs "${list[j].label}"`); }
  }
}
}
if (worstDrift > DRIFT_LIMIT) { fail++; console.log(`FAIL  the visual drifts ${worstDrift.toFixed(2)}% in 1 s at rest (limit ${DRIFT_LIMIT}%): its own motion can pass a control that does nothing. Pause the loop or measure a calmer visual.`); }
else console.log(`rest drift at most ${worstDrift.toFixed(2)}% (limit ${DRIFT_LIMIT}%)`);
console.log(fail ? `\nFAIL: ${fail} problem(s). Every input must visibly change the visual, and answers in one group must look different.` : "\nPASS: every input visibly changes the visual, and every answer looks different.");
await browser.close();
process.exit(fail ? 1 : 0);
