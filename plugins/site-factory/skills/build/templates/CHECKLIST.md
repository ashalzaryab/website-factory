# CHECKLIST: <site name>

Progress through `/site-factory:build`. The first row not marked done is the next step. Status is one of: todo, in progress, done, skipped (with the reason), blocked (with what it waits on).

Rows are matched to the build skill's steps by the Step name, never by the number (the number is for display and changes when a step is added).

A row is complete only when its ideas passed `<plugin>/skills/verify-site/scripts/ideas-check.mjs --step` and the ideas-critic agent (build skill, "The point"), and every tool named on that step's "Tools" line in the build skill appears in "Tools used", each with its evidence (a file path, a log line or a count). A row missing a tool or its evidence stays "in progress".

| # | Step | Status | Tools used (with evidence) | Date | Commit | Notes |
|---|---|---|---|---|---|---|
| 1 | Intake: intake (with "What the site has to do", "Search" and "Media route"), folder, first-reading tier, scaffold, BRIEF.md | todo | | | | |
| 2 | Site type: shape and tier in BRIEF.md "Site type" (STOP: owner approves) | todo | | | | |
| 3 | Page map: phrase research, what ranks, content briefs (search Part 1), then SEARCH.md from page-set.md (STOP: owner approves the page map and briefs) | todo | | | | |
| 4 | Archetype and working concept (DNA.md, Concept only) | todo | | | | |
| 5 | References from the intake answers, REFERENCES.md | todo | | | | |
| 6 | Peer gap into the plan | todo | | | | |
| 7 | Story and DNA: STORY.md, DNA.md completed (concept confirmed, mascot and bot designed when wanted), ledger check, search brief coverage (search Part 2) | todo | | | | |
| 8 | Direction: palette and type board of three sets shown as pictures (STOP), menu of three directions shown as hero pictures at 1440 and 375 (STOP), one built plus one video, keyframe stills approved (STOP), direction locks, component board approved (STOP, docs/components/BOARD.md, DNA.md "Component list approved") | todo | | | | |
| 9 | Conversational features (mascot, FAQ bot, chatbot; "none" if not wanted; STOP for knowledge.md sign-off (PART C only); the bot type was decided at Site type) | todo | | | | |
| 10 | Admin plan: task list and permission matrix in docs/ADMIN.md (tiers B, C, C+; "skipped: tier A" otherwise; STOP: owner approves) | todo | | | | |
| 11 | Build section by section (admin per its route: admin-sanity.md or admin-standard.md, accounts per customer-accounts.md) (STOP: owner reviews the built page) | todo | | | | |
| 12 | Verify: gates 1 to 6, Account section (tier C+), Admin section (tiers B, C, C+) | todo | | | | |
| 13 | Scorecard (docs/SCORECARD.md) | todo | | | | |
| 14 | Enrich: STOP, owner reviews scorecard; enrich if needed | todo | | | | |
| 15 | Fix loop (max three rounds) | todo | | | | |
| 16 | Side by side: removal pass (docs/REMOVAL.md) and people test (docs/PEOPLE-TEST.md), then STOP, against REFERENCES.md, owner approves | todo | | | | |
| 17 | Secure: gates 1 to 20 (18 only with a model-backed chat, 19 only at tier C+, 20 at tiers B, C, C+) | todo | | | | |
| 18 | Copy sign-off: STOP, owner and client sign off all copy (docs/CONTENT.md "Sign-off"), every page's brief covered (search Part 2 check) | todo | | | | |
| 19 | Optimise: speed and technical search pass, what-ranks re-check (search Part 3), docs/OPTIMIZE.md (STOP on the new gaps) | todo | | | | |
| 19.1 | Optimise gate 1: every marketing route static in the build table (account and admin routes exempt) | todo | | | | |
| 19.2 | Optimise gate 2: all lab budgets pass on every route, mobile, median of 5 | todo | | | | |
| 19.3 | Optimise gate 3: no horizontal scroll, no CLS regression per section at 375 and 1440 | todo | | | | |
| 19.4 | Optimise gate 4: zero broken internal links, zero orphans, every indexable route in the sitemap, robots.txt reachable | todo | | | | |
| 19.5 | Optimise gate 5: unique title, description, canonical and one H1 on every page | todo | | | | |
| 19.6 | Optimise gate 6: JSON-LD parses, required properties present, values match visible content | todo | | | | |
| 19.7 | Optimise gate 7: every redirect in the map resolves in one hop to a 200 | todo | | | | |
| 19.8 | Optimise gate 8: production indexable, previews noindex | todo | | | | |
| 19.9 | Optimise gate 9: signature pieces, effects and motion present and working | todo | | | | |
| 20 | Launch: STOP, pre-cutover checks, client sign-off, cutover (handover point 3), off-site plan (search Part 4) | todo | | | | |
| 21 | Handover pack and acceptance, client sites only (handover point 4); monthly search review set up on every site, own sites too (search Part 5) | todo | | | | |
| 22 | Retro | todo | | | | |
