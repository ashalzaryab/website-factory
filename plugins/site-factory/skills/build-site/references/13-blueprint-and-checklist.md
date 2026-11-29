## 13. Full-page assembly blueprint

One worked example of a single-page arc (hook, problem, system, proof, close) for a made-up home-repair firm. It shows density and order only: never reuse this component list; each site's sections come from STORY.md and its components from fresh-components.md.

1. **Nav**: resizable-navbar + shadcn navigation-menu mega dropdowns (two mega triggers + plain links + compact CTA). Mobile: flat list.
2. **Hero**: background-ripple or spotlight backdrop; headline with pointer-highlight on ONE phrase; moving-border CTA + quiet secondary; a working artifact (cascading job-card deck, booking mock, or before-and-after slider) with the glass recipe + border-beam.
3. **Statement strip**: text-flipping-board cycling the firm's promises.
4. **System bento**: glowing-effect asymmetric grid: booking-mock cell, orbiting-circles loop cell (the trades on call), animated-list feed cell (this week's jobs, worded as examples), animated-beam diagram cell (call, quote, visit, sign-off), job-sign-off mock cell.
5. **Brands band**: a constellation (5d) of the brands the firm really fits, with real logos.
6. **Difference**: two-panel compare (the usual call-out with x-marks vs this firm with arrows), DotReveal hover layers, plus the svg-mask-effect reveal panel above it (desktop).
7. **Quote + three demos band** (5d).
8. **Audience section**: expandable accordion + photo showcase panel (6c).
9. **Scale band**: coverage claims (areas and trades covered) + honest chart with axes (6e) + one lane per trade.
10. **Interactive math**: comet-card cost estimator with live inputs and a "not a quote" line.
11. **Reach**: service-area map, half-width, with real-photo markers, worded as example jobs (no on-screen label).
12. **Process**: numbered curved spine, full-width artifacts per step (fanned quote-and-invoice stack + radial orbital timeline side by side, matched heights; safety checklist; sample job report + chart), multi-step-loader preview behind a stateful-button.
13. **Proof**: text-reveal-card for one claim; real client results as plain text beat every component when they exist.
14. **Voices wall**: staggered CometCard grid, honest content per reference 07.
15. **Founder**: text block sized and centered against a video/media card; link-preview on external proof links; optional sparkles separator background.
16. **FAQ**: native details/summary, real objections.
17. **Final CTA**: cover on the key phrase, primary button + theme-safe secondary.
18. **Pre-footer**: theme-aware ASCII banner strip (5c).
19. **Footer**: brand + link columns + fine print; floating-dock as optional global jump-nav.

**Final checklist, run every time:**
- [ ] `npx --no-install tsc --noEmit` clean
- [ ] Full sweep at 1440px, BOTH themes, every screenshot read
- [ ] Full sweep at 375px, BOTH themes, including the phone menu open if there is one
- [ ] No horizontal scroll at 375px
- [ ] All measured pairs (matched cards, centered content) verified numerically
- [ ] Animated geometry sampled over time for clipping
- [ ] Console clean except known environmental noise
- [ ] Network log: only deliberate hosts
- [ ] Every interactive input changes its output; every effect respects prefers-reduced-motion
- [ ] No page-wide Pause motion control; every section is still 5 s after it enters view (the one video excepted, with its own pause) and under reduced motion (verify-site pause-check.mjs exit 0)
- [ ] No invented metrics, testimonials, logos, or dead UI; missing client facts are owed facts, hidden in production (owed-facts.md), and owed-facts.mjs lists them
- [ ] Report states what is verified, what is owner-verify (WebGL, hover feel, touch), and the single most likely weakness
