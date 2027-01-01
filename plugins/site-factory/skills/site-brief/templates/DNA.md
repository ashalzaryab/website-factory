# DNA: <site name>

Status: exploring / locked (lock date: )

## Concept
One idea from the subject's own world: <phrase>. Where it comes from: 

## Character
| Rank | This | Not this |
|---|---|---|
| 1 | | |
| 2 | | |
| 3 | | |

## References studied
Measured in the site's REFERENCES.md. Name here only what this direction borrows, and from which site.

## Direction (site-brief step 5, one direction)
- Intake answers it is built from (the concept's source in the business's own world, the feeling the owner named):
- Lead borrowed patterns (one or two, each with its site):
- Component search: searched for, found, shortlisted and why, licence and version checked, which one is new to the ledger:
- Trade-off:

## Remix plan (only when a remix is wanted: one pattern sheet per reference, remix step 2)

## Rebuilt components (build-site rule 13: two to three per kept reference, side by side in docs/remix/)
- from <site>: <component>

## Video (one per site: build-site video-kinds.md and video-styles.md)
- Kind, style (M1 to M4 or video-kinds kind), beat (STORY.md section), captions, length, poster time, source:

## Signature piece
What it is, where it sits, why no earlier site in the ledger has it: 

## Mascot (only if BRIEF.md asked for one; build-site chat-and-mascot.md PART 0)
- Source in the business's world (tool, material, place or document) and where the concept names it:
- Register row (PART 0.2) and form (creature, humanised object, tool with behaviour, abstract mark); owner decision if it differs from the row:
- Model sheet: `docs/mascot/sheet.svg` (turnaround, one pose per state, 5 to 7 expressions, 48 px and 24 px silhouettes)
- Originality record, dated: silhouette overlap vs the ledger, reverse image search, WIPO image search, no named character or artist in any prompt:

Mascot beats (2 to 4, a different action in each, one showing the provable difference)
| STORY.md section | What it does | State |
|---|---|---|
| | | |

State table (every input in mascot.config.ts; only Idle has no trigger)
| State | Trigger | Beat | Plays | Limit |
|---|---|---|---|---|
| Idle | none | | loop | period 4 s or more |

## Bot persona (only if BRIEF.md asked for a bot; build-site chat-and-mascot.md PART 0.4)
- Role (one sentence):
- Name and the concept word it comes from (never a human first name):
- Traits, copied word for word from Character rows 1 to 3, with their "Not this":
- Words from the business's world it uses (5 to 10):
- Things it never says (5):
- Launcher look (mascot only if its traits equal these and the register allows):
- Answer cap (scripted 60 words, model under 120) and the handoff line:
- Three openers, each with its STORY.md objection row or section:

## Tokens
Three candidate sets (A, B, C) with every line below until the palette and type board STOP (site-brief Step 5); after the owner's pick, only the picked set stays.
- Palette (OKLCH, by role): surface, surface-2, ink, ink-muted, accent, accent-ink, line
- One accent. Contrast checked for body text, text on the accent, and the accent as a graphic on the surface (3:1, WCAG 1.4.11; light yellows and oranges fail it).
- Third colour (references/colour.md): hex and OKLCH per theme, tokens --third, --third-text, --third-soft, --on-third, colour-check.mjs output. Story job: "The third colour marks ___". Beat plan, screen by screen: section, the third-colour element, its share of area.
- Type (references/typography.md): category, pairing number from 8.1, display face and text face, setting (display px at 1440, weight, tracking em, line-height; body px, line-height, measure), red flags in 8.3 checked, comparison against two measured sites of the category: 
- Scale: fluid with clamp() between 375 and 1440.
- Radius, border and shadow character: 

## Brand mark (build-site references/brand-mark.md)
- Source: client logo file, or designed here (display face, outlined): 
- Files: public/brand/mark.svg, mark-mono.svg, mark-512.png. Minimum size, clear space, colour versions: 
- Every placement (nav, hero, footer, icons, share image, drawings, the video, generated images) and how the mark gets there (file, inlined paths, composite): 

## Imagery plan
Which beats in STORY.md carry a photo, video or character video, and which stay illustrated or animated. For each photo or clip: the beat it tells, the source (client, stock with licence and URL, rendered video), and the treatment that ties it to the palette and third colour. Each slot follows BRIEF.md "Media route" (the owner's choice at intake 5b), never what happens to be installed: generated slots and the one video log the prompt in docs/prompts.md, no text or logos in any prompt, the mark composited after, cost recorded; "made in code" slots are drawn and animated in code. A route that is not usable in this session stops for the owner (build-site media-generation.md section 2), never a silent fallback. Zero photos is fine only where the archetype does not require real imagery; food, shops, real work and real people are photo-led (site-brief Step 3 Media plan), with "real photos of <subject>" owed until the client supplies them. When photos are used, imagery.md's counts are ceilings, not quotas.
A change after the lock (for example drawings to photographs) edits the rows of this table itself, with the date and reason in the row; a note elsewhere is not read by the checks (photo-check.mjs reads this table).
| Beat (STORY.md section) | Photo, video, character video or illustration | Source and licence | Treatment |
|---|---|---|---|

## Interactive visuals: what each input visibly does
For every chart, diagram, picker, quiz, stepper or process section, before any code: one row per input (each answer, step or position), and what changes ON SCREEN for it. Different answers to one question must look different. Verify runs <plugin>/skills/verify-site/scripts/interact-pixels.mjs against this table.
| Visual | Input | What visibly changes (shape, colour, position, label) |
|---|---|---|

## Continuity (build-site references/continuity.md)
- Backdrop colours (at most 3) and where each handover happens:
- Through-line element, and how it changes at each chapter:
- Motion mix and density plan per chapter:

## Motion
- Character: calm / snappy / cinematic / mechanical / other: 
- ONE motion engine for this site: 
- The single entrance moment: 
- Reduced-motion behaviour: 

## The five layers
| Layer | Plan for this site |
|---|---|
| 1. Signature piece | |
| 2. Scroll choreography | |
| 3. Micro-interactions (hover, press, focus on every control) | |
| 4. Atmosphere (per section, never the same treatment twice in a row) | |
| 5. Working features (real function, no dead UI) | |

## Section plan
| # | Section (from STORY.md) | Interactive move or choreographed animation (idea-bank.md section 8; none is a fail) | Hero effect / text effect / card effect on this screen (max one each) | Catalog components | Atmosphere |
|---|---|---|---|---|---|
| 1 | | | | | |

## Component search log (build-site fresh-components.md: at least half of the page's components are found fresh here and appear on no earlier site)
| Component | Section job | Search that found it | Source URL | Source licence (MIT, Apache-2.0, BSD, ISC, other, none) | Built from scratch, or copied | Build sheet and side by side | New to LEDGER.md (yes or no) |
|---|---|---|---|---|---|---|---|

## Lessons check (factory/LESSONS.md, one line per item; site-brief references/approved-sites.md)
| Lesson | How this site meets it, or why it does not apply |
|---|---|
| 1 | |

## Process check (one line each: how this site applies it)
| Practice | Applied how |
|---|---|
| Three directions shown as hero pictures, one a wildcard | |
| Keyframe stills approved before any motion is built | |
| Keep the top clean: one headline, one line, one action | |
| A felt-quality pass, section by section, one restrained motion per flat section | |
| Polish in batches led by intent | |
| Generated media through the connector, cost shown first; real 3D only for the hero object | |
| A component search beyond the catalog (21st.dev pass and outside sources) | |
| The winning prompt saved to docs/prompts.md at retro | |

Approved site (approved-sites.md, when one exists) opened for this category, and what this site takes from it:

## Ledger check
What LEDGER.md forced this site to change, and any clash kept as an owner decision: 
