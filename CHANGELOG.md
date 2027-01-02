# Changelog

All notable changes are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]
### Fixed
- Install instructions: the two install commands are now separate steps, run one at a time, because pasting both into Claude Code at once sends them as one message and fails. A single terminal command that does both is added, and the plugin's own README shows the same two steps.

## [1.3.0]
### Changed
- Components are approved before they are built. Right after the direction locks, Claude shows a component board: each section, the visitor moment it serves, the component, its source and licence, and a picture of the source. You cross out what you don't want. Further site code stays blocked until you approve it.
- One command searches many component libraries at once (Magic UI, Aceternity, React Bits, Motion Primitives, Cult UI, Animate UI, Kokonut UI and Tailark), before the 21st.dev pass.
- Sources with an open licence come first, and every component's licence is recorded. Code with no licence or a closed licence is studied for its behaviour only, never rewritten from its source, and the 21st.dev tool no longer saves such code.
- Before side by side, a removal pass cuts every section or effect whose removal makes nothing worse. Three people who did not build the site then try its main task on a phone, and the site goes back for fixes if two of them can't finish it. Any cut is re-checked.
- One-page sites can take a short route: 2 to 3 references, the peer-gap step folded into them, and no chat or admin steps unless asked for. Every check, floor and approval still runs.

### Fixed
- The factory guard no longer reports "could not verify" when a session started at the workspace root runs a command that moves into a site folder.
- The end-of-turn type check now fits inside the hook's time limit, so a slow first run is no longer cut off without a result.
- The browser's network fence follows redirects the way browsers do: a form post answered with a 303 (or a 301 or 302) continues as a plain page load instead of posting again.
- The palette is no longer settled before the colour and font board: the story step now keeps three candidate sets until you pick one, and the direction sample is checked against the planned component count rather than required to contain every component.
- Building the public copy now takes its public-only files from the last commit only.

### Added
- Tests for the brief gate and the colour checker.

### Security
- The browser's network fence no longer carries a cookie or an authorization header across a redirect to another site.

## [1.2.0]
### Changed
- Images, keyframes and animation follow the media choice you make at intake (your photos, OpenAI, Higgsfield, made in code, or licensed stock), asked as its own question and recorded in the brief. Nothing is generated, drawn or animated before you answer, an installed tool you did not choose is never used, and when the chosen route is not set up Claude stops and tells you how, instead of quietly drawing in code. Higgsfield's connector now works as a route as well as its command-line tool.
- Richer pages: at least 12 components, 6 of them interactive, and no static section. Every section, the footer included, gets something to do or a staged animation, picked from a new menu of interactive section ideas. The design reviewer checks it.
- Colours and fonts are chosen from pictures: three palette and type options, each shown on a sample section at desktop and phone size, before the three hero options. The hero options then use your pick.
- Intake comes in two rounds: only what the build needs first, and the rest (domain, Business Profile, missing facts, handover details) after you have seen the built site.

### Fixed
- Tools: updated minimatch to clear two security advisories in the Lighthouse dependency tree.

### Added
- An example scorecard from the pottery studio trial, linked from the README.

## [1.1.2]
### Changed
- How playful a site looks is now the user's choice, not a built-in rule. Intake question 9 asks who the site is for (adults, families or children) and whether it should look professional, warm or playful. A playful or children's site may use rounder figures, smiles and bouncier motion; the craft rules (shading, grain, clean drawing) still apply to every site. The premium check takes `--playful` for such sites.
- Claude no longer presents the plugin's built-in rules as the user's own decisions. Only what is written in the site's brief, approved sites or lessons counts as the user's decision.

## [1.1.1]
### Fixed
- Windows: setup failed at its first install step, and the startup check could not list installed plugins, because current Node refuses to launch `npm.cmd` and `claude.cmd` directly. Both now go through the Windows shell.
- Windows: the hooks start `node` directly instead of through a shell, so they no longer depend on Git Bash and no longer warn when it is missing.
- The network self-tests no longer need DNS, so they pass on machines where it is restricted.

### Changed
- Claude Code 2.1.139 or newer is required (the hooks start node directly, which older versions do not support). The startup check stops with the fix when it finds an older version.

## [1.1.0]
### Security
- Browser scripts run every page behind a network fence: no request, redirect, frame or WebSocket may reach a private, local or cloud metadata address, and public addresses are checked again at connection time. Your own preview loads normally; your local network stays out of reach.
- Push gate and factory guard: stricter path checks (symlinks, hard links, relative paths), unreadable hook input refused, single-use approvals.
- The account and chat gates run only against local URLs (or a host named exactly with `--allow-host`); the chat gate fails when it finds nothing to check, and the sanity gate passes a check only on the responses it expects.
- Image generation refuses a plain-http API address for a remote host and a symlinked output path.

### Changed
- Node 22.19 or newer is required.
- The factory guard checks the factory in parallel, about four times faster per command.
- The push gate allows plain reads of its own settings folder.

### Added
- Continuous integration: every self-test on two Node versions, plus an em-dash check.
- SECURITY.md: what each protection is and how to harden a setup further.

## [1.0.1]
- Plugin icon for the plugin directory.

## [1.0.0]
First public release.
- The full site pipeline: intake and startup check, site type and tier, page map, archetype, references, peer gap, story and DNA, direction, conversational features, admin plan, build, verify, scorecard, enrich, fix loop, side by side, secure, copy sign-off, optimise, launch, handover pack, retro.
- Reviewers: design critic, copy and honesty editor, accessibility reviewer, security reviewer, ideas critic.
- Hooks: push gate, factory guard, brief gate, banned-word check, type check on stop.
- Browser and media scripts on pinned tools with a one-command setup.
