// Self-check for premium-metrics.mjs flat-fill measure against three local pages. Run: node premium-metrics.test.mjs [script]
// hthreads: 3 px horizontal stripes (each pixel matches the one to its right, not always the one below).
// vthreads: the same stripes turned vertical. flat: one solid colour. Threads must read below the script's
// own flat threshold (parsed from its output), the flat fill above it. Optional [script] runs another copy.
import { spawn } from "node:child_process";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const script = process.argv[2] ? path.resolve(process.argv[2]) : path.join(path.dirname(fileURLToPath(import.meta.url)), "premium-metrics.mjs");
const page = (bg) => `<!doctype html><html><body style="margin:0"><section id="s" style="height:500px;background:${bg}"><svg width="200" height="200"></svg></section></body></html>`;
const pages = {
  "/hthreads": page("repeating-linear-gradient(to bottom,#c33 0 3px,#36c 3px 6px)"),
  "/vthreads": page("repeating-linear-gradient(to right,#c33 0 3px,#36c 3px 6px)"),
  "/flat": page("#c33"),
  "/bounce": `<!doctype html><body style="margin:0"><button style="transition:transform 300ms cubic-bezier(0.34,1.4,0.5,1)">Go</button></body>`,
};
const srv = http.createServer((q, r) => { r.setHeader("content-type", "text/html"); r.end(pages[q.url] || "nf"); });
await new Promise((r) => srv.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${srv.address().port}`;
const go = (u, ...flags) => new Promise((res) => { const p = spawn(process.execPath, [script, base + u, ...flags]); let o = ""; p.stdout.on("data", (d) => (o += d)); p.stderr.on("data", (d) => (o += d)); p.on("close", () => res(o)); });
const cases = [["/hthreads", "below"], ["/vthreads", "below"], ["/flat", "above"]];
let failed = 0;
for (const [u, want] of cases) {
  const o = await go(u), m = o.match(/section #s.*flat fill ([\d.]+) \(<=([\d.]+)\)/);
  const ok = m && (want === "below" ? Number(m[1]) < Number(m[2]) : Number(m[1]) > Number(m[2]));
  if (ok) console.log(`ok ${u}: flat fill ${m[1]} ${want} ${m[2]}`);
  else { failed++; console.log(`FAIL ${u}: want flat fill ${want} the threshold\n${o}`); }
}
// Overshoot fails by default and is only reported for a playful or children's site (--playful).
{ const strict = await go("/bounce"), play = await go("/bounce", "--playful");
  if (/FAIL overshoot/.test(strict) && !/FAIL overshoot/.test(play) && /note overshoot/.test(play)) console.log("ok /bounce: overshoot fails, reported only with --playful");
  else { failed++; console.log(`FAIL /bounce overshoot handling\n${strict}\n---\n${play}`); } }
srv.close();
console.log(failed ? `${failed} failed` : `all ${cases.length + 1} passed`);
process.exit(failed ? 1 : 0);
