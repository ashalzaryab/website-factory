// Self-check for brief-gate.mjs. Run: node brief-gate.test.mjs  (exits 1 on any failure)
// A throwaway workspace in its own settings folder: no site code before BRIEF.md, STORY.md and DNA.md exist.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "brief-gate.mjs");
process.env.XDG_CONFIG_HOME = fs.mkdtempSync(path.join(os.tmpdir(), "bg-conf-"));
const { trustWorkspace } = await import("./lib.mjs");
const ws = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "bg-ws-")));
fs.mkdirSync(path.join(ws, "factory")); fs.writeFileSync(path.join(ws, "factory", "LEDGER.md"), "# Ledger\n");
trustWorkspace(ws);
const site = path.join(ws, "own", "s"); fs.mkdirSync(site, { recursive: true }); fs.writeFileSync(path.join(site, "package.json"), "{}");
const write = (rel) => spawnSync(process.execPath, [script], { input: JSON.stringify({ hook_event_name: "PreToolUse", tool_name: "Write", tool_input: { file_path: path.join(site, rel) } }), env: process.env }).status;

let failed = 0, total = 0;
const expect = (name, got, want) => { total++; if (got !== want) { failed++; console.log(`FAIL ${name}: want ${want} got ${got}`); } };
expect("site code before the brief blocked", write("app/page.tsx"), 2);
expect("components before the brief blocked", write("components/hero.tsx"), 2);
expect("BRIEF.md itself allowed", write("BRIEF.md"), 0);
expect("docs allowed", write("docs/notes.md"), 0);
expect("build output allowed", write(".next/x.js"), 0);
for (const f of ["BRIEF.md", "STORY.md"]) fs.writeFileSync(path.join(site, f), "x");
expect("still blocked with DNA.md missing", write("app/page.tsx"), 2);
fs.writeFileSync(path.join(site, "DNA.md"), "x");
expect("allowed once all three exist", write("app/page.tsx"), 0);
for (const f of ["BRIEF.md", "STORY.md", "DNA.md"]) fs.rmSync(path.join(site, f));
fs.writeFileSync(path.join(site, ".factory-legacy"), "");
expect("legacy site exempt", write("app/page.tsx"), 0);
fs.rmSync(ws, { recursive: true, force: true });
console.log(failed ? `${failed} failed` : `all ${total} passed`);
process.exit(failed ? 1 : 0);
