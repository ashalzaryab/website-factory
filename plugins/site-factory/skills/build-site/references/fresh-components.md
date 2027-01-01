# Fresh components: find them anywhere, build them from scratch

Every site gets components no earlier site used, never the same 6 to 10 on every site. The method: find a component anywhere on the web, study how it works, and write it from scratch in this site's own code. Prefer sources under an open licence (MIT, Apache-2.0, BSD, ISC): their code may be read closely and adapted. A source with no licence or a closed one may be studied only for what it does (its behaviour, measured from the page), never its code: a close rewrite of someone else's code can still copy it. "MIT plus Commons Clause" (React Bits) and any other added condition counts as closed here. Record every source's licence in the Component search log (remix SKILL "Code: study it, then create from scratch"). The catalog (05-catalog.md) is the fallback and the record of known problems, not the menu.

## When
- **Direction** (site-brief Step 5, input 3): the hero, the signature piece and one component per kept reference.
- **Build** (build-site rule 5): every STORY.md section, before any section is written by hand or taken from the catalog.

## The count (checked at verify)
- At least half of the page's components (6 of the 12 minimum) are fresh: found for this site and on no earlier site in LEDGER.md.
- At most a quarter appear on any earlier site, and none sits on the same beat (hero, proof, process, pricing) as on an earlier site.
- The signature piece is designed from the concept itself; at least one fresh component comes from outside the five catalog registries (Aceternity, Magic UI, Tailark, shadcn, 21st.dev).

## 1. Search wide, per section job
For each STORY.md section, write its job in one line ("show the three steps of an order", "prove the bakes are made fresh"), then search for how the best sites do that job:
- **Component libraries:** one search across the shadcn-compatible libraries, `npx shadcn@4.24.1 search @magicui @aceternity @react-bits @motion-primitives @cult-ui @animate-ui @kokonutui @tailark -q "<job word>" -l 20` (05-catalog section 5f), then 21st.dev (section 5f lists categories by section job), React Bits, Motion Primitives, Cult UI, Aceternity, Magic UI and the rest in registries-extra.md.
- **Award and showcase sites:** Awwwards, FWA, Godly, Lapa Ninja, SiteInspire, Codrops demos, CodePen, Dribbble motion shots.
- **Code:** GitHub ("<effect> react", "<interaction> framer motion", "<concept word> scroll animation"), npm.
- **Real product sites** in and outside the client's industry: the reference sites in REFERENCES.md and any site with an interaction that serves the same job.
Shortlist at most three per section, open-licensed sources first, judged on: it serves the section's story beat and the DNA concept; it fits the per-screen budget (one hero, one text, one card effect); it is not on an earlier site in LEDGER.md; it can be built on the site's motion engine; nothing in it is dead UI.

## 2. Study it
Open the source in the browser pane at 1440 and 375 and write a short build sheet in `docs/components/<name>.md`:
- What it does, in states: at rest, on enter, on scroll, on hover or focus, on click, on touch, under reduced motion.
- Measurements, not impressions: sizes, spacing, durations and easing (sample transforms over time, as remix references/measuring.md does), what pins and for how long, the structure of the DOM.
- How it works underneath: read its code only when its licence is open (MIT, Apache-2.0, BSD, ISC); otherwise work from the behaviour you measured. Write the licence at the top of the build sheet. Never log in with someone else's account or bypass a paywall or a copy guard.
- Screenshots of the source in `docs/components/<name>-source-*.png`.

## 3. Build it from scratch
- New file `components/ui/<name>.tsx`, written from the build sheet, not pasted: the site's tokens, fonts, copy from STORY.md, the site's motion engine, the hydration-safe reduced-motion hook, motion that settles within 5 s or follows scroll or input (motion.md "Reduced motion and the 5 second rule", item 3), keyboard and screen-reader access, decoration `aria-hidden`.
- Adapt it to the concept: it should look like it was made for this business. A component a visitor could recognise from its source is not finished.
- Never take the source's property: its text, images, video, icons, font files or logos. A very distinctive, famous interaction is flagged for the owner (remix SKILL).
- Copying the source's code instead is the exception, only when it is faster and its licence allows it (MIT, Apache-2.0, BSD, ISC), with its licence notice kept in the file; say so in the log.

## 4. Prove it
- Side by side, source and ours at the same size, in `docs/remix/<name>.png`: same behaviour, our look.
- interact-pixels.mjs (each input visibly changes something) or illustrations-alive.mjs, and pause-check.mjs.
- tsc and the build pass; no console errors at 1440 and 375.

## 5. Log it
**A swap after the lock.** When the count or the ledger forces a component change after DNA.md and STORY.md are locked, change only the rows it touches, write the reason and date under the Component search log, and add it to BRIEF.md "Owner decisions" as pending; the owner confirms it at the next STOP (the build review or Side by side).

One row per component in DNA.md "Component search log": component, the section job, the search that found it, the source URL, how it was built (from scratch, or copied with its licence named), new to LEDGER.md (yes or no). At retro the fresh ones go into factory/lessons/05-catalog.md with their gotchas and into the ledger entry, so the next site knows their problems and finds its own.
