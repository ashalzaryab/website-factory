// analyze.mjs: summarises every <slug>.json that measure.mjs wrote into summary.json and a printed table.
// What: stitches the gutter samples into a page-long strip per side (left, right, 25% width), smooths it with a
//   25-sample median so grain and brick texture do not break stable runs, finds backdrop colour runs and boundaries
//   (a sample measure.mjs nulled because it sat on a [data-through-line] box is skipped), and
//   uses the first of left / right with fewer than 6 boundaries (the other side may sample a fixed rail), else
//   the 25% column, else the side with the fewest. Also motion, timing (entrances apart from colour
//   feedback, as checks.mjs item 11) and library numbers per step.
// When: verify-site gate 3 continuity, after measure.mjs (normal and REDUCE=1 runs), before checks.mjs.
// Inputs: node analyze.mjs [dir=./continuity-out]
// Returns: <dir>/summary.json and a printed block per page; a WARNING line when no stable backdrop run was found
//   (items 1 to 3 are then not measured, never a pass).
// DO NOT USE FOR: pass or fail per checklist item (checks.mjs), or fixed-layer blends that never reach a gutter.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const HERE = resolve(process.argv[2] || 'continuity-out');
if (!existsSync(HERE)) { console.error(`usage: node analyze.mjs [dir=./continuity-out]  (no folder ${HERE}: run measure.mjs first)`); process.exit(2); }
const d3 = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
// JSON turns iterations: Infinity into null, so a missing iteration count is a loop.
const isLoop = (t) => t.iter === Infinity || t.iter === null;
// A settling cycle repeats a few times then rests (build-site motion.md "Reduced motion and the 5 second rule", item 3): ambient motion, not an entrance.
const isCycle = (t) => !isLoop(t) && typeof t.iter === "number" && t.iter > 1;
// Same rules as checks.mjs item 11, which counts entrance motion only, so a hover or state colour transition
// caught by chance cannot pull the median or flip the item on identical code. Feedback = every animated property is a colour, background, border, outline
// or shadow. Output from before measure.mjs recorded props has only CSS animation names: counted as entrances.
const ENTRANCE = /^(opacity|transform|translate|scale|rotate|clip-path|stroke-dashoffset)$/;
const FEEDBACK = /^(color|background(-[a-z]+)?|border(-[a-z]+)*|outline(-[a-z]+)?|box-shadow|text-decoration-color|fill|stroke)$/;
const propsOf = (t) => (t.props?.length ? t.props : t.type === 'CSSTransition' && t.prop ? [t.prop] : null);
const isEntrance = (t) => { const p = propsOf(t); return !p || p.some((x) => ENTRANCE.test(x)); };
const isFeedback = (t) => { const p = propsOf(t); return !!p && p.every((x) => FEEDBACK.test(x)); };
// The same animation seen on two steps counts once (measure.mjs gives each Animation an id).
const once = (ts) => { const seen = new Set(); return ts.filter((t) => t.id === undefined || (!seen.has(t.id) && seen.add(t.id))); };
const hex = (c) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');

// Stitch the lower-half gutter columns into one page-long strip (4px pitch) and find colour boundaries.
function edges(steps, side, H) {
  const strip = new Map();
  // A null sample sat on a through-line (measure.mjs): skipped, so a rail in one gutter leaves that side without runs.
  for (const s of steps) s.pixels?.[side]?.forEach((c, k) => { const y = s.scrollY + Math.floor(H / 2) + k * 4; if (c && !strip.has(y)) strip.set(y, c); });
  const ys = [...strip.keys()].sort((a, b) => a - b);
  // 25-sample (100 px) median per channel. Grain varies 10 to 30 between neighbours and a
  // brick backdrop swings 20 to 45 brick to brick; a 9-sample median left steps of 8 to 24 on brick.
  // A median keeps a step edge a step, so a hard handover stays one jump at most two samples wide.
  const raw = ys.map((y) => strip.get(y));
  raw.forEach((_, i) => { const win = raw.slice(Math.max(0, i - 12), i + 13); strip.set(ys[i], [0, 1, 2].map((ch) => win.map((c) => c[ch]).sort((p, q) => p - q)[win.length >> 1])); });
  // Stable run = at least 10 samples (40px). Texture tolerance: a run breaks when neighbours differ by 16 or more
  // (smoothed brick still steps 8 to 16) or when it drifts by 40 or more from the run's own sample 10 back (40 px).
  // A genuine handover is a change of 40 or more (the boundary rule below): a hard one is one jump of at most two
  // samples, so one step is at least 20 and breaks; a soft one of 40 or more within 40 px breaks on the drift rule
  // (a neighbour rule alone catches a uniform ramp only within 20 px). Slower blends merge. Measured on the
  // self-test brick: smoothed drift over 40 px stays at 29 or less; a 60 change over a 16 px ramp on grain reaches 42.
  let runs = []; let start = 0;
  for (let i = 1; i <= ys.length; i++) {
    const brk = i === ys.length || d3(strip.get(ys[i]), strip.get(ys[i - 1])) >= 16 || d3(strip.get(ys[i]), strip.get(ys[Math.max(start, i - 10)])) >= 40 || ys[i] - ys[i - 1] > 8;
    // Run colour = per-channel median of the whole run, not its first sample: on texture, or after a soft edge, the
    // first sample is a fluctuation or still mid-ramp and can sit under the 40 handover threshold from its neighbour.
    if (brk) { if (i - start >= 10) { const cs = ys.slice(start, i).map((y) => strip.get(y)); runs.push({ y0: ys[start], y1: ys[i - 1], c: [0, 1, 2].map((ch) => cs.map((c) => c[ch]).sort((p, q) => p - q)[cs.length >> 1]) }); } start = i; }
  }
  // Slow blends: a ramp slower than the 40 px drift rule merges into one run above, so its handover was
  // invisible. Inside a run of 270 px or more, a sample is "flat" when the colour 100 px further on is within 12:
  // smoothed grain stays far under 12. A blend is seen when it changes 12 or more per 100 px: 40 units over up to about
  // 330 px, 100 units over up to about 830 px, a cream to charcoal change (150 or more) over the full 900 px. A small
  // change spread slower than that reads as flat and is still missed (shortcut: upgrade to a whole-run linear fit if a
  // site needs it measured). Flat stretches of 100 px or more are
  // plateaus; neighbouring plateaus within 40 merge; when two remain, the run splits and the ramp between is the blend.
  // Measured on the self-test: a 600 px blend from 210 to 110 on grain is one blended handover; brick is unchanged.
  const med = (xs) => [0, 1, 2].map((ch) => xs.map((c) => c[ch]).sort((p, q) => p - q)[xs.length >> 1]);
  const split = [];
  for (const r of runs) {
    if (r.y1 - r.y0 < 270) { split.push(r); continue; }
    const seg = ys.filter((y) => y >= r.y0 && y <= r.y1);
    const flat = seg.map((y, i) => i + 25 < seg.length && d3(strip.get(y), strip.get(seg[i + 25])) < 12);
    const pls = []; let i = 0;
    while (i < seg.length) {
      if (!flat[i]) { i++; continue; }
      let j = i; while (j < seg.length && flat[j]) j++;
      if (j - i >= 25) {
        const c = med(seg.slice(i, j + 25 > seg.length ? seg.length : j + 25).map((y) => strip.get(y)));
        const last = pls[pls.length - 1];
        if (last && d3(last.c, c) < 40) last.y1 = seg[Math.min(seg.length - 1, j + 24)];
        else pls.push({ y0: seg[i], y1: seg[Math.min(seg.length - 1, j + 24)], c });
      }
      i = j;
    }
    if (pls.length > 1) split.push(...pls); else split.push(r);
  }
  runs = split;
  const out = [];
  for (let i = 1; i < runs.length; i++) {
    const a = runs[i - 1], b = runs[i];
    if (d3(a.c, b.c) < 40) continue;
    const gap = b.y0 - a.y1; // px between the end of one stable colour and the start of the next
    out.push({ at: a.y1, from: hex(a.c), to: hex(b.c), gapPx: gap, kind: gap <= 12 ? 'hard' : 'blended' });
  }
  const colours = [...new Set(runs.filter((r) => r.y1 - r.y0 >= 200).map((r) => hex(r.c)))];
  const longFams = []; for (const r of runs.filter((r) => r.y1 - r.y0 >= 200)) if (!longFams.some((c) => d3(c, r.c) < 40)) longFams.push(r.c);
  // Colour families by run length (runs within 40 of each other merge), for the base-share test of item 1.
  const fams = [];
  for (const r of runs) { const f = fams.find((x) => d3(x.c, r.c) < 40); if (f) f.px += r.y1 - r.y0; else fams.push({ c: r.c, px: r.y1 - r.y0 }); }
  const span = ys.length ? ys.at(-1) - ys[0] : 0;
  return { boundaries: out, longRunColours: colours, longRunFamilies: longFams.map(hex), runs: runs.length, families: fams.sort((a, b) => b.px - a.px).map((f) => ({ c: hex(f.c), sharePct: span ? +(100 * f.px / span).toFixed(1) : 0 })) };
}

const rows = [];
for (const f of readdirSync(HERE).filter((f) => f.endsWith('.json') && f !== 'summary.json')) {
  const d = JSON.parse(readFileSync(join(HERE, f), 'utf8'));
  if (!d.steps?.length) { rows.push({ slug: d.slug, error: d.error || 'no steps' }); continue; }
  const H = d.viewport[1], st = d.steps;
  const persistCount = {};
  st.forEach((s) => new Set(s.persistent.map((p) => p.n + '|' + p.pos)).forEach((k) => (persistCount[k] = (persistCount[k] || 0) + 1)));
  const persistentAcross = Object.entries(persistCount).filter(([, n]) => n >= st.length * 0.5).map(([k, n]) => ({ el: k, steps: n }));
  const avg = (xs) => +(xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(1);
  const amb = st.map((s) => s.ambientMoving.n), chg = st.slice(1).map((s) => s.changedSinceLastStep.n), area = st.map((s) => s.pixels.motionArea);
  const timed = once(st.flatMap((s) => s.timings || [])).filter((t) => typeof t.dur === 'number' && t.dur > 0 && !isLoop(t) && !isCycle(t));
  const timings = timed.filter(isEntrance);
  const loops = st.flatMap((s) => s.timings || []).filter(isLoop).length;
  const gs = st.map((s) => s.gsap).find(Boolean);
  const stInfo = st.map((s) => s.scrollTrigger).filter(Boolean).pop();
  const gsapDur = gs?.samples?.map((t) => t.d).filter((x) => x > 0) || [];
  const none = { boundaries: [], longRunColours: ['n/a virtual scroll'], runs: 0, families: [] };
  const left = d.virtualScroll ? none : edges(st, 'left', H), right = d.virtualScroll ? none : edges(st, 'right', H);
  const quarter = d.virtualScroll || !st[0].pixels?.quarter ? none : edges(st, 'quarter', H);
  const found = (e) => e.runs > 0 && e.boundaries.length < 6;
  const sides = [['left', left], ['right', right]].filter(([, e]) => found(e)).sort((a, b) => a[1].boundaries.length - b[1].boundaries.length);
  const [edgesSide, edgesUsed] = sides[0] || (found(quarter) ? ['quarter', quarter] : [['left', left], ['right', right], ['quarter', quarter]].filter(([, e]) => e.runs > 0).sort((a, b) => a[1].boundaries.length - b[1].boundaries.length)[0] || ['none', none]);
  rows.push({
    slug: d.slug, url: d.url, steps: st.length, docH: st.at(-1).docH, viewports: +(st.at(-1).docH / H).toFixed(1),
    bodyBgDistinct: [...new Set(st.map((s) => s.bodyBg))],
    centerBgDistinct: [...new Set(st.map((s) => s.centerBg?.c || (s.canvasUnder ? 'canvas/video' : 'none')))],
    canvasUnderCentreSteps: st.filter((s) => s.canvasUnder).length,
    edgesLeft: left, edgesRight: right, edgesQuarter: quarter, edgesSide, edges: edgesUsed, reducedMotion: !!d.reducedMotion,
    persistentAcross,
    distinctAmbientAvg: avg(st.map((s) => s.ambientMoving.distinct ?? 0)), distinctAmbientMax: Math.max(...st.map((s) => s.ambientMoving.distinct ?? 0)),
    distinctStepChangeAvg: chg.length ? avg(st.slice(1).map((s) => s.changedSinceLastStep.distinct ?? 0)) : 0, distinctStepChangeMax: chg.length ? Math.max(...st.slice(1).map((s) => s.changedSinceLastStep.distinct ?? 0)) : 0,
    distinctMovingPerStep: st.map((s, i) => (s.ambientMoving.distinct ?? 0) + (i ? s.changedSinceLastStep.distinct ?? 0 : 0)),
    ambientMovingAvg: avg(amb), ambientMovingMax: Math.max(...amb), stepsWithAmbient: amb.filter((x) => x > 0).length,
    changedPerStepAvg: chg.length ? avg(chg) : 0, changedPerStepMax: chg.length ? Math.max(...chg) : 0,
    motionAreaAvg: +(area.reduce((a, b) => a + b, 0) / area.length).toFixed(4), motionAreaMax: Math.max(...area),
    animsRunningAvg: avg(st.map((s) => s.animsRunning)), animsRunningMax: Math.max(...st.map((s) => s.animsRunning)), infiniteLoopsSeen: loops,
    waapiDurationsMs: timings.map((t) => t.dur).sort((a, b) => a - b), feedbackDurationsMs: timed.filter(isFeedback).map((t) => t.dur).sort((a, b) => a - b), waapiEasings: [...new Set(timings.map((t) => t.ease))].slice(0, 8),
    gsap: gs ? { version: gs.version, tweens: gs.tweens, eases: [...new Set(gs.samples?.map((t) => t.ease))].slice(0, 8), durS: gsapDur.sort((a, b) => a - b) } : null,
    scrollTrigger: stInfo, libs: st[0].libs, bundleLibs: d.bundleLibs, note: d.note, virtualScroll: !!d.virtualScroll,
  });
}
writeFileSync(join(HERE, 'summary.json'), JSON.stringify(rows, null, 1));
for (const r of rows) {
  if (r.error) { console.log(r.slug, 'ERROR', r.error); continue; }
  const b = r.edges.boundaries;
  console.log(`\n## ${r.slug} (${r.viewports} vh, ${r.steps} steps${r.reducedMotion ? ', reduced motion' : ''})`);
  console.log(' body bg:', r.bodyBgDistinct.join(' '), '| centre bg:', r.centerBgDistinct.slice(0, 8).join(' '), '| canvas@centre steps', r.canvasUnderCentreSteps);
  console.log(' boundaries per side L/R/25%:', [r.edgesLeft, r.edgesRight, r.edgesQuarter].map((e) => e.runs ? e.boundaries.length : 'no runs').join(' / '), '| using', r.edgesSide);
  if (!r.virtualScroll && (r.edgesSide === 'none' || !r.edges.longRunColours.length)) console.log(' WARNING: no stable backdrop run found on any side (textured backdrop, or every gutter samples content). Items 1 to 3 are NOT measured: judge them from the shots.');
  else if (b.length >= 6) console.log(` WARNING: ${b.length} boundaries even on the best side (${r.edgesSide}); the strip may sample a rail or images, check the shots.`);
  console.log(` long-run colours (${r.edgesSide}):`, r.edges.longRunColours.join(' '), '| families', r.edges.families.slice(0, 4).map((f) => f.c + ' ' + f.sharePct + '%').join(', '));
  console.log(' boundaries:', b.length, 'hard', b.filter((x) => x.kind === 'hard').length, 'blended', b.filter((x) => x.kind === 'blended').map((x) => x.gapPx).join(','));
  console.log(' persistent:', r.persistentAcross.map((p) => p.el + 'x' + p.steps).join(' ; '));
  console.log(' ambient moving avg/max', r.ambientMovingAvg, r.ambientMovingMax, 'steps w/ ambient', r.stepsWithAmbient, '| style-changed per step avg/max', r.changedPerStepAvg, r.changedPerStepMax, '| motion area avg/max', r.motionAreaAvg, r.motionAreaMax);
  console.log(' DISTINCT moving per step (ambient+scroll-changed):', r.distinctMovingPerStep.join(','), '| ambient avg/max', r.distinctAmbientAvg, r.distinctAmbientMax, '| step-change avg/max', r.distinctStepChangeAvg, r.distinctStepChangeMax);
  console.log(' WAAPI running avg/max', r.animsRunningAvg, r.animsRunningMax, 'loops', r.infiniteLoopsSeen, 'entrance durs', r.waapiDurationsMs.slice(0, 12).join(','), 'feedback durs', r.feedbackDurationsMs.slice(0, 8).join(','), 'eases', r.waapiEasings.join(' | '));
  console.log(' gsap', JSON.stringify(r.gsap), 'ST', JSON.stringify(r.scrollTrigger), 'bundle', JSON.stringify(r.bundleLibs?.hits), 'libs', JSON.stringify(r.libs), r.note || '');
}
