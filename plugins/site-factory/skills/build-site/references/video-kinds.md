# Video kinds: what kind of video goes where

Read with [video-styles.md](video-styles.md), which locks four realism styles (M1 scrubbed 3D sequence, M2 lifelike 3D loop, M3 cinemagraph, M4 live shader backdrop) and the rule for varying media style between sites.

Rule source for which kind of video goes where. Every kind can be rendered in code with `<plugin>/skills/build-site/scripts/render-video.mjs`, used when BRIEF.md "Media route" says made in code; on a generator route the clip comes from that generator, from approved keyframes (media-generation.md).

Status: in use (integrated into the skills). Feeds site-brief steps 5 and 6 (the one direction and its lock) and build-site.

Evidence base: five example videos rendered for this file (section 1; the original study's scene files are not included), a 2D character film rendered as the reference sample (imagery.md 3.5 and 7), the 18 measured sites in imagery.md section 2 (video table 2.2), and the web sources in section 7. Where a row rests on judgment rather than a measurement or a source, it says so.

---

## 1. Measured example renders (all with `render-video.mjs`, 30 fps, deterministic `window.renderFrame(t)`)

Every render passed the script's own probe check (size, frame count, yuv420p for both MP4 and WebM). Sizes are bytes as written. 720p is an H.264 re-encode of the 1080p MP4 (scale lanczos, `-preset slow`, target bitrate shown). Render time is the script's `renderSeconds` (headless shell, SwiftShader) on an 8 GB laptop.

| Kind | Example site | Length | Render / encode | MP4 1080p | WebM 1080p | MP4 720p | Poster |
|---|---|---|---|---|---|---|---|
| Stick-figure explainer | a heat-pump installer site | 12 s | 29.9 s / 10.9 s | 2,869,445 (1913 kbps) | 2,283,801 | 1,376,427 (1200k) | 80,249 |
| 3D scene (three.js 0.186.1) | a trade site | 10 s | 116.5 s / 14.0 s | 2,787,242 (2230 kbps, `--mp4-kbps 1900`) | 1,917,842 | 1,725,244 (1200k, overshot) | 98,903 |
| Kinetic typography | a bookkeeper site | 12 s | 46.7 s / 12.6 s | 2,683,072 (1789 kbps) | 1,921,620 | 1,076,507 (1000k) | 46,271 |
| Ambient seamless loop | an oyster-bar site | 15 s | 26.1 s / 8.2 s | 886,751 (473 kbps, `--mp4-kbps 1000`) | 649,322 | 750,700 (600k) | 24,536 |
| Paper cut-out process | a plant-shop site | 14 s | 44.1 s / 8.2 s | 2,539,607 (1451 kbps) | 1,659,651 | 1,142,354 (1000k) | 43,048 |
| (reference) 2D character film | a craft-class site | 12 s | 106.7 s / 23.2 s | 3,098,144 | 1,818,976 | 1,440,606 | 57,309 |

All five new MP4s are under 3 MB at 1080p. The 3D scene was 3,657,711 bytes at the default 2500 kbps target (H.264 overshot to 2926 kbps on shaded surfaces); re-rendered at `--mp4-kbps 1900` it came to 2,787,242. Three frames per video were pulled from the encoded MP4 and looked at.

What each example is:
- **Stick explainer, "the survey".** White 6 px line figures and a cut-away house on a blueprint sheet. Beats: "Your house leaks the heat you pay for." (homeowner shivering, orange heat arrows leaving roof, walls, windows; 15 °C), "We survey it, room by room." (a surveyor with a clipboard outside; a dashed white frame hops kitchen, living room, bedroom, loft; the title block from the site's DNA rewrites the room; that room's leaks at full strength, others dimmed), "Then every room stays warm." (the outdoor unit's fan turns, an orange flow pipe draws to every radiator, rooms fill warm one by one, 21 °C, the homeowner stretches). Orange appears only as heat.
- **3D scene, "one true line".** A grout-dark room, terracotta floor, a laser level on a tripod. The red laser line runs out from the centre across the grout bed, then 135 teal glaze tiles (seeded colour variation, clearcoat) fly in square to the wall and press home row by row from the datum line outward while the camera dollies from a low three-quarter view to near front. Ends on "Every tile follows the line." in Mona Sans over a scrim. Needs HTTP (ES modules), served locally with `python3 -m http.server --bind 127.0.0.1` for the render.
- **Kinetic type, "March, reconciled".** "March" in Spectral 300 at 260 px shrinks into the head of a day-paper statement; 14 example bank lines step up one row at a time; the line being matched carries the magenta highlighter, a moss tick draws in the margin, the counter falls from 14 to "All lines matched", the backdrop goes night to day; the double rule draws and the net total rolls to £4,293.76 (computed from the lines in code), then "Every line ticked." on a magenta highlighter.
- **Ambient loop, "the tide".** Deep creek water, a far bank of marsh grass, seven trestles with mesh bags, a white tide staff. The water rises over the trestles and falls clear in one 15 s cycle; surface lines drift; bags lift a little when covered; a lemon dot rides the staff's water line. No captions. Seam check: PSNR between the last and first frame of the page render is 54.26 dB against 54.35 dB for a normal frame step (seamless in source); in the encoded MP4 it is 47.5 dB against about 54.5 dB, because frame 0 is a fresh keyframe (see section 6).
- **Cut-out process, "repotting".** Paper pieces on the forest ground, each with a drop shadow that deepens while the piece is lifted. Step numerals in Noto Serif Display 300, captions in Public Sans on paper: 1 "Tip it out and read the roots." (the black nursery pot tips off, roots circle the ball), 2 "Tease the circling roots loose." (root paths morph from circling to hanging, old mix crumbs fall), 3 "One size up, with fresh mix." (the terracotta pot slides in, fresh mix drops in), 4 "Settle it in, then water it." (the plant hops into the pot, the can tips, drops fall, leaves perk up). Terracotta appears only on the new pot.

Faults that looking at frames catches (one per kind in the examples; check for each before lock): stick (a label crossing an interior wall, a warm fill reading grey at 30% alpha, legs overlapping); 3D (camera too close, wall flat grey, caption unreadable over tiles; then bitrate over 3 MB); kinetic (match chips colliding with the row above, a moss mark on the magenta row with low contrast); ambient (glints popping at the right edge on wrap); cut-out (a prop visible from frame 0 before its step, roots passing through the bench and below the new pot, an old pot visible under the bench).

---

## 2. The kinds

Stills before motion: every video starts as 4 to 6 approved keyframe stills (site-brief Step 5); render only after the owner's approval. A film tied to scroll is cut into one clip per scene and encoded with `<plugin>/skills/build-site/scripts/encode-scrub.mjs` (or `render-video.mjs --scrub`): see [scroll-film-and-3d.md](scroll-film-and-3d.md).

Common rules for every kind (from imagery.md 2.2, 3.5, 3.6 and the sources in section 7): autoplay only muted, looped and `playsinline`; no audio track in the file; a poster with the same aspect ratio; one video per site (section 4.1) and at most one autoplaying video in view; a pause control for anything that loops longer than 5 s (WCAG 2.2.2); reduced motion shows the poster; captions burned in AND the same sentences as HTML. The business name appears only as the brand-mark file placed or composited in (brand-mark.md), never typed again or drawn by a model. The site's own palette, fonts and third-colour rule apply inside the video exactly as on the page.

### 2.1 2D character film (rendered: a craft-class example)
- **What:** characters with faces drawn for the site's audience (premium.md section 4; for a professional or warm site character-rig.js draws adults about 6.4 heads tall, neutral until the payoff) acting out the customer's story in three beats, in a real set, with eased camera moves and subtitles on a scrim, not caption cards.
- **Suits:** businesses whose promise is an experience a person goes through: classes, makers, clinics, childcare, wellness, local services with a visit. **Not:** finance, B2B data, anything where a cartoon person trivialises risk (legal disputes, medical diagnosis).
- **Section:** process first, hero only when it is the signature piece. Never close.
- **Length:** 10 to 15 s, three beats of about 4 s. **Captions:** yes, at most 8 words a beat. **Sound:** none.
- **Style match:** characters in the site's drawing neutrals, the scene ground is the site ground, the third colour marks the one object the story is about (for example a cobalt pot), never clothes.
- **Budget:** 1080p MP4 1.5 to 3 MB; 720p about 1.4 MB.
- **Choose it over** a photo when the beat is a feeling or a sequence over time (nervous, then proud) that a single photo cannot show; over an illustration when the change matters more than the state; over live animation when it is one fixed story (a file is cheaper than a rig running on the page).

### 2.2 Stick-figure explainer (rendered: a heat-pump installer example)
- **What:** single-stroke line figures and line drawings, one stroke weight, no faces; the drawing itself is the scene.
- **Suits:** sites whose illustration language is already line art (blueprints, diagrams, technical drawings): trades with a survey or method, engineering, insurance or energy explainers, B2B services with a "how we work". **Not:** sites drawn in solid filled shapes (it will look unfinished next to them), premium food or fashion (too schematic).
- **Section:** process or "how it works". Hero only on a site whose hero is already a drawing.
- **Length:** 10 to 14 s, three beats. **Captions:** yes. **Sound:** none.
- **Style match:** the line colour is the site's drawing white or ink, the stroke weight is one value for the whole film, the third colour is the only fill-like accent (heat arrows and warm rooms in the example). Lower charm than the character film; the figures carry gesture only.
- **Budget:** 2 to 3 MB at 1080p. Line art on a textured ground (a 40 px grid in the example) costs bitrate; a plain ground would cut it.
- **Choose it over** the character film when the site is line-drawn or when the point is the mechanism (where heat leaks) rather than a person's feelings; over a static diagram when the order of events is the message.

### 2.3 3D scene or product (rendered: a trade example)
- **What:** three.js scene rendered frame by frame: a product turntable, a material in light, or a process in a modelled space, with a scripted camera.
- **Suits:** physical products and materials where form, gloss or depth sells (tiles, ceramics, bottles, furniture, hardware, devices), architecture and fit-outs. **Not:** services without an object, people-led businesses, anything needing realistic people (code cannot model them convincingly), sites whose language is flat illustration (a shaded 3D object fights flat drawings unless the DNA allows depth).
- **Section:** product (turntable), hero on product-led sites, the work. Never process for a service.
- **Length:** 8 to 12 s; turntables loop at 360 degrees with no fade. **Captions:** optional, one line at the end on a scrim. **Sound:** none.
- **Style match:** materials in palette tokens converted from OKLCH (done in the scene), the room or ground in the site's base, the third colour only on its story object (the laser line in the example). Primitive geometry reads as a diagram, not a photo; it needs modelled detail (bevels, a real device shape) to look premium, and the example scene did not have it.
- **Budget:** shaded gradients cost the most bits: 2.2 to 3 MB at 1080p needed a lower target (`--mp4-kbps 1900`). Render time about 0.4 s per frame in SwiftShader (5 to 8 times the 2D scenes).
- **Choose it over** a product photo when there is no photo yet and the object is simple and geometric, or when the camera move explains assembly; over a live WebGL canvas when the scene is fixed (a 3 MB file beats shipping three.js, about 700 KB of JS, plus GPU work on phones); a photo of the real product beats it once one exists.

### 2.4 Kinetic typography and motion graphics (rendered: a bookkeeper example)
- **What:** type, numbers, rules and shapes only: lines typing, counters, ticks, highlighters, a total landing.
- **Suits:** services whose product is information: bookkeeping, accounting, legal, SaaS, analytics, insurance, consultancies; any brand with strong type and no natural imagery. **Not:** food, places, makers (they have better imagery), or a site whose hero is already a live type animation (do not repeat the same idea as video).
- **Section:** hero (when the signature is a document or number), proof (a number landing), product (what you get back). Close only as a short type beat, rarely.
- **Length:** 8 to 12 s. **Captions:** the type is the caption; still give the words as HTML. **Sound:** none.
- **Style match:** the site's display and text faces with their measured settings, tabular figures on numbers, the third colour on the line "now", the accent on finished states. Every number must be computed or real; sample data is worded as an example in the copy ("for example, a month of 14 lines"), never labelled on screen.
- **Budget:** 1.5 to 2.7 MB at 1080p (text edges are expensive in H.264); 720p about 1.1 MB.
- **Choose it over** live animation only when the page can not run it live (an email, a social cut, a heavy page) or the site needs the same piece in many places. On the site itself a live type animation is usually better: sharper text, selectable, translatable, smaller. Judgment, not measured.

### 2.5 Ambient seamless loop (rendered: an oyster-bar example)
- **What:** a scene with no story and no text that loops without a seam: water, weather, light, smoke, steam, leaves, a slow pan over a place.
- **Suits:** places and hospitality (restaurants, bars, hotels, tours, farms), wellness, any brand whose mood is the place. **Not:** sites where the hero must explain a service in seconds (it adds mood, not meaning), or busy pages already full of motion.
- **Section:** hero background or a section background behind a headline. Never in process or proof.
- **Length:** 6 to 20 s (measured hero loops, median about 12 s); one full cycle of every motion. **Captions:** none. **Sound:** none.
- **Style match:** solid shapes in the site's backdrop tokens with low contrast; the third colour at most as a tiny marker (the lemon dot in the example); the top half quiet so the headline sits there.
- **Budget:** the cheapest kind: 0.9 MB at 1080p and 0.75 MB at 720p for 15 s. Keep motion slow; avoid gradients (banding) and grain (bits).
- **Choose it over** a photo when movement is the point (the tide moves); over a live canvas when the loop is fixed and the page already runs a lot of JS. Real stock footage beats it when the brand is photo-led.

### 2.6 Isometric or paper cut-out process explainer (rendered: a plant-shop example, cut-out)
- **What:** flat pieces (paper cut-outs with lift shadows, or isometric blocks) moving step by step, a numbered step and a caption per step.
- **Suits:** any "how it works" with physical steps: repotting, installs, cleaning, dental visits, deliveries, onboarding; makers and shops. Isometric blocks suit software, logistics and buildings. **Not:** emotional stories (no faces), abstract services with no objects.
- **Section:** process, or a care or "what happens at your visit" section.
- **Length:** 12 to 16 s, 3 to 4 steps of 3 to 4 s. **Captions:** yes, with "STEP n OF 4". **Sound:** none.
- **Style match:** pieces in the site's drawing neutrals, the ground is the site backdrop, the third colour on the one object that changes (the terracotta pot in the example); shadows use the ground hue, not grey.
- **Budget:** 2 to 2.6 MB at 1080p, 1.1 MB at 720p.
- **Choose it over** the character film when the steps are about objects, not a person; over a live stepper when the steps need no input (a stepper the visitor drives beats a video when choice matters).

### 2.7 Real stock video (not rendered; guidance from imagery.md 2.2 and the sources)
- **What:** licensed footage (Pexels video first): hands at work, a room, a landscape, a product being used.
- **Suits:** restaurants, fitness, hospitality, tours, trades (work in progress), makers. **Not:** a direction with no photography, personal brands and creative services (stock never stands in for the person or their work), clinics where a stock patient reads as fake.
- **Section:** hero (6 to 20 s loop), the work, the place. Never process (measured sites draw it).
- **Length:** 6 to 15 s cut to one shot or three shots. **Captions:** none on a background; a story with sound is click to play with controls. **Sound:** never autoplayed.
- **Style match:** graded to the palette like photos (imagery.md 3.3), an overlay in the ground colour for headline contrast, the third colour never as a tint.
- **Budget:** 1.5 to 3 MB at 1080p after re-encode (stock arrives at 10 to 50 MB; always re-encode, strip audio, 720p if the box is small). Measured on a food-brand site: 1.9 to 14 MB clips in 160 px boxes.
- **Choose it over** generated video whenever real material is what persuades (the food, the room, the crew) and the direction uses photography (stock within its licence).

### 2.8 Screen-recording style product demo (not rendered)
- **What:** the product's interface in use: a cursor, a form filling, a result appearing. Ideally rebuilt as a drawn UI and rendered with `renderFrame(t)` (crisp, on-brand, no private data) rather than a raw capture.
- **Suits:** SaaS, apps, booking tools, client portals, any site where the product is software. **Not:** service businesses without software (a fake dashboard is dishonest).
- **Section:** product or features, hero on SaaS. **Length:** 8 to 20 s per feature, one task per clip. **Captions:** a short label per step. **Sound:** none autoplayed.
- **Style match:** the real interface (or its faithful redraw) inside a frame in the site's radius; cursor and highlight in the third colour.
- **Budget:** 1 to 2.5 MB at 1080p (flat UI compresses well).
- **Choose it over** screenshots when the flow matters; over a live embedded demo when the page must stay light. Must show the real product: never invented features (honesty rule).

### 2.9 Stop-motion style (not rendered)
- **What:** generated scenes stepped at 8 to 12 fps with slight per-frame jitter of each piece, as if moved by hand; real stop-motion needs photography.
- **Suits:** craft, food, toys, kids' brands, makers who want handmade warmth. **Not:** precise brands (finance, medical, trades selling exactness), where jitter reads as sloppy.
- **Section:** process or the making; a short hero accent. **Length:** 6 to 12 s. **Captions:** optional. **Sound:** none.
- **Style match:** the cut-out kind (2.6) with time quantised (render at 30 fps, hold each pose for 3 frames) and a seeded per-piece jitter of 1 to 2 px. **Budget:** under 2 MB (held frames compress well).
- **Choose it over** the smooth cut-out when the brand voice is handmade.

### 2.10 Data-viz animation (not rendered)
- **What:** a chart that builds: lines drawing, bars rising, a map filling, with real data.
- **Suits:** analytics, finance, energy, research, public sector, any claim that is a number over time. **Not:** sites with no real data (an invented chart breaks the honesty rule).
- **Section:** proof or product. **Length:** 6 to 10 s, one chart. **Captions:** the chart's title and source as HTML next to it. **Sound:** none.
- **Style match:** the site's chart tokens; the third colour on the one series or point the story is about.
- **Budget:** under 1.5 MB. **Choose it over** a live chart almost never on the site itself: a live SVG chart is sharper, accessible and smaller. Video only for social cuts or when the chart must play in an email or a slide. Judgment.

---

## 3. Summary: kind x section

Y = default fit, ok = acceptable in the conditions above, no = do not.

| Kind | Hero | Process | Proof | Product | Background | Close |
|---|---|---|---|---|---|---|
| 2D character film | ok (if signature) | Y | no | no | no | no |
| Stick-figure explainer | ok (line-drawn sites) | Y | no | no | no | no |
| 3D scene or product | Y (product-led) | no (service) / ok (assembly) | no | Y | ok (slow turntable) | no |
| Kinetic typography | Y (document or number signature) | ok | Y (a number landing) | ok | no | ok (one short beat) |
| Ambient loop | Y | no | no | no | Y | ok (closing mood, muted) |
| Cut-out or isometric process | no | Y | no | ok (how it is made) | no | no |
| Real stock video (photo-led directions) | Y | no | ok (real work, real place) | ok (product in use) | Y | no |
| Screen-recording demo | Y (SaaS) | ok (software flow) | no | Y | no | no |
| Stop-motion style | ok (accent) | Y (craft) | no | ok | no | no |
| Data-viz animation | no | no | Y (real data only) | ok | no | no |

Placement limits (imagery.md 3.2): one video per site and at most one autoplaying video in view; the close is type and colour by default.

---

## 4. Decision procedure

### 4.1 Site-brief step 5 (the one direction)
After the photo plan in imagery.md 4.1:
1. **Find the beat.** Walk STORY.md and mark the beats that are a change over time (before and after, steps, a number arriving, a place moving). Only those may get a video; a state gets a photo or an illustration.
2. **Pick the kind by section** from the table in section 3, then filter by the site's illustration language: line art takes stick explainers; solid fills take character films and cut-outs; documents and numbers take kinetic type; a product or material takes 3D (or a photo when the direction uses photos); a place takes an ambient loop (or stock footage within its licence).
3. **One video per site.** Pick exactly one: a kind from section 3 or a locked style from [video-styles.md](video-styles.md) (a style there counts as the one video). Generated kinds, stock footage within its licence (2.7, graded to the palette) and the client's footage are all allowed; a screen recording only of the client's real software, preferably redrawn. Default: the process film. A hero video only if the hero has no live signature animation already (one entrance moment per page, DNA rule); a 2D character film suits the hero when the category's people are better drawn than shot (clinics, childcare).
4. **Check against what is live on the page.** If the same idea already runs as a live animation (for example a live hero statement on a bookkeeper site, or a live tide gauge on an oyster-bar site), do not add the same idea as a video. Pick a different beat or no video.
5. **Write the video in DNA.md's Video section and Imagery plan:** section, kind, beats and captions (at most 8 words each), the one object the third colour marks, length, poster time, and source (code-made, stock with URL and licence, client).
6. **Budget check before building the direction:** the video at most 3 MB at 1080p and a 720p variant for phones; an ambient loop video under 1.5 MB. Build the video at 720p first; render 1080p only at lock.

### 4.2 Step 6 (lock)
1. Render the final 1080p MP4, WebM, poster and 720p with `render-video.mjs`; pick the poster at the payoff frame (ambient: any frame where the headline area is quiet).
2. Pull three frames from the encoded MP4 and look at them; fix anything broken (text over busy areas, objects passing through others, a colour used outside its role); one revision, then change approach.
3. Record the video in OWNERSHIP.md (own sites: BRIEF.md "Assets and licences") as code-made (or stock with licence) and add its captions to STORY.md as the HTML text.
4. Embed with imagery.md 7.3 (poster, pause button, reduced-motion still, observer that plays near the viewport). Above the fold: `preload="metadata"`, autoplay, preloaded small poster.

---

## 5. When not to use video at all
- The beat is a state, not a change (use a photo or an illustration).
- The page already has its one entrance moment and its ambient loops (DNA motion budget: no endless loop outside the one video; motion settles within 5 s, motion.md "Reduced motion and the 5 second rule", item 3).
- The visitor must do something with it (a calculator, a stepper, a gauge): build it live and interactive.
- The site has no honest content for it (no real product to demo, no real data to chart).

---

## 6. Technical notes from the renders
- **Fonts:** copy the site's own latin woff2 from `out/_next/static/media/` (the `@font-face` with `unicode-range:U+??` in the built CSS is the latin subset) into the scene folder; never hotlink.
- **3D:** three 0.186.1 ships ES modules only (`three.cjs` re-exports ESM and is deprecated), so the scene must be served over HTTP; the renderer accepts an `http://127.0.0.1` URL. Use `preserveDrawingBuffer: true`, render inside `renderFrame`, convert OKLCH tokens to linear sRGB in code, seed any randomness.
- **Bitrate:** H.264 overshoots its target on shaded or text-heavy frames (3D: 2926 kbps for a 2500 target); check the size and re-render with a lower `--mp4-kbps` when over 3 MB. VP9 undershoots on flat art and can overshoot on grain (a dotted paper film came out 4.9 MB against a 2.3 MB MP4); one MP4 source plays in Chromium and Safari.
- **Seamless loops:** make every motion periodic in the loop length (whole cycles), no fade. The source seam measured equal to a normal frame step (54.26 vs 54.35 dB PSNR), but the encoded MP4 seam is softer (47.5 dB) because the first frame is a keyframe and the last is the end of a GOP. Not visible on a dim ambient loop; if it shows, encode the loop as one GOP (`-g` equal to the frame count), which `render-video.mjs` does not offer today.
- **CSS beats SVG attributes:** a class `fill` overrides a `fill` attribute set by script; set `style.fill` when animating colour on a classed element.
- **Tabular figures:** Schibsted Grotesk and Public Sans tabular figures (and Schibsted's tabular comma) are wide; use `tabular-nums` on amounts only, never on running text.

---

## 7. Sources
Entries marked (summary) are cited from their published summaries.
- imagery.md sections 2.2 (measured video use on 18 sites), 3.2, 3.5, 3.6, 7 (this repository).
- web.dev, "Replace animated GIFs with video": https://web.dev/articles/replace-gifs-with-videos (muted, loop, playsinline autoplay; WebM and MP4 sources; video without a poster is not an LCP candidate) (summary).
- web.dev, "Video performance": https://web.dev/learn/performance/video-performance and "Going beyond images with basic video": https://web.dev/articles/video-basics (summary).
- Mux, "Guidelines for better website background videos": https://www.mux.com/articles/guidelines-for-better-website-background-videos (fetched: about 720p is enough unless full-screen focus; avoid big movement and sharp brightness changes; keep key content away from the sides; overlay to dim; pause when out of view or after some loops; poster). Vendor article.
- WCAG 2.2 success criterion 2.2.2 Pause, Stop, Hide (pause control for motion over 5 s), as cited in imagery.md 3.4.
- NN/g, "Video usability": https://www.nngroup.com/articles/video-usability (summary: unrequested autoplay and sound annoy users, which matches the measured "always muted" pattern).

---

## 8. Known limits
- Only "real stock video" and "ambient loop" are backed by the measured video table (imagery.md 2.2); the fits for stick explainers, 3D, kinetic type, cut-outs, screen demos, stop-motion and data-viz are judgment from five example videos and general practice. Treat them as starting points, and correct the kind x section table when sites known for a kind (Stripe and Linear for product demos, Apple product pages for 3D turntables, Headspace and Duolingo for character and cut-out work) show otherwise.
- A client-facing film needs one more craft pass per kind than the examples got: modelled objects instead of primitive boxes, lit surfaces instead of flat ones, faces and hands on figures.
