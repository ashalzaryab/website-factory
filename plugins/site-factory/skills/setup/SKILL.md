---
name: setup
description: One-time setup of a workspace folder for site-factory. What: installs the browser tools, creates the factory/ data folder (ledger, approved sites, lessons, prompts), and registers the folder so the plugin's hooks act there. When: after installing the plugin, once per workspace; run it again after a plugin update only when the startup check says so. Inputs: optional `--trust` to skip the tool install (only creates factory/ and registers the folder); optional `--push-gate` to turn on the push gate. DO NOT USE FOR: inside a site folder, updating the plugin itself, or anything in a client's repo.
disable-model-invocation: true
argument-hint: "[--trust] [--push-gate]"
---

# Setup

`<plugin>` in this skill's reference files means `${CLAUDE_PLUGIN_ROOT}`. `factory/` means the factory/ folder at the workspace root, also when the session works inside a site folder (from a site: ../../factory or ../../../factory).
Before reading any of this plugin's reference files, also read `factory/lessons/<same file name>` in the workspace when it exists: it holds what this workspace learned since.

Arguments from the owner: $ARGUMENTS

Do these in order.

## 1. Check where the session is
The session must be in the folder that will hold the sites (the workspace). Run `pwd`. If the path is inside `own/`, `clients/`, `practice/` or `factory/`, say so in one sentence, tell the owner to open Claude Code in the folder above those, and stop.

## 2. Run the setup script
From that folder run `node "${CLAUDE_PLUGIN_ROOT}/scripts/setup.mjs"` followed by only `--trust` (when the owner passed it) and a workspace path (when the owner passed one); never pass `--push-gate` to it. Show its output. If it exits with code 1, show its one-sentence reason and stop.

## 2b. Push gate
If the owner passed --push-gate, run `node "${CLAUDE_PLUGIN_ROOT}/scripts/push-gate.mjs" --on` and say it is on.

## 3. Workspace instructions
- If `CLAUDE.md` does not exist in the folder and `${CLAUDE_PLUGIN_ROOT}/templates/CLAUDE.workspace.md` exists, copy that file to `CLAUDE.md` in the folder.
- If `CLAUDE.md` already exists, never overwrite it. Tell the owner the template's path (`${CLAUDE_PLUGIN_ROOT}/templates/CLAUDE.workspace.md`) so they can merge it themselves.
- If the template does not exist, say so and carry on.

## 4. Startup check
Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/startup-check.mjs"` and show the table. For each FAIL row, explain in plain words what is wrong and give the fix from its "What to do" line.

## 5. What to type next
Tell the owner: to start a site, type `/site-factory:new-site <working name>`.

Also tell the owner the plugin's folder (the value of `${CLAUDE_PLUGIN_ROOT}`, written out in full), and that the push gate is turned off only from their own terminal, outside Claude Code, with `node "<that folder>/scripts/push-gate.mjs" --off`.
