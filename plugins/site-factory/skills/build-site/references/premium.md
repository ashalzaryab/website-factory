# Premium craft: professional without losing colour and motion

The craft standard: drawn and animated sites must look crafted, never cheap, and the fix is craft, not removing colour or motion. How playful a site looks is not this file's call: it follows BRIEF.md "Audience and playfulness" (new-site intake question 9). Sections 1 to 3 apply to every site. The figure, face and motion rules in sections 4 to 6 are the defaults for a professional or warm site, and each says what changes for a playful or children's site.

A premium pass keeps the site's palette, its third-colour beats, its signature interaction, its motion engine and its film. It changes how things are drawn, lit and moved.

## 1. Scope: where the craft goes
- **Rebuilt in full:** the hero drawing, the signature section and every character. These are held to the numbers in section 7.
- **Kept as built:** supporting sections (lists, FAQ, contact, a single diagram) can stay as they are. Raise them only if they look out of place beside the rebuilt pieces.
- One page-wide grain (section 2) ties the rebuilt and the kept sections together.

## 2. Colour: keep it, give it tone
- Each hue ships as a ramp of 4 to 5 OKLCH steps: highlight +0.08 L, base, mid shadow -0.08, deep shadow -0.16, optional tint +0.15 at chroma x 0.4. Hue fixed or shifted 5 to 10 degrees (warm lights, cool shadows). Drawings use the ramp, never one flat value per surface.
- A large coloured ground keeps its chroma and loses its flatness: a light falloff gradient of 0.04 to 0.08 L across the screen, plus one surface in a neighbouring ramp step (for example a band one step darker than the ground).
- **A gradient alone does not lower flat fill.** Neighbouring pixels in a smooth gradient match, so the check still reads flat. Put a material grain over every large fill, including inside SVG drawings: a 128 px tiling grain PNG used as an SVG `<pattern>`, painted over the surface with `mix-blend-mode: overlay`. Keep it fine: a grain that is visible up close is the upper limit.
- **Large textured grounds (a wall, a counter, a field).** Grain alone does not pass on a ground that fills most of the page. Use a seamless tile of the material itself, 256 to 512 px, drawn or photo-derived, at low contrast (lightness steps within about 8 percent of the base) with the grain over it, served as a small WebP or PNG (under 60 KB) and repeated by CSS; or two or three layered radial gradients in the base colour family plus the grain. Measure with premium-metrics.mjs on the section after each change; stop after three attempts and show the owner two tile options side by side.
- Strong colour (chroma 0.13 to 0.20) on small things: accents, beats and objects, 15% of a screen or less.
- At least one neutral surface (chroma below 0.03) where long text sits.

## 3. Drawing construction
- Paths, not primitives: rect, circle, ellipse and line are 40% or less of a drawing's shapes. Hero and signature objects average 7.5 or more commands per path: real bevels, kerbs, chamfers and irregular silhouettes. For example, a ring drawn as plain lines becomes a shaded band with an edge, inner lines and labels.
- Round shapes 25% or less unless the object is round in life.
- One main line weight of 1 to 1.5 px on screen, at most one accent weight. Strokes take the darkest ramp step of the fill they edge, never black.
- Depth on every hero and arrival object: one light (contact shadow, a soft offset shadow, a highlight) and one material (grain, weave, satin, metal).

## 4. Characters
- **Playful or children's site** (BRIEF.md "Audience and playfulness"): rounder, shorter figures (3 to 5 heads), open smiles and blush are allowed as DNA.md sets them. The construction rules below (tapered paths, core shadows, two ramp tones, line weight) still apply.
- Default (professional or warm site): adults are 6 to 7.5 heads tall. The shared `<plugin>/skills/build-site/scripts/character-rig.js` draws about 6.4 heads, with tapered path limbs, a shade tone on the torso and darker back limbs. Use it, or build a site rig the same way: one tapered closed path per limb, a core-shadow sliver along the back of each limb, and gradient skin and kit in two ramp tones.
- Faces are neutral by default (`smile: 0`) and smile only on the payoff beat. Posture and hands carry emotion. No blush unless DNA.md asks for it.
- No outline thicker than the scene's main line.
- Tapered limb paths need the arc sweep flag set correctly, or every joint shows a notch. Copy the rig's `taper()`; do not rewrite it.

## 5. Motion: keep it, make it deliberate
- One big, deliberate motion per screen (the showcase: a film, a scrubbed object, the hero figure). Mark it with `data-showcase`.
- Other motion at rest: none loops endlessly. A settling cycle runs at most 5 s in total, moving 3% scale or 4 px or less. For example, a figure's breathing at 8% scale is too busy; at 3% it passes.
- At most 2 elements start moving at once after a scroll step. Stagger the rest by 60 to 90 ms or tie them to scroll progress.
- Easing: UI 150 to 300 ms on `cubic-bezier(0.2, 0, 0.38, 0.9)`; showcase and entrances 400 to 900 ms on `cubic-bezier(0.16, 1, 0.3, 1)`. **No overshoot** on buttons, text, cards or people. For example, a button on `cubic-bezier(0.34, 1.4, 0.5, 1)` moves to the UI curve, and a 2 px hover lift becomes 1 px. Springs on content: bounce 0.15 or less; a larger bounce only on something that physically snaps. A playful or children's site may use overshoot and springier bounce where DNA.md names them; run the section 7 check with `--playful`.
- Nothing loops on its own past 5 s except the one video (its pause sits in its own frame), and reduced motion behaves as DNA.md defines.

## 6. The film
- Keep the film; do not drop it to look serious.
- Figures drawn as section 4 says for this site's audience, in a real set, not on a flat colour: for example an outdoor setting, then a room with a window and a bench, then the closing scene.
- Eased camera moves: slow push-ins and pans on the showcase curve, no cuts on the beat and no bounce.
- Subtitles, not caption cards: one short line in the site's text face, on a dark scrim, bottom centre. No white cartoon boxes at the top.
- Characters must read on a phone. Frame the people at about a third of the frame height or more in the beat that matters; smaller figures are lost on a phone screen.

## 7. Check (verify-site gate 3)
Run `<plugin>/skills/verify-site/scripts/premium-metrics.mjs <url> 1440 <hero id>,<signature id>` (add `--playful` when BRIEF.md "Audience and playfulness" says playful or children) and paste the output; exit 0 required. It holds the strict sections to these starting thresholds; recalibrate them on your first approved site (retro section 3).

| Measure | Strict sections | Example values (hero / signature) |
|---|---|---|
| Lightness steps in coloured pixels | 5 or more | 7 / 5 |
| Flat fill share | 0.45 or less | 0.36 / 0.45 |
| Primitive shapes per drawing | 40% or less | 5% / 6% |
| Commands per path | 7.5 or more | 8.2 / 7.9 |
| Endless loops at rest per screen (whole page, outside the showcase) | 0: everything settles within 5 s (motion.md "Reduced motion and the 5 second rule", item 3) | 4, all slow |
| Overshoot easing (whole page) | none (reported only with `--playful`) | none |

Other sections are printed as `note` lines and do not fail. The numbers prove craft, not taste: also put the rebuilt sections beside the approved site for the category (site-brief references/approved-sites.md, "Where to look") when one exists, and ask whether they sit at the same level.
