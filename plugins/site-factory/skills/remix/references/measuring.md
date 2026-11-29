# Measuring a reference site

Run these in the browser tool's JavaScript console on the live page. They read what any visitor's browser already receives. They do not download or reuse the site's code. Numbers go into REFERENCES.md. Sample at 1440 and at 375.

## Type, colour and layout
```js
const pick = (sel) => { const el = document.querySelector(sel); if (!el) return null;
  const s = getComputedStyle(el); return { sel, font: s.fontFamily, size: s.fontSize, weight: s.fontWeight,
  line: s.lineHeight, tracking: s.letterSpacing, color: s.color, bg: s.backgroundColor }; };
["h1","h2","h3","p","a","button","nav","body"].map(pick);
```
```js
// Container width and vertical rhythm of the main sections
[...document.querySelectorAll("main section, main > div, section")].slice(0, 12).map((el) => {
  const r = el.getBoundingClientRect(), s = getComputedStyle(el);
  return { h: Math.round(r.height), w: Math.round(r.width), padTop: s.paddingTop, padBottom: s.paddingBottom, bg: s.backgroundColor };
});
```
```js
// Radius, border and shadow language of cards and buttons
[...document.querySelectorAll("button, a[class*=btn], [class*=card]")].slice(0, 10).map((el) => {
  const s = getComputedStyle(el); return { tag: el.tagName, radius: s.borderRadius, border: s.border, shadow: s.boxShadow, pad: s.padding };
});
```
Note the ratio between the largest and smallest type size. That ratio, not the font, is usually what makes the page feel the way it does.

## Which libraries drive the motion
```js
({ gsap: !!window.gsap, scrollTrigger: !!window.ScrollTrigger, lenis: !!window.Lenis || !!document.querySelector(".lenis"),
   three: !!window.THREE, canvases: document.querySelectorAll("canvas").length,
   webgl: [...document.querySelectorAll("canvas")].some((c) => { try { return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; } }),
   framer: !!document.querySelector("[data-framer-name]"), video: document.querySelectorAll("video").length });
```
Bundled sites often hide these globals. A false result means "not visible", not "not used". Canvas and video counts are reliable.

## Running animations and transitions
```js
document.getAnimations().slice(0, 40).map((a) => { const t = a.effect && a.effect.getComputedTiming();
  return { name: a.animationName || a.transitionProperty || a.id, el: a.effect && a.effect.target && a.effect.target.tagName,
           duration: t && t.duration, delay: t && t.delay, easing: t && t.easing, iterations: t && t.iterations }; });
```
```js
// Declared transitions on interactive elements
[...document.querySelectorAll("a, button, [class*=card]")].slice(0, 15).map((el) => {
  const s = getComputedStyle(el); return { tag: el.tagName, prop: s.transitionProperty, dur: s.transitionDuration, ease: s.transitionTimingFunction };
});
```

## Scroll behaviour
Scroll in steps and record a chosen element each time. This shows what pins, what scrubs and how fast.
```js
const el = document.querySelector("SELECTOR_OF_INTEREST"); const out = []; const max = document.documentElement.scrollHeight - innerHeight;
for (let i = 0; i <= 20; i++) { window.scrollTo(0, (max * i) / 20); await new Promise((r) => setTimeout(r, 350));
  const r = el.getBoundingClientRect(), s = getComputedStyle(el);
  out.push({ pct: i * 5, top: Math.round(r.top), opacity: s.opacity, transform: s.transform }); }
out;
```
- `top` staying constant across several steps means the element is pinned for that stretch. Count the steps to get the pin length.
- A transform or opacity that changes steadily with scroll is a scrub. One that jumps is a triggered animation.
- Compare total page height to the number of sections to judge pacing.

## Hover and press states
Hover with real pointer moves from Playwright (`page.mouse.move` or `locator.hover()`), never dispatched events: the method is in verify-site references/10-verification.md. Read computed styles before and after, and take a screenshot. Say in the report that real hover feel was not verified.

## What to write down per reference
1. The pattern in one sentence.
2. The numbers: sizes, ratios, colours, durations, easing, pin length.
3. Why it works for their audience.
4. The layer it will fill on this site and how it will be rebuilt.
5. What must change so it serves this site's concept.

## Rules for measuring
- **Consent and newsletter layers:** wait 8 s, then hide (never accept) only elements that are fixed or sticky, taller than 80px, and whose text mentions cookies, consent or newsletters. Never hide by class-name words, which theme wrappers also carry: a broad `[class*=consent]` hider can blank whole pages. Read every screenshot: a blank shot means the hider or a loader, not the site.
- **Trace one component, not the page:** find each chosen component by its visible text and probe that element and its children after load (about 30 samples). Skip elements with a fixed ancestor or `visibility: hidden`: generic selectors match hidden menus and consent layers, and a sampler that walks hundreds of elements is starved on heavy pages.
- **Locating a component:** use an exact heading copied from the saved References data, then climb to a container of a minimum height; select by role and geometry (on screen, width, computed style), not by text alone; reject matches with x below 0 or display none, and print the matched tag.
- **Menus that hover cannot open headlessly:** read the hidden DOM (headings, items, computed type) and record that the open state was not seen.
- **Saving third-party text:** replace em-dash characters before saving it to the repo.
- **From an agent shell:** keep each measuring snippet in its own file and pass the path; avoid shell parameter expansion in long commands.
- **Real timestamps:** record every sample's time with `performance.now()` inside the page; never assume the polling interval, because each evaluate round trip takes longer than the interval.
- **WebGL or pinned pages:** run the scroll sampler as one in-page loop (a single evaluate) with a watchdog that writes partial data, not one evaluate per step.
- **Iframes:** if the design sits in an iframe, measure `page.frames()` content or open the frame URL; if it cannot be read, say the numbers come from the screenshot.

## Limits to state
Headless browsers often cannot render WebGL. Cursor-driven effects and touch gestures cannot be judged from scripts. Sites may serve different layouts by region or device. Say what was not measured.
