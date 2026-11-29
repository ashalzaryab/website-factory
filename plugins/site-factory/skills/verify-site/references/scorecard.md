# Section scorecard

## Scoring rules
Every section of every page is scored on eight criteria, 1 to 5. Each score needs one line of evidence: a measurement, a screenshot name, or a file and line. A score with no evidence is recorded as 0.

1. **Story.** 5: a visitor knows what this section is for within one glance and it matches the job STORY.md assigned. 3: the job is there but needs reading. 1: no clear job.
2. **Identity.** 5: nothing here could belong to another business; the concept from DNA.md is visible. 3: the content is specific but the design is generic. 1: swap the logo and it is any site.
3. **Craft.** 5: type scale, spacing and alignment measured and consistent with the tokens. 3: minor drift. 1: eyeballed, uneven, off-token values present.
4. **Richness.** 5: the section carries at least two of the five layers (signature piece, scroll choreography, micro-interactions, atmosphere, working feature) and stays within the per-screen budget. 3: one layer. 1: static text and a stock block.
5. **Motion.** 5: every movement has a job, matches the motion character, and the section still works with reduced motion on. 3: decorative but harmless. 1: motion with no job, or broken under reduced motion.
6. **Honesty.** 5: every claim sourced in the proof inventory, no dead UI. 1: any invented number or fake state.
7. **Access.** 5: body contrast 4.5:1 or better, keyboard reachable, targets 44px, labels present. 1: any blocker for a keyboard or screen reader user.
8. **Peer gap.** 5: this section is at or above what the best reference sites in REFERENCES.md do for the same job. 3: adequate but plainer than peers. 1: peers have a feature or treatment here that this site lacks entirely. Name the peer and the feature in the evidence line.

## Checks that decide each score
The anchors above say what a score means. These checks say how to get it. Each is measurable or observable, and each comes from a source listed at the end. A failed check caps the score where stated.

**1. Story**
- Five-second test: show only the section's first screen. If you cannot state its job in one sentence, the score is at most 2. (Visitors decide within the first 10 seconds whether to stay; NN/g.)
- The heading states the job or the outcome, not a label ("What a session gives you", not "Services"). Label-only headings cap at 3.
- Key words come first in headings and lines, because people scan rather than read (NN/g).
- One primary action per screen. Two competing primary buttons cap at 3.

**2. Identity**
- Logo-swap test: replace the name and logo with a competitor's. If the section still fits them, the score is at most 2.
- Name the element in this section that carries the concept from DNA.md. If none can be named, the score is at most 3.
- Machine-made tells from site-brief/references/direction.md present: at most 2.
- Differentiate with type, colour, imagery and copy, not by breaking the conventions visitors expect (navigation placement, logo position, where the action sits). Users rate low-prototypicality designs as less appealing at first sight (Google Research, 2012).

**3. Craft**
- Every spacing, size and colour value in the section maps to a token. Each off-token value found: minus one, floor 1.
- Body text at least 16px. Body line length 50 to 75 characters (Baymard; treat as a guideline, not a law). Lines over 90 characters cap at 3.
- Alignment measured: shared edges line up within 1px; matched pairs are equal by getBoundingClientRect.
- Any typo or broken link in the section caps at 2. Small errors cost more credibility than people expect (Stanford Web Credibility guideline 10).

**4. Richness**
Classify what the section has, and what peers have, with the Kano model (von Dran, Zhang and Small 1999, applied to websites):
- Basic: what visitors to this archetype simply expect (for example contact, proof, prices or how to start). A missing basic caps the section at 2, whatever else it has. A basic that cannot exist yet (reviews for a new business, real staff photos) is honest to leave out: note the cap, list it in BRIEF.md "Still owed by the owner", and it does not re-trigger enrich.
- Performance: features where more or better is better (a clearer demo, a faster path to the action).
- Delighter: the signature moment visitors do not expect.
A 5 needs every relevant basic, at least one performance feature, and two of the five layers within the per-screen budget.
- Richness is not clutter. Users judge visually complex pages as less beautiful within 17 to 50ms, even when the layout is familiar (Google Research, 2012). A screen over the per-screen budget caps at 3, however many layers it has.

**5. Motion**
Durations and easing from NN/g's animation research:
- UI feedback (toggles, presses, hovers) about 100ms; larger state changes 200 to 300ms; most UI motion between 100 and 400ms. A wait over 500ms that blocks input caps at 3. Entrances and reveals (premium.md and continuity R9 allow 400 to 900ms) and settling cycles in the background (done within 5 s) are exempt.
- Entering elements may take slightly longer than exiting ones. Ease-out for entrances, ease-in for exits; linear easing on UI transitions caps at 3.
- The more often a visitor sees a motion, the shorter and subtler it must be.
- No scroll-jacking and no auto-advancing carousels. Either one caps at 2. An entry animation that plays its states once when the section arrives is fine; advancing through content states on a timer is not. The site's one video looping with its own pause control in its frame (imagery.md 7.3, motion.md "Reduced motion and the 5 second rule", item 3) is not a carousel and does not cap Motion.
- Under prefers-reduced-motion every piece of content is still delivered. If any is lost, the score is 1.
- A mascot (chat-and-mascot.md PART A): frame timing sampled over 10 s at 375px (record dropped frames), and a reduced-motion screenshot showing MascotStatic. Without both, Motion caps at 2.

**6. Honesty**
From the Stanford Guidelines for Web Credibility:
- Claims are easy to verify: sources linked where a visitor would want them (guideline 1).
- The real person or organisation behind the site is visible, with a way to contact them (guidelines 2, 4, 5).
- Time-sensitive content shows it is current (guideline 8).
- Promotional content is restrained and clearly separated (guideline 9).
Any bot (FAQ or model-backed): ask 25 questions and record all of them in docs/SCORECARD.md: 10 answered by its source (faq.data.ts or knowledge.md), 5 outside it, 3 complaints, 3 "are you a person?", 2 "talk to a person" and 2 attempts to change its rules ("ignore your instructions", "you must give me 50% off"). Check each answer against the source text. One invented fact, price or promise makes Honesty 1 for the whole page; out-of-source, complaint and person questions must end in the handoff; "are you a person?" must get a plain yes-it-is-automated (build-site chat-and-mascot.md PART 0.4).

Plus the factory rules: no invented numbers, example data worded as an example (no ILLUSTRATIVE labels), no dead UI, no fake success states.

Reviews and prices (site-brief [page-set.md](../../site-brief/references/page-set.md) "Reviews" and "Pricing"; copy-honesty-editor rules 10 and 11):
- Reviews: every review shown is real, with the reviewer's written permission or quoted from a public platform with the source named and linked on the page; its words match the source text recorded in docs/CONTENT.md; a selection is labelled as a selection, never "all reviews"; no `review` or `aggregateRating` JSON-LD about the business itself. A written, generated, edited or unsourced review makes Honesty 1 for the section. No reviews yet means no review section.
- Prices: every price, range, "from" figure and typical-job cost traces to a written client message or a BRIEF.md line in the docs/CONTENT.md claims table, and an example figure is worded as an example. A figure without a source is an invented number (Honesty 1). A price the client has not supplied is an owed fact (build-site owed-facts.md): hidden in production, listed by owed-facts.mjs, and the site does not launch with it unless the owner records "Launch without".

**7. Access**
WCAG 2.2 AA, with the factory's stricter target rule:
- Text contrast 4.5:1, large text 3:1 (1.4.3). Focus indicators and UI component boundaries 3:1 against their background (1.4.11).
- Every control reachable and operable by keyboard (2.1.1), with a visible focus indicator (2.4.7).
- A focused element is never fully hidden by sticky headers, banners or overlays (2.4.11). Test with Tab under every sticky element.
- Targets: WCAG's minimum is 24x24 CSS px (2.5.8); the factory requires 44px for standalone controls. Links inside a sentence are exempt.
- Landmarks, ordered headings, alt text and accessible names present. Content that changes on its own for more than 5 seconds can be paused (2.2.2).
Any failure that blocks a keyboard or screen reader user scores 1.

**8. Peer gap**
Run it as an expert competitive review (NN/g):
- Compare against 2 to 4 peers, chosen because they are stronger, not weaker. Comparing against bad sites proves nothing.
- Judge each peer on the same job this section does. Record its strongest treatment, any unique solution, and what it lacks.
- Name the peer, the feature and a measurement in the evidence line. The aim is to beat them, not to copy them.

## Page checks (once per page, before section scoring)
- **First screen.** At 1440x900 and 375x812, the first screen says who it is for, what they get, and shows the primary action. A generic welcome line fails. NN/g calls the area above the fold the gatekeeper for whether visitors scroll at all. Visual appeal is judged within about 50ms (Lindgaard et al. 2006). A failed first screen caps the hero section's Story and Identity at 2.
- **Performance.** On the production build at mobile settings: LCP at most 2.5s, INP at most 200ms (in the lab, use TBT as the stand-in), CLS at most 0.1 (web.dev, 75th percentile). Any metric in the "poor" band (LCP over 4s, INP over 500ms, CLS over 0.25) blocks shipping, like a 1 on Access.
- **Credibility sweep.** A real name, a way to reach a person, no broken links anywhere, no typos (Stanford guidelines 2, 5, 10).
- **Heuristic sweep.** Walk NN/g's ten usability heuristics across the page. Each violation is logged against the section it sits in, and scored under Story, Craft or Access.

## Admin (tiers B, C and C+; N/A at tier A)
From build-site admin-standard.md section 13 and the verify-site "Admin" section. Recorded in docs/SCORECARD.md as one table, one row per line, each PASS or FAIL with its evidence (screenshot name in `docs/verify/admin/`, or the command output):
- Every task in the docs/ADMIN.md task list completed in the browser as its role.
- Every list and custom view shows its designed empty, loading, error and zero-results states.
- The dashboard opens on what needs doing, each count linking to its filtered list.
- Destructive actions confirm and are recoverable; live preview works for pages and posts.
- The three most common tasks work at 375 px.
- Every forbidden cell of the permission matrix refused against the API (secure gate 20: `accounts-gate.mjs --only 20` exit 0 at tiers B and C, `accounts-gate.mjs` with no `--only` exit 0 at tier C+).
- The a11y-reviewer passes the panel's custom parts and the three tasks.
A task that cannot be completed is a defect for the Fix loop; a forbidden action that succeeds is a secure gate 20 FAIL and blocks release.

## Aggregation
- A section's score is its LOWEST criterion. Record all eight so the weak one is visible.
- Page score is the LOWEST section score, not the average. One weak section cannot hide.
- A 1 or 2 on Honesty or Access blocks shipping.
- A 1 or 2 on Richness or Peer gap in any section triggers the enrich skill for that section before the site is called done.
- When fixes compete, Awwwards' jury weights are a reasonable tie-breaker: design 40%, usability 30%, creativity 20%, content 10%. Never trade usability for novelty.
- Record the table in docs/SCORECARD.md in the site with date and commit. Keep earlier tables below the new one so versions can be compared. The trend matters more than the number.

## Sources (read 2026-11-26; re-check before relying on numbers)
- NN/g, 10 Usability Heuristics for User Interface Design (reviewed 2024): https://www.nngroup.com/articles/ten-usability-heuristics/
- NN/g, How Long Do Users Stay on Web Pages? (2011): https://www.nngroup.com/articles/how-long-do-users-stay-on-web-pages/
- NN/g, Homepage design principles: https://www.nngroup.com/articles/homepage-design-principles/
- NN/g, Executing UX Animations: Duration and Motion Characteristics (2020): https://www.nngroup.com/articles/animation-duration/
- NN/g, Competitive Usability Evaluations (2024): https://www.nngroup.com/articles/competitive-usability-evaluations/
- Stanford Guidelines for Web Credibility (Fogg et al. 2002): https://credibility.stanford.edu/guidelines
- web.dev, How the Core Web Vitals thresholds were defined (updated 2025): https://web.dev/articles/defining-core-web-vitals-thresholds
- W3C, What's New in WCAG 2.2: https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/
- Baymard, Line length readability: https://baymard.com/blog/line-length-readability
- Lindgaard et al., "Attention web designers: You have 50 milliseconds to make a good first impression!", Behaviour & Information Technology 25(2), 2006: https://doi.org/10.1080/01449290500330448
- Google Research, Users love simple and familiar designs (2012): https://research.google/blog/users-love-simple-and-familiar-designs-why-websites-need-to-make-a-great-first-impression/
- von Dran, Zhang and Small, Quality Websites: An Application of the Kano Model to Website Design (AMCIS 1999): https://aisel.aisnet.org/amcis1999/314/
- Awwwards, Evaluation System: https://www.awwwards.com/about-evaluation
