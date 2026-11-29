# Video styles beyond flat 2D

Rule source for media styles beyond flat 2D. Read with video-kinds.md: this file adds the locked realism styles M1 to M4 and the rule for varying style between sites.

Status: in use (integrated into the skills). Companion to `<plugin>/skills/build-site/references/video-kinds.md` (what kind of video goes where) and `imagery.md` (photos, stock, the renderer). Read both of those files before using this one.

Why these styles: the rendered kinds in video-kinds.md (character film, stick explainer, kinetic type, cut-out, ambient loop, one primitive 3D scene) are all flat-shaded, caption-led, play-only files. None has real light and material, none uses a real photograph, and none lets the visitor touch it. The styles below add those three axes: **material realism** (PBR 3D with soft shadows and depth of field), **photographic realism** (a cinemagraph from an open photo), and **interaction** (a drag-scrubbed sequence, a live shader field the visitor can stop).

Constraints assumed: code only (three.js 0.186.1 pinned in the factory's `<plugin>/tools` (the render tool's own pin, separate from the site's three pin in 03-setup), canvas, SVG, WebGL, ffmpeg 8, sharp from the site's own `node_modules`); no image or video model; no paid footage; Openverse photos with credit. **Openverse has no video search:** `https://api.openverse.org/v1/videos/` returns 404 and `/v1/audio/` returns 200 (curl, 2026-11-27). Openly licensed footage therefore cannot come through Openverse; Wikimedia Commons video is a possible route, not tested.

---

## 1. Research: the styles, how they are built, what they cost

Cost = what it takes with code-only tools. "Measured" means a number from section 2; everything else is judgment or a cited source.

| Style | What it is | How it is built | Cost with code-only tools | Suits (business, section) | File and performance budget |
|---|---|---|---|---|---|
| **Scroll- or drag-scrubbed image sequence** (Apple AirPods Pro technique) | A pre-rendered sequence of frames drawn to one canvas; scroll position or a drag picks the frame. The object turns, opens or moves under the visitor's hand. | Render N frames (three.js), encode to WebP, preload all, `drawImage` the frame for the current progress into a sticky canvas inside a tall track; a slider gives keyboard access. CSS-Tricks' AirPods recreation: 148 numbered JPEGs, fixed canvas, a 500vh body; its multi-instance demo moved about 55.8 MB, and Apple serves a single still on slow mobile. A video with `currentTime` is the alternative, but seeking a normal encode snaps to keyframes; all-intra (`-g 1`) fixes accuracy at a size cost and still does not make seeks fast in WebKit. | Low to medium. Measured: 60 frames rendered in about 21 s; WebP in 8 s. | Anything with one physical movement worth trying: physio and sports (a joint), products that open, fold or assemble (bags, furniture, devices), tools, vehicles. Hero or the product section; the signature piece on product sites. | Measured: 60 frames at 1600x1000 = 1.15 MB opaque, 2.38 MB with alpha; 960 px set 0.58 MB opaque, 1.77 MB alpha. Rule: 40 to 80 frames, under 2.5 MB desktop and 1.5 MB phone, phone set at 960 px, first frame loaded first. |
| **Lifelike 3D render loop** (PBR materials, HDR environment light, soft shadows, depth of field) | A short seamless film of a modelled object in believable light: cloth sheen, paper, metal, glass. | three.js `MeshPhysicalMaterial` (sheen, clearcoat, bump), `RoomEnvironment` through PMREM for image-based light, `PCFShadowMap` with `shadow.radius`, ACES tone mapping, `BokehPass` for depth of field (three.js docs and the `webgl_postprocessing_dof2` example), fog into the backdrop colour, every motion periodic in the loop. | Medium to high. Measured: 0.82 s per frame at 1080p with depth of field (296 s for 12 s). Modelling is the real cost: primitives read as CG. | Physical products and materials where touch sells: books, ceramics, textiles, bottles, furniture, jewellery, tools. Hero background, product, "the work". Not services without an object. | Measured 2.76 MB MP4 at 1080p for 12 s at 1900 kbps. Budget 2 to 3 MB at 1080p, 720p variant about 1.4 MB. Prefer the file over live three.js for a fixed scene (three is about 700 KB of JS plus GPU work on phones). |
| **Cinemagraph** (still photo, one part moving) | A real photograph where only one thing moves: steam, bubbles, a flame, a curtain, water. | From a still (Openverse in the prototype): a WebGL fragment shader that masks the moving region from the photo's own pixels (colour and brightness), adds the motion there (refraction wobble, particles, flicker) and leaves the rest untouched. Real cinemagraphs mask a video; with no footage the motion is synthesised on a still. | Low. Measured: 10 s rendered in 38 s; about 3.3 KB gzipped of code plus the photo for the live version. Finding the photo is the slow part. | Food and drink, cafes, bakeries, breweries, hospitality, spas: anywhere one real sensory detail (fizz, steam, candle) sells. Hero, the product, a "the place" card. A cited 2016 case study saw 20% more contact-form submissions with a cinemagraph hero (one site, dated). | Measured 1.34 MB MP4 for 10 s at 768x1024. Live version: the photo (64 KB in the prototype) plus 3 KB of code, which is far lighter than the video; prefer live when the page can run WebGL, the file for reduced-risk placements. |
| **Generative or shader background** (domain-warped noise, flow fields) | A living backdrop made by maths: ink in water, aurora, silk, smoke. Can answer the pointer. | One full-screen fragment shader: simplex noise, fbm with domain warping, time entered as a point on a circle so it is periodic; render at half resolution and scale up; grain to stop banding. | Low. Measured: renderer 51.5 s for a 12 s loop; live 4.2 KB gzipped, 60 fps even in SwiftShader at half resolution. | Calm or premium services with no natural imagery: clinics, therapy, finance, SaaS, studios, wellness. Hero background, a quiet chapter backdrop, the close. Not where the page must show a real thing. | Live: about 4 KB plus fonts. As video 1.5 MB at 1080p for 12 s (1000 kbps). Live wins on size and interactivity; keep the video for reduced-motion-safe placements or social cuts. |
| **2.5D photo parallax** (depth-map displacement) | A still photo that shifts in depth as the pointer or scroll moves. | Codrops (2019) shifts the photo's texture coordinates by `mouse * depth`, with a grey depth map painted by hand; newer Codrops pieces (2025 scanning effect, 2026 relighting) use the same depth maps. Without a depth model, the depth map must be painted or built from cut-out layers. | Medium: the depth map is manual work per photo; edges tear if the map is rough. | Places and rooms: restaurants, hotels, tours, studios, a clinic room. Hero, "the place". | Photo plus a depth map (two images, about 150 to 300 KB) plus 3 KB of shader. Not yet run on a live site. |
| **Macro product loop** | A very close, slow camera move over a material: weave, grain, glaze, pour. | A variant of the lifelike 3D loop with a long lens and shallow focus, or a real macro clip. The book prototype (section 2.2) is in this family. | As 3D render loop. | Makers and materials. Product and texture breaks between sections. | As 3D render loop. |
| **Particle and fluid simulation** | Thousands of points or a fluid that respond to the pointer, or morph between shapes. | GPGPU particles in three.js (Codrops, Dec 2024, "Dreamy Particle Effect with Three.js and GPGPU"); GPU stable fluids (Awwwards lists WebGL fluid as an element). | Medium to high for a convincing sim; heavy on phones. | Tech, analytics, energy, creative studios. Hero. Rarely for small local businesses (reads as tech). | Live only, 10 to 30 KB code plus three if used; GPU cost on phones. Not yet run on a live site. |
| **Clay or plasticine 3D** | Soft, matte, rounded 3D pieces that look hand-modelled. | three.js physical material with high roughness, subtle subsurface tint, ambient occlusion pass (Codrops case study of Clay Boan's portfolio: three.js, pmndrs postprocessing, N8AO). | Medium: rounded modelling plus an AO pass. | Kids, education, playful consumer brands, food. Process or hero. | As 3D render loop. Not yet run on a live site. |
| **Isometric 3D diorama** | A small room or scene in a fixed isometric camera, often baked light. | Blender or code-built scene; Codrops 2026 ULTRAGRID case study shipped one through Spline; a 2026 three.js diorama snippet uses baked lighting. | Medium to high to model in code. | Logistics, software, buildings, "how our shop works". Process. | 2 to 3 MB as video; Speckyboy calls isometric illustration "a small, promising trend" (2025). Not yet run on a live site. |
| **Mixed media (photo cut-outs animated)** | Real photo cut-outs moved like paper, with drawn marks. | Cut-outs need a clean background or manual masks (no subject cut-out tool assumed); then the cut-out renderer kind from video-kinds 2.6. | Medium, limited by masking. | Personal brands, makers, food. Process, about. | 2 to 2.6 MB at 1080p (the cut-out kind's measured range). Not yet run on a live site. |
| **Hand-drawn frame-by-frame or rotoscope style** | Drawn on twos with a "boiling" line, like traditional animation. | SVG paths with a seeded per-frame jitter held for 2 frames; rotoscope needs reference footage. | Medium. Search found no trend source for rotoscope on the web; line art and custom illustration are named in 2025 roundups (Framer, Muzli). | Craft, kids, editorial brands. Process accent. | Under 2 MB (held frames compress well). Not yet run on a live site. |
| **Data-driven motion** | A chart or map that builds from real data. | Live SVG or canvas is better on the page (video-kinds 2.10). | Low. | Finance, energy, analytics. Proof. | Live, a few KB. Covered by video-kinds. |
| **Interactive video (hotspots, branching, drag to scrub)** | A video the visitor steers: hotspots open details, choices branch, a drag scrubs. | Drag-to-scrub is best done as an image sequence (above), since `currentTime` seeking snaps to keyframes; hotspots are HTML buttons positioned over a paused frame; branching is two or three short files. | Low to medium. | Products with parts (hotspots on a render), services with choices (branching). | Per clip as the kind used. Prototyped as the scrub sequence. |

Patterns across the research:
1. **Realism on the web is usually pre-rendered, then made interactive** (Apple sequences, scrubbed renders), not live photoreal 3D. That fits the factory's pipeline exactly: render frames headless, ship images.
2. **Live code beats video for anything generative** (shader fields, particles, cinemagraph on a still): kilobytes instead of megabytes, sharp at any size, and it can answer the visitor.
3. **The gap to premium is modelling and light, not the technique.** The 3D trade scene in video-kinds and the book prototype use the same pipeline; the book reads more real because of soft raking light, a material with sheen and bump, fog into the backdrop and depth of field.

---

## 2. The four prototypes

The original study's prototype files are not included; the numbers below are what they measured. Rendered with the pinned playwright-core 1.65.0 and chrome-headless-shell 1254 (SwiftShader, no GPU) through `render-video.mjs` unless noted, on an 8 GB laptop. Sizes in bytes as written. Three frames per video were pulled from the encoded MP4 and looked at. A scene that uses ES modules is served over http for the render (`python3 -m http.server --bind 127.0.0.1`).

### 2.1 (a) Drag- and scroll-scrubbed image sequence: a physio site, "straighten the knee yourself"

- **What it shows:** a wooden artist's mannequin leg (procedural seeded wood grain, clearcoat, ball joints) lying on a navy padded treatment bench with chrome legs, pink kinesiology tape on the front of the thigh, down the shin and as an anchor band below the knee. The knee goes from 95 degrees bent (shin hanging) to straight (a seated knee extension, the clinic's own test movement). Palette and type from the site's DNA: a bright ground, a dark tone for the bench and controls, a pale card, the site's text face, and the third colour only on the tape and on the "where you are" tag.
- **Interaction:** drag up straightens, drag down bends (6 px per frame); a range input (arrows, Home, End) for keyboard and screen readers; scrolling the 260vh pinned track scrubs too. Live readout of the knee bend in degrees.
- **Numbers:** render 60 frames at 1600x1000: 21.1 s opaque through `render-video.mjs --keep-frames`, 20.9 s with alpha through a PNG capture with `omitBackground`. WebP (sharp, q72, effort 6): opaque 1,152,474 for 60 frames (19.2 KB each) at 1600 px and 575,886 at 960 px; with alpha 2,378,278 at 1600 and 1,770,270 at 960 (the soft shadow and anti-aliased edges are costly in the alpha plane; `alphaQuality: 50` brought a 10-frame sample down to 29.9 KB and 18.6 KB per frame). The opaque 2 s sweep as an MP4: 370,804. All-intra H.264 of the same 60 frames: 1,004,685. Test (pinned Chromium, 1440x900 and 375x812): all 60 frames load, a 180 px drag moved the readout 95 to 47 degrees, End on the slider reached 0, `drawImage` about 6 ms per frame (measured with another render running; 0.45 ms when idle).
- **Faults found by looking at frames, and the fixes:** the leg was small on a big bench (camera pulled in); the tape was buried (rebuilt from the limb's own surface profile); the shin lathe drew inside-out (LatheGeometry needs y increasing for outward normals, and the shin profile ran downward); the render background did not match the page ground (tone mapping lifts the cyc colour), so frames were rendered with alpha and a shadow-only floor, and the frame's cut edges faded with a CSS mask, so the page's one backdrop runs straight through the object.
- **What the frames show:** knee bent with the shin hanging off the bench edge and the foot under it; knee at about half bend with the shin and its tape angled out; leg straight with the foot pointing up and the shin tape on top. Soft bench shadow on the floor in each.

### 2.2 (b) Lifelike 3D render loop: a bookbinder site, "the mended book in window light"

- **What it shows:** one cloth-bound book lying on the paper bench, seen low and close. Aubergine book cloth (the site's cloth token) with a seeded weave bump, rubbed corners and sheen; a text block whose edges show the page lines and the signature boundaries; a rounded spine; the jade silk headband and ribbon marker (the third colour, marking the reader's place). Warm raking window light from the left with soft shadows, cool fill, dust motes in the beam, depth of field focused on the spine head so the far corner and the back fall soft, fog that carries the bench into the cloth-deep backdrop. The camera arcs slowly; the ribbon's free end sways and lifts; every motion is periodic in 12 s.
- **Numbers:** 1920x1080, 12 s, 360 frames; render 296.1 s (0.82 s per frame, depth of field included), encode 19.3 s. MP4 2,761,288 at `--mp4-kbps 1900` (1841 kbps), WebM 2,161,294, poster 41,431. Loop seam PSNR last to first frame 33.92 dB against 34.22 dB for a normal step (seamless).
- **Faults found by looking at frames, and the fixes:** from far away it looked like a flat purple box (camera too far, environment light too strong, the spine half-cylinder flapped out as a sheet, the ribbon hidden behind the book); then the horizon was a hard line and the ribbon went white in the light (sheen colour too light). Fixed with a close low camera, a raking key, a flattened full-cylinder spine, the ribbon moved to the head, fog into the backdrop, a jade sheen.
- **What the frames show:** the spine head close and sharp with the jade headband and the ribbon curling out across the paper, the far end of the book blurred, a soft gradient into the dark cloth backdrop with a few motes; the angle shifts between frames.
- **Honest level:** clearly not flat (light, shadow, focus, material), but still reads as a clean render, not a photograph: the cloth is smooth at video scale and the page block is a box.

### 2.3 Cinemagraph from an open photo: a drinks-maker site, "only the fizz moves"

- **Source and licence:** "kombucha w/ light" by inkdroid (Ed Summers), CC BY 2.0, https://www.flickr.com/photos/17762186@N00/3288650435, found through the Openverse API; licence confirmed on the Flickr page (2026-11-27). The source file is 768x1024, 63,501 bytes. Credit line needed on the page: "Photo: inkdroid (Ed Summers), CC BY 2.0". The page works live with `?live` and through the renderer.
- **What it shows:** a real swing-top bottle of kombucha held up against a lamp in a dark room, glowing gold. Only the fizz moves (the third colour's job: marking the fizz): 58 bubbles rise in two nucleation streams and scattered, speeding up and growing as they rise, popping at the surface; 22 tiny bubbles jiggle under the meniscus; the brew shimmers by about one pixel. The moving region is masked from the photo's own gold pixels, so the thumb and hand occlude the bubbles with no hand masking. The darkest shadows are graded toward the site's brew-room token.
- **Numbers:** 768x1024 (the photo's own size), 10 s, 300 frames; render 38.0 s, encode 9.3 s. MP4 1,341,391 (1073 kbps), WebM 1,032,240, poster 26,114. Live version: 3,347 bytes gzipped of HTML and shader plus the 63,501-byte photo. Seam PSNR 39.80 dB against 42.50 dB for a normal step (seamless to the eye; bubbles that pop at the wrap account for the gap).
- **Fault found by looking at frames, and the fix:** bubbles that are too big and too even read as drawn circles; make them smaller, set them into nucleation streams, and add the meniscus foam.
- **What the frames show:** the same still bottle, hand and room in all three; only the bubble positions differ, with columns of fine bubbles and a line of foam under the surface.
- **Limit:** the photo is 768 px wide; it carries a card or a half-width panel, not a full-bleed 1920 hero.

### 2.4 Generative shader backdrop: a dental site, "the room waits for you"

- **What it shows:** a slow dusk field of smoky, silk-like currents (3D simplex noise, domain-warped fbm, time on a circle so it is periodic) in the site's dusk and deep tones with faint mint ridges, fading out behind the text column, and one soft amber pool of lamp light (the third colour, marking the pause). Live, the lamp follows the pointer. The amber "Hold to pause" button eases the whole field and the lamp to a stop while held and back when released (pointer and Space or Enter, `aria-pressed`), which is the site's promise. Lora headline, Albert Sans text. A `?rec` mode gives the bare field for the renderer.
- **Numbers:** live: 4,170 bytes gzipped (8,843 raw), no image or video, rendered at half resolution; 60.5 fps in SwiftShader at 1440x900. Test: mean pixel change over 1.5 s 3.72 while running, 0.01 while held (a lamp that keeps drifting toward the pointer while held measured 1.56; the lamp must wait too); reduced motion: 0.00 (one still frame). Video: 1920x1080, 12 s, render 51.5 s, encode 22.2 s, MP4 1,499,518 (1000 kbps), WebM 1,025,110, poster 21,473; seam PSNR 40.66 dB against 43.06 dB.
- **Fault found by looking at frames, and the fix:** busy, thin contour lines read as a topographic map and an additive amber goes muddy pink; lower the noise frequency and octaves, widen and dim the ridges, and mix the amber in as light instead of adding it.
- **What the frames show:** soft navy smoke with pale mint edges on the right half, the warm amber glow in a different place each time, the left third quiet.

---

## 3. Locked video ideas

The factory's video and motion-media styles. They are named M1 to M4 (M for media). Each site has ONE video: either one style from group M (realism or interaction) or one kind from video-kinds (the 2D kinds). A group M style counts as that one video. All of them obey the factory standard (richness-layers.md): drawn and animated page, third-colour story beats, one continuous backdrop.

**How every style fits the factory standard (applies to all rows):**
- **One continuous backdrop:** the media sits on the page's ground, never in a box of a different colour. 3D renders either use the site's ground colour as their background and fog the floor into it, or render with alpha and a shadow-only floor, with cut edges masked into the ground (prototype a). Shader fields are the backdrop itself. A photo cinemagraph sits in a card or a shaped frame from the site's shape language, graded toward the palette.
- **Third-colour beat:** the third colour marks exactly the one thing that moves or matters (the tape, the ribbon, the fizz, the lamp) and nothing else in the frame.
- **Drawn and animated page:** these are one beat of the page, not the whole page. The rest stays the site's own illustration and motion. At most one style from group M per page.
- **Accessibility:** interactive pieces have a keyboard path (a slider or a button) and a live text readout; loops longer than 5 s exist only in the one video, with a pause control in its own frame; reduced motion shows a still (or the interactive piece without autoplay).

### M1. Scrubbed 3D sequence (interactive)
- **When:** the business has one physical movement or transformation the visitor would want to try: a joint bending, a product opening, assembling, folding, filling.
- **Business and section:** physio, sports, chiropractic, fitness equipment, furniture, bags, devices, tools. The signature piece or the product or mechanism section; hero on product sites.
- **Build:** three.js scene with `window.renderFrame(t)` mapping frame index to the movement (linear in the movement so a drag feels even); render 40 to 80 frames at 1600x1000 (`render-video.mjs --keep-frames`, or a PNG capture with `omitBackground` for alpha); sharp to WebP q72 at 1600 and 960 px; canvas in a sticky stage inside a 200 to 300vh track; preload frame 0 first then the rest; pointer drag plus a range input plus scroll; clear the canvas before each draw when frames have alpha.
- **Budget:** under 2.5 MB desktop set, under 1.5 MB phone set (alpha costs about 2x; use `alphaQuality` 50 or render opaque on the exact ground colour if the budget is tight). Measured: 1.15 MB opaque, 2.38 MB alpha for 60 frames at 1600.

**3D by cost and risk:** only the hero object is real 3D (a model or a scene); small decorative pieces (crumbs, sparks, leaves, ice) are drawn or built in code. Generated 3D gets precise real objects wrong (a client's actual product, a car, a building), so a real product is shown from real photos or a film made from real reference photos, never invented geometry. Show the paid generation cost to the owner before spending.

**Scroll-tied films and generated 3D:** for a film tied to scroll (rendered in code or made with an AI video tool the owner uses) and for grabbable 3D products, follow [scroll-film-and-3d.md](scroll-film-and-3d.md): one clip per scene, `encode-scrub.mjs`, the tested scroll-film component, packaging built in code, models optimised with glTF-Transform.

### M2. Lifelike 3D render loop
- **When:** the product or material sells by touch and light, and there is no good photo of it yet.
- **Business and section:** makers, books, ceramics, textiles, bottles, furniture, jewellery. Hero background or the product section; a macro texture break between chapters.
- **Build:** three.js `MeshPhysicalMaterial` (sheen for cloth, clearcoat for glaze or lacquer, bump from a seeded canvas texture), `RoomEnvironment` via PMREM at low intensity, one raking key with `PCFShadowMap` and `shadow.radius` 6 to 10, ACES tone mapping, `BokehPass` focused on the hero detail, `Fog` in the backdrop colour so the floor melts into the page ground, every motion periodic in the loop length; render with `render-video.mjs`; model real detail (bevels, turn-ins, a rounded spine), since primitives read as CG.
- **Budget:** 2 to 3 MB MP4 at 1080p (`--mp4-kbps 1900`), 720p variant about 1.4 MB, about 0.8 s per frame to render with depth of field (5 minutes for 12 s).

### M3. Cinemagraph from an open or client photo
- **When:** one real sensory detail sells the business (fizz, steam, candle flame, water, a curtain in a breeze) and a good photo exists (the client's, Pexels or Openverse cc0, pdm, by, by-sa).
- **Business and section:** food and drink, cafes, bakeries, breweries, restaurants, spas, hotels. Hero card, the product, "the place".
- **Build:** one WebGL fragment shader on the photo: a mask from the photo's own colour and brightness inside a rough box (so hands and objects in front occlude the motion for free), motion only inside the mask (seeded particles that rise or drift, a small refraction wobble, a light flicker), every motion periodic; grade shadows toward the palette in the same shader. Ship live (`?live` mode with requestAnimationFrame, pause control, reduced motion shows the still) and render a video fallback with `render-video.mjs`. Record the photo's licence in OWNERSHIP.md and put the credit line in the footer for by and by-sa.
- **Budget:** live: photo (AVIF or WebP, under 200 KB) plus about 3 KB of code; video: about 1.3 MB for 10 s at 768x1024. Photo width decides the box: never upscale past 1.5x.

### M4. Generative shader backdrop (live, interactive)
- **When:** the business has no natural imagery or should feel calm and premium, and the backdrop itself can carry the mood.
- **Business and section:** clinics, therapy, dental, finance, legal, SaaS, studios, wellness. Hero background, a quiet chapter backdrop, the close.
- **Build:** one full-screen fragment shader at half resolution: simplex noise, 3-octave fbm with domain warping, time as a point on a circle (periodic), palette tokens converted to linear RGB, the third colour as one soft light that follows the pointer, a grain term against banding, ridges faded out behind the text column; one control that changes the field in the site's story (hold to pause in the prototype); reduced motion draws one frame. Record a 12 s `?rec` video only if a placement cannot run WebGL.
- **Budget:** about 4 KB gzipped, 60 fps at half resolution in software rendering; video fallback 1.5 MB at 1080p.

### Kept from video-kinds (the flat styles)
The 2D character film, stick explainer, kinetic type, cut-out process and ambient loop stay valid for process and story beats (video-kinds section 2). They are the default for "how it works"; group M styles are for hero, product and signature beats.

### Not locked yet (researched options)
2.5D photo parallax (needs a hand-painted depth map per photo), particle and fluid simulations (read as tech, heavy on phones), clay 3D, isometric dioramas, mixed-media cut-outs, rotoscope. Each needs a prototype before it enters the list.

---

## 4. Rule for varying the style between sites

1. **Record the media style in the ledger** next to fonts, palette and signature: for each site the group M style it uses (M1 to M4 or none) and the video-kinds kind it uses.
2. **No two consecutive sites in the ledger use the same group M style,** and no style appears on more than 2 of the last 6 sites. Same rule for the video-kinds kind (no repeat back to back).
3. **Within one site, one video: one group M style or one video-kinds kind, not both,** and never two media pieces of the same family (two 3D pieces, two shader pieces) on one page. At most one autoplaying video in view stays as a separate rule.
4. **Pick by the business, then break ties by the ledger:** physical movement leads to M1, material leads to M2, a sensory detail in a real photo leads to M3, no imagery leads to M4. If the natural pick is blocked by rule 2, take the next fit, or none, and say so in DNA.md.
5. **Vary inside a style too:** the camera (low macro, side profile, top-down), the light (raking window, studio soft box, night lamp) and the motion (scrub, orbit, rise) must differ from the last site that used the same style.

---

## 5. Technical lessons from the prototypes

- **LatheGeometry winding:** profiles must run with y increasing or the surface renders inside-out (the shin showed its back faces and the tape on it vanished).
- **Decals on curved surfaces:** build tape and labels from the same spline as the surface and push them out by the thickness; a hand-typed profile buries them.
- **Render background drifts from the page ground:** lit floors and tone mapping lift the colour, so a "same colour" render still shows a box. Fix by rendering with alpha and a `ShadowMaterial` floor (`omitBackground` PNG capture, WebP with alpha), or by sampling the render's corner pixel for the section colour. Then mask the frame's cut edges into the ground with a CSS gradient mask.
- **Alpha frames cost about 2x** in WebP (soft shadows live in the alpha plane).
- **Canvas with alpha frames:** `clearRect` before every `drawImage`, or frames pile up.
- **PCFSoftShadowMap is removed in three 0.186** (it warns and falls back); use `PCFShadowMap` with `shadow.radius` and `shadow.blurSamples`.
- **Fog hides the horizon only when it is near:** with a low camera, linear fog compresses into a thin hard band; bring `far` to about 3 times the subject distance.
- **Sheen colour near white blows out** thin silk in a strong key; keep the sheen colour a lighter shade of the material.
- **Masks from the photo itself:** a colour and brightness threshold inside a rough box is enough for backlit liquids and lets foreground objects occlude the effect for free.
- **Interactive pause must stop everything:** the lamp kept easing toward the pointer while the field was held; measure "held" with a pixel diff, not by eye.
- **Periodic loops:** enter time as a point on a circle (noise) or as whole cycles (particles); measured seams were within 0.3 to 2.7 dB PSNR of a normal frame step.
- **Openverse is images and audio only;** footage must come from the client, Pexels (key needed) or Wikimedia Commons (untested).

---

## 6. Sources

- CSS-Tricks, "Let's make one of those fancy scrolling animations used on Apple product pages" (fetched: 148 frames, numbered JPEGs, 500vh body, preload loop, about 55.8 MB in the multi-instance demo, Apple's single-still fallback on slow mobile): https://css-tricks.com/lets-make-one-of-those-fancy-scrolling-animations-used-on-apple-product-pages/
- GSAP forum, AirPods image sequence with ScrollTrigger: https://gsap.com/community/forums/topic/25188-airpods-image-sequence-animation-using-scrolltrigger/ and image sequence performance: https://gsap.com/community/forums/topic/31234-scrolltrigger-image-sequence-performance/ (search summaries; third-party tip "60 to 150 frames, WebP about 1920 px", not Apple's figure)
- Scroll-scrubbed video stutter and all-intra encoding: https://www.hontran.dev/blog/scroll-scrubbed-video-stutters-fix ; WebKit bug on all-intra seek time: https://bugs.webkit.org/show_bug.cgi?id=200949 ; WebKit bug on scroll-driven animations on the main thread: https://bugs.webkit.org/show_bug.cgi?id=288402 (search summaries)
- three.js BokehPass docs: https://threejs.org/docs/pages/BokehPass.html ; DOF example: https://threejs.org/examples/webgl_postprocessing_dof2 ; three 0.186.1 source (read: PCFSoftShadowMap removal warning, BokehPass defaults)
- Utsubo, photorealistic 3D for the web (2026): https://www.utsubo.com/blog/photorealistic-3d-web-product-visualization-guide (search summary: post-processing with DOF, bloom, grading, grain as polish)
- Codrops, fake 3D image effect with WebGL (depth map): https://tympanus.net/codrops/2019/02/20/how-to-create-a-fake-3d-image-effect-with-webgl/ ; WebGPU scanning effect with depth maps (2025): https://tympanus.net/codrops/2025/03/31/webgpu-scanning-effect-with-depth-maps/ ; relighting images with depth maps (2026): https://tympanus.net/codrops/2026/08/19/relighting-images-with-depth-maps-and-three-js/
- Codrops, dreamy particle effect with three.js and GPGPU (Dec 2024): https://tympanus.net/codrops/2024/12/19/crafting-a-dreamy-particle-effect-with-three-js-and-gpgpu/
- Awwwards elements, accelerated WebGL fluid simulation: https://www.awwwards.com/inspiration/accelerated-webgl-fluid-simulation
- Codrops, Clay Boan's portfolio (clay material, N8AO): https://tympanus.net/codrops/2025/10/14/the-underdogs-crown-clay-boans-3d-playground-of-design-motion-and-gsap-magic/ ; ULTRAGRID isometric desk (Spline): https://tympanus.net/codrops/2026/09/30/ultragrid-portfolio/ ; Speckyboy isometric roundup: https://speckyboy.com/isometric-illustrations-web-design/
- Web Designer Depot, cinemagraphs in web design (2016, includes the 20% contact-form case): https://www.webdesignerdepot.com/2016/10/cinemagraphs-in-web-design/ ; Mux on background video weight: https://www.mux.com/articles/add-background-video-website-hls-performance
- Framer, web design trends 2025 (line art and custom illustration): https://framer.com/blog/web-design-trends ; Muzli 2025 trends: https://muz.li/blog/10-web-design-trends-2025/
- Openverse API (used directly: images endpoint; videos endpoint 404): https://api.openverse.org/v1/
- Photo: "kombucha w/ light" by inkdroid (Ed Summers), CC BY 2.0: https://www.flickr.com/photos/17762186@N00/3288650435
- Simplex noise in the shader: Ashima Arts and Stefan Gustavson, MIT licence (credited in the file).

Most web sources above are cited from their published summaries; the CSS-Tricks article and the Flickr licence page were read in full.

---

## 7. Known limits

- **Realism is bounded by code-only modelling.** The knee is an honest wooden mannequin, not a human leg, and the book reads as a clean render rather than a photograph. A real video of a leg needs either real footage (client, or Pexels with a key) shot as a scrub sequence, or a modelled leg from a 3D asset. When a client has a product or a body part to show, shoot 40 to 80 stills on a turntable or a phone tripod and feed them through the same M1 pipeline; until then say in the copy that it is a model.
- Group M placement rules rest on four prototypes and cited techniques, and the 2016 cinemagraph conversion figure is one dated case study: treat both as starting points.
- Measure the scrub page and the shader field on a real phone before shipping: the fps and draw times here are SwiftShader on a desktop.
- Render the 720p variants of these four before use.
- The scrub test's payload numbers are the on-disk frame sets.
