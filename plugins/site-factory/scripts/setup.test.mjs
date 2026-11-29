// Self-check for setup.mjs --trust (scaffold + register, no network). Run: node setup.test.mjs
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "setup.mjs");
let failed = 0; const check = (n, c) => { console.log(`${c ? "ok  " : "FAIL"} ${n}`); if (!c) failed++; };
const tmp = (p) => fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), p)));
// Isolated settings folder and git config: the child never sees the real user settings or git identity.
const conf = tmp("sf-setup-conf-"), home = tmp("sf-setup-home-");
const base = { PATH: process.env.PATH, HOME: home, XDG_CONFIG_HOME: conf, GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: path.join(home, "none") };
const ident = { GIT_AUTHOR_NAME: "Test", GIT_AUTHOR_EMAIL: "t@example.test", GIT_COMMITTER_NAME: "Test", GIT_COMMITTER_EMAIL: "t@example.test" };
const run = (args, env) => spawnSync(process.execPath, [script, ...args], { env, encoding: "utf8" });
const git = (cwd, ...a) => { const g = spawnSync("git", a, { cwd, env: base, encoding: "utf8" }); return { status: g.status, stdout: g.stdout || "" }; };

const ws = tmp("sf-setup-ws-"), f = path.join(ws, "factory");
let r = run(["--trust", ws], { ...base, ...ident });
check("--trust exits 0", r.status === 0);
for (const p of ["LEDGER.md", "approved-sites.md", "LESSONS.md", "README.md", "lessons", "prompts"]) check(`factory/${p} created`, fs.existsSync(path.join(f, p)));
check("factory/.git present", fs.existsSync(path.join(f, ".git")));
check("first commit made with an identity", git(f, "log", "--oneline").stdout.includes("Factory data folder created by setup"));
const list = () => { try { return fs.readFileSync(path.join(conf, "site-factory", "workspaces"), "utf8"); } catch { return ""; } };
check("workspace registered in the isolated settings list", list().split("\n").includes(ws));

fs.writeFileSync(path.join(f, "LEDGER.md"), "# mine\n");
r = run(["--trust", ws], { ...base, ...ident });
check("second run exits 0", r.status === 0);
check("existing LEDGER.md not overwritten", fs.readFileSync(path.join(f, "LEDGER.md"), "utf8") === "# mine\n");
check("registered once", list().split("\n").filter((l) => l === ws).length === 1);

fs.mkdirSync(path.join(ws, "own", "s"), { recursive: true }); fs.writeFileSync(path.join(ws, "own", "s", "package.json"), "{}");
r = run(["--trust", path.join(ws, "own", "s")], { ...base, ...ident });
check("a site folder is refused (exit 1)", r.status === 1);
check("refused site gets no factory/", !fs.existsSync(path.join(ws, "own", "s", "factory")));
r = run(["--trust", path.join(ws, "own")], { ...base, ...ident });
check("own/ itself is refused", r.status === 1);
r = run(["--trust", path.dirname(script)], { ...base, ...ident });
check("the plugin folder is refused", r.status === 1);

// No git identity anywhere (isolated HOME, settings folder and global config): repo created, no commit, a hint printed.
const ws2 = tmp("sf-setup-ws2-"), f2 = path.join(ws2, "factory");
r = run(["--trust", ws2], base);
check("no identity: exits 0", r.status === 0);
check("no identity: factory/.git present", fs.existsSync(path.join(f2, ".git")));
check("no identity: no commit", git(f2, "rev-parse", "--verify", "HEAD").status !== 0);
check("no identity: prints how to commit", /git -C .* commit/.test(r.stdout));

// A factory data folder is not a workspace (it would create factory/factory and register it).
r = run(["--trust", f], { ...base, ...ident });
check("<ws>/factory is refused", r.status === 1 && !fs.existsSync(path.join(f, "factory")));
const wf = path.join(ws, "website-factory"); fs.mkdirSync(path.join(wf, "x"), { recursive: true });
check("<ws>/website-factory/x is refused", run(["--trust", path.join(wf, "x")], { ...base, ...ident }).status === 1);

// Fresh workspace (no factory/ anywhere): site groups are refused by name, sites by their BRIEF.md.
const fresh = tmp("sf-setup-fresh-");
for (const p of ["own", "clients", "practice", "own/s", "practice/s", "clients/c/s"]) {
  fs.mkdirSync(path.join(fresh, p), { recursive: true });
  if (p.includes("/")) fs.writeFileSync(path.join(fresh, p, "BRIEF.md"), "# Brief\n");
  check(`fresh workspace: ${p} refused`, run(["--trust", path.join(fresh, p)], { ...base, ...ident }).status === 1);
}
check("fresh workspace: nothing created", !fs.readdirSync(fresh, { recursive: true }).some((p) => p.endsWith("factory")));

// A regular file where factory/ should be: one plain sentence, no stack trace.
const ws3 = tmp("sf-setup-ws3-"); fs.writeFileSync(path.join(ws3, "factory"), "x");
r = run(["--trust", ws3], { ...base, ...ident });
check("factory as a file: exit 1", r.status === 1);
check("factory as a file: names the path", r.stderr.includes(path.join(ws3, "factory")));
check("factory as a file: no stack trace", !/^\s+at /m.test(r.stderr));

// A workspace path with a space works.
const ws4 = path.join(tmp("sf-setup-sp-"), "my sites"); fs.mkdirSync(ws4);
r = run(["--trust", ws4], { ...base, ...ident });
check("path with a space accepted", r.status === 0 && fs.existsSync(path.join(ws4, "factory", "LEDGER.md")));

// A workspace that merely lives under a folder named clients (like ~/clients/me/websites) is allowed.
const ws5 = path.join(tmp("sf-setup-cl-"), "clients", "me", "websites"); fs.mkdirSync(ws5, { recursive: true });
r = run(["--trust", ws5], { ...base, ...ident });
check("<tmp>/clients/me/websites accepted", r.status === 0 && fs.existsSync(path.join(ws5, "factory", "LEDGER.md")));

console.log(failed ? `${failed} failed` : "all passed"); process.exit(failed ? 1 : 0);
