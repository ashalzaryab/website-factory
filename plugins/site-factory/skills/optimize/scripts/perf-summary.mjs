// perf-summary.mjs: one line per route for docs/OPTIMIZE.md "Before" and "After", every number the true median
//   across all lhci runs of that route, so the tables agree with the `npm run perf` gate.
// What: reads lhci's filesystem upload (manifest.json plus one Lighthouse JSON per run), groups the runs by URL and
//   prints the median of LCP, TBT, CLS, script KB, total KB, request count and largest image, computed the way lhci's
//   `aggregationMethod: "median"` does (middle value; mean of the two middle values for an even count). It does not
//   use lhci's "representative" run: lhci picks that run by first contentful paint and time to interactive, so its
//   LCP or TBT is often not the median. The LCP element and its subparts come from the run whose LCP is the median.
//   It also prints the TBT spread (min to max) and flags a route as NOISY when max/min exceeds 3 (each end floored
//   at 50 ms).
// When: optimize Phase 0 and Phase 6, after `npm run perf` (optimize measurement.md section 3).
// Inputs: node perf-summary.mjs [reports dir ...]   (default .lighthouseci/reports; give two folders to pool a second
//   5-run set: the median of all 10 runs is then the judgement, and NOISY no longer stops the gate)
// Returns: exit 0 when every route has at least 5 runs and no NOISY TBT; exit 1 when a route has fewer than 5 runs or
//   a NOISY TBT (re-run on a quiet machine before judging, measurement.md section 2); exit 2 on a missing or bad manifest.
// DO NOT USE FOR: the pass or fail verdict itself (that is `npm run perf` exit code), or field data (real users).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const MIN_RUNS = 5;
export const NOISE_RATIO = 3;
// A task under 50 ms adds 0 to TBT, so 0 ms runs are normal; floor both ends at 50 so 0 vs 40 ms is not "infinite spread".
const TBT_FLOOR = 50;

export function median(values) {
  const s = values.slice().sort((a, b) => a - b);
  const i = Math.floor((s.length - 1) / 2);
  return s.length % 2 ? s[i] : (s[i] + s[i + 1]) / 2;
}

function runNumbers(lhr) {
  const a = lhr.audits;
  const rows = a["resource-summary"]?.details?.items ?? [];
  const size = (t) => rows.find((r) => r.resourceType === t)?.transferSize ?? 0;
  const imgs = (a["network-requests"]?.details?.items ?? []).filter((i) => i.resourceType === "Image");
  const big = imgs.slice().sort((x, y) => y.transferSize - x.transferSize)[0];
  const lcpDetails = a["lcp-breakdown-insight"]?.details?.items ?? [];
  const node = lcpDetails.find((i) => i.type === "node");
  const parts = lcpDetails.find((i) => i.type === "table")?.items ?? [];
  // A missing or non-numeric metric would print NaN and compare false, so a gate could pass on nothing.
  const num = (id) => { const v = a[id]?.numericValue; if (!Number.isFinite(v)) throw new Error(`report has no numeric ${id}`); return v; };
  return {
    lcp: num("largest-contentful-paint"),
    tbt: num("total-blocking-time"),
    cls: num("cumulative-layout-shift"),
    js: size("script"),
    total: size("total"),
    requests: rows.find((r) => r.resourceType === "total")?.requestCount ?? 0,
    image: big ? big.transferSize : 0,
    imageUrl: big ? big.url : "none",
    lcpElement: node?.selector ?? "not reported",
    lcpParts: parts.map((p) => `${p.subpart} ${Math.round(p.duration)} ms`).join(", "),
  };
}

export function summarise(url, lhrs) {
  const runs = lhrs.map(runNumbers);
  const m = (k) => median(runs.map((r) => r[k]));
  const lcp = m("lcp");
  // the run nearest the median LCP describes the element (exact for an odd run count)
  const lcpRun = runs.slice().sort((x, y) => Math.abs(x.lcp - lcp) - Math.abs(y.lcp - lcp))[0];
  const image = m("image");
  const imageRun = runs.slice().sort((x, y) => Math.abs(x.image - image) - Math.abs(y.image - image))[0];
  const tbts = runs.map((r) => r.tbt);
  const tbtMin = Math.min(...tbts), tbtMax = Math.max(...tbts);
  const ratio = Math.max(tbtMax, TBT_FLOOR) / Math.max(tbtMin, TBT_FLOOR);
  return {
    url, n: runs.length, lcp, tbt: m("tbt"), cls: m("cls"), js: m("js"), total: m("total"), requests: m("requests"),
    image, imageUrl: image ? imageRun.imageUrl : "none", lcpElement: lcpRun.lcpElement, lcpParts: lcpRun.lcpParts,
    tbtMin, tbtMax, ratio, noisy: ratio > NOISE_RATIO, fewRuns: runs.length < MIN_RUNS,
  };
}

export function format(s) {
  const kb = (b) => Math.round(b / 1024);
  return [
    s.url, `median of ${s.n}`, `LCP ${Math.round(s.lcp)} ms`,
    `TBT ${Math.round(s.tbt)} ms (spread ${Math.round(s.tbtMin)} to ${Math.round(s.tbtMax)} ms, ${s.ratio.toFixed(1)}x${s.noisy ? ", NOISY: re-run on a quiet machine before judging" : ""})`,
    `CLS ${s.cls.toFixed(3)}`, `JS ${kb(s.js)} KB`, `total ${kb(s.total)} KB`, `requests ${s.requests}`,
    `largest image ${s.image ? kb(s.image) + " KB " + s.imageUrl : "none"}`,
    `LCP element ${s.lcpElement}${s.lcpParts ? ` (${s.lcpParts})` : ""}`,
    ...(s.fewRuns ? [`ONLY ${s.n} RUNS: set numberOfRuns to ${MIN_RUNS} and re-run`] : []),
  ].join(" | ");
}

export function main(dirs) {
  // Several report folders are pooled: when one 5-run set fails TBT or is NOISY, a second set is
  // uploaded to its own folder and the gate is judged on the median of all 10 runs.
  const byUrl = new Map();
  for (const dir of [].concat(dirs)) {
    const manifestPath = path.join(dir, "manifest.json");
    let manifest;
    try { manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8")); } catch (e) {
      console.error(`perf-summary: cannot read ${manifestPath} (${e.message}). Run \`npm run perf\` first, with upload target "filesystem".`);
      return 2;
    }
    if (!Array.isArray(manifest) || !manifest.length) { console.error(`perf-summary: ${manifestPath} lists no runs`); return 2; }
    for (const entry of manifest) {
      const p = path.isAbsolute(entry.jsonPath) ? entry.jsonPath : path.join(dir, entry.jsonPath);
      if (!byUrl.has(entry.url)) byUrl.set(entry.url, []);
      try { byUrl.get(entry.url).push(JSON.parse(fs.readFileSync(p, "utf8"))); }
      catch (e) { console.error(`perf-summary: cannot read report ${p} (${e.message})`); return 2; }
    }
  }
  let bad = 0;
  for (const [url, lhrs] of byUrl) {
    let s; try { s = summarise(url, lhrs); } catch (e) { console.error(`perf-summary: ${url}: ${e.message}`); return 2; }
    console.log(format(s));
    // Pooled to 10 or more runs, the median is the judgement; NOISY is then reported but does not stop the gate.
    if ((s.noisy && lhrs.length < 2 * MIN_RUNS) || s.fewRuns) bad++;
  }
  if (bad) console.log(`\n${bad} route(s) NOISY or under ${MIN_RUNS} runs: do not judge TBT from this run (optimize measurement.md section 2).`);
  return bad ? 1 : 0;
}

// realpath on both sides: run through a symlink, argv[1] is the link while import.meta.url is the real file
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  process.exit(main(process.argv.slice(2).length ? process.argv.slice(2) : ".lighthouseci/reports"));
}
