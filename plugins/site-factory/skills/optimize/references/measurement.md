# Measurement (optimize Phase 0 and Phase 5)

Tools, pinned 2026-11-28 under the 14-day rule (build-site 04-sourcing-and-security.md): `@lhci/cli` 0.16.1 (Apache-2.0, bundles Lighthouse 13.6.0), `web-vitals` 6.2.3 (Apache-2.0), `serve` 14.2.8 (MIT, published 2026-11-13) for static exports. Everything in sections 2 to 4 was run on 2026-11-28 against a static export's `out/` with the headless shell below; the commands and option names are taken from the installed packages, not from memory.

Headless shell (verify-site gate 4; never a Chrome app bundle):
the path printed by `node <plugin>/scripts/browser.mjs --path` (use that printed path as `<headless shell path>` below)

## 1. Build table (gate 1)
`npm run build 2>&1 | tee docs/optimize/build-<date>.txt`. Read the legend Next prints: `○` static, `●` SSG, `◐` partial prerender, `ƒ` dynamic. Marketing pages must be `○` or `●`. Generated `opengraph-image`, `icon` and similar metadata routes show `ƒ` and are not a failure. Account and admin routes are dynamic by design and exempt; list them by name in the gate line.

## 2. lighthouserc.js (Phase 5; also used for the Phase 0 baseline)
Install once in the site: `npm install --save-dev --save-exact @lhci/cli@0.16.1` (and `serve@14.2.8` for a static export), then run `npm ci` as usual. Put this at the site root:
```js
// lighthouserc.js: optimize lab budgets, mobile (Lighthouse default form factor), median of 5.
// Change a budget only in DNA.md with a reason, then here.
const STATIC = true; // false on a server-hosted site (no output: "export")
const PORT = 4173;
const ROUTES = STATIC ? ["/", "/404"] : ["/"]; // every route in SEARCH.md, plus the static 404 page served as a file (a server-hosted 404 is recorded as unmeasured, see Notes)
// lhci otherwise defaults to the Chrome app bundle, which verify-site gate 4 forbids
if (!process.env.LHCI_CHROME_PATH) throw new Error("Set LHCI_CHROME_PATH to the headless shell (optimize measurement.md)");

module.exports = {
  ci: {
    collect: {
      startServerCommand: STATIC ? `npx serve out -l ${PORT}` : `npx next start -p ${PORT}`,
      // lhci builds this into a case-insensitive RegExp; serve 14.2.8 prints "Accepting connections at <url>" when piped,
      // Next 16.4.6 `next start` prints "Ready in <time>". Check the line your server prints if either version changes.
      startServerReadyPattern: STATIC ? "Accepting connections" : "Ready in",
      url: ROUTES.map((r) => `http://localhost:${PORT}${r}`),
      numberOfRuns: 5, // TBT swings between runs; 3 runs cannot judge a 200 ms budget (Notes)
      chromePath: process.env.LHCI_CHROME_PATH,
      settings: { chromeFlags: "--headless=new" },
    },
    assert: {
      aggregationMethod: "median",
      assertions: {
        "largest-contentful-paint": ["error", { maxNumericValue: 2000 }],
        "total-blocking-time": ["error", { maxNumericValue: 200 }],
        "cumulative-layout-shift": ["error", { maxNumericValue: 0.05 }],
        "resource-summary:script:size": ["error", { maxNumericValue: 260 * 1024 }],
      },
    },
    upload: { target: "filesystem", outputDir: ".lighthouseci/reports" },
  },
};
```
package.json:
```json
"perf": "next build && lhci autorun"
```
Run: `LHCI_CHROME_PATH=<headless shell path> npm run perf` on a quiet machine (close other builds, browsers running tests, video calls and parallel agents' runs first). Exit 0 means every assertion passed on every route. Copy the run's summary (section 3) into OPTIMIZE.md; the raw reports are never committed.

`.lighthouseci/` (part of the setup, same commit as `lighthouserc.js`):
- lhci always writes its working folder to `.lighthouseci/` in the folder it runs from (`LHCI_DIR = path.join(process.cwd(), '.lighthouseci')` in `@lhci/utils/src/saved-reports.js`, 0.16.1; no option moves it), and the filesystem upload above writes `.lighthouseci/reports/` beside it. So the output cannot be moved out of the site; it is kept out of git and out of the scans instead.
- Add `/.lighthouseci/` to the site's `.gitignore` at setup, then check: `git check-ignore -q .lighthouseci && echo ignored` prints `ignored`.
- `.gitignore` alone does not stop a working-tree secret scan: the reports quote every script and URL the page loaded, and a scan over the tree can flag more than 100 hits in them. The working-tree scan in the secure gates template (secure `templates/gates.sh`, gate 5) excludes `.lighthouseci/`; check with `grep -n lighthouseci <the site's copy of gates.sh>`. A copy that predates the exclusion gets it added, or `.lighthouseci/` is deleted before secure gate 5 runs. Never commit the folder to silence a finding.

Notes, each checked in the installed source or a real run:
- lhci's default `aggregationMethod` is `optimistic` (best run); `median` must be set or the gate reads the kindest run.
- `startServerReadyPattern` is compiled as `new RegExp(pattern, 'i')` (`@lhci/cli/src/collect/collect.js`, 0.16.1), so case never matters; the default is `listen|ready`. Next 16.4.6 logs `Ready in <time>` (`next/dist/server/lib/start-server.js`); serve 14.2.8 logs `Accepting connections at <url>` when its output is not a terminal (`serve/build/main.js`). If the pattern never matches, lhci prints "Timed out waiting for the server to start listening" after `startServerReadyTimeout` (default 10000 ms) and carries on, so a slow server gives failed first runs: read that warning, never ignore it.
- Total blocking time is the noisiest number: single runs of identical code can differ by more than 10x (141 ms and 4,573 ms TBT) on the headless shell, because CPU throttling is simulated on top of whatever else the machine is doing. So: 5 runs, median (the gate); the summary script prints the TBT spread (min to max) per route; when max/min is over 3 (each end floored at 50 ms) the route is NOISY and the run is not judged: close the other heavy processes and re-run before calling the TBT budget passed or failed. Two NOISY runs in a row on a quiet machine: record both spreads in OPTIMIZE.md and confirm with the second method in performance.md section 0. TBT is a lab proxy for INP, not a Core Web Vital; the budgets stay as set.
- There is no "mobile" preset: mobile is Lighthouse's default form factor (the run reports `formFactor: "mobile"`). The presets Lighthouse ships are desktop, perf and experimental configs. So "mobile" means the default settings.
- `next start` throws under `output: "export"` ("Use npx serve@latest out instead", from Next's own source). Static exports are measured from `out/` with `serve`, pinned in devDependencies rather than `@latest`.
- Lighthouse refuses a page answered with status 404 ("unable to reliably load the page"), so the 404 page is measured at `/404`, which `serve` returns as a file with status 200. On a server-hosted site, measure the not-found page the same way only if the host serves it at a fixed path; otherwise record it as unmeasured.
- `resource-summary:script:size` is the compressed transfer size of all script on the loaded page. That is the closest lab number to "first-load JS per route"; `next analyze` gives the per-module breakdown.
- The image limits (single image 200 KB, hero under 120 KB) have no lhci assertion; the summary script prints the largest image per route (median of the runs) and gate 2 reads it.
- Assertion syntax: `"<audit id>": ["error" | "warn" | "off", { maxNumericValue | minScore | maxLength, aggregationMethod? }]`; `resource-summary:<type>:size|count` with types script, image, font, stylesheet, document, media, other, third-party, total.

## 3. Summary per route (Phase 0 "Before", Phase 6 "After")
After `npm run perf`, from the site folder: `node <plugin>/skills/optimize/scripts/perf-summary.mjs` (optional argument: the reports folder, default `.lighthouseci/reports`). Self-test: `node <plugin>/skills/optimize/scripts/perf-summary.test.mjs`.
- Every number is the true median across all runs of that route (LCP, TBT, CLS, script KB, total KB, requests, largest image), computed exactly as lhci's `aggregationMethod: "median"` does, so the Before and After tables agree with the gate. Each line starts `median of N`.
- It never reads lhci's "representative" run alone: lhci picks that run by the median first contentful paint and time to interactive (`@lhci/utils/src/representative-runs.js`), so its LCP or TBT is often not the median (for example, a representative run with TBT 120 ms while the median of 3 runs was 17 ms).
- The LCP element and its subparts (time to first byte, load delay, load time, render delay) come from `lcp-breakdown-insight` in the run whose LCP is the median. Lighthouse 13 has no `largest-contentful-paint-element` audit.
- It prints the TBT spread and marks a route NOISY when max/min is over 3 (section 2, Notes), and marks any route with fewer than 5 runs. Exit 0 when neither appears, 1 when one does (re-run before judging), 2 when the manifest is missing.
Sample line (planted reports, self-test): `http://x/ | median of 5 | LCP 1200 ms | TBT 110 ms (spread 90 to 600 ms, 6.7x, NOISY: re-run on a quiet machine before judging) | CLS 0.000 | JS 100 KB | total 150 KB | requests 10 | largest image 50 KB /hero.avif | LCP element img.hero (elementRenderDelay 2500 ms)`.

- **When one 5-run set is not enough.** Medians of 5 runs on identical code can land on both sides of the 200 ms budget (217 to 228 ms and 13 to 177 ms minutes apart). If the first set fails a TBT budget or prints NOISY, collect and upload a second set (`LHCI_CHROME_PATH=<headless shell path> npx lhci collect && npx lhci upload --target=filesystem --outputDir=.lighthouseci/reports-2`; collect clears only the loose run files in `.lighthouseci/`, not the first set's `reports/` folder) and run `node <plugin>/skills/optimize/scripts/perf-summary.mjs .lighthouseci/reports .lighthouseci/reports-2`: every budget is then judged on the median of 10, read by hand against the Phase 1 table (the script compares no budgets; its exit 0 only means enough runs), and NOISY is reported but no longer stops the gate. Keep both logs.

## 4. Bundle and third parties (Phase 0)
- `npx next analyze --output` writes `.next/diagnostics/analyze` (Turbopack only; checked in Next 16.4.6, where `experimental-analyze` is an alias; in 16.1 the command arrived as `next experimental-analyze`, so on another pin check `npx next --help`). Copy it to `docs/optimize/analyze-before/` and later `analyze-after/`. Next 16.4 adds `npx next analyze --output --snapshot before` and `npx next analyze export --snapshot before > docs/optimize/bundle-before.jsonl` for a diffable file. Record the 10 largest client modules.
- `grep -rl '"use client"' app components lib` lists every client file; OPTIMIZE.md gives each one a reason.
- Third-party inventory: from the median run's `network-requests` items, group by origin, sum `transferSize`, and take blocking time from the `third-parties-insight` audit. List every origin that is not the site's own.

## 5. Real-user Core Web Vitals (Phase 5)
Report LCP, INP and CLS from real visitors to the site's analytics tool, so numbers exist before Chrome's public dataset has any.

**No analytics tool chosen (the normal case on a new client site): this step does not block.** Choosing an analytics tool is the client's decision (consent, cost, who owns the account; handover skill point 1), not the factory's. Until it is made:
- The component below is still added, but it holds `owed("analytics tool choice", "the owner")` as its endpoint and does nothing while that is owed: no web-vitals download, no request.
- "analytics tool choice" is then an owed fact (build-site [owed-facts.md](../../build-site/references/owed-facts.md)): `owed-facts.mjs` lists it at every STOP and in BRIEF.md "Still owed by the owner", and at Launch it is either supplied (endpoint filled in, the reporter live) or recorded as `Launch without: analytics tool choice` with the owner's words.
- Or the owner says skip: record the decision in BRIEF.md "Owner decisions" and leave the component out; the site still ships. Either way the care-plan line (section 7) applies, reading the PageSpeed Insights field section.
- Never pick a tool, create an account or add a tracking script to clear the owed fact.

Install `npm install --save-exact web-vitals@6.2.3`. One client component, mounted once in the root layout:
```tsx
"use client";
// components/vitals.tsx: loads web-vitals after the page is idle; sends only the metric, never personal data
import { useEffect } from "react";
import { isOwed, owed, type Owed } from "@/lib/site/owed";
// Disabled until the owner chooses an analytics tool (optimize measurement.md section 5); then the tool's endpoint.
const ENDPOINT: string | Owed = owed("analytics tool choice", "the owner");
export function Vitals() {
  useEffect(() => {
    if (isOwed(ENDPOINT)) return; // no tool chosen: load nothing, send nothing
    const endpoint = ENDPOINT;
    const start = () =>
      import("web-vitals").then(({ onLCP, onINP, onCLS }) => {
        const send = (m: { name: string; value: number; rating: string; id: string; navigationType: string }) =>
          navigator.sendBeacon(endpoint,
            JSON.stringify({ name: m.name, value: m.value, rating: m.rating, id: m.id,
              navigationType: m.navigationType, path: location.pathname }));
        onLCP(send); onINP(send); onCLS(send);
      });
    if ("requestIdleCallback" in window) requestIdleCallback(start); else setTimeout(start, 3000);
  }, []);
  return null;
}
```
- Lazy: the dynamic import puts web-vitals in its own chunk loaded after idle, so it adds nothing to first-load JS. The whole minified module is about 3.3 KB gzipped (measured on 6.2.3, `gzip -c dist/web-vitals.js | wc -c` = 3344 bytes). It is over 2 KB, so it stays off the first load. Confirm the route's JS did not grow in the summary script.
- No personal data: only metric name, value, rating, the library's random metric id, navigation type and the path. No query string (it can carry emails or tokens), no user id, no cookie, no IP stored by the site's code. If the analytics tool has its own event call (Plausible, Umami, GA4 `gtag`), use it in place of `sendBeacon` with the same fields, and only where the site's consent rules already allow that tool.
- Call each `on*` function once per page load (the library warns that repeated calls add observers).
- Alternative with no new dependency: `useReportWebVitals` from `next/web-vitals` (Next docs). It runs in the initial bundle rather than after idle; use it only if the owner prefers no extra package.

## 6. Site CLAUDE.md line
Add to the site's CLAUDE.md build commands: "`LHCI_CHROME_PATH=<headless shell path> npm run perf`: builds, serves and asserts the optimize lab budgets on every SEARCH.md route; exit 0 required after any change to loading, images, fonts, scripts or routes."

## 7. Care plan line (HANDOVER.md)
"28 days after launch: read real-user Core Web Vitals (the site's analytics if a tool was chosen, and the PageSpeed Insights field section, which needs enough Chrome traffic to show), and Search Console coverage and queries; from then on, the monthly search review (search skill Part 5) takes over the queries. Fix anything outside Google's thresholds (LCP 2.5 s, INP 200 ms, CLS 0.1 at the 75th percentile). Field data replaces the lab estimate from launch."
