// Self-check for perf-summary.mjs on planted lhci reports. Run: node perf-summary.test.mjs  (exits 1 on any failure)
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { median } from "./perf-summary.mjs";

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "perf-summary.mjs");
let failed = 0, total = 0;
const check = (name, ok) => { total++; if (!ok) { failed++; console.log(`FAIL ${name}`); } else console.log(`ok   ${name}`); };

const lhr = ({ lcp, tbt, cls = 0, js = 100 * 1024, img = 50 * 1024, sel = "p.hero" }) => ({
  audits: {
    "largest-contentful-paint": { numericValue: lcp }, "total-blocking-time": { numericValue: tbt },
    "cumulative-layout-shift": { numericValue: cls },
    "resource-summary": { details: { items: [{ resourceType: "script", transferSize: js }, { resourceType: "total", transferSize: js + img, requestCount: 10 }] } },
    "network-requests": { details: { items: [{ resourceType: "Image", transferSize: img, url: "/hero.avif" }] } },
    "lcp-breakdown-insight": { details: { items: [{ type: "table", items: [{ subpart: "elementRenderDelay", duration: 2500 }] }, { type: "node", selector: sel }] } },
  },
});
const plant = (runs) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ps-"));
  const manifest = runs.map(([url, data, rep], i) => {
    const jsonPath = path.join(dir, `r${i}.json`);
    fs.writeFileSync(jsonPath, JSON.stringify(lhr(data)));
    return { url, isRepresentativeRun: !!rep, jsonPath };
  });
  fs.writeFileSync(path.join(dir, "manifest.json"), JSON.stringify(manifest));
  return dir;
};
const run = (dir) => spawnSync(process.execPath, [script, dir], { encoding: "utf8" });

// Pooling: a NOISY 5-run set fails alone; pooled with a second steady set, the median of 10 is judged.
{
  const noisy = plant([20, 400, 30, 380, 25].map((tbt) => ["http://p/", { lcp: 900, tbt }]));
  const steady = plant([20, 22, 25, 30, 21].map((tbt) => ["http://p/", { lcp: 900, tbt }]));
  check("noisy set alone exits 1", run(noisy).status === 1);
  const pooled = spawnSync(process.execPath, [script, noisy, steady], { encoding: "utf8" });
  check("pooled with a second set exits 0", pooled.status === 0);
  check("pooled line reports median of 10", /median of 10/.test(pooled.stdout));
}
check("median odd", median([5, 1, 3]) === 3);
check("median even matches lhci (mean of middle two)", median([4, 1, 3, 2]) === 2.5);

// The representative run (flagged) has LCP 900 and TBT 600; the true medians across 5 runs are 1200 and 110.
const a = run(plant([
  ["http://x/", { lcp: 900, tbt: 600, sel: "p.wrong" }, true],
  ["http://x/", { lcp: 1100, tbt: 90 }], ["http://x/", { lcp: 1200, tbt: 100, sel: "img.hero" }],
  ["http://x/", { lcp: 1300, tbt: 110 }], ["http://x/", { lcp: 1400, tbt: 120 }],
]));
check("true median LCP, not the representative run", a.stdout.includes("LCP 1200 ms") && !a.stdout.includes("LCP 900 ms"));
check("true median TBT", a.stdout.includes("TBT 110 ms"));
check("says median of 5", a.stdout.includes("median of 5"));
check("LCP element from the median-LCP run", a.stdout.includes("LCP element img.hero (elementRenderDelay 2500 ms)"));
check("600/90 spread flagged NOISY, exit 1", a.stdout.includes("NOISY") && a.status === 1);

const b = run(plant([0, 1, 2, 3, 4].map((i) => ["http://x/menu", { lcp: 1000 + i, tbt: [0, 20, 40, 30, 10][i] }])));
check("quiet 5 runs (0 to 40 ms) exit 0, no NOISY", b.status === 0 && !b.stdout.includes("NOISY"));
check("spread printed", b.stdout.includes("spread 0 to 40 ms"));

const c = run(plant([0, 1, 2].map((i) => ["http://x/", { lcp: 1000, tbt: 50 }])));
check("3 runs flagged and exit 1", c.status === 1 && c.stdout.includes("ONLY 3 RUNS"));

const d = run(path.join(os.tmpdir(), "no-such-perf-dir-" + process.pid));
check("missing manifest exit 2", d.status === 2);

// Run through a symlink (a plugin cache or a linked checkout): the CLI must still run, not exit 0 silently.
{
  const link = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "ps-link-")), "perf-summary.mjs");
  fs.symlinkSync(script, link);
  const e = spawnSync(process.execPath, [link, path.join(os.tmpdir(), "no-such-perf-dir-" + process.pid)], { encoding: "utf8" });
  check("symlinked script still runs (missing manifest exit 2)", e.status === 2);
}

// A report with no numeric metric is refused (exit 2), never printed as NaN and passed.
{
  const blank = plant([1, 2, 3, 4, 5].map(() => ["http://p/", { lcp: 900, tbt: undefined }]));
  const r = run(blank);
  check("missing TBT value exits 2, no NaN", r.status === 2 && !/NaN/.test(r.stdout + r.stderr));
  const broken = plant([["http://p/", { lcp: 900, tbt: 20 }]]);
  fs.writeFileSync(path.join(broken, "r0.json"), "{not json");
  check("unreadable report exits 2", run(broken).status === 2);
}

console.log(`\n${total - failed}/${total} passed`);
process.exit(failed ? 1 : 0);
