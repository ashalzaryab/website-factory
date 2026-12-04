// push-gate.mjs: optional push gate. When turned on, no git push runs unless the owner typed the exact phrase
// "push approved" as a short message in this session.
// What: UserPromptSubmit records the approval (valid 15 minutes, single use even under concurrent pushes, tied to the
//   session id; a call without one never gets an approval); PreToolUse (Bash) blocks any command that contains a git
//   push (or `gh ... --push`) without a fresh approval, in any folder; Write/Edit to the setting, by any path that lands
//   on it (symlink, hard link, other letter case), is blocked. While on, unreadable hook input is refused.
// When: every prompt and every Bash call, registered in hooks/hooks.json; it does nothing while turned off.
// Inputs: the hook JSON on stdin. Switch: `node push-gate.mjs --on` or `--off`, stored per user in
//   ~/.config/site-factory/push-gate (or $XDG_CONFIG_HOME/site-factory/push-gate). Off by default.
// Returns: exit 0 to allow; exit 2 with a message to block.
// DO NOT USE FOR: deciding which repo a push targets. That cannot be read reliably from shell text, so when
//   the gate is on every push needs approval, wherever it runs.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readInput, stampPath, block, canonPath, canonReadings, writeAtomic } from "./lib.mjs";

const setting = path.join(process.env.XDG_CONFIG_HOME || path.join(os.homedir(), ".config"), "site-factory", "push-gate");

if (process.argv[1] === fileURLToPath(import.meta.url) && /^--(on|off)$/.test(process.argv[2] || "")) {
  // Turning it off needs a real terminal: commands a Claude Code session runs never have one.
  if (process.argv[2] === "--off" && !(process.stdin.isTTY && process.stdout.isTTY)) {
    console.error("The push gate can only be turned off from your own terminal, not by a script or a Claude Code session.");
    process.exit(1);
  }
  fs.mkdirSync(path.dirname(setting), { recursive: true });
  fs.writeFileSync(setting, process.argv[2] === "--on" ? "on\n" : "off\n");
  console.log(`push gate ${process.argv[2] === "--on" ? "on" : "off"} (${setting})`);
  process.exit(0);
}

// Only a missing setting means off; anything other than exactly "off" (damaged, emptied) counts as on.
let on = false;
try { on = fs.readFileSync(setting, "utf8").trim() !== "off"; } catch {}
if (!on) process.exit(0);

const input = readInput();
// While on, a call the gate cannot read could be a push: refuse it rather than guess.
if (!input) block("Blocked by site-factory: the push gate is on and could not read this call's hook input, so it cannot tell whether it pushes. Retry; if it keeps failing, tell the owner.");
const event = input.hook_event_name;
// An approval belongs to one session: without a session id there is nothing to tie it to, so none is recorded or used.
const session = typeof input.session_id === "string" && input.session_id ? input.session_id : null;
const marker = session ? stampPath("push", session) : null;

if (event === "UserPromptSubmit") {
  const prompt = String(input?.prompt || "").trim();
  // The phrase must be the whole message: "do not push approved yet" or a long prompt that mentions it does not count.
  if (marker && /^push approved[.!]?$/i.test(prompt)) {
    try {
      writeAtomic(marker, String(Date.now()));
    } catch {} // no mark written: the push stays blocked, which is the safe side
  }
  process.exit(0);
}

if (event === "PreToolUse") {
  // While on, the gate cannot be switched off from inside a session: only the owner, in their own terminal.
  const offMsg = "Blocked by site-factory: the push gate can only be turned off by the owner, in their own terminal outside Claude Code.";
  const file = input?.tool_input?.file_path || input?.tool_input?.notebook_path;
  if (file) {
    // Where the write really lands: every symlink resolved, the final one and dangling ones included, case folded on
    // macOS and Windows (canonPath). The setting's folder is protected as a whole, and a hard link to the setting file
    // (same device and inode under another name) counts as the file itself.
    const base = input.cwd || process.cwd();
    const targets = canonReadings(file, base);
    const settingDir = canonPath(path.dirname(setting));
    if (targets.some((t) => t === canonPath(setting) || t === settingDir || t.startsWith(settingDir + path.sep))) block(offMsg);
    // stat the path exactly as the tool will open it (the kernel follows links and `..` itself); anything but
    // "does not exist" while the setting exists is refused, since the gate cannot rule the setting out.
    let b = null; try { b = fs.statSync(setting); } catch {}
    if (b) {
      try { const a = fs.statSync(path.isAbsolute(file) ? file : base + path.sep + file); if (a.dev === b.dev && a.ino === b.ino) block(offMsg); }
      catch (e) { if (e.code !== "ENOENT" && e.code !== "ENOTDIR") block(offMsg + ` (could not check the target: ${e.code})`); }
    }
    // The one-time approval mark must come from the owner's message, never from a file the session writes.
    if (targets.some((t) => /site-factory-push-/i.test(path.basename(t)) || /^site-factory-(\d+|u)$/i.test(path.basename(path.dirname(t))))) block(offMsg);
    process.exit(0);
  }
  const cmd = String(input?.tool_input?.command || "");
  const flat = cmd.replace(/["'\\]/g, ""); // quote splicing cannot hide the words
  if (/push-gate/.test(flat) && /--off\b/.test(flat)) block(offMsg);
  // Reading the setting or its folder is harmless: one plain read command (cat, ls, stat, head, tail, wc, grep) with no
  // operator, redirect, substitution or line break anywhere passes. Anything else that names them is refused.
  const plainRead = /^[ \t]*(?:cat|ls|stat|head|tail|wc|grep)[ \t][^;&|<>()`$\n\r\\]*$/.test(cmd); // spaces and tabs only: a line break is a second command
  if (!plainRead && /site-factory\/+push-gate\b|\.config\/+site-factory\b|XDG_CONFIG_HOME|site-factory-push-|site-factory-(?:\d+|u)\/+push-/i.test(flat)) block(offMsg);
  // Quoted text (commit messages, paths) is replaced by a token so "push" inside a message
  // does not count, while `git -C "my site" push` keeps its shape.
  const bare = cmd.replace(/"(?:\\.|[^"\\])*"|'[^']*'/g, "Q");
  // Only options may sit between git and push.
  const pushRe = /\bgit(?:\s+(?:-[Cc]\s+\S+|--?[\w-]+(?:=\S+)?))*\s+push\b/;
  // Fail closed: the raw text always counts, minus commit-message arguments only (-m, --message), so a push
  // hidden in any interpreter or wrapper (sh -c, python -c, xargs, eval) is still seen. Message text is
  // ignored only when the whole command is one plain `git commit` or `git tag` with no shell operators outside
  // quotes and no $ or backtick anywhere (those can run commands even inside a double-quoted message).
  const plainCommit = /^\s*git\s+(?:commit|tag)\b[^;&|<>()`$\n]*$/.test(bare) && !/[$`]/.test(cmd);
  const noMsg = plainCommit ? cmd.replace(/(?:\s-m|\s--message(?:=|\s))\s*(?:"(?:\\.|[^"\\])*"|'[^']*')/g, " -m Q") : cmd;
  // Also on the text with quotes and backslashes removed, so spliced words (pu''sh, p\ush) are seen, and for the
  // lower-level send-pack. A variable, eval or alias can still hide a push: this gate stops mistakes, not intent.
  const flatNoMsg = noMsg.replace(/["'\\]/g, "");
  // The setting written by its bare name after a cd (`cd ~/.config; cd site-factory; echo off > push-gate`): any write
  // to a word push-gate that is not the script (push-gate.mjs, push-gate.test.mjs) counts. A plain commit's message
  // text is not a write, so it is read with the message removed, as for pushes.
  const settingWord = String.raw`push-gate(?![\w.-])`;
  if (new RegExp(String.raw`>>?\s*\S*${settingWord}|\b(?:tee|rm|mv|cp|ln|install|truncate|dd|sed\s+-\S*i|perl\s+-\S*i)\b[^;&|\n]*${settingWord}`, "i").test(flatNoMsg)) block(offMsg);
  const gitPush = pushRe.test(bare) || pushRe.test(noMsg) || pushRe.test(flatNoMsg) || /\bgit\b[^\n;&|]*\bsend-pack\b/.test(flatNoMsg);
  const ghRe = /\bgh\b[^\n;&|]*\s--push\b/; // gh repo create --push
  const ghPush = ghRe.test(bare) || ghRe.test(noMsg);
  if (!gitPush && !ghPush) process.exit(0);

  // Single use, even for two pushes at the same moment: the mark is renamed away first, so only one call can claim it.
  let ok = false;
  if (marker) {
    const claimed = `${marker}.claimed-${process.pid}`;
    try {
      fs.renameSync(marker, claimed);
      const age = Date.now() - Number(fs.readFileSync(claimed, "utf8"));
      ok = age >= 0 && age < 15 * 60 * 1000; // a mark dated in the future is not fresh
    } catch {}
    try { fs.unlinkSync(claimed); } catch {}
  }
  if (ok) process.exit(0);
  if (!session) block("Blocked by site-factory: git push needs the owner's approval, and this call carries no session id, so no approval can apply to it. Ask the owner to push from their own terminal.");
  block(
    `Blocked by site-factory: git push needs the owner's approval. Stop and ask the owner to ` +
      `reply with the exact phrase "push approved" as its own short message. "Looks good", ` +
      `"ship it" and "go ahead" do not count. Each approval covers one push for 15 minutes. ` +
      `Local commits are always allowed.`
  );
}
process.exit(0);
