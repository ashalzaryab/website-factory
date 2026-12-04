// Self-check for accounts-gate.mjs host rules. Run: node accounts-gate.test.mjs  (no real network: local closed ports
// and the reserved .test domain only)
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "accounts-gate.mjs");
const site = fs.mkdtempSync(path.join(os.tmpdir(), "ag-"));
// A port nothing listens on, so a local run fails fast at the network (exit 1), past the host checks (exit 2).
const port = await new Promise((r) => { const s = net.createServer().listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => r(p)); }); });
const local = `http://127.0.0.1:${port}`;
const run = (cfg, extra = []) => {
  fs.writeFileSync(path.join(site, "gate.json"), JSON.stringify({ roles: {}, forbidden: [{ role: "anonymous", method: "GET", path: "/api/x" }], ...cfg }));
  return spawnSync(process.execPath, [script, site, "--config", "gate.json", "--only", "20", ...extra], { encoding: "utf8", timeout: 30000 });
};
let failed = 0, total = 0;
const expect = (name, got, want) => { total++; if (got !== want) { failed++; console.log(`FAIL ${name}: want ${want} got ${got}`); } };

expect("production host refused", run({ baseUrl: "https://prod.example.invalid" }).status, 2);
expect("private address refused", run({ baseUrl: "http://10.0.0.5:3000" }).status, 2);
expect("--base cannot widen it", run({ baseUrl: local }, ["--base", "https://shop.example.invalid"]).status, 2);
expect("--allow-host must match exactly", run({ baseUrl: "https://preview.example.test" }, ["--allow-host", "example.test"]).status, 2);
expect("--allow-host without a value", run({ baseUrl: "https://preview.example.test" }, ["--allow-host"]).status, 2);
expect("non-http base refused", run({ baseUrl: "file:///etc/passwd" }).status, 2);
expect("a config path naming another host is refused", run({ baseUrl: local, forbidden: [{ role: "anonymous", method: "GET", path: "https://prod.example.invalid/api/x" }] }).status, 2);
expect("a protocol-relative config path is refused", run({ baseUrl: local, forbidden: [{ role: "anonymous", method: "GET", path: "//prod.example.invalid/api/x" }] }).status, 2);
expect("local base accepted (fails later at the closed port)", run({ baseUrl: local }).status, 1);
expect("localhost name accepted", run({ baseUrl: `http://localhost:${port}` }).status, 1);
const allowed = run({ baseUrl: "https://preview.example.test" }, ["--allow-host", "preview.example.test"]);
expect("named preview host accepted (fails later: .test never resolves)", allowed.status, 1);
expect("named preview host prints a warning", /WARNING running against/.test(allowed.stderr), true);

fs.rmSync(site, { recursive: true, force: true });
console.log(failed ? `${failed} failed` : `all ${total} passed`);
process.exit(failed ? 1 : 0);
