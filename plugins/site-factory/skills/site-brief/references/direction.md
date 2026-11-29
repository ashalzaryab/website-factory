# From brief to visual direction

The method is adapted from style tiles (Samantha Warren, A List Apart, 2012): turn words about the brand into type, colour and texture before any layout, and settle on one direction.

## 1. Start from the subject, not from a style
List concrete things from the client's world: tools, materials, uniforms, vehicles, paperwork, places, measurements, sounds, the way they talk. The concept comes from one of these. A roofer's site can be built on slate, flashing and pitch lines. A dental site on enamel, light and precise instruments. An accountant on ledgers and ruled paper. This is what makes the site impossible to mistake for another business.

Test: read the concept phrase. Could it be the concept for a company in a different industry? If yes, it is too generic.

Start from the client's own brand: before Archetype, look for their logo, colours, signage, tagline and Google Business Profile photos, and build from them. Factory defaults, or an approved site's look copied onto a different kind of business, are not a direction.

For a mainstream service business (a GP clinic, an accountant, a plumber), professional clarity outranks illustration craft unless the owner asks for illustration: real photos, a plain strong sans, clear sections. The richness floor (components, interaction, the five layers) still applies.

Never lead a site, its hero, its finder or its film with a customer trait such as language, ethnicity or religion. Ask for it only where it is used (the booking or enquiry form).

## 2. Adjectives with opposites
Three to five, ranked. Each with a "not this". "Precise, not cold." "Warm, not folksy." "Heavy-duty, not macho." The opposites stop drift.

## 3. Colour
- Derive from the concept and the client's real brand colours if they exist. Owner tokens always win.
- One accent. Neutrals that suit the concept (warm, cool or true).
- Write the reason as a design argument ("the copper of a new pipe fitting"), not as colour psychology. The research on colour meaning is weak and context-bound.
- Build the scale in OKLCH so steps look even. Check contrast: 4.5:1 for body text, 3:1 for large text and UI edges, in every theme the site ships.
- Never purple or neon gradients, no gradient text, no pure black (see the taste reference).
- Check the ledger: not the same accent hue family as an earlier site.
- A third colour, for attention and for the story (for example blue and white with orange as the third). Follow [colour.md](colour.md) sections 3 and 4 in full: name its story job first ("the third colour marks ___"), pick it 120 to 180 degrees from the accent in OKLCH with chroma at least 0.13, run `<plugin>/skills/site-brief/scripts/colour-check.mjs`, then place it beat by beat: present on 4 to 6 of 8 screens with a rest, 1 to 3 elements per viewport, page average 1 to 5 percent of area, one peak "arrival" screen, the same shape at every beat, ending on the final primary call to action. Reading only the third-colour things top to bottom tells the story.

## 4. Type
The rules live in [typography.md](typography.md), from measurements of 86 praised live sites in 12 categories (2026-11-26). Read it in full before choosing. In short:
- Start from the site's category in typography.md section 8.1, pairing 1 unless the brief points to 2 or 3. Set it with the numbers in 8.2 before judging it: most "bad font" impressions are bad setting.
- Choose a face because it looks like the best businesses of this kind, never because it is rare or carries a story the visitor cannot see. Distinctiveness comes from layout, colour, photography and the signature component, not from the font.
- Fail the red flags in 8.3 and the face is wrong: a fat-face, slab poster, stencil or ornamental display above 36px, or a single-weight display heavier than 500; wider than normal width at display size; a serif at 600 or more; positive tracking on lowercase; a hero over 4 lines at 1440px; more than 2 text families.
- Never these, overused so they read as machine-made (2026 design-press reports): Inter, Space Grotesk, Instrument Serif, Instrument Sans, Geist, Fraunces, DM Serif Display, DM Sans, Playfair Display, Cormorant, Young Serif, Newsreader, Bricolage Grotesque, Syne, Unbounded, Manrope, Plus Jakarta Sans, Outfit, Sora, Poppins, Montserrat, Work Sans, Figtree, Onest, Hanken Grotesk, Lexend, Bebas Neue, Anton, Oswald, Roboto, Open Sans, Lato. Also never these novelty faces: Anybody (wide), Ultra, Big Shoulders, Besley, Atkinson Hyperlegible as brand body text. Also never Source Serif 4 with Source Sans 3 (the pairing reads as a stock template). The list goes stale: update it through retro (factory/lessons/direction.md).
- Client sites use OFL fonts only (Fontshare's licence forbids handing files to contractors). Load with next/font.
- Ledger: two sites may share a family, not the same pairing at the same setting.
- Compare a screenshot of the hero next to two measured sites of the same category (typography.md section 5). If the site's hero is louder, lower the weight before changing the face.

## 5. Imagery
Decide the image policy now, as a mix: real photography and video where realism helps (people, places, the work, the product), illustration and animation where they explain or carry the story. Use the client's own photos whenever they supply them. Otherwise use high-quality stock, people included, within each photo's licence. The per-category guidance lives in [build-site references/imagery.md](../../build-site/references/imagery.md): section 4 (what each business type shows), 4.1 (the decision procedure, recorded as DNA.md's imagery table), 3.3 (how photos are treated to match the drawings), 5 (sourcing stock), 3.5 and 7 (2D character films and the video renderer). Realism must fit the story: each photo or clip is tied to one beat in STORY.md and sits where that beat is told; a photo with no beat is cut.

## 6. Motion character
One sentence for how things move, taken from the subject: "settles like a level bubble", "snaps like a latch", "drifts like steam". Then pick ONE motion engine for the site. Motion always has a job: guide attention, show cause and effect, or carry a story beat.

## 7. Tells to avoid this year
Looks that mark a page as machine-made, including the "anti-AI" looks that have themselves become defaults: cream background with a terracotta accent, near-black with one acid accent, hairline broadsheet layouts, tracked all-caps eyebrow labels on every section, one italic or accented word per headline, fade-and-slide on every section, arrows on every button, emoji as icons. The tell is the combination, not one colour: a terracotta accent on grey stoneware is not the tell; cream plus terracotta is. Check the palette against this list at the ledger check (site-brief Step 4). This list goes stale. Update it through the retro skill when the owner spots a new one.

## 8. Showing a direction
Never ask the owner to approve a flat swatch or a description: show a rendered page at 1440 and 375. After one rejection of palette and type, show a board of three contrasting directions (palette, type, hero object, headline) as pictures before building again.
