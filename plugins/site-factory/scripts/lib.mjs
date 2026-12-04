// Shared helpers for the site-factory hooks. No dependencies.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";

// The hook's JSON object, or null when stdin is empty, unreadable, not JSON or not an object. Each hook decides
// what null means: the guards refuse when they cannot tell whether a call touches what they protect.
export function readInput() {
  try {
    const v = JSON.parse(fs.readFileSync(0, "utf8"));
    return v && typeof v === "object" && !Array.isArray(v) ? v : null;
  } catch {
    return null;
  }
}

// Canonical form of a path that may not exist yet, resolved one part at a time the way the kernel does: every symlink
// followed, dangling ones too (a link whose target is missing still decides where a write lands), a relative link read
// against the real folder holding it, and `..` applied after the link before it (path.resolve would collapse `link/..`
// as text). Lower case on macOS and Windows, whose default file systems ignore case.
const fold = process.platform === "darwin" || process.platform === "win32";
// base: the folder a relative p is read from (default the process's). Callers pass it here, never path.resolve first.
export function canonPath(p, base = process.cwd()) {
  const split = (abs) => { const root = path.parse(abs).root; return [root, abs.slice(root.length).split(/[\\/]+/).filter((x) => x && x !== ".")]; };
  let [cur, todo] = split(path.isAbsolute(p) ? p : base + path.sep + p);
  let hops = 0;
  while (todo.length) {
    const part = todo.shift();
    if (part === "..") { cur = path.dirname(cur); continue; }
    const next = path.join(cur, part);
    // Every part is checked, even after a missing one: `missing/../link` climbs back to real folders.
    let link = null;
    try { if (fs.lstatSync(next).isSymbolicLink() && hops++ < 40) link = fs.readlinkSync(next); } catch {}
    if (link !== null) { const [r, rest] = split(path.isAbsolute(link) ? link : cur + path.sep + link); cur = r; todo = [...rest, ...todo]; continue; }
    cur = next;
  }
  return fold ? cur.toLowerCase() : cur;
}
// Both ways a tool may read the path: the kernel's (above), and as text first (path.resolve collapses `x/..` before
// any link is followed). A guard blocks when either reading lands on what it protects.
export const canonReadings = (p, base = process.cwd()) => [canonPath(p, base), canonPath(path.resolve(base, p))];

// Write a small state file in one step: a reader sees the old content or the new, never half of it.
export function writeAtomic(file, data) {
  const tmp = `${file}.${process.pid}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  fs.writeFileSync(tmp, data, { mode: 0o600, flag: "wx" });
  fs.renameSync(tmp, file);
}

// Workspaces the user registered themselves (setup.mjs writes this list in the user's own settings folder). A folder
// cannot register itself, so a downloaded project that merely contains factory/LEDGER.md or website-factory/LEDGER.md is never treated
// as a workspace and no hook runs its code.
export const workspacesFile = path.join(process.env.XDG_CONFIG_HOME || path.join(os.homedir(), ".config"), "site-factory", "workspaces");
const realOf = (p) => { try { return fs.realpathSync.native(p); } catch { return path.resolve(p); } };
export function trustedWorkspaces() {
  try { return fs.readFileSync(workspacesFile, "utf8").split("\n").map((l) => l.trim()).filter(Boolean).map(realOf); } catch { return []; }
}
export function trustWorkspace(dir) {
  const real = realOf(dir), have = trustedWorkspaces();
  if (have.includes(real)) return false;
  fs.mkdirSync(path.dirname(workspacesFile), { recursive: true });
  fs.appendFileSync(workspacesFile, real + "\n");
  return true;
}

// A workspace holds the user's data in factory/ (factory/LEDGER.md); a maintainer's workspace may also hold a clone
// of the factory repo as website-factory/ with its own LEDGER.md. Either marks it; registration is still required.
export const MARKERS = ["factory", "website-factory"];
export function factoryDirs(ws) { return MARKERS.map((m) => path.join(ws, m)).filter((d) => fs.existsSync(d)); }

// The workspace is the nearest ancestor that contains factory/LEDGER.md or website-factory/LEDGER.md AND is registered (above).
// Hooks do nothing outside it, so other projects on this machine are unaffected.
export function findWorkspace(start) {
  const found = findWorkspaceUnchecked(start);
  return found && trustedWorkspaces().includes(realOf(found)) ? found : null;
}
export function findWorkspaceUnchecked(start) {
  if (!start) return null;
  let dir = path.resolve(start);
  try {
    if (fs.existsSync(dir) && !fs.statSync(dir).isDirectory()) dir = path.dirname(dir);
  } catch {
    dir = path.dirname(dir);
  }
  for (let i = 0; i < 40; i++) {
    if (MARKERS.some((m) => fs.existsSync(path.join(dir, m, "LEDGER.md")))) return dir;
    const up = path.dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
  return null;
}

// A site is the nearest ancestor (below the workspace root) that has a package.json.
export function findSite(start, workspace) {
  if (!start || !workspace) return null;
  let dir = path.resolve(start);
  try {
    if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) dir = path.dirname(dir);
  } catch {
    dir = path.dirname(dir);
  }
  const ws = path.resolve(workspace);
  const homes = MARKERS.map((m) => path.join(ws, m));
  while (dir.startsWith(ws + path.sep)) {
    if (homes.some((h) => dir === h || dir.startsWith(h + path.sep))) return null;
    if (fs.existsSync(path.join(dir, "package.json"))) return dir;
    dir = path.dirname(dir);
  }
  return null;
}

export function inBuildOutput(file) {
  const parts = path.resolve(file).split(path.sep);
  return parts.includes("node_modules") || parts.includes(".next") || parts.includes(".git");
}

export function stampPath(kind, key) {
  const h = crypto.createHash("sha1").update(String(key)).digest("hex").slice(0, 16);
  // A folder only this user can enter, so nobody else on a shared machine can plant a link under a stamp name.
  const uid = typeof process.getuid === "function" ? process.getuid() : "u";
  const dir = path.join(os.tmpdir(), `site-factory-${uid}`);
  // If the folder cannot be made or is not safely ours, a per-process name that nothing else will ever match: an approval
  // or a snapshot then simply is not found, which every caller treats as "not approved" or "cannot verify".
  try { fs.mkdirSync(dir, { recursive: true, mode: 0o700 }); const st = fs.lstatSync(dir); if (!st.isDirectory() || st.isSymbolicLink() || (uid !== "u" && st.uid !== uid)) return path.join(os.tmpdir(), `site-factory-denied-${process.pid}`); }
  catch { return path.join(os.tmpdir(), `site-factory-denied-${process.pid}`); }
  return path.join(dir, `${kind}-${h}`);
}

export function block(message) {
  process.stderr.write(message.trim() + "\n");
  process.exit(2);
}
