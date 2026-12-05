// Self-check for startup-check.mjs on both workspace layouts (factory/ only, and a website-factory/ clone).
// Run: node startup-check.test.mjs. Isolated settings and home folders; no network, no real user data.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const script = path.join(here, "startup-check.mjs");
let failed = 0; const check = (n, c) => { console.log(`${c ? "ok  " : "FAIL"} ${n}`); if (!c) failed++; };
const tmp = (p) => fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), p)));
const conf = tmp("sf-sc-conf-"), home = tmp("sf-sc-home-");
const base = { PATH: process.env.PATH, HOME: home, XDG_CONFIG_HOME: conf, XDG_DATA_HOME: path.join(home, "data"), GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: path.join(home, "none"), SITE_FACTORY_SKIP_PLUGIN_LIST: "1" };
const ident = { GIT_AUTHOR_NAME: "Test", GIT_AUTHOR_EMAIL: "t@example.test", GIT_COMMITTER_NAME: "Test", GIT_COMMITTER_EMAIL: "t@example.test" };
const run = (cwd, env = base) => { const r = spawnSync(process.execPath, [script], { cwd, env, encoding: "utf8" }); return { status: r.status, out: r.stdout || "", err: r.stderr || "" }; };
const rows = (out) => out.split("\n").filter((l) => l.startsWith("| ") && !l.startsWith("| Check"));
const row = (out, name) => rows(out).find((l) => l.startsWith(`| ${name}`)) || "";
const fails = (out) => rows(out).filter((l) => /\| FAIL +\|/.test(l));

// A: a workspace made the way an installed user makes it (setup --trust), factory/ only.
const A = tmp("sf-sc-a-");
const s = spawnSync(process.execPath, [path.join(here, "setup.mjs"), "--trust", A], { env: { ...base, ...ident }, encoding: "utf8" });
check("setup --trust made workspace A", s.status === 0 && fs.existsSync(path.join(A, "factory", "LEDGER.md")));
fs.mkdirSync(path.join(A, "own"));

let r = run(A);
check("A: no crash (table printed, no stack trace)", /^\| Check/.test(r.out) && !/Error|at file:/.test(r.err));
check("A: 1 PASS", /^\| 1\. Where the session is +\| PASS /.test(row(r.out, "1.")));
check("A: 1b PASS", /\| PASS /.test(row(r.out, "1b.")));
check("A: 2 INFO skipped", /\| INFO +\| skipped/.test(row(r.out, "2.")));
// The isolated home has no browser tools, so 2b may FAIL; nothing else may.
check("A: only explainable FAILs (2b browser tools)", fails(r.out).every((l) => l.startsWith("| 2b.")));
check("A: exit code matches the table (1 with a FAIL row, else 0)", r.status === (fails(r.out).length ? 1 : 0));
check("A: no row mentions website-factory", rows(r.out).every((l) => !l.includes("website-factory")));
check("A: 3 PASS naming factory/", /\| PASS .*factory\//.test(row(r.out, "3.")));
check("A: 6 finds factory/LESSONS.md, no approved sites", /factory\/LESSONS\.md present.*no approved sites yet/.test(row(r.out, "6.")));

fs.writeFileSync(path.join(A, "factory", "approved-sites.md"), "| Site | Category |\n|---|---|\n| one | clinic |\n| two | trades |\n|  |  |\n");
fs.writeFileSync(path.join(A, "factory", "scratch.md"), "x\n");
r = run(A);
check("A: 6 counts 2 filled rows (no header, separator or blank row)", /2 approved site\(s\)/.test(row(r.out, "6.")));
check("A: 3 WARN names factory/", /\| WARN .*in factory\//.test(row(r.out, "3.")));

r = run(path.join(A, "own"));
check("A/own: 1 FAIL", /\| FAIL /.test(row(r.out, "1.")) && r.status === 1);
r = run(path.join(A, "factory"));
check("A/factory: 1 FAIL inside factory/", /\| FAIL +\| inside factory\//.test(row(r.out, "1.")));

const none = tmp("sf-sc-none-");
r = run(none);
check("no workspace: 1 FAIL with the factory/ fix", /\| FAIL +\| no workspace above/.test(row(r.out, "1.")) && /holding factory\/.*\/site-factory:setup/.test(r.out));

// The installed-plugin branch (no clone), with a stub `claude` first on PATH printing a chosen plugin list.
const bin = tmp("sf-sc-bin-");
fs.writeFileSync(path.join(bin, "claude"), "#!/bin/sh\nif [ \"$1\" = --version ]; then printf '%s' \"${STUB_VERSION:-2.1.333 (Claude Code)}\"; exit; fi\nprintf '%s' \"$STUB_PLUGIN_LIST\"\n");
fs.chmodSync(path.join(bin, "claude"), 0o755);
const { SITE_FACTORY_SKIP_PLUGIN_LIST, ...listing } = base;
const withList = (list) => ({ ...listing, PATH: `${bin}${path.delimiter}${base.PATH}`, STUB_PLUGIN_LIST: JSON.stringify(list) });
r = run(A, withList([{ id: "site-factory@site-factory", version: "1.0.0", enabled: true }]));
check("A, installed: 2 PASS names id and version", /^\| 2\. Plugin is current +\| PASS +\| site-factory@site-factory 1\.0\.0 /.test(row(r.out, "2.")));
r = run(A, withList([{ id: "site-factory@site-factory", version: "1.0.0", enabled: false }]));
check("A, disabled entry: 2 INFO loaded from a folder", /\| INFO +\| loaded from a folder/.test(row(r.out, "2.")));
r = run(A, withList([]));
check("A, empty list: 2 INFO loaded from a folder", /\| INFO +\| loaded from a folder/.test(row(r.out, "2.")));
check("A, current Claude Code: 2c PASS", /\| PASS +\| 2\.1\.333/.test(row(r.out, "2c.")));
r = run(A, { ...withList([]), STUB_VERSION: "2.1.138 (Claude Code)" });
check("A, Claude Code older than 2.1.139: 2c FAIL and exit 1", /\| FAIL +\| found 2\.1\.138/.test(row(r.out, "2c.")) && r.status === 1);
r = run(A, { ...withList([]), STUB_VERSION: "10.0.0 (Claude Code)" });
check("A, a later major version: 2c PASS", /\| PASS +\| 10\.0\.0/.test(row(r.out, "2c.")));
r = run(A, { ...withList([]), STUB_VERSION: "garbled" });
check("A, unreadable version: 2c WARN", /\| WARN +\| could not read the Claude Code version/.test(row(r.out, "2c.")));
r = run(A, { ...withList([]), STUB_PLUGIN_LIST: "claude: not logged in" });
check("A, list call fails: 2 WARN, not loaded from a folder", /\| WARN +\| could not list installed plugins/.test(row(r.out, "2.")));

// C: factory/ that is not a git repo.
const C = tmp("sf-sc-c-"); fs.mkdirSync(path.join(C, "factory")); fs.writeFileSync(path.join(C, "factory", "LEDGER.md"), "# L\n");
r = run(C);
check("C: 3 INFO factory/ is not a git repo", /\| INFO +\| factory\/ is not a git repo/.test(row(r.out, "3.")));
check("C: 6 without factory/approved-sites.md says to run setup", /no approved sites file: run \/site-factory:setup/.test(row(r.out, "6.")));
fs.mkdirSync(path.join(C, "practice")); fs.writeFileSync(path.join(C, "practice", "LESSONS.md"), "- x\n");
r = run(C);
check("C: 6 reads only factory/LESSONS.md (a practice/LESSONS.md is not a lessons file)", /no lessons file yet/.test(row(r.out, "6.")));

// B: a maintainer workspace with a website-factory/ clone and factory/.
const B = tmp("sf-sc-b-");
for (const d of ["website-factory", "factory"]) { fs.mkdirSync(path.join(B, d)); fs.writeFileSync(path.join(B, d, "LEDGER.md"), "# L\n"); }
r = run(B);
check("B: 1 PASS", /\| PASS /.test(row(r.out, "1.")));
check("B: 2 INFO skipped", /\| INFO +\| skipped/.test(row(r.out, "2.")));

console.log(failed ? `${failed} failed` : "all passed"); process.exit(failed ? 1 : 0);
