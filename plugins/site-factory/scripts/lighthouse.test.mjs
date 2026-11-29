// Self-check for lighthouse.mjs default reports against a local page. Run: node lighthouse.test.mjs (about a minute)
// Without --output it must write a JSON and an HTML report into docs/verify/<today>/lighthouse/ under the current
// folder, nothing else at that folder's root, and print LCP, TBT and CLS values.
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "lighthouse.mjs");
const html = '<!doctype html><html lang="en"><head><title>t</title><meta name="viewport" content="width=device-width"></head><body><h1>Hello</h1><p>A tiny page.</p></body></html>';
const srv = http.createServer((q, r) => { r.setHeader("content-type", "text/html"); r.end(html); });
await new Promise((r) => srv.listen(0, "127.0.0.1", r));
const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "lighthouse-"));
const run = () => new Promise((res) => {
  const p = spawn(process.execPath, [script, `http://127.0.0.1:${srv.address().port}/`, "--only-categories=performance", "--quiet"], { cwd });
  let o = "", e = ""; p.stdout.on("data", (d) => (o += d)); p.stderr.on("data", (d) => (e += d));
  const t = setTimeout(() => p.kill(), 240000); // generous: a cold Lighthouse run can take a minute or more
  p.on("close", (s) => { clearTimeout(t); res({ s, o, e }); });
});
const r = await run();
srv.close();
// shortcut: today's date is read after the run, so a run that crosses midnight fails; rerun if so.
const now = new Date(), pad = (n) => String(n).padStart(2, "0");
const dir = path.join(cwd, "docs", "verify", `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`, "lighthouse");
const files = fs.existsSync(dir) ? fs.readdirSync(dir) : [];
let failed = 0; const check = (n, c) => { if (c) console.log(`ok ${n}`); else { failed++; console.log(`FAIL ${n}`); } };
check("exit 0", r.s === 0);
check("JSON report in docs/verify/<today>/lighthouse/", files.some((f) => f.endsWith(".report.json")));
check("HTML report in docs/verify/<today>/lighthouse/", files.some((f) => f.endsWith(".report.html")));
check("nothing else at the folder root", fs.readdirSync(cwd).join() === "docs");
check("prints LCP, TBT and CLS values", /LCP \d+ ms, TBT \d+ ms, CLS \d+\.\d{3}/.test(r.o));
if (failed) console.log(`--- stdout\n${r.o}\n--- stderr\n${r.e.slice(-3000)}\n--- root: ${fs.readdirSync(cwd).join(", ")}; report folder: ${files.join(", ")}`);
fs.rmSync(cwd, { recursive: true, force: true });
console.log(failed ? `${failed} failed` : "all 5 passed");
process.exit(failed ? 1 : 0);
