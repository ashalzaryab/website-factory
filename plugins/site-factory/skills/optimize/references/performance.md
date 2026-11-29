# Performance (optimize Phase 1)

Sources: web.dev Core Web Vitals pages and the Next.js 16.4.6 docs shipped in `node_modules/next/dist/docs`, read 2026-11-28. Re-read the docs for the site's pinned Next version through Context7 before editing; the docs win over this file.

## 0. What the numbers mean
- Google's "good" Core Web Vitals are field numbers at the 75th percentile: LCP 2.5 s, INP 200 ms, CLS 0.1, mobile and desktop separately.
- A Lighthouse run is lab data. It gives TBT, which is a lab proxy for INP and is not a Core Web Vital. Never write "passes Core Web Vitals" from a lab run; write "lab budgets pass".
- A new site has no field data until enough Chrome users visit. The lab budgets (SKILL.md Phase 1) sit below the field thresholds (LCP at 80%, CLS at half) to leave headroom.
- Budgets are read as the median of 5 mobile runs (lhci `aggregationMethod: "median"`). TBT varies widely between runs of the same code on the headless shell (single runs of identical code can differ by more than 10x, for example 141 ms and 4,573 ms TBT), so the summary script prints each route's TBT spread; a route whose max/min is over 3 is re-run on a quiet machine before its TBT is judged (measurement.md section 2, Notes). TBT stays a lab proxy and the 200 ms budget stays. The headless shell renders WebGL in software, so a TBT over budget on a WebGL page is confirmed with a second method (a long-task sum at the same CPU slowdown, verify-site gate 4) before it counts.
- The script budget is 260 KB transferred per route, a starting value to recalibrate on your first approved site. A site over 260 KB works through Phase 1; the owner may set a different budget in DNA.md with a reason.

## 1. The LCP element, per route
Read it from the summary script (measurement.md section 3). Then:
- **An image:** `next/image` with `fetchPriority="high"` and `loading="eager"`, a correct `sizes`, real `width` and `height` (or `fill` inside a box with a set aspect ratio), never lazy, never a CSS background.
  Not `priority`: it is deprecated in Next 16 in favour of `preload`, and the docs prefer `loading="eager"` or `fetchPriority="high"` over `preload` in most cases. Do not combine `preload` with `loading` or `fetchPriority`, and do not use `preload` when the LCP image changes with the viewport. A light and dark pair uses `fetchPriority="high"` only, so both are not forced to load.
- **Formats:** AVIF is not on by default. Server-hosted sites set `images.formats: ["image/avif", "image/webp"]` (first match of the Accept header wins) and list every `quality` used in `images.qualities` (default `[75]`; other values are coerced to the closest allowed one).
- **Static export:** the default image loader does not run under `output: "export"`. Use `unoptimized` with files pre-sized and pre-encoded to AVIF or WebP at the widths `sizes` asks for (a `<picture>` through `getImageProps()` when art direction is needed), or a custom `loaderFile` pointing at the host's image service. Record which in OPTIMIZE.md.
  Under static export next/image cannot do the AVIF/WebP conversion itself.
- **Text:** the font rules in section 2 decide it.
- **LCP far behind first paint (an element that paints only after JavaScript runs).** Sign: a small, early, high-priority image (or a headline) shows an LCP of 3.0 to 3.5 s while text-LCP routes on the same site sit near 0.75 s, and the summary line shows most of the time as `elementRenderDelay` rather than load time. Lighthouse's simulated LCP counts the moment the element is painted visible, and on a throttled mobile CPU that waits for the JavaScript that reveals it.
  - Likely causes: the LCP element starts hidden by a JS entrance (initial `opacity: 0`, a `transform` that keeps it off-screen or scaled to 0, `visibility: hidden`, a clip or mask that opens on mount); it is rendered inside a client component that only renders it after hydration or after a state change (a `mounted` flag, `useEffect`, a carousel or theme switch choosing the image on the client); or a dynamic import with `ssr: false` wraps it.
  - Find it, per route: the summary script prints the LCP element selector and its subparts for the median run (measurement.md section 3); open that route's report (`.lighthouseci/reports/*.report.html`) at "LCP breakdown" to see the element and its render delay. Then confirm in the served build: `curl -s <url> | grep -o '<img[^>]*<distinctive part of src>[^>]*>'` shows whether the tag is in the server HTML, and read the element's initial `style` and classes there (an `opacity:0` or a hidden transform in the server HTML is the cause). Search the component for the entrance (`initial={{ opacity: 0`, `gsap.from(`, `autoAlpha`, `opacity-0`).
  - Fixes, in this order: render the element in the server HTML (a server component or a server-rendered child of the client component, never behind `mounted`, `useEffect` or `ssr: false`); never animate its opacity from 0 or start it off-screen (an entrance on the LCP element may only move or scale from a visible state, or animate the things around it); `fetchPriority="high"` (the image rule above); real `width` and `height` or a sized box so it paints at its final size. Re-measure: the render delay must drop and the route's LCP must move toward the text-LCP routes.
  - Design trade-off: when the fix changes what the visitor sees (the hero entrance DNA.md describes loses its fade, the reveal order changes, a signature piece behaves differently), **STOP** and show the owner both LCP numbers (with and without the entrance) and the visual difference, per SKILL.md Phase 1 (never remove or visually degrade a signature piece to hit a number). Change nothing visible without the owner's answer.
- The hero image above the fold stays under 120 KB; no image anywhere over 200 KB.

## 2. Fonts
- `next/font` only (`next/font/google` downloads and self-hosts at build; `next/font/local` for supplied files). No `<link>` to a font CDN.
- At most the families in DNA.md, each loader called once in one fonts file and imported where needed.
- Only the weights used: grep the CSS and components for every `font-weight` and Tailwind `font-*` class, list the weights, and load only those (a variable font with a range is one file).
- `subsets` set on Google fonts (a missing subset with preload on gives a warning). `display` defaults to `"swap"` and `adjustFontFallback` to a size-adjusted fallback; leave both on unless DNA.md says otherwise.
- Preload scope follows where the loader is called: root layout means every route.

## 3. Images
- Every image through `next/image` with `width` and `height`, or `fill` plus an aspect-ratio box. Below-the-fold images keep the default `loading="lazy"`.
- No layout shift: measure CLS per section (scroll each section into view in Playwright with a `PerformanceObserver` on `layout-shift`, record the sum per section), before and after.
- Video: poster image sized like the box, `preload="none"` or `"metadata"` below the fold, file at most 2 times its display width (verify-site gate 3 imagery rule).

## 4. Client JavaScript
- Move every `"use client"` boundary as low as it will go. A component that only lays out or shows text becomes a server component. List each remaining client file in OPTIMIZE.md with the reason (state, effect, browser API, event handler).
- Heavy client pieces (three.js and @react-three/fiber, particles, the Rive mascot, the chat widget, maps, video players) load with `next/dynamic` and `{ ssr: false }` from a client component, and mount only on visibility (IntersectionObserver) or first interaction, behind a static poster or facade with the same dimensions so nothing shifts.
- The mascot follows build-site chat-and-mascot.md PART A (MascotStatic until mounted; never load the .riv under reduced motion). The chat widget mounts its launcher only; the panel and `@ai-sdk/react` load on first open. Both are measured inside the TBT budget.
- Check the result in `npx next analyze --output`: the module must leave the route's initial client graph.

## 5. Third parties
- `next/script` with `strategy="lazyOnload"` (chat widgets, social embeds) or `"afterInteractive"` (analytics). `beforeInteractive` only for a consent manager or bot detector, and only in the root layout.
  Not `worker`: that strategy is experimental, needs Partytown, and does not work in the App Router.
- Analytics after load. No tag manager unless the client names a need for one.
- Embeds (maps, video, calendars, booking widgets) behind click-to-load facades: a static image of the embed's size and a button; the iframe is created on click.
- Every origin in the third-party inventory is either kept with a reason or removed (secure gate 13 re-run).

## 6. Motion
- Animate `transform` and `opacity` only. No scroll listeners that read layout (`getBoundingClientRect`, `offsetTop`) per frame; use IntersectionObserver or the motion engine's scroll API.
- The one motion engine from DNA.md, imported by named modules so it tree-shakes, with plugins registered once; take the engine's size-reduction pattern from its own docs through Context7 at the pinned version, and confirm the drop in `next analyze`. Swapping the engine is an architecture change: STOP.

## 7. Delivery
- Hashed static assets (`/_next/static/...`, statically imported images) are served `public, max-age=31536000, immutable`; Next sets this on server hosts, a static host sets it in its headers file. Check with `curl -sI` on one chunk.
- HTML from the CDN edge (static export, or prerendered routes on a server host).
- Server routes (forms, chat) run in the region nearest the client's customers; the region is recorded in OWNERSHIP.md.

## 8. Not in this phase (STOP if a budget needs one)
`cacheComponents: true`, `reactCompiler: true` (both top-level options in Next 16), a Next.js major change, Speculation Rules, a service worker, a motion engine swap. Show the owner the failing number and what the change would cost.

## 9. Recording
Each group of changes gets one OPTIMIZE.md row: what changed, the files, the metric before and after (median of 5, with the TBT spread), the commit. A change whose number did not move is reverted unless it fixes a correctness defect, and the row says so.
