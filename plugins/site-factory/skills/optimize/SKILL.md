---
name: optimize
description: "Search and speed pass for a finished website. What: measures the production build, fixes speed against lab budgets, adds technical SEO (metadata, sitemap, robots, redirects, JSON-LD), checks the site against what ranks in its niche, prepares the local pack and real-user measurement, then gates all of it with numbers in docs/OPTIMIZE.md. When: called by the build skill at the step named Optimise, after Secure and Copy sign-off and before Launch (matched by step name, never by number); also re-run after any change that touches loading, routes or metadata. Inputs: the site folder, with SEARCH.md, BRIEF.md, STORY.md, DNA.md and a Secure row that is passed, BLOCKED-UPSTREAM or PASSED-WITH-OWED (build skill, Copy sign-off trigger). DO NOT USE FOR: choosing the design or the page set (site-brief), security hardening (secure), writing copy (build-site content rules), or promising any search position."
argument-hint: "[site folder]"
---

# Optimize

`<plugin>` in this skill's reference files means `${CLAUDE_PLUGIN_ROOT}`. `factory/` means the factory/ folder at the workspace root, also when the session works inside a site folder (from a site: ../../factory or ../../../factory).
Before reading any of this plugin's reference files, also read `factory/lessons/<same file name>` in the workspace when it exists: it holds what this workspace learned since.

Site: $ARGUMENTS

## Rule zero
Measure first, change second, measure again. Every change in this skill is tied to a number that moved, with a before and an after in docs/OPTIMIZE.md. No change without both. Never claim or promise a ranking: the report states what was done and what was measured, nothing about positions.

## Tools and evidence (pipeline step "Optimise", see the build skill)
Tools: `npm run build` (the route table); `npx next analyze --output` (Turbopack bundle analyzer; checked in the pinned Next 16.4.6, where `experimental-analyze` is an alias; the command arrived in 16.1 as `next experimental-analyze`, so on another pin check `npx next --help`); `@lhci/cli` 0.16.1 (bundles Lighthouse 13.6.0, the factory's version) through `npm run perf` with the site's `lighthouserc.js`, run against the headless shell named in verify-site gate 4; the summary script `${CLAUDE_PLUGIN_ROOT}/skills/optimize/scripts/perf-summary.mjs` (true median of every run per route, with the TBT spread; measurement.md section 3) and the crawl script in [references/seo-technical.md](references/seo-technical.md); web search and the search skill's Part 3 with `${CLAUDE_PLUGIN_ROOT}/skills/search/scripts/rank-pages.mjs` for Phase 3; Playwright (pinned playwright-core when agents run in parallel) for the 375 and 1440 checks; Context7 for any Next.js API touched, at the pinned version. Evidence: docs/OPTIMIZE.md with "Before" and "After" tables (each line "median of 5"), `.lighthouseci/` reports (gitignored, never committed; measurement.md section 2), the crawl output, the build table pasted in full.
The step is done only when every tool above appears in CHECKLIST.md "Tools used" with its evidence. If a tool is unavailable, use its substitute from the build skill's "Substitutes" list and record it in "Tools used"; only a tool with no substitute blocks the step (tell the owner). Never substitute silently.

Paths below start at the site root (`app/`, `components/`, `lib/`) because factory sites are scaffolded with `--no-src-dir`; on a src/ site the same paths sit under `src/`.

Read before Phase 0: the site's CLAUDE.md, BRIEF.md (shape and tier), SEARCH.md, STORY.md, DNA.md, OWNERSHIP.md, `git log --oneline`, and the reference for the phase you are in, in full.
Own sites have no HANDOVER.md or OWNERSHIP.md: record the same items in BRIEF.md.

## Phase 0. Baseline (no edits)
Follow [references/measurement.md](references/measurement.md) sections 1 to 4.
- `npm run build`; save the route table. Every marketing route is `○` (static) or `●` (SSG). Any `ƒ` or `◐` marketing page is a finding. Generated metadata routes (`opengraph-image`, `icon`) show `ƒ` and are not a failure. Account and admin routes are noindex and excluded from the sitemap; they are dynamic by design and exempt from the static-route gate, but still meet the lab budgets.
- Lighthouse through lhci, mobile (Lighthouse's default form factor), 5 runs, median, on a quiet machine, on every route in SEARCH.md plus the 404 page. Never against `next dev`. A static export is served with `serve` from `out/` (`next start` throws under `output: "export"`); a server-hosted site uses `npm run start`. Record LCP, TBT (with its spread), CLS, total JS transferred, total page weight, request count and the LCP element per route, from `${CLAUDE_PLUGIN_ROOT}/skills/optimize/scripts/perf-summary.mjs`. A route the script marks NOISY (TBT max/min over 3) is re-run on a quiet machine before any TBT verdict (measurement.md section 2, Notes).
- Bundle report: `npx next analyze --output`, the 10 largest client modules, every file with `"use client"` and why it needs to be one.
- Third-party inventory: every external origin requested, its bytes and its blocking time.
- Crawl the served build: status of every internal link, title, description, canonical, H1 count, images without alt, pages missing from the sitemap, orphan pages.
- Write all of it to docs/OPTIMIZE.md under "Before". Commit.

## Phase 1. Speed ([references/performance.md](references/performance.md))
Lab budgets, mobile, median of 5, set tighter than Google's field thresholds (LCP at 80%, CLS at half) because the lab is kinder than the field:

| Metric | Budget | Google "good" (field, p75) |
|---|---|---|
| LCP | 2.0 s or less | 2.5 s |
| TBT (lab proxy for INP, not a Core Web Vital) | 200 ms or less | INP 200 ms |
| CLS | 0.05 or less | 0.1 |
| JS transferred per route (compressed) | 260 KB or less (a starting value; the owner may change it in DNA.md with a reason) | none |
| Any single image | 200 KB or less | none |
| Hero image above the fold | under 120 KB | none |

Work in the order performance.md gives (LCP element, fonts, images, client JS, third parties, motion, delivery), re-measure after each group, stop when the budgets pass. An LCP element that paints only after JavaScript runs (high render delay, often a hidden entrance) follows performance.md section 1, including its STOP when the fix changes the design.
- Architecture changes are out of scope here: enabling `cacheComponents`, enabling the React Compiler, changing the Next.js major, adding Speculation Rules, adding a service worker, swapping the motion engine. **STOP** when a budget cannot pass without one: show the owner the measurement and the change it needs, and wait.
- Never remove or visually degrade a signature piece, effect or section to hit a number. **STOP** and propose the trade with both numbers (the metric with and without it).
- The mascot and chat widget load per performance.md section 4 (client JavaScript) and count inside the TBT budget (build-site [chat-and-mascot.md](../build-site/references/chat-and-mascot.md) PART A and PART C).

## Phase 2. Technical SEO ([references/seo-technical.md](references/seo-technical.md))
- Root layout: `metadataBase`, title `default` plus `template`, default description, robots default.
- Every page: unique title (about 60 characters or fewer) and description (about 155 or fewer) from SEARCH.md, canonical through `alternates`, Open Graph and Twitter fields, an Open Graph image per page type.
- `app/sitemap.ts` (every indexable route, `lastModified` from `lib/seo/lastmod.json`, written from git by `scripts/seo/lastmod.mjs` so the build never needs history; seo-technical.md section 3) and `app/robots.ts`; under `output: "export"` both need `export const dynamic = "force-static"`, except when `cacheComponents` is on: Next then rejects that line at build, so leave it out (tested on Next 16.4.6 and 16.5.0-rc.1, 2026-12-01). AI crawler policy is an owner decision: ask allow or block, take each vendor's user-agent names from that vendor's own docs, never guess them.
- Non-production deployments send noindex; production does not. Static export: set at the host. Server-hosted: a `headers()` rule or robots metadata keyed on the environment.
- One H1 per page matching SEARCH.md, heading order without skips, descriptive link text, alt text on every meaningful image and empty alt on decorative ones, breadcrumbs on pages two levels deep.
- Internal links: every page within 3 clicks of home; every service page linked from home and from one related page; no orphans.
- Redirect map from SEARCH.md as permanent redirects, one hop to a 200 each; static export puts them in the host's config, server-hosted in next.config `redirects`. A custom 404 linking the main pages.
- hreflang only when the site has more than one language.
- JSON-LD from one typed helper, `lib/seo/schema.tsx` (it returns JSX, so .tsx), as a plain `<script type="application/ld+json">` with `<` escaped. Types only from Google's current gallery plus the specific schema.org subtype from the niche profile; Organization or LocalBusiness on home or about only. Never FAQPage, never review or aggregateRating about the business itself.
- No llms.txt for ranking, no "AI chunk" rewrites, no hidden text or keyword lists.

## Phase 3. Niche fit ([references/niche-profiles.md](references/niche-profiles.md))
Reads the site's profile and site-brief [page-set.md](../site-brief/references/page-set.md) when listing gaps.
a. Re-check, not first look: the search skill's Part 1 already recorded and measured what ranks for each primary phrase (SEARCH.md "What ranks"), and the page map and briefs were built from it. Run search Part 3: search each primary phrase again for the client's location, re-measure the top 3 with `${CLAUDE_PLUGIN_ROOT}/skills/search/scripts/rank-pages.mjs`, and record what changed since Part 1 in docs/OPTIMIZE.md "What ranks now". No town or area in SEARCH.md or BRIEF.md: search with the country or region the client serves and mark every result "no location" in OPTIMIZE.md; on a local site (local.md: customers in one place or a service area) also add `owed("town or area served", "BRIEF S2")` to `lib/site/business.ts`, creating the file Phase 4 uses if it does not exist yet, so the town is on the owed-facts list (build-site [owed-facts.md](../build-site/references/owed-facts.md)). A national or online-only site needs no town. Never invent or guess a town. A legacy site with no "What ranks" in SEARCH.md does the full Part 1b here instead.
b. Gap list: only the new gaps since Part 1 (missing pages, sections, facts and trust signals), each naming where it was observed.
c. **STOP** with the gap list. Only approved gaps are built, and only from facts the client supplied (BRIEF, STORY, written messages). A gap with no client fact becomes a question in HANDOVER.md, never invented copy.
d. Build approved gaps inside the existing DNA; new pages go through the verify-site scorecard like the rest.
e. Copy top-up: every page added here, and every title and description Phase 2 wrote, is visible copy (it shows in search results). Before the gates, record an owner (and, on client sites, client) sign-off of exactly those in docs/CONTENT.md per build-site content-standard.md; metadata, sitemap, robots and JSON-LD changes that show nothing new need no new sign-off.

## Phase 4. Local and off-site pack ([references/local.md](references/local.md); skipped for non-local sites, with the reason in CHECKLIST.md)
One business data file (`lib/site/business.ts`) feeding footer, contact page and JSON-LD; tel: and mailto: links; click-to-call visible on mobile without scrolling (a call button in the header or the mobile menu bar, never an info strip in the hero); map behind a facade; HANDOVER.md "Getting found" is written at Launch by search Part 4 (local.md section 3), so here only check that the business data file feeds it; OWNERSHIP.md rows for Search Console, Bing Webmaster Tools, Business Profile and analytics.

## Phase 5. Measurement ([references/measurement.md](references/measurement.md) sections 5 to 7)
- web-vitals reporting to the site's analytics tool (lazy, no personal data). A new client site usually has no tool chosen: this never blocks the phase. Add the reporter disabled, with its endpoint `owed("analytics tool choice", "the owner")`, so the choice is on the owed-facts list, or leave it out when the owner says skip (recorded in BRIEF.md); never choose a tool or create an account (measurement.md section 5).
- `lighthouserc.js` with the budgets as assertions and the `perf` script, documented in the site CLAUDE.md.
- The 28-day care-plan line in HANDOVER.md.

## Phase 6. Gates and report
Each gate PASS or FAIL with its command and number, in docs/OPTIMIZE.md "After" beside "Before", and one CHECKLIST.md row each:

| # | Gate | Signal |
|---|---|---|
| 1 | Every marketing route static | the build table (account and admin routes exempt, listed by name) |
| 2 | All lab budgets pass on every route | `npm run perf` exit 0 (5 runs, median), plus the image lines and a TBT spread not marked NOISY from `${CLAUDE_PLUGIN_ROOT}/skills/optimize/scripts/perf-summary.mjs`. When the first set fails on TBT or is NOISY, collect and upload a second 5-run set to its own folder (`LHCI_CHROME_PATH=<headless shell path> npx lhci collect && npx lhci upload --target=filesystem --outputDir=.lighthouseci/reports-2`) and run `node "${CLAUDE_PLUGIN_ROOT}/skills/optimize/scripts/perf-summary.mjs" .lighthouseci/reports .lighthouseci/reports-2` (the median of 10); read each pooled median against the Phase 1 table by hand, since exit 0 only means enough runs and no NOISY stop; one 5-run set flipping either side of 200 ms is not a verdict |
| 3 | No horizontal scroll, no CLS regression per section at 375 and 1440 | verify-site gate 2 method; per-section CLS before and after |
| 4 | Zero broken internal links, zero orphans, every indexable route in the sitemap with a current date, robots.txt reachable | the crawl output; `node scripts/seo/lastmod.mjs --check` exit 0 |
| 5 | Unique title, description, canonical and one H1 on every page | the crawl output |
| 6 | JSON-LD parses, has Google's required properties per page type, values match visible content | the parse script (`scripts/seo/jsonld.mjs`) in seo-technical.md section 7 |
| 7 | Every redirect in the map resolves in one hop to a 200 | `curl` per old URL against the preview host |
| 8 | Production indexable, previews noindex | `curl -sI` and the robots meta on both hosts; "production" is the production deployment on the host's own domain at Optimise time, re-checked on the live domain at Launch (handover point 3) |
| 9 | Signature pieces, effects and motion present and working | the verify-site screenshots and gate 3 scripts, before and after; an optimisation that deletes the design fails |

Then re-run the verify-site matrix (both themes, both viewports) and the secure gates that touch headers and third-party scripts (10 and 13), because this skill changes loading behaviour.

Report, in the workspace format:
- WHAT changed, per phase, each change with its before and after number.
- HOW verified: every command and its output (the nine gates, the verify and secure re-runs).
- RISK: the single most likely weakness and how to check it.
- Unverified, plainly: real-user INP and field Core Web Vitals (a new site has no field data), the Rich Results Test (the owner pastes the URLs after deploy), and anything about rankings.
