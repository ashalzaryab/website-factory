// Self-check for pause-check.mjs against three local pages. Run: node pause-check.test.mjs (about a minute)
// settles: a 2 s animation that stops, plus a looping box standing in for the one video with its own button.
// loops: an animation that never stops. pill: settles, but carries a fixed "Pause motion" button.
// nosection: no <section> at all, so nothing is measured and the run must fail, not pass.
import { spawn } from "node:child_process";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "pause-check.mjs");
const css = "<style>@keyframes s{to{transform:translateX(300px)}}.a{width:120px;height:120px;background:#c33}section{height:700px}</style>";
const page = (body) => `<!doctype html><html><head>${css}</head><body>${body}</body></html>`;
const pages = {
  "/settles": page('<section><div class="a" style="animation:s 2s forwards"></div></section><section><figure><div class="vid a" style="animation:s 1s infinite alternate"></div><button>Pause</button></figure></section>'),
  "/loops": page('<section><div class="a" style="animation:s 1s infinite alternate"></div></section>'),
  "/nosection": page('<div class="a" style="animation:s 2s forwards"></div>'),
  "/pill": page('<section><div class="a" style="animation:s 2s forwards"></div></section><button style="position:fixed;bottom:0;right:0">Pause motion</button>'),
};
const srv = http.createServer((q, r) => { r.setHeader("content-type", "text/html"); r.end(pages[q.url] || "nf"); });
await new Promise((r) => srv.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${srv.address().port}`;
const go = (args) => new Promise((res) => { const p = spawn(process.execPath, [script, ...args]); let o = ""; p.stdout.on("data", (d) => (o += d)); p.on("close", (s) => res({ s, o })); });
const cases = [[["/settles", "--video", ".vid"], 0], [["/loops"], 1], [["/pill"], 1], [["/settles"], 1], [["/nosection"], 1]];
let failed = 0;
for (const [[u, ...rest], want] of cases) {
  const r = await go([base + u, ...rest]);
  if (r.s !== want) { failed++; console.log(`FAIL ${u} ${rest.join(" ")}: want ${want} got ${r.s}\n${r.o}`); }
}
srv.close();
console.log(failed ? `${failed} failed` : `all ${cases.length} passed`);
process.exit(failed ? 1 : 0);
