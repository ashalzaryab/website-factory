# The third colour: research and method

Rule source for the third (attention and story) colour; direction.md section 3 points here. Checker: `<plugin>/skills/site-brief/scripts/colour-check.mjs`. The original study's capture scripts, screenshots and raw data are not included; its measured values are kept below.

Rule: every site gets, besides its base palette and main accent, a third colour that catches attention because it is out of context yet still belongs with the site, and the third colour tells a story (example: blue and white as the main colours, orange as the third).

---

## 1. What the outside sources say

**The "unexpected colour" idea.** The 2024 "unexpected red theory" (coined by designer Taylor Migliazzo Simon, spread on TikTok from January 2024) says one small item in a colour that does not belong in the room makes the whole room look designed. Interior and fashion press picked it up through 2024 and 2025. It is an interiors idea, not a tested web rule, but the mechanism is the same one designers use on the web: a single off-palette note reads as intent when everything else is controlled. ([Wikipedia](https://en.wikipedia.org/wiki/Unexpected_red_theory), [Homes and Gardens, what colour experts think](https://www.homesandgardens.com/interior-design/what-color-experts-actually-think-about-the-unexpected-red-theory), [Who What Wear](https://www.whowhatwear.com/fashion/trends/unexpected-red-theory-fashion))

**Clashing palettes in branding.** 2025 brand roundups list "clash of the colour palettes" as a trend for attention-led work, while others describe a timid "beigeification" of brands. The opening is the gap between the two: calm base, one clashing note. ([Kota, brand design trends 2025](https://kota.co.uk/blog/brand-design-trends-for-2025), [Creative Bloq, beigeification](https://www.creativebloq.com/design/product-design/the-beigeification-of-design-why-are-brands-so-afraid-of-colour), [Creative Bloq, 2025 trends](https://www.creativebloq.com/design/graphic-design/10-graphic-design-trends-to-watch-in-2025-plus-4-to-avoid))

**60-30-10.** An interiors rule carried into UI: 60% dominant, 30% secondary, 10% accent. Practitioners treat it as loose; critics note it has no measured basis and that the 10% is far too much area for a true attention colour. The measurements in section 2 agree: the attention colour on praised sites covers about 1 to 5% of pixels, not 10%. ([UX Bootcamp, problems with 60-30-10](https://bootcamp.uxdesign.cc/problems-with-the-60-30-10-rule-25206d02bbfd), [UX Planet](https://uxplanet.org/the-60-30-10-rule-a-simple-way-to-creating-catchy-user-interfaces-e9e2cf957213), [Vision Australia, accessible palettes and 60-30-10](https://visionaustralia.org/business-consulting/digital-access/Creating-accessible-digital-colour-palettes-60-30-10-design-rule))

**Hue relationships.** Complementary = 180 degrees apart. Split-complementary = the two hues about 30 degrees either side of the complement (base + 150 and base + 210), with 15 to 45 degrees as the usual range; it keeps most of the contrast with less harshness. Triadic = 120 degrees. All of these were defined on HSL or paint wheels; this file uses OKLCH hue angles instead (section 3). ([Hyring, triadic and compound schemes](https://hyring.com/learn/colors/triadic-and-compound-schemes), [Sketch, colour combination guide](https://sketch.com/blog/color-combination-guide), [Creative Bloq, six colour schemes](https://creativebloq.com/web-design/design-jargon-explained-6-colour-schemes-61515142))

**Attention and conversion.** No 2024 to 2026 controlled study shows a specific button colour lifting conversion. What holds up is the isolation (von Restorff) effect: the item that differs from its surroundings is noticed and remembered, it works only when one or very few items differ, and it collapses when contrast is everywhere. Practitioner guidance therefore reserves one colour for the thing that must be seen, and carries distinction with more than colour (size, weight, position). ([Laws of UX, von Restorff](https://lawsofux.com/von-restorff-effect), [Wikipedia, von Restorff effect](https://en.wikipedia.org/wiki/Von_Restorff_effect), [NN/g, visual hierarchy](https://www.nngroup.com/articles/visual-hierarchy-ux-definition/), [Market Curve, contrast in context](https://marketcurve.substack.com/p/contrast-in-context-the-von-restorff))

**Colour as a story thread.** Data storytelling has the clearest written method: start with everything grey, then put one bright colour only where you want the reader to look; if everything is emphasised, nothing is. Scrollytelling guidance adds that the eye should land on the same highlighted thing at each scroll step. ([Storytelling with Data, apply colour thoughtfully](https://www.storytellingwithdata.com/blog/apply-color-thoughtfully-in-your-graphs), [Datawrapper, emphasise with colour](https://www.datawrapper.de/blog/emphasize-with-color-in-data-visualizations), [O'Reilly, Colorwise ch. 4](https://www.oreilly.com/library/view/colorwise/9781492097839/ch04.html), [Flourish, scrollytelling examples](https://flourish.studio/blog/scrollytelling-examples/))

**OKLCH as the working space.** L is perceived lightness 0 to 1 and stays consistent across hues (HSL's does not); C is chroma from 0 (grey) up to roughly 0.37; H is the hue angle (about 20 red, 90 yellow, 140 green, 220 blue, 320 purple). Each hue has a different maximum chroma, so a high-chroma pick can fall outside sRGB and must be clamped or given a P3 fallback. OKLCH makes lightness predictable but does not by itself prove contrast, so a ratio check is still required. ([Evil Martians, OKLCH in CSS](https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl), [Evil Martians, OKLCH ecosystem](https://evilmartians.com/chronicles/exploring-the-oklch-ecosystem-and-its-tools), [LogRocket, OKLCH palettes](https://blog.logrocket.com/oklch-css-consistent-accessible-color-palettes))

**Accessibility.**
- WCAG 2.2 SC 1.4.11 (AA): anything needed to identify a control or understand a graphic needs 3:1 against adjacent colours; focus indicators too; decorative graphics are exempt. ([W3C Understanding 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast))
- SC 1.4.3: text 4.5:1, large text (24px, or 19px bold) 3:1. ([W3C Understanding 1.4.3](https://w3.org/WAI/WCAG21/understanding/contrast-minimum))
- SC 1.4.1 (A): colour must not be the only way information is conveyed. ([Section 508, making colour usage accessible](https://www.section508.gov/create/making-color-usage-accessible/))
- APCA (candidate for future WCAG): body text Lc 75 minimum, Lc 90 preferred; other content text Lc 60. Worth a second check, not yet the legal bar. ([Myndex, Why APCA](https://www.github.com/Myndex/SAPC-APCA/blob/master/documentation/WhyAPCA.md))
- Colour blindness: red-green is the high-risk pair; blue and orange is the standard safe pair, provided the two also differ in lightness. ([data.europa.eu, accessible colour palettes](https://data.europa.eu/apps/data-visualisation-guide/accessible-colour-palettes), [NCEAS, colourblind safe schemes](https://nceas.ucsb.edu/sites/default/files/2022-06/Colorblind%20Safe%20Color%20Schemes.pdf), [GOV.UK design blog](https://design102.blog.gov.uk/2019/09/06/today-is-colour-blind-awareness-day-how-aware-are-you/))

---

## 2. What praised live sites actually do (measured)

### How it was measured

- Capture: headless Chromium (pinned playwright-core, chrome-headless-shell 1254), viewport 1440x900, light colour scheme, 8 screens per page (scroll by 900px, 1.2s settle). For each screen a JPEG is saved and pixels are counted by OKLCH hue (neutral when C < 0.06). The computed background, text, border and SVG colours of every element in the first two screens are recorded too, and summarised into a hue census per site.
- Tracking: for each site, the named colours (picked from the computed styles, or sampled from the screenshot when the colour lives in a gradient or image) are tracked screen by screen: % of pixels within OKLab distance 0.06 of the colour, and "tiles" = number of 40x40px tiles where the colour covers at least 4% (a rough count of how many places it shows up).
- Contact sheets of all 8 screens per site, for reading by eye.
- Palettes rebuilt in OKLCH and run through the checker.
- 21 sites attempted. Oatly, PostHog and Gumroad returned one screen only (gate or overlay) and are excluded. Linear, Framer and Mercury are near-monochrome controls (neutral pixels 94 to 99.6%).

### Results

Area = share of all pixels on that screen. "Avg" = mean over the measured screens.

| Site | Base and accent | Attention / third colour (OKLCH) | Where it appears | Area per screen | Avg |
|---|---|---|---|---|---|
| Monzo | white, mint panels, navy ink and navy buttons | hot coral `#ff4f40` oklch(0.673 0.215 28.9) | the product (the card) and product tiles; never on a button | 1.3, 8.8, 0.1, 0.3, 11.2, 2.6, 15.0, 13.9 | 6.7% |
| Mailchimp | white, dark brown ink | Cavendish yellow `#ffe01b` oklch(0.905 0.184 98.8) | hero phrase "that connect", CTAs, one big feature card, highlighter box behind the proof figure "$1.1 billion" | 1.9, 16.6, 4.6, 0.3, 1.6, 0.3, 0.5 | 3.7% |
| Stripe | white, navy ink, blurple accent `#533afd` | orange `#fc9414` oklch(0.760 0.171 62.0) + pink, inside gradients | hero ribbon, then product-card gradients, fades out down the page | 6.1, 0.7, 1.5, 0.4, 0, 0, 0, 0.3 | 1.1% |
| HEY | warm white, purple ink, violet CTA `#5522fa` | violet-to-pink gradient, pink end `#cc6c9c` | every section headline is set in the gradient, one per screen | 7.5, 7.3, 1.3, 0.5, 1.3, 1.3, 1.3, 2.6 | 2.9% |
| Basecamp | white and lavender, slate ink, blue CTA `#117af3` | highlighter yellow `#f4d454` oklch(0.874 0.148 95.0) | behind key phrases in customer quotes, on one screen only | 0, 0, 0, 0, 0.39 (33 tiles), 0, 0, 0 | 0.05% |
| HubSpot | white, dark teal `#061c1d` bands | orange `#ff4800` oklch(0.663 0.227 36.0) (here it is the accent) | every CTA, logo, small marks | 1.4, 0.4, 1.0, 1.0, 1.0, 0.4, 0.9, 0.9 | 0.9% |
| Ramp | off-white, near-black | lime `#e4f020` oklch(0.916 0.200 113.4) (accent) | CTAs only; sticky nav button sets a 0.24% floor | 0.9, 0.2, 0.9, 0.3, 0.3, 0.3, 0.2, 0.9 | 0.5% |
| teenage engineering | black, light grey | orange `#e1560d` oklch(0.629 0.187 41.5) | LED-style labels and numbers | 0.02 to 0.05 | 0.02% |
| Raycast | near-black, white | red `#ff6363` oklch(0.700 0.191 23.4) | hero light streaks, logo, one product swatch, then gone | hue census 2.65% on screens 1 to 3, tracked exact hex 1.05% on s2 | n/a |
| Mistral | warm off-white, near-black | orange, amber `#ffaf01`, red `#e51300` pixel blocks | hero, product panels, quote panel, footer; absent on screens 2 and 3 | 0 to 10 per colour | 7.2% (all three) |
| Brightland (small brand) | white, cream, oxblood `#460817` bands | red-orange `#de421d` (accent) | announcement bar, CTAs, sale badges | 3.7 to 4.8 every screen | 4.0% |
| Fishwife (small brand) | cream, black | yellow CTA `#fdcd62`; mint `#b4dcbc` panels | yellow on pill buttons; mint as large panels | yellow 0.2 to 2.0; mint 0.1 to 25 | 1.0% / 6.9% |
| Graza (small brand) | cream, olive ink | lime `#d1e030`, bright green, yellow | full-bleed colour blocks, one per section | 0 to 46 | n/a |
| Cloudflare | white, black | orange `#ff5e1f` (it is the base) | hero panel and final CTA panel (bookends) | 72, 0.4, 0.4, 23, 0.7, 11, 52, 0.3 | n/a |
| Mercury (control) | dark navy, white | periwinkle `#5266eb` (accent only) | CTAs | 0.25 to 0.6 | 0.3% |

### What the numbers show

1. **The attention colour is warm against a cool or neutral base in 6 of 6 clear cases** (Stripe orange on navy and blurple, Monzo coral on navy, HubSpot orange on teal, Basecamp yellow on blue, teenage engineering orange on black, Raycast red on black). HEY is the exception and its gradient reads as a brand sibling, not an intruder.
2. **Hue gap is 143 to 163 degrees in OKLCH.** Against a chromatic accent: Stripe 145, Basecamp 162. Against a dark tinted base (C about 0.03): Monzo 143 to its navy, HubSpot 163 to its teal. Near-complement or split-complement, never analogous. (teenage engineering and Raycast have neutral accents, so hue gap does not apply.)
3. **Chroma, not hue, makes it "out of context".** Every base in the set sits at C <= 0.09; every attention colour sits at C 0.13 to 0.23 (HEY's pink 0.133 is the lowest). The third is the only saturated thing on the page.
4. **Area is small.** Page averages run 0.02% (teenage engineering) to 6.7% (Monzo); most sit at 1 to 4%. One "peak" screen per page may reach 11 to 17% (Monzo 15.0, Mailchimp 16.6). That is far below the 10% "accent" slice of 60-30-10 on average, and above it only on the peak.
5. **Two jobs, and the best sites split them.** Accent = action (buttons, links): Ramp, Mercury, HubSpot hold it at a steady 0.2 to 1.4% on every screen. Third = meaning: Monzo's coral is the product itself and is never on a button; Basecamp's yellow marks only the proof; Mailchimp's yellow does both, which works because it is their whole brand.
6. **Stories need rests.** Stripe, Basecamp, Mistral and Raycast all leave screens with zero third colour. The return after a gap is what makes the next beat land.
7. **Contrast failures are common, and the good sites route around them.** Stripe's orange (2.24:1 on white) and Basecamp's yellow (1.46:1) fail 3:1, so both use them only as fills, gradients or highlighter blocks behind ink text, never as lines or text. White labels on orange fail: HubSpot white on `#ff4800` is 3.40:1 and Brightland white on `#de421d` is 4.28:1, both below 4.5:1 for normal-size text.

---

## 3. The method (for build agents)

Work in OKLCH. Inputs from DNA.md: background (bg), text (ink), main accent (accent). A colour counts as chromatic when C >= 0.08.

**Step 1. Name the story job before the colour.** Write one line: "The third colour marks ___." It must be one thing that changes or arrives through the page: the warmth arriving, the mistake caught, the glaze in the kiln, the result. If you cannot name it, the site gets no third colour (a calm two-colour site beats a random third).

**Step 2. Choose the hue.**
- Start at accent hue + 150 or + 210 (split-complement) or + 180. Allowed window: 120 to 180 degrees from the accent; hard floor 90 degrees.
- Also >= 90 degrees from any chromatic base colour.
- If the accent is neutral (C < 0.04, for example black or white buttons), measure from the dominant chromatic base instead.
- Prefer the opposite temperature to the base: warm third (hue 20 to 110) on cool or neutral bases, cool third (hue 180 to 270) on warm bases. Exception: on a red, pink or magenta accent or ground, try the warm-yellow side first; cyan and teal usually fail the deutan check there.
- Where two hues pass, pick the one the business already owns in the real world (lemon at an oyster bar, cobalt glaze at a pottery, the pink highlighter on a bookkeeper's desk). That is what makes it "still go".

- Decide the ground and the accent together with the third window in mind: a chromatic ground and an accent about 180 degrees apart leave no legal third; run the checker on the trio before committing to a ground.

**Step 3. Choose chroma.** Greens and teals have little sRGB chroma at mid lightness: to reach C 0.13 at L about 0.6 stay near hue 150 to 160, and a light fill-only green on a pale ground fails the protan and deutan third-vs-bg distance. C >= 0.13 absolute, and at least 0.08 above the most saturated base colour. Measured range on good sites: 0.13 to 0.23. Clamp to sRGB (the checker flags out-of-gamut values); add a P3 version only inside `@media (color-gamut: p3)`.

**Step 4. Choose lightness, then decide the usage mode.**
- Lightness differs from the accent by >= 0.08 so the two never merge in greyscale.
- Light background (L >= 0.9): third L 0.55 to 0.66 if it must work as a line, icon or large text (3:1 on bg); L 0.85 to 0.92 if it is a highlighter fill behind ink text.
- Dark background (L <= 0.25): third L 0.63 to 0.90; most vivid thirds pass text contrast here.
- If the third fails 3:1 on bg it is **fill-only**: fills behind ink text, or decoration. Never a line, icon, underline or text on bg.
- If thin lines or text are needed in a fill-only third, add a `thirdText` shade: same hue, L lowered until it reaches 4.5:1 on bg (usually L 0.50 to 0.56).

**Step 5. Run the checks.** `node <plugin>/skills/site-brief/scripts/colour-check.mjs <palettes.json>` prints PASS or FAIL for each line below and the usage mode, and exits 1 on any FAIL. Every line must pass, except the two "on bg" contrast lines and the tritan "third vs bg" line, which may fail only if the mode is fill-only and every fill carries ink text or a 1px ink edge.

| Check | Threshold | Why |
|---|---|---|
| Hue gap third vs accent | >= 90 degrees (target 120 to 180) | measured 143 to 163 on good sites |
| Hue gap third vs any chromatic base | >= 90 degrees | otherwise it reads as a shade of the base |
| Chroma above max base chroma | >= 0.08 | the only saturated thing on the page |
| Chroma absolute | >= 0.13 | below this it is a tint, not an attention colour (Fishwife mint, 0.061, fails and is correctly a panel colour) |
| Lightness gap third vs accent | >= 0.08 | separable in greyscale |
| Third vs bg | >= 3:1 for lines, icons, meaningful marks | WCAG 1.4.11 |
| Third (or thirdText) as text on bg | >= 4.5:1 normal, 3:1 at 24px or 19px bold | WCAG 1.4.3 |
| Label on a third-colour fill | >= 4.5:1, use the label colour the checker names (usually ink or black, rarely white) | white on mid orange fails (HubSpot 3.40:1) |
| Protan, deutan, tritan: accent vs third | OKLab distance >= 0.10 after simulation | still two colours for colour-blind visitors |
| Protan, deutan, tritan: third vs bg | >= 0.15 | still pops |

Two checks the script cannot do, done by eye on the built page:
- **Squint test**: blur the screenshot (or view at 10% size). The third-colour beats should be the first things seen, in story order. If something else jumps out first, the hierarchy is wrong.
- **Belongs test**: swap the third for its complement in devtools. If the page looks equally fine, the third had no reason to be there; go back to step 1.

**Step 6. Theme handling.** Keep the hue; re-pick L and C per theme. In dark mode raise L into 0.63 to 0.90 and lower C by about 0.02 to 0.05 if it glows or leaves sRGB; then re-run the checker with the `dark` block. Re-check the lightness gap to the accent: dark-mode accents tend to rise to the same L (four of the seven worked examples needed a fix here).

**Step 7. Tokens.** `--third`, optional `--third-text`, `--third-soft` (same hue, C x 0.35, L 0.95 light / 0.28 dark, for backgrounds of story sections) and `--on-third` (the label colour the checker named). No other third-colour values anywhere in the code.

---

## 4. The third colour as a story thread

Example: base blue and white, orange as the third, and the orange tells a story. The third colour is the marker the eye follows from the promise, through the proof, to the action. Measured precedents: HEY puts it on every section headline (one beat per screen, about 1.3% each); Monzo makes it the product that keeps arriving (peaks of 11 to 15%); Mailchimp moves it from the hero phrase to a feature card to the proof figure; Basecamp saves it for the proof only.

### Rules with numbers

1. **One meaning per page.** The third marks the story's one changing thing. Everything orange must be part of that story; nothing orange is decoration.
2. **Beats, not wallpaper.** Present on 4 to 6 of 8 screens. At least 1 screen in the middle has none (a rest). A through-line drawn in the third colour counts as rest when it covers under 0.3 percent of that screen.
3. **1 to 3 third-colour elements per viewport.** One is best. Never more than 3.
4. **Area.** Marker beats 0.3 to 3% of the screen. Exactly one peak screen (the "arrival") may go to 8 to 17%. Page average 1 to 5% over the non-rest steps (how verify gate 3 and third-colour.mjs compute it); compute the expected average from the beat plan before the lock. Measured: peaks 11.2 to 16.6% (Monzo, Mailchimp), averages 0.9 to 6.7%.
5. **Order matches the story.** Hero promise, then (after a rest) the mechanism, the proof, the arrival, the final action. Reading only the orange things top to bottom should tell the story in 5 words.
6. **The thread ends on the action.** The final, primary CTA is where the third colour stops. This is the one place the third may take a button. All other buttons and links stay in the accent. (A recommendation, because the measured sites split on this. Ramp and HubSpot put their attention colour on every CTA; Monzo never does. For a story thread, ending on the main CTA keeps both jobs clear.)
6b. **Beats must have area.** A hairline stroke or a thin underline alone cannot reach the 1 percent page average. Hairlines alone stay far under 1 percent and do not catch attention. Use bands, fills, dots of at least 12px and one large arrival element; measure the page average at verify.
6c. **The arrival peak is an object from the story, never an inflated button.** Reach the peak screen's 8 to 17 percent with the concept's own payoff (the finished tiled wall lit by the laser, the fired pot, the warm house), crafted per richness-layers section 0. The final button keeps the site's button system (same size range, radius, type) and may carry the third colour as its fill, but is never stretched into a slab to make the area number. A flat slab made only to meet the peak reads as a placeholder.
7. **Repeat the shape, not just the colour.** Use the same form for every beat (an underline stroke, a dot, a highlighter block, a path line) so the thread reads as one device. This also satisfies WCAG 1.4.1, because meaning is carried by shape and position as well as hue.
8. **Motion is optional.** A thread line may grow with scroll (scroll-driven `transform: scaleY`). It must be fully drawn under `prefers-reduced-motion: reduce`.

### Worked example: blue, white, orange landing page

Palette (run through the checker):

| Role | Light | Dark |
|---|---|---|
| bg | `#fafcfe` oklch(0.99 0.004 250) | `#08152c` oklch(0.20 0.05 260) |
| ink | `#0e2648` oklch(0.27 0.07 258) | `#eaeff5` oklch(0.95 0.01 250) |
| accent (main blue) | `#115bcd` oklch(0.50 0.19 260) | `#4c94ec` oklch(0.66 0.15 255) |
| third (orange) | `#ea630c` oklch(0.66 0.185 45) | `#fb9e50` oklch(0.78 0.145 58) |
| third text | `#ba480d` oklch(0.55 0.16 42) | use third |

Hue gap 145 degrees light, 163 dark. Orange on bg 3.25:1 (lines and marks OK), orange text shade 5.06:1, navy ink on an orange fill 4.53:1, black 6.29:1, **white on orange only 3.34:1, so orange buttons carry navy or black labels, never white**. Orange next to the blue is only 1.85:1, so an orange mark never sits directly on a blue fill as the only cue; leave a white gap. All colour-blind distances pass.

Beat by beat, 8 screens (story job: "orange marks the result arriving"):

| Screen | Section | Orange | Area |
|---|---|---|---|
| 1 | Hero: the promise | a hand-drawn underline under the one promise word in the headline, plus a small orange dot where the thread starts. Hero CTA stays blue. | 0.5 to 1.5% |
| 2 | The problem | none (rest; problem told in navy and greys) | 0% |
| 3 | How it works | a 2px orange line connecting steps 1, 2, 3, with orange step dots; it starts from the hero's dot position | 0.5 to 1.5% |
| 4 | Proof | an orange highlighter block behind the one number or quote phrase that proves the promise, ink text on it | 0.5 to 2% |
| 5 | The arrival (peak) | one large orange object: the result itself (the finished product photo on an orange panel, the before/after with the "after" in orange) | 8 to 15% |
| 6 | Pricing or details | at most one orange mark: the recommended option's tag | 0 to 0.5% |
| 7 | Final CTA | the primary button in orange with a navy label; the thread line ends at it | 0.5 to 1.5% |
| 8 | Footer | none | 0% |

Page average about 1.5 to 3%. Reading only the orange: promise, steps, proof, result, act.

---

## 5. Worked examples for six business types

All values run through the palette checker (`colour-check.mjs`); every required check passes. "Mode" is the checker's usage mode.

**1. Heat-pump installer, saffron on navy.** Story: "free warmth pulled from cold outdoor air"; the third marks the outdoor-air side of the story (air in, warmth out).
- bg navy `#091a36` oklch(0.22 0.06 260), ink `#f4f2ea` oklch(0.96 0.01 90), accent saffron `#f2a618` oklch(0.78 0.16 75), third ice aqua `#47f8ec` oklch(0.89 0.14 188).
- Hue gap 113 degrees to saffron. Cool third on a warm accent, both bright on navy: saffron = warmth and action, aqua = the cold air being turned into heat (the energy figures, the "from outside air" step, the efficiency number). Aqua on navy 13.18:1, so it can be text. Labels on aqua: navy. One theme only (the site is dark by design).

**2. Oyster bar.** Story: "today's catch"; the third marks what is fresh today.
- Light: bg `#ecf1f3` oklch(0.955 0.006 220), ink `#142730` oklch(0.26 0.03 230), accent sea-glass `#246876` oklch(0.48 0.07 215), third lemon `#ede94e` oklch(0.91 0.17 108). Dark: bg `#081b23`, accent `#74b7c3`, third the same lemon.
- Hue gap 107. The whole palette is cold shell and brine; lemon is the one thing on the plate that is not from the sea. Mode light: **fill-only** (1.13:1 on bg), so lemon is a highlighter behind ink text (today's oysters board, happy-hour times, the booking button with ink label at 12.01:1). Under tritan simulation lemon and the pale bg merge (0.066), so every lemon fill carries ink text or a 1px ink edge. In dark mode lemon passes as text (13.74:1).

**3. Bookkeeper, moss green.** Story: "we catch the mistakes"; the third marks every catch.
- Light: bg `#f8f7f1` oklch(0.975 0.008 100), ink `#1b241d` oklch(0.25 0.02 150), accent moss `#436936` oklch(0.48 0.09 138), third highlighter magenta `#de1994` oklch(0.60 0.24 350), third text `#bd1478` oklch(0.53 0.21 352). Dark: accent `#a1cc93` oklch(0.80 0.09 138), third `#ed4a99` oklch(0.66 0.21 355).
- A red pen was the obvious choice and was rejected: red against moss green is the colour-blind danger pair. Magenta keeps the "marked by hand" meaning, hue gap 148, and passes all simulations. On bg 4.19:1 (lines and circles OK). Labels on magenta: black 4.67:1, white only 4.50:1, so prefer the text-shade on bg over magenta buttons.

**4. Pottery studio, terracotta.** Story: "the kiln transforms clay"; the third marks the glaze and the fired result.
- Light: bg `#f8f1e7` oklch(0.96 0.015 75), ink `#31231b` oklch(0.27 0.025 50), accent terracotta `#b95c3a` oklch(0.58 0.13 40), third cobalt glaze `#1b4fc3` oklch(0.47 0.19 263). Dark: bg `#221812`, accent `#e38a67` oklch(0.72 0.12 42), third `#4d84ee` oklch(0.63 0.17 262).
- Hue gap 137. Everything earthy and warm; cobalt is the historic glaze blue, so it is out of context and in the craft at once. 6.34:1 on bg, white labels 7.13:1, so it can carry text and the final "book a class" button.

**5. SaaS tool, indigo.** Story: "what changed"; the third marks the diff, the before-to-after in product screenshots.
- Light: bg `#f6f7f9` oklch(0.975 0.004 275), ink `#181a24` oklch(0.22 0.02 275), accent indigo `#4f46e5` oklch(0.51 0.23 277), third acid lime `#c8f23c` oklch(0.90 0.20 122). Dark: bg `#0d0f16`, accent `#808aff` oklch(0.68 0.17 277), same lime.
- Hue gap 155. Light mode is **fill-only** (1.21:1 on bg): lime as highlight blocks inside screenshots and behind key words, ink labels 13.38:1; same tritan caveat and fix as the oyster bar. In dark mode lime passes everything (14.75:1) and can be text.

**6. Yoga studio, sage.** Story: "morning practice"; the third marks the sunrise moments (early classes, the first-class offer).
- Light: bg `#f6f1e7` oklch(0.96 0.015 85), ink `#1e3026` oklch(0.29 0.03 160), accent deep sage `#3c6249` oklch(0.46 0.06 155), third marigold `#db640e` oklch(0.64 0.17 48), third text `#af4709` oklch(0.53 0.15 44). Dark: bg `#121e17`, accent `#639374` oklch(0.62 0.07 155), third `#f9aa58` oklch(0.80 0.135 65).
- Hue gap 107 light, 90 dark (the floor). The sage accent had to go darker (L 0.55 to 0.46) because at L 0.55 sage and marigold collapsed under protan simulation (0.084). Labels on marigold: black 5.86:1, never white (3.58:1).

---

## 6. Red flags: when the third colour becomes noise or a mistake

1. **It does two jobs.** On buttons, links, tags and story beats at once, it is just a second accent and nothing is special. Third on more than one kind of button is a fail.
2. **Too many beats.** More than 3 third-colour elements in one viewport, or present on all 8 screens with no rest, or page average above 7% (above the highest measured, Monzo 6.7%).
3. **It appears once.** A single orange mark with nothing echoing it reads as a leftover. Minimum 3 beats on the page.
4. **It sits next to its near-twin.** Within 60 degrees of the accent or a chromatic base it looks like a wrong shade, not a choice. HEY (70 degrees) gets away with it only as a continuous gradient.
5. **Red against green, or any pair that collapses in the protan or deutan simulation** (distance < 0.10). Fixed by changing lightness first, hue second.
6. **White labels on orange, yellow, lime or aqua.** These almost always fail 4.5:1 (HubSpot 3.40, Brightland 4.28, examples 1.3 to 3.6). Use ink or black.
7. **Thin lines or small text in a fill-only colour.** A 1px yellow underline on white is invisible to many visitors (Basecamp's yellow is 1.46:1; they correctly use it only as a block).
8. **Meaning carried by colour alone.** A "recommended" plan shown only by an orange border fails WCAG 1.4.1. Add a word or an icon.
9. **It never connects to the business.** If the belongs test (swap for the complement) changes nothing, the colour is arbitrary.
10. **Gamut drift.** A high-chroma OKLCH value outside sRGB renders differently across browsers. The checker flags it; lower C until it fits.

---

## 7. Limits of this research

- One desktop viewport (1440x900), light colour scheme, one visit on 2026-11-26. Mobile layouts and the sites' own dark modes were not measured. Pages change; the numbers describe that day.
- Photos and illustrations count in the pixel census. Tracking a named colour (tolerance 0.06 in OKLab) undercounts colours that live in gradients or glows (Raycast's hero red tracked at 0.05% on screen 1 although the hue census shows the red family at 2.65% across screens 1 to 3).
- "Tiles" is a proxy for the number of places a colour appears, not an element count.
- The sites were chosen by hand, not sampled at random: well-known product and brand sites plus three small consumer brands. No local-service small business sites were measured, so the worked examples for trades and studios are derived, not observed.
- The colour-blindness simulation uses the Machado, Oliveira and Fernandes (2009) full-severity matrices as entered in `colour-check.mjs`. Checked 2026-11-26: all three matrices match the severity 1.0 values in the DaltonLens library (DaltonLens-Python, daltonlens/simulate.py) digit for digit.
- The 30-degree split-complement offset and the "dark mode lowers chroma" advice come from practitioner sources, not studies. No 2024 to 2026 controlled conversion study on attention colour was found.

## 8. Files

The palette checker ships as `<plugin>/skills/site-brief/scripts/colour-check.mjs` (it includes contrast and simulation self-checks). The original study's capture, tracking and contact-sheet scripts, its screenshots and its raw data are not included.
