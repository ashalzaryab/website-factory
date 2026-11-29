# Third-party skills and pattern libraries

Other people's agent skills that overlap with building websites. Repository facts (licence, stars, last push) were read from GitHub on 2026-11-26 unless marked "from earlier research". Stars show attention, not quality.

## How to use any of these
- A third-party skill is software. Read its SKILL.md and any scripts before use. Prefer instruction-only skills. Be wary of ones that install hooks, binaries or run with permission checks off.
- Do not install a second design generator alongside site-factory: two sets of rules fight each other. Borrow techniques and record them through the retro skill (factory/lessons/<the reference file they belong in>).
- Ask the owner before installing anything.

## Anthropic official plugins
From the `claude-plugins-official` marketplace (anthropics/claude-plugins-official). Status as of 2026-11-26. Each step's "Tools" line in the build skill names the plugin it relies on and the evidence that proves it ran.

| Plugin | Status | Pipeline step | Evidence |
|---|---|---|---|
| security-guidance | Recommended (user scope) | Build and Fix loop: reviews every edit; reads the site's `.claude/claude-security-guidance.md` | Zero open warnings at the end of the step |
| playwright | Standalone MCP server in user config, pinned `npx -y @playwright/mcp@0.0.86` (not the plugin: it runs an unpinned @latest) | References, Direction, Verify, Fix loop, Side by side: headless screenshots and measuring scripts | `docs/references/`, `docs/direction/`, `docs/verify/<date>/`, `docs/side-by-side/` |
| context7 | Standalone MCP server in user config, not the plugin (the plugin duplicates the server) | Build: versioned docs before any call into a pinned library | Lookups logged per library (library, version, topic) |
| frontend-design | Absorbed, not installed | Direction and Build, through build-site `references/08-taste.md` rules 11 to 15 | Plan and genericness review written before code; quarterly re-read in retro |
| code-review | Absorbed, not installed | Scorecard and Secure, through the reviewer agents (validation, confidence scores, false-positive list) | Reviewer findings carry a confidence score and a quoted rule |
| supabase | Install when needed | Tier C on the Supabase route; secure gate 15 (row-level security, Security Advisor) | Security Advisor output in the gate table |
| chrome-devtools-mcp | Install when needed | When Lighthouse fails in verify or enrich: performance traces to find the cause | The trace file and the metric that moved |
| code-simplifier | Install when needed | After enrich, to tidy the added code without changing behaviour | tsc, build and the scorecard unchanged or better |
| claude-code-setup | Install when needed | One-off audit of the workspace's Claude Code setup | Its recommendations, each accepted or declined by the owner |

Notes, checked 2026-11-26:
- playwright runs as a standalone MCP server pinned to `@playwright/mcp@0.0.86` (Microsoft, published 2026-11-18, no advisories at this version, no install hooks). Do not install the playwright plugin: it starts `@latest`, an unpinned version fetched at every launch (secure gate 4). Raise the pin deliberately, after the 14-day window (secure gate 4 is the 48-hour floor) and an advisory check. The MCP server drives one shared browser: when several agents build sites at once, each uses the same engine through a pinned `playwright-core` library in a script instead, and records that in CHECKLIST.md.
- context7 runs as a standalone MCP server (check that `claude mcp list` shows `context7`, user scope). Do not also install the context7 plugin: it connects to the same hosted server and duplicates it.
- security-guidance sends each reviewed diff, and the contents of `claude-security-guidance.md`, to the model endpoint. Never put secrets in that file.
- frontend-design is not installed on purpose: a second design generator fights site-factory's rules. Its ideas live in 08-taste.md, where the factory's rules win on conflicts.

## Worth reading for techniques
| Repository | What it offers | Licence | Notes |
|---|---|---|---|
| nateherkai/scroll-craft | Building immersive scroll-driven sites, also packaged as a Claude Code plugin | MIT | About 5.5k stars, last push Sep 2026 |
| Moh4696/open-3d-skills | Eight skills: three.js scenes, scroll films, transparent video, cursor rigs, exploded views, browser checks | MIT | About 500 stars, pushed Nov 2026. New, so read before trusting |
| juliobsz/skills | A skill aimed at award-style sites (GSAP, WebGL, Astro or Next.js) | MIT | About 1.4k stars, created Oct 2026 |
| arvindrk/extract-design-system | Reads design tokens (colours, type, spacing, radius, shadows) from a public site into JSON and CSS variables. Also a standalone CLI | MIT | About 300 stars. Useful for the remix skill's measuring step. Tokens are for study: the site still uses its own DNA palette and type |
| erkamyaman/unslop-anything | Finds and fixes AI-looking interface patterns | MIT | About 370 stars, created Nov 2026. A second opinion on tells |
| MengTo/Skills | Around 80 web-design skills: scroll storytelling, GSAP and Lenis motion systems, layout systems, visual moods | MIT | Pattern library, read individual skills |
| GreenSock gsap-skills | Official GSAP skills | MIT | Read before use |
| emilkowalski/skill | Motion and polish skills | MIT | Read before use |
| vercel-labs/agent-skills (web-design-guidelines) | Review-only usability rules | MIT per README | Safe as a review pass |
| addyosmani/web-quality-skills | Lighthouse, Core Web Vitals, WCAG and SEO audits | MIT | Read before use |
| Nutlope/hallmark | 50 themes, a linter that renders at eight widths, a subagent review | MIT | Read before use |
| pbakaus/impeccable | Deterministic anti-pattern detector plus review commands | Apache 2.0 | Use the standalone `detect` command only; its hook and live mode are not used here |

## Check the licence before use
| Repository | What it offers | Why caution |
|---|---|---|
| feitangyuan/motion-web | Motion-first sites on vanilla three.js, canvas and CSS, with automated checks | Licence is non-standard ("Other"). Read it before borrowing anything |
| kubai087/kubai-icons | A skill that draws animated icons in one style, with 2,600+ icons | Licence is non-standard ("Other"). Check terms for client sites |

## Not used here
| Repository | Why |
|---|---|
| boyang-hu/website-rebuild-skill | Not used here: the remix rule rebuilds patterns from scratch, never from another site's code |

## Components
Component sources live in two other files: the catalog (reference 05) for the original five registries, and registries-extra.md for React Bits, Cult UI, Motion Primitives, coss ui, shadcnblocks, Launch UI and others. Add new finds through the retro skill (factory/lessons/05-catalog.md or factory/lessons/registries-extra.md).

## Finding more later
- GitHub search: topics `agent-skills`, `claude-skills`, combined with `gsap`, `scroll-animation`, `threejs`, `web-design`. Sort by recently pushed, not only by stars.
- Lists: github.com/zhuyansen/awesome-claude-design-skills and github.com/ComposioHQ/awesome-claude-skills.
- skills.sh ranks by installs. Look-alike copies of popular skills exist there: install only from the original author's repository.
