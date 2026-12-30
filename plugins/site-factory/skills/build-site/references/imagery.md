# Photos, video and 2D character films on factory sites

Rule source for realism. The numbers below come from the original study (its scripts and data are not included). Shipped scripts: `<plugin>/skills/build-site/scripts/render-video.mjs` (frame-by-frame video) and `<plugin>/skills/build-site/scripts/character-rig.js` (2D characters).

Status: in use (integrated into the skills).

Factory rules that bind this document:
- No on-screen ILLUSTRATIVE labels: sites are built for client handover.
- Stock photos, people included, may be used freely on factory sites within each photo's licence.
- The client's own photos are used when the client supplies them.

Diagnosis in one line: a site that is only drawn carries no photograph at all, while every measured small-business site that sells a service, a place or a made thing shows real material (hands at work, the room, the product, the person) in 3 to 6 of its sections, and keeps illustration for the parts photos cannot show (process, mechanism, data, the brand's own voice).

---

## 1. Method

1. Web research (sources in section 9): NN/g on which photos users look at, web.dev on LCP, lazy loading and video-as-GIF, W3C WCAG 2.2.2, Wistia on video length, design press (Figma, Webflow, Squarespace trend pieces) and Codrops on photo treatment, and the licence pages of Pexels, Pixabay and Unsplash.
2. Live measurement with a measuring script (pinned playwright-core 1.65.0, chrome-headless-shell 1254, Chromium 158, 1440x900, deviceScaleFactor 1). Per site: load, wait 5 s, decline cookie banners where a decline button matched, screenshot the hero, scroll the whole page with wheel input so lazy media load, then record for every top-level section: raster images at least 120x120 css px (size, natural size, format, `loading`, alt, share of the viewport, and treatment: object-fit, radius, CSS filter, blend mode, mask, clip-path, opacity), CSS background images, `<video>` (duration, autoplay, muted, loop, playsinline, controls, poster, preload, box and source resolution), inline SVG at least 120x120 (and whether it is Lottie), canvas, video iframes; plus the LCP element and every image and media response with its size. One screenshot per viewport was tiled into a contact sheet per site, read to see where people appear and in what role.
3. A summary script wrote the per-site summary and the table in section 2.

Sites (26 attempted: 18 measured in full, 2 partial, 6 blocked): trades a local heating firm and a local plumber (both small regional businesses); clinics One Medical and Parsley Health; food Tartine Bakery, Blue Bottle Coffee, Graza, Oatly (cookie wall over every screen, partial); makers and shops Heath Ceramics, East Fork, Floret Flowers; SaaS Notion, Pilot (also professional services: bookkeeping and tax), Mailchimp (partial: one screen, an inner scroller the script could not drive); wellness and fitness Headspace, Barry's; personal brand Ali Abdaal; studios and agencies Pentagram, Locomotive; character-led education Duolingo. Blocked by bot walls and not bypassed: hellotend.com (Cloudflare), gusto.com, aesop.com, smockhvac.com, acehotel.com, kindercare.com. So childcare and hotels are not measured; their rows in section 4 are inferred and marked.

### Measurement limits (read before trusting a number)
- "Photo" means any raster image; it cannot tell a photograph from a raster illustration (Headspace's raster images are mostly illustrations). The contact sheets were read to correct this; the per-site notes below are from the sheets.
- Formats come from the URL, and many CDNs serve AVIF or WebP from a `.jpg` URL, so the format counts understate modern formats.
- Video byte counts come from `content-length` and include range-request chunks; read them as order of magnitude.
- Headless Chromium, desktop, one run per site, a single date. Embedded players (YouTube, Vimeo, Tartine's iframe) are counted as iframes and not measured.
- Cookie banners that offered only "Allow" and "Deny" were not dismissed (Barry's, Tartine); they cover the lower part of those screenshots, not the measurement.

---

## 2. What the measured sites do

### 2.1 Counts

Section string: one letter per top-level section, top to bottom. V video, P photo filling at least a quarter of the viewport, p smaller photos, I illustration (SVG or Lottie), dash none. Photos per viewport = raster images at least 120 px divided by page length in viewports.

| Site | Category | Length (vh) | Rasters | Per vh | Full-bleed | Video | Sections | LCP |
|---|---|---|---|---|---|---|---|---|
| Local heating firm | trades | 13.8 | 35 (+16 bg) | 2.5 | 0 | 0 (1 click-to-play thumbnail) | p--ppppp--- | div |
| Local plumber | trades | 7.9 | 6 (+27 bg) | 0.8 | 0 | 0 | ppppp | div |
| One Medical | clinic | 7.5 | 2 (+4 bg) | 0.3 | 2 | 1 click-to-play, controls, preload none | n/a (no section split) | div |
| Parsley Health | clinic | 12.0 | 9 | 0.8 | 2 | 0 | P-- | img |
| Tartine | bakery | 9.1 | 17 (+11 bg) | 1.9 | 0 | 1 iframe | -ppp--p-pppp | div |
| Blue Bottle | cafe, shop | 9.0 | 64 | 7.1 | 8 | 2 autoplay loops | VpPpPpPPpp | video |
| Graza | food brand | 9.7 | 47 | 4.8 | 6 | 10 autoplay loops | VPpV-pP | p |
| Heath Ceramics | maker, shop | 11.4 | 165 | 14.5 | 8 | 0 | PppPpPpPppp | img |
| East Fork | maker, shop | 5.8 | 42 | 7.2 | 7 | 0 | PpPPpPp | img |
| Floret | grower, courses | 9.7 | 26 (+17 bg) | 2.7 | 0 | 2 iframes | ppp-ppppp | img |
| Pilot | SaaS, bookkeeping | 11.9 | 18 | 1.5 | 0 | 0 | pp-ppp-- | img |
| Notion | SaaS | 5.3 | 18 | 3.4 | 1 | 1 (80 px icon loop) | pVp | img |
| Headspace | wellness app | 9.5 | 21 (mostly illustration) | 2.2 | 6 | 0 | P-P-PpP--- | div |
| Barry's | fitness | 6.5 | 8 (+5 bg) | 1.2 | 0 | 2 autoplay loops (1 file) | Vp-ppp | video |
| Ali Abdaal | personal brand | 10.4 | 29 (+3 bg) | 2.8 | 1 | 0 | p-pPpp | div |
| Pentagram | studio | 28.3 | 174 (+173 bg) | 6.1 | 18 | 23 autoplay loops | (one grid) | img |
| Locomotive | agency | 7.3 | 2 (+2 bg) | 0.3 | 1 | 1 full-screen loop | VP- | h1 |
| Duolingo | education app | 8.7 | 0 | 0 | 0 | 0 (8 Lottie characters) | I--I | h1 |

Summary numbers:
- Service businesses (trades, clinics, bakery, grower, bookkeeping, fitness, personal brand: 9 sites): median 1.5 photos per viewport, range 0.3 to 2.8; full-bleed photo moments 0 to 2 per page; 0 of 9 autoplay a video except Barry's (one file used twice).
- Shops and product makers (Blue Bottle, Graza, Heath, East Fork): 4.8 to 14.5 photos per viewport, driven by product grids; 6 to 8 full-bleed moments.
- Illustration-led (Duolingo, Headspace): no photographs in the story sections; real faces only as small testimonial avatars (Headspace).
- Lazy loading: 16 of 18 sites lazy-load most of their images (for example the heating firm 35 of 35, Heath 163 of 165, Pilot 17 of 18). The LCP element is never a lazy image on these pages: it is text or a background div (8 sites), an eager hero image (7), or the hero video (Blue Bottle, Barry's).

### 2.2 Video (all `<video>` elements)

| Site | Use | Duration | Attributes | Box / source | Size seen |
|---|---|---|---|---|---|
| Blue Bottle | hero banner loop, product loop | 6.03 s, 8.78 s | autoplay muted loop playsinline, poster, preload auto | 1440x450 / 3840x1200 and 1920x1080 | 0.32 MB, 0.74 MB |
| Graza | small looping clips in cards (recipes, hands) | 9.6 to 13.5 s | autoplay muted loop playsinline, poster, preload metadata | 160x190 / 1040x1080 and 1920x1080 at "7.2Mbps" | 1.9 to 14.0 MB each: oversized (see 3.6) |
| Barry's | hero class footage, repeated lower | 19.53 s | autoplay muted loop playsinline, no poster, preload metadata | 1440x602 / 1280x2276 | 3.61 MB |
| Locomotive | full-screen hero reel with a pixel-mosaic mask | 12.52 s | muted loop playsinline, poster, started by script | 1440x900 / 1920x1080 | 8.23 MB |
| One Medical | patient story, click to play | n/a | controls, poster, preload none, not muted | 1234x694 | not loaded |
| Notion | 80 px "thinking" icon loop | 6.52 s | muted, poster, played by script | 80x80 / 352x352 | 0.03 MB |
| Pentagram | project thumbnails (23) | about 4 s | autoplay muted loop playsinline, no poster | 456x304 to 748x420 | 0.1 to 1.6 MB |

Every autoplaying video is muted, looped and playsinline. Ambient and hero loops run 6 to 20 s (median about 12 s). Stories with sound (One Medical, Floret's course videos, the heating firm's troubleshooting video) are always click to play with controls.

### 2.3 Where people appear and in what role (read from the contact sheets)

| Site | People shown | Role |
|---|---|---|
| Local heating firm | the owner beside the vans (hero), a family (about), technicians at work, a technician presenting a how-to video | the business's own people, hands at work |
| Local plumber | technicians working on equipment, vans | hands at work, proof of a real crew |
| Tartine | hands shaping dough, two bakers at the counter | the craft |
| Floret | hands holding dahlia tubers, the grower in the field, workshop and course stills | the craft, the place, the teacher |
| Graza | hands cooking (hero), a named olive farmer in a card, customers' Instagram photos | use, origin, community |
| Heath | an archival photo of the founder, the factory floor | heritage, the making |
| East Fork | a hand lighting a candle, journal photos | use |
| One Medical | a patient with a phone (hero), patient and clinician in the story video | the customer, the care |
| Parsley | smiling patients in portrait crops on each section | the customer |
| Pilot | named advisors with titles; people photographed with a quote of their money problem | staff as proof, the customer's problem |
| Barry's | class members and instructors mid-workout, in red light | the experience |
| Ali Abdaal | the person himself, cut out and on stage | the brand is the person |
| Headspace | small member and staff faces in testimonials and business tiles | proof only |
| Blue Bottle, Notion, Duolingo, Heath product grids | none | product or interface carries the page |

Pattern: people are shown doing the thing (hands, work, use) far more often than posing. Portraits appear in three roles only: the owner or named staff (trades, Pilot, personal brand), the customer's situation (clinics, Pilot), and testimonial avatars.

### 2.4 How photos sit with illustration and motion

Measured CSS: object-fit cover is nearly universal (for example Heath 160 images, Pentagram 177); rounded corners on Graza (31 images), East Fork (23) and Ali Abdaal (8); a CSS filter only on Oatly (6); multiply blend once on Heath; a polygon clip on Locomotive's hero; a mask on Notion. Most treatment is baked into the image files or done with shapes around them, so the screenshots carry the evidence:
- **Brand-colour ground behind the subject.** Graza shoots product on its own lime green and puts recipe photos on lime bands; Pilot cuts people out and sets them on yellow arches; Ali Abdaal's cut-out portrait sits on a yellow blob with hand-drawn doodles around it.
- **Illustration drawn in the brand ink next to the photos.** Graza's line drawings (a farmer, olives, a mascot) use the same dark green as its type, so a photo section and a drawing section read as one voice.
- **Colour grading to one hue.** Barry's grades every photo and video to its red. Heath keeps a warm, low-contrast grade on every product shot.
- **Frames and cuts in the brand shapes.** The plumber puts photos in cards with brand-colour borders and diagonal cuts, plus halftone dot textures; One Medical runs an arc line across its hero portrait; Locomotive masks its hero video with a pixel mosaic.
- **Illustration for mechanism, photo for proof.** One Medical's service grid is flat spot illustrations while people are photos; the heating firm and the plumber show the booking process as icons and numbered steps, never photos; Pilot shows its product as interface screenshots.

Design press agrees on the direction (collage, cut-out photos, grain and texture mixed with illustration: Figma, Webflow, Squarespace and Digital Synopsis 2026 trend pieces), though those are vendor pieces and not measurements.

### 2.5 What the research says about attention and trust
- NN/g eyetracking: users look at photos that carry information (real people related to the content, product photos they can compare) and ignore generic feel-good and stock-looking filler; on FreshBooks users spent about 10% more time on team portraits than on the bios beside them, which took 316% more space (NN/g, "Photos as Web Content", reviewed 2026).
- Product photos earn attention when they answer a question (Pottery Barn bookcases were studied, TV thumbnails ignored); users dislike big photos that block a task but engage with enlargements they choose (same article).

---

## 3. Placement rules (derived from section 2)

### 3.1 Which section gets what

| Section | Default medium | Why (measured or cited) |
|---|---|---|
| Hero | the site's signature (illustration or animation) plus one real photo or one muted loop when the category says so (section 4) | 14 of 18 heroes lead with a photo or video (read from the hero screenshots); trades, clinics, food, makers, fitness, personal brand and studios do; SaaS (Notion, Pilot) and apps (Duolingo, Headspace) do not |
| What we do / services | illustration or icons per service, optionally one small photo per card | One Medical, the heating firm, the plumber: icons or spot drawings for services |
| How it works / process | illustration, animation, or a 10 to 15 s 2D character film | every measured site draws its process; none photographs it |
| The craft, the work, the place | photographs: hands at work, the room, the material | Tartine, Floret, the plumber, the heating firm, Heath |
| Product | photographs (close-ups on the brand ground) | Graza, Heath, East Fork, Blue Bottle |
| Proof (reviews, results) | text first; small faces only if real; customer photos only if supplied | Headspace, the heating firm |
| Who runs it | the client's own photo when supplied; otherwise a place or hands photo, or the illustration | the heating firm, Pilot, Ali Abdaal |
| Mechanism, data, pricing | illustration, charts, interface | Pilot, Notion |
| Close / call to action | the signature colour and type, no new photo | most measured closes are type and colour only |

### 3.2 How many
- These counts are ceilings when photos are used, not quotas: zero photos is fine (drawn and animated, when BRIEF.md "Media route" says made in code). verify-site gate 3 checks the page against DNA.md's own Imagery plan.
- One-page service sites (the factory default): at most 4 to 10 photographs in all, about 0.5 to 1 per viewport on a 10 to 12 viewport page (measured service median 1.5 per viewport includes repeated card thumbnails; factory sites have none yet).
- At most 2 full-bleed photo or video moments per page (measured service range 0 to 2).
- Photos in 3 to 5 sections, never in two consecutive full-bleed sections; at least one screen between two photo-led sections is illustration or type.
- One video per site (site-brief step 5; a locked video-styles style counts as that one video). Separately, at most 1 autoplaying video in view at once (one measured food brand ran 10 small autoplay clips, 1.9 to 14 MB each).
- Shops with a catalogue: product grids may go to 4 to 8 per viewport inside the grid (Graza, East Fork, Blue Bottle); the story sections keep the rule above.

### 3.3 One visual language
1. Grade every photo toward the palette: a shared temperature and contrast, saturation pulled down 10 to 25%, and where the DNA allows, a duotone in two palette tokens for small or background photos (proven with sharp in the original study).
2. Set the subject on the brand ground: shoot or cut out against the site's base colour, or place the photo on a shape in the palette (Graza, Pilot, Ali Abdaal).
3. Draw over or beside photos in the site's own illustration stroke and ink (Graza): a drawn line, arrow or label crossing a photo ties the two.
4. Use the site's own shape language for frames: its radius, its hard shadow, its arch or cut (the plumber, One Medical). Same radius for photos and cards.
5. Grain: one seeded noise layer at low opacity on photos and on the continuous backdrop, so both share a surface.
6. The third colour stays a beat, not a filter: never tint whole photos in it; it may mark one object in a photo (a dot, a stroke, a ring) the way it marks a beat elsewhere.
7. Motion: photos enter like everything else on the page (same easing and travel); a slow scale (1.04 to 1.0 over the reveal) or a mask wipe in the site's shape; no parallax drift on more than one photo per screen.

### 3.4 Avoid
- Generic stock that could sit on any site (handshakes, headsets, laptop smiles): NN/g shows users skip it. Choose the photo that shows the specific work, place or material.
- Photos in the process section: the measured sites draw it.
- A photo and a big illustration fighting in one viewport: one leads, the other supports.
- Video encoded far above its display size (measured on a food-brand site: 1080p at 7.2 Mbps in 160x190 boxes).
- Lazy-loading the hero image (web.dev: lazy LCP images cost about 13 to 15% LCP in the WordPress test).
- Autoplay with sound, or any autoplay without a pause control when it runs longer than 5 s (WCAG 2.2.2).

### 3.4b Which kind of video goes where
See [video-kinds.md](video-kinds.md): ten kinds (2D character film, stick-figure explainer, 3D scene or product, kinetic typography, ambient loop, cut-out or isometric process, real stock video, screen-recording demo, stop-motion style, data-viz animation), each with the businesses and page sections it suits, length, captions, file budget, and the one-video rule.

### 3.5 2D character films
The craft standard is build-site [premium.md](premium.md) section 6: figures drawn for the site's audience (section 4) in a real set, subtitles on a dark scrim instead of caption cards, eased camera moves, a tone that matches BRIEF.md "Audience and playfulness".
- **Where:** the how-it-works or process section first (Duolingo puts a character acting out each feature in its feature sections); the hero only when the film is the site's signature piece; never in the close. One video per site, so a film is that one video.
- **Length:** 10 to 15 s, 3 beats of about 4 s each; one idea per beat. Wistia reports higher engagement for short videos (under one minute 82% in its 2025 report, as quoted by its blog).
- **No sound by design:** every autoplaying video measured is muted, so the story must read with the sound off: one short subtitle per beat burned into the film (at most 8 words, on screen at least 2.5 s, in the site's text face on a dark scrim, premium.md section 6), and the same sentences as HTML (a figcaption or the section copy) for screen readers and search.
- **Style match:** the character is drawn in the site's illustration language with premium.md's drawing construction and figures (sections 3 and 4, for this site's audience), no outlines if the drawings have none, the drawing neutrals for skin-adjacent props, the site's ground as the scene ground, the site's fonts in the captions. The third colour marks the one object the story is about (in the sample, only the cobalt pot), never the character's clothes.
- **Loop seam:** fade from and to the ground colour over 0.4 s so the loop restarts cleanly.
- **Poster:** the frame that tells the whole story (the payoff), not frame 0.
- **Honesty:** the characters are invented people; give them no real names or likenesses, and record the film as code-made in OWNERSHIP.md (own sites: BRIEF.md "Assets and licences").

### 3.6 Video sizes (budget)
- Hero or section loop, 1920x1080, 10 to 15 s: target 1.5 to 3 MB MP4 (H.264) and 1 to 2 MB WebM (VP9); the flat 2D sample came out at 3.10 MB and 1.82 MB at the default targets (section 7).
- Phone variant 1280x720: about 1.4 MB MP4 at 1200 kbps (measured from the sample, 1,440,606 bytes).
- Encode at the display size: never ship more than 2x the largest box it is shown in.

---

## 4. Decision table by business category

Built from what the measured sites in each category do (section 2). Rows marked "inferred" have no measured site (blocked) and lean on the nearest measured category.

| Category | People, and in what role | Place or scenery | Product or material close-ups | Photo or video sections | Stays illustrated or animated | Photos per page | Treatment that fits factory sites |
|---|---|---|---|---|---|---|---|
| Trades (the heating firm, the plumber) | yes: hands and crew at work, a van at a house; the owner only from the client's own photo | homes, a finished room | the finished job, materials (tiles, pipework) | hero (one work photo beside the signature), the work, who runs it | services, process, pricing, booking steps | 6 to 10 | warm grade, photos in cards with the site's radius and hard shadow, one drawn label or arrow over a work photo |
| Clinics (One Medical, Parsley) | yes: patient in a calm moment, a clinician's hands; no medical gore | the waiting room or treatment room | instruments only if calm (a mirror, a chair) | hero portrait crop, the room, a patient story (click-to-play if any) | services, what happens at a visit, fees, insurance | 4 to 8 | soft grade toward the palette, portrait crops inside an arc or shape in the palette, much white or ground around them |
| Professional services (Pilot) | yes: people at a desk or meeting, the client's named team when supplied | an office or meeting room, sparingly | documents only as illustrations | who we are, the customer's problem (portrait plus quote) | process, pricing, what you get, numbers | 4 to 8 | cut-out people on palette shapes (Pilot's arches), duotone for background photos |
| SaaS (Notion, Pilot, Mailchimp partial) | optional: small faces in proof only | no | the interface (screenshots or drawn UI) | product screenshots, proof | hero, features, how it works, pricing | 0 to 4 photos, plus UI | none on UI; any people photos cut out on the brand ground |
| Agencies and studios (Pentagram, Locomotive) | yes in the work and the team | the studio, sparingly | the work itself | work grid (stills and short muted loops), team | process, services | as many as the work needs; story sections 2 to 4 | the work shown as is; team photos graded to one look; loops 4 to 13 s, no sound |
| Personal brand (Ali Abdaal) | yes: the person, cut out or on stage; the client's own photo, required before launch | where they work or speak | books, products | hero (cut-out portrait), about, talks or media | offers, process, frameworks | 4 to 8 | cut-out on a palette blob with doodles in the site's stroke |
| Restaurants and bakeries (Tartine, Blue Bottle) | yes: hands making the food, staff at the counter, guests in the room (wide, not posed) | the room, the street front | the food, the bread, the drink | hero (photo or 6 to 9 s loop), menu highlights, the room, the making | hours, booking steps, how ordering works | 6 to 12 | warm grade, close crops on the brand ground, grain |
| Shops and makers (Heath, East Fork, Floret, Graza) | yes: hands making and using, the maker in the studio | the workshop, the field | the product, many (grids) | hero, product grids, the making, the place | stages of the making, care guides, delivery steps | story sections 4 to 8; grids as needed | product on the brand ground, line drawings in the brand ink beside photos (Graza) |
| Education and childcare (Duolingo measured; childcare inferred, KinderCare blocked) | childcare: children's hands and activities, wide shots of play; the client's own photos when supplied | the room, the outdoor space | materials, books | the room, a day here | the method, the day, fees, enrolment steps (characters, as Duolingo) | 4 to 8 | soft grade, rounded frames, 2D characters for the method |
| Wellness and fitness (Barry's, Headspace) | fitness: members mid-workout, instructors; wellness: calm people, small | the studio, the room | equipment, products | hero loop (fitness), the class, the space | the method, schedule, pricing (Headspace draws everything) | fitness 4 to 8; wellness app 0 to 2 | one-hue grade to the brand colour (Barry's red); wellness keeps photos small inside illustration |
| Tours and hospitality (inferred; Ace Hotel blocked; nearest: Blue Bottle cafes, Floret farm) | yes: guests from behind or wide, the host at work | the place is the product: landscape, rooms, the route | food, details of rooms | hero (place photo or 10 to 15 s ambient loop), rooms or stops, the area | booking steps, what is included, map | 8 to 14 | landscape graded to the palette, wide crops, one ambient loop |
| Creative services (photographers, florists, designers; Floret and the studios measured) | the client's own work and their own portrait; stock never stands in for their work | where they work | the work | portfolio, about | process, packages, booking | as the portfolio needs; story sections 3 to 5 | the work untouched; frames and ground from the palette |

Notes that apply to every row:
- Stock may stand in for the client's photos until the client supplies their own; the client's own photos replace stock when they arrive. Record which photos are stand-ins in OWNERSHIP.md (own sites: BRIEF.md "Assets and licences") so the swap is a checklist, not a hunt.
- Where a category says "the client's own photo" (personal brand, creative services portfolio, named team) and none is supplied, use the illustration instead of stock.

### 4.1 Decision procedure at step 5 (site-brief), recorded in DNA.md
1. Read BRIEF.md: category, what the visitor must believe, and whether the client has photos (list them).
2. Find the category row in section 4. Write down its people role, place, product, and the photo count range (a ceiling; zero photos is fine).
3. Walk STORY.md section by section and mark each: photo, loop video, 2D character film, illustration or animation, using section 3.1. Check, when photos are used: photos in at most 3 to 5 sections, at most 2 full-bleed, never two full-bleed in a row, the process section is drawn.
4. For each photo slot write the shot in one line (subject, action, crop, light), for example "hands centring clay on a wheel, close, side light". If the client supplied a photo for the slot, use it; otherwise mark it as stock stand-in.
5. Write the treatment in DNA.md from section 3.3: grade (temperature, saturation change, any duotone pair of tokens), ground or shape behind subjects, frame radius and shadow, grain amount, how drawings cross photos, and the one place the third colour may touch a photo.
6. Decide the film: none, or one 10 to 15 s 2D story (section 3.5) with its three beats and captions, and where it sits.
7. Record in DNA.md a table "Imagery plan": section, medium, shot or film, source (client, stock stand-in, code-made), and the count totals. verify-site later checks the page against it.

---

## 5. Sourcing stock (short and practical)

Licence pages read on 2026-11-27. Unsplash's licence page blocks headless tools, so its row is quoted from the Unsplash license FAQ and search results: read the page in a normal browser before relying on it.

| Source | Commercial client sites | Attribution | Not allowed |
|---|---|---|---|
| Pexels ([licence](https://www.pexels.com/license/)) | yes, photos and videos, free, may be edited | not required | portraying identifiable people badly or offensively; implying people or brands endorse a product; selling unaltered copies as prints or products; redistributing on other stock or wallpaper sites; use in a trademark, business name or logo |
| Pixabay ([summary](https://pixabay.com/service/license-summary/), [terms](https://pixabay.com/service/terms/)) | yes, free, may be edited | not required | selling or distributing unaltered ("standalone"); content with recognisable trademarks, logos or brands used commercially for goods or services; use in a trademark or business name; misleading, immoral or illegal use, especially with recognisable people. Pixabay does not warrant that releases exist: "It is your responsibility to check whether you require the consent of a third party" |
| Unsplash ([licence](https://unsplash.com/license), quoted via search) | yes, free, may be edited | not required (appreciated) | selling without significant modification; compiling Unsplash images to replicate a similar or competing service. Unsplash+ is a separate paid licence |

What this means for a site handed over to a client: all three allow a client's commercial website, with no attribution. The risks are the ones the licences carve out: logos or brand names inside the photo, a recognisable person used in a way they would object to or presented as endorsing the client, and the fact that none of the free sources warrants model or property releases. Pick photos without visible logos, and do not set a stock person next to a quote or a claim that reads as their endorsement (Pexels forbids implying endorsement).

How to fetch: never scrape the stock sites' web pages or internal search (Pexels shows a Cloudflare challenge, and the permission system rightly blocks scraping). Use the official API: Pexels (`https://api.pexels.com/v1/search`, header `Authorization: $PEXELS_API_KEY`; the owner creates the free key and stores it in the environment, never printed or committed). Fallback with no key: the Openverse API (`https://api.openverse.org/v1/images/?q=...&license_type=commercial`), licences cc0, pdm, by or by-sa only (never nc or nd); by and by-sa need a one-line credit ("Photo: creator, licence") in a footer credits line. Pick only genuinely good, high-resolution results. A photo-led section for a niche product needs the Pexels key or the client's photos before the Direction step; Openverse alone usually yields only small card-size photos. Not Google Images: scraping it is blocked and most results are copyrighted.

Procedure:
1. Search Pexels first (photos and video under one licence), then Unsplash (both through their APIs with the owner's key), then Openverse as the last resort (section 6, "Sources, in order"), with the shot line from DNA.md (subject, action, crop, light). Prefer hands, work, material and place over posed faces.
2. Open the photo's own page: check the licence shown there, that there is no visible logo or trademark, and that the subject matches the shot line. View the image itself; search results often show the wrong subject.
3. Record in the site's OWNERSHIP.md (own sites: BRIEF.md "Assets and licences"): file name, source page URL, photographer, licence name and date checked, and "stock stand-in" or "client photo".
4. Download the largest size once into the site's source assets, never hotlink.
5. Convert with sharp (installed in the site): grade to the palette, then AVIF and WebP at 640, 1280 and 1920 px wide (and 2560 only for a full-bleed hero); keep JPEG out of the page.
6. Alt text says what is in the photo in plain words; decorative background photos get empty alt.
7. Mark the hero image eager with `fetchpriority="high"`; every other image `loading="lazy"`.

---

## 6. Generating images

**Photo-led categories.** Where archetypes.md says the imagery must be real (food and drink, shops, real work, real people), the product, place and people are photographs. Order of sources: the client's own photos (client-assets/, or a short photo session the owner recommends at intake); until then, photoreal stand-ins through a media connector or licensed stock, prompted to match the client's actual products (no text, no logos), each slot listed as owed "real photos of <subject>" (owed-facts.md) so the owner decides before launch. A drawn loaf in place of a photographed one is a fail in these categories.

**Sources, in order, and how to check them.** (1) The client's own photos. (2) A media-generation connector: list its tools first; a connector without a generate tool (some only list models or import) cannot make images, so do not plan on it. How to find out what this session can generate with, the routes (OpenAI with the owner's key, Higgsfield's command-line tool, or another connector that generates) and the question to ask the owner when there is neither: [media-generation.md](media-generation.md). (3) A free photo API with a key the owner sets in the shell themselves (Pexels or Unsplash: the key lives in an environment variable, never pasted into the chat, never committed), searched per slot at 1920 px or more. (4) Openverse, keyless, as the last resort: its titles and tags are unreliable (a "Margherita" was a loaded vegetable pizza), many results are 1024 px and amateur, and some carry logos or price cards. Whatever the source, look at every pick before using it: render a contact sheet (sharp, or <plugin>/skills/verify-site/scripts/shot.mjs on a local page) and check the subject really is the client's product, no logo or text is in frame, and the resolution is at least 1600 px wide for a full-width slot. Record source, licence and the check in BRIEF.md "Assets and licences" or OWNERSHIP.md.


Before planning any generated image, check what the session has (never print or use a key to check):
- A local image model or runtime (ollama, mflux, ComfyUI, Draw Things, diffusers, torch or mlx).
- An image-generation skill or MCP server, and whether the owner has configured its key.
- ffmpeg with libx264 and libvpx-vp9 (`node <plugin>/scripts/setup.mjs` reports it), sharp in the site, and the headless browser from setup.mjs.
When the owner chose a media-generation connector or tool in BRIEF.md "Media route" (an MCP server or command-line tool for image, video or 3D models), use it for the slots they chose; being installed is not a choice. List its models, pick per slot, write each prompt into docs/prompts.md (slot, aspect ratio, model, "no text, no lettering, no logos"), show the owner the cost at the direction menu, generate only after that STOP, then composite the brand mark (brand-mark.md) and compress. Keyframe stills first for any clip (video-kinds.md). Slots the owner gave to code, stock or client photos are made that way, as below. When the chosen connector or tool is not usable in this session, STOP and tell the owner how to set it up (media-generation.md section 2); never switch to code or stock without asking.

What can be made in code:
- 2D scenes and character films in SVG or canvas, rendered frame by frame to video and stills (section 7).
- three.js or WebGL renders captured as stills or video through the same renderer (renderFrame(t) drives the scene; headless uses SwiftShader, so heavy scenes render slowly). Not yet run on a live site.
- SVG and canvas compositions: patterns, textures, maps, diagrams, product silhouettes.
- Photo treatment of stock or client photos: grading, duotone in palette tokens, seeded grain, crops, cut-outs on simple backgrounds (no automatic subject cut-out tool is installed), AVIF and WebP output (proven in the original study: 640, 1280 and 1920 widths written).

What cannot be done in code: photoreal people, places or products. Without an image model there is no way to make a convincing photo of a person; code can only draw stylised characters. Photoreal generation needs either a configured image-generation API key or a local model the owner chooses to install.

---

## 7. Frame-by-frame video pipeline (built and tested)

Files:
- `<plugin>/skills/build-site/scripts/render-video.mjs`: the renderer. Header comment gives what, when, inputs, returns and DO NOT USE FOR.
- `<plugin>/skills/build-site/scripts/character-rig.js`: the reusable SVG character rig.

The original study's 12 s sample scene, its encoded files and its embed test page are summarised below.

How the renderer works: it loads the page in the pinned headless Chromium at the requested size, waits for fonts, pauses any CSS animation or transition, then for i = 0 to duration x fps - 1 calls `window.renderFrame(i / fps)` and screenshots a JPEG (quality 95). ffmpeg then encodes H.264 High (`-preset slow`, average bitrate target with maxrate 1.5x, keyframe every 2 s, full-range JPEG converted to limited-range BT.709 yuv420p and tagged, `+faststart`, no audio) and VP9 (`-row-mt 1 -deadline good -cpu-used 2`, same rate control and colour), writes the poster from the chosen frame, then probes both files and fails if size, frame count or pixel format differ from the request.

Usage:
```
node <plugin>/skills/build-site/scripts/render-video.mjs --src <scene.html> --out <out-dir>/<name> --duration 12 --poster 10.6
```

Proof run (2026-11-27), JSON printed by the script:
- 360 frames at 30 fps, 1920x1080; render 106.7 s (0.30 s per frame), encode 23.2 s.
- `story.mp4` 3,098,144 bytes, h264, yuv420p, 360 frames, 12.00 s, 2065 kbps.
- `story.webm` 1,818,976 bytes, vp9, yuv420p, 360 frames, 12.00 s, 1213 kbps (VP9 undershot its 1800 kbps target on flat art).
- `story-poster.jpg` 57,309 bytes (frame at 10.6 s). 720p MP4 variant 1,440,606 bytes.
- A first run failed its own check: the MP4 came out as yuvj420p (full range) because the frames are JPEG. The script now converts range explicitly; the second run passed.
- Both files play in Chromium 158 over HTTP (`currentTime` 1.50 s after 1.5 s, 1920 px wide, duration 12).

### 7.1 The sample: a craft-class site, "your first pot" (12 s)
Business: a craft-class site. Sample palette: clay ground oklch(0.74 0.10 48), floor a shade darker, drawing neutrals for the wheel, stool and kiln, ember oklch(0.76 0.14 52) for heat, porcelain cards for captions, ink for text, cobalt oklch(0.40 0.20 264) on the pot only (its third-colour rule: "the third colour marks your pot"); Spectral 300 for the temperature and Albert Sans 600 for captions (OFL font files).

Beats: 0 to 4 s "Week one: your first pot." (a beginner at the wheel, nervous brows, the clay rises, wobbles at 1.9 s with a startled lean back and open mouth, then stands straight and the face breaks into a smile); 4 to 7.6 s "It goes into the kiln, twice." (stands, carries the pot across in both hands with a walk cycle, the lid swings open, the pot is lowered in, the lid shuts, the kiln glows, embers rise and the readout counts to 1,222 °C, "GLAZE FIRING"); 7.6 to 12 s "About three weeks later, it comes home cobalt." (cooling, the lid opens, the cobalt pot rises into the hands, lifted overhead with a hop and a sheen sweep; fade to clay for the loop).

Three frames checked, pulled from the encoded MP4:
- 1.9 s: seated at the wheel with both arms forward on a squat wet-clay pot, body leaning back from the wobble, brows raised; caption card top left (this sample predates the rule; premium.md 6 puts subtitles bottom centre).
- 7.3 s: standing beside the closed kiln, arms down, the spy hole glowing, "472 °C" in Spectral above "GLAZE FIRING"; the wheel and stool empty on the left.
- 10.6 s: the character holds the cobalt pot overhead, smiling, the kiln lid swung open behind; the only cobalt in the frame is the pot.
Colours in the MP4 frames match the page render after the range fix (checked side by side with the pre-render peek).

### 7.2 The rig (for build agents)
`character-rig.js` is a classic script (works from file:// and can be ported into a React component) exposing `CharacterRig`:
- `create(parentGroup, {skin, hair, shirt, trousers, shoes, ink, cheek, scale, hairStyle})` builds nested groups: hips, torso, neck, head with face; shoulder, upper arm, forearm, hand; hip, thigh, shin, foot. Limbs are tapered paths (one closed path per limb, wide at the joint), back limbs slightly darker, no outlines.
- `set(pose)` with angles in degrees (forward = the way the character faces): `x, y, dir, lean, head, armL/armR [shoulder, elbow], legL/legR [hip, knee], blink, look [x, y], smile, mouthOpen, brow, bob`, and `plant` (a ground y; the rig solves the leg chain so the lower foot touches it).
- `sample(keys, t)` interpolates keyframes `[{t, ease, ...fields}]` with easing per segment (inOut, out, in, outBack, linear, hold); missing fields carry over.
- `walk(phase, stride)`, `wave(phase)`, `blinkAt(t, times)` return partial poses.
- `hand('L' or 'R')` returns the hand group; props either go inside it, or (as the sample does for a pot that must stay upright) read the hand position with `getScreenCTM()` and place the prop in scene units.
To reuse: one scene HTML per film with `window.renderFrame = (t) => { ... }` that sets every element from t only (no requestAnimationFrame, no clock, no unseeded random), then run the renderer.

### 7.3 Embed pattern (tested)
```html
<figure>
  <div class="story-video">
    <video muted loop playsinline preload="none" loading="lazy"
           poster="/media/first-pot-poster.jpg" width="1920" height="1080" aria-describedby="first-pot-cap">
      <source src="/media/first-pot.webm" type="video/webm">
      <source src="/media/first-pot.mp4" type="video/mp4">
    </video>
    <img class="still" src="/media/first-pot-poster.jpg" alt="" width="1920" height="1080">
    <button type="button" aria-pressed="false">Pause</button>
  </div>
  <figcaption id="first-pot-cap">Week one, your first pot. It goes into the kiln twice. About three weeks later it comes home cobalt.</figcaption>
</figure>
```
- CSS: `@media (prefers-reduced-motion: reduce)` hides the video and the button and shows the still; the box keeps `aspect-ratio: 16 / 9` so nothing shifts.
- Script: an IntersectionObserver (rootMargin 200px) plays the video when near the viewport and pauses it when it leaves, does nothing under reduced motion, and respects a user pause. The button is a real button (44 px target), which satisfies WCAG 2.2.2 for a loop longer than 5 s.
- Test result (pinned Chromium, 1280x800): before scrolling, only the page and the poster were requested, no video bytes; after scrolling it into view the video was playing (`currentTime` 2.62 s after 2.5 s); with reduced motion emulated, no video was requested, the video was hidden and the still shown. Chromium picked the MP4 source although WebM is listed first; both files play when given directly.
- `loading="lazy"` on video is supported in this Chromium (`'loading' in HTMLVideoElement.prototype` is true); support in Safari and Firefox is not verified, so keep `preload="none"` and the observer.
- Above the fold (a hero film): drop `loading="lazy"` and `preload="none"`, use `preload="metadata"` and `autoplay`, keep the poster small (the sample poster is 57 KB) and preload it with `<link rel="preload" as="image" href="...poster.jpg" fetchpriority="high">`. LCP impact: a `<video>` is an LCP candidate and its time is the poster load or the first frame, whichever is earlier (web.dev), so the poster decides LCP; if the headline is larger than the video box, the headline stays the LCP element and the video does not affect it.

---

## 8. Known limits
- The category table rests on 18 measured sites, 1 to 4 per category, and two categories (childcare, hotels and tours) are inferred because their sites blocked headless browsers. The numbers (4 to 10 photos, at most 2 full-bleed) are reasoned from small samples, so they stay advisory, not a hard verify-site check, until each thin category has 3 more measured sites.
- Budget a revision round for acting in any character film: hands that only approach an object, a faint glow and single-stroke arms without gripping hands read stiff (all three showed in the sample).
- "Photo" counting cannot tell photographs from raster illustrations; the contact sheets were read to correct it, which is judgement, not measurement.

---

## 9. Sources
- NN/g, Photos as Web Content: https://www.nngroup.com/articles/photos-as-web-content/
- web.dev, Largest Contentful Paint (which elements count, video poster or first frame): https://web.dev/articles/lcp
- web.dev, The performance effects of too much lazy loading: https://web.dev/articles/lcp-lazy-loading
- web.dev, Replace animated GIFs with video: https://web.dev/articles/replace-gifs-with-videos
- web.dev pattern, Lazy loading video: https://web.dev/patterns/web-vitals-patterns/video/video-gif
- W3C, Understanding SC 2.2.2 Pause, Stop, Hide: https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html
- W3C ACT rule, autoplaying media has a control mechanism: https://www.w3.org/WAI/standards-guidelines/act/rules/4c31df/
- Section508.gov, Avoid auto-playing content: https://www.section508.gov/blog/avoid-auto-playing-content/
- Wistia, optimal video length: https://wistia.com/blog/optimal-video-length ; State of Video: https://www.wistia.com/state-of-video
- Figma, web design trends: https://www.figma.com/resource-library/web-design-trends/
- Webflow, web design trends 2026: https://webflow.com/blog/web-design-trends-2026
- Squarespace, 2026 design trends: https://pros.squarespace.com/blog/design-trends
- Digital Synopsis, graphic design trends 2026: https://digitalsynopsis.com/design/graphic-design-trends-2026/
- Codrops, distortion and grain effects with shaders: https://tympanus.net/codrops/2024/07/18/how-to-create-distortion-and-grain-effects-on-scroll-with-shaders-in-three-js/
- Codrops, SVG mask transitions on scroll: https://tympanus.net/codrops/2026/03/11/svg-mask-transitions-on-scroll-with-gsap-and-scrolltrigger/
- Pexels licence: https://www.pexels.com/license/
- Pixabay licence summary: https://pixabay.com/service/license-summary/ ; terms: https://pixabay.com/service/terms/
- Unsplash licence: https://unsplash.com/license (bot-walled to headless tools; quoted via search) ; Unsplash licence FAQ and history: https://medium.com/unsplash/the-unsplash-license-f6fb7de5c95a
- Trades site roundups used to pick trades examples (vendor lists): https://hookagency.com/hvac-websites/ , https://invoicefly.com/academy/hvac-website-designs/
