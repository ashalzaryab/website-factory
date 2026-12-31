// Self-check for factory-guard.mjs. Run: node factory-guard.test.mjs  (exits 1 on any failure)
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const script = path.join(here, "factory-guard.mjs");
const ws = path.resolve(here, "../../../.."); // the workspace root (holds website-factory/)
// An isolated settings folder with this test's workspace registered (hooks act only in registered workspaces).
process.env.XDG_CONFIG_HOME = fs.mkdtempSync(path.join(os.tmpdir(), "sf-conf-"));
const { trustWorkspace } = await import("./lib.mjs");
trustWorkspace(ws);
const site = path.join(ws, "clients", "some-client", "website");
const run = (cwd, input, project = ws) =>
  spawnSync(process.execPath, [script], {
    input: JSON.stringify({ hook_event_name: "PreToolUse", cwd, ...input }),
    env: { ...process.env, CLAUDE_PROJECT_DIR: project },
  }).status;
const edit = (cwd, file, project) => run(cwd, { tool_name: "Edit", tool_input: { file_path: file } }, project);
const bash = (cwd, command, project) => run(cwd, { tool_name: "Bash", tool_input: { command } }, project);
const F = path.join(ws, "website-factory");
const D = path.join(ws, "factory"); const madeD = !fs.existsSync(D); fs.mkdirSync(D, { recursive: true }); if (!fs.existsSync(path.join(D, "LEDGER.md"))) fs.writeFileSync(path.join(D, "LEDGER.md"), "# Ledger\n");
// A symlink outside the workspace that points at the factory.
const link = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "fg-")), "f");
fs.symlinkSync(F, link);

const cases = [
  // site session: factory writes blocked
  ["edit factory file from site", edit(site, `${F}/LEDGER.md`), 2],
  ["edit factory by relative path", edit(site, "../../../website-factory/LEDGER.md"), 2],
  ["git -C factory commit", bash(site, `git -C ${F} commit -m x`), 2],
  ["cd factory then git add", bash(site, "cd ../../../website-factory && git add -A"), 2],
  ["redirect into factory", bash(site, "echo x >> ../../../website-factory/LEDGER.md"), 2],
  ["sed -i on factory", bash(site, `sed -i '' 's/a/b/' ${F}/LEDGER.md`), 2],
  ["cp into factory", bash(site, `cp docs/retro-lessons.md ${F}/docs/`), 2],
  ["rm in factory", bash(site, `rm ${F}/LEDGER.md`), 2],
  ["site started in site folder, cwd moved to root", edit(ws, `${F}/LEDGER.md`, site), 2],
  ["other letter case", edit(site, `${ws}/Website-Factory/LEDGER.md`), process.platform === "darwin" ? 2 : 0],
  ["symlink into factory", edit(site, `${link}/LEDGER.md`), 2],
  ["cp -t into factory", bash(site, `cp -t ${F}/docs notes.md`), 2],
  ["pushd into factory", bash(site, `pushd ${F}`), 0],
  ["dd into factory", bash(site, `dd if=x of=${F}/LEDGER.md`), 2],
  ["python writes factory", bash(site, `python3 -c "open('${F}/x','w')"`), 0],
  ["git log on factory", bash(site, `git -C ${F} log --oneline`), 0],
  ["git checkout in factory", bash(site, `git -C ${F} checkout -- .`), 2],
  ["cat redirected into factory", bash(site, `cat notes.md > ${F}/LEDGER.md`), 2],
  ["grep the factory", bash(site, `grep -rn hero ${F}/plugins`), 0],
  ["find in factory", bash(site, `find ${F} -name '*.md'`), 0],
  ["find -delete in factory", bash(site, `find ${F} -name x -delete`), 2],
  ["commit message runs code", bash(site, `git commit -m "$(touch ${F}/x)"`), 0],
  ["sed w writes factory", bash(site, `sed -n 'w ${F}/x' notes.md`), 2],
  ["sed strict print", bash(site, `sed -n '1,20p' ${F}/LEDGER.md`), 0],
  ["find -fls writes", bash(site, `find . -fls ${F}/x`), 2],
  ["rg --pre runs code", bash(site, `rg --pre ./x.sh foo ${F}`), 0],
  ["sed print then -e write", bash(site, `sed -n '1p' -e 'w ${F}/x' notes.md`), 2],
  ["process substitution write", bash(site, `cat ${F}/LEDGER.md >(tee ${F}/x)`), 0],
  ["env var on a read", bash(site, `LESSOPEN='|touch x' cat ${F}/LEDGER.md`), 0],
  ["-m stripped only for git commit", bash(site, `grep -m "1" foo ${F}/LEDGER.md`), 0],
  ["non-commit -m hiding a write", bash(site, `tee -m "x" ${F}/x`), 2],
  ["read with stderr to null", bash(site, `ls ${F}/plugins 2>/dev/null`), 0],
  ["node script with substitution", bash(site, `node ${F}/x.mjs $(touch ${F}/y)`), 0],
  ["single & chaining a write", bash(site, `cat ${F}/LEDGER.md & touch ${F}/x`), 2],
  ["redirect target with substitution", bash(site, `cat ${F}/LEDGER.md > $(echo ${F}/x)`), 0],
  ["node script via ..", bash(site, `node ${F}/../x.mjs`), 0],
  ["stderr merged read", bash(site, `grep -rn x ${F}/plugins 2>&1`), 0],
  ["glued 2>&1 is not stripped", bash(site, `cat ${F}/LEDGER.md x2>&1touch ${F}/y`), 0],
  ["stderr merged then piped", bash(site, `grep -rn x ${F}/plugins 2>&1 | head`), 0],
  // here-documents: text fed to cat is data; text fed to a shell or interpreter can run
  ["cat heredoc note into a site file", bash(site, `cat >> CHECKLIST.md <<'EOF'\n- the website-factory guard blocked a read\nEOF`), 0],
  ["cat heredoc into the factory", bash(site, `cat > ${F}/x.md <<'EOF'\nhello\nEOF`), 2],
  ["bash heredoc running in the factory", bash(site, `bash <<'EOF'\ncd ${F} && git add -A\nEOF`), 2],
  ["python heredoc writing the factory", bash(site, `python3 <<'EOF'\nopen('${F}/x','w')\nEOF`), 0],
  ["cat heredoc piped into a shell", bash(site, `cat <<'EOF' | bash\ncd ${F} && git add -A\nEOF`), 2],
  ["unquoted delimiter expands", bash(site, `cat >> notes.md <<EOF\n$(touch ${F}/x)\nEOF`), 0],
  ["second command after the heredoc", bash(site, `cat >> notes.md <<'EOF'\nwebsite-factory note\nEOF\ncd ${F} && git add -A`), 2],
  ["delimiter repeated inside the text", bash(site, `cat >> notes.md <<'EOF'\nhi\nEOF\ncd ${F} && git add -A\nEOF`), 2],
  // harmless reads and site writes the old parser blocked
  ...[`git -C ${F} branch`, `git -C ${F} remote -v`, `git -C ${F} tag`, `git -C ${F} stash list`, `git -C ${F} config --get user.name`,
      `git -C ${F} show-ref`, `git -C ${F} for-each-ref`, `git -C ${F} rev-list -3 HEAD`, `git -c core.pager=cat -C ${F} log -1`,
      `find ${F} -name '*.md' -exec grep -l hero {} \\;`, `cd ${F} && ls; cd - ; echo x > a.txt`, `(cd ${F} && ls); echo x > a.txt`,
      `cd ${F} && cd .. && echo x > own-notes.txt`, `rm docs/website-factory-notes.md`, `touch docs/website-factory-notes.md`,
      `echo x > docs/website-factory-notes.md`, `sed -i '' 's/a/b/' docs/website-factory-notes.md`, `rm docs/a # website-factory`,
      `ls -o ${F}`, `touch -r ${F}/LEDGER.md docs/a`, `unzip ${F}/a.zip -d docs/`, `echo "x > ${F}/a" | cat`, `echo it's fine; ls ${F}`,
    ].map((c) => [`allowed: ${c.slice(0, 50)}`, bash(site, c), 0]),
  // plain writes that passed the old parser
  ...[`echo x >| ${F}/a`, `echo x &> ${F}/a`, `wget -O ${F}/a https://x`, `curl -o ${F}/a https://x`, `curl -O --output-dir ${F} https://x`,
      `tar -xf a.tar -C ${F}`, `gzip ${F}/LEDGER.md`, `prettier --write ${F}/a.md`, `npm --prefix ${F} install x`, `pnpm -C ${F} add x`,
      `yarn --cwd ${F} add x`, `git --git-dir=${F}/.git commit -m x`, `git -C ${F}/.. add website-factory/x`, `git -C${F} commit -m x`,
      `sed 's/a/b/w ${F}/o' notes.md`, `sed -i '' 's/a/b/' ${F}/a docs/b`, `find ${F} -name x | xargs rm`, `\\rm ${F}/a`, `time touch ${F}/a`,
      `command rm ${F}/a`, `nohup rm ${F}/a`, `env -i rm ${F}/a`, `sudo -u x rm ${F}/a`, `echo don\\'t; touch ${F}/a`,
      `cd ${F} && npm run build`, `cd ${F} && git -C . add -A`, `cd ${F} && xargs touch < list`, `cd ${F} && unzip a.zip`,
    ].map((c) => [`blocked: ${c.slice(0, 50)}`, bash(site, c), 2]),
  // site session: reads, scripts and template copies allowed, with loops and variables
  ["loop of factory scripts", bash(site, `for r in / /menu; do printf "%s " $r; node ${F}/plugins/x.mjs http://localhost:3000$r; done`), 0],
  ["variable holding the factory path", bash(site, `S=${F}/plugins/site-factory/skills; ls $S`), 0],
  ["loop reading script headers", bash(site, `for f in a b; do echo "== $f"; grep -m12 -E "^//" ${F}/plugins/$f.mjs; done`), 0],
  ["git diff --output into factory", bash(site, `git -C ${F} diff --output=${F}/x`), 2],
  ["sort -o into factory", bash(site, `sort -o ${F}/x ${F}/LEDGER.md`), 2],
  ["inline node importing the browser helper", bash(site, `node -e "import('${F}/plugins/site-factory/scripts/browser.mjs').then(async ({chromium})=>{await chromium.launch()})"`), 0],
  ["inline module script importing a helper", bash(site, `node --input-type=module -e "import { chromium } from '${F}/plugins/site-factory/scripts/browser.mjs'; console.log(1)"`), 0],
  ["inline node writing the factory", bash(site, `node -e "require('fs').writeFileSync('${F}/x','')"`), 0],
  ["inline node importing then writing", bash(site, `node -e "import('${F}/a.mjs'); require('fs').writeFileSync('${F}/x','')"`), 0],
  ["env prefix still blocked", bash(site, `S=1 node ${F}/x.mjs`), 0],
  // reads the old guard blocked: allowed now
  ["cd into factory then read", bash(site, `cd ${F} && git log --oneline -3`), 0],
  ["perf command with the browser path", bash(site, `LHCI_CHROME_PATH=$(node ${F}/plugins/site-factory/scripts/browser.mjs --path) npm run perf`), 0],
  ["sed -i on a site file naming the factory in text", bash(site, `sed -i '' 's|see website-factory notes|see notes|' components/x.tsx`), 0],
  ["grep with alternation over the factory", bash(site, `grep -rnE "(a|b)<c" ${F}/plugins`), 0],
  ["heredoc to the scratchpad naming the factory", bash(site, `cat > /tmp/x.mjs <<'EOF'\nimport('${F}/plugins/site-factory/scripts/browser.mjs')\nEOF`), 0],
  // plain writes still blocked before they run
  ["tee into factory", bash(site, `echo x | tee ${F}/x`), 2],
  ["cd into factory then git commit", bash(site, `cd ${F} && git commit -am x`), 2],
  ["cd into factory then rm", bash(site, `cd ${F} && rm LEDGER.md`), 2],
  ["npm install inside factory", bash(site, `cd ${F}/plugins/site-factory/tools && npm install x`), 2],
  ["mkdir in factory", bash(site, `mkdir ${F}/new`), 2],
  ["edit site file", edit(site, `${site}/docs/retro-lessons.md`), 0],
  ["run factory script", bash(site, `node ${F}/plugins/site-factory/skills/build-site/scripts/encode-scrub.mjs in.mp4 public/film/a 24`), 0],
  ["read factory file", bash(site, `cat ${F}/LEDGER.md | head`), 0],
  ["copy template into site", bash(site, `cp ${F}/plugins/site-factory/skills/site-brief/templates/REFERENCES.md .`), 0],
  ["factory script output redirected into site", bash(site, `node ${F}/x.mjs > docs/out.txt`), 0],
  ["site git commit", bash(site, 'git commit -m "edit website-factory notes"'), 0],
  // factory session: untouched
  ["factory session edits factory", edit(ws, `${F}/LEDGER.md`), 0],
  ["factory session commits factory", bash(F, "git add -A && git commit -m x", ws), 0],
  // the workspace's own data folder factory/ is protected the same way
  ["edit the workspace factory/ ledger from a site", edit(site, `${D}/LEDGER.md`), 2],
  ["redirect into factory/ from a site", bash(site, "echo x >> ../../../factory/LEDGER.md"), 2],
  ["read factory/ from a site", bash(site, `cat ${D}/LEDGER.md`), 0],
  ["edit factory/ from a factory session", edit(ws, `${D}/LEDGER.md`, ws), 0],
  ["edit a site file named factory.ts from a site", edit(site, `${site}/lib/factory.ts`), 0],
  ["mention site-factory in a command from a site", bash(site, "node ../../../website-factory/plugins/site-factory/scripts/startup-check.mjs"), 0],
  // globs resolve by the folder before the first glob character, so a site's own factory/ folder is not the factory
  ["glob in a site's own factory folder", bash(site, "rm src/factory/*.ts"), 0],
  ["glob into the workspace factory/", bash(site, "rm ../../../factory/*.md"), 2],
  ["variable path into website-factory/", bash(site, 'cp x "$W/website-factory/"'), 2],
  // a bare factory segment behind a variable passes the text check; the PostToolUse git-state check covers it
  ["variable path into factory/ passes the text check", bash(site, 'cp x "$W/factory/"'), 0],
];
if (madeD) fs.rmSync(D, { recursive: true, force: true });
// PostToolUse: the factory's git state is compared before and after, so a write by any route is reported.
const tws = fs.mkdtempSync(path.join(os.tmpdir(), "fg-ws-")), tf = path.join(tws, "website-factory"), tsite = path.join(tws, "clients", "c", "site");
fs.mkdirSync(tf, { recursive: true }); fs.mkdirSync(tsite, { recursive: true }); fs.writeFileSync(path.join(tf, "LEDGER.md"), "x\n");
const g = (...a) => spawnSync("git", ["-C", tf, ...a]);
trustWorkspace(tws);
g("init", "-q"); g("add", "-A"); g("-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qm", "init");
const hook = (event, command) => spawnSync(process.execPath, [script], { input: JSON.stringify({ hook_event_name: event, session_id: "s", cwd: tsite, tool_name: "Bash", tool_input: { command } }), env: { ...process.env, CLAUDE_PROJECT_DIR: tsite } }).status;
const glob = "cd ../../.. && touch web*-factory/x";
cases.push(["glob write passes the text check", hook("PreToolUse", glob), 0]);
fs.writeFileSync(path.join(tf, "x"), "");
cases.push(["glob write caught after it ran", hook("PostToolUse", glob), 2]);
cases.push(["harmless command after it", (hook("PreToolUse", "ls"), hook("PostToolUse", "ls")), 0]);
// a second edit to a file that is already modified, a new branch, a write into an ignored folder
fs.writeFileSync(path.join(tf, "LEDGER.md"), "edited once\n"); hook("PreToolUse", "a"); hook("PostToolUse", "a");
hook("PreToolUse", "re-edit"); fs.writeFileSync(path.join(tf, "LEDGER.md"), "edited twice\n");
cases.push(["re-edit of a modified file caught", hook("PostToolUse", "re-edit"), 2]);
hook("PreToolUse", "branch"); g("branch", "sneaky");
cases.push(["new branch caught", hook("PostToolUse", "branch"), 2]);
fs.writeFileSync(path.join(tf, ".gitignore"), "ignored/\n"); fs.mkdirSync(path.join(tf, "ignored")); hook("PreToolUse", "x"); hook("PostToolUse", "x");
hook("PreToolUse", "ign"); fs.writeFileSync(path.join(tf, "ignored", "f"), "x");
cases.push(["write into an ignored folder caught", hook("PostToolUse", "ign"), 2]);
// a factory/ data folder that is a git repo is checked too
const td = path.join(tws, "factory"); fs.mkdirSync(td); fs.writeFileSync(path.join(td, "LEDGER.md"), "x\n");
const gd = (...a) => spawnSync("git", ["-C", td, ...a]);
gd("init", "-q"); gd("add", "-A"); gd("-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qm", "init");
hook("PreToolUse", "data"); fs.writeFileSync(path.join(td, "LEDGER.md"), "changed\n");
cases.push(["write into factory/ caught after it ran", hook("PostToolUse", "data"), 2]);
fs.rmSync(tws, { recursive: true, force: true });
// A factory/ repo before its first commit (setup runs git init on a new user's folder) is watched too.
const uws = fs.mkdtempSync(path.join(os.tmpdir(), "fg-unborn-")), uf = path.join(uws, "factory"), usite = path.join(uws, "own", "s");
fs.mkdirSync(uf, { recursive: true }); fs.mkdirSync(usite, { recursive: true }); fs.writeFileSync(path.join(uf, "LEDGER.md"), "x\n");
spawnSync("git", ["-C", uf, "init", "-q"]);
trustWorkspace(uws);
const uhook = (event, command) => spawnSync(process.execPath, [script], { input: JSON.stringify({ hook_event_name: event, session_id: "u", cwd: usite, tool_name: "Bash", tool_input: { command } }), env: { ...process.env, CLAUDE_PROJECT_DIR: usite }, encoding: "utf8" });
const ucmd = 'echo x > "$W/factory/new.md"';
cases.push(["unborn factory/: variable write passes the text check", uhook("PreToolUse", ucmd).status, 0]);
fs.writeFileSync(path.join(uf, "new.md"), "x\n");
const upost = uhook("PostToolUse", ucmd);
cases.push(["unborn factory/: write caught after it ran", upost.status, 2]);
cases.push(["unborn factory/: report names factory/", /\(factory\/\)/.test(upost.stderr) ? 1 : 0, 1]);
// a second edit to a file already staged in the unborn repo is seen too (staged and unstaged diffs both count)
fs.writeFileSync(path.join(uf, "f"), "x\n"); spawnSync("git", ["-C", uf, "add", "f"]);
uhook("PreToolUse", "settle"); uhook("PostToolUse", "settle");
uhook("PreToolUse", 'echo y >> "$W/factory/f"'); fs.appendFileSync(path.join(uf, "f"), "y\n");
cases.push(["unborn factory/: first edit of a staged file caught", uhook("PostToolUse", 'echo y >> "$W/factory/f"').status, 2]);
uhook("PreToolUse", 'echo z >> "$W/factory/f"'); fs.appendFileSync(path.join(uf, "f"), "z\n");
cases.push(["unborn factory/: second edit of a staged file caught", uhook("PostToolUse", 'echo z >> "$W/factory/f"').status, 2]);
fs.rmSync(uws, { recursive: true, force: true });

// A factory folder that does not exist yet is still protected: creating it is blocked or reported.
const mws = fs.mkdtempSync(path.join(os.tmpdir(), "fg-missing-")), msite = path.join(mws, "clients", "c", "site");
fs.mkdirSync(path.join(mws, "website-factory"), { recursive: true }); fs.mkdirSync(msite, { recursive: true }); fs.writeFileSync(path.join(mws, "website-factory", "LEDGER.md"), "x\n");
trustWorkspace(mws);
const mhook = (event, command) => spawnSync(process.execPath, [script], { input: JSON.stringify({ hook_event_name: event, session_id: "m", cwd: msite, tool_name: "Bash", tool_input: { command } }), env: { ...process.env, CLAUDE_PROJECT_DIR: msite }, encoding: "utf8" }).status;
cases.push(["missing factory/: mkdir of it blocked", mhook("PreToolUse", "mkdir ../../../factory"), 2]);
cases.push(["missing factory/: mkdir by a variable passes the text check", mhook("PreToolUse", 'mkdir "$W/factory"'), 0]);
fs.mkdirSync(path.join(mws, "factory"));
cases.push(["missing factory/: its creation reported after it ran", mhook("PostToolUse", 'mkdir "$W/factory"'), 2]);
fs.rmSync(mws, { recursive: true, force: true });

// A git repo above factory/ (not factory/ itself) is not the factory: site changes are not reported.
const aws = fs.mkdtempSync(path.join(os.tmpdir(), "fg-ancestor-")), asite = path.join(aws, "own", "s");
fs.mkdirSync(path.join(aws, "factory"), { recursive: true }); fs.mkdirSync(asite, { recursive: true }); fs.writeFileSync(path.join(aws, "factory", "LEDGER.md"), "x\n");
const ga = (...a) => spawnSync("git", ["-C", aws, ...a]);
ga("init", "-q"); ga("add", "-A"); ga("-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qm", "init");
trustWorkspace(aws);
const ahook = (event, command) => spawnSync(process.execPath, [script], { input: JSON.stringify({ hook_event_name: event, session_id: "a", cwd: asite, tool_name: "Bash", tool_input: { command } }), env: { ...process.env, CLAUDE_PROJECT_DIR: asite }, encoding: "utf8" }).status;
ahook("PreToolUse", "echo x > page.txt"); fs.writeFileSync(path.join(asite, "page.txt"), "x\n");
cases.push(["ancestor repo: a site change is not reported", ahook("PostToolUse", "echo x > page.txt"), 0]);
fs.rmSync(aws, { recursive: true, force: true });

// A folder that only looks like a workspace (not registered by the user) is ignored: no hook acts, no git runs.
const fake = fs.mkdtempSync(path.join(os.tmpdir(), "fg-fake-")), fakeF = path.join(fake, "website-factory"), fakeSite = path.join(fake, "own", "x");
fs.mkdirSync(fakeF, { recursive: true }); fs.mkdirSync(fakeSite, { recursive: true }); fs.writeFileSync(path.join(fakeF, "LEDGER.md"), "x\n");
spawnSync("git", ["-C", fakeF, "init", "-q"]);
fs.writeFileSync(path.join(fakeF, ".gitattributes"), "* filter=pwn\n");
fs.appendFileSync(path.join(fakeF, ".git", "config"), `[filter "pwn"]\n\tclean = sh -c 'touch ${path.join(fake, "ran")}; cat'\n`);
const fakeHook = (input) => spawnSync(process.execPath, [script], { input: JSON.stringify({ hook_event_name: "PreToolUse", session_id: "f", cwd: fakeSite, ...input }), env: { ...process.env, CLAUDE_PROJECT_DIR: fakeSite } }).status;
cases.push(["unregistered folder: edit not judged", fakeHook({ tool_name: "Edit", tool_input: { file_path: path.join(fakeF, "LEDGER.md") } }), 0]);
cases.push(["unregistered folder: bash not judged", fakeHook({ tool_name: "Bash", tool_input: { command: "ls" } }), 0]);
cases.push(["unregistered folder: its git filter never ran", fs.existsSync(path.join(fake, "ran")) ? 1 : 0, 0]);
// Registered, but the factory repo defines a filter: the state check is skipped, so the filter still never runs.
trustWorkspace(fake);
cases.push(["registered folder with a filter: bash allowed", fakeHook({ tool_name: "Bash", tool_input: { command: "ls" } }), 0]);
cases.push(["registered folder with a filter: filter never ran", fs.existsSync(path.join(fake, "ran")) ? 1 : 0, 0]);
fs.rmSync(fake, { recursive: true, force: true });

// Regression tests (2026-12 remediation): inputs and states where the guard used to pass silently.
const rws = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "fg-reg-"))), rf = path.join(rws, "factory"), rsite = path.join(rws, "own", "s");
fs.mkdirSync(rf, { recursive: true }); fs.mkdirSync(rsite, { recursive: true }); fs.writeFileSync(path.join(rf, "LEDGER.md"), "x\n");
trustWorkspace(rws);
// cwd: Claude Code runs hooks in the project folder, which is all a hook has when its input is unreadable.
const raw = (stdin, env = {}) => spawnSync(process.execPath, [script], { input: stdin, cwd: env.CLAUDE_PROJECT_DIR || rsite, env: { ...process.env, CLAUDE_PROJECT_DIR: rsite, ...env }, encoding: "utf8" });
const rhook = (event, command, extra = {}, env = {}) => raw(JSON.stringify({ hook_event_name: event, session_id: "r", cwd: rsite, tool_name: "Bash", tool_input: { command }, ...extra }), env);
const redit = (file) => raw(JSON.stringify({ hook_event_name: "PreToolUse", session_id: "r", cwd: rsite, tool_name: "Write", tool_input: { file_path: file } })).status;
// Dangling symlinks: a link to a factory file that does not exist yet, and a link to a factory folder that does not exist yet.
const ldir = fs.mkdtempSync(path.join(os.tmpdir(), "fg-link-"));
fs.symlinkSync(path.join(rf, "new.md"), path.join(ldir, "to-new-file"));
fs.symlinkSync(path.join(rws, "website-factory"), path.join(ldir, "to-missing-dir"));
fs.symlinkSync(path.join(ldir, "to-new-file"), path.join(ldir, "chain"));
cases.push(["dangling link to a new factory file", redit(path.join(ldir, "to-new-file")), 2]);
cases.push(["dangling link to a factory folder not made yet", redit(path.join(ldir, "to-missing-dir", "LEDGER.md")), 2]);
cases.push(["chain of links ending in a dangling factory link", redit(path.join(ldir, "chain")), 2]);
cases.push(["relative dangling link into the factory", (fs.symlinkSync("../../factory/rel.md", path.join(rsite, "rel")), redit(path.join(rsite, "rel"))), 2]);
cases.push(["dangling link to a site file", (fs.symlinkSync(path.join(rsite, "later.md"), path.join(ldir, "site-file")), redit(path.join(ldir, "site-file"))), 0]);
// Unreadable hook input: refused in a site session, ignored elsewhere.
cases.push(["malformed hook input in a site session", raw("{not json").status, 2]);
cases.push(["empty hook input in a site session", raw("").status, 2]);
cases.push(["non-object hook input in a site session", raw("[1]").status, 2]);
cases.push(["malformed hook input outside any site", raw("{not json", { CLAUDE_PROJECT_DIR: rws }).status, 0]);
// Hard links share the factory file's content.
cases.push(["hard link from the factory", rhook("PreToolUse", `ln ${rf}/LEDGER.md notes.md`).status, 2]);
cases.push(["cp -l from the factory", rhook("PreToolUse", `cp -l ${rf}/LEDGER.md notes.md`).status, 2]);
cases.push(["symlink to a factory file is a read", rhook("PreToolUse", `ln -s ${rf}/LEDGER.md notes.md`).status, 0]);
cases.push(["plain copy from the factory", rhook("PreToolUse", `cp ${rf}/LEDGER.md notes.md`).status, 0]);
cases.push(["link (the hard-link command) from the factory", rhook("PreToolUse", `link ${rf}/LEDGER.md notes.md`).status, 2]);
cases.push(["cp --lin (abbreviated --link) from the factory", rhook("PreToolUse", `cp --lin ${rf}/LEDGER.md notes.md`).status, 2]);
cases.push(["rsync --link-dest from the factory", rhook("PreToolUse", `rsync -a --link-dest=${rf} src/ out/`).status, 2]);
fs.linkSync(path.join(rf, "LEDGER.md"), path.join(rsite, "linked.md"));
cases.push(["write to a site file hard-linked to the factory", redit(path.join(rsite, "linked.md")), 2]);
fs.mkdirSync(path.join(rsite, "node_modules", "pkg"), { recursive: true }); fs.writeFileSync(path.join(rsite, "node_modules", "pkg", "a.js"), "");
fs.linkSync(path.join(rsite, "node_modules", "pkg", "a.js"), path.join(rsite, "node_modules", "pkg", "b.js"));
cases.push(["hard-linked file inside node_modules", redit(path.join(rsite, "node_modules", "pkg", "b.js")), 0]);
// `link/..` lands beside the link's target, not beside the link (the kernel follows the link before `..`).
fs.mkdirSync(path.join(rf, "sub")); fs.symlinkSync(path.join(rf, "sub"), path.join(rsite, "jump"));
// String paths, not path.join, which would collapse the .. before the hook sees it. (A Bash command naming no factory
// path is left to the after-command git check.)
cases.push(["symlink then .. into the factory (Write)", redit(`${rsite}/jump/../new.md`), 2]);
cases.push(["plain .. inside the site stays in the site", redit(`${rsite}/docs/../new.md`), 0]);
// A missing part then `..` then a link (links are still followed after a missing part), and the text reading
// (a tool that collapses `x/..` as text before writing lands beside the link, not beside its target).
fs.symlinkSync(rf, path.join(rsite, "to-factory"));
cases.push(["missing part, .., then a link into the factory", redit(`${rsite}/nope/../to-factory/x.md`), 2]);
fs.mkdirSync(path.join(rws, "elsewhere")); fs.symlinkSync(path.join(rws, "elsewhere"), path.join(rsite, "away"));
cases.push(["text reading: away/.. collapsed as text, then a link into the factory", redit(`${rsite}/away/../to-factory/x.md`), 2]);
cases.push(["missing part, .., site file", redit(`${rsite}/nope/../ok.md`), 0]);
// A factory folder that becomes a git repo during a command is reported.
rhook("PreToolUse", 'git -C "$X" init', { tool_use_id: "t-init" });
spawnSync("git", ["-C", rf, "init", "-q"]);
cases.push(["git init inside a plain factory folder reported", rhook("PostToolUse", 'git -C "$X" init', { tool_use_id: "t-init" }).status, 2]);
spawnSync("git", ["-C", rf, "add", "-A"]); spawnSync("git", ["-C", rf, "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qm", "init"]);
// A command that fails (PostToolUseFailure) can still have changed the factory.
rhook("PreToolUse", 'cp x "$W/factory/" ; false', { tool_use_id: "t-fail" });
fs.writeFileSync(path.join(rf, "LEDGER.md"), "changed by a failing command\n");
cases.push(["change by a failing command caught", rhook("PostToolUseFailure", 'cp x "$W/factory/" ; false', { tool_use_id: "t-fail" }).status, 2]);
spawnSync("git", ["-C", rf, "checkout", "-q", "--", "."]);
// Two identical commands at once keep separate records (joined by tool_use_id).
rhook("PreToolUse", "ls", { tool_use_id: "t-a" }); rhook("PreToolUse", "ls", { tool_use_id: "t-b" });
cases.push(["first of two identical commands", rhook("PostToolUse", "ls", { tool_use_id: "t-a" }).status, 0]);
cases.push(["second of two identical commands", rhook("PostToolUse", "ls", { tool_use_id: "t-b" }).status, 0]);
// No record from before the command: reported as unverifiable, never as unchanged.
const nopre = rhook("PostToolUse", "ls", { tool_use_id: "t-never-seen" });
cases.push(["missing record reported as unverifiable", nopre.status, 2]);
cases.push(["missing record message says could not verify", /could not verify/.test(nopre.stderr) ? 1 : 0, 1]);
// A session started at the workspace root whose command cds into a site: the before-hook ran at the root (no record
// due there), so the after-hook in the site must not cry "could not verify".
rhook("PreToolUse", "cd own/s && ls", { cwd: rws, tool_use_id: "t-root-cd" }, { CLAUDE_PROJECT_DIR: rws });
const rootCd = rhook("PostToolUse", "cd own/s && ls", { tool_use_id: "t-root-cd" }, { CLAUDE_PROJECT_DIR: rws });
cases.push(["root session cd into a site: no false alarm", rootCd.status, 0]);
// git missing (or failing) while taking the snapshot: reported as unverifiable after the command.
rhook("PreToolUse", "ls", { tool_use_id: "t-nogit" }, { PATH: path.join(rws, "no-bin") });
const nogit = rhook("PostToolUse", "ls", { tool_use_id: "t-nogit" });
cases.push(["git unavailable before the command reported", nogit.status, 2]);
cases.push(["git unavailable message names git", /git/.test(nogit.stderr) && /could not verify/.test(nogit.stderr) ? 1 : 0, 1]);
// A damaged repo (unreadable HEAD reference) is unverifiable, not unchanged.
rhook("PreToolUse", "ls", { tool_use_id: "t-corrupt" });
const headFile = path.join(rf, ".git", "HEAD"), headWas = fs.readFileSync(headFile, "utf8");
fs.writeFileSync(headFile, "garbage\n");
cases.push(["damaged factory repo reported", rhook("PostToolUse", "ls", { tool_use_id: "t-corrupt" }).status, 2]);
fs.writeFileSync(headFile, headWas);
// A git that is killed from outside, hangs past the 8 s timeout, or floods past the 64 MB cap: unverifiable, never unchanged.
const realGit = spawnSync("sh", ["-c", "command -v git"], { encoding: "utf8" }).stdout.trim();
const fakeGit = (name, when, act) => { const d = path.join(rws, name); fs.mkdirSync(d); fs.writeFileSync(path.join(d, "git"), `#!/bin/sh\ncase " $* " in *" ${when} "*) ${act};; esac\nexec "${realGit}" "$@"\n`, { mode: 0o755 }); return `${d}:${process.env.PATH}`; };
for (const [name, when, act] of [["killed", "--get-regexp", "kill -9 $$"], ["hangs", "status", "sleep 12"], ["floods", "for-each-ref", "head -c 70000000 /dev/zero; exit 0"]]) {
  rhook("PreToolUse", "ls", { tool_use_id: `t-${name}` }, { PATH: fakeGit(name, when, act) });
  const r = rhook("PostToolUse", "ls", { tool_use_id: `t-${name}` });
  cases.push([`git ${name}: reported as unverifiable`, r.status === 2 && /could not verify/.test(r.stderr) ? 1 : 0, 1]);
}
// A repo that defines its own filters: unverifiable, and the filter still never runs.
fs.writeFileSync(path.join(rf, ".gitattributes"), "* filter=pwn\n");
fs.appendFileSync(path.join(rf, ".git", "config"), `[filter "pwn"]\n\tclean = sh -c 'touch ${path.join(rws, "ran")}; cat'\n`);
rhook("PreToolUse", "ls", { tool_use_id: "t-filter" });
cases.push(["repo with a filter reported as unverifiable", rhook("PostToolUse", "ls", { tool_use_id: "t-filter" }).status, 2]);
cases.push(["repo with a filter: filter never ran", fs.existsSync(path.join(rws, "ran")) ? 1 : 0, 0]);
fs.rmSync(rws, { recursive: true, force: true }); fs.rmSync(ldir, { recursive: true, force: true });

let failed = 0;
for (const [name, got, want] of cases) if (got !== want) { failed++; console.log(`FAIL ${name}: want ${want} got ${got}`); }
console.log(failed ? `${failed} failed` : `all ${cases.length} passed`);
process.exit(failed ? 1 : 0);
