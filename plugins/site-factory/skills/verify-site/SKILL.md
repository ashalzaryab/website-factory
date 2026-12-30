---
name: verify-site
description: Verify a website in the workspace before anything is called done. Runs the type check and build, the full browser matrix (both themes at five viewports), numeric measurements, the comparison against the locked direction and the reference sites, a performance run, and the independent reviewers. Use after any meaningful change and always before reporting completion.
---

# Verify site

`<plugin>` in this skill's reference files means `${CLAUDE_PLUGIN_ROOT}`. `factory/` means the factory/ folder at the workspace root, also when the session works inside a site folder (from a site: ../../factory or ../../../factory).
Before reading any of this plugin's reference files, also read `factory/lessons/<same file name>` in the workspace when it exists: it holds what this workspace learned since.

Scripts below live in `${CLAUDE_PLUGIN_ROOT}/skills/verify-site/scripts/`.

## Tools and evidence (pipeline steps by name, see the build skill)
- **Verify.** Tools: Playwright (MCP in a single session; pinned playwright-core scripts when agents run in parallel, since the MCP browser is shared) for the full sweep (all five viewports, both themes, real pointer hover per references/10-verification.md, measurements), including the Account section (tier C+) and the Admin section (tiers B, C and C+) below; the browser pane only for owner-facing views. Evidence: `docs/verify/<date>/` screenshots named by viewport and theme; `docs/verify/account/` and `docs/verify/admin/` when those sections apply.
- **Scorecard.** Tools: design-critic, copy-honesty-editor and a11y-reviewer agents. Evidence: `docs/SCORECARD.md`.
- **Side by side (STOP).** Tools: Playwright screenshots of this site and each REFERENCES.md site at the same viewport; the browser pane to show the owner. Evidence: `docs/side-by-side/` files; the owner's answer recorded.
A pipeline step that uses this skill is done only when every tool on its Tools line appears in the site's CHECKLIST.md "Tools used" column with its evidence. If a tool is unavailable, use its substitute from the build skill's "Substitutes" list and record it in "Tools used"; only a tool with no substitute blocks the step (tell the owner). Never substitute silently.


Nothing is done until it renders and has been checked against something outside your own judgment. Read [references/10-verification.md](references/10-verification.md) for the browser method (sweeps, measurement, hover states, console triage, what headless cannot check).

## Gate 1. External signals
- `npx --no-install tsc --noEmit` clean.
- `npm run build` clean.
- No em-dash characters and no banned fonts anywhere in the site source (search the whole site, not only changed files).
- No template text on the page: search the text a visitor sees, not the build files (library code contains words like `::placeholder`): load the built page headless and read `document.body.innerText` plus every `alt`, `aria-label`, `title` and input `placeholder` value, then check, with `node "${CLAUDE_PLUGIN_ROOT}/skills/verify-site/scripts/template-text.mjs" <url>`, for the case-sensitive "TO CONFIRM" (ordinary English "to confirm" is fine) and, case-insensitively, for "launch note", "added at launch", "goes here", "at launch", "placeholder", "practice site" (the phrase only: a dental or law "practice" is a real word), "invented", "fictional", "illustrative", "[source]", "go here", "lorem", "owed:", "example street", "example town", "000 000" and the whole words "todo" and "tbd"; the count must be 0. A fact the client has not supplied is an owed fact (build-site owed-facts.md): the production page shows nothing in its place, never an example value, and "Owed:" markers (development only) count as template text. Run `node "${CLAUDE_PLUGIN_ROOT}/skills/verify-site/scripts/owed-facts.mjs" <site>` and paste its list into the report and BRIEF.md "Still owed by the owner"; old-style LAUNCH NOTE example values it lists are converted before Verify passes (never "hours TO CONFIRM" or "12 Example Street" on a page).
- `npm audit` reviewed: judge each high or critical finding in context and report it.

## Gate 2. The matrix
Screenshots come from `${CLAUDE_PLUGIN_ROOT}/skills/verify-site/scripts/shot.mjs` (10-verification.md): never an image library or an improvised `node -e` script.
Both themes the site ships, at 1440x900, 1024x768, 768x1024, 640x900 and 375x812, with the runway and coverage check (build-site continuity.md section 7 item 4b) at every one of these widths (the tablet width catches a header button that wraps onto two lines at about 800px while passing the other widths). Sweep the whole page in steps. READ every screenshot.
- Sticky elements: sample each one's top over scroll; do not trust its computed position value. An ancestor with overflow hidden or auto kills sticky; use overflow-clip on it.
- A fixed through-line (build-site continuity.md section 7 item 6) gets a reserved gutter: check with elementFromPoint under it at 375, 768, 1024, 1280 and 1440.
- The phone menu, if the site has one, opened and checked; otherwise record which element carries navigation on phones.
- No horizontal scroll on mobile, in a context with `isMobile: true`: `document.documentElement.scrollWidth <= W` and `innerWidth === W`, where W is the configured width (an overflowing element widens innerWidth too, so `scrollWidth === innerWidth` alone passes a broken page); list every element whose right edge passes W.
- Every in-page link works: every `href="#..."` resolves to an element id, and clicking each one (the through-line's too) from the bottom of the page lands within 120px of its target.
- Wrap sweep: load the page every 40px from 375 to 1440 and count each button and nav control's label lines and height. No header or nav control wraps and the header row never overflows at any width; switch to the phone menu, or to the named element that carries navigation on phones, below the first width where the full nav fits. Long-form questions (FAQ) may wrap. Three fixed widths can miss a nav that crowds only between 1024 and 1135px.
- The fixed or sticky header stays on top while scrolling: at every sweep step, `document.elementFromPoint` at several points inside the header returns the header or its children, never page content (for example answer chips drawn over the header).
- Every pair that should match is measured with getBoundingClientRect and the numbers reported.
- Animated geometry sampled several times over a few seconds.
- Console clean on the served production build (`out/` or `next start`), not only `next dev` (sort errors by type first). Network log shows only hosts the site chose.

## Gate 3. Against the direction
- Put the built hero next to the locked direction in `docs/direction/` at the same size. List differences in type, colour, spacing and structure. Fix what drifted, or record why it changed.
- Check DNA.md line by line: fonts, palette, motion character, signature piece, atmosphere per section, all five layers present.
- Check STORY.md: every section does its job, every claim has its source from the proof inventory, the primary action and one real proof element are inside the first two screens.
- Search for off-brand colours: any colour class or value not in the DNA palette is a defect unless it is inside an untouched vendored component and invisible.
- Identity test on the hero: could this hero belong to a different company? If yes, it is not done.
- References and photographs, measured: `node "${CLAUDE_PLUGIN_ROOT}/skills/verify-site/scripts/references-check.mjs" <site>` exit 0 (two to three rebuilt pieces per kept reference, each with its side by side) and `node "${CLAUDE_PLUGIN_ROOT}/skills/verify-site/scripts/photo-check.mjs" <site> <url>` exit 0 on home (a photo-led category shows its products, place and people as photographs, not drawings).
- Brand mark (build-site brand-mark.md "Check"): one mark file used in every placement, no retyped name in drawings or the video, generated prompts carry the no-text line, and `docs/verify/brand-mark.png` shows the hero, a drawing and a video frame with the identical mark.
- Sameness, counted: list this site's named components and techniques against LEDGER.md; more than a quarter shared with any earlier site, or fewer than half new to the ledger, each logged in DNA.md "Component search log" with its build sheet in docs/components/ and its side by side in docs/remix/, fails (build-site rules 5 and 7, fresh-components.md).
- The floor (richness-layers section 0), each with a number: hero motion (two screenshots of the first screen 600 ms apart differ inside the hero, or a transform sampled over time changes; and the hero sampled every 100 ms for 8 s shows each stage DNA.md names at least once; reduced-motion run shows the still version); registry or catalog components used on the page (count of imported registry files under `components/`, including `components/ui` and folders such as React Bits installs) at least 12, interactive ones at least 6, listed by name; no static section (each section's interactive move or staged animation, from DNA.md "Section plan", tried and seen working); one rebuilt component per kept reference with its `docs/remix/` side-by-side; the motion library in package.json and imported; every chart, diagram, timeline or process section responds to a scripted drag or key press with a changed state, judged by pixels, not by the DOM, by running `node "${CLAUDE_PLUGIN_ROOT}/skills/verify-site/scripts/interact-pixels.mjs" <url> <visual selector> <control selector>` for every interactive visual (sliders and drag handles with `--keys ArrowRight <n>` and `--drag <dx>`; the script subtracts the page's own drift and prints its command line, so paste that line too) and pasting its output (exit code 0 required; a failing run fails gate 3): screenshot the visual's own box before and after each option or step, and every option must change at least 2 percent of that box and look different from every other option (a class or attribute that changes without a visible change is a fail); any caption that promises behaviour is tested the same way (build-site 07-honesty.md rule 5b) and animates on entry; each key story object's reveal sampled over time shows its 2 to 4 stages. Any miss fails gate 3.
- Continuity, measured: from the site folder run `node "${CLAUDE_PLUGIN_ROOT}/skills/verify-site/scripts/continuity/measure.mjs" <slug> <url> docs/verify/continuity` (`<slug>` is any short name for the page, reused in the next two commands) and again with `REDUCE=1` in front, then `node "${CLAUDE_PLUGIN_ROOT}/skills/verify-site/scripts/continuity/analyze.mjs" docs/verify/continuity` and `node "${CLAUDE_PLUGIN_ROOT}/skills/verify-site/scripts/continuity/checks.mjs" <slug> docs/verify/continuity`; every item PASS, and each MANUAL item judged by hand with its evidence (build-site references/continuity.md section 7). Run these one at a time, never in parallel with another site's runs.
- No empty runway: `node "${CLAUDE_PLUGIN_ROOT}/skills/verify-site/scripts/runway.mjs" <url>` at 375, 640, 768, 1024 and 1440, exit 0.
- Premium craft at the approved site's level: run `node "${CLAUDE_PLUGIN_ROOT}/skills/verify-site/scripts/premium-metrics.mjs" <url> 1440 <hero id>,<signature id>` (add `--playful` when BRIEF.md "Audience and playfulness" says playful or children) and paste the output; exit 0 required (build-site references/premium.md section 7). Then, when approved-sites.md lists one, put the rebuilt sections beside the approved site's premium comparison and say whether they sit at the same level.
- Every drawing is alive: run `node "${CLAUDE_PLUGIN_ROOT}/skills/verify-site/scripts/illustrations-alive.mjs" <url>` at 1440 and 375 and paste the output; exit 0 required (every SVG, canvas or illustration of 120px or more moves or reacts to the pointer).
- Imagery, measured against DNA.md's imagery table (imagery.md 4.1): photo count, full-bleed moments (at most 2, never two in a row) and autoplay videos (at most 1 in view, one video per site, imagery.md 3.2); every video muted, playsinline, with a poster, a pause control, a reduced-motion still and a file at most 2 times its display box in pixel width (a 1920px file in a 670px box fails); the hero image not lazy-loaded; every stock photo recorded in OWNERSHIP.md with its source URL and licence.
- Buttons, measured: every button's height, radius and padding fall within the site's button system (the largest is at most 1.5 times the header button's height, except a crafted arrival object that contains a normal-size button).
- Controls, measured (count visible text only: skip .sr-only and visually hidden spans and 1px boxes): list every button, tab, chip, slider label and toggle with its computed family, size, weight, tracking and case; pass when there are at most 3 distinct styles, none under 15px, in-widget controls at 500 or more, and every hit area at least 44px (typography.md rule 13).
- Type, measured on the built page at 1440: no red flag from site-brief references/typography.md section 8.3 (display size, weight, tracking, line count of the hero headline, families loaded, face not on the never list), and the setting matches DNA.md.
- Third colour, measured: `node "${CLAUDE_PLUGIN_ROOT}/skills/site-brief/scripts/colour-check.mjs" <palettes.json>` passes on the shipped tokens (the only allowed fails are the fill-only exceptions in colour.md step 5, with every fill carrying ink text or a 1px ink edge); run `node "${CLAUDE_PLUGIN_ROOT}/skills/verify-site/scripts/third-colour.mjs" <url> <colour>`, which samples once per section and at 8 even steps, and count third-colour elements and area per step (1 to 3 elements, at least one rest step, page average 1 to 5 percent over the non-rest steps, one peak step, the last beat on the final primary call to action).

## Gate 4. Motion and performance
- With reduced motion on, every section still delivers its content, and the console is clean in that run too (a hydration error can appear only for reduced-motion visitors).
- Motion settles and reduced motion stops everything: run `node "${CLAUDE_PLUGIN_ROOT}/skills/verify-site/scripts/pause-check.mjs" <url> [--video <selector of the one video>]` and paste the output; exit 0 required (every section under 0.2% pixel change over 1.5 s once it has been in view 5 s, and again with reduced motion; the one video holds its own pause button; no page-wide pause control; build-site motion.md "Reduced motion and the 5 second rule", loops ignore the pause control).
- When TBT stays high, run once more with backdrop-filter disabled to separate compositor cost from script.
- Lighthouse runs three times; report the median (TBT varies run to run).
- Lighthouse on the production build at mobile settings: `node "${CLAUDE_PLUGIN_ROOT}/scripts/lighthouse.mjs" <url>` (the factory's pinned Lighthouse 13.6.0 on Playwright's headless shell, installed by `${CLAUDE_PLUGIN_ROOT}/scripts/setup.mjs`; extra Lighthouse options pass through; never point Lighthouse at a Chrome app bundle). It writes the JSON and HTML reports to `docs/verify/<date>/lighthouse/` and prints LCP, TBT and CLS. Record LCP, INP or TBT, and CLS. Targets: LCP 2.5 s or less, CLS 0.1 or less. The headless shell renders WebGL in software, so a TBT over 200 ms is confirmed with a second method (a long-task sum at the same CPU slowdown) before it counts as a site defect.
- When the page has a WebGL canvas, also run Lighthouse with `--chrome-flags="--headless=new --disable-webgl --disable-3d-apis"` and report both numbers: TBT in the headless shell is dominated by software WebGL. A real-device check is owed before launch.
- Contrast over a fixed or textured backdrop: `node "${CLAUDE_PLUGIN_ROOT}/skills/verify-site/scripts/pixel-contrast.mjs" <url>` (samples the pixels behind each text box).
- Touch targets at least 44px.
- axe cannot see a fixed or clipped backdrop and reports false contrast failures over it. For chapters on such a backdrop, check contrast from the screenshot pixels behind the text and list axe hits there separately. Contrast checked for body text and for text on the accent, in each theme.

## Gate 5. Independent reviewers
Run these subagents with fresh context. Give each the site path and tell it what to skip. They report, they do not edit. They have no shell: first save `git diff <base>..HEAD` to `docs/verify/review-input/diff.txt`, `git log --oneline -20` to `log.txt` and the changed files to `files.txt`, re-shoot screenshots after the last fix, and pass all of those paths.
- `design-critic`: against DNA.md and the reference sites.
- `copy-honesty-editor`: against STORY.md, the honesty rules and the banned-word list.
- `a11y-reviewer`: keyboard, focus, labels, alt text, contrast, reduced motion.
- `security-reviewer`: always for tiers B, C and C+, and for any site with a form.
Fix what is real. A reviewer will always find something: weigh each finding against the brief, and report the ones you chose not to act on, with the reason.

## Account (tier C+ only; write "N/A: tier <X>" otherwise)
Walk every screen in build-site [customer-accounts.md](../build-site/references/customer-accounts.md) "ACCOUNT UX" with test accounts on the preview database, in both themes at 1440x900 and 375x812, and save each screenshot in `docs/verify/account/` named by screen, viewport and theme. The screens: signup, login, verify pending (with resend), verified, forgot password, reset password, account home, each owned record's list and detail, edit profile, change password, log out everywhere, export my data, delete account.
- Every form: visible labels, inline errors tied with `aria-describedby`, a loading state with the submit button disabled while sending, a success state; screenshot each state once per form.
- Password managers: read the `autocomplete` attribute of every email and password field (`email` or `username`; `current-password` on login and the current field of change password; `new-password` on signup, reset and the new field) and list them with their values.
- Errors say what to do next; the login error is the same text for a wrong email and a wrong password (record both).
- Every list has an empty state that says so and gives the next action (screenshot with a fresh account).
- Designed from DNA.md like the rest of the site: the gate 3 off-brand colour search and the controls measurement run on these screens too.
- The transactional emails (verify, reset, password changed, account deleted) received in the test inbox, one screenshot each, branded from DNA.md.
- Keyboard and screen-reader pass: the a11y-reviewer covers the account routes (gate 5).
The access checks themselves (other customers' records, lockout, tokens) are secure gate 19, not this section.

## Admin (tiers B, C and C+; write "N/A: tier A" otherwise)
From build-site [admin-standard.md](../build-site/references/admin-standard.md) section 13, with docs/ADMIN.md open:
- In the browser, log in as each role in docs/ADMIN.md and act through every task in its task list, start to finish. Screenshot each state the task meets (empty, loading, error, zero results, success) into `docs/verify/admin/`, named by role, task and state.
- The dashboard opens on what needs doing (section 4): new leads, leads past follow-up, drafts awaiting publish, items missing required content; each count opens its filtered list.
- The three most common tasks in the task list, done again at 375 px, with a screenshot each.
- Destructive actions confirm, and a deleted or archived item can be restored (section 7); live preview opens for pages and posts (section 8).
- Every forbidden cell in the permission matrix attempted directly against the API as that role and refused, tiers B and C: `node "${CLAUDE_PLUGIN_ROOT}/skills/secure/scripts/accounts-gate.mjs" <site> --only 20`; tier C+: the same command with no `--only`, which runs gates 19 and 20 together; it exits 0 (secure gate 20); paste its output.
- The a11y-reviewer passes the panel's custom parts and the three tasks (gate 5).

## Gate 6. Side by side for the owner
Produce one comparison for the owner: the finished site's key screens next to the reference sites from REFERENCES.md, same viewport. The owner judges quality against real sites, not against nothing.

## Gate 7. Section scorecard
Score every section with [references/scorecard.md](references/scorecard.md) and write `docs/SCORECARD.md` in the site. If any section scores 1 or 2 on Richness or Peer gap, it triggers the `enrich` skill for that section: say so in the report, name the sections, and stop short of "done".

## Report
WHAT was checked, with commands and numbers. WHAT failed and was fixed. WHAT is unverified (WebGL in headless, real hover feel, touch, real devices). The single most likely weak point and how to check it. Never write "done" without this report.
