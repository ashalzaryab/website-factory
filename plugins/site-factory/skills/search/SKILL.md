---
name: search
description: "Search work for a website from the first page map to the months after launch, so a site is built to rank rather than checked for SEO at the end. What: Part 1 researches the phrases people really search (measured where data exists, marked unmeasured where not), records and measures what ranks for each, and writes a content brief per page into SEARCH.md before the page map STOP; Part 2 holds the story and copy to those briefs; Part 3 is the optimise re-check; Part 4 is the off-site plan (Business Profile, reviews, directories, real local links); Part 5 is the monthly Search Console review. When: called by the build skill by step name (Page map, Story and DNA, Copy sign-off, Optimise, Launch, Handover pack); also when the owner asks why a site does not rank. Inputs: the site folder with BRIEF.md (Search answers S1 to S7) and, later, SEARCH.md. DO NOT USE FOR: technical SEO, speed and structured data (optimize), the design or story itself (site-brief), writing copy (build-site content-standard), or promising any position."
argument-hint: "[site folder]"
---

# Search: built to rank from the first step

`<plugin>` in this skill's reference files means `${CLAUDE_PLUGIN_ROOT}`. `factory/` means the factory/ folder at the workspace root, also when the session works inside a site folder (from a site: ../../factory or ../../../factory).
Before reading any of this plugin's reference files, also read `factory/lessons/<same file name>` in the workspace when it exists: it holds what this workspace learned since.

Site: $ARGUMENTS

In the factory's own words, ranking rests on four things: pages that match what people search, content that serves them better than what ranks now, a technically sound site, and trust from outside the site (the Business Profile, reviews, mentions and links, and time). Parts 1 and 2 handle the first two before a page is designed; optimize handles the third; Part 4 the fourth; Part 5 keeps it going. Google's own summary of local ranking is relevance, distance and prominence (https://support.google.com/business/answer/7091, read 2026-11-29).

## Rules that never bend
- **Never promise a position**, in any file, message or handover document. Report what was done and measured.
- **Search the way a person does, never in bulk.** The session types a handful of searches at a person's pace in the browser pane, or uses the web search tool, and records each with the date and the location used (results change by place, device and person). No script, loop or batch ever queries a search engine, and results pages are never scraped; `${CLAUDE_PLUGIN_ROOT}/skills/search/scripts/rank-pages.mjs` only measures the ranking pages themselves and refuses search-engine hosts (a factory rule). If a CAPTCHA or an "unusual traffic" page appears, stop and ask the owner to run those searches and paste what they see; never solve or bypass it.
- **Never copy a competitor's words.** A brief records what a ranking page covers (topics, facts, page parts), never its sentences.
- **Every number keeps its source.** A volume from Keyword Planner, Bing Webmaster Tools or Search Console is written with the tool and date; a phrase without measured data is written "unmeasured". Never invent or estimate a volume.
- **No doorway or scaled pages.** Google's spam policies name "scaled content abuse" and "doorway abuse" (https://developers.google.com/search/docs/essentials/spam-policies, read 2026-11-29); the page-set and SEARCH.md location rules apply unchanged.
- **The client's accounts are the client's.** Keyword Planner, Search Console, Bing Webmaster Tools and the Business Profile are opened by the client or in the client's name; the session never signs in to them. The client or owner exports data (CSV or screenshots) into `docs/search/` for the session to read.

## Tools and evidence (pipeline steps by name, see the build skill)
- **Page map (Part 1, before site-brief Step 0 fills the page map).** Tools: this skill, Part 1; the web search tool and the browser pane for results pages, autocomplete and "People also ask"; `${CLAUDE_PLUGIN_ROOT}/skills/search/scripts/rank-pages.mjs`; the client's data exports when supplied (Search Console of an old site, Keyword Planner, Bing Webmaster Tools keyword research); seo-audit and ai-seo skills (if installed). Order: 1a and 1b, then site-brief Step 0 drafts the page map in the same SEARCH.md, then 1d writes the briefs, then the one STOP. Evidence: SEARCH.md "Phrase research", "What ranks" and "Content briefs" filled; `docs/search/ranks-<phrase-slug>.md` per primary phrase; the data source of every volume.
- **Story and DNA (Part 2).** Tools: this skill, Part 2; SEARCH.md "Content briefs". Evidence: the home page brief's questions mapped to STORY.md sections (STORY.md "Search brief coverage").
- **Copy sign-off (Part 2 check).** Tools: this skill, Part 2 check. Evidence: docs/CONTENT.md "Brief coverage" per page, every brief question answered on the page or listed as waiting on a client fact.
- **Optimise (Part 3, inside optimize Phase 3).** Tools: this skill, Part 3; `${CLAUDE_PLUGIN_ROOT}/skills/search/scripts/rank-pages.mjs`. Evidence: docs/OPTIMIZE.md "What ranks now" beside the Part 1 snapshot, and the new-gap list.
- **Launch (Part 4).** Tools: this skill, Part 4; [templates/OFFSITE.md](templates/OFFSITE.md); web search for the directories. Evidence: `docs/search/OFFSITE.md` filled; HANDOVER.md "Getting found" written from it; the review link or QR code in the client's hands (recorded in OFFSITE.md).
- **Handover pack (Part 5).** Tools: this skill, Part 5; [templates/search-review.md](templates/search-review.md). Evidence: `docs/search/review-template.md` copied into the site and named in HANDOVER.md "Keeping it safe and running"; the care-plan answer says who runs it.
Own sites have no HANDOVER.md or OWNERSHIP.md: record the same items in BRIEF.md.
A pipeline step that uses this skill is done only when every tool on its Tools line appears in CHECKLIST.md "Tools used" with its evidence. A tool marked "(if installed)" that the session lacks is recorded as "not installed" and does not block.

## Part 1. Phrase research, what ranks, content briefs (build step "Page map")
Runs after Site type is approved, in two halves around site-brief Step 0: 1a and 1b before Step 0 drafts the page map, 1d after it and before the STOP. First copy site-brief [templates/SEARCH.md](../site-brief/templates/SEARCH.md) to the site root and create `docs/search/`; Step 0 fills the same file and never copies the template again. Read BRIEF.md "Search answers" (S1 to S7), OLD-SITE.md when it exists, and optimize [niche-profiles.md](../optimize/references/niche-profiles.md).

**1a. Phrase list.** Start from the client's phrases (S1), their services and products, and the place (S2). Widen it:
- Google autocomplete: type each seed in the browser pane's Google search box (by hand, at a person's pace, per the rule above) and record the predictions. Google states that predictions "reflect real searches that have been done on Google" (https://support.google.com/websearch/answer/7368877, read 2026-11-29); they are filtered by language and location, so record the location used.
- "People also ask" questions and "related searches" on the results page, recorded as seen.
- No browser pane in this session (a terminal or headless run): use the web search tool for the results, record autocomplete and "People also ask" as "not available in this session", and say so at the top of SEARCH.md "Phrase research". Never script a search engine to fill the gap.
- Measured data, when the client supplies it (S7): the old site's Search Console Performance report (queries with clicks, impressions, CTR and average position; https://support.google.com/webmasters/answer/7576553), Google Keyword Planner (needs the client's Google Ads account with billing set up; https://support.google.com/google-ads/answer/7337243; its volumes are estimates), or Bing Webmaster Tools keyword research (related, question and newly discovered keywords with volume and trend; https://www.bing.com/webmasters/help/keyword-research-628070b6, a help page several years old, so check the tool itself).
Each phrase in SEARCH.md "Phrase research": the phrase, its intent (buy or book, learn, find the place), the volume with its source and date or "unmeasured", and the page it belongs to. Phrases that no client fact can serve are listed as "not served" with the reason, not given a thin page.

**1b. What ranks.** Group the phrases from 1a by intent; each group the client's facts can serve is a candidate page with one candidate primary phrase. For each candidate primary phrase (at most 10), search it as a customer in the client's area would: record the date, the location used, the top 5 organic results, whether a map pack shows (and who is in it), and which page type wins (home, service page, directory, article). Then measure the top 3 organic pages: `node "${CLAUDE_PLUGIN_ROOT}/skills/search/scripts/rank-pages.mjs" docs/search/ranks-<phrase-slug>.md <url> <url> <url>`. Record in SEARCH.md "What ranks" what the ranking pages have that the plan lacks: pages, sections, facts, trust signals, page length (the median word count of the measured pages). A directory or marketplace winning a phrase is noted: the site may not outrank it, and the Business Profile and listings (Part 4) carry that phrase instead.

**1c. The page map follows.** site-brief Step 0 drafts the page map in the same SEARCH.md, from page-set.md with 1a and 1b in hand: one page per intent that both people search for and the client can serve with real facts. Volumes help choose between candidate pages; a phrase with no measured volume can still earn a page when the client's facts and "What ranks" support it.

**1d. A content brief per page.** In SEARCH.md "Content briefs", one block per page:
- Primary phrase and up to 4 secondary phrases (from 1a).
- The questions it must answer: "People also ask", the client's real enquiries (page-set FAQ rule: ask for the last 20), and what the ranking pages cover.
- The facts it needs from the client, each marked supplied (with source) or owed (added to BRIEF.md "Still owed by the owner" and HANDOVER.md TO CONFIRM).
- What the ranking pages include that this page must match or beat, and what it will offer that they lack (from the client's real strengths).
- A length band: about the median of the measured pages, never padded to reach it; a page that says it all in fewer words stays short.
- Internal links: which pages link to it and which it links to.
- The structured data type from the niche profile (optimize writes it).
**STOP** with the page map (site-brief Step 0): the owner approves the page map and the briefs together.

## Part 2. Story and copy follow the briefs (build steps "Story and DNA", "Build", "Copy sign-off")
- Story and DNA: STORY.md gets a "Search brief coverage" table: each question in the home page brief, and the section that answers it. A section sequence that leaves a brief question unanswered either adds the answer to a section's job or records why the question belongs on another page.
- Build: every page's copy is written against its brief (build-site content-standard: primary phrase in title, H1 and first paragraph; natural use; one action).
- Copy sign-off check: docs/CONTENT.md "Brief coverage", one row per page: questions answered (count of total), facts still owed, length (words in the main text, from rank-pages.mjs run on the local build), and the band from the brief. A question not answered and not waiting on a client fact is a copy defect, fixed before sign-off.

## Part 3. The optimise re-check (inside optimize Phase 3)
Search each primary phrase again (by hand, as in Part 1), re-measure the top 3 with `${CLAUDE_PLUGIN_ROOT}/skills/search/scripts/rank-pages.mjs` into `docs/search/recheck/ranks-<phrase-slug>.md` (never over the Part 1 files), and compare with the Part 1 snapshot in SEARCH.md and `docs/search/`. Record in docs/OPTIMIZE.md "What ranks now": what changed, and only the new gaps. The Phase 3 STOP shows those new gaps; the gaps found at Part 1 were already handled by the page map and the briefs.

## Part 4. Off-site plan (build step "Launch")
Write `docs/search/OFFSITE.md` from [templates/OFFSITE.md](templates/OFFSITE.md), then HANDOVER.md "Getting found" from it in plain words (optimize local.md section 3 says where it sits). Skip the local parts for national or online-only sites, with the reason.
- **Business Profile** (Google's guidelines, https://support.google.com/business/answer/3038177, read 2026-11-29): the name exactly as the business is known in the real world, with no added words (taglines, places, phone numbers are not allowed and can get the profile suspended); one primary category, the fewest additional categories that describe the core business (up to 9 more; https://support.google.com/business/answer/3039617); a business that does not serve customers at its address (a service-area business) hides it; hours including holidays; services; real photos. The client does each step in their own account.
- **Reviews** (https://support.google.com/business/answer/3474122 and the Maps contribution policy https://support.google.com/contributionpolicy/answer/7400114, read 2026-11-29): ask every customer, using the review link or QR code Google provides; never offer anything in exchange (Google strictly prohibits incentives); never ask only the happy ones (the contribution policy forbids selectively soliciting positive reviews or discouraging negative ones); reply to every review. The review link goes into OFFSITE.md and onto the receipt, email or card the client chooses.
- **Directories and listings:** the ones that appear in Part 1's results for the client's phrases, plus the main ones for the niche and country (search "<category> directory <country>" and check which appear in results). Each listing with the same name, address and phone as the site's business data file (optimize local.md section 1). List them in OFFSITE.md with who creates each.
- **Real local links:** only from real relationships: suppliers, partners, associations and memberships, local press about something that happened, events the client sponsors or hosts. Never buy links or swap them for ranking; read Google's spam policies page before any link work.
- **Bing:** Bing Webmaster Tools can import sites and sitemaps from Search Console when the client grants access (https://blogs.bing.com/webmaster/september-2019/Import-sites-from-Search-Console-to-Bing-Webmaster-Tools, a 2019 post: check the current screens).

## Part 5. The monthly search review (handover, care plan)
Copy [templates/search-review.md](templates/search-review.md) to `docs/search/review-template.md`. On a client site name it in HANDOVER.md "Keeping it safe and running" at the Handover pack step. On an own site the handover pack is skipped, but still copy the template at that step, name it in the site CLAUDE.md, and the owner runs it. Whoever holds the care plan runs it monthly from the client's Search Console (the Performance report: clicks, impressions, CTR, average position by query and page; the newest days are preliminary, collected data is usually available within 2 to 3 days, https://support.google.com/webmasters/answer/96568) and the Business Profile. Each review ends in at most three actions, each tied to a number: improve a page that shows on page two for its phrase, rewrite a title or description with many impressions and few clicks (visible text: the client signs off), propose a new page for a recurring query no page serves (through page-set rules and the owner), fix any indexing problem Search Console reports, and keep the review requests going. Never a change without the number that called for it.

## Sites adopted without search research (legacy sites)
A site whose SEARCH.md has no "What ranks" or "Content briefs":
- A step already marked done stays done (build skill: "A step marked done before its evidence rule existed stays done"); record "run, not applied: legacy site without search research".
- The first step not yet done that needs a brief (Story and DNA, Build, or Copy sign-off) runs Part 1 first for the pages the site already has: 1a, 1b and 1d, with no change to the approved page map. A new page that the research suggests goes to the owner as a proposal, never built silently. The briefs then apply from that step on.
- Optimise on such a site runs the full Part 1b inside Phase 3 (optimize Phase 3 a says so).
- Part 4 and Part 5 apply to every site at Launch and Handover pack, old or new.

## Report
WHAT was researched, measured and written (files), HOW (searches with dates and locations, commands and outputs), RISK (the most likely weak point, usually a phrase list with no measured volumes), and what is unverified: every "unmeasured" volume, anything about rankings, and every client account task not yet done.
