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
- **These are guardrails against accidents, not a security boundary.** They read the text of a command before it runs. A command written to hide what it does (a variable, `eval`, an alias, a script file) can bypass them, and so can an agent that a malicious page or file has steered. A hook cannot stop a process that already runs with your user's full access to the machine. Where a guard cannot tell, it refuses: the push gate (when on) and the factory guard (in a site session) block a call whose hook input they cannot read, and the factory guard reports "could not verify" instead of "unchanged" when git fails, times out or the factory repo has its own filters. For harder controls, see "Hardening" below.
- The factory guard, brief gate, banned check and type check act only in a workspace you registered yourself with `setup.mjs` (the list lives in your user settings folder, outside any project); the push gate, when on, applies in every folder. A cloned or downloaded folder cannot register itself, so the hooks never run its git settings or its `node_modules`.
- Inside a registered workspace, the type-check hook runs the site's own TypeScript (`node_modules/typescript`), as `npx tsc` would: only register workspaces whose sites you trust.
- Tools are installed from a pinned lockfile with install scripts disabled, and loaded only from trusted locations.
- Text read from third-party web pages (search results, component listings) is cleaned, capped and labelled as data before an agent sees it; skills never treat it as instructions.
- The secret scan in the gates template runs with verification off, so a secret it finds is never sent to a vendor's API.
- Secrets are never written into any file the skills produce; credentials stay with the account owner.
- The browser scripts run every page behind a network fence. Requests to public addresses are made by the script itself, which checks each address when it connects, so a hostname that answers public when checked and private a moment later (DNS rebinding) is still refused. Requests, redirect hops, frames and WebSockets aimed at a private, link-local, metadata or local address are refused. When you open your own preview (a localhost name or an IP address; a hostname that merely resolves to a private address is fenced like a public page), its own address (and, for a preview on your machine, anything else on your machine) loads directly, while your local network and cloud metadata addresses stay refused. Two limits: a redirect sent by your own preview server is followed by the browser unchecked, and service workers are blocked rather than fenced. The ranking script refuses private addresses outright.
- The account and chat gates (`accounts-gate.mjs`, `chat-gate.mjs`) lock, delete and burst test accounts. They run only against a local URL unless `--allow-host` names a preview host exactly; never point them at production.

## What each protection is
| Protection | Kind | What enforces it |
| --- | --- | --- |
| Push gate | Preventive, for commands written plainly | A plugin hook reading command text; can be evaded on purpose |
| Factory guard, before a command or write | Preventive, for plain commands and writes | A plugin hook reading command text and file paths |
| Factory guard, after a command | Detective | Compares the factory repo's git state before and after; reports, cannot undo |
| Brief gate, banned-word check, type check | Advisory | Plugin hooks that keep quality rules; they allow the call when their input is unreadable |
| Browser network fence, gate host rules | Preventive inside the plugin's own scripts | The scripts themselves, checking addresses at connection time; a redirect from your own preview server is not checked |
| Claude Code permission rules | Preventive for Claude's own tools | Claude Code; Bash rules match command text, so they stop the usual form, not every form |
| Claude Code sandboxing, operating-system permissions | Preventive | The operating system; the only layer here that does not depend on command text |

## Hardening
For more than accident protection, add layers the plugin does not control:
- **Deny rules** in your Claude Code settings. Deny rules hold in every permission mode. For example:
  ```json
  {
    "permissions": {
      "deny": ["Bash(git push *)", "Edit(//absolute/path/to/workspace/factory/**)"],
      "ask": ["Bash(gh *)"]
    }
  }
  ```
  A Bash rule matches the command as written: `git -C . push` or `sh -c 'git push'` is not matched, so keep the push gate on as well. An Edit rule that starts with `//` is an absolute path.
- **Sandboxing.** Claude Code's sandboxed Bash tool enforces file and network limits in the operating system, whatever the command text says.
- **Separate sessions.** Do factory work (plugin changes, retro folds) only in a session opened at the workspace root, and site work only in a session opened inside that site, so a site session never has a reason to touch the factory.
- **Keep permission prompts on** for anything that pushes, deletes or publishes.
