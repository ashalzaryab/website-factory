---
name: enrich
description: Make an existing site richer by studying what the best similar sites do and adding the features, components, sections and treatments it lacks. Use when a site feels thin, when the scorecard gives a section a low Richness or Peer gap score, when the owner says "add more" or "make it better", or on any legacy site that predates the factory. Fix sessions repair; this skill adds.
---

# Enrich

`<plugin>` in this skill's reference files means `${CLAUDE_PLUGIN_ROOT}`. `factory/` means the factory/ folder at the workspace root, also when the session works inside a site folder (from a site: ../../factory or ../../../factory).
Before reading any of this plugin's reference files, also read `factory/lessons/<same file name>` in the workspace when it exists: it holds what this workspace learned since.

## Tools and evidence (pipeline steps by name, see the build skill)
- **Enrich (STOP scorecard review).** Tools: this skill when triggered; its peer study uses web search and Playwright (MCP in a single session; pinned playwright-core scripts when agents run in parallel, since the MCP browser is shared). Evidence: the owner's answer recorded; this skill's report with before and after scores.
A pipeline step that uses this skill is done only when every tool on its Tools line appears in the site's CHECKLIST.md "Tools used" column with its evidence. If a tool is unavailable, use its substitute from the build skill's "Substitutes" list and record it in "Tools used"; only a tool with no substitute blocks the step (tell the owner). Never substitute silently.


Fixing keeps a site where it is. This skill moves it up, by comparison with the sites a visitor would otherwise choose.

## Step 1. Know what kind of site this is
Read BRIEF.md, STORY.md, DNA.md and REFERENCES.md. If any is missing (legacy sites), write the archetype and a one-paragraph concept from the live site and the owner, and confirm with the owner before continuing.

Then take the baseline: if the site's `docs/SCORECARD.md` has no table yet, score every section now with verify-site's `references/scorecard.md`. Enrichment is judged against this baseline, so it must exist before anything is added.

## Step 2. Study the peers, not the whole web
Take the references in REFERENCES.md. If there are fewer than four from this site's own niche, find more under the world-class rule in site-brief Step 1 item 3 (award or curated-gallery proof, searched worldwide, never local competitors): web search "<business type> website awwwards", "best <business type> website design in the world", the curated galleries, the roundups in inspiration-sources.md, then the shared pool. Open each in the browser at 1440 and 375 and record, per peer:
- every section they have that this site does not,
- every working feature (calculator, booking, review feed, gallery, demo, filter) this site lacks,
- their signature moment and how it is built,
- treatments this site lacks: type contrast, atmosphere, micro-interactions, scroll behaviour.
Write this into REFERENCES.md as measured notes, peers new at Enrich under the section "Enrich peers (studied at Enrich, not kept references)" (the REFERENCES.md template), not in the kept tables: a kept reference needs two rebuilt pieces (build-site rule 13) and references-check.mjs reads only "Owner's picks" and "Found for this site". A peer that returns a bot or challenge page to the headless browser goes under Rejected with the block page's title; its wording may be read through web fetch or search results, marked "not opened".

How to study them (NN/g competitive review):
- Pick peers that are stronger than this site. Comparing against weak sites proves nothing. Add one strong site from outside the niche for a fresh idea.
- Judge every peer on the same jobs this site's sections do, so the notes compare like with like. For each job record the peer's strongest treatment, any unique solution, and what it lacks.
- Check each peer's first screen (does it say who it is for, what they get, and show the action?) and its credibility signals: a real organisation, named people with credentials, easy contact, a sign it is current, sources a visitor can verify (Stanford Web Credibility guidelines 1 to 5 and 8).
- Note how peers keep their screens simple. Visually complex pages are judged less beautiful within 50ms (Google Research, 2012), so the best peers are often rich across the page and calm per screen.

## Step 3. The gap list
Build a table: what the peers have, what this site has, the gap, and what closing it would add for THIS visitor. Rank by value to the visitor, then by effort. Drop anything that would break the concept in DNA.md or the per-screen budget.

Classify every gap with the Kano model, and rank in this order:
1. **Basic** (visitors expect it; its absence hurts more than its presence helps). Missing credibility signals and a first screen that does not state who, what and the action are always basics. A peer feature that breaks a taste rule is not a gap, whatever its rank: for example an address, hours and phone strip across the top (build-site 08-taste rule 2) goes into the header as one compact link instead. Close these first.
2. **Performance** (more or better is better): a clearer demo, a faster path to the action, a richer working feature.
3. **Delighter** (unexpected, memorable): the signature moment. Only after the basics are in place.
When two additions tie, prefer the one that improves design and usability over the one that only adds novelty (Awwwards weights design 40%, usability 30%, creativity 20%, content 10%).

## Step 4. Propose, then wait
Show the owner the top 5 to 8 additions with, for each: what it is, which peer inspired it, the section it goes in, the component or recipe that will build it (from the catalog and registries-extra.md), and the one-line cost. Ask for a yes on each. Do not build before the pick.

## Step 5. Build the approved additions
Follow build-site. Each addition is rebuilt in this site's tokens, fonts and motion engine, never copied. New components get the security checklist. New claims need a source; a missing client fact is an owed fact (build-site owed-facts.md), never an example value. Commit per addition.

Every addition must also pass these before its commit:
- **Motion** (NN/g): UI feedback about 100ms, larger changes 200 to 300ms, nothing that blocks input over 500ms (entrances and reveals of 400 to 900ms, build-site premium.md section 5, are exempt); ease-out to enter, ease-in to exit; no scroll-jacking or auto-advancing carousels; content intact under reduced motion.
- **Access** (WCAG 2.2 AA): keyboard reachable with visible focus, never hidden behind sticky elements, contrast 4.5:1 for text and 3:1 for focus rings and controls, 44px standalone targets, anything that moves on its own for over 5 seconds can be paused.
- **Speed** (web.dev Core Web Vitals): run Lighthouse on the production build before and after, with the command in verify-site gate 4 (`node "${CLAUDE_PLUGIN_ROOT}/scripts/lighthouse.mjs" <url>`, Lighthouse 13.6.0 on the headless shell). LCP stays at or under 2.5s, CLS at or under 0.1, TBT stays at or under 200ms, or does not grow when the baseline is already over it (a baseline over 200ms is a verify gate 4 finding). An addition that pushes a metric out of "good" is reworked or dropped.
- **Conventions**: navigation, logo and the primary action stay where visitors of this category expect them. Differentiate with type, colour, imagery and copy, not by moving the furniture.

## Step 6. Rescore
Run verify-site, including the scorecard. Every enriched section should move up on Richness and Peer gap. Enrich runs once per build Enrich step: a section still capped after the rescore goes to the owner at the Side by side step with the reason (for example a basic only the client can supply), and does not re-trigger enrich. Report the before and after scores. When enrich ran outside the build pipeline, run retro part A.

Report per addition which criterion it moved. An addition that moved nothing is a candidate for removal: it added weight without value.

Sources for the method above are listed at the end of verify-site's `references/scorecard.md` (NN/g, Stanford Web Credibility Project, Google Research, web.dev, W3C WCAG 2.2, the Kano model applied to websites, Awwwards).

Rules
- Add, do not restyle what works. Minimal diffs outside the sections being enriched.
- No sameness: check the ledger before picking a component, so the addition is not the same part another site already uses.
- Honesty and taste rules apply in full.
