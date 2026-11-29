# One page, one story: continuity and motion research

Rule source for page continuity and motion density. Scripts: `<plugin>/skills/verify-site/scripts/continuity/` (run from the site folder with the commands in verify-site gate 3; they write to the output folder given, not next to themselves). The original study's data (per-site JSON, step tables, screenshots, site list) is not included; its measured values are kept below.

Status: in use (integrated into the skills).

Diagnosis in one line: pages built section by section become a stack of boxes (each section owns its own background, its own entrance, and nothing crosses the seams), and they go quiet for whole screens. The best one-pagers do the opposite on four axes: one backdrop with few, slow colour handovers; one object or line that travels the whole page; an attention colour that marks each story beat; and something alive on almost every screen.

---

## 1. Method

1. Web research (sources in section 9): Chrome scrollytelling guidance, Motion and GSAP docs (via context7 and the official pages), W3C WCAG 2.3.3, WebKit on vestibular triggers, web.dev on animation performance, NN/g on duration, Awwwards collections, Codrops 2024 to 2026 tutorials, practitioner pieces on premium versus gimmicky motion.
2. Live measurement of 10 sites with `continuity/measure.mjs` (pinned playwright-core 1.65.0, chrome-headless-shell 1254, 1440x900, deviceScaleFactor 1, reducedMotion no-preference). For each site: load, wait 5 s, dismiss region and cookie modals, then scroll in steps of half a viewport (450 px) with real wheel input (5 ticks of 90 px, then 1.1 s settle). At every step it records:
   - `bodyBg`, `htmlBg`, and the first non-transparent background under the viewport centre (`centerBg`), plus whether a canvas or video sits under the centre;
   - a screenshot pair 400 ms apart; from it, the left and right gutter pixel columns (x = 12 px and x = 1428 px) for the lower half of the viewport (so consecutive steps tile the page exactly), and the share of pixels that changed while not scrolling (`motionArea`);
   - every visible fixed or sticky element (persistent elements);
   - `document.getAnimations()` running count, durations and easings; GSAP and ScrollTrigger globals when exposed; library fingerprints in loaded script source (`bundleLibs`);
   - "distinct moving things": elements whose transform, opacity, clip-path, colour or stroke-dashoffset changed, counted only when no ancestor also changed (a moving card counts once). Counted twice: while still (ambient, 400 ms apart, geometry included) and between steps (scroll-driven or scroll-triggered state change, geometry excluded because scrolling moves every rect).
3. `continuity/analyze.mjs` stitches the gutter columns into a page-long strip (4 px pitch), finds stable colour runs (at least 40 px, neighbour difference under 8 on summed RGB) and classifies every boundary between runs that differ by 40 or more: gap at most 12 px is a hard edge, larger is a blend, and the gap is the blend distance.

Files: `measure.mjs` and `analyze.mjs` ship in `<plugin>/skills/verify-site/scripts/continuity/` and rerun on any URL, including a localhost build. measure.mjs writes `<slug>.json` (raw per-step data) and `shots/<slug>/NN.jpg` (every second step); analyze.mjs writes `summary.json` (per-site summary).

Sites measured (10 kept): Apple AirPods Max product page, Cosmos, SOM (drinksom.eu, Awwwards SOTD 4 Apr 2026), igloo inc, Linear, Meadlight, Rejouice, Runway, Stripe, Vaayu. Excluded with reason: kalso.com (TLS error), lusion.co and landonorris.com (headless screenshot timed out waiting on WebGL or fonts), clar.dev (stuck on an intro screen under wheel input). igloo and Meadlight use virtual scrollers (document height equals the viewport; the page moves through wheel listeners), so for them the step data is real but there is no gutter strip.

### Measurement limits (read before trusting a number)

- Gutter columns hit full-bleed photos and video as well as backgrounds, so a "boundary" can be an image edge (Drinksom's field photograph, Linear's hero product shot). The screenshots were read to tell which is which where it matters.
- Vaayu's announcement modal could not be closed by the script and dims the page; its gutter colours are darker than the real `#cdc9c5` body, but the structure (one base, lime accent bands) is intact. Stripe's only "persistent" element is an empty notification shell, not a visual through-line.
- Video, canvas and WebGL motion is invisible to the DOM counter; `motionArea` catches it. Apple and Runway lean on video, igloo is one WebGL canvas, so their DOM counts read low.
- The 1.1 s settle means triggered-once reveals have finished before sampling; "scroll-changed" counts scrubbed and triggered changes together and cannot split them.
- WAAPI timings cover CSS and Motion animations only; GSAP-driven tweens were mostly bundled without globals (only Vaayu exposed `gsap` 3.12.2). No site exposed `ScrollTrigger` globally, so ScrollTrigger instance counts are not available.
- Headless Chromium with SwiftShader; one run per site; desktop only. Mobile behaviour is unmeasured.

---

## 2. What the measured sites do

### 2.1 Backgrounds

| Site | Length | body bg changes | Long-run gutter colours | Boundaries (L gutter) | Hard | Per viewport | Blend distances (px) |
|---|---|---|---|---|---|---|---|
| Cosmos | 4.1 vh | none | warm white family only | 0 | 0 | 0.00 | none needed |
| Stripe | 16.7 vh | none | white tints, navy footer | 1 | 1 | 0.06 | (right gutter: hero gradient into white over 128) |
| Runway | 5.5 vh | none | white, then `#0c0c0c` | 1 | 1 | 0.18 | none |
| Linear | 11.1 vh | none | near-black `#08090b` | 4 | 4 | 0.36 | all 4 inside one 530 px hero image band |
| AirPods Max | 19.9 vh | none | white, steel blue, near-black, warm brown scenes | 8 | 1 | 0.40 | 18, 28, 36, 64, 248, 676, 1394 |
| Vaayu | 13 vh | none | one grey base, lime bands | 6 | 3 | 0.46 | 16, 20, 58 |
| Drinksom | 9.4 vh | none | white, near-black | 7 | 5 | 0.74 | 17, 32 |
| Rejouice | 9.6 vh | none | black, white | 8 | 4 | 0.83 | 28, 51, 171, 437 |
| Meadlight | virtual | none | one paper white | n/a | n/a | n/a | n/a |
| igloo | virtual | none | one grey-blue WebGL world | n/a | n/a | n/a | n/a |

Fields: `summary.json` (`edgesLeft`, `edgesRight`, `bodyBgDistinct`).

Findings:
- **The body background never changed on any of the 10 sites.** Continuity comes from one base colour that owns most of the page, not from animating `body`.
- **One or two colour families per page is the norm.** 7 of 10 sites sit in one or two families (Cosmos, Linear, Meadlight, igloo, Vaayu one; Stripe, Runway, Rejouice, Drinksom two). Only Apple runs four, and it does so with full-bleed video scenes inside a white page, joined by long blends.
- **Changes are rare.** Median across the 8 measurable pages: 0.38 background boundaries per viewport, about one change every 2.6 viewports, and this count still includes image edges.
- **When the colour changes across a big area, the best page blends it slowly.** Apple hands white into its dark scenes over 248 to 1394 px (0.3 to 1.5 viewports) and Rejouice blends 171 and 437 px into some of its flips. The short blends (16 to 64 px) are image edges and accent bands, not backdrop handovers.
- **Hard edges exist on good sites, but they are few and deliberate**: Stripe has one (into the navy footer, at 9132 px of a 15000 px page), Runway one (white into a black closing chapter at 4058 px). Rejouice's black and white flips are paired with motion on almost every step (section 2.3).

### 2.2 Persistent elements and through-lines

| Site | Persistent (visible on share of steps) | Through-line beyond the header |
|---|---|---|
| Meadlight | nav 16/16, buy button 16/16, noise canvas 16/16, bottle 14/16, logo 12/16 | the 3D bottle stays fixed while chapters ("01", "03 A short story") change around it; a side progress rail of dots marks the chapter |
| igloo | the whole page is one WebGL world | the igloo and ice block persist; the camera moves through one scene |
| Vaayu | nav 24/24, cursor follower 24/24, horizontal side-scroll track 12/24 (sticky) | sticky horizontal track for half the page; cursor follower throughout |
| AirPods Max | local nav 24/24, offer bar 24/24 | product colour and video scenes recur; no single object |
| Cosmos, Drinksom, Linear, Rejouice, Runway | header on every step | none measured (Drinksom uses two three.js canvases inside sections) |

Fields: `summary.json` (`persistentAcross`), plus the step screenshots.

Findings: a fixed header is universal and does not by itself create a story. The pages that read most strongly as one story (Meadlight, igloo) keep **one hero object on screen for 88 to 100 percent of steps** and change the world around it.

### 2.3 Motion density

"Alive" means at least one distinct DOM thing moved or more than 0.5 percent of pixels changed while still.

| Site | Steps alive | Median distinct moving per step | Max | Steps with scroll state change | Still-frame motion area, median | Running WAAPI, max |
|---|---|---|---|---|---|---|
| Meadlight | 16/16 (100%) | 9 | 20 | 15/15 | 11.4% | 9 |
| Rejouice | 19/19 (100%) | 3 | 63 (stagger burst) | 15/18 | 9.8% | 50 |
| Vaayu | 21/24 (88%) | 3 | 24 | 19/23 | 0.2% | 0 (GSAP) |
| Cosmos | 7/8 (88%) | 4 | 9 | 6/7 | 1.6% | 29 |
| igloo | 14/16 (88%) | 0 DOM (one canvas) | 0 | 0/15 | 22.5% | 1 |
| Runway | 8/11 (73%) | 0 | 2 | 2/10 | 8.5% (video) | 0 |
| Stripe | 16/24 (67%) | 4 | 44 (stagger burst) | 11/23 | 0% | 78 |
| Drinksom | 10/18 (56%) | 1 | 4 | 8/17 | 0% | 6 |
| AirPods Max | 8/24 (33%) | 0 | 8 | 2/23 | 0% | 2 |
| Linear | 4/22 (18%) | 0 | 3 | 0/21 | 0% | 118 (hidden 1.6 s loops) |

Fields: `summary.json` (`distinctMovingPerStep`, `motionAreaAvg`), computed with the one-liner recorded in section 8.

Findings: there are two clear bands. **Story pages** (Meadlight, Rejouice, Vaayu, Cosmos, igloo) are alive on 88 to 100 percent of half-viewport steps with a median of 3 to 9 distinct moving things. **Product and SaaS pages** (Linear, Apple, Drinksom, Stripe, Runway) are alive on 18 to 73 percent and rely on a single video or a big product shot.

### 2.4 Timing and easing

- Non-looping durations across all sites (unique values under 2 s, n = 33): **p10 250 ms, median 500 ms, p90 1400 ms**. Short UI and hover feedback 150 to 300 ms (Stripe, Cosmos, Meadlight, Apple); reveals 400 to 1000 ms (Rejouice, Drinksom, Cosmos); a few long entrances 1200 to 1700 ms.
- Ambient loops: 1.6 to 2.8 s (Linear), 4 s (Drinksom), 5 s (igloo), 6.25 s (Apple), 3.25 to 12 s (Stripe), one 56 s marquee (Cosmos).
- Easing: strong ease-out dominates reveals: `cubic-bezier(0.16, 1, 0.3, 1)` (Rejouice, Stripe), `(0.19, 1, 0.22, 1)`, `(0.25, 1, 0.5, 1)`, `(0.33, 1, 0.68, 1)`, `(0.165, 0.84, 0.44, 1)`, `(0.215, 0.61, 0.355, 1)`, `(0.25, 0.46, 0.45, 0.94)`. In-out curves only for symmetric moves and wipes: `(0.645, 0.045, 0.355, 1)`, `(0.95, 0, 0.05, 1)`, `(0.455, 0.03, 0.515, 0.955)`. Cosmos ships springs compiled to CSS `linear()` (Motion does this). `linear` appears only on loops and scrubbed values.
- External anchors: NN/g puts UI animation at 100 to 500 ms and says long animation is the more common failure; GSAP's own ScrollTrigger example uses `scrub: 1`; Motion's docs smooth scroll progress with `useSpring` stiffness 100, damping 30.

Fields: `summary.json` (`waapiDurationsMs`, `waapiEasings`).

---

## 3. What the research says

- **Restraint is what reads as premium.** Practitioner sources agree that animating every section the same way reads as a template, and that motion must serve orientation (where am I in the story, what changed). This does not conflict with section 2.3: story pages move on almost every screen, but each screen moves one or two meaningful things, not everything. Opinion pieces, not studies.
- **Scroll-linked beats time-based for story.** Chrome's scrollytelling guide ties animation to scroll position so the story stays in sync with the reader, with named `view-timeline`s and `animation-range` (example ranges `entry 25% cover 50%` in, `exit 50% exit 75%` out). Scroll-driven CSS animations are Baseline Newly available since Firefox 159 (web.dev, October 2026). Chrome's guide advises against the scroll-timeline polyfill.
- **Persistent element travelling between sections**: Codrops, "Consecutive Scroll Animations with One Element" (Nov 2024) and "Sticky Grid Scroll" (Mar 2026, GSAP plus ScrollTrigger plus Lenis with the animated block sitting between normal content so the flow continues before and after). Codrops' "Creating Scroll-Driven SVG Map Animations" (May 2026) draws a route on scroll with DrawSVG, MotionPath and ScrollTrigger. GSAP and all its plugins (DrawSVG, SplitText, MorphSVG) are free since 3.13.
- **Section transitions without seams**: Codrops "SVG Mask Transitions on Scroll" (Mar 2026) uses masks to reveal the next chapter instead of a flat edge; CodyHouse's immersive transition keeps the media sticky and fades a section background overlay through a CSS variable.
- **Accessibility**: WCAG 2.3.3 (AAA) asks that non-essential motion triggered by interaction can be disabled; scrolling itself is allowed, and **colour or opacity changes that do not alter size, shape, position or depth are not motion**. WebKit lists the vestibular triggers: scaling and zooming, spinning, multi-speed parallax, plane shifting, and constant motion next to text. Motion's `MotionConfig reducedMotion="user"` disables transform and layout animations but keeps opacity and backgroundColor; its docs show parallax being disabled manually with `useReducedMotion`, so scroll-linked transforms must be gated by hand. GSAP's `gsap.matchMedia()` takes a `(prefers-reduced-motion: reduce)` condition and reverts everything when it changes.
- **Performance**: animate `transform` and `opacity` (web.dev); use `will-change` only when a problem is measured.
- **Accent colour**: the 60-30-10 heuristic (dominant, secondary, accent) is widely repeated in design press and keeps the accent near 10 percent; it is a rule of thumb, not research.

---

## 4. Rules for build agents (with numbers)

R1. **One backdrop, at most three background colours.** The base colour covers at least 60 percent of page height. A page may add one contrast chapter colour and one closing colour (footer or final CTA). Measured: 7 of 10 sites use one or two families; none animate `body`.

R2. **Sections are transparent, and so is `body`.** An opaque `body` or `main` background paints over a fixed backdrop layer and hides every chapter colour (a whole chapter colour can stay invisible for an entire build); check by pixel sampling, not the DOM. No section paints its own full-width background or sits in a rounded, inset, differently coloured box. The colour lives on one fixed backdrop layer (or on `body` through a CSS variable) that every section shows through. Cards inside a section may have surfaces.

R3. **Few, slow handovers.** At most one backdrop colour change per 2.5 viewports of scroll (measured median 0.38 per viewport). Each handover of a large area blends over **30 to 100 vh of scroll** (270 to 900 px at 900 px tall; Apple measured 248 to 1394 px), centred on the chapter boundary crossing the viewport middle. The text colour (ink) hands over on the same curve, except across light-dark handovers, which follow R3a and R3c: a lightness gap above 0.4 cannot keep 4.5:1 through a linear blend.

R3a. **Light-dark blends never run behind text.** A dark-to-light handover cannot keep text at 4.5:1 at its midpoint. Run it behind a sheet, a card or an image, or in a stretch with no text on the backdrop; measure real text colour against the effective background at the start, middle and end.

R3b. **No empty runway, at every width, counting only what is visible.** Design the stacked layout between phone and desktop on purpose: headings widen to fill the column when it stacks (a 14ch cap that suits a side column leaves a small heading in an empty band), and anything that reveals on scroll must not leave a blank hole before it plays (reserve its space with visible content, or reveal from a visible state). Example: at 640px, a FAQ whose 239px drawing stays invisible until its scroll trigger fires shows a small heading and empty space. Also, a handover happens behind content, never in blank space: let the blend run behind a sheet, a card, an image or the through-line, or move it to where a visual (not text) sits. Section padding stays at most 160px at 640px wide and up, and 96px below 640; the first section's top padding is measured below the fixed header. No half-viewport step may be blank: at every step at least 20 percent of the viewport holds content or a moving element, and no blank run reaches 40 vh. Never add padding to keep text off a blend: move the blend behind content instead.

R3c. **Text near a blend:** no text inside the middle 30 percent of a light-dark blend; text on each side passes 4.5:1 against the backdrop at its own position. With a fixed backdrop layer, `analyze.mjs` cannot see the blend: measure it by sampling the layer's computed colour or opacity every 20 to 30px of scroll and report that length.

R3d. **Reveals start visible.** Never reveal section text, or the hero headline and lede, from opacity 0: animate position only. An opacity-0 start can leave a heading hidden and, on a static export, delays LCP until hydration.

R4. **Hard cuts only as a designed chapter flip**, at most 2 per page, and only when the cut itself moves: a clip or mask wipe, or a pinned scene that the next chapter slides over. A bare flat edge between two colours is a fail. A clip or mask wipe travels with the chapter's top and bottom edges, not with a faster progress value, so no extra padding is needed to keep text off the other colour.

R5. **One through-line element per page**, chosen in DNA.md, visible on at least 70 percent of half-viewport steps (Meadlight 88 percent, igloo 100 percent). Types that work: a hero object that stays fixed while chapters change around it; an SVG line or path drawn across the full page height with scroll; a sticky progress rail of chapter marks; a single scene the camera moves through. It changes state at every chapter (position, scale within 0.9 to 1.1, rotation, colour, or a drawn segment), so it reads as the same thing progressing, not a decoration.

R5a (phones). A fixed through-line must not cover controls or the first-screen promise on phones: reserve a gutter or step it aside there, and re-measure the 70 percent.

R6. **Motion density per screen** (one half-viewport step): at least 85 percent of steps have at least one thing moving (story band measured 88 to 100 percent); median 2 to 6 distinct moving things; no endless ambient loop (motion.md "Reduced motion and the 5 second rule", item 3: everything that moves on its own settles within 5 s; the density comes from scroll-linked motion, triggered reveals, settling cycles on enter and hover feedback); stagger groups at most 12 items. Never two consecutive steps with nothing moving.

R7. **Still-frame motion area: floor 0.2 percent on every step (the measured story-band minimum), ceiling 15 percent; the 2 to 15 percent band is a target only for steps led by an image, video or canvas.** The floor is 0.2 percent, not 2, because nothing may move beside text, so drawing-led pages that pass every other motion check have little moving area on text-free screens; the study's story-band medians run 0.2 to 11.4 percent. Above 20 percent only for a single WebGL or video hero, as igloo. Nothing moves inside or directly beside a paragraph the visitor is reading.

R8. **Mix of motion types** (a recommendation derived from the bands above, not a measured split; scrubbed and triggered could not be separated): about 40 percent scroll-linked (backdrop colour, through-line, one pinned scene), about 40 percent triggered once (chapter reveals, text splits, counters), about 20 percent ambient (a settling cycle when a section enters, at most 5 s, near the through-line; hover feedback). Nothing loops endlessly, so a page reaches R6 through the scroll-linked share: a through-line that draws or travels with scroll on every step, depth layers that move at different scroll speeds (never text), a pinned scene that steps with scroll, counters and paths scrubbed to scroll. At most one pinned scene per 4 viewports, pin length 100 to 200 vh.

R8a (pins). Pin only visuals that fit one viewport at the 44px control row height; otherwise scrub without pinning. On phones show one empty proof slot, never a stack of empty frames.

R9. **Timing and easing.** Feedback 150 to 300 ms; reveals 400 to 900 ms (cap 1400 ms); stagger 40 to 80 ms per item; settling cycles on enter 1 to 5 s in total, then rest (motion.md "Reduced motion and the 5 second rule", item 3); scrub smoothing `scrub: 0.5` to `1` (GSAP) or `useSpring` stiffness about 100, damping about 30 (Motion). Reveals use a strong ease-out, default `cubic-bezier(0.16, 1, 0.3, 1)`; wipes use an in-out such as `cubic-bezier(0.645, 0.045, 0.355, 1)`; `linear` only for scrubbed values and loops. Reveal travel 16 to 40 px.

R10. **Attention colour is the story marker** (section 5).

R11. **Reduced motion.** Under `prefers-reduced-motion: reduce`: keep backdrop colour handovers and opacity fades (not motion under WCAG 2.3.3); drop translate, scale, rotate, parallax, pinning that scrubs transforms, and smooth-scroll hijacking; render the through-line in its final state (path fully drawn, object at rest); show all content at full opacity with no transform. Nothing may depend on motion to be readable.

R12. **Performance budget.** Animate only `transform`, `opacity`, colours and SVG stroke offsets. CLS under 0.1. At most one WebGL canvas. p95 frame time at most 20 ms during a scripted scroll on the verify machine. No motion engine beyond the one the DNA picked (`motion` or GSAP) plus optional Lenis with GSAP; this limits the motion engine only, not catalog components such as tsparticles or three.

Avoid: a different entrance on every section; fade-up on every block (the template tell); seams where one boxed section ends and another begins; scroll-jacking that changes scroll speed or direction; multi-speed parallax on text; peripheral loops beside body copy; spinning or zooming backgrounds; more than one marquee; accent colour used for decoration that marks nothing.

---

## 5. The attention colour as the through-line

Worked example: blue and white as the main colours, orange as the third that catches attention and tells the story. (Which third colour to pick is covered by a separate study; this section is only about how it behaves.)

What the measured sites do:
- **Meadlight**: paper-white base, black type, and one honey amber that appears only on story markers: the chapter numeral ring ("01", "03"), the active dot on the side progress rail, the fixed "Buy now" button, and the bee that flies through the chapter. The amber is on screen at every step and never fills a background.
- **Vaayu**: one grey base, and its lime accent appears as two short full-width bands near the start (about 1390 to 1614 px) and near the end (about 8548 to 9172 px), bracketing the story, plus the lime CTA (measured gutter boundaries).
- **Stripe**: white base, navy closing chapter, one purple for primary actions.

Rules:
- A1. Roles for a blue, white, orange page: white (or a near white) is the backdrop base; blue is the one contrast chapter colour (R1, R3) and the ink; orange is reserved for beats. Orange never becomes a section background, except at most two short bands of at most 25 vh that open and close the story (Vaayu pattern).
- A2. Orange marks exactly one beat per chapter: the chapter numeral or label, the key word of the chapter headline, the leading tip of the through-line, or the active mark on the progress rail. Same job every time, so the visitor learns "orange = where the story is now".
- A3. Orange is the colour of the through-line's leading edge: the drawn tip of the SVG path, the dot riding it, or the highlight on the hero object. The path behind the tip settles to blue or ink, so the orange always sits at the present moment of the story.
- A4. When the backdrop hands over (white to blue), orange stays the same hue; check contrast of orange text against both backdrops and against the blend midpoint (at least 3:1 for large display text, 4.5:1 for small text; use orange as a shape fill rather than small text if it fails).
- A5. The story resolves into the action: the final CTA is the last third-colour beat. The largest third-colour area is the arrival object just before it, and the button stays in the site's button system (colour.md 6c; making the button itself the largest area produces an inflated slab).
- A6. Budget: orange present on at least 80 percent of half-viewport steps and at most 10 percent of the viewport pixels on any step, except the one arrival screen, which may reach 17 percent (colour.md section 4).
- A7. How this fits the colour study (site-brief references/colour.md section 4): the one element allowed on nearly every step is the small leading tip of the through-line (under 0.5 percent of the screen). The story beats themselves follow colour.md: 4 to 6 of 8 screens, a rest screen in the middle, page average 1 to 5 percent, one arrival peak.

---

## 6. Recipes

Written for motion 12 and gsap 3.15.1. Sites may pin a newer version: check every API used against the pinned version with context7 before building, and log the lookup.

The GSAP recipe type-checks in strict TypeScript against gsap 3.15.1 with @gsap/react; the motion recipe is written for motion 12: re-verify it on the pinned version. Not yet run on a live site: verify-site decides. Both recipes assume Next.js App Router, Tailwind v4, and a page wrapped in one client component. Chapters are `<section data-chapter data-bg="#..." data-ink="#...">` with no background classes of their own (R2). Tailwind v4 reads the variables with `bg-(--story-bg) text-(--story-ink)` (v4 variable shorthand, verified in the Tailwind docs).

### 6.1 motion/react

Verified against the Motion docs (`useScroll`, `useTransform` with colour outputs, `useSpring`, `useReducedMotion`, `MotionConfig reducedMotion="user"`) and the installed package types (motion 12.42.2: `transform(value, inputRange, outputRange)` is exported, `useTransform(value, fn)` exists, and `buildSVGAttrs` converts a `pathLength` value into stroke dash attributes).

```tsx
'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useScroll, useSpring, useTransform, transform } from 'motion/react';

const BLEND_VH = 0.6; // R3: each handover spans 60vh of scroll, centred on the chapter top crossing mid-screen

// Hydration-safe reduced motion (motion.md): false on the server and the first paint, then the media query.
export function useStill() {
  const [still, setStill] = useState(false);
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const read = () => setStill(mq.matches);
    read();
    mq.addEventListener('change', read);
    return () => mq.removeEventListener('change', read);
  }, []);
  return still;
}

export function StoryPage({ children }: { children: ReactNode }) {
  const { scrollY, scrollYProgress } = useScroll();
  const still = useStill();
  // Stops are measured from the DOM so chapters can be any height; refreshed on resize.
  const stops = useRef({ input: [0, 1], bg: ['#ffffff', '#ffffff'], ink: ['#0b1b3a', '#0b1b3a'] });
  useEffect(() => {
    const measure = () => {
      const vh = innerHeight;
      const chapters = [...document.querySelectorAll<HTMLElement>('[data-chapter]')];
      const input = [0], bg = [chapters[0].dataset.bg!], ink = [chapters[0].dataset.ink!];
      chapters.slice(1).forEach((c, i) => {
        const mid = c.offsetTop - vh / 2;
        input.push(mid - (BLEND_VH * vh) / 2, mid + (BLEND_VH * vh) / 2);
        bg.push(chapters[i].dataset.bg!, c.dataset.bg!);
        ink.push(chapters[i].dataset.ink!, c.dataset.ink!);
      });
      stops.current = { input, bg, ink };
    };
    measure();
    addEventListener('resize', measure);
    return () => removeEventListener('resize', measure);
  }, []);
  // Colour is not motion under WCAG 2.3.3, so the backdrop blend stays on for reduced motion.
  const bg = useTransform(scrollY, (y) => transform(y, stops.current.input, stops.current.bg));
  const ink = useTransform(scrollY, (y) => transform(y, stops.current.input, stops.current.ink));
  const draw = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

  return (
    <motion.div style={{ color: ink }} className="relative">
      <motion.div aria-hidden style={{ backgroundColor: bg }} className="fixed inset-0 -z-10" />
      {/* Through-line: one path down the full page height; orange tip = the present beat (A3). */}
      <svg aria-hidden className="pointer-events-none absolute inset-0 z-0 h-full w-full" viewBox="0 0 100 1000" preserveAspectRatio="none">
        <motion.path d="M50 0 C 20 150, 80 300, 50 450 S 20 750, 50 1000" fill="none"
          stroke="var(--accent)" strokeWidth={2} vectorEffect="non-scaling-stroke"
          style={still ? { pathLength: 1 } : { pathLength: draw }} />
      </svg>
      {children}
    </motion.div>
  );
}

// Triggered-once chapter reveal (R8, R9). Transform dropped under reduced motion, opacity kept.
export function Reveal({ children }: { children: ReactNode }) {
  const still = useStill();
  return (
    <motion.div initial={{ y: 24 }} whileInView={{ y: 0 }}
      viewport={{ once: true, amount: 0.4 }} transition={still ? { duration: 0 } : { duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
      {children}
    </motion.div>
  );
}
```

Reduced motion: the recipe reads it through a hydration-safe hook (`useStill`), never motion's `useReducedMotion`, which differs between the server render and the browser, so any `initial` value or markup that branches on it causes hydration error #418 for reduced-motion visitors (motion.md "Reduced motion and the 5 second rule", item 1). On a site, call the hook once and share it through context, and give every loop a rest target (motion.md "Reduced motion and the 5 second rule", items 1 to 3). Notes: wrap the app in `<MotionConfig reducedMotion="user">` as a safety net for `animate` and `whileInView` transforms, but scroll-linked transforms (`style={{ y: useTransform(...) }}`) are not covered by it and must branch on the hook as above. For a chapter-scoped effect (a pinned scene), use `useScroll({ target: ref, offset: ['start start', 'end end'] })` on a tall wrapper with a `sticky top-0 h-[100dvh]` child (11-mobile: never `h-screen`). Confirm with verify-site's colour sampling that the function form of `useTransform` re-reads the ref on every scroll update without a re-render.

### 6.2 GSAP with ScrollTrigger

Verified against the GSAP docs (ScrollTrigger `scrub`, `pin`, timeline with `scrollTrigger`, `gsap.matchMedia()` with a reduced-motion condition) and the `@gsap/react` README (`useGSAP` with `scope`, automatic revert). DrawSVGPlugin ships in the public `gsap` package since 3.13.

```tsx
'use client';
import { useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { useGSAP } from '@gsap/react';
gsap.registerPlugin(useGSAP, ScrollTrigger, DrawSVGPlugin);

export function StoryPage({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const el = root.current!;
    const chapters = gsap.utils.toArray<HTMLElement>('[data-chapter]');
    gsap.set(el, { '--story-bg': chapters[0].dataset.bg, '--story-ink': chapters[0].dataset.ink });

    // Backdrop handovers for everyone (colour is not motion). 60vh blend: top 80% to top 20%.
    chapters.slice(1).forEach((c, i) => {
      gsap.fromTo(el,
        { '--story-bg': chapters[i].dataset.bg, '--story-ink': chapters[i].dataset.ink },
        { '--story-bg': c.dataset.bg, '--story-ink': c.dataset.ink, ease: 'none', immediateRender: false,
          scrollTrigger: { trigger: c, start: 'top 80%', end: 'top 20%', scrub: true } });
    });

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // One page-spanning timeline for the through-line.
      gsap.timeline({ scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.6 } })
        .from('.thread path', { drawSVG: '0%', ease: 'none' });
      // One pinned scene (R8): 150vh pin, steps scrubbed.
      gsap.timeline({ scrollTrigger: { trigger: '.scene', pin: true, start: 'top top', end: '+=150%', scrub: 0.6 } })
        .from('.scene .beat', { yPercent: 20, stagger: 0.3, ease: 'power2.out' }); // never from opacity 0 (R3d)
      // Triggered-once reveals.
      gsap.utils.toArray<HTMLElement>('.reveal').forEach((r) =>
        gsap.from(r, { y: 24, duration: 0.6, ease: 'expo.out', // y only: text starts visible (R3d)
          scrollTrigger: { trigger: r, start: 'top 85%', once: true } }));
    });
    mm.add('(prefers-reduced-motion: reduce)', () => {
      gsap.set('.thread path', { drawSVG: '100%' }); // through-line shown complete, nothing pins or moves
    });
  }, { scope: root });

  return (
    <div ref={root} className="relative bg-(--story-bg) text-(--story-ink)">
      <svg aria-hidden className="thread pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 1000" preserveAspectRatio="none">
        <path d="M50 0 C 20 150, 80 300, 50 450 S 20 750, 50 1000" fill="none" stroke="var(--accent)" strokeWidth={2} vectorEffect="non-scaling-stroke" />
      </svg>
      {children}
    </div>
  );
}
```

Notes: `fromTo` with `immediateRender: false` is used because several scrubbed tweens animate the same variables; plain `.to` tweens would record stale start values. Put the backdrop on a wrapper (or a fixed layer) and keep sections transparent. If Lenis is added, drive it from `gsap.ticker` and skip it entirely under reduced motion. Confirm the CSS-variable colour tweening on the wrapper with verify-site's colour sampling (GSAP documents tweening CSS variables).

### 6.3 CSS-only fallback (no library)

For a decorative effect, Chrome's guide recommends native `animation-timeline: view()` inside `@supports ((animation-timeline: scroll()) and (animation-range: 0% 100%))` with no polyfill, and `@media (prefers-reduced-motion: reduce)` forcing full opacity and no transform.

---

## 7. Reviewer checklist: "this reads as one continuous story"

Run the commands in verify-site gate 3 against the built page: `measure.mjs` once normally and once with `REDUCE=1`, both writing to `docs/verify/continuity`, then `analyze.mjs` and `checks.mjs` on that folder. Each item is pass or fail.

| # | Check | Pass when | Source field |
|---|---|---|---|
| 1 | Colour families | at most 3 long-run backdrop colours; the base covers at least 60% of page height | `edgesLeft.longRunColours`, strip run lengths |
| 2 | Handover rate | boundaries per viewport at most 0.4 (one per 2.5 viewports), image edges excluded by eye from the shots | `edgesLeft.boundaries` / `viewports` |
| 3 | Blend distance | every backdrop handover gap is 270 to 900 px at 900 px viewport; hard edges (gap at most 12 px) at most 2 and each one sits inside a mask or pin transition | `boundaries[].gapPx`, `kind` |
| 4 | No boxed sections | no section element with its own opaque background spanning at least 90% width and 50 vh height that differs from the backdrop, except the at most 2 accent bands | DOM query in review |
| 4b | No empty runway (measured at 375, 640, 768, 1024 and 1440, counting only what is visible: an element at opacity 0 or not yet revealed counts as empty) | every half-viewport step has at least 20% of the viewport covered by content or a moving element; no blank run of 40 vh or more; section padding at most 160px at 640 and wider, 96px below 640, the first section measured below the fixed header; the through-line itself (`[data-through-line]`) does not count as content | screenshots per step, DOM boxes |
| 5 | Ink follows backdrop | no text in the middle 30% of a light-dark blend (R3c); text on each side at least 4.5:1 against the backdrop at its own position | sample `--story-ink` and `--story-bg` at 3 points |
| 6 | Through-line | one non-header element (fixed, sticky, or a page-height SVG) visible on at least 70% of steps and visibly changed at every chapter | `persistentAcross`, shots |
| 7 | Alive screens | at least 85% of steps alive; never 2 consecutive dead steps | `distinctMovingPerStep`, `pixels.motionArea` |
| 8 | Density band | median distinct moving per step 2 to 6 (scroll-linked and triggered motion, R8); no endless loop on screen (motion.md "Reduced motion and the 5 second rule", item 3); stagger groups at most 12 | `<slug>.json` steps |
| 9 | Still-frame calm (ceiling enforced, floor advisory) | at most 15% on every step, measured outside the box of the page's one video or `[data-showcase]` element, and nothing moving beside body copy; the 0.2% floor is advisory and reported, not a fail, because drawing-led pages that pass items 7 and 8 often miss it, and those items already prove the page is alive; 0 moving elements inside or beside body copy | `pixels.motionArea`, shots |
| 10 | Attention colour | accent visible on at least 80% of steps, at most 10% of pixels on any step, one beat per chapter, largest accent area is the arrival object just before the final CTA, with the button kept in the button system (rule A5 in section 5, colour.md 6c) | pixel count of the accent hue in `shots/*` |
| 11 | Timing | entrance durations 150 to 1400 ms, median 400 to 700 ms; settling cycles (finite, more than one iteration) are not entrances and must finish within 5 s; no `linear` easing on triggered reveals | `waapiDurationsMs`, `waapiEasings`, code review for GSAP |
| 12 | Reduced motion | with `reduce`: 0 animated transitions between steps (state jumps of the through-line and active-step markers are allowed), all text opacity 1, through-line rendered complete, colour handovers still present | reduced run `<slug>-reduced.json` |
| 13 | Performance | CLS under 0.1; p95 frame time at most 20 ms during scripted scroll; only transform, opacity, colour and stroke properties animate | verify-site performance run |

Measurement notes: gutter samples skip any `[data-through-line]` box narrower than a quarter of the viewport, and backdrop runs tolerate fine texture such as brick (25-sample median, run breaks at a 16 step or a 40 drift within 40 px); item 11 judges entrances only (opacity, transform, translate, scale, rotate, clip-path, stroke-dashoffset), sampled about 50 ms, 300 ms and 1.1 s after each scroll, and reports colour, background, border and shadow feedback apart (band 150 to 300 ms, fails outside 100 to 400).

A page that fails 1 to 4 reads as stacked boxes. A page that fails 6, 7 or 10 reads as a static page with no story.

---

## 8. Reproduce

```sh
# once per site, one run at a time
node <plugin>/skills/verify-site/scripts/continuity/measure.mjs <slug> <url> <out-dir>
node <plugin>/skills/verify-site/scripts/continuity/analyze.mjs <out-dir>   # writes <out-dir>/summary.json, prints per-site lines
```

The density table in 2.3 comes from a one-off node one-liner over the `<slug>.json` files: alive = `distinct > 0 || motionArea > 0.005`; median and max of `ambientMoving.distinct + changedSinceLastStep.distinct`.

Script notes: measure.mjs takes `REDUCE=1`, an output folder and MAX_STEPS from the page height, tracks fixed and sticky layers and masks the page's video or `[data-showcase]`; analyze.mjs smooths grain, reads both gutters and warns when it finds nothing; `checks.mjs` prints the 13 items as PASS, FAIL or MANUAL.

Known limits: measure.mjs takes one frame pair per step (a median of 3 would be steadier), and parallel runs on one machine give false "dead" steps, so run them one at a time. The numbers come from desktop runs only; a baseline from your own built pages (backdrop colours, alive share, through-line presence) and mobile (390 x 844) runs would sharpen them.


## Spatial blends
If two backdrops differ by more than 0.4 in L, do not blend over time (a time-based blend turns the whole viewport mid-grey). Paint one page-height gradient and run each handover only behind a full-width visual marked `data-blend`. For a fixed, scroll-linked backdrop, sample its computed colour every 30px of scroll instead of the gutter strip.

GSAP notes: useGSAP's scope also scopes `gsap.utils.toArray` selector strings, so a component that watches sections outside itself uses `document.querySelectorAll`; triggers created before a pinned section get `refreshPriority: -1`.

---

## 9. Sources

Docs and standards
- Chrome for Developers, scrollytelling with scroll-driven animations: https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/scrollytelling
- web.dev, New to the web platform in October 2026 (Firefox 159, scroll-driven animations Baseline): https://web.dev/blog/web-platform-10-2026
- Motion, React scroll animations: https://motion.dev/docs/react-scroll-animations
- Motion, useScroll: https://motion.dev/docs/react-use-scroll
- Motion, SVG animation (pathLength): https://motion.dev/docs/react-svg-animation
- Motion, accessibility (reducedMotion="user"): https://motion.dev/docs/react-accessibility
- Motion, useReducedMotion: https://motion.dev/docs/react-use-reduced-motion
- GSAP, ScrollTrigger: https://gsap.com/docs/v3/Plugins/ScrollTrigger/
- GSAP, gsap.matchMedia(): https://gsap.com/docs/v3/GSAP/gsap.matchMedia()/
- GSAP 3.13 release, all plugins free: https://gsap.com/blog/3-13/
- @gsap/react README (useGSAP): https://github.com/greensock/react/blob/main/README.md
- Tailwind CSS, background-color with a CSS variable: https://tailwindcss.com/docs/background-color
- W3C, Understanding SC 2.3.3 Animation from Interactions: https://w3c.github.io/wcag/understanding/animation-from-interactions
- W3C technique C39, prefers-reduced-motion: https://w3.org/WAI/WCAG22/Techniques/css/C39
- WebKit, Responsive Design for Motion: https://webkit.org/blog/7551/responsive-design-for-motion/
- web.dev, animations guide: https://web.dev/articles/animations-guide
- NN/g, animation duration: https://www.nngroup.com/articles/animation-duration/

Tutorials and showcases
- Codrops, Consecutive Scroll Animations with One Element (Nov 2024): https://tympanus.net/codrops/2024/11/20/consecutive-scroll-animations-with-one-element
- Codrops, Sticky Grid Scroll (Mar 2026): https://tympanus.net/codrops/2026/03/02/sticky-grid-scroll-building-a-scroll-driven-animated-grid/
- Codrops, SVG Mask Transitions on Scroll (Mar 2026): https://tympanus.net/codrops/2026/03/11/svg-mask-transitions-on-scroll-with-gsap-and-scrolltrigger/
- Codrops, Creating Scroll-Driven SVG Map Animations with GSAP (May 2026): https://tympanus.net/codrops/2026/05/21/creating-scroll-driven-svg-map-animations-with-gsap
- Codrops, A Practical Introduction to Scroll-Driven Animations (Jan 2024): https://tympanus.net/codrops/2024/01/17/a-practical-introduction-to-scroll-driven-animations-with-css-scroll-and-view
- CodyHouse, immersive section transition: https://codyhouse.co/tutorials/immersive-section-transition-effect
- Awwwards, One Page collection: https://www.awwwards.com/awwwards/collections/one-page/
- Awwwards, SOM Site of the Day (4 Apr 2026): https://www.awwwards.com/sites/som
- GSAP showcase: https://www.gsap.com/showcase/

Opinion (used only for the restraint argument and the 60-30-10 heuristic)
- Framer community, premium builds: https://www.framer.com/community/posts/Ff8q3qrqVbGUokfDfE8awc/
- The New Stack, motion design gimmick or mission critical: https://thenewstack.io/motion-design-frontend-gimmick-or-mission-critical/
- htmlburger, website animation that improves UX: https://htmlburger.com/blog/website-animation-that-improves-ux/
- freeCodeCamp, the 60-30-10 rule: https://www.freecodecamp.org/news/the-60-30-10-rule-in-design/

Measured sites
- https://www.apple.com/airpods-max/, https://www.cosmos.so/, https://www.drinksom.eu/, https://www.igloo.inc/, https://linear.app/, https://meadlight.com/en, https://www.rejouice.com/, https://www.runway.com/, https://stripe.com/, https://www.vaayu.tech/

The Codrops and CodyHouse entries are described from their published summaries.
