# Motion

## Pick one engine per site
Named in DNA.md. Mixing libraries gives mismatched timing and easing and loads several runtimes. One exception is allowed for the signature piece.

| Engine | Good for | Notes |
|---|---|---|
| Motion (the `motion` package) | Component-level animation in React, layout transitions, gestures | Already used by Aceternity and Magic UI components |
| GSAP with ScrollTrigger | Scroll-driven sequences, pinning, scrubbing, timelines, text splitting | Free for commercial sites under GSAP's standard licence, proprietary, not open source. Pin the version |
| CSS only (transitions, keyframes, scroll-driven animations) | Light sites, hover and reveal effects with no runtime | Check browser support before relying on scroll-driven CSS |
| Lenis | Smooth scrolling under a GSAP or CSS site | Optional. Test Safari and test with reduced motion |
| three.js with React Three Fiber | 3D signature pieces | Use the version pins in the setup reference. Always ship a fallback |

Vary the lead engine from site to site (check the ledger). It is one of the cheapest ways to make sites feel different.

## Rules
- Animate transform and opacity only. Never animate a CSS variable that many elements read in their background: it repaints everything; move one overlay by transform instead.
- On a static export, never start the hero headline or lede at opacity 0: animate transform only.
- Respect `prefers-reduced-motion` everywhere, by the section "Reduced motion and the 5 second rule" below.
- One orchestrated entrance at most. Everything else needs a job: guide attention, show cause and effect, or carry a story beat.
- Durations and easing come from the motion character in DNA.md. Define them once as tokens and reuse.
- After images and fonts load, refresh scroll positions (ScrollTrigger refresh), or pinned sections drift.
- Next.js view transitions are still experimental. Do not ship them to production.
- Nothing advances on its own against the concept. Anything that moves by itself fits the concept and settles within 5 s; when the concept is the visitor's control, nothing auto-advances (an auto-advancing carousel also fights its own live region).
- A label on a rotating or orbiting widget must fit at every angle: sample the rotation over time, compute the radius and scale ceiling from the worst-case extent, and shrink the orbit radius to grow the icons at the same footprint.
- To draw a dashed or stitched SVG line, animate a solid path inside a mask over the dashed path. Animating `pathLength` on the dashed path drives stroke-dasharray and erases the dash pattern.
- A dashed or drawn path that skips its animation under reduced motion keeps the dash style of the first render and shows as a dot: remount it (a `key` that changes with the motion state) when motion is off.
- Never set `initial={false}` on a motion element whose `animate` is a repeating keyframe array: it skips the first animation and the loop never moves. Key the element if the loop must restart.
- Never animate `height: auto` on a section with motion: it restores scrollY mid-scroll and anchor or rail links stop part way. Collapse with `grid-template-rows` from `0fr` to `1fr`.

## Reduced motion and the 5 second rule
Writing a loop as `animate={still ? undefined : loop}` keeps it moving under reduced motion: removing `animate` does not stop an animation motion has already started, and a reduced-motion value read after the first paint arrives too late. On every site:
1. One playback source: a hydration-safe hook (start `still = false` on the server, read `prefers-reduced-motion` in an effect) shared through context. Never use motion's `useReducedMotion` for anything that changes markup: on a static export it returns a different value on the server render than in the browser, which gives a hydration mismatch and a flash of the wrong state. Keep it only for animation values.
2. Every loop gets an explicit rest target, `animate={still ? REST : LOOP}` with `transition={still ? { duration: 0 } : loopTransition}`, or is driven by `useAnimate` and stopped with `.stop()`. CSS loops use `animation-play-state: paused` under `@media (prefers-reduced-motion: reduce)`.
3. No floating or page-wide Pause motion control: it reads as a widget, not the brand. WCAG 2.2.2 is met by design instead: anything that moves on its own follows scroll or the visitor's input, or settles within 5 s and stays at rest, or is the site's one video, whose small pause control sits inside its own frame (imagery.md 7.3). Reduced motion stops everything. When a loop is made to settle, give that screen its life back through scroll: the through-line drawing or travelling, depth layers at different scroll speeds, a pinned scene stepping, paths and counters scrubbed to scroll (continuity R8); otherwise the page fails continuity R6 and continuity.md section 7, items 7 and 8.
4. Triggered sequences (staged reveals, typed readings, counters) that start under reduced motion jump to their end state; GSAP `repeat: -1` tweens, marquee or curved-loop components and videos register with the same playback source.
5. Proof: `<plugin>/skills/verify-site/scripts/pause-check.mjs <url> [--video <selector>]` shows every section still 5 s after it enters view (the one video excepted, and it must hold its own pause button) and still under reduced motion, and finds no page-wide pause control.

## Scroll film (clip to frames to canvas)
See scroll-film-and-3d.md (film clips) and video-styles.md M1 (a 40 to 80 frame image sequence for one object).

## Performance budget (measure, do not assume)
Core Web Vitals "good" thresholds at the 75th percentile: LCP 2.5 s or less, INP 200 ms or less, CLS 0.1 or less. Run Lighthouse on the built site at mobile settings and record the numbers in the report. Heavy motion that fails these on a mid-range phone gets simplified, not shipped.
