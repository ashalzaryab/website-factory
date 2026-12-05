// setup.mjs: one-time setup of a site-factory workspace and the tools the site-factory scripts need.
// What: creates <workspace>/factory/ (the user's data folder) from templates/factory/, never overwriting a file that
//   exists, and makes it a git repo with a first commit when git has an identity; installs the pinned packages in
//   tools/package-lock.json (npm ci, install scripts off) into a per-user tools folder outside the plugin
//   ($XDG_DATA_HOME or ~/.local/share, then site-factory/tools), downloads Playwright's headless shell, records that
//   folder for browser.mjs, checks the browser launches, checks ffmpeg, ffprobe and git, and registers the workspace
//   in the user's settings so the plugin's hooks act there. `--trust` only creates factory/ and registers (no network).
// When: once per workspace after installing or updating the plugin; the startup check in new-site tells you if needed.
// Inputs: [--trust] [workspace]. The workspace defaults to the current folder. Env PLAYWRIGHT_BROWSERS_PATH is honoured.
// Returns: exit 0 when done (full run: when the browser launches); exit 1 with the failing step or a refused workspace.
// DO NOT USE FOR: installing anything into a site (each site has its own package.json); a site folder, own/, clients/,
//   practice/ or the plugin folder as the workspace (refused).
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { trustWorkspace, workspacesFile, findWorkspaceUnchecked } from "./lib.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// On Windows npm is npm.cmd, which Node refuses to launch without a shell (its 2024 .cmd/.bat security fix). The
// arguments here are fixed words, so they go as one command string to the shell (no args array, so nothing to escape).
// NoDefaultCurrentDirectoryInExePath stops cmd.exe from running an npm.cmd planted in the current folder.
const shim = (cmd, args) => { if (process.platform !== "win32") return [cmd, args, {}]; if (!args.every((a) => /^[\w@.:=\/-]+$/.test(a))) throw new Error(`refusing to pass ${args.join(" ")} through a shell`); return [[cmd, ...args].join(" "), [], { shell: true, env: { ...process.env, NoDefaultCurrentDirectoryInExePath: "1" } }]; };
const fail = (msg) => { console.error(msg); process.exit(1); };
const step = (label, cmd, args, opts = {}) => {
  console.log(`\n== ${label}`);
  const r = spawnSync(cmd, args, { stdio: "inherit", ...opts });
  if (r.error) console.error(`${cmd}: ${r.error.message}`);
  if (r.status !== 0) fail(`FAILED: ${label}`);
};
const real = (p) => { try { return fs.realpathSync.native(p); } catch { return path.resolve(p); } };

// The workspace: first argument that is not a flag, else the current folder. Refuse places that are not a workspace.
const ws = real(process.argv.slice(2).find((a) => !a.startsWith("-")) || process.cwd());
const realRoot = real(root);
if (!fs.existsSync(ws) || !fs.statSync(ws).isDirectory()) fail(`Refused: ${ws} is not a folder.`);
if (ws === realRoot || ws.startsWith(realRoot + path.sep)) fail(`Refused: ${ws} is inside the plugin folder; run setup from your workspace folder.`);
const notWs = `run setup from the workspace folder that holds own/ and clients/`;
// A site is known by what it holds, not by where it sits (a workspace may live under ~/clients/me/).
const evidence = ["package.json", "BRIEF.md", "CHECKLIST.md"].find((n) => fs.existsSync(path.join(ws, n)));
if (evidence) fail(`Refused: ${ws} is a site (it has a ${evidence}); ${notWs}.`);
// The target's own name covers a fresh workspace (no factory/ yet) where the enclosing check below finds nothing.
const name = path.basename(ws);
if (["factory", "website-factory"].includes(name)) fail(`Refused: ${ws} is a factory data folder; ${notWs}.`);
if (["own", "clients", "practice"].includes(name)) fail(`Refused: ${ws} is a group of sites; ${notWs}.`);
const outer = findWorkspaceUnchecked(path.dirname(ws));
if (outer && ["own", "clients", "practice", "factory", "website-factory"].includes(path.relative(outer, ws).split(path.sep)[0])) fail(`Refused: ${ws} is inside ${outer}'s own/, clients/, practice/ or factory folder; run setup from ${outer}.`);

// factory/ from the templates; existing files are kept (cpSync with force:false skips them).
const scaffold = () => {
  const f = path.join(ws, "factory");
  try { fs.cpSync(path.join(root, "templates", "factory"), f, { recursive: true, force: false, errorOnExist: false }); }
  catch (e) { fail(`FAILED: could not create the factory data folder, ${e.path || e.dest || f} is in the way (${e.code || e.message}).`); }
  console.log(`\n== Factory data folder ready: ${f}`);
  if (fs.existsSync(path.join(f, ".git")) || spawnSync("git", ["--version"], { stdio: "ignore" }).status !== 0) return;
  let gitErr = "";
  const git = (...a) => { const r = spawnSync("git", a, { cwd: f, encoding: "utf8" }); gitErr = (r.stderr || r.stdout || "").trim().split("\n")[0]; return r.status === 0; };
  if (!git("init", "-q")) fail(`FAILED: git init in ${f}: ${gitErr}`);
  // useConfigOnly: commit only with an identity from git config or GIT_AUTHOR_*/GIT_COMMITTER_*, never a guessed one.
  if (git("add", "-A") && git("-c", "user.useConfigOnly=true", "commit", "-q", "-m", "Factory data folder created by setup")) return;
  console.log(`git could not make the first commit in factory/ (${gitErr}).`);
  console.log(`If git has no name and email yet, set them (git config --global user.name "..." and user.email "..."), then run: git -C "${f}" add -A && git -C "${f}" commit -m "Factory data folder created by setup"`);
};
const register = () => console.log(`\n== ${trustWorkspace(ws) ? "Registered" : "Already registered"} this workspace for the plugin's hooks: ${ws} (list: ${workspacesFile})`);
if (process.argv.includes("--trust")) { scaffold(); register(); process.exit(0); }

// 22.19 is the floor of the pinned tools (lighthouse declares engines node >=22.19).
const [major, minor] = process.versions.node.split(".").map(Number);
if (major < 22 || (major === 22 && minor < 19)) fail(`Node 22.19 or newer is needed (found ${process.version}).`);
// Tools live per user, outside the plugin: an installed plugin is a cache copy replaced on every update.
const tools = path.join(process.env.XDG_DATA_HOME || path.join(os.homedir(), ".local", "share"), "site-factory", "tools");
fs.mkdirSync(tools, { recursive: true });
for (const f of ["package.json", "package-lock.json"]) fs.copyFileSync(path.join(root, "tools", f), path.join(tools, f));
{ const [c, a, o] = shim("npm", ["ci", "--no-audit", "--no-fund", "--ignore-scripts"]); step(`Install pinned tools into ${tools}`, c, a, { cwd: tools, ...o }); }
step("Download the headless browser", process.execPath, [path.join(tools, "node_modules", "playwright-core", "cli.js"), "install", "--only-shell", "chromium"]);
// browser.mjs exits on import when it finds no tools, so point it at the new ones just for the import; the launch
// check below runs with PW_CORE removed from its env, so it proves the written record.
process.env.PW_CORE = path.join(tools, "node_modules", "playwright-core");
const { recordFile } = await import("./browser.mjs");
const { PW_CORE: _, ...checkEnv } = process.env;
fs.mkdirSync(path.dirname(recordFile), { recursive: true }); fs.writeFileSync(recordFile, tools + "\n"); console.log(`\n== Recorded the tools folder in ${recordFile}`);
step("Check the browser launches", process.execPath, [path.join(root, "scripts", "browser.mjs"), "--path"], { env: checkEnv });

const has = (bin) => { try { execFileSync(bin, ["-version"], { stdio: "ignore" }); return true; } catch { try { execFileSync(bin, ["--version"], { stdio: "ignore" }); return true; } catch { return false; } } };
const missing = [["ffmpeg", "video rendering and scroll films"], ["ffprobe", "video checks"], ["git", "every site"]].filter(([b]) => !has(process.env[b.toUpperCase()] || b));
console.log("\n== Optional tools");
for (const [b, why] of missing) console.log(`missing: ${b} (needed for ${why}); install it and put it on PATH, or set ${b.toUpperCase()} to its path`);
if (!missing.length) console.log("ffmpeg, ffprobe and git found");
scaffold();
register();
console.log("\nsite-factory tools ready.");
