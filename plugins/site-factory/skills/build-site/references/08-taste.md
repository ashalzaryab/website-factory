## 8. Taste rules (what keeps output from looking AI-generated)

1. **One accent color**, saturation under 80 percent, neutral base, no purple-blue neon gradients, no gradient headline text, no pure black (use off-blacks).
2. **No centered hero with two buttons.** The hero pattern varies per site by the ledger check. One primary CTA per viewport; secondary is a quiet link. **Keep the top clean:** at the top of every page, one headline, at most one short supporting line, and the one primary action (with at most one quiet fallback link); no eyebrow badges, tags, small labels or stacked notes around the headline, and no utility strip of address, opening status and phone in or above the hero (hours, location and phone sit in the header as one compact link or call button, or in the section after the hero), and body paragraphs of one or two lines. The signature drawing or video carries the richness, not extra text.
3. **Component budget per viewport**: one hero effect, one text effect, one card effect.
4. **No 3-equal-cards rows.** Asymmetric 12-column areas, 2-column zig-zags, staggered walls.
5. **No emojis as icons** (Tabler/Lucide SVGs), no "Scroll to explore", no bouncing chevrons, no LABEL // YEAR captions.
6. **Typography**: never Inter or Space Grotesk. Choose and set faces from site-brief references/typography.md (pairings per category in 8.1, setting rules in 8.2). Tight headline tracking, 65ch body max, mono only for metadata.
7. **Copy bans**: Elevate, Seamless, Unleash, Next-Gen, Transform-your-workflow. Write like a person who owns the outcome. No em-dashes anywhere, including code comments.
8. **Motion**: transform/opacity only, springs over linear, staggered reveals, gate everything behind `prefers-reduced-motion`.
9. **Small tiles never carry text.** If a label does not fit a tile at every viewport, remove the label (tooltip via `title=`), do not shrink the text or grow the tile.
10. **Empty space is a defect when it is accidental.** A column that ends far above its neighbor, a section with a bare text block floating in white: fill with a real element (an operator card, a chart with axes, a photo panel) or rebalance the layout (center the text against the neighbor).

- Step non-matching items back with surface, border or position, never with text opacity: faded text on a live link fails contrast.
- One set of lines per surface: either a ruled or grid background or row borders, never both, or the two sets drift a few px apart from their different origins.
- To match two cards' heights, use `items-start` and mirror the reference card's internal structure; stretching grows the reference card instead.

## Plan, review, and avoid the generated look
Where these rules meet the ones above or DNA.md, the notes at the end say which wins.

**11. Plan tokens and a wireframe before code.** Before writing any code for the direction or a new section, write a compact plan:
- Colour: the base palette as 4 to 6 named hex values.
- Type: the typefaces and the role of each.
- Layout: the layout concept in one sentence, plus an ASCII wireframe to compare options. Say how content aligns (left, centre, justified).
- Principles: the few points that make this page unlike any other.

**12. Review the plan for genericness, then build.** Before coding, check the plan against the brief: work through a similar prompt for a similar business and see whether you land in the same place. Any part that reads like the default you would produce for any similar page gets revised, with a note of what changed and why. Code starts only after that. While building, take screenshots and critique your own work; before calling it done, remove one decoration ("look in the mirror and remove one accessory").

**13. Current tells of generated design** (defaults that appear whatever the subject; legitimate only when the brief asks for them):
- a warm cream background with a high-contrast serif display and a terracotta or clay accent;
- a pale grey or pale green ground with a big serif display, thin line art and one accent;
- a near-black background with one acid-green or vermilion accent;
- broadsheet layouts: hairline rules, zero radius, dense newspaper columns;
- the SaaS card kit: identical rounded cards, one radius on everything, the same soft grey shadow under each, gradient washes as decoration;
- template chrome: a tracked-out all-caps eyebrow above every heading, meta strings joined with middle dots ("A · B · C"), tinted near-black standing in for black, a monospace face for small data labels, an arrow appended to link and button text;
- typographic tells: one accented word in a headline (italic, bold or a different colour), all-caps labels, labels above content that add nothing;
- numbered markers (01 / 02 / 03) on content that is not a sequence;
- the default hero: a big number with a small label, supporting stats and a gradient accent;
- fade-and-slide-up on every section and hover transitions on every card. Prefer one orchestrated moment; motion that answers a visitor's action is welcome when it shows what changed.

**14. Spend boldness in one place.** One element is the memorable thing; everything around it stays quiet and disciplined.

**15. Words are design.** Name things by what the visitor understands. Active voice. A button says exactly what happens ("Book the audit", not "Submit") and keeps that name through the flow. Errors say what went wrong and how to fix it, without apology.

**Where these rules meet the ones above:**
- Rule 1 says off-blacks instead of pure black; rule 13 lists tinted near-black as a tell. Keep off-blacks; choose the value per DNA.md rather than defaulting to #111.
- Rule 13 lists a monospace face for small data labels as a tell. Keep mono only where DNA.md chose it for a reason; it is not a default.
- No ILLUSTRATIVE or SAMPLE captions; example data is honest through its wording instead.
- Rule 8 asks for staggered reveals and the richness layers ask for scroll choreography and micro-interactions on every control; rule 13 says fade-and-slide on every section and hover on every card read as generated. Keep the layers, but one orchestrated reveal per page beats a reveal on every block, and hover belongs on controls, not on every card.
- The richness rule ("all five layers ship, rich across the page") pulls against "spend boldness in one place". Resolve it with the per-screen budget: rich across the page, one bold thing per screen.
- Rule 6 caps body text at 65 characters, stricter than the common 80, and stays.
