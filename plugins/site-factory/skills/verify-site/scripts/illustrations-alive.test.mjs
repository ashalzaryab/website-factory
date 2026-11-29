// Self-check for illustrations-alive.mjs against two local pages. Run: node illustrations-alive.test.mjs (about 30 s)
// ok: one moving 200px SVG (counted, passes), plus things that are not drawings and must be skipped: a still SVG
//   marked data-decorative, a still canvas inside a data-decorative wrapper, a still page-height SVG marked
//   data-through-line, and a still 100px stamp rotated 45 degrees (its rotated box is 141px, its own size 100px).
// still: one still, unmarked 200px SVG, which must fail.
import { spawn } from "node:child_process";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "illustrations-alive.mjs");
const svg = (attrs, inner = '<circle cx="50" cy="50" r="40" fill="#c33"/>') => `<svg ${attrs} viewBox="0 0 100 100">${inner}</svg>`;
const page = (body) => `<!doctype html><html><head><style>@keyframes m{to{transform:translateX(30px)}}.mv circle{animation:m 1s infinite alternate}section{height:600px}</style></head><body style="margin:0">${body}</body></html>`;
const pages = {
  "/ok": page(`<section>${svg('class="mv" width="200" height="200"')}</section>
<section>${svg('data-decorative width="200" height="200"')}</section>
<section><div data-decorative><canvas width="200" height="200"></canvas></div></section>
<section>${svg('width="100" height="100" style="transform:rotate(45deg);margin:40px"')}</section>
<svg data-through-line width="60" height="2400" style="position:absolute;top:0;left:0"><line x1="30" y1="0" x2="30" y2="2400" stroke="#000" stroke-width="4"/></svg>`),
  "/still": page(`<section>${svg('width="200" height="200"')}</section>`),
};
const srv = http.createServer((q, r) => { r.setHeader("content-type", "text/html"); r.end(pages[q.url] || "nf"); });
await new Promise((r) => srv.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${srv.address().port}`;
const go = (u) => new Promise((res) => { const p = spawn(process.execPath, [script, base + u]); let o = ""; p.stdout.on("data", (d) => (o += d)); p.stderr.on("data", (d) => (o += d)); p.on("close", (s) => res({ s, o })); });
let failed = 0; const check = (n, c, o) => { if (!c) { failed++; console.log(`FAIL ${n}\n${o}`); } else console.log(`ok   ${n}`); };
const ok = await go("/ok");
check("/ok exits 0 and measures exactly the one real drawing", ok.s === 0 && (ok.o.match(/#\d+/g) || []).length === 1 && /moves/.test(ok.o), ok.o);
const still = await go("/still");
check("/still exits 1", still.s === 1 && /STILL \/ no-reaction/.test(still.o), still.o);
srv.close();
console.log(failed ? `${failed} failed` : "all 2 passed");
process.exit(failed ? 1 : 0);
