// Self-check for colour-check.mjs. Run: node colour-check.test.mjs  (exits 1 on any failure)
// One palette built to pass every check, and one whose third colour is too close to the accent and too quiet.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { check } from "./colour-check.mjs";

let failed = 0, total = 0;
const expect = (name, got, want) => { total++; if (got !== want) { failed++; console.log(`FAIL ${name}: want ${want} got ${got}`); } };
const fails = (p) => check(p).checks.filter((c) => !c.pass && !c.exempt).map((c) => c.name);
const good = { bg: "oklch(0.97 0.01 90)", ink: "oklch(0.2 0.02 260)", accent: "oklch(0.45 0.15 260)", third: "oklch(0.62 0.2 40)", thirdText: "oklch(0.5 0.18 40)" };
const bad = { bg: "oklch(0.97 0.01 90)", ink: "oklch(0.2 0.02 260)", accent: "oklch(0.45 0.15 260)", third: "oklch(0.47 0.05 250)" };
expect("good palette passes every check", fails(good).join(", "), "");
expect("third colour near the accent fails the hue gap", fails(bad).includes("hue gap third vs accent (deg)"), true);
expect("quiet third colour fails the chroma floor", fails(bad).includes("third chroma (absolute)"), true);
expect("a malformed colour is refused", (() => { try { check({ ...good, bg: "#fff" }); return "no error"; } catch { return "error"; } })(), "error");
// The command line: exit 0 on the good palette, 1 on the bad one, and a report file written.
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cc-"));
const cli = (pal) => { const f = path.join(dir, "p.json"); fs.writeFileSync(f, JSON.stringify({ A: pal })); return spawnSync(process.execPath, [fileURLToPath(new URL("./colour-check.mjs", import.meta.url)), f]).status; };
expect("command line passes the good palette", cli(good), 0);
expect("command line fails the bad palette", cli(bad), 1);
expect("report written", fs.existsSync(path.join(dir, "p-report.json")), true);
fs.rmSync(dir, { recursive: true, force: true });
console.log(failed ? `${failed} failed` : `all ${total} passed`);
process.exit(failed ? 1 : 0);
