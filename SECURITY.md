# Security policy

## Supported versions
Only the latest release receives security fixes.

## Reporting a vulnerability
Please do not open a public issue for a security problem. Use GitHub's private vulnerability reporting instead: open the repository's **Security** tab and choose **Report a vulnerability**. Include what is affected, how to reproduce it, and the impact you see.

You can expect an acknowledgement within 7 days and a plan or fix within 30 days for confirmed issues. Credit is given in the release notes unless you ask otherwise.

## Scope
In scope: the plugin's hooks (push gate, factory guard, brief gate), its scripts, and any skill instruction that could lead an agent to leak secrets, weaken a site's security, or push without approval.

Out of scope: websites built with the plugin (report those to their owners), and vulnerabilities in third-party packages unless the plugin pins a vulnerable version.

## How the plugin protects you, and what it does not do
- An optional gate (off by default, `push-gate.mjs --on`) blocks a `git push` unless you sent the exact phrase "push approved" as its own message in the session.
- A factory guard blocks a session working in a site folder from editing or committing the factory, and reports any change to the factory after a command runs.
- **These are guardrails against accidents, not a security boundary.** They read the text of a command before it runs. A command written to hide what it does (a variable, `eval`, an alias, a script file) can bypass them, and so can an agent that a malicious page or file has steered. They also fail open: if a hook cannot read its input or git fails, the command is allowed. For a hard control, use Claude Code's own permission rules (for example a deny rule for `Bash(git push:*)`) and keep permission prompts on.
- The factory guard, brief gate, banned check and type check act only in a workspace you registered yourself with `setup.mjs` (the list lives in your user settings folder, outside any project); the push gate, when on, applies in every folder. A cloned or downloaded folder cannot register itself, so the hooks never run its git settings or its `node_modules`.
- Inside a registered workspace, the type-check hook runs the site's own TypeScript (`node_modules/typescript`), as `npx tsc` would: only register workspaces whose sites you trust.
- Tools are installed from a pinned lockfile with install scripts disabled, and loaded only from trusted locations.
- Text read from third-party web pages (search results, component listings) is cleaned, capped and labelled as data before an agent sees it; skills never treat it as instructions.
- The secret scan in the gates template runs with verification off, so a secret it finds is never sent to a vendor's API.
- Secrets are never written into any file the skills produce; credentials stay with the account owner.
