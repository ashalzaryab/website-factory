// Self-check for push-gate.mjs. Run: node push-gate.test.mjs  (exits 1 on any failure)
// Uses its own config folder, so the machine's real on/off setting is never read or changed.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const script = path.join(here, "push-gate.mjs");
const session = `test-${process.pid}-${Date.now()}`;
const config = fs.mkdtempSync(path.join(os.tmpdir(), "pg-config-"));
const outside = fs.mkdtempSync(path.join(os.tmpdir(), "pg-"));
const env = { ...process.env, XDG_CONFIG_HOME: config };
const run = (input, cwd = outside) =>
  spawnSync(process.execPath, [script], { input: JSON.stringify({ session_id: session, cwd, ...input }), env }).status;
const bash = (command, cwd) => run({ hook_event_name: "PreToolUse", tool_input: { command } }, cwd);
const toggle = (flag) => spawnSync(process.execPath, [script, flag], { env }).status;

let failed = 0, total = 0;
const expect = (name, got, want) => { total++; if (got !== want) { failed++; console.log(`FAIL want ${want} got ${got}: ${name}`); } };

// Off by default: nothing is blocked.
expect("off by default: git push", bash("git push"), 0);
expect("off by default: gh --push", bash("gh repo create x --public --source=. --push"), 0);

// On: every push needs approval, wherever it runs.
expect("turn on", toggle("--on"), 0);
const blocked = [
  "git push", "git push origin main", 'git -C "own/my site" push', "cd own/site && git push --force-with-lease",
  "git -c http.extraHeader=x push", "gh repo create my-site --private --source=. --remote=origin --push",
  'bash -c "git push"', "sh -c 'git push origin main'", "eval 'git push'", `python3 -c "import os; os.system('git push')"`,
  `bash -c 'eval $1' x -m "git push"`, `b"a"sh -c 'eval $1' x -m "git push"`, 'git commit -m "$(git push)"',
  `git commit -q -m "fix the gate" && b"a"sh -c 'eval $1' x -m "git push"`, "git -C $HOME/x push",
  "GIT_DIR=/elsewhere/.git git push", "git push --receive-pack='touch /tmp/x' origin main", "git push -u origin main",
];
for (const c of blocked) { expect(c, bash(c), 2); expect(`${c} (from /)`, bash(c, "/"), 2); }
const allowed = [
  'git commit -m "fix push button"', "git commit -m 'push gate test'", "git status && git log --oneline", "npm run build",
  'git commit -m "push the fix"', 'git commit -m "it hid bash -c \\"git push\\" before"', "gh repo view owner/site",
];
for (const c of allowed) expect(c, bash(c), 0);

// Approval: a short "push approved" allows exactly one push; a long pasted text that mentions it does not.
run({ hook_event_name: "UserPromptSubmit", prompt: "x ".repeat(150) + "push approved" });
expect("long prompt does not approve", bash("git push"), 2);
// The phrase must be the whole message; spliced words and send-pack count as a push.
for (const pr of ["do not push approved yet", "push approved and fix the rest", "ok push approved"]) { run({ hook_event_name: "UserPromptSubmit", prompt: pr }); expect(`not an approval: ${pr}`, bash("git push"), 2); }
for (const c of ["git pu''sh origin main", "git pu\"\"sh", "git p\\\\ush", "git send-pack origin main", "bash -c 'git pu''sh'"]) expect(`spliced: ${c}`, bash(c), 2);
run({ hook_event_name: "UserPromptSubmit", prompt: "push approved" });
expect("approved push", bash("git push"), 0);
expect("approval is single use", bash("git push"), 2);

// While on, a session cannot switch the gate off or touch its setting.
const settingFile = path.join(config, "site-factory", "push-gate");
const edit = (file) => spawnSync(process.execPath, [script], { input: JSON.stringify({ session_id: session, cwd: outside, hook_event_name: "PreToolUse", tool_name: "Write", tool_input: { file_path: file } }), env }).status;
expect("session runs --off", bash(`node ${script} --off`), 2);
expect("session runs --off with quote splicing", bash(`node push-gate.mjs --o"f"f`), 2);
expect("session writes the setting via shell", bash(`echo off > ~/.config/site-factory/push-gate`), 2);
expect("session edits the setting file", edit(settingFile), 2);
expect("session edits an unrelated file", edit(path.join(outside, "notes.md")), 0);
expect("session writes an approval mark", edit(path.join(os.tmpdir(), "site-factory-push-abc")), 2);
expect("session forges an approval mark via shell", bash(`date +%s000 > /tmp/site-factory-push-abc`), 2);
if (process.platform === "darwin") expect("session edits the setting with other letter case", edit(settingFile.replace("site-factory", "Site-Factory")), 2);
expect("session turns it on again", bash(`node ${script} --on`), 0);
// Plain reads of the setting or its folder pass; a read chained to, or turned into, a write does not.
for (const c of ["cat ~/.config/site-factory/push-gate", "ls -la ~/.config/site-factory", "grep -n on ~/.config/site-factory/push-gate", "stat ~/.config/site-factory/push-gate"])
  expect(`plain read: ${c}`, bash(c), 0);
for (const c of ["cat ~/.config/site-factory/push-gate; echo off > ~/.config/site-factory/push-gate", "cat /dev/null > ~/.config/site-factory/push-gate",
  "ls ~/.config/site-factory && rm -f ~/.config/site-factory/push-gate", "cat $(echo ~/.config/site-factory/push-gate)", "cat ~/.config/site-factory/push-gate | tee x",
  "cat `echo x` ~/.config/site-factory/push-gate", "tee ~/.config/site-factory/push-gate", "cat ~/.config/site-factory/push-gate\nrm ~/.config/site-factory/push-gate",
  "find ~/.config/site-factory -delete", "cat\nrm -r ~/.config/site-factory", "ls\nmv ~/.config/site-factory /tmp/x", "cat\r\nrm ~/.config/site-factory/push-gate", "\ncat ~/.config/site-factory/push-gate\nrm x", "ls $XDG_CONFIG_HOME/site-factory", "cat x \\\n> ~/.config/site-factory/push-gate"])
  expect(`not a plain read: ${JSON.stringify(c)}`, bash(c), 2);
// The setting by its bare name after a cd: plain commands, no hiding.
for (const c of ["cd ~/.config; cd site-factory; echo off > push-gate", "cd ~/.config/../.config && cd site-factory && rm push-gate",
  "cd x; printf off | tee push-gate", "cd x; sed -i '' s/on/off/ push-gate", "cd x; mv push-gate old", "cd x; echo off >push-gate"])
  expect(`bare-name write: ${c}`, bash(c), 2);
for (const c of ["node push-gate.test.mjs > out.txt", "cp push-gate.mjs /tmp/copy.mjs", "grep -n block push-gate.mjs > /tmp/x"])
  expect(`script, not the setting: ${c}`, bash(c), 0);
expect("a commit message that quotes such a write", bash(`git commit -q -m "block echo off > push-gate after a cd"`), 0);
expect("the same write chained after a commit", bash(`git commit -q -m "x" && cd x; echo off > push-gate`), 2);

// Regression tests (2026-12 remediation): other names for the setting, missing session ids, unreadable input, races.
const links = fs.mkdtempSync(path.join(os.tmpdir(), "pg-links-"));
fs.symlinkSync(settingFile, path.join(links, "final"));
fs.symlinkSync(path.dirname(settingFile), path.join(links, "dir"));
fs.symlinkSync(path.relative(links, settingFile), path.join(links, "relative"));
fs.symlinkSync(path.join(path.dirname(settingFile), "not-yet"), path.join(links, "dangling"));
fs.linkSync(settingFile, path.join(links, "hard"));
expect("final-component symlink to the setting", edit(path.join(links, "final")), 2);
expect("parent folder symlink to the setting's folder", edit(path.join(links, "dir", "push-gate")), 2);
expect("relative symlink to the setting", edit(path.join(links, "relative")), 2);
expect("dangling symlink into the setting's folder", edit(path.join(links, "dangling")), 2);
expect("hard link to the setting", edit(path.join(links, "hard")), 2);
expect("new unrelated file next to the links", edit(path.join(links, "notes.md")), 0);
fs.mkdirSync(path.join(path.dirname(settingFile), "sub"));
fs.symlinkSync(path.join(path.dirname(settingFile), "sub"), path.join(links, "deep"));
expect("symlink then .. onto the setting", edit(`${links}/deep/../push-gate`), 2);
expect("relative path with .. onto the setting", spawnSync(process.execPath, [script], { input: JSON.stringify({ session_id: session, cwd: links, hook_event_name: "PreToolUse", tool_name: "Write", tool_input: { file_path: "deep/../push-gate" } }), env }).status, 2);
// A missing part, then `..`, then a link: the kernel refuses it, but a tool that tidies the path as text first would
// follow the link. Both readings are checked.
expect("missing part, .., then a link onto the setting", edit(`${links}/nope/../final`), 2);
expect("missing part, .., then a folder link onto the setting", edit(`${links}/nope/../dir/push-gate`), 2);
const elsewhere = fs.mkdtempSync(path.join(os.tmpdir(), "pg-else-"));
fs.mkdirSync(path.join(elsewhere, "a"));
fs.symlinkSync(path.join(elsewhere, "a"), path.join(links, "jump"));
expect("text reading: jump/.. collapsed as text lands on a link to the setting", edit(`${links}/jump/../final`), 2);
expect("missing part, .., unrelated file", edit(`${links}/nope/../notes.md`), 0);
const raw = (stdin) => spawnSync(process.execPath, [script], { input: stdin, env }).status;
expect("unreadable hook input while on", raw("{not json"), 2);
expect("empty hook input while on", raw(""), 2);
const noSession = (input) => spawnSync(process.execPath, [script], { input: JSON.stringify({ cwd: outside, ...input }), env }).status;
noSession({ hook_event_name: "UserPromptSubmit", prompt: "push approved" });
expect("no session id: approval does not apply", noSession({ hook_event_name: "PreToolUse", tool_input: { command: "git push" } }), 2);
expect("no session id: a session's approval is not borrowed", (run({ hook_event_name: "UserPromptSubmit", prompt: "push approved" }), noSession({ hook_event_name: "PreToolUse", tool_input: { command: "git push" } })), 2);
expect("that session's approval is still there", bash("git push"), 0);
// A mark dated in the future is not fresh (the test plays the part of a forged mark).
process.env.XDG_CONFIG_HOME = config;
const { stampPath } = await import("./lib.mjs");
fs.writeFileSync(stampPath("push", session), String(Date.now() + 60 * 60 * 1000));
expect("approval dated in the future", bash("git push"), 2);
// Two pushes at the same moment share one approval: exactly one goes through.
run({ hook_event_name: "UserPromptSubmit", prompt: "push approved" });
const { spawn } = await import("node:child_process");
const race = () => new Promise((res) => { const p = spawn(process.execPath, [script], { env }); p.on("close", res); p.stdin.end(JSON.stringify({ session_id: session, cwd: outside, hook_event_name: "PreToolUse", tool_input: { command: "git push" } })); });
const codes = await Promise.all([race(), race(), race(), race()]);
expect("one approval, four racing pushes: exactly one allowed", codes.filter((c) => c === 0).length, 1);
fs.rmSync(links, { recursive: true, force: true });

// A damaged setting counts as on.
fs.writeFileSync(settingFile, "garbled\n");
expect("damaged setting still gates", bash("git push"), 2);
// Off needs a real terminal: a script (no TTY) is refused.
expect("--off without a terminal is refused", toggle("--off"), 1);
expect("still on after refused --off", bash("git push"), 2);
// Off again (the owner, in their own terminal; simulated by writing the test's own setting): back to allowing.
fs.writeFileSync(settingFile, "off\n");
expect("off again: git push", bash("git push"), 0);

console.log(failed ? `${failed} failed` : `all ${total} passed`);
process.exit(failed ? 1 : 0);
