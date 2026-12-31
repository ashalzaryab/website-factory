// Stop: a turn that changed TypeScript in a site does not end on a type error.
// Runs the site's own tsc only when .ts/.tsx files changed since the last clean run.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { readInput, findWorkspace, findSite, stampPath, block } from "./lib.mjs";

const input = readInput();
if (input?.stop_hook_active) process.exit(0);
const cwd = input?.cwd || process.cwd();
const ws = findWorkspace(cwd);
if (!ws) process.exit(0);
const site = findSite(path.join(cwd, "x"), ws);
if (!site) process.exit(0);

const tsc = path.join(site, "node_modules", "typescript", "bin", "tsc");
if (!fs.existsSync(tsc) || !fs.existsSync(path.join(site, "tsconfig.json"))) process.exit(0);

const stamp = stampPath("tsc", site);
const strikes = stampPath("tsc-strikes", site + (input?.session_id || ""));
let last = 0;
try {
  last = fs.statSync(stamp).mtimeMs;
} catch {}

function newest(dir, depth = 0) {
  let max = 0;
  if (depth > 8) return 0;
  let entries = [];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return 0;
  }
  for (const e of entries) {
    if (e.name === "node_modules" || e.name.startsWith(".")) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) max = Math.max(max, newest(p, depth + 1));
    else if (/\.tsx?$/.test(e.name)) {
      try {
        max = Math.max(max, fs.statSync(p).mtimeMs);
      } catch {}
    }
  }
  return max;
}
if (newest(site) <= last) process.exit(0);

// Next.js writes its route types (LayoutProps, PageProps) only on build, dev or typegen. Without them a fresh
// or cleaned site fails tsc on code that is correct, so generate them first when they are missing.
const next = path.join(site, "node_modules", "next", "dist", "bin", "next");
if (fs.existsSync(next) && !fs.existsSync(path.join(site, ".next", "types"))) {
  try { execFileSync(process.execPath, [next, "typegen"], { cwd: site, stdio: "ignore", timeout: 25000 }); } catch {}
}

try {
  execFileSync(process.execPath, [tsc, "--noEmit", "-p", site], {
    cwd: site,
    stdio: ["ignore", "pipe", "pipe"],
    timeout: 145000, // with typegen's 25 s this stays under the hook's 180 s limit (hooks.json), so the check is never killed silently
  });
  fs.writeFileSync(stamp, String(Date.now()));
  try {
    fs.unlinkSync(strikes);
  } catch {}
  process.exit(0);
} catch (err) {
  let n = 0;
  try {
    n = Number(fs.readFileSync(strikes, "utf8")) || 0;
  } catch {}
  // After three blocked stops in a row, let the turn end so the owner sees the report.
  if (n >= 3) process.exit(0);
  try {
    fs.writeFileSync(strikes, String(n + 1));
  } catch {}
  const out = `${err.stdout || ""}${err.stderr || ""}`.split("\n").filter(Boolean).slice(0, 40).join("\n");
  block(
    `site-factory: type check failed in ${path.basename(site)}. Fix these before finishing, ` +
      `or report plainly that the build is not type-clean:\n${out || String(err.message).slice(0, 400)}`
  );
}
