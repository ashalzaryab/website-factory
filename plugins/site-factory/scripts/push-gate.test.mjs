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
