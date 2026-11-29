## 6. Combination recipes (what pairs with what)

**6a. Page skeleton rule.** Aceternity provides structure (nav, hero, cards, calculator), Magic UI provides connective tissue (beams, orbits) and ambience (meteors, flicker, sparkles), Tailark patterns provide the marketing band anatomy, shadcn provides accessible primitives. One hero effect + one text effect + one card effect per viewport, maximum.

**6b. Glass card recipe** (hero artifact shells): `bg-card/60 backdrop-blur-2xl border border-white/10 ring-1 ring-white/5` + 1px top highlight (`bg-gradient-to-r from-transparent via-white/25 to-transparent`) + heavy shadow + BorderBeam. Inner panels use `bg-white/[.02]` and `border-white/[.07]` so the glass reads as one material. NOTE: white-alpha borders are invisible in light mode; if the page has a theme toggle, prefer token borders or add light-mode variants.

**6c. Photo showcase recipe** (the strongest section upgrade): full-bleed `object-cover` photo absolutely positioned in a rounded bordered container + directional gradient overlay + a centered glass card (`bg-card/80 backdrop-blur-xl ring-1 ring-white/10`) + BorderBeam on the container + `key={src}` + `animate-in fade-in` for crossfade on change + the hover interplay from 5d.

**6d. CSS DotReveal recipe** (the WebGL-free hover reveal): a pointer-events-none absolute layer with two stacked radial-gradient dot patterns (`backgroundSize 16px`, second offset 8px), a `dot-drift` background-position keyframe (~1.6s linear infinite), a radial `mask-image` fade, toggled by opacity from React hover state. Gray dots for the "them" panel, brand-color dots for the "us" panel.

**6e. Charts that stay honest** (any illustrative chart): drawn axes (y from ZERO to MORE with a rotated caption, x with real-unit labels like MONTH 1 to MONTH 12), dashed gridlines via `strokeDasharray` + `vectorEffect="non-scaling-stroke"`, a jagged polyline for "reported monthly" or a smooth accelerating curve for "compounding", a low-opacity area fill, and a header worded as an example ("a typical month") plus a fine-print line ("the format, not a promise"). Never let text overlap the plot: give the chart its own column or panel.

**6f. Theme-aware canvas recipe** (any hand-drawn canvas): `const [dark, setDark] = useState(true)` + MutationObserver on `document.documentElement` class attribute + colors derived from the state + the draw effect keyed on `[dark]`. Section wrapper gets real light/dark backgrounds (`bg-[#eef0f3] dark:bg-[#0d0d0d]`) and text gets both variants.

**6g. Separator vocabulary** (so adjacent sections read as distinct): hatched strips (5d logo cloud), `border-y` + `bg-muted` bands, dashed internal dividers (`divide-dashed`), dot-pattern backgrounds (`radial-gradient(rgba(...,0.05) 1px, transparent 1.4px)` at 24px), sparkles at low density, flickering-grid masked. Never reuse the same separator for two adjacent sections.
