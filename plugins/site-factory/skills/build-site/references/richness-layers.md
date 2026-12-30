# The five richness layers

A site feels expensive when all five are present and each belongs to the concept. The limit is per screen (one hero effect, one text effect, one card effect in view), not per page.

## The factory standard
The standard every site starts from: type from typography.md, a third colour with story beats from colour.md, one continuous backdrop with a through-line from continuity.md, the component floor, an animated hero, rebuilt reference components. Do not drift from it, and do not add ideas beyond it without a reason written in DNA.md. Three requirements are part of the floor below: interactive charts and process sections, crafted key objects with a staged reveal, no empty runway.

## 0. Floor, counted at verify
- An animated hero (build-site rule 12).
- At least 12 registry or catalog components on the page, at least 6 interactive (build-site rule 5).
- No static section. Every section, footer included, carries at least one thing the visitor can do (drag, tap, hover with visible state, type, choose) or one choreographed animation of 2 or more stages tied to scroll or input; a section that is only text and a picture fading in fails. Pick each section's move from the interactive section menu in site-brief idea-bank.md, never the same move twice in a row, and list it per section in DNA.md "Section plan". The per-screen budget still holds: rich across the page, one hero, one text and one card effect in view.
- At least one component rebuilt from each kept reference (build-site rule 13).
- A motion library installed and used: `motion` or GSAP, one, named in DNA.md.
- No page-wide Pause motion control. Ambient motion follows scroll or input, or settles within 5 s; the one video carries its own pause in its frame; reduced motion stops everything (WCAG 2.2.2, motion.md, "Reduced motion and the 5 second rule").
- One continuous page (build-site rule 14, continuity.md): one backdrop with at most 3 colours and blended handovers, a through-line on at least 70 percent of the scroll, motion on at least 85 percent of screens, and no empty runway (R3b).
- Type from typography.md and a third colour from colour.md (site-brief references).
- Every chart, diagram, timeline or process section is directly interactive, not only scroll-linked: the visitor can drag or tap to move through it (keyboard too), it animates on entry, values update live, and the illustration itself changes state at each step. A chart that just sits there while the page scrolls fails. Interactive means visibly: every input changes what the visitor sees, in proportion to what it claims, proven by before and after pixels, not by state in the code. Design it before coding: DNA.md's "Interactive visuals" table lists what each input visibly does, and different answers to one question must look different (a drawing that keys its marks by question, not by answer, draws the same picture for every answer). <plugin>/skills/verify-site/scripts/interact-pixels.mjs fails any input that changes under 2 percent of the visual or looks the same as another answer.
- Key objects in the story (the product, the result, the signature piece) are crafted, not flat primitives: light, shadow, material (sheen, texture) and a contact shadow. Their big moment is a choreographed sequence of 2 to 4 stages over 2 to 3.5 s, replayable or tied to scroll. A flat silhouette whose fill swaps colour reads as a placeholder.

- Every drawing, decorative bands included, has an ambient motion and a pointer reaction. The ambient motion is visible in the default state, and the pointer reaction differs from rest when the pointer is at the drawing's centre.
- Give every chip or option group a fieldset, a radiogroup or `data-group`, and an id, so interact-pixels can compare the options in a group.
- Any auto-play sequence on entry is cancelled by the visitor's first input, or it overwrites their choice a moment later.
- A click on an interactive part sets its state, never toggles it, and leaving clears it: when hover sets the state, a toggling click turns it straight off.

## 1. Signature piece
The one thing a visitor remembers. Chosen in DNA.md, unique in the ledger.
- Build it first, so the rest of the page is designed around it.
- It must work on a phone or have a deliberate static version there.
- If it needs WebGL, probe support (`canvas.getContext('webgl')`) and ship a fallback. Headless browsers often cannot render WebGL, say so in the report.
- If it shows example data, the wording says so ("a typical week"); no ILLUSTRATIVE label.

## 2. Scroll choreography
Motion tied to the story order in STORY.md.
- Use pins and scrubs only for content that is truly sequential.
- Reveal text at reading pace. Do not fade-and-slide every section the same way: vary the entrance or use none.
- Sample animated geometry over time. A widget that fits in one frame can clip two seconds later.
- Every effect has a reduced-motion version that still delivers the content.

## 3. Micro-interactions
Every interactive element responds: hover, press, focus-visible, disabled. Do one deliberate pass for this after the sections exist. It is the pass most builds skip.
- States follow the motion character in DNA.md (timing, easing, distance).
- Keyboard focus is as designed as hover.
- Touch targets at least 44px.
- Trigger hover states in verification with real pointer moves, never dispatched events (verify-site references/10-verification.md), and say plainly that real hover feel is unverified.

## 4. Atmosphere
What sits behind and between content: grids, textures, light, bands, separators.
- Derived from the concept's world.
- A different treatment for each section, never the same one twice in a row.
- Animated backgrounds on one or two sections at most, never behind body text.
- Canvases react to the theme (watch the html class), no hard-coded dark colours.

- Never an SVG filter texture (`feTurbulence`) as a CSS background: about 1.4 s of blocking time measured. Use layered radial-gradient speckle or a small pre-rendered image.

## 5. Working features
Things that do something real.
- Inputs that actually work: forms send, calculators calculate with labelled assumptions, booking opens the real booking.
- No fake success states and no forms without a backend.
- Anything that stores data, needs a login or lets the client edit content goes through the admin-gate skill.

## Check before leaving a section
- Which layers does this section carry? (Not every section carries all five. The page as a whole must.)
- Is the screen within budget?
- Does anything here repeat the previous section's treatment?
- Does it still make sense with motion turned off?
