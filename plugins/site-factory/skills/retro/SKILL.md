---
name: retro
description: Record what a website build taught the workspace. Updates the ledger with what the site used, adds new failure modes, tells and references, and logs owner approvals and rejections. Use when a site or milestone ships, when the owner rejects or reverts something, or when a new problem took more than one attempt to fix.
argument-hint: "[blank inside a site, or fold <site path> at the workspace root]"
---

# Retro

`<plugin>` in this skill's reference files means `${CLAUDE_PLUGIN_ROOT}`. `factory/` means the factory/ folder at the workspace root, also when the session works inside a site folder (from a site: ../../factory or ../../../factory).
Before reading any of this plugin's reference files, also read `factory/lessons/<same file name>` in the workspace when it exists: it holds what this workspace learned since.

## Tools and evidence (pipeline steps by name, see the build skill)
- **Retro.** Tools: this skill, part A (in the site session). Evidence: the three inbox files in the site's `docs/`, committed to the site's notes. The fold (part B) runs in a factory session, never in the site session. The quarterly diffs (3b, and diffing build-site `references/08-taste.md` against the current frontend-design plugin source, anthropics/claude-plugins-official) are maintainer work, in a workspace that also holds a `website-factory/` clone.
A pipeline step that uses this skill is done only when every tool on its Tools line appears in the site's CHECKLIST.md "Tools used" column with its evidence. If a tool is unavailable, use its substitute from the build skill's "Substitutes" list and record it in "Tools used"; only a tool with no substitute blocks the step (tell the owner). Never substitute silently.


The workspace gets better only if lessons are written down where the next session will read them. Keep entries short and factual. Do not record secrets, customer names, contract terms, file paths outside the workspace, or anything personal about the owner.

## Two parts: the site writes, the factory folds
A session working in a site folder (own/, clients/ or practice/) never edits or commits the factory (`factory/`, and `website-factory/` in a maintainer's workspace): the `factory-guard` hook blocks it. So retro has two parts:
- **Part A, in the site session (sections 1 to 3c):** write everything the factory should learn into this site's own notes, in three inbox files: `docs/ledger-entry.md` (the ledger entry, section 1), `docs/retro-lessons.md` (each lesson with the reference file it belongs in, section 3) and `docs/prompts.md` (section 3c). Commit them with the site's notes (on a client site, to `.notes-git`). The site's own BRIEF.md (section 2) is written here too.
- **Part B, the fold, in a factory session only (section 5):** the owner opens a session at the workspace root (not inside a site) and runs `/site-factory:retro fold <site path>`.

## 1. Ledger entry (part A)
Write this site's entry to `docs/ledger-entry.md`, in the LEDGER.md format; the fold copies it into `factory/LEDGER.md`. Build it from what actually shipped (read `app/globals.css`, the layout file and the components folder, do not rely on memory): concept, type pair, accent, themes, hero pattern, signature piece, lead motion engine, atmosphere treatments, video kind and media style (M1 to M4 or video-kinds kind), conversational features (mascot character, FAQ bot, model-backed chat, or none), named components, working features. Copy the page score and the three lowest section scores from the site's latest `docs/SCORECARD.md` into the entry.

## 2. Owner decisions
Add dated lines to "Owner decisions and rejections" in the site's BRIEF.md: what was approved, what was rejected or reverted, and the reason in the owner's words.

## 3. Lessons for every site (part A)
Only when the lesson is general, write it to `docs/retro-lessons.md` with the reference file it belongs in (the fold adds it to `factory/lessons/<that file>.md`, named after the reference file, for example `factory/lessons/motion.md`):
- A new failure with symptom, cause and fix: the reference file for its area, `build-site/references/03-setup.md` (setup, build and hydration errors), `build-site/references/motion.md`, `build-site/references/11-mobile.md` (layout, sticky, phones) or `verify-site/references/10-verification.md` (measuring and screenshots) (target `factory/lessons/<that file>.md`; every target below follows the same rule).
- A component's new known problem: `build-site/references/05-catalog.md`. Fresh finds from this site go there too (source, licence, gotchas) so later sites know their problems; the ledger still records them as used, so the next site finds its own.
- A new machine-made tell the owner spotted: the tells list in `site-brief/references/direction.md`.
- A reference site or source that proved useful: `site-brief/references/inspiration-sources.md`.
- Measured notes from the site's REFERENCES.md flow back into the shared pool, `site-brief/references/reference-pool.md`: replace a pool entry's secondhand note with the dated measurement, and add strong finds under the right niche. Pool entries found dead, redesigned or wrong are fixed or removed, with the count at the top of the file kept correct.
- Components and techniques found in site-brief's component search that would fit other sites go into `build-site/references/registries-extra.md`, with licence and version checked.
- An idea that worked or one the owner disliked: `site-brief/references/idea-bank.md`. Read BRIEF.md "Ideas offered" in full: every picked idea and every declined one, with the owner's words, goes there so the next site's ideas start from this owner's taste.
- A business type with no archetype yet: `site-brief/references/archetypes.md`.

A new or changed check is calibrated on the owner-approved page and run once on a known-bad page before it gates anything.

## 3b. Quarterly search docs diff (maintainer only, in a workspace with a `website-factory/` clone)
Maintainers edit plugin files in the `website-factory/` clone; the installed copy picks the change up only after the plugin is updated.
Once a quarter, re-fetch every Google Search Central and web.dev page named in the optimize skill's sources (the structured data gallery, LocalBusiness, Organization, Review snippet, the generative AI guide, people-first content, Core Web Vitals thresholds, and any others it lists), and for the installed Next.js version re-read the metadata, sitemap, robots, opengraph-image, next/image, next/font and next/script docs. Diff `optimize/references/niche-profiles.md` and `optimize/references/seo-technical.md` against them: any removed or deprecated markup type, changed required property, changed threshold or new rule is fixed in those files (and in `build-site/references/content-standard.md` if the people-first page changed), with the page's "Last updated" date and the fetch date written next to each source. Record the date of the diff at the top of both files. Never claim a ranking effect from a change.

## 3c. Prompt library
For every result the owner approved this build (a direction, a video, a signature piece, a section the owner praised), write ONE reusable prompt that would reproduce it: the request, the constraints that mattered, the corrections the owner made along the way, and blanks for the business, tokens and concept. Write it to the site's `docs/prompts.md` under a heading naming its kind; the fold adds it to `factory/prompts/<kind>.md` (created if missing; one heading per prompt with the site and date). Before writing a new direction, video or signature piece, read the matching prompt file. Prompts never carry client facts or secrets.

## 4. Keep it lean
If a file in factory/lessons/ passes about 400 lines, split it by topic into factory/lessons/<file>-<topic>.md and note the split at the top of the original. Lessons that newer tools made obsolete are removed.

## 5. Fold (part B, factory session only)
Run from a session opened at the workspace root, never from inside a site folder. `/site-factory:retro fold <site path>`:
1. Read the site's three inbox files in full. Skip any already marked "Folded".
2. Sanitise before anything enters `factory/`: no client or customer business name, person's name, suburb or street, tagline, phone, review text, contract term or price; write "a GP clinic", "a client site", "a bakery" instead. A client site's folder slug is a client name: never use it in a factory file or commit message. Practice and own sites may be named by slug.
3. Fold: the entry into `factory/LEDGER.md`, each lesson into `factory/lessons/<reference file>.md` (created if missing; merged with what is there and with the plugin's reference file, no duplicates, no contradiction left behind), each prompt into `factory/prompts/<kind>.md`. Never edit the plugin's own files in a fold. Section 4 applies.
4. If `factory/` is not a git repo (no `factory/.git`), commit nothing anywhere: tell the owner to run `/site-factory:setup` (or `git init` in `factory/` and set a git name and email), then fold again. Otherwise show the owner the diff in `factory/`, then commit inside `factory/` only: one commit per site, message "Retro: <site slug, or 'a client site (<category>)'>: <what was learned>". Never push without the owner's approval (with the push gate on, the phrase "push approved").
5. Mark each inbox file folded at its top ("Folded into factory/ <date>, <factory/ commit>") and commit that to the site's notes from the site's own repo (a git command run against the site from here is fine; the guard only protects the factory).

## 6. Maintainer: promote a lesson into the plugin
Only in a workspace that also holds a `website-factory/` clone, and only when the owner asks. Move a lesson from `factory/lessons/<reference file>.md` into that reference file in `website-factory/plugins/site-factory/skills/` as a plain present-tense rule placed where a session acts on it (no site names, dates, source tags or account of what happened; merged, no duplicates, no contradiction left behind), commit in `website-factory/` ("Promote lesson: <reference file>: <what>"), and in the same step delete it from `factory/lessons/` and commit that inside `factory/`. Sanitising (section 5, item 2) applies again. Never push either repo without the owner's approval (with the push gate on, the phrase "push approved").

Report: part A, the three inbox files written; part B, what was folded and where. Three lines or fewer.
