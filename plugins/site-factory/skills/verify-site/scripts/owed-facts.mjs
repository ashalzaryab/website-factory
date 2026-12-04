// owed-facts.mjs: the list of facts the client still owes, so the owner is reminded and nothing fake ships.
// What: scans the site's app, components, lib and content folders for owed("what", "ask") calls and for old-style
//   "LAUNCH NOTE" comments (an example value standing in for a fact), and prints them with file:line. Also lists the
//   items in BRIEF.md "Still owed by the owner" (struck-through items skipped), so the STOPs before Build, when no
//   owed() call exists yet, still show what the client owes.
// When: at every STOP and in the end-of-session report (build skill); with --launch at the Launch step, where it
//   must exit 0. Rule: build-site references/owed-facts.md.
// Inputs: node owed-facts.mjs <site-folder> [--launch]
// Returns: one line per owed fact, per old-style placeholder and per BRIEF.md item. Without --launch: exit 0 (a report).
//   The BRIEF.md items never change the --launch verdict (it judges the code). With --launch:
//   exit 1 while any owed fact lacks a "Launch without: <what>" line in BRIEF.md, or any LAUNCH NOTE comment remains;
//   exit 2 on bad arguments.
// DO NOT USE FOR: finding visible template text on the built page (template-text.mjs), or judging copy.
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const site = args.find((a) => !a.startsWith("--"));
const launch = args.includes("--launch");
if (!site || !fs.existsSync(path.join(site, "package.json"))) { console.error("usage: node owed-facts.mjs <site-folder> [--launch]"); process.exit(2); }
const DIRS = ["app", "components", "lib", "content", "src"];
const files = [];
const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (!["node_modules", ".next", "out"].includes(e.name)) walk(p); } else if (/\.(tsx?|jsx?|mdx?|json)$/.test(e.name)) files.push(p); } };
for (const d of DIRS) if (fs.existsSync(path.join(site, d))) walk(path.join(site, d));
const owed = [], old = [];
for (const f of files) {
  if (/lib[\\/]site[\\/]owed\.ts$/.test(f)) continue; // the helper itself
  const text = fs.readFileSync(f, "utf8");
  // Whole-file match: formatted code splits a call over lines (owed(\n  "phone",\n  "client"\n)).
  for (const m of text.matchAll(/\bowed\(\s*(["'`])(.+?)\1\s*(?:,\s*(["'`])(.+?)\3)?\s*,?\s*\)/g))
    owed.push({ what: m[2], ask: m[4] || "the client", at: `${path.relative(site, f)}:${text.slice(0, m.index).split("\n").length}` });
  text.split("\n").forEach((line, i) => {
    const at = `${path.relative(site, f)}:${i + 1}`;
    const n = line.match(/LAUNCH NOTE:?\s*(.*)/);
    if (n) old.push({ note: n[1].replace(/\*\/\s*$/, "").trim(), at });
  });
}
const brief = fs.existsSync(path.join(site, "BRIEF.md")) ? fs.readFileSync(path.join(site, "BRIEF.md"), "utf8") : "";
const waived = (what) => new RegExp(`Launch without:\\s*${what.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i").test(brief);
console.log(`Owed facts (${owed.length}):`);
for (const o of owed) console.log(`- ${o.what} (ask: ${o.ask})${waived(o.what) ? " [owner: launch without]" : ""}  ${o.at}`);
console.log(`Old-style placeholders, convert to owed() (${old.length}):`);
for (const o of old) console.log(`- ${o.note || "(no note)"}  ${o.at}`);
const briefOwed = ((brief.split(/^## Still owed by the owner[^\n]*$/m)[1] || "").split(/^## /m)[0]).split("\n")
  .map((l) => l.match(/^\s*[-*]\s+(.+)$/)?.[1]?.trim()).filter((s) => s && !/^~~.*~~$/.test(s));
console.log(`From BRIEF.md "Still owed by the owner" (${briefOwed.length}):`);
for (const b of briefOwed) console.log(`- ${b}`);
const blocking = owed.filter((o) => !waived(o.what)).length + old.length;
if (launch) { console.log(blocking ? `\nLAUNCH BLOCKED: ${blocking} item(s) still owed or unconverted.` : "\nPASS: nothing owed blocks launch."); process.exit(blocking ? 1 : 0); }
const total = blocking + briefOwed.length;
console.log(total ? `\n${total} item(s) for the owner.` : "\nNothing owed.");
