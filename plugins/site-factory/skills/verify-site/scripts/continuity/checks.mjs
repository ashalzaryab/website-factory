// checks.mjs: prints the continuity checklist (build-site references/continuity.md section 7) as PASS, FAIL or MANUAL.
// What: reads <dir>/summary.json from analyze.mjs plus the raw <slug>.json and <slug>-reduced.json from measure.mjs,
//   and judges the items those numbers can decide. An item whose measured part passes but which also needs an eye
//   (shots, code review, another script) prints MANUAL with the measured numbers, never PASS. A measured part that
//   breaks its rule prints FAIL.
// When: verify-site gate 3 continuity, after measure.mjs (normal and REDUCE=1) and analyze.mjs.
// Inputs: node checks.mjs <slug> [dir=./continuity-out]
// Returns: one line per item (1 to 13 and 4b) and <dir>/<slug>-checks.json; exit 1 if any item FAILs, 2 on bad
//   arguments or no usable summary row, 0 otherwise (MANUAL items still have to be judged and written down by the reviewer).
// DO NOT USE FOR: the runway check (runway.mjs), contrast (pixel-contrast.mjs), the attention colour
//   (third-colour.mjs) or performance (the verify-site performance run): those items print MANUAL here.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const [slug, dirArg] = process.argv.slice(2);
if (!slug) { console.error('usage: node checks.mjs <slug> [dir=./continuity-out]'); process.exit(2); }
const DIR = resolve(dirArg || 'continuity-out');
const summary = JSON.parse(readFileSync(join(DIR, 'summary.json'), 'utf8'));
const n = summary.find((r) => r.slug === slug), rm = summary.find((r) => r.slug === slug + '-reduced');
if (!n || n.error) { console.error(`no usable summary row for ${slug} in ${DIR} (run measure.mjs then analyze.mjs)`); process.exit(2); }
const raw = JSON.parse(readFileSync(join(DIR, slug + '.json'), 'utf8'));
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? (s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : 0; };
const res = [];
const isLoop = (t) => t.iter === Infinity || t.iter === null; // JSON turns Infinity into null
// A settling cycle repeats a few times then rests (build-site motion.md "Reduced motion and the 5 second rule", item 3): ambient motion, not an entrance.
const isCycle = (t) => !isLoop(t) && typeof t.iter === "number" && t.iter > 1;
const item = (id, status, detail) => res.push({ id, status, detail });
// Item 11 counts entrance motion only, so a hover or state colour transition caught by chance cannot pull the median
// or flip the item on identical code. Feedback = every animated property is a colour, background, border, outline
// or shadow. Output from before measure.mjs recorded props has only CSS animation names: counted as entrances.
const ENTRANCE = /^(opacity|transform|translate|scale|rotate|clip-path|stroke-dashoffset)$/;
const FEEDBACK = /^(color|background(-[a-z]+)?|border(-[a-z]+)*|outline(-[a-z]+)?|box-shadow|text-decoration-color|fill|stroke)$/;
const propsOf = (t) => (t.props?.length ? t.props : t.type === 'CSSTransition' && t.prop ? [t.prop] : null);
const isEntrance = (t) => { const p = propsOf(t); return !p || p.some((x) => ENTRANCE.test(x)); };
const isFeedback = (t) => { const p = propsOf(t); return !!p && p.every((x) => FEEDBACK.test(x)); };
// The same animation seen on two steps counts once (measure.mjs gives each Animation an id).
const once = (ts) => { const seen = new Set(); return ts.filter((t) => t.id === undefined || (!seen.has(t.id) && seen.add(t.id))); };

// 1 to 3: backdrop strip from the side analyze.mjs chose.
const e = n.edges, vps = n.viewports;
if (n.virtualScroll || n.edgesSide === 'none' || !e.longRunColours.length) {
  for (const id of ['1', '2', '3']) item(id, 'MANUAL', 'no stable backdrop run measured (textured backdrop or content in every gutter): judge from the shots');
} else {
  const base = e.families[0]?.sharePct ?? 0, fams = (e.longRunFamilies || e.longRunColours).length;
  item('1', fams <= 3 && base >= 60 ? 'PASS' : 'FAIL', `${fams} long-run colour families (<=3: ${(e.longRunFamilies || e.longRunColours).join(' ')}), base ${e.families[0]?.c} covers ${base}% of the strip (>=60), side ${n.edgesSide}`);
  const rate = +(e.boundaries.length / vps).toFixed(2);
  item('2', rate <= 0.4 ? 'PASS' : 'FAIL', `${e.boundaries.length} boundaries over ${vps} vh = ${rate} per viewport (<=0.4)${rate > 0.4 ? '; image edges may be counted, check the shots before fixing' : ''}`);
  const hard = e.boundaries.filter((b) => b.kind === 'hard'), soft = e.boundaries.filter((b) => b.kind !== 'hard');
  const badGap = soft.filter((b) => b.gapPx < 270 || b.gapPx > 900);
  const d3 = `hard ${hard.length} (<=2), blended gaps ${soft.map((b) => b.gapPx).join(',') || 'none'} (270 to 900)`;
  item('3', badGap.length || hard.length > 2 ? 'FAIL' : hard.length ? 'MANUAL' : 'PASS', hard.length && !badGap.length && hard.length <= 2 ? `${d3}; confirm each hard edge sits inside a mask or pin transition` : d3);
}
item('4', 'MANUAL', 'boxed sections: DOM query in review (no opaque full-width section of 50 vh unlike the backdrop, at most 2 accent bands)');
item('4b', 'MANUAL', 'runway: run verify-site/scripts/runway.mjs <url>');
item('5', 'MANUAL', 'ink across handovers: run verify-site/scripts/pixel-contrast.mjs <url> at the start, middle and end of each handover');

// 6: through-line candidate on 70% of steps (fixed or sticky non-header element, or [data-through-line]).
const W = raw.viewport[0], steps = raw.steps;
const isHeader = (p) => /^header\b/.test(p.n) || (p.w >= 0.9 * W && p.y <= 10 && p.h <= 160);
const seen = {};
steps.forEach((s) => new Set(s.persistent.filter((p) => !isHeader(p)).map((p) => p.n)).forEach((k) => (seen[k] = (seen[k] || 0) + 1)));
const tl = steps.filter((s) => s.throughLine).length;
const cands = Object.entries(seen).filter(([, c]) => c >= 0.7 * steps.length).map(([k, c]) => `${k} ${c}/${steps.length}`);
if (tl >= 0.7 * steps.length) cands.push(`[data-through-line] ${tl}/${steps.length}`);
item('6', cands.length ? 'MANUAL' : 'FAIL', cands.length ? `candidates: ${cands.slice(0, 4).join('; ')}; confirm in the shots that it visibly changes at every chapter` : `no non-header fixed, sticky or [data-through-line] element on 70% of ${steps.length} steps (a page-height SVG through-line needs data-through-line)`);

// 7 and 8: alive steps and density.
const mv = n.distinctMovingPerStep;
const alive = steps.map((s, i) => mv[i] > 0 || s.pixels.motionArea > 0.005);
let twoDead = false; for (let i = 1; i < alive.length; i++) if (!alive[i] && !alive[i - 1]) twoDead = true;
const share = alive.filter(Boolean).length / alive.length;
item('7', share >= 0.85 && !twoDead ? 'PASS' : 'FAIL', `${alive.filter(Boolean).length}/${alive.length} steps alive (>=85%), two dead in a row: ${twoDead}`);
const loopsPerStep = steps.map((s) => (s.timings || []).filter(isLoop).length);
const m8 = med(mv), maxLoops = Math.max(...loopsPerStep);
item('8', m8 >= 2 && m8 <= 6 && maxLoops === 0 ? 'MANUAL' : 'FAIL', `median distinct moving ${m8} (2 to 6: from scroll-linked and triggered motion, R6), endless loops on one step ${maxLoops} (0: they must settle within 5 s, build-site motion.md "Reduced motion and the 5 second rule", item 3; the one video is a <video> and not counted)${m8 >= 2 && m8 <= 6 && maxLoops === 0 ? '; stagger groups (<=12) need code review' : ''}`);

// 9: still-frame ceiling, video and [data-showcase] masked by measure.mjs.
const areas = steps.map((s) => +(s.pixels.motionArea * 100).toFixed(2)), over = areas.map((a, i) => [i, a]).filter(([, a]) => a > 15);
const masked = steps.some((s) => s.pixels.maskedShare !== undefined);
item('9', over.length ? 'FAIL' : 'MANUAL', `max still-frame motion ${Math.max(...areas)}% (<=15)${over.length ? ', over on steps ' + over.map(([i, a]) => `${i}:${a}%`).join(',') : ''}, median ${med(areas)}% (0.2% floor advisory)${masked ? '' : ', WARNING: old measure output, video not masked'}; confirm nothing moves beside body copy in the shots`);
item('10', 'MANUAL', 'attention colour: run verify-site/scripts/third-colour.mjs <url> <accent colour> and judge from its per-step lines (present on 80% of steps, at most 10% on any step, one beat per chapter, largest area on the arrival object just before the final CTA); its own PASS or FAIL line is the third-colour gate, not this item');

// 11: timing from WAAPI; GSAP tweens need code review. Entrances set the range and median; feedback transitions
// (colour, background, border, shadow) are reported apart, band 150 to 300 ms, failing only outside 100 to 400.
const seenT = once(steps.flatMap((s) => s.timings || []));
const timed = seenT.filter((t) => typeof t.dur === 'number' && t.dur > 0 && !isLoop(t) && !isCycle(t));
const fin = timed.filter(isEntrance), fb = timed.filter(isFeedback), other = timed.filter((t) => !isEntrance(t) && !isFeedback(t));
const fbDurs = fb.map((t) => t.dur), fbBad = fbDurs.filter((d) => d < 100 || d > 400);
const cycles = seenT.filter((t) => isCycle(t) && typeof t.dur === 'number');
const longCycles = [...new Set(cycles.filter((t) => t.dur * t.iter > 5000).map((t) => `${t.prop || t.type} ${t.dur}ms x${t.iter}`))];
const loops = seenT.filter((t) => isLoop(t) && typeof t.dur === 'number');
const durs = fin.map((t) => t.dur), md = med(durs);
const bad11 = durs.some((d) => d < 150 || d > 1400) || (durs.length && (md < 400 || md > 700)) || loops.some((t) => t.dur < 4000) || fin.some((t) => t.ease === 'linear') || longCycles.length > 0 || fbBad.length > 0;
const d11 = `${durs.length} timed entrances, range ${durs.length ? Math.min(...durs) + ' to ' + Math.max(...durs) : 'n/a'} ms (150 to 1400), median ${md} (400 to 700), loops under 4 s ${loops.filter((t) => t.dur < 4000).length}, linear on entrances ${fin.filter((t) => t.ease === 'linear').length}, settling cycles ${new Set(cycles.map((t) => t.prop || t.type)).size} (each done within 5 s; over: ${longCycles.join(', ') || 'none'}), feedback ${fbDurs.length} (colour, background, border, shadow; band 150 to 300, fail outside 100 to 400): ${fbDurs.length ? Math.min(...fbDurs) + ' to ' + Math.max(...fbDurs) + ' ms' : 'none'}${fbBad.length ? ', out of band ' + [...new Set(fbBad)].join(',') : ''}${other.length ? `, other properties ${other.length} not judged (${[...new Set(other.flatMap((t) => propsOf(t)))].slice(0, 4).join(' ')})` : ''}`;
item('11', bad11 ? 'FAIL' : !durs.length || n.gsap ? 'MANUAL' : 'PASS', d11 + (n.gsap ? '; GSAP tweens need code review' : !durs.length ? '; nothing timed was caught running, review the code' : ''));

// 12: reduced run.
if (!rm) item('12', 'MANUAL', `no ${slug}-reduced run: REDUCE=1 node measure.mjs ${slug} <url> then analyze.mjs`);
else {
  const amb = rm.distinctAmbientMax, lost = e.boundaries?.length > 0 && rm.edges?.runs > 0 && rm.edges.boundaries.length === 0;
  item('12', amb > 0 || lost ? 'FAIL' : 'MANUAL', `reduced: ambient moving max ${amb} (0), handovers ${rm.edges?.boundaries.length ?? 'n/a'} vs ${e.boundaries?.length ?? 'n/a'} normal${amb > 0 || lost ? '' : '; confirm text opacity 1 and the through-line complete in the reduced shots'}`);
}
item('13', 'MANUAL', 'performance: CLS, p95 frame time and animated properties come from the verify-site performance run');

const order = ['1', '2', '3', '4', '4b', '5', '6', '7', '8', '9', '10', '11', '12', '13'];
res.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
for (const r of res) console.log(`${r.status.padEnd(6)} ${r.id.padEnd(3)} ${r.detail}`);
const c = (s) => res.filter((r) => r.status === s).length;
console.log(`\n${c('FAIL') ? 'FAIL' : 'NO FAIL'}: ${c('PASS')} pass, ${c('FAIL')} fail, ${c('MANUAL')} manual (manual items must be judged and written down)`);
writeFileSync(join(DIR, slug + '-checks.json'), JSON.stringify(res, null, 1));
if (!existsSync(join(DIR, slug + '-reduced.json'))) console.log('note: reduced run missing, item 12 not measured');
process.exit(c('FAIL') ? 1 : 0);
