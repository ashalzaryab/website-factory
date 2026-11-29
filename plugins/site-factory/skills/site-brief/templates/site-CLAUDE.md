# <site name>

- Tier: A / B / C / C+ (BRIEF.md "Site type"). Folder: <path>. Stack: Next.js, React, Tailwind (pins in the build-site setup reference).
- Read CHECKLIST.md, BRIEF.md, STORY.md and DNA.md before any change. DNA.md is locked: follow it, do not restyle.
- Run `git log --oneline` and skim it before touching code. Check "Owner decisions and rejections" in BRIEF.md.
- Dev: `npm run dev`. Type check: `npx --no-install tsc --noEmit`. Build: `npm run build`.
- Next.js has breaking changes from older versions: read the matching guide in `node_modules/next/dist/docs/` before writing Next code, and heed deprecation notices. (`agentRules: false` in next.config.ts keeps Next from rewriting an AGENTS.md.)
- SEARCH.md is the search plan: page map (one intent per page), titles, H1s and the redirect map come from it. Change a page's intent or slug only through SEARCH.md and the owner.
- Speed check (@lhci/cli 0.16.1, `lighthouserc.js`): `LHCI_CHROME_PATH=<headless shell path> npm run perf`: builds, serves and asserts the optimize lab budgets on every SEARCH.md route; exit 0 required after any change to loading, images, fonts, scripts or routes.
- Run `/site-factory:build` for any work on this site. It resumes at the first step not done in CHECKLIST.md; the other skills are its steps.
- Client sites: two git histories in this folder. The client repo (`.git`) holds only the site code, OWNERSHIP.md and HANDOVER.md and is handed over; the factory notes (BRIEF.md, CHECKLIST.md, CLAUDE.md, OLD-SITE.md, STORY.md, DNA.md, SEARCH.md, REFERENCES.md, `docs/`, `.claude/`) are excluded by `.git/info/exclude` and committed with `git --git-dir=.notes-git --work-tree=. ...`. Never `git add -f` a note into the client repo. Both use the neutral author "Website build". (Own sites: one repo, delete this line.)
- Never edit or commit the factory (`factory/`, and `website-factory/` in a maintainer's workspace) from this folder (the factory-guard hook blocks it); read its files and run its scripts by path. What the factory should learn goes in `docs/ledger-entry.md`, `docs/retro-lessons.md` and `docs/prompts.md`, folded in later from a session at the workspace root (`/site-factory:retro fold <site>`).
- Never touch a sibling site. Never push without the owner's approval (with the optional push gate on, the exact phrase "push approved").
