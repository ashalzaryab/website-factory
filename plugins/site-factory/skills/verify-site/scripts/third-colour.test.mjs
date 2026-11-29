// Self-check for third-colour.mjs element counting. Run: node third-colour.test.mjs
// Page: three blue stickers fully on the first screen and three more whose tops show 12 px above the fold edge.
import { spawn } from "node:child_process";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "third-colour.mjs");
const box = (top, left) => `<div style="position:absolute;top:${top}px;left:${left}px;width:120px;height:60px;background:#1f5fd1"></div>`;
const html = `<!doctype html><html><body style="margin:0;background:#f4efe6"><section style="position:relative;height:2400px">${[200, 400, 600].map((t, i) => box(t, 100 + i * 200)).join("")}${[888, 888, 888].map((t, i) => box(t, 800 + i * 160)).join("")}</section></body></html>`;
const srv = http.createServer((q, r) => { r.setHeader("content-type", "text/html"); r.end(html); });
await new Promise((r) => srv.listen(0, "127.0.0.1", r));
const out = await new Promise((res) => { const p = spawn(process.execPath, [script, `http://127.0.0.1:${srv.address().port}/`, "#1f5fd1"]); let o = ""; p.stdout.on("data", (d) => (o += d)); p.on("close", () => res(o)); });
srv.close();
const first = out.split("\n").find((l) => /\by=0\b/.test(l) && /step 1\//.test(l)) || "";
const n = Number((first.match(/(\d+) el\b/) || [])[1]);
const ok = n === 3;
console.log(ok ? "all 1 passed" : `FAIL slivers at the fold counted: first screen shows ${n} elements, want 3\n${out.split("\n").slice(0, 6).join("\n")}`);
process.exit(ok ? 0 : 1);
