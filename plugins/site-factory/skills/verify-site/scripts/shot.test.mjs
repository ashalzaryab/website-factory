// Self-check for shot.mjs against a local page. Run: node shot.test.mjs
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "shot.mjs");
const html = '<!doctype html><html><body style="margin:0"><div style="height:2000px;background:linear-gradient(#f00,#00f)"><p id="box" style="width:200px;height:100px;background:#0a0">x</p></div></body></html>';
const srv = http.createServer((q, r) => { if (q.url === "/gone") { r.statusCode = 404; return r.end(); } r.setHeader("content-type", "text/html"); r.end(html); });
await new Promise((r) => srv.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${srv.address().port}/`;
const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "shot-")), "a", "b");
const run = (args) => new Promise((res) => { const p = spawn(process.execPath, [script, ...args]); p.on("close", (s) => res(s)); });
const dim = (f) => { const b = fs.readFileSync(f); return [b.readUInt32BE(16), b.readUInt32BE(20)]; }; // PNG IHDR width, height
let failed = 0; const check = (n, c) => { if (!c) { failed++; console.log(`FAIL ${n}`); } };
check("viewport shot", (await run([base, `${dir}/v.png`, "--width", "800", "--height", "600", "--wait", "100"])) === 0 && dim(`${dir}/v.png`).join() === "800,600");
check("full page", (await run([base, `${dir}/f.png`, "--width", "800", "--full", "--wait", "100"])) === 0 && dim(`${dir}/f.png`)[1] >= 2000);
check("clip crops", (await run([base, `${dir}/c.png`, "--clip", "10,20,300,150", "--wait", "100"])) === 0 && dim(`${dir}/c.png`).join() === "300,150");
check("selector", (await run([base, `${dir}/s.png`, "--selector", "#box", "--wait", "100"])) === 0 && dim(`${dir}/s.png`).join() === "200,100");
check("missing selector exits 1", (await run([base, `${dir}/m.png`, "--selector", "#nope", "--wait", "100"])) === 1);
check("404 exits 1", (await run([base + "gone", `${dir}/g.png`])) === 1);
check("bad args exit 2", (await run([base, `${dir}/x.jpg`])) === 2);
srv.close();
console.log(failed ? `${failed} failed` : "all 7 passed");
process.exit(failed ? 1 : 0);
