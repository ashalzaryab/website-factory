// Self-check for measure.mjs, analyze.mjs and checks.mjs against one crafted local page. Run: node continuity.test.mjs
// (about a minute). The page: a textured brick backdrop (random brick shades, light mortar) in red, then charcoal,
// then a flat cream, with a fixed [data-through-line] rail over the left gutter. Scroll-triggered reveals run
// 500 ms opacity and transform transitions (entrances) plus three 250 ms background-colour transitions each
// (feedback). Asserts: the left gutter is skipped under the rail, a backdrop run is still found on the brick
// texture, both genuine handovers are still counted, and item 11 catches the 500 ms entrances with
// a median from entrances only, feedback reported apart.
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
// A 512x240 brick tile: 62x22 bricks, 2 px mortar, every brick its own shade (+-18 per channel).
function brick([r, g, b]) {
  let s = "";
  for (let row = 0; row < 10; row++) for (let col = -1; col < 9; col++) {
    const v = () => Math.round((rnd() - 0.5) * 36), c = [r + v(), g + v(), b + v()].map((x) => Math.max(0, Math.min(255, x)));
    s += `<rect x="${col * 64 + (row % 2) * 32}" y="${row * 24}" width="62" height="22" fill="rgb(${c})"/>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="240"><rect width="512" height="240" fill="rgb(${[r + 60, g + 60, b + 60].map((x) => Math.min(255, x))})"/>${s}</svg>`;
  return `url('data:image/svg+xml,${encodeURIComponent(svg)}')`;
}
const reveal = '<div class="reveal"><div class="tint"></div><div class="tint"></div><div class="tint"></div></div>';
const html = `<!doctype html><html><head><style>
body{margin:0}.band{height:2400px;padding-top:300px;box-sizing:border-box}
.reveal{width:420px;margin:0 auto 500px;opacity:0;transform:translateY(30px);transition:opacity 500ms ease-out,transform 500ms ease-out}
.reveal.in{opacity:1;transform:none}.tint{height:60px;margin:8px 0;background:#ddd;transition:background-color 250ms ease}
.reveal.in .tint{background:#bbb}
</style></head><body>
<div data-through-line style="position:fixed;left:0;top:0;width:36px;height:100vh;background:linear-gradient(#f0b000,#00a0f0)"></div>
<section class="band" style="background:${brick([150, 70, 50])}">${reveal.repeat(4)}</section>
<section class="band" style="background:${brick([60, 60, 66])}">${reveal.repeat(4)}</section>
<section class="band" style="height:1500px;background:#efe6d4">${reveal.repeat(2)}</section>
<script>const io=new IntersectionObserver((es)=>es.forEach((e)=>e.isIntersecting&&e.target.classList.add('in')),{rootMargin:'0px 0px -20% 0px'});document.querySelectorAll('.reveal').forEach((r)=>io.observe(r));</script>
</body></html>`;

const srv = http.createServer((q, r) => { r.setHeader("content-type", "text/html"); r.end(html); });
await new Promise((r) => srv.listen(0, "127.0.0.1", r));
const url = `http://127.0.0.1:${srv.address().port}/`;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "continuity-"));
const run = (script, args) => new Promise((res) => { const p = spawn(process.execPath, [path.join(here, script), ...args], { cwd: dir }); let o = ""; p.stdout.on("data", (d) => (o += d)); p.stderr.on("data", (d) => (o += d)); p.on("close", (s) => res({ s, o })); });

let failed = 0; const check = (n, c, info = "") => { if (!c) { failed++; console.log(`FAIL ${n} ${info}`); } else console.log(`ok   ${n}`); };
const m = await run("measure.mjs", ["t", url, dir]);
check("measure exits 0", m.s === 0, m.o);
// Synthetic measure output "syn" (no browser): a flat backdrop with +-6 grain and one genuine but soft handover,
// a 60 change over a 16 px ramp at y 3000 (each 4 px step about 15, under the new neighbour tolerance of 16, so only
// the 40 px drift rule can catch it). Timings: 500 ms entrances outnumbered by 200 ms colour feedback, plus one
// 600 ms background transition (out of the 100 to 400 feedback band).
const colourAt = (y) => { const v = y < 3000 ? 200 : y >= 3016 ? 180 : 200 - (20 * (y - 3000)) / 16; return [0, 1, 2].map(() => Math.round(v + (rnd() - 0.5) * 12)); };
const T = (id, dur, props) => ({ id, type: "CSSTransition", dur, ease: "ease-out", iter: 1, prop: props[0], props });
const synSteps = [];
for (let s = 0, y = 0; y <= 5100; s++, y += 450) {
  const col = () => Array.from({ length: 113 }, (_, k) => colourAt(y + 450 + k * 4));
  synSteps.push({ step: s, scrollY: y, docH: 6000, bodyBg: "rgb(200, 200, 200)", htmlBg: "", centerBg: null, canvasUnder: false, persistent: [], masks: [], throughLine: true, lines: [],
    animsTotal: 0, animsRunning: 0, libs: {}, ambientMoving: { n: 1, distinct: 1, names: [] }, changedSinceLastStep: { n: 2, distinct: 2, names: [] },
    pixels: { left: col(), right: col(), quarter: col(), motionArea: 0.01, maskedShare: 0 },
    timings: s ? [] : [T(1, 500, ["opacity"]), T(2, 500, ["transform"]), T(3, 450, ["opacity"]), ...[4, 5, 6, 7].map((i) => T(i, 200, ["background-color"])), T(8, 600, ["background-color"]), T(1, 500, ["opacity"])] });
}
fs.writeFileSync(path.join(dir, "syn.json"), JSON.stringify({ slug: "syn", url: "synthetic", viewport: [1440, 900], steps: synSteps }));
const a = await run("analyze.mjs", [dir]);
check("analyze exits 0", a.s === 0, a.o);
const row = JSON.parse(fs.readFileSync(path.join(dir, "summary.json"), "utf8")).find((r) => r.slug === "t");
check("left gutter skipped under the through-line rail", row.edgesLeft.runs === 0, JSON.stringify(row.edgesLeft));
check("a stable backdrop run is found on the brick", row.edgesSide !== "none" && row.edges.longRunColours.length > 0, a.o);
const bs = row.edges.boundaries;
check("both genuine handovers counted (red to charcoal, charcoal to cream)", bs.length === 2 && bs.every((b) => b.kind === "hard"), JSON.stringify(bs));
const c = await run("checks.mjs", ["t", dir]);
const l11 = c.o.split("\n").find((l) => /^\S+\s+11 /.test(l)) || "";
check("item 11 passes on entrances only", /^PASS/.test(l11), l11);
check("item 11 caught the 500 ms entrances", /median 500 /.test(l11), l11);
check("item 11 reports feedback transitions apart", /feedback [1-9]\d* /.test(l11), l11);
const syn = JSON.parse(fs.readFileSync(path.join(dir, "summary.json"), "utf8")).find((r) => r.slug === "syn");
check("a soft genuine handover on grain is still counted", ["left", "right", "quarter"].every((k) => syn["edges" + k[0].toUpperCase() + k.slice(1)].boundaries.length === 1), JSON.stringify(syn.edges));
// A slow blend: flat 210 with grain, a 600 px ramp to 110 from y 2400, then flat 110 (the old run model merged it).
const blendAt = (y) => { const v = y < 2400 ? 210 : y >= 3000 ? 110 : 210 - (100 * (y - 2400)) / 600; return [0, 1, 2].map(() => Math.round(v + (rnd() - 0.5) * 12)); };
const blendSteps = synSteps.map((st, i) => ({ ...st, pixels: { ...st.pixels, left: Array.from({ length: 113 }, (_, k) => blendAt(st.scrollY + 450 + k * 4)), right: Array.from({ length: 113 }, (_, k) => blendAt(st.scrollY + 450 + k * 4)), quarter: Array.from({ length: 113 }, (_, k) => blendAt(st.scrollY + 450 + k * 4)) } }));
fs.writeFileSync(path.join(dir, "blend.json"), JSON.stringify({ slug: "blend", url: "synthetic", viewport: [1440, 900], steps: blendSteps }));
await run("analyze.mjs", [dir]);
const bl = JSON.parse(fs.readFileSync(path.join(dir, "summary.json"), "utf8")).find((r) => r.slug === "blend");
const bb = bl.edges.boundaries;
check("a slow 600 px blend is counted as one blended handover", bb.length === 1 && bb[0].kind === "blended" && bb[0].gapPx >= 270 && bb[0].gapPx <= 900, JSON.stringify(bb));
const brickAgain = JSON.parse(fs.readFileSync(path.join(dir, "summary.json"), "utf8")).find((r) => r.slug === "t");
check("brick still gives exactly two hard handovers after the blend pass", brickAgain.edges.boundaries.length === 2, JSON.stringify(brickAgain.edges.boundaries));
const cs = await run("checks.mjs", ["syn", dir]);
const s11 = cs.o.split("\n").find((l) => /^\S+\s+11 /.test(l)) || "";
check("item 11 median from entrances only, duplicate id counted once", /^FAIL/.test(s11) && /3 timed entrances/.test(s11) && /median 500 /.test(s11), s11);
check("item 11 fails feedback out of 100 to 400", /feedback 5 .*out of band 600/.test(s11), s11);
srv.close();
console.log(failed ? `${failed} failed (output in ${dir})` : "all passed");
if (!failed) fs.rmSync(dir, { recursive: true, force: true });
process.exit(failed ? 1 : 0);
