// push-gate.mjs: optional push gate. When turned on, no git push runs unless the owner typed the exact phrase
// "push approved" as a short message in this session.
// What: UserPromptSubmit records the approval (valid 15 minutes, single use); PreToolUse (Bash) blocks any
//   command that contains a git push (or `gh ... --push`) without a fresh approval, in any folder.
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
import { readInput, stampPath, block } from "./lib.mjs";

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
const event = input?.hook_event_name;
const session = input?.session_id || "no-session";
const marker = stampPath("push", session);

if (event === "UserPromptSubmit") {
  const prompt = String(input?.prompt || "").trim();
  // The phrase must be the whole message: "do not push approved yet" or a long prompt that mentions it does not count.
  if (/^push approved[.!]?$/i.test(prompt)) {
    try {
      fs.writeFileSync(marker, String(Date.now()));
    } catch {}
  }
  process.exit(0);
}

if (event === "PreToolUse") {
  // While on, the gate cannot be switched off from inside a session: only the owner, in their own terminal.
  const offMsg = "Blocked by site-factory: the push gate can only be turned off by the owner, in their own terminal outside Claude Code.";
  const file = input?.tool_input?.file_path || input?.tool_input?.notebook_path;
  if (file) {
    // macOS and Windows ignore letter case, so compare folded paths; the setting's folder is matched by its real path.
    const fold = (p) => (process.platform === "darwin" || process.platform === "win32" ? p.toLowerCase() : p);
    const target = path.resolve(input?.cwd || ".", file);
    let parent = path.dirname(target);
    try { parent = fs.realpathSync(parent); } catch {}
    let settingDir = path.dirname(setting);
    try { settingDir = fs.realpathSync(settingDir); } catch {}
    if (fold(target) === fold(setting) || fold(parent) === fold(settingDir)) block(offMsg);
    // The one-time approval mark must come from the owner's message, never from a file the session writes.
    if (/site-factory-push-/i.test(path.basename(target)) || /^site-factory-(\d+|u)$/.test(path.basename(path.dirname(target)))) block(offMsg);
    process.exit(0);
  }
  const cmd = String(input?.tool_input?.command || "");
  const flat = cmd.replace(/["'\\]/g, ""); // quote splicing cannot hide the words
  if (/push-gate/.test(flat) && /--off\b/.test(flat)) block(offMsg);
  if (/site-factory\/+push-gate\b|\.config\/+site-factory\b|XDG_CONFIG_HOME|site-factory-push-|site-factory-(?:\d+|u)\/+push-/i.test(flat)) block(offMsg);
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
  const gitPush = pushRe.test(bare) || pushRe.test(noMsg) || pushRe.test(flatNoMsg) || /\bgit\b[^\n;&|]*\bsend-pack\b/.test(flatNoMsg);
  const ghRe = /\bgh\b[^\n;&|]*\s--push\b/; // gh repo create --push
  const ghPush = ghRe.test(bare) || ghRe.test(noMsg);
  if (!gitPush && !ghPush) process.exit(0);

  let ok = false;
  try {
    const t = Number(fs.readFileSync(marker, "utf8"));
    ok = Date.now() - t < 15 * 60 * 1000;
  } catch {}
  if (ok) {
    try {
      fs.unlinkSync(marker);
    } catch {}
    process.exit(0);
  }
  block(
    `Blocked by site-factory: git push needs the owner's approval. Stop and ask the owner to ` +
      `reply with the exact phrase "push approved" as its own short message. "Looks good", ` +
      `"ship it" and "go ahead" do not count. Each approval covers one push for 15 minutes. ` +
      `Local commits are always allowed.`
  );
}
process.exit(0);
