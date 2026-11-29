// factory-guard.mjs: a site session never changes the factory repo.
// What: when the session works inside a site folder (own/, clients/ or practice/ under the workspace, judged
//   by the current directory or the folder the session started in):
//   - PreToolUse Write/Edit/MultiEdit/NotebookEdit: blocks any file under the factory, meaning the data folder
//     factory/ and the repo clone website-factory/, whether or not they exist yet (symlinks resolved, case
//     ignored on macOS and Windows).
//   - PreToolUse Bash: allows by default and blocks only a plain write into the factory: a redirect into it, a
//     write command aimed at it (rm, mv, cp, touch, tee, mkdir, chmod, ln, dd, sed -i, find -delete, an output
//     option such as -o), git that changes it, or a package install inside it. Reads that merely mention the
//     factory (cd, variables, grep patterns, heredocs, git log, the perf command: a site's `npm run perf` given
//     the factory's browser path) are never blocked. It also records the git state (HEAD plus git status) of each
//     factory folder that is itself the top of a git repo (a repo before its first commit counts).
//   - PostToolUse Bash: records the state again (HEAD, git status, and fingerprints of the diff, the refs, untracked
//     files and ignored folders); if the command changed the factory by any route (a
//     variable, a glob, cd, a script), it reports the changed paths and tells the session to stop. A factory folder that did not exist
//     before the command and does now is reported as created. This is
//     the real control; the text check only stops the obvious cases before they run.
// When: every Write/Edit and Bash call, registered in hooks/hooks.json (PreToolUse and PostToolUse).
// Inputs: the hook JSON on stdin (hook_event_name, session_id, cwd, tool_input); CLAUDE_PROJECT_DIR.
// Returns: exit 0 to allow; exit 2 with a message to block (Pre) or to report a change (Post).
// DO NOT USE FOR: factory sessions (started at the workspace root or in website-factory/), which are not
//   touched. Limits: a factory that is not a git repo gets the text check only; a command that deletes the
//   guard's own record in the temp folder, or hides a file through the factory's own .git/info/exclude, escapes
//   it (deliberate tampering, not an accident: this guard stops mistakes, it is not a sandbox); a change made by another
//   session at the same moment is reported too (the message says so).
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { readInput, findWorkspace, block, stampPath, factoryDirs, MARKERS } from "./lib.mjs";

const input = readInput();
const tool = input?.tool_name || "";
const cwd = input?.cwd || process.cwd();
const ws = findWorkspace(cwd) || findWorkspace(process.env.CLAUDE_PROJECT_DIR);
if (!ws) process.exit(0);

// Canonical form: symlinks resolved on the deepest existing part, and lower case on macOS and Windows,
// whose default file systems ignore case (Website-Factory is the same folder as website-factory).
const fold = process.platform === "darwin" || process.platform === "win32";
function canon(p) {
  let head = path.resolve(p), tail = "";
  while (!fs.existsSync(head) && path.dirname(head) !== head) { tail = path.join(path.basename(head), tail); head = path.dirname(head); }
  try { head = fs.realpathSync.native(head); } catch {}
  const out = path.join(head, tail);
  return fold ? out.toLowerCase() : out;
}
const under = (p, root) => p === root || p.startsWith(root + path.sep);

// Both factory folders are protected whether or not they exist yet, so a site session cannot create one
// (lib.mjs MARKERS; factoryDirs lists only the existing ones).
const factories = MARKERS.map((d) => canon(path.join(ws, d)));
const inFactory = (p) => factories.some((f) => under(p, f));
const siteRoots = ["own", "clients", "practice"].map((d) => canon(path.join(ws, d)));
const inSite = (p) => !!p && siteRoots.some((r) => under(canon(p), r) && canon(p) !== r);
if (!inSite(cwd) && !inSite(process.env.CLAUDE_PROJECT_DIR)) process.exit(0);

const why =
  `Blocked by site-factory: this session works in a site folder, and a site session never changes the ` +
  `factory (factory/ or website-factory/). Write what the factory should learn into this site's own notes ` +
  `instead: docs/ledger-entry.md, docs/retro-lessons.md and docs/prompts.md (retro skill). The owner folds ` +
  `them into the factory later from a session opened at the workspace root ("/site-factory:retro fold <site>"). ` +
  `Reading the factory is always allowed (Read, cat, grep, ls, find, loops and variables included), and so is running its node scripts.`;

const file = input?.tool_input?.file_path || input?.tool_input?.notebook_path;
if (file && /^(Write|Edit|MultiEdit|NotebookEdit)$/.test(tool)) {
  if (inFactory(canon(path.resolve(cwd, file)))) block(why);
  process.exit(0);
}

// A factory folder's git state: HEAD plus every changed or untracked path. Null when git or the repo is missing.
function state(fdir) {
  // Repo-configured commands (fsmonitor, hooks) never run from here.
  const g = (...a) => spawnSync("git", ["-c", "core.fsmonitor=", "-c", "core.hooksPath=/dev/null", "-c", "core.excludesFile=/dev/null", "-C", fdir, ...a], { encoding: "utf8", timeout: 8000, maxBuffer: 64 * 1024 * 1024, env: { ...process.env, GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: "/dev/null" } });
  // git status and diff run clean filters and diff drivers named in the repo's own settings: when the factory repo
  // defines any, skip the state check rather than run them (reading the list runs nothing).
  const risky = g("config", "--local", "--get-regexp", "^(filter|diff|merge)\\..*\\.(clean|smudge|process|textconv|command|driver)$");
  if (risky.status === 0 && risky.stdout.trim()) return null;
  // Only a folder that is itself the top of a repo: a repo above it (the workspace, the home folder) is not the factory.
  const top = g("rev-parse", "--show-toplevel");
  if (top.status !== 0 || canon(top.stdout.trim()) !== canon(fdir)) return null;
  const head = g("rev-parse", "HEAD"), st = g("status", "--porcelain=v1", "-uall"), cfg = g("config", "--local", "--list");
  if (st.status !== 0) return null;
  // A repo before its first commit (an unborn branch) has no HEAD yet: watch it anyway.
  const unborn = head.status !== 0;
  // Fingerprints, so a second edit to an already modified file, a new branch or tag, or a write into an ignored
  // folder is seen too (git status alone does not change for those).
  const hash = (t) => crypto.createHash("sha1").update(t).digest("hex");
  const stats = (list) => hash(list.split("\0").filter(Boolean).slice(0, 5000).map((f) => { try { const x = fs.statSync(path.join(fdir, f)); return `${f}:${x.size}:${x.mtimeMs}`; } catch { return f; } }).join("\n"));
  // Before the first commit there is no HEAD to diff against: the staged and the unstaged diffs together.
  const dx = ["--no-ext-diff", "--no-textconv", "--binary"];
  const diff = unborn ? (g("diff", "--cached", ...dx).stdout || "") + "\n#unstaged\n" + (g("diff", ...dx).stdout || "") : g("diff", "HEAD", ...dx).stdout || "";
  const refs = g("for-each-ref", "--format=%(refname) %(objectname)").stdout || "";
  const untracked = stats(g("ls-files", "-o", "--exclude-standard", "-z").stdout || "");
  const ignored = stats(g("ls-files", "-o", "-i", "--exclude-standard", "--directory", "-z").stdout || "");
  return { head: unborn ? "unborn" : head.stdout.trim(), status: st.stdout + "\n#config\n" + cfg.stdout, finger: `${hash(diff)} ${hash(refs)} ${untracked} ${ignored}` };
}

if (tool === "Bash") {
  const raw = String(input?.tool_input?.command || "");
  const stamp = stampPath("fguard", `${input?.session_id || ""}\n${raw}`);
  if (input?.hook_event_name === "PostToolUse") {
    let before = null;
    try { before = JSON.parse(fs.readFileSync(stamp, "utf8")); fs.rmSync(stamp); } catch {}
    const stop = `Stop, do not try to undo it yourself, and tell the owner exactly which command ran. If the owner is changing ` +
      `the factory in another session right now, the change may be theirs: say so.`;
    for (const fdir of factoryDirs(ws)) {
      // A factory folder that exists now but was missing before the command: the command created it.
      if (before && !(fdir in before)) block(`site-factory: that command created the factory folder (${path.basename(fdir)}/), which a site session must never do.\n` + stop);
      const b = before?.[fdir], after = state(fdir);
      if (!b || !after || (b.head === after.head && b.status === after.status && b.finger === after.finger)) continue;
      const was = new Set(b.status.split("\n")), changed = after.status.split("\n").filter((l) => l && !was.has(l));
      block(
        `site-factory: that command changed the factory (${path.basename(fdir)}/), which a site session must never do.\n` +
        (b.head !== after.head ? `The factory's HEAD moved (${b.head.slice(0, 7)} to ${after.head.slice(0, 7)}).\n` : "") +
        (changed.length ? `Changed: ${changed.slice(0, 10).join("; ")}${changed.length > 10 ? " ..." : ""}\n` : "") +
        (!changed.length && b.head === after.head ? `A file already modified, a branch or tag, or an ignored folder changed (content check).\n` : "") +
        stop
      );
    }
    process.exit(0);
  }
  // Every existing factory folder gets a key (null when it is not a git repo), so one created later is noticed.
  const now = {};
  for (const fdir of factoryDirs(ws)) now[fdir] = state(fdir);
  try { fs.writeFileSync(stamp, JSON.stringify(now)); } catch {}

  // Text fed by a here-document to plain `cat` is data, not a command: notes that mention the factory may be
  // written into site files. Text fed to anything else (bash, sh, python, node...) can run, so it still counts.
  // Only when the WHOLE command is one plain `cat` with a quoted delimiter (so nothing in the text expands) and
  // at most one plain redirect: then the text is dropped and the redirect target is still checked below.
  let doc = raw.match(/^\s*cat\s*(>>?\s*[\w./-]+\s*)?<<-?\s*(['"])(\w+)\2\s*(>>?\s*[\w./-]+\s*)?\n[\s\S]*?\n\s*\3\s*$/);
  // Bash ends the document at the FIRST line equal to the delimiter: if one appears before the last line,
  // the lines after it would run as commands, so the shortcut does not apply.
  if (doc) { const lines = raw.replace(/\s+$/, "").split("\n"); if (lines.slice(1, -1).some((l) => l.replace(/^\t+/, "").trim() === doc[3])) doc = null; }
  const cmd = doc ? `cat ${doc[1] || ""}${doc[4] || ""}`.trim() : raw;
  if (!/(website-)?factory/i.test(cmd)) process.exit(0);
  // Allow by default, block only plain writes into the factory. A path counts only when it
  // resolves into the factory folder, from the working folder tracked through cd, cd .., cd - and subshells; reads
  // that merely mention the factory (cd, variables, grep patterns, heredocs, git log, the perf command: `npm run perf` with the factory's browser path) pass.
  // Anything this misses is caught after the command runs by the git-state check above.
  let dir = path.resolve(cwd), prevDir = dir;
  const stack = [];
  const resolves = (t) => { try { return inFactory(canon(path.resolve(dir, t))); } catch { return false; } };
  // A variable or backtick cannot be resolved: it counts only when a whole path segment is website-factory (a bare
  // factory segment is a common site folder name, so it is left to the PostToolUse git-state check). A glob counts
  // when a whole segment is website-factory (the old rule) or the folder before its first glob character
  // resolves into a factory folder.
  const isF = (t) => {
    if (!t) return false;
    const named = /(^|\/)website-factory(\/|$)/i.test(t);
    if (/[$`]/.test(t)) return named;
    const g = t.search(/[*?[{]/);
    if (g < 0) return resolves(t);
    const pre = t.slice(0, g);
    return named || resolves(pre.slice(0, pre.lastIndexOf("/") + 1) || ".");
  };
  // Tokenize one simple command: quotes, backslash escapes, comments and redirect operators.
  function tokens(part) {
    const out = []; let cur = null, q = "";
    const push = () => { if (cur !== null) out.push(cur); cur = null; };
    for (let i = 0; i < part.length; i++) {
      const c = part[i];
      if (q) { if (c === q) q = ""; else if (c === "\\" && q === '"' && i + 1 < part.length) cur += part[++i]; else cur += c; continue; }
      if (c === "'" || c === '"') { q = c; cur = cur ?? ""; continue; }
      if (c === "\\" && i + 1 < part.length) { cur = (cur ?? "") + part[++i]; continue; }
      if (/\s/.test(c)) { push(); continue; }
      if (c === "#" && cur === null) break; // a comment
      const op = part.slice(i).match(/^(?:&>>|&>|\d?>>|\d?>\||\d?>&|\d?>)/);
      if (op && (cur === null || /^\d$/.test(cur))) { cur = null; out.push({ op: op[0] }); i += op[0].length - 1; continue; }
      cur = (cur ?? "") + c;
    }
    push(); return out;
  }
  // Split into simple commands on ; && || | & and newlines outside quotes; ( and ) mark subshells.
  const parts = []; { let cur = "", q = "";
    for (let i = 0; i < cmd.length; i++) {
      const c = cmd[i];
      if (q) { cur += c; if (c === q) q = ""; else if (c === "\\" && q === '"') cur += cmd[++i] ?? ""; continue; }
      if (c === "\\") { cur += c + (cmd[++i] ?? ""); continue; }
      if (c === "'" || c === '"') { q = c; cur += c; continue; }
      if (c === "#" && /(^|\s)$/.test(cur)) { while (i < cmd.length && cmd[i] !== "\n") i++; parts.push(cur); cur = ""; continue; }
      if (c === ";" || c === "\n" || (c === "|" && cmd[i - 1] !== ">") || (c === "&" && cmd[i + 1] !== ">" && cmd[i - 1] !== ">")) { parts.push(cur); cur = ""; if ((c === "|" || c === "&") && cmd[i + 1] === c) i++; continue; }
      cur += c;
    }
    parts.push(cur); }
  const anyFactory = (tokens(cmd).some((t) => typeof t === "string" && isF(t))); // for xargs
  const WRITE_ALL = new Set(["rm", "rmdir", "touch", "mkdir", "chmod", "chown", "truncate", "tee", "patch", "shred", "gzip", "gunzip", "bzip2", "xz", "zstd"]);
  const WRITE_DEST = new Set(["cp", "mv", "rsync", "install", "ln"]);
  const GIT_READ = new Set(["log", "show", "diff", "status", "blame", "ls-files", "grep", "rev-parse", "describe", "shortlog", "cat-file", "ls-tree", "rev-list", "merge-base", "show-ref", "ls-remote", "for-each-ref", "reflog", "whatchanged", "version", "help", "count-objects", "name-rev", "check-ignore", "var"]);
  const gitListOnly = { branch: /^(-l|--list|-a|--all|-r|--remotes|-v|-vv|--show-current|--contains|--merged|--no-merged)$/, tag: /^(-l|--list|-n\d*|--contains|--merged|--points-at)$/, remote: /^(-v|--verbose|show|get-url)$/, stash: /^(list|show)$/, config: /^(--get|--get-all|--get-regexp|--list|-l|--show-origin|--show-scope|--name-only)$/, worktree: /^list$/, notes: /^(list|show)$/ };
  for (const raw0 of parts) {
    let p = raw0.trim(); if (!p) continue;
    let opened = 0; while (p.startsWith("(")) { stack.push(dir); p = p.slice(1).trim(); opened++; }
    let closes = 0; while (p.endsWith(")") && stack.length) { p = p.slice(0, -1).trim(); closes++; }
    let t = tokens(p);
    // Redirects: the target after > >> >| &> 2> (not a descriptor copy like >&1 or 2>&1).
    for (let i = 0; i < t.length; i++) if (t[i] && t[i].op && /^(?!.*&$)/.test(t[i].op) || (t[i] && t[i].op && /&>/.test(t[i].op))) {
      const target = t[i + 1];
      if (typeof target === "string" && !/^&?\d$/.test(target) && target !== "/dev/null" && isF(target)) block(why);
    }
    const words = []; for (let i = 0; i < t.length; i++) { if (t[i] && t[i].op) { i++; continue; } words.push(t[i]); }
    // Strip prefixes that run another command: assignments, keywords, time, command, nohup, env, sudo.
    let k = 0;
    const skip = { env: /^(-i|--ignore-environment|-0|--null)$/, sudo: /^-[A-Za-z]+$/ };
    for (;;) {
      const w = words[k];
      if (w === undefined) break;
      if (/^\w+=/.test(w) || /^(do|then|else|elif|if|while|until|!|\{|time|command|builtin|nohup|exec)$/.test(w)) { k++; continue; }
      if (w === "env" || w === "sudo") { k++; while (words[k] !== undefined && (skip[w].test(words[k]) || /^\w+=/.test(words[k]))) { if (w === "sudo" && /^-[ug]$/.test(words[k])) k++; else if (w === "env" && words[k] === "-u") k++; k++; } continue; }
      break;
    }
    let word = (words[k] || "").split("/").pop();
    let args = words.slice(k + 1);
    if (word === "xargs") { // the command xargs runs gets its paths from the pipe
      let j = 0; while (args[j] !== undefined && args[j].startsWith("-")) { if (/^-(I|n|P|L|d|s|E|a)$/.test(args[j])) j++; j++; }
      const inner = (args[j] || "").split("/").pop();
      if ((WRITE_ALL.has(inner) || WRITE_DEST.has(inner) || inner === "sed") && (anyFactory || resolves("."))) block(why);
      continue;
    }
    const plain = args.filter((x) => !x.startsWith("-"));
    if (word === "cd" || word === "pushd") { const to = plain[0] === "-" ? prevDir : plain[0] ? path.resolve(dir, plain[0]) : process.env.HOME || dir; prevDir = dir; if (!/[*?$`]/.test(plain[0] || "")) dir = to; }
    else if (word === "popd" && stack.length) dir = stack.pop();
    else {
      // Long output options of any command, and the short ones whose meaning is an output path.
      for (let i = 0; i < args.length; i++) {
        const m = args[i].match(/^--(?:output|outdir|out-dir|output-dir|out-file|outfile|output-document|directory-prefix)(?:=(.*))?$/);
        if (m && isF(m[1] ?? args[i + 1])) block(why);
        if (["sort", "curl", "wget", "gcc", "cc", "clang"].includes(word) && /^-[oOP]$/.test(args[i]) && args[i + 1] && isF(args[i + 1])) block(why);
      }
      if (word === "wget" || (word === "curl" && args.some((x) => /^-\w*O/.test(x)))) { if (!args.some((x) => /^(-O|-P|-o|--output)/.test(x)) && resolves(".")) block(why); }
      if (word === "git") {
        let repo = dir, i = 0, explicit = false;
        while (i < args.length) {
          const x = args[i];
          if (x === "-C") { repo = path.resolve(repo, args[i + 1] || ""); explicit = true; i += 2; continue; }
          if (/^-C./.test(x)) { repo = path.resolve(repo, x.slice(2)); explicit = true; i++; continue; }
          if (x === "-c") { i += 2; continue; }
          const gd = x.match(/^--(?:git-dir|work-tree)(?:=(.*))?$/); if (gd) { const v = gd[1] ?? args[i + 1]; if (isF(v)) { repo = factories[0]; explicit = true; } i += gd[1] !== undefined ? 1 : 2; continue; }
          if (x.startsWith("-")) { i++; continue; }
          break;
        }
        const sub = args[i] || "", rest = args.slice(i + 1);
        const read = GIT_READ.has(sub) || (gitListOnly[sub] && (sub === "config" ? rest.some((r) => gitListOnly.config.test(r)) : rest.length === 0 || rest.every((r) => gitListOnly[sub].test(r) || r.startsWith("--format"))));
        let inRepo; try { inRepo = inFactory(canon(repo)); } catch { inRepo = false; }
        const pathInF = rest.some((r) => !r.startsWith("-") && (() => { try { return inFactory(canon(path.resolve(repo, r))); } catch { return false; } })());
        if (!read && (inRepo || pathInF)) block(why);
      } else if (/^(npm|pnpm|yarn|bun|npx)$/.test(word)) {
        let tdir = dir; for (let i = 0; i < args.length; i++) { const m = args[i].match(/^--(?:prefix|cwd|dir)(?:=(.*))?$/); if (m) tdir = path.resolve(dir, m[1] ?? args[i + 1] ?? ""); if (args[i] === "-C") tdir = path.resolve(dir, args[i + 1] || ""); }
        let subc = ""; for (let i = 0; i < args.length; i++) { if (/^--(prefix|cwd|dir)$/.test(args[i]) || args[i] === "-C") { i++; continue; } if (args[i].startsWith("-")) continue; subc = args[i]; break; }
        const changes = word === "npx" || /^(i|ci|install|add|remove|rm|uninstall|update|up|upgrade|link|run|run-script|exec|dlx|init|create)$/.test(subc);
        let inT; try { inT = inFactory(canon(tdir)); } catch { inT = false; }
        if (changes && inT) block(why);
      } else if (word === "sed" || word === "perl" || word === "awk") {
        const inPlace = args.some((x) => /^-[a-zA-Z]*i/.test(x) || x.startsWith("--in-place")) || (word === "awk" && args.includes("inplace"));
        // sed's w command writes the file named after it: w FILE, or s/a/b/w FILE.
        if (word === "sed" && args.some((x) => [...x.matchAll(/(?:^|[;\s}]|\/)w\s*([^\s;}]+)/g)].some((m) => isF(m[1])))) block(why);
        if (inPlace) {
          const hasScriptOpt = args.some((x) => /^(-e|-f|--expression|--file)/.test(x)) || (word === "perl" && args.some((x) => /^-\w*e$/.test(x)));
          const files = plain.filter((x) => x !== "inplace").slice(hasScriptOpt ? 0 : 1).filter((x, idx, a) => !(word === "sed" && x === "" ));
          if (files.some(isF)) block(why);
        }
      } else if (word === "find") {
        const roots = []; for (const x of args) { if (x.startsWith("-") || x === "(" || x === "!") break; roots.push(x); }
        const writes = args.some((x) => /^-(delete|fprint\w*|fls)$/.test(x)) || args.some((x, i) => /^-(exec|execdir|ok|okdir)$/.test(x) && (WRITE_ALL.has((args[i + 1] || "").split("/").pop()) || WRITE_DEST.has((args[i + 1] || "").split("/").pop()) || ((args[i + 1] || "") === "sed" && args.slice(i + 1).some((y) => /^-[a-zA-Z]*i/.test(y)))));
        const outFile = args.some((x, i) => /^-(fprint\w*|fls)$/.test(x) && isF(args[i + 1]));
        if (outFile || (writes && (roots.length ? roots.some(isF) : resolves(".")))) block(why);
      } else if (word === "dd") { if (args.some((x) => x.startsWith("of=") && isF(x.slice(3)))) block(why); }
      else if (word === "unzip") { const d = args.indexOf("-d"); if (d >= 0 ? isF(args[d + 1]) : resolves(".")) block(why); }
      else if (word === "tar") { if (args.some((x) => /^-?\w*x/.test(x) || x === "--extract")) { const c = args.indexOf("-C"); if (c >= 0 ? isF(args[c + 1]) : resolves(".")) block(why); } }
      else if (["prettier", "eslint", "biome"].includes(word) && args.some((x) => /^--(write|fix)$/.test(x) || x === "format")) { if (plain.some(isF)) block(why); }
      else if (WRITE_DEST.has(word)) {
        const ti = args.findIndex((x) => x === "-t" || x.startsWith("--target-directory"));
        const dest = ti >= 0 ? (args[ti].includes("=") ? args[ti].split("=")[1] : args[ti + 1]) : plain[plain.length - 1];
        if (isF(dest)) block(why);
      } else if (WRITE_ALL.has(word)) {
        let targets = plain;
        if (word === "chmod" || word === "chown") targets = plain.slice(1);
        if (word === "touch") targets = args.filter((x, i) => !x.startsWith("-") && !/^(-r|--reference|-d|-t)$/.test(args[i - 1] || ""));
        if (targets.some(isF)) block(why);
      }
    }
    for (let c = 0; c < closes; c++) if (stack.length) dir = stack.pop();
  }
}
process.exit(0);
