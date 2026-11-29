# SEARCH: <site name>

Copied to the site root by the search skill at the start of its Part 1, after admin-gate has fixed the shape and tier; the search skill fills the research and briefs, site-brief Step 0 the page map, from the new-site "Search" intake answers. Pages are proposed from [page-set.md](../references/page-set.md), the niche profile and what ranks for the client's phrases. The optimize skill reads this file in every phase; nothing in it promises a ranking.

## Intake answers (the client's words)
- **Phrases a customer would type (5 to 10):**
- **Where the customers are** (one location / service area / national / international; towns that matter):
- **Three competitors who show up for those phrases:**
- **Existing site URL** (every old URL needs a redirect):
- **Google Business Profile** (exists? who controls it?):
- **Languages:**
- **Search data the client can share (S7):** old site's Search Console, a Google Ads account for Keyword Planner, Bing Webmaster Tools; who exports it:

## Site category
Profile from optimize [niche-profiles.md](../../optimize/references/niche-profiles.md): 
Borrowed items from a second profile, if any (named):

## Phrase research (search Part 1a)
Location used for autocomplete and results: . Date: .
| Phrase | Intent (buy or book, learn, find the place) | Volume (number or range, tool and date, or "unmeasured") | Where it came from (client, autocomplete, People also ask, related, data export) | Page it belongs to, or "not served" and why |
|---|---|---|---|---|
| | | | | |

## What ranks (search Part 1b)
One block per primary phrase. Searched by hand in the browser pane or with the web search tool, never by a script.
| Primary phrase | Date and location | Top 5 organic (URL, page type) | Map pack (yes or no, who) | Measured file (docs/search/ranks-<slug>.md) | Median words of the top 3 | What they have that the plan lacks |
|---|---|---|---|---|---|---|
| | | | | | | |

## Page map
One row per page. One search intent per page; no two pages share an intent. A page with no job, no intent or no client facts is cut.

| URL slug | Job (one line) | Search intent it serves | Primary phrase | H1 | Client facts that make it worth ranking (source: BRIEF, STORY, written message) |
|---|---|---|---|---|---|
| / | | | | | |

Check before the STOP: no intent appears twice; every primary phrase comes from the intake list or a phrase the client approved; every page's facts column names a source.

## Content briefs (search Part 1d)
One block per page in the page map, approved with it.
### <URL slug>
- Primary phrase; secondary phrases (up to 4):
- Questions it must answer (People also ask, the client's real enquiries, what ranking pages cover):
- Facts needed: supplied (source) / owed (in BRIEF.md "Still owed"):
- To match or beat from the ranking pages; what this page offers that they lack:
- Length band (about the median of the measured pages, never padded):
- Internal links in and out:
- Structured data type (niche profile; optimize writes it):

## Location pages
Only where the client can supply real local material for that place: jobs done there, named neighbourhoods, local staff, local pricing context. No material, no page. Never generate town pages from a list. Towns without a page are named on the service-area page instead.

| Place | Real material supplied (what, and its source) | Page? (yes, or "named on the service-area page") |
|---|---|---|
| | | |

## Redirect map (only if an old site exists)
Every old URL, from OLD-SITE.md and a crawl of the old site, to its new URL. Permanent, one hop, to a page that answers the same need (not all to the home page). Implemented by optimize Phase 2 (host config for a static export, next.config for a server-hosted site) and re-checked in the handover cutover checklist.

| Old URL | New URL | Why this target |
|---|---|---|
| | | |

## Owner STOP
The page map sets the page count, so the owner approves it before any layout is proposed. Record the answer, with the date and the owner's words, in BRIEF.md "Owner decisions". No STORY.md section sequence or direction work starts on pages the owner has not approved.
