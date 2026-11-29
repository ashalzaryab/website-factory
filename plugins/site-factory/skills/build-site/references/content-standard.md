# Content standard

Every word on a page is written to help the visitor decide, from facts the client can stand behind. The copy-honesty-editor agent enforces this file; [07-honesty.md](07-honesty.md) still applies in full and wins where the two overlap. Each rule below has its check. Before writing any promise, read the business's recent reviews, so the copy never contradicts what customers report.

Source for the Google checks: Google Search Central, "Creating helpful, reliable, people-first content", https://developers.google.com/search/docs/fundamentals/creating-helpful-content (last updated 2026-10-05, read 2026-11-28). Re-checked quarterly by the retro skill.

## 1. Source rule
Every factual sentence traces to BRIEF.md, STORY.md, a written client message (email, chat or signed document, with its date) or a cited public source. No invented numbers, guarantees, years in business, team members, credentials or locations. A fact the client said only on a call is written to them and confirmed in writing before it is used.
Check: every factual sentence has a row in the docs/CONTENT.md claims table (section 9) with its source; the copy-honesty-editor fails any sentence without one.

## 2. Page shape
Each page:
- says in the first screen who it is for and what they get;
- answers the buyer's questions in the order they have them: what it is, who it is for, how it works, what it costs, proof, what happens next;
- ends with one action (the page's primary action from SEARCH.md, not a choice of three).
Check: at 375 px the first screen (no scroll) holds the audience and the outcome; the section order on the page matches that list, with any skipped question named in docs/CONTENT.md and the reason; one primary action at the end.

## 3. A job per page
Every page in SEARCH.md has a one-line job (site-brief references/page-set.md). A page with no job is cut, not padded.
Check: every built route has a job in SEARCH.md and in docs/CONTENT.md; a route without one fails.

## 4. First-hand, never commodity
Write from the client's own experience: their process, their materials, their area, their real jobs. Remove any paragraph a competitor could paste onto their own site unchanged.
Check (the swap test): replace the business name in the paragraph with one of the three competitors from BRIEF.md "Search answers" S3. If the paragraph is still true and needs no other change, it is a commodity paragraph and fails.

## 5. Plain words, the customer's phrases
- Write at the reading level of the customer, in their words. Jargon only where the customer uses it (their intake phrases, their enquiries).
- Use the intake phrases naturally. The page's primary phrase from SEARCH.md appears in the title, the H1 and the opening paragraph. No repetition written for search engines, no keyword lists, no hidden text.
- The page answers every question in its content brief (SEARCH.md, search skill Part 1d), or lists the client fact it waits on; docs/CONTENT.md "Brief coverage" records it per page (search Part 2 check).
- Check: the primary phrase is in title, H1 and the first paragraph; no phrase appears more often than reads naturally (the editor quotes any sentence that exists only to repeat a phrase); sentences over 25 words are flagged for a rewrite (a threshold this plugin chose, not Google's).

## 6. Scannable
Descriptive headings (a heading says what the section answers, never "Our approach" alone), short paragraphs (four sentences or fewer, a threshold this plugin chose, not Google's), lists for steps and inclusions, tables for comparisons.
Check: the editor lists every heading that does not say what its section answers and every paragraph over four sentences.

## 7. Health, legal and finance advice
Advice pages in these fields carry a named, qualified author or reviewer with their real credential, cite their sources, and promise no outcome. Never a made-up person: Google names fabricated creator profiles (made-up names, AI headshots, false credentials) as deception.
Check: author or reviewer name and credential trace to a written client message; every advice claim has a source; no wording that promises a result ("guaranteed", "will cure", "you will win", "you will save").

## 8. Who, How, Why (Google's people-first questions), per page
Answered for every page in docs/CONTENT.md:
- **Who** created it. Google asks that authorship be self-evident, with bylines where readers expect them (articles, advice pages) leading to the author's background.
- **How** it was produced. Factory copy is drafted by AI from client facts and approved by a named person; say so here. Google asks that where automation or AI substantially generated content, this is disclosed where readers would reasonably ask, with how and why it was used. So on articles and advice pages the byline area states it in one plain line (for example "Drafted with AI from our own job notes; checked and approved by <name>"). Service, about and contact pages record it in docs/CONTENT.md only.
- **Why** it exists: for the reader, never mainly to attract search visits. Google calls this perhaps the most important of the three; content made primarily for search traffic is not rewarded.
Check: every page row in docs/CONTENT.md has all three filled; every article and advice page shows a byline and, when AI drafted it, the disclosure line.

## 9. docs/CONTENT.md (one per site)
Created at build and kept current. Sections:

```
# CONTENT: <site name>

## Pages
| URL | Job (from SEARCH.md) | Who it is for | Primary phrase | Who (author or approver) | How produced | Why it exists for the reader |
|---|---|---|---|---|---|---|

## Claims
Every factual sentence on the site.
| Page | Claim (short) | Source (BRIEF.md line, STORY.md section, client message with date, or public URL) |
|---|---|---|

## Reviews
Every review or testimonial shown on the site, with its source text so the copy-honesty-editor can check it without web access.
| Page | Review (as shown) | Source URL, or written permission with its date | The source text, verbatim |
|---|---|---|---|

## Skipped buyer questions
| Page | Question skipped | Reason |
|---|---|---|

## Brief coverage (search skill Part 2 check)
| Page | Brief questions answered (of total) | Facts still owed | Words in main text (rank-pages.mjs on the local build) | Length band from the brief |
|---|---|---|---|---|

## Sign-off
| Date | Who (owner / client name and role) | Pages covered | Where the written sign-off is kept |
|---|---|---|---|
```

## 10. Sign-off before optimise
The owner, and on client sites the client, sign off in writing on all copy before the optimise skill runs (the "copy sign-off" STOP in the build pipeline). Optimise sets titles and descriptions from SEARCH.md and does not rewrite signed-off body copy. Copy it adds for an approved niche gap, and any later change to a signed-off page, follows this file and needs a new sign-off line for that page before launch.
Check: docs/CONTENT.md "Sign-off" covers every page in the Pages table, dated after the last commit that changed visible copy (`git log -1 --format=%cs -- app components content`, adjusted to the site's copy folders); optimise does not start without it.
