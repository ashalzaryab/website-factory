## 11. Responsive tailoring (mobile is not a smaller desktop)

1. **Single column below 768px**; multi-column grids collapse. `min-h-[100dvh]` never `h-screen`.
2. **`min-w-0` on every grid child** containing `whitespace-nowrap` content (terminals, mono lines) or the grid blows out the viewport; `overflow-x-clip` on sections with wide decorative elements.
3. **Hide, do not shrink, redundant chrome.** A cascade of stacked collapsed cards that works at 1440px becomes overlapping noise at 375px; if another control (a tab bar) already covers the same function on mobile, hide the cascade below `sm` (`hidden sm:flex`) instead of miniaturizing it.
4. **Mega menus are desktop-only**; mobile gets a flat link list in the phone menu panel. Verify the open panel in both themes.
5. **Cursor-dependent components** (mask reveals, hover glows, pointer cards) either hide on mobile (`hidden md:block`) or degrade to their resting state; make sure the resting state carries the content.
6. **Fixed-width components** (a 40rem reveal card) hide on mobile with a static text replacement.
7. **Touch targets 44px minimum**; headline scaling via `clamp()`; section paddings step down (`py-28 md:py-36` pattern).
8. **Test the real thing**: the mobile sweep from verify-site references/10-verification.md at 375x812 in both themes, including the phone menu open state and any bottom dock. Rows that wrap to two lines are fine; chips overlapping chips are not.

- A horizontally scrolling chip row inside a fixed-height (100svh) sticky grid collapses to nothing at 375. Give it an explicit min-height.
- SVG diagrams with text: give phones their own viewBox or move labels to HTML, and measure the rendered label size at 375 (at least 12px). Text in an SVG scales with the viewBox and can fall to about 5px.
- Sticky only works when its container is taller than the sticky element. A sticky child in a grid item no taller than itself scrolls away; on single-column layouts make the grid item itself sticky. Wrapping a sticky nav in `<header>` makes the header the box that scrolls away: make the outer element the sticky one.
- Text on a circular path: set `textLength` (with `lengthAdjust="spacing"`) on the `<textPath>` from the path length, and check at 375, or it overflows.
- `text-wrap: balance` can start a line with a comma or period after an inline-block (a highlight wrapper is atomic, so the break lands after it): wrap the inline-block and its punctuation in `whitespace-nowrap`, only from the width where the group fits (it overflows at 375).
