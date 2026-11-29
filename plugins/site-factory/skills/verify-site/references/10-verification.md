## 10. The verification playbook (browser automation)

Nothing is done until it renders. The methodology, with a headless browser CLI (any equivalent works: the primitives are goto, js eval, screenshot, viewport):

**Screenshots: use `<plugin>/skills/verify-site/scripts/shot.mjs`** (viewport, `--full` page, `--selector` for one element, `--clip x,y,w,h` to crop, `--scroll`, `--reduce`, `--dark`), run by path from the site folder. Never install an image library (PIL, ImageMagick) to crop or join pictures, and never write a throwaway `node -e` browser script for a plain screenshot: a missing library stops the session, and an improvised script measures differently each time.

**Full-page sweep.** `viewport 1440x900`, goto, wait for hydration (~10s on heavy pages), read `document.body.scrollHeight`, then `window.scrollTo({top: i*880, behavior:'instant'})` in steps, settle ~1.5s, screenshot each step, READ every screenshot. Repeat per theme (toggle `document.documentElement.classList`) and per viewport (`viewport 375x812`). A 16000px page is ~19 desktop screens; a 23000px mobile page is about 29 screens at 800px steps.

**Scroll to a specific section**: `document.querySelector('#id').scrollIntoView({block:'center'})` or find headings by text: `[...document.querySelectorAll('h2')].find(x=>x.textContent.includes('...'))`.

**Measure, do not eyeball**: heights `[...document.querySelectorAll(sel)].map(e=>Math.round(e.getBoundingClientRect().height))`; centering by comparing center x of child vs parent; clipping by unioning child rects against the container rect (spareTop/spareBot).

**Sample animated geometry over time**: for rotating/orbiting widgets, take the clipping measurement 5-6 times a few seconds apart and use the worst case. One frame proves nothing.

**Drive hover states with real pointer moves**: `page.mouse.move(x, y)` or `locator.hover()` in Playwright, then screenshot on/off states and read computed styles before and after; `.click()` opens Radix menus. Never dispatch synthetic events (`el.dispatchEvent(new MouseEvent(...))`): they do not fire React's pointer handlers or CSS :hover. To prove a hover animation moves, hover with the real pointer and sample the element's inline style over time; a hidden browser pane throttles animation frames (about 1 per 300 ms), so if the pane is hidden, report peak values and feel as unverified. This is the one hover method; other files point here.

**Mobile-only states**: open the phone menu and screenshot it (link colours often fail contrast here); check any section whose desktop layout is compressed or re-stacked on a phone; check horizontal scroll with verify-site gate 2's measure (in an `isMobile: true` context, `scrollWidth <= W` and `innerWidth === W`, with every element past W listed).

**Console triage**: read the console log; classify before reacting. WebGL context failures in a headless browser are environmental, not page bugs. Hydration warnings and 404s are real.

**Know the environment limits, and say them in the report**: headless browsers commonly have NO WebGL (probe: `canvas.getContext('webgl')`), so globes and shader components render blank; view-transition feel, real hover, touch gestures, and GPU cost are owner-verify items. Screenshots occasionally return stale frames or the wrong scroll position: re-shoot with explicit `scrollTo` + longer settle before concluding anything. Scroll with `behavior: "instant"` when measuring: under `scroll-behavior: smooth` on html, samples land mid-scroll and jump irregularly. A running `next start` keeps serving the previous build: restart the server after every build before any screenshot or measurement. A contact sheet of images loaded from `file://` into an `about:blank` page renders blank: build contact sheets with sharp, or serve the folder over a local HTTP server and use `shot.mjs`. A security warning about a script tag inside a code snippet shown to the visitor is not a loaded script: judge by whether the page loads it.

**Regression habit**: after every fix, re-run the specific measurement that defined the bug (the two heights, the spare margins, the button width) rather than just looking again.

## Running Lighthouse and Chrome without disturbing the owner
On a Mac, launching a full Chrome app bundle (Google Chrome for Testing.app, or the owner's Chrome) flashes a Chrome icon in the Dock on every run, even headless. Point Lighthouse at the Playwright headless shell binary (installed by `<plugin>/scripts/setup.mjs`) with `--chrome-flags="--headless=new"`. `node <plugin>/scripts/lighthouse.mjs <url>` does both. Never open a URL with `open`: it uses the owner's own browser.

## Headless measuring notes
- Scroll with wheel ticks rather than large `scrollIntoView` jumps: the headless shell produced frames up to 1.7 s long after a jump. Compositor CSS animations may not advance between evaluate calls, so read their speed from the computed duration.
- On pages with a WebGL canvas, full-page screenshots can fail; stitch viewport shots with overlap instead (a stitch without overlap gave false fails).
- Before a full-page screenshot on a page with sticky elements, scroll back to 0 and wait, or the sticky element is drawn mid-page.
- Measure control size with offsetHeight, not getBoundingClientRect, when an ancestor may be scaled.
- `illustrations-alive.mjs` sizes a drawing by its own unrotated size and skips `[data-decorative]` (stamps, ornaments, textures: not drawings) and `[data-through-line]` elements with their contents; mark only what is not an illustration.
- Load the browser through `<plugin>/scripts/browser.mjs` (`import { chromium, launchOpts } from` it, as every verify-site script does); NODE_PATH does not work for ESM imports.
- If your shell is zsh, quote variables and globs. Run gate scripts with bash, and never hide a script's errors behind `tail`.
