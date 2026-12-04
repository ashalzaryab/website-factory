// Self-check for chat-gate.mjs host rules and empty input. Run: node chat-gate.test.mjs  (no network is reached)
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "chat-gate.mjs");
const empty = fs.mkdtempSync(path.join(os.tmpdir(), "cg-"));
const run = (...a) => spawnSync(process.execPath, [script, ...a], { encoding: "utf8", timeout: 30000 });
let failed = 0, total = 0;
const expect = (name, got, want) => { total++; if (got !== want) { failed++; console.log(`FAIL ${name}: want ${want} got ${got}`); } };
expect("production host refused", run(empty, "https://prod.example.invalid").status, 2);
expect("private address refused", run(empty, "http://192.168.1.20:3000").status, 2);
expect("--allow-host must match exactly", run(empty, "https://preview.example.test", "--allow-host", "example.test").status, 2);
expect("non-http base refused", run(empty, "file:///etc/passwd").status, 2);
// Accepted hosts reach the static checks, which fail on an empty folder (exit 1), not the host check (exit 2).
expect("named preview host accepted", run(empty, "https://preview.example.test", "--allow-host", "preview.example.test", "--static-only").status, 1);
const st = run(empty, "--static-only");
expect("empty folder fails the static checks", st.status, 1);
expect("empty folder is reported", /source files found/.test(st.stdout), true);
fs.rmSync(empty, { recursive: true, force: true });
console.log(failed ? `${failed} failed` : `all ${total} passed`);
process.exit(failed ? 1 : 0);
