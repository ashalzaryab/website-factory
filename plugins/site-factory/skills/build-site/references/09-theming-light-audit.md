## 9. Theming and the light-mode audit

Sites built dark-first accumulate light-mode bugs. The bug classes to check (all of them):

1. **Hardcoded dark canvases**: any hand-drawn canvas (ASCII waves, particles) with fixed colors stays a black slab in light mode. Fix with recipe 6f.
2. **White-on-white elements**: buttons/pills styled `bg-white text-black border-white` disappear on light backgrounds. Fix with token classes plus explicit dark: variants (`border-input bg-card text-foreground dark:bg-white dark:text-black`).
3. **Pale-gray-on-white text**: `text-neutral-300` mobile menu links are invisible on a white panel. Audit every hardcoded neutral for both themes: `text-neutral-700 dark:text-neutral-300`.
4. **White-alpha borders** (`border-white/10`) vanish in light mode; token borders (`border-border`) adapt.
5. **Monochrome logos**: black marks vanish on dark, white marks on light; use the two-variant swap (4c).
6. **Glass opacity**: `bg-card/60` reads differently per theme; verify legibility on photos in both.
7. **Theme-swap flicker**: components caching theme at mount need a MutationObserver + `key={theme}` remount (globes, canvases).

Audit method: flip the html class, sweep every section in the browser (verify-site references/10-verification.md), in BOTH themes, at BOTH viewports. Four passes total. Anything designed intentionally dark in both themes (a reveal card whose mechanic needs its dark skin) is fine; note it as a decision, not a bug.
