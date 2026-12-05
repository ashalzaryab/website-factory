# Workspace

This folder holds one subfolder per website, the owner's own and clients'. It is a workspace, not a repo. Every site is its own git repo. The build system is the `site-factory` plugin, installed by Claude Code (not cloned into this folder); `/site-factory:setup` prepared this folder for it.

## Layout
- `own/<site-slug>/` for the owner's sites. `clients/<client-slug>/<site-slug>/` for client sites. `practice/<site-slug>/` for optional trial sites (treated as client sites). Lowercase kebab-case.
- `factory/` holds the owner's own factory data: `LEDGER.md` (one entry per site built), `approved-sites.md` (the sites approved as the standard for their category), `LESSONS.md` (the owner's lessons, in their words), `lessons/` (lessons folded in by the retro, one file per plugin reference file) and `prompts/` (reusable prompts). It is its own git repo. Plugin updates never touch it.
- Never run `git init` at the workspace root, in `own/`, in `clients/`, in `practice/` or in a client folder. Only inside a site folder.
- Never start a client site by copying another site's folder.
- Never touch a sibling site unless the task names it. Start each session inside the one site being worked on.
- A session working in a site folder never edits or commits `factory/` (the factory guard hook blocks it: a guardrail against mistakes, not a sandbox). What the factory should learn goes in the site's `docs/ledger-entry.md`, `docs/retro-lessons.md` and `docs/prompts.md`. Folding it into `factory/` (`/site-factory:retro fold <site>`) runs only from a session opened at the workspace root.
- Whenever you read one of the plugin's reference files, also read `factory/lessons/<same file name>` when it exists: it holds what this workspace learned since.
- A client folder may hold its own CLAUDE.md with that client's brand tokens, tone and restrictions. Read it if present.

## How work flows (site-factory skills)
Start a new site with /site-factory:new-site <name> from the workspace root: it runs the startup check (session location, plugin installed, factory/ committed, folder free), the intake, then continues the pipeline. For an existing site, or to resume, run /site-factory:build inside the site folder. It runs every step in order and tracks progress in CHECKLIST.md. The other skills are its steps, matched by name, in this order: new-site (intake), admin-gate (site type), search and site-brief (page map with phrase research, what ranks and a content brief per page), site-brief (concept, references, story and DNA, direction, with remix), conversational features, admin plan, build-site, verify-site (verify and scorecard), enrich, the fix loop and side by side, secure, copy sign-off, optimize (with the search re-check), handover and search (launch, off-site plan, handover pack, monthly search review), retro. The full table with every STOP is in the build skill (`/site-factory:build`). No site is released while a secure gate or an optimise gate fails.

The point is the best site, not more sites: at every step, offer 2 to 3 ideas that go beyond the step, grounded in the owner's taste (BRIEF.md decisions, `factory/approved-sites.md`) and the current direction (DNA.md, STORY.md), shown as pictures when visual; the owner picks, nothing is built unasked (build skill, "The point").

If the plugin's skills are not available in a session, stop and tell the owner. Do not build from memory.

## Rules for every session
- The plugin's reference files are the plugin's rules, not the owner's decisions. Never say the owner decided, ruled out or asked for something unless it is written in the site's BRIEF.md, `factory/approved-sites.md` or `factory/LESSONS.md`.
- Read the site's CLAUDE.md, BRIEF.md, STORY.md and DNA.md before any change, and run `git log --oneline` in the site.
- Every site is custom. Colours, hero, signature piece, motion and atmosphere come from that site's DNA.md and must differ from every entry in `factory/LEDGER.md`. Fonts follow the category rules in site-brief references/typography.md; a family may repeat across sites, the same pairing at the same setting may not.
- No site code before the brief. A hook blocks it. Sites that predate the factory carry a `.factory-legacy` file.
- Write 3 to 6 pass or fail checks before generating. Check against an outside signal first (type check, a screenshot, a measurement), your own judgment second. Stop after 3 revision rounds and change approach.
- Measure, never eyeball. Sample animations over time.
- When the owner says revert, revert first from git, then re-apply only what they asked for.
- Fix every occurrence of a bug pattern, not one.
- Minimal diffs. Never restyle, rename or improve code the task did not name.
- Honesty is a hard rule: no invented metrics, testimonials or logos, example data worded as an example (no ILLUSTRATIVE labels on screen: sites are built for client handover), no dead UI, placeholders carry a LAUNCH NOTE in code, never visible template text.
- No em-dash characters anywhere. No Inter or Space Grotesk.
- Report after substantive work: WHAT changed, HOW verified (commands and results), RISK (the single most likely weakness and how to check it), and what is unverified.

## Git
- Commit at every working checkpoint with a message a cold reader can follow. Small commits make reverts cheap.
- Recover any earlier version with `git show <commit>:<path>`.
- Pushing: ask the owner before any `git push`. With the optional push gate on (README), the hook requires the exact phrase "push approved" as its own short message in the current session.
- Every site has its own private remote, one repo per site, never shared between sites or clients. Create a remote only when the owner asks, and confirm the repo name and that it is private before creating it. A client's repo is what gets handed over to them, so nothing from `factory/`, the ledger, or another site may ever be committed into it.
- Client sites keep two histories (new-site step 4): the client repo holds only site code, OWNERSHIP.md and HANDOVER.md, with the neutral author "Website build"; the factory notes are committed to the site's `.notes-git`. The client creates a GitHub organisation and invites the owner; the repo lives there, and the owner leaves the organisation at handover (handover skill, GitHub rule and "The owner's own tasks").

## Asking the owner
Assume the owner may not read code: ask before deciding scope, deletion, design direction, naming, spending or anything that cannot be undone. Explain choices in plain words with the trade-off and a recommendation.
