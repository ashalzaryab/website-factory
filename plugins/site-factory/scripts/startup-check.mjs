// startup-check.mjs: the new-site startup check, run the same way every time.
// What: checks, in order, (1) the session is at the workspace root (the folder holding factory/, or a maintainer's
//   website-factory/ clone), (1b) the workspace is registered, (2) the plugin: with a website-factory/ clone, the
//   installed copy reads from that clone and matches its commit; without one, an installed site-factory entry exists
//   (or the plugin is loaded from a folder), (2b) the browser tools are installed, (3) each factory folder that is a
//   git repo has no uncommitted changes, (4) the new site's folder is free, (5) power, (6) lessons file and approved
//   sites (lessons: factory/LESSONS.md; approved sites: factory/approved-sites.md). Prints one table and what to do for each FAIL.
// When: new-site section 0, before the intake. Run from the folder the session is in.
// Inputs: run from the workspace with `node <plugin>/scripts/startup-check.mjs [<site-slug> [<client-slug>]]`
//   With a site slug the folder check runs (own/<slug>, or clients/<client>/<slug> with a client slug).
//   Env SITE_FACTORY_SKIP_PLUGIN_LIST=1 skips the `claude plugin list` call (check 2 reports INFO skipped); tests only.
// Returns: exit 0 when nothing FAILs (WARN and INFO allowed); exit 1 with the fixes otherwise.
// DO NOT USE FOR: an existing site (use /site-factory:build inside its folder); changing anything (read-only).
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { findWorkspaceUnchecked, trustedWorkspaces, factoryDirs, MARKERS } from "./lib.mjs";

const [slug, client] = process.argv.slice(2);
const here = path.dirname(fileURLToPath(import.meta.url));
const rows = [];
const add = (check, status, note, fix = "") => rows.push({ check, status, note, fix });
const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 30000, ...opts }).trim();
// On Windows an npm-installed claude is claude.cmd, which Node refuses to launch without a shell (its 2024 .cmd/.bat
// security fix). The arguments are fixed words, so they go as one command string (no args array, nothing to escape).
// NoDefaultCurrentDirectoryInExePath stops cmd.exe from running a claude.cmd planted in the current folder.
const runShim = (cmd, args) => process.platform === "win32" ? run([cmd, ...args].join(" "), [], { shell: true, env: { ...process.env, NoDefaultCurrentDirectoryInExePath: "1" } }) : run(cmd, args);
const real = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };

// 1. Where the session is.
const cwd = real(process.cwd());
const found = findWorkspaceUnchecked(cwd);
const ws = found && real(found);
// The maintainer's clone of the factory repo; an installed user has only factory/.
const factory = ws && fs.existsSync(path.join(ws, "website-factory")) ? path.join(ws, "website-factory") : null;
if (!ws) add("1. Where the session is", "FAIL", `no workspace above ${cwd}`, "open the session in your workspace folder (the one holding factory/); for a new workspace run /site-factory:setup there");
else if (cwd === ws) add("1. Where the session is", "PASS", `workspace root ${ws}`);
else {
  const rel = path.relative(ws, cwd).split(path.sep)[0];
  if (MARKERS.includes(rel)) add("1. Where the session is", "FAIL", `inside ${rel}/`, `cd ${ws} and run the command again`);
  else if (["own", "clients", "practice"].includes(rel)) add("1. Where the session is", "FAIL", "inside an existing site folder", "this is an existing site: type /site-factory:build in its folder");
  else add("1. Where the session is", "FAIL", `inside ${cwd}`, `cd ${ws} and run the command again`);
}

// 1b. The workspace is registered, so the plugin's hooks (factory guard, brief gate, banned check, type check) act here.
if (ws) {
  if (trustedWorkspaces().map(real).includes(real(ws))) add("1b. Workspace registered", "PASS", "the plugin's hooks act in this workspace");
  else add("1b. Workspace registered", "FAIL", "the plugin's hooks do nothing here until you register this workspace", `node ${path.join(here, "setup.mjs")} --trust`);
}

// 2. The plugin: with a clone, the installed copy must read from it and match its commit; without one, it must be installed.
if (ws && process.env.SITE_FACTORY_SKIP_PLUGIN_LIST === "1") add("2. Plugin is current", "INFO", "skipped (SITE_FACTORY_SKIP_PLUGIN_LIST=1)");
else if (factory) {
  let head = "";
  try { head = run("git", ["-C", factory, "rev-parse", "--short=12", "HEAD"]); } catch {}
  // A manifest with a version is installed under that version; one without is installed under the commit id.
  let declared = ""; try { declared = JSON.parse(fs.readFileSync(path.join(factory, "plugins", "site-factory", ".claude-plugin", "plugin.json"), "utf8")).version || ""; } catch {}
  const want = declared || head;
  let entry = null, listErr = "";
  try { entry = JSON.parse(runShim("claude", ["plugin", "list", "--json"])).find((p) => /^site-factory@/.test(p.id) && p.enabled !== false) || null; } catch (e) { listErr = String(e.message || e).split("\n")[0]; }
  // A failed list call is not "loaded from a folder": say the check could not run.
  if (listErr) add("2. Plugin is current", "WARN", `could not list installed plugins (${listErr}); version check not run`, "run `claude plugin list` in a terminal to see why");
  else if (!entry) add("2. Plugin is current", "INFO", "site-factory is not installed: loaded from a folder (claude --plugin-dir); version check skipped");
  else {
    const from = entry.readFromFolder ? real(entry.readFromFolder) : null;
    const mine = real(path.join(factory, "plugins", "site-factory"));
    if (from && from !== mine) add("2. Plugin is current", "FAIL", `installed copy reads from ${from}, not this workspace`, `start the session with only this workspace's plugin: claude --plugin-dir website-factory/plugins/site-factory (use a separate CLAUDE_CONFIG_DIR so the installed copy does not load)`);
    else if (want && entry.version !== want) add("2. Plugin is current", "FAIL", `installed ${entry.version}, factory ${want}`, `claude plugin update ${entry.id}, then restart Claude Code and run the command again`);
    else add("2. Plugin is current", "PASS", `${entry.id} ${entry.version}`);
  }
} else if (ws) {
  // No clone to compare with: the running plugin's own name says which installed entry is this one.
  let name = "site-factory"; try { name = JSON.parse(fs.readFileSync(path.join(here, "..", ".claude-plugin", "plugin.json"), "utf8")).name || name; } catch {}
  let entry = null, listErr = "";
  try { entry = JSON.parse(runShim("claude", ["plugin", "list", "--json"])).find((p) => String(p.id).startsWith(`${name}@`) && p.enabled !== false) || null; } catch (e) { listErr = String(e.message || e).split("\n")[0]; }
  if (listErr) add("2. Plugin is current", "WARN", `could not list installed plugins (${listErr}); version check not run`, "run `claude plugin list` in a terminal to see why");
  else if (entry) add("2. Plugin is current", "PASS", `${entry.id} ${entry.version}`);
  else add("2. Plugin is current", "INFO", "loaded from a folder; version check skipped");
}

// 2c. Claude Code is new enough for the hooks: they use exec form (args), added in 2.1.139. An older Claude Code would
// run each hook as a bare `node` with no script, so every guard would silently do nothing.
if (ws && process.env.SITE_FACTORY_SKIP_PLUGIN_LIST !== "1") {
  const min = [2, 1, 139];
  let v = null; try { v = (runShim("claude", ["--version"]).match(/^(\d+)\.(\d+)\.(\d+)/) || []).slice(1).map(Number); } catch {}
  const older = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
  if (!v || v.length !== 3) add("2c. Claude Code version", "WARN", "could not read the Claude Code version", `run \`claude --version\`; the plugin's hooks need ${min.join(".")} or newer`);
  else if (older(v, min) < 0) add("2c. Claude Code version", "FAIL", `found ${v.join(".")}; the plugin's hooks need ${min.join(".")} or newer and do nothing on older versions`, "update Claude Code (claude update), then restart it");
  else add("2c. Claude Code version", "PASS", v.join("."));
}

// 2b. Browser tools.
try { const p = run(process.execPath, [path.join(here, "browser.mjs"), "--path"]); add("2b. Browser tools", "PASS", path.basename(p)); }
catch { add("2b. Browser tools", "FAIL", "not installed", `node ${path.join(here, "setup.mjs")}`); }

// 3. The factory is left alone: each factory folder that is itself the top of a git repo (not a repo above it).
for (const dir of ws ? factoryDirs(ws) : []) {
  const label = `${path.basename(dir)}/`;
  let top = ""; try { top = real(run("git", ["-C", dir, "rev-parse", "--show-toplevel"])); } catch {}
  if (top !== real(dir)) {
    if (label === "factory/") add("3. Factory left alone", "INFO", "factory/ is not a git repo: run /site-factory:setup to make it one, so your ledger keeps its history");
    else add("3. Factory left alone", "WARN", "website-factory/ is not a git repo", "clone it with git to get updates");
    continue;
  }
  try {
    const dirty = run("git", ["-C", dir, "status", "--porcelain"]);
    if (dirty) add("3. Factory left alone", "WARN", `${dirty.split("\n").length} uncommitted change(s) in ${label}`, "another session's work: do not commit, stash or revert it; tell the owner once");
    else add("3. Factory left alone", "PASS", `no uncommitted changes in ${label}`);
  } catch { add("3. Factory left alone", "WARN", `could not read git status of ${label}`); }
}

// 4. The folder is free.
if (ws && slug) {
  const ok = (s) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);
  if (!ok(slug) || (client && !ok(client))) add("4. Folder is free", "FAIL", "slugs must be lowercase kebab-case", "rename, for example bright-dental");
  else {
    const dir = client ? path.join(ws, "clients", client, slug) : path.join(ws, "own", slug);
    if (fs.existsSync(dir)) add("4. Folder is free", "FAIL", `${path.relative(ws, dir)} exists`, "existing site: /site-factory:build inside it; or choose another slug with the owner");
    else add("4. Folder is free", "PASS", `${path.relative(ws, dir)} is free`);
  }
} else add("4. Folder is free", "INFO", "runs once the slug is known (pass it as the first argument)");

// 5. Power (macOS only).
if (process.platform === "darwin") {
  try {
    const b = run("pmset", ["-g", "batt"]);
    const pct = Number((b.match(/(\d+)%/) || [])[1]);
    const mains = /AC Power/.test(b);
    if (mains) add("5. Power", "PASS", `on mains power${Number.isFinite(pct) ? `, battery ${pct}%` : ""}`, Number.isFinite(pct) && pct < 30 ? "keep it plugged in" : "");
    else if (Number.isFinite(pct) && pct < 30) add("5. Power", "WARN", `on battery at ${pct}%`, "run only steps that can finish, and stop at a step boundary");
    else add("5. Power", "PASS", `on battery${Number.isFinite(pct) ? ` at ${pct}%` : ""}`);
  } catch { add("5. Power", "INFO", "could not read power state"); }
} else add("5. Power", "INFO", "not macOS: check power yourself before a long run");

// 6. Lessons and approved sites.
if (ws) {
  const lessons = fs.existsSync(path.join(ws, "factory", "LESSONS.md")) ? "factory/LESSONS.md" : null;
  const list = path.join(ws, "factory", "approved-sites.md");
  // Filled table rows: every table line except separators, their header lines and rows with only empty cells.
  let approved = 0;
  try {
    const lines = fs.readFileSync(list, "utf8").split("\n").filter((l) => /^\s*\|/.test(l));
    const sep = (l) => /^\s*\|(\s*:?-+:?\s*\|)+\s*$/.test(l);
    approved = lines.filter((l) => !sep(l) && l.replace(/[|\s]/g, "")).length - lines.filter(sep).length;
  } catch {}
  const sites = !fs.existsSync(list) ? "no approved sites file: run /site-factory:setup" : approved > 0 ? `${approved} approved site(s)` : 'no approved sites yet: record "none yet"';
  add("6. Lessons and approved sites", "INFO", `${lessons ? `${lessons} present` : "no lessons file yet"}; ${sites}`);
}

// Output.
const w = (k) => Math.max(...rows.map((r) => r[k].length), k.length);
const line = (r) => `| ${r.check.padEnd(w("check"))} | ${r.status.padEnd(6)} | ${r.note} |`;
console.log(`| ${"Check".padEnd(w("check"))} | Status | Result |\n|${"-".repeat(w("check") + 2)}|--------|--------|`);
for (const r of rows) console.log(line(r));
const fails = rows.filter((r) => r.status === "FAIL");
const todo = rows.filter((r) => r.fix);
if (todo.length) { console.log("\nWhat to do:"); for (const r of todo) console.log(`- ${r.check}: ${r.fix}`); }
console.log(fails.length ? `\nSTARTUP CHECK FAILED (${fails.length}): fix the items above, then run the command again.` : "\nStartup check passed.");
process.exit(fails.length ? 1 : 0);
