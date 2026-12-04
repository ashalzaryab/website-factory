// Self-check for sanity-gate.mjs against a local stand-in for the Sanity API and a site. Run: node sanity-gate.test.mjs
// A "good" setup must pass; each "bad" variant must fail on the check it breaks.
import { spawn } from "node:child_process";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "sanity-gate.mjs");
const TOKEN = "sk" + "A".repeat(80);
function stand(bad) {
  return http.createServer((req, res) => {
    const u = new URL(req.url, "http://x");
    if (u.pathname.includes("/data/query/") && /^query(404|500)$/.test(bad)) { res.statusCode = Number(bad.slice(5)); return res.end("{}"); }
    if (u.pathname.includes("/data/query/")) { res.setHeader("content-type", "application/json"); return res.end(JSON.stringify({ result: bad === "drafts" ? [{ _id: "drafts.menu" }] : [] })); }
    if (u.pathname.includes("/data/mutate/")) { res.statusCode = bad === "mutate" ? 200 : 401; return res.end("{}"); }
    if (u.pathname === "/api/draft-mode/enable") { res.statusCode = bad === "draft" ? 307 : 401; return res.end("Invalid secret"); }
    if (u.pathname === "/api/revalidate") { res.statusCode = bad === "webhook" ? 200 : bad === "webhook404" ? 404 : 401; return res.end(""); }
    if (u.pathname === "/app.js") return res.end(bad === "token" ? `const t="${TOKEN}"` : "console.log(1)");
    if (bad === "redirect") { res.statusCode = 302; res.setHeader("location", "/elsewhere"); return res.end(); }
    res.setHeader("content-type", "text/html"); res.end('<html><script src="/app.js"></script></html>');
  });
}
// The third field is the webhook argument list; null means neither flag (must exit 3, not clean).
const W = ["--webhook", "/api/revalidate"];
const cases = [[null, 0, W], ["drafts", 1, W], ["mutate", 1, W], ["draft", 1, W], ["webhook", 1, W], ["token", 1, W], ["query404", 1, W], ["query500", 1, W], ["webhook404", 1, W], ["redirect", 1, W], ["webhook", 0, ["--no-webhook"]], [null, 3, []]];
let failed = 0;
for (const [bad, want, hookArgs] of cases) {
  const srv = stand(bad); await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  // Non-blocking: the stand-in server runs in this process and must keep answering while the gate runs.
  const r = await new Promise((resolve) => {
    const p = spawn(process.execPath, [script, base, "abc123", "production", ...hookArgs], { env: { ...process.env, SANITY_API_HOST: base } });
    let stdout = ""; p.stdout.on("data", (d) => (stdout += d)); p.on("close", (status) => resolve({ status, stdout }));
  });
  srv.close();
  if (r.status !== want) { failed++; console.log(`FAIL ${bad || "good"} ${hookArgs.join(" ") || "(no webhook flag)"}: want exit ${want}, got ${r.status}\n${r.stdout}`); }
}
console.log(failed ? `${failed} failed` : `all ${cases.length} passed`);
process.exit(failed ? 1 : 0);
