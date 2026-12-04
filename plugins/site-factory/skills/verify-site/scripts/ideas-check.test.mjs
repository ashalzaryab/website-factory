// Self-check for ideas-check.mjs. Run: node ideas-check.test.mjs
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "ideas-check.mjs");
const site = fs.mkdtempSync(path.join(os.tmpdir(), "ideas-"));
fs.writeFileSync(path.join(site, "CHECKLIST.md"), "| # | Step | Status | Tools | Date | Commit | Notes |\n|---|---|---|---|---|---|---|\n| 7 | Story and DNA: STORY.md | done | x | 2026-11-30 | a | |\n| 6 | Peer gap: x | done | x | 2026-11-20 | a | |\n| 19.1 | Optimise gate 1: static | done | x | 2026-12-01 | a | |\n");
fs.writeFileSync(path.join(site, "REFERENCES.md"), "| Northside, bakery (https://example.com) | x |\n");
const brief = (rows) => fs.writeFileSync(path.join(site, "BRIEF.md"), "# BRIEF\n## Ideas offered\n| Date | Step | Idea (what, where) | Why it fits | Picked or declined | Owner's words |\n|---|---|---|---|---|---|\n" + rows.map((r) => `| ${r.join(" | ")} |`).join("\n") + "\n\n## Owner decisions and rejections\n");
const run = (...x) => spawnSync(process.execPath, [script, site, "--since", "2026-11-30", ...x], { encoding: "utf8" });
let failed = 0; const check = (n, c) => { if (!c) { failed++; console.log(`FAIL ${n}`); } };
brief([["2026-11-30", "Story and DNA", "Open the menu section with a pinned loaf that splits into its layers", "DNA.md concept: brick, flour and the board", "picked", "yes"]]);
check("one idea fails", run().status === 1);
brief([["2026-11-30", "Story and DNA", "Open the menu section with a pinned loaf that splits into its layers", "DNA.md concept: brick, flour and the board", "picked", "yes"],
       ["2026-11-30", "Story and DNA", "Add a Friday countdown chalked onto the board in the hero corner", "Like Northside's live counter", "pending", ""]]);
let r = run(); check("two grounded pass, old step and optimise gates skipped", r.status === 0 && !r.stdout.includes("Peer gap") && !r.stdout.includes("Optimise gate"));
brief([["2026-11-30", "Story and DNA", "Make it nicer", "looks good", "", ""], ["2026-11-30", "Story and DNA", "Add more animations everywhere on the page please", "it is cool", "picked", ""]]);
r = run(); check("vague and ungrounded fail", r.status === 1 && r.stdout.includes("under 8 words") && r.stdout.includes("no grounding"));
brief([["2026-11-29", "Story and DNA", "Add a giant rotating loaf behind the hero headline on every screen", "DNA.md signature", "declined", "no"],
       ["2026-11-30", "Story and DNA", "Add a giant rotating loaf behind the hero headline on every screen", "DNA.md signature", "pending", ""]]);
r = run(); check("repeat of a declined idea is weak", r.status === 1 && r.stdout.includes("repeats an idea declined"));
check("--step checks the current step", run("--step", "Direction").status === 1);
check("nothing done since a date: not a pass (exit 3)", spawnSync(process.execPath, [script, site, "--since", "2999-01-01"]).status === 3);
check("bad args exit 2", spawnSync(process.execPath, [script, "/nonexistent"]).status === 2);
console.log(failed ? `${failed} failed` : "all 7 passed");
process.exit(failed ? 1 : 0);
