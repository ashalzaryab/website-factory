---
name: new-site
description: The command that starts a new website (own or client) in the workspace. Runs the startup check (session location, plugin up to date, factory left alone, folder free), the owner intake, folder and tier, scaffold and the split from the factory, writes BRIEF.md and CHECKLIST.md, then continues the build pipeline from Site type. Use when the owner starts a new site, landing page or client website. For an existing site, the owner types /site-factory:build inside its folder instead.
disable-model-invocation: true
argument-hint: "[working name of the site]"
---

# New site

`<plugin>` in this skill's reference files means `${CLAUDE_PLUGIN_ROOT}`. `factory/` means the factory/ folder at the workspace root, also when the session works inside a site folder (from a site: ../../factory or ../../../factory).
Before reading any of this plugin's reference files, also read `factory/lessons/<same file name>` in the workspace when it exists: it holds what this workspace learned since.

## Tools and evidence (pipeline steps by name, see the build skill)
- **Intake.** Tools: new-site skill. At scaffold, also create `.claude/claude-security-guidance.md` in the site from `site-brief/templates/claude-security-guidance.md` (who visits, what data exists, worst outcome, which secure gates apply). Client sites: also the handover skill, point 1. Evidence: BRIEF.md and `.claude/claude-security-guidance.md` exist; for client sites, OWNERSHIP.md and HANDOVER.md exist with every unknown marked TO CONFIRM.
A pipeline step that uses this skill is done only when every tool on its Tools line appears in the site's CHECKLIST.md "Tools used" column with its evidence. If a tool is unavailable, use its substitute from the build skill's "Substitutes" list and record it in "Tools used"; only a tool with no substitute blocks the step (tell the owner). Never substitute silently.


Working name from the owner: $ARGUMENTS

Do these in order. Do not write any site code in this skill. A hook blocks edits to `app/`, `components/`, `src/`, `blocks/` and `lib/` until BRIEF.md, STORY.md and DNA.md exist.

## 0. Startup check
Run the check script before the intake and paste its table: `node "${CLAUDE_PLUGIN_ROOT}/scripts/startup-check.mjs"` (again with `<site-slug> [<client-slug>]` once the slug is known, for check 4). It runs the checks below the same way every time. Act on each FAIL exactly as its "What to do" line says; for a WARN, tell the owner once and carry on. Fix what can be fixed; for anything else, stop and tell the owner in one line what to do.
1. **Where the session is.** Run `pwd`. It must be the workspace root (the folder that holds `factory/`, or a `website-factory/` clone in a maintainer's workspace). Inside `factory/` or `website-factory/`: `cd` to the workspace root. Inside an existing site folder (`own/`, `clients/`, `practice/`): stop, this is an existing site, the owner types `/site-factory:build` there instead.
2. **The plugin is current.** In a maintainer's workspace (one with a `website-factory/` clone), the script compares the installed version (`claude plugin list`) with the `version` in `website-factory/plugins/site-factory/.claude-plugin/plugin.json` (or, when the manifest has no version, with `git -C website-factory rev-parse --short=12 HEAD`); otherwise it checks that site-factory is installed. Trust the script's row; do not compare by hand. Also check the tools: `node "${CLAUDE_PLUGIN_ROOT}/scripts/browser.mjs" --path` prints a browser path; if it says the tools are not installed, run `node "${CLAUDE_PLUGIN_ROOT}/scripts/setup.mjs"` (once per machine and after each factory update). If site-factory is not in that list, the session loaded it from a folder (`claude --plugin-dir`): record "loaded from folder" and skip the version check. If the versions differ, run `claude plugin update site-factory@<marketplace>` with the full id `claude plugin list` shows, then STOP: hooks load when a session starts, so the owner must restart Claude Code (or open a new session at the workspace root) and type the same command again. Never build on stale hooks.
3. **The factory is left alone.** Run `git -C factory status --short` (and `git -C website-factory status --short` in a maintainer's workspace). Uncommitted changes there belong to another session: do not commit, stash or revert them; tell the owner once and carry on. This site never writes into the factory (build "Before anything", "Split from the factory").
4. **The folder is free.** Once the slug is known (section 3), `own/<slug>/` or `clients/<client>/<slug>/` must not exist. If it does, stop: it is an existing site (use `/site-factory:build` inside it) or the slug needs changing (ask the owner).
5. **Build's own checks.** Also run build "Before anything": "Power, processes and resuming", and "Lessons first" before Archetype.
Write the result of each check into CHECKLIST.md's Intake notes once the file exists (section 6).

## 1. Find the workspace and read its memory
The workspace root is the nearest parent folder that contains `factory/` (or a `website-factory/` clone in a maintainer's workspace). Read `factory/LEDGER.md` now. It lists what every earlier site used. You will need it so this site does not repeat them.

## 2. Intake
Ask in two rounds, never every question at once.
- **Round 1, now:** only what the factory needs to design and build the site the owner will see and approve: the numbered questions 1 to 9, "What the site has to do" and "Search" below, in ONE message, then wait. Skip any already answered. Do not guess and do not build on partial answers.
- **Round 2, after the owner has seen the built site:** the questions under "Round 2" at the end of this section, asked at the build step "Build" STOP, together with the review of the built page. Until then each of their answers is TO CONFIRM in OWNERSHIP.md or an owed fact (build-site owed-facts.md), never invented, and nothing before the Build STOP waits on them.
1. Whose site is it: the owner's own, or a client's? If a client, the client name.
2. What does the business do, and who is the visitor (their situation when they arrive)?
3. What is the one action the visitor should take, and where does it go (booking link, form, phone, email)?
4. Scope: which sections or features are must-have (calculator, booking, gallery, price list, job gallery)? Any chat, FAQ bot or mascot wanted? If a bot: who keeps its answers current, is there a monthly budget to run it, and are you willing to be responsible for what it says? (Page count, logins, editing and lead handling come from the "What the site has to do" block below, never from asking "do you want an admin or a CRM".)
   Also ask: what does the site NOT need (for example no property search, no blog, no booking system)? Record the answer in BRIEF.md; the build never adds those.
5. Brand: logo, colours, fonts or a token block? If none exist, say so.
5b. Photos, images and video. Always ask this, even when an image or video tool is installed and even when the owner has no photos: put build-site media-generation.md section 2's question in plain words (real photos, your OpenAI account, your Higgsfield account, made by me in code, or licensed stock; mixed per slot is fine; with an account you see the cost first). Record the answer in BRIEF.md "Media route". Until it is recorded, nothing for the site is generated, drawn as a still or animated.
6. What real proof exists right now (reviews with source links, numbers, client logos, photos of real work or people)? Anything not supplied is never invented. It becomes an owed fact (build-site owed-facts.md): hidden in production and on the owner's list until supplied. When the owner gives made-up answers for a test build, record each as an owed fact too, never as a value on the page: made-up values shown as real ones are later caught by the template check and cost a round of rework.
7. Any sites you like, for this project or in general, and why. If none come to mind, say so: the factory will search from your other answers.
7b. Does the business have a current or old website? If yes, its address. Everything useful on it (services, prices, hours, team, real reviews, photos, FAQs, policies, the pages people find it by) is pulled into the new site, so nothing real is lost.
8. Theme (dark, light or both), and the deadline if there is one.
9. How should the site feel to a visitor? Three to five words (for example calm, exact, warm, bold), and anything it must never feel like. Who is it for (adults, families or children), and should it look professional, warm or playful? This answer alone decides how playful the drawings, faces and motion may be (build-site premium.md); never assume it.

**What the site has to do** (same message). Ask in the client's everyday words; never ask "do you want a CRM", "an admin" or "a CMS". admin-gate reads these answers as Q1 to Q8 to decide the site's shape and tier.
- Q1. Is this for one campaign or offer, or for the whole business?
- Q2. When someone fills in a form today, what happens next? Who sees it, where is it kept, and how do you follow up?
- Q3. Do you already use a tool for customers, bookings, invoices or email? Which one?
- Q4. What on the site will change, how often, and who will change it? (prices, hours, photos, posts, team, jobs done)
- Q5. Will customers ever log in, book, pay, or see their own records?
- Q6. How many of your staff need access, and should they see different things?
- Q7. Is there anything your business keeps track of that is specific to it (jobs, properties, patients, vehicles, policies, classes)?
- Q8. Will you publish articles or news? Who will write them, and how often, honestly?

If Q5 is yes, ask these in a follow-up message before admin-gate runs (customer accounts; admin-gate reads them as Q5a to Q5e):
- Q5a. What exactly does a customer see or do after logging in? List every screen.
- Q5b. Can anyone sign up, or only people you invite or approve?
- Q5c. What personal details would be stored, and in which countries are your customers?
- Q5d. Does anything need paying for on the site? (Paying on the site is a separate project, tier D; a link out to a hosted checkout is not.)
- Q5e. Who answers when a customer is locked out of their account?

**Search** (same message). These feed SEARCH.md, written by the search skill and site-brief.
- S1. What would a customer type into Google to find you? Five to ten phrases, in their words, not yours.
- S2. Where are your customers: one location, a service area, national or international? List the towns that matter. For a local business the town is needed for search research (search skill Part 1): if it is not known yet, it becomes an owed fact and the research is marked "no location", never an invented town.
- S3. Name three competitors who show up when you search those phrases.
- S4. Is there an existing site? This is question 7b: ask it once. If yes, every old address will need a redirect to its new page.
- S6. Which languages should the site be in?
- S7. Can you share search data: the old site's Google Search Console, a Google Ads account (for Keyword Planner) or Bing Webmaster Tools? You or your client export it; we never sign in to those accounts. If none, say so: the research then uses Google's own suggestions and is marked unmeasured.

**Round 2** (asked at the Build STOP, after the owner has seen the built site; one message):
- The domain, and who holds it.
- S5. Is there a Google Business Profile? Who controls it (which person, which Google account)?
- Every owed fact still open: `node "${CLAUDE_PLUGIN_ROOT}/skills/verify-site/scripts/owed-facts.mjs" <site>` (real photos, reviews, prices, hours, team), now that the owner can see where each one shows.
- Client sites: the handover skill's point 1 questions (legal business name, account owner and email, domain registrar, a GitHub organisation the client creates and invites the owner to, existing hosting, email sending, booking and analytics).
Record the answers where round 1's go (BRIEF.md, OWNERSHIP.md), and clear each TO CONFIRM they settle.

## 2b. Old site (if the answer to 7b is yes)
Before the brief is written, pull everything useful from the old site into `OLD-SITE.md` from [the template](../site-brief/templates/OLD-SITE.md):
- Find every page: the sitemap (`/sitemap.xml`), the nav, the footer and in-page links. Open each one with the headless browser (Playwright) and save its text and a screenshot in `docs/old-site/`.
- Fill every table: business facts, proof with its source, content worth keeping, media with its ownership, what the old site lacked, and every old URL with where it will redirect.
- Mark every fact TO CONFIRM until the client confirms it is still true. Ask the owner which images the client owns.
- Never take another company's site this way: this is for the client's own site only.
The facts and proof go into BRIEF.md "Real proof available now" and STORY.md's proof inventory; the gaps go into REFERENCES.md; the URL table goes to handover point 3.

## 3. Decide folder and tier
- Folder: `own/<site-slug>/` or `clients/<client-slug>/<site-slug>/`. Optional practice sites use `practice/<slug>/`, treated as a client site for handover. Lowercase kebab-case, no spaces.
- Client assets: create `client-assets/` in the site folder and ask the owner or client to drop everything there (logo files, brand colours, photos of real work and people (for food, shops and trades: the products themselves, the place and the team; without them the site uses photoreal stand-ins that stay on the owed list), videos, documents with facts, old site exports). The build reads this folder first; each file used is recorded with its source and licence in OWNERSHIP.md (own sites: BRIEF.md "Assets and licences"). Processed, compressed copies go to `public/`; the originals stay in `client-assets/`, which is kept out of the built site.
- Shape and tier: a first reading only. The admin-gate skill decides both from the "What the site has to do" answers with its decision table, writes the result and the reasoning into BRIEF.md "Site type", and STOPs for the owner before SEARCH.md is written. Read `${CLAUDE_PLUGIN_ROOT}/skills/admin-gate/references/tiers.md` for the tiers (A static and form, B client-editable, C operations admin, C+ customer accounts, D a separate project).
- Tell the owner the folder and the first-reading tier in one line. If it is B or above, also tell them the running cost band from tiers.md.

## 4. Scaffold
Tell the owner first, in one line: Claude Code asks before writing three protected files at this step (`.npmrc`, `.git/info/exclude` on client sites, and `.claude/claude-security-guidance.md`); approve each one. They are part of the setup, not a risk.
Follow `${CLAUDE_PLUGIN_ROOT}/skills/build-site/references/03-setup.md` exactly for the scaffold command and version pins, with one change of order: run only the scaffold and dependency install now. Leave the `globals.css`, `lib/utils.ts` and component edits for build-site, after the brief.
- Wait for the scaffold to finish before writing any file into the site folder: it is still creating files until it ends.
- Never scaffold at the workspace root, in `own/`, in `clients/` or in a client folder.
- Never start by copying another site's folder. No other site's history or content enters this repo.
- `git init` inside the site folder only. Every site is scaffolded with `--disable-git` (build-site 03-setup), so create-next-app never commits under whatever git identity the machine has; then run `git init` yourself. Own sites commit under the owner's normal identity. Client sites set the neutral author (item 1 below) before the first commit. Confirm with `git status`.
- Then `cd` into the site folder and stay there for the rest of the build (build "Before anything", "Split from the factory"): from here the factory repo is read-only, and `git status` must show the site's repo, never `factory` or `website-factory`.
- Copy `${CLAUDE_PLUGIN_ROOT}/skills/site-brief/templates/claude-security-guidance.md` to the site as `.claude/claude-security-guidance.md` and fill it from the intake answers: who visits, what data exists, the worst realistic outcome, and which secure gates apply. No secrets in it: its contents are sent with every security-guidance review.
- Ask the owner whether to create a private remote for this site now or later. Do not create one unasked.
- Client sites: the repo is created to be transferred. Name it for the client's business, not the factory.
- **Client sites: two histories, set up before the first commit**. The client repo (`.git`) holds only the site code, OWNERSHIP.md and HANDOVER.md, with no personal detail of the owner in any file or commit:
  1. Neutral author in the site repo, set right after `git init` and before the first commit: `git config user.name "Website build"` and `git config user.email "build@example.invalid"`. Then commit the scaffold. Check with `git log --all --format='%an <%ae>'`: only the neutral author may appear. If a commit was ever made under another name, the repo is recreated (`rm -rf .git`, `git init`, the neutral author, commit again), not amended: an amended commit leaves the original, with the other name, inside `.git`.
  2. Keep the factory notes out: append to `.git/info/exclude` (never to the committed `.gitignore`, which the client would read): `/.notes-git/`, `/BRIEF.md`, `/CHECKLIST.md`, `/CLAUDE.md`, `/OLD-SITE.md`, `/STORY.md`, `/DNA.md`, `/SEARCH.md`, `/REFERENCES.md`, `/docs/`, `/.claude/`. The files stay on disk, because the brief gate only checks they exist.
  3. Version the notes in a second repo: `git init --bare .notes-git`, then with `--git-dir=.notes-git --work-tree=<site>`, set `core.bare false`, `core.worktree <site>`, the same neutral author, and write `.notes-git/info/exclude` as `/*` followed by one `!/<path>` line for each path in item 2 (except `.notes-git`). If your shell is zsh, call it through a function (`N() { git --git-dir="$SITE/.notes-git" --work-tree="$SITE" "$@"; }`): a command stored in a variable does not word-split.
  4. From here on, every step that says "commit CHECKLIST.md" or a note commits it to the notes repo. The client repo gets code, OWNERSHIP.md and HANDOVER.md only. Never `git add -f` a note into it. Commit messages in the client repo describe the site, not the factory.
  5. Check before every client-repo commit: `git ls-files` shows none of the item 2 paths, and `git log --format='%an <%ae>'` shows only the neutral author.
  6. Never rewrite client history with the notes uncommitted to `.notes-git`: `git filter-branch` checks out the rewritten tree and deletes them from disk.

## 5. Write the brief files
- Copy `${CLAUDE_PLUGIN_ROOT}/skills/site-brief/templates/BRIEF.md` to the site root and fill it from the intake answers, in the owner's words, including "What the site has to do", "Search answers" and, if Q5 is yes, "Customer accounts". Leave "Site type" for admin-gate and "Privacy decisions" for the owner and client (written before build, tier C+ only).
- Copy `${CLAUDE_PLUGIN_ROOT}/skills/site-brief/templates/site-CLAUDE.md` to the site root as `CLAUDE.md` and fill in tier, commands and pointers. If create-next-app wrote an `@AGENTS.md` line there, remove it: AGENTS.md is switched off at scaffold (build-site 03-setup, `agentRules: false`), and the template carries its guidance.
- Client sites: run the handover skill, point 1. It writes OWNERSHIP.md and HANDOVER.md, adds the security-headers task to BRIEF.md "Still owed by the owner", and shows HANDOVER.md to the owner.
- Commit: own sites, `Scaffold <site>, BRIEF.md from owner intake (tier X)`. Client sites, two commits: the client repo gets `Set up the <business> website project` (code, OWNERSHIP.md, HANDOVER.md), and the notes repo gets `Intake notes for <site> (tier X)`.

## 6. Continue the build pipeline
- Copy `${CLAUDE_PLUGIN_ROOT}/skills/build/templates/CHECKLIST.md` into the site folder (client sites: committed to `.notes-git`), mark Intake done with the date, the commit(s), the startup check results and the Tools used evidence.
- Then read `${CLAUDE_PLUGIN_ROOT}/skills/build/SKILL.md` in full and continue from its next step not done, Site type (admin-gate decides shape and tier, owner STOP), following that file from here on exactly as if the owner had typed `/site-factory:build`. Never stop after the intake without saying which step is next and what the owner must do.

Report: the startup check results, folder, tier, what the owner still owes (missing proof, booking URL, logo), and the next step by name. If the session ends before the next step, the owner resumes by typing `/site-factory:build` inside the site folder.
