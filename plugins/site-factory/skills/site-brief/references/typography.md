# Typography: what the best real sites use, and the rules

Research date: 2026-11-26. This file is the rule source for type; direction.md section 4 points here.
Every number below comes from the measurements described in section 2 unless a link is given (the original study's scripts and data are not included).

## 1. The short version

1. The best sites in every measured category do not get their character from a rare font. They use one sturdy workhorse family (often a plain grotesque) or a plain grotesque plus one classical serif, set at regular or medium weight, with tight tracking on big type. Character comes from photography, layout, colour and copy.
2. Faces picked because they are rare and carry a literal story (for example Anybody, Big Shoulders, Besley and Ultra) each put their identity in a single extreme (extra width, extra weight, condensed industrial caps, Victorian ball terminals). Set at 72 to 98px in the hero, that extreme is the first thing the visitor sees, so the page reads as a costume.
3. Free fonts are not the problem. 29% of headline fonts and 37% of body fonts on 2,190 design-gallery sites are free ([Muzli 2026](https://muz.li/blog/font-pairings-2026/)), and in the measured sample Sword Health (Lora), Soho House (Cardo), Death & Co (EB Garamond), Austin Kleon (Lora) and Mister Sparky (Switzer) all use free faces well. The problem is which free faces, and how they are set.
4. A rule that every site's fonts must differ from every ledger entry pushes agents toward obscure display faces (section 6).

## 2. Method

- **Measured:** 94 live homepages across 12 categories, chosen from widely praised businesses and gallery regulars. A script loads each page in the pinned playwright-core with the headless shell at 1440x900, scrolls, waits for `document.fonts.ready`, and records the computed font-family, size, weight, line-height, letter-spacing (em), text-transform and colour of the first visible h1, h2, h3, prose paragraph, button and nav link, plus every loaded `document.fonts` entry.
- **Usable results:** 86 sites. Blocked by bot walls or errors (excluded from all statistics): Tend, Juilliard, Noma, Tim Ferriss, Seth Godin, Six Senses, Octopus Energy (404 page), Guidepost Montessori (HTTP2 error).
- **Examples:** four example pages set in rare display faces were measured the same way and screenshotted; section 4 reports them.
- **Licences:** every Google face checked against its `METADATA.pb` in the google/fonts repository (licence, designer and axes). Fontshare faces checked on the Fontshare font pages and the ITF Free Font License text.
- **Web research:** design-press and foundry sources, linked inline and in section 9. Most per-category trade press is thin on named typefaces, so the per-category conclusions lean on the measurements.

Limits: homepage only, desktop width only; the "display" element is the first visible h1 (or h2 when the h1 is under 28px), which can miss a hero set in a div; characters per line is estimated from paragraph width and average glyph width and only counted when the element is a real `<p>`; the site list is a curated sample, not random.

## 3. What the measured sites share (all categories, n = 86)

| Setting | Measured | Notes |
|---|---|---|
| Display size (sites with display at 40px or more, n = 53) | median 60px, middle half 52 to 72px, max 140px (Ace Hotel) | [Muzli's 2,190-site crawl](https://muz.li/blog/font-pairings-2026/) gives a median headline of 64px |
| Display weight | 29 of 53 at 400 or lighter, 15 at 500 to 600, 9 at 700+ | the 9 heavy ones are mostly sans, condensed or uppercase (Barry's, GAIL's, Sahil Bloom, Benjamin Franklin); the only heavy serif headline is Brene Brown's Georgia 700. Muzli: 42% at 400, 17% bold |
| Display tracking | 26 of 53 negative (median -0.02em, range -0.003 to -0.06em), 22 at zero, 5 positive | every positive one is uppercase or Futura (Hawksmoor +0.071 caps, GAIL's +0.08 caps, Black Tomato +0.05 caps) |
| Display line-height | middle half 1.0 to 1.15 | |
| Display in uppercase | 7 of 53 | all condensed gothics or tracked grotesques |
| Body size | median 16px; 32 of 86 at 18px or more | writers go bigger: James Clear 21px Minion, Brene Brown Georgia lead 26px |
| Body line-height | median 1.5, middle half 1.33 to 1.6 | [Butterick](https://practicaltypography.com/line-spacing.html): 120 to 145% |
| Line length (real paragraphs) | median 66 characters | [Butterick](https://practicaltypography.com/line-length.html): 45 to 90 |
| Display to body ratio | median 3.4 | the poster-style heroes reach 6 to 9 |
| Families loaded | 1 family on 14 sites, 2 on 39, 3 on 11 | 31 of 78 use the same family for display and body; Muzli: 60% |
| Buttons | median 15px; uppercase on 11 of 78 | uppercase buttons tracked +0.05 to +0.11em |

The faces behind these numbers are mostly commercial: Söhne (Stripe), GT Super Display and Ginto (One Medical), Teodor and Euclid Circular (Parsley Health), Brown (Hinge Health), Domaine (The Sill, Resend), GT Sectra (Cooley), Lyon (Aman), GT America Extended (The Hoxton), Basis Grotesque (GAIL's, Tia), Helvetica Now (Locomotive, Maven), Graphik and Portrait (Collins), Pitch Sans (Tartine), Akzidenz-Grotesk Extended (Tracksmith), Maison Neue (Mel Robbins), Univers (Magnum), Futura (Electric Lady). What they share:

- **Range.** Families with 6 or more weights plus italics, so one family can do headline, body, button and caption. Single-weight display faces are rare and kept small (Death & Co sets single-weight Diplomata SC at only 27px).
- **Moderate proportions.** Normal width, moderate x-height, open counters. Wide and condensed cuts appear either in a full superfamily (GT America, Söhne, Acumin) or only at small caption sizes (Tracksmith's extended caps at 12px).
- **Restraint at size.** Big type is set at regular or light weight with slight negative tracking, because big type is already loud. Light serif display (Teodor 300, GT Sectra Book 300, Sainte Colombe 300, Domaine 400, Lyon 400) is the most common "premium" signal outside SaaS.
- **Quiet body.** Body is a plain grotesque or a book serif at 16 to 20px; the body face never has a gimmick.

## 4. Why rare display faces look bad (four measured examples)

| Site | Face and setting (measured) | What goes wrong |
|---|---|---|
| A heat pump installer | Anybody, width axis 125, weight 420, 75.8px, line-height 0.95, -0.025em; labels in the same family at width 60, weight 650, caps, +0.08em. Body Atkinson Hyperlegible Next 20px/1.6 | A 51-character headline breaks into 6 lines, partly because the face is set 25% wider than normal; the eye reads the letter shapes before the words. Anybody's wide cuts have a retro-tech, game-poster feel, wrong for a trade sold on calm competence. Two extreme widths of one family on one screen fight each other. Atkinson Hyperlegible's deliberately unusual letterforms (made for low-vision readers) look odd as brand body copy for general readers. No measured trade site sets wider than normal width at hero size; Aira, the closest reference, sets a normal-width grotesque at 94px weight 400. |
| An oyster bar | Ultra, single weight fat-face slab, 72px, line-height 1.02, tracking 0; brand name in Ultra 24px; buttons and nav Sofia Sans 13px caps +0.18em | Ultra has one weight and it is the heaviest possible, so there is no way to make the headline calm; three lines of it fill the first screen with black shapes and tight counters ("quay." reads as blobs). It reads as a novelty poster or a Western saloon, not an oyster counter. Nav caps at +0.18em are about double the measured norm (+0.05 to +0.1em). The measured restaurants do the opposite: Hawksmoor sets Classico 56px weight 400 caps +0.071em; St. JOHN sets plain Times at 14px; Tatte sets Adobe Garamond 48px at -0.037em. |
| A bookkeeper | Besley weight 600, -0.02em (DNA.md); Golos Text body | Besley is a Clarendon with heavy bracketed serifs and ball terminals; at 600 it reads as a children's book or a Wild West playbill, the opposite of precise. Chosen for a historical link (Victorian ledgers) the visitor will never make. Measured professional-services sites set display light: Cooley GT Sectra Book 98px weight 300, Snøhetta 60px weight 300, Pilot one geometric sans at 600. |
| A pottery studio | Big Shoulders, optical size 72, weight 800, uppercase (DNA.md); Literata body | A heavy condensed industrial caps face shouts at the visitor of a slow, tactile craft class. Uppercase condensed headlines on measured sites belong to gyms, steakhouses and value trades (Barry's, Roto-Rooter, Black Tomato), never to makers. Measured makers set display small or soft: The Sill Domaine 72px weight 400 -0.03em, Floyd 64px weight 300 -0.05em, Heath and HAY 11 to 16px. |

The shared pattern (the class, not the instances):

1. **Chosen by elimination, justified by metaphor.** A face chosen this way clears every list and has a story link. Neither test asks "does this look like a confident business of this kind?"
2. **Personality in one extreme.** Extra width (Anybody), extra weight (Ultra), condensed industrial caps (Big Shoulders), period ornament (Besley). Professional faces carry personality in small details that only show up close.
3. **Extreme set huge.** The extreme is then set at the largest size on the page, at medium-to-heavy weight, with little negative tracking, so it dominates.
4. **Genre mismatch.** Each face belongs to a genre with strong associations (esports, saloon, Chicago signage, Victorian playbill) that the visitor reads instantly and the business does not want.

## 5. Per category: measured fonts, shared qualities, best free faces, pairings

Free faces listed here are all verified (section 7). None is on the excluded list or among the four faces in section 4.

### 5.1 Local trades (HVAC, plumbing, roofing, electrical)
Measured: Aira (custom grotesque, 94px w400, lh 0.96, body 16px), Sealed (Axiforma 60px w500 -0.008em, body 18px), Dandelion (Inter Tight w600), Quilt (custom Quilt Sans, everything 15 to 17px), Roto-Rooter (Acumin Pro Condensed caps), Benjamin Franklin Plumbing (Roboto Condensed 88px w700, Helvetica Neue body 21px), Mister Sparky (Switzer 48px w500), Heat Geek (Bricolage Grotesque 115px w600, an overused face).
Shared: one plain grotesque family; medium weight; the premium installers (Aira, Quilt, Sealed) set big but at 400 to 500; the value franchises use condensed bold caps. Nothing wide, nothing period.
Free faces closest: Public Sans (Franklin-based, civic and plain), Barlow and Barlow Semi Condensed (road-sign grotesque, the free counterpart to Acumin Condensed for short caps), Mona Sans at normal width (an engineered grotesque).

### 5.2 Clinics and healthcare (dental, physio)
Measured: One Medical (GT Super Display 72px w500, Ginto body 18px w200 lh 1.75), Parsley Health (Teodor 64px w300 -0.02em, Euclid Circular B 20px lh 1.6), Sword Health (Lora 80px w400, Figtree body), Hinge Health (Brown 72px w500 -0.04em, DM Sans 18px), Origin PT (Gopher 60px w500, DM Sans 20px), Tia (Inferi serif 60px w400, Basis Grotesque 18px), Folx (Parnaso Petit 110px -0.04em), Maven (Helvetica Now Display 74px w300).
Shared: a soft or light serif display at 300 to 500, paired with a friendly geometric or grotesque body at 18 to 20px and lh 1.4 to 1.75. Practitioner advice agrees: legibility first, avoid clever faces, choose for longevity ([Progress](https://www.progress.com/blogs/choosing-fonts-healthcare-marketing-branding)).
Free faces closest: Source Serif 4 (optical sizes, so the display cut is fine and light), Lora (used by Sword Health itself), Albert Sans (geometric-grotesque body in the Euclid/Brown family of shapes), Source Sans 3 (humanist, Frutiger-like warmth).

### 5.3 Professional services (bookkeeping, law, architecture)
Measured: Pilot (Euclid Circular B only, 56px w600, body 20px), Cooley (GT Sectra Book 98px w300 lh 0.9, Arial Nova body), Snøhetta (custom Dovre, everything weight 300), BIG (Everett only, 14 to 16px), Herzog & de Meuron (custom Gravity, 23px), Foster + Partners (Open Sans), Kruze (Lato 52px w900, the weakest site in the set). Law rebrands in the press lean on serifs (White & Case's new identity is built on kinetic serif type, [Creative Boom](https://www.creativeboom.com/work/this-rebrand-ditches-every-law-firm-cliche-as-white-case-loses-the-navy-blue/)).
Shared: architecture uses one grotesque, small and light, no display type at all; law uses a sharp serif at light weight over a plain sans; bookkeeping uses one clean sans. Heavy weights look cheap here (Kruze).
Free faces closest: Libre Caslon Display and Text (classic authority), Spectral (light, sharp, screen-first serif), Schibsted Grotesk and Host Grotesk (neutral grotesques for the architecture approach).

### 5.4 SaaS and developer tools
Measured: Linear (Inter 64px w510 -0.022em), Vercel (Geist 64px w400 -0.06em), Stripe (Söhne 48px w300 -0.02em, body 14px w300), Raycast (Inter 64px w600), Resend (Domaine 96px display, ABC Favorit, Inter, Commit Mono), Supabase (Manrope 46px, Inter body).
Shared: one neo-grotesque for everything, display at 300 to 510 with the tightest tracking of any category (-0.02 to -0.06em), plus a mono for code. Söhne is described by its designer as Akzidenz-Grotesk memory framed through Helvetica ([Typewolf](https://www.typewolf.com/sohne), [Klim](https://klim.co.nz/blog/soehne-design-information/)).
Free faces closest (Inter and Geist excluded): Host Grotesk, Schibsted Grotesk, Mona Sans; mono: JetBrains Mono, Fragment Mono, Martian Mono.

### 5.5 Agencies and consultancies
Measured: Pentagram (Plain, every text 16 to 19px w400 to 500, no display size at all), Collins (Portrait 72px w400 -0.02em over Graphik), Locomotive (custom display 70px w400 over Helvetica Now Display), Koto (custom condensed 48px w300), Basic/Dept (Scto Grotesk A only).
Shared: grotesque-only or grotesque plus one sharp serif; weight 300 to 400 even at size; the most famous one (Pentagram) uses no big type at all. The work is the display.
Free faces closest: Schibsted Grotesk, Familjen Grotesk, Host Grotesk; for the Portrait-style sharp serif, Noto Serif Display at 300 to 400.

### 5.6 Personal brand and coaching
Measured: James Clear (Europa headings, Minion Pro body 21px lh 1.65, 88 characters per line), Brene Brown (Georgia 73px w700, Gotham), Ali Abdaal (Elza 42px -0.03em, body 18px), Mel Robbins (Maison Neue only, 60px w600, body 18px), Sahil Bloom (Bely Display caps 130px), Austin Kleon (Oswald heads, Lora body 18px).
Shared: writers put the money in the body (book serif, 18 to 21px); speakers use one confident grotesque at 600. Display is never the novelty element.
Free faces closest: Source Serif 4 and Brygada 1918 (book serifs for long reading), Libre Franklin (a confident American grotesque for the single-family speaker look), EB Garamond (Minion-like classical text).

### 5.7 Restaurants, bars and bakeries
Measured: Tartine (Pitch Sans 40px w500), Dishoom (Cheltenham everywhere, 32px w400 +0.1em), Hawksmoor (URW Classico caps 56px w400 +0.071em), Death & Co (Diplomata SC 27px caps, EB Garamond body 18px), GAIL's (Basis Grotesque caps 40px w700 +0.08em, Sprig body), St. JOHN (Times-style serif at 14px), Tatte (Adobe Garamond 48px -0.037em, Mrs Eaves XL Sans caps +0.188em), Lyle's (monospace only), Atomix (Heebo).
Shared: a classical book serif at regular weight (Garamond, Cheltenham, Times), or one grotesque with tracked small caps labels. The most respected restaurants are almost unstyled. The only ornamental face (Diplomata) is kept at 27px. Trend press notes hand-made textures and bold display type in restaurant branding ([Modern Restaurant Management](https://modernrestaurantmanagement.com/biting-into-branding-restaurant-design-trends-for-2025/)), but the measured sites show the display is carried by logos and photos, not by the web font.
Free faces closest: EB Garamond (Adobe Garamond / Garamond Premier territory; Death & Co uses it), Libre Caslon Text, Jost (Futura revival for mid-century cafés), Schibsted Grotesk caps for labels.

### 5.8 Independent shops and makers (furniture, pottery, plants, printing)
Measured: The Sill (Domaine Display 72px w400 -0.03em, Gill Sans body 17px), Floyd (custom gothic 64px w300 -0.05em, GT America Mono buttons), East Fork (Quincy CF at only 18px, Galano body), Heath Ceramics (Benton Sans 11 to 12px, Schoolbook), HAY (Neue Helvetica, Meta, New Baskerville at 16px), MOO (Bryant 42px).
Shared: small, quiet type; product photography leads; when there is a display line it is a light or regular serif with negative tracking; mono or small caps for specs and prices.
Free faces closest: Noto Serif Display (light high-contrast display in the Domaine territory), Spectral, Public Sans or Libre Franklin for body, Fragment Mono for specs.

### 5.9 Education and childcare
Measured: Khan Academy (Plus Jakarta Sans 42px w700), brightwheel (Avenir Next 55px w700, body 16px w500), Duolingo (custom rounded), Brilliant (CoFo Robert 54px w500 -0.019em, CoFo Brilliant 18px), Outschool (Ginto Nord w700), Tinkergarten (Montserrat), Bright Horizons (Muli 30px w300 caps). Children's identities lean on rounded or school-script faces (KinderCare's Castledown, [Print](https://www.printmag.com/branding-identity-design/design-bridge-s-kindercare-brand-identity-builds-confidence-for-life/)).
Shared: the one category where heavy weights (700) are normal; friendly geometric or rounded sans, one family, generous x-height, 16 to 18px body.
Free faces closest: Nunito (rounded) and Nunito Sans, Mulish (Bright Horizons uses it as Muli), Albert Sans, Inclusive Sans (accessibility-led, [Creative Boom](https://www.creativeboom.com/the-edit/15-typefaces-designers-cant-stop-using-or-admiring-in-2026/)).

### 5.10 Wellness and fitness (yoga, running)
Measured: Tracksmith (Sainte Colombe serif 56px w300 -0.036em, Akzidenz-Grotesk Extended caps 12px +0.1em), Satisfy (ABC Walter Neue), Equinox (custom sans caps 72px w400 lh 0.9 -0.02em), Barry's (Antenna caps 48px w700), Strava (Boathouse), The Class (Collier 80px weight 100), Bandit (Tomato Grotesk caps 70px), Headspace (Apercu).
Shared: two modes. Performance brands use a grotesque, often caps, condensed for big type and extended only for tiny labels. Calm brands (yoga, The Class, Tracksmith's editorial side) use a very light serif.
Free faces closest: Barlow Condensed (caps headlines), Mona Sans (its width axis gives Tracksmith-style extended caps at label size), Cardo and Spectral (light calm serifs), Public Sans body.

### 5.11 Tours and hospitality
Measured: Aman (Lyon serif even for headings, only 31px, +0.016em), Ace Hotel (Toronto Gothic 140px w300, Bianco Sans 14px, Tiempos), The Hoxton (GT America Extended 80px w400), Black Tomato (Alternate Gothic caps 60px +0.05em, Brandon Grotesque 15px), Soho House (Cardo 56px w400, HK Grotesk 16px), Hoshinoya (Shippori Mincho 27px w300 +0.05em), Intrepid (Montserrat).
Shared: luxury goes small and serif (Aman, Hoshinoya); lifestyle hotels go big but light (Ace at weight 300); adventure travel uses an Alternate Gothic in caps. A free classical serif at regular weight (Cardo at Soho House) already reads premium.
Free faces closest: Cardo, EB Garamond, League Gothic (a revival of Alternate Gothic, the face Black Tomato uses), Libre Franklin body.

### 5.12 Creative services (photography, podcast studio, music school)
Measured: Magnum (Univers 14px w300, Garamond Premier and Adobe Garamond loaded), Pushkin (Cooper 62px w300, Inter body 18px), Abbey Road (TT Fors 42px w700), Electric Lady (Futura 48px +0.042em), School of Rock (Trump Gothic caps, HK Grotesk), Berklee (Nunito Sans), Aperture (custom serif and sans).
Shared: photography and archives step back (small grotesque, classical serif captions); music brands lean on one period-correct geometric (Futura) or a gothic for posters; podcast studios use a soft display at light weight.
Free faces closest: Jost (Futura revival), Libre Franklin, EB Garamond, Familjen Grotesk, Fragment Mono.

## 6. Uniqueness applies to the pairing, not the family

A rule that fonts "must differ from every entry in the ledger", checked as "not on the overused list, not in the ledger", removes most of the good workhorse faces after only a few sites are in the ledger; by site 20 it would force novelty faces every time. Professional studios reuse the same few workhorse families across hundreds of clients and differentiate through setting, colour, layout and imagery. So uniqueness applies to the **pairing and how it is set**, not to every family. The verified workhorse faces in section 7 may repeat across sites; two sites may not share the same pairing at the same setting. The owner can reverse this.

## 7. Licence verification (all free for commercial web use)

OFL faces were verified in the google/fonts repository metadata: each is in the `ofl/` directory with `license: "OFL"`. Specimen and source: `https://fonts.google.com/specimen/<Name>` and `https://github.com/google/fonts/tree/main/ofl/<dir>`.

| Face | Licence | Axes or weights (from METADATA.pb) | Designer |
|---|---|---|---|
| [Public Sans](https://fonts.google.com/specimen/Public+Sans) | OFL | wght 100 to 900 | USWDS, Dan Williams, Pablo Impallari, Rodrigo Fuenzalida |
| [Libre Franklin](https://fonts.google.com/specimen/Libre+Franklin) | OFL | wght 100 to 900 | Impallari Type |
| [Schibsted Grotesk](https://fonts.google.com/specimen/Schibsted+Grotesk) | OFL | wght 400 to 900 | Bakken & Bæck, Henrik Kongsvoll |
| [Host Grotesk](https://fonts.google.com/specimen/Host+Grotesk) | OFL | wght 300 to 800 | Element Type |
| [Familjen Grotesk](https://fonts.google.com/specimen/Familjen+Grotesk) | OFL | wght 400 to 700 | Familjen STHLM |
| [Mona Sans](https://fonts.google.com/specimen/Mona+Sans) | OFL | wdth 75 to 125, wght 200 to 900 | GitHub, Degarism Studio |
| [Albert Sans](https://fonts.google.com/specimen/Albert+Sans) | OFL | wght 100 to 900 | Andreas Rasmussen |
| [Source Sans 3](https://fonts.google.com/specimen/Source+Sans+3) | OFL | wght 200 to 900 | Paul D. Hunt |
| [Barlow](https://fonts.google.com/specimen/Barlow), [Barlow Semi Condensed](https://fonts.google.com/specimen/Barlow+Semi+Condensed), [Barlow Condensed](https://fonts.google.com/specimen/Barlow+Condensed) | OFL | static 100 to 900 | Jeremy Tribby |
| [League Gothic](https://fonts.google.com/specimen/League+Gothic) | OFL | wdth 75 to 100 | Tyler Finck, Caroline Hadilaksono, Micah Rich |
| [Jost](https://fonts.google.com/specimen/Jost) | OFL | wght 100 to 900 | Owen Earl |
| [Nunito](https://fonts.google.com/specimen/Nunito), [Nunito Sans](https://fonts.google.com/specimen/Nunito+Sans) | OFL | wght 200 to 1000 | Vernon Adams and others |
| [Mulish](https://fonts.google.com/specimen/Mulish) | OFL | wght 200 to 1000 | Vernon Adams and others |
| [Inclusive Sans](https://fonts.google.com/specimen/Inclusive+Sans) | OFL | wght 300 to 700 | Olivia King |
| [Source Serif 4](https://fonts.google.com/specimen/Source+Serif+4) | OFL | opsz 8 to 60, wght 200 to 900 | Frank Grießhammer |
| [Lora](https://fonts.google.com/specimen/Lora) | OFL | wght 400 to 700 | Cyreal |
| [Spectral](https://fonts.google.com/specimen/Spectral) | OFL | static 200 to 800 | Production Type |
| [EB Garamond](https://fonts.google.com/specimen/EB+Garamond) | OFL | wght 400 to 800 | Georg Duffner, Octavio Pardo |
| [Cardo](https://fonts.google.com/specimen/Cardo) | OFL | static 400, 700 | David Perry |
| [Libre Caslon Text](https://fonts.google.com/specimen/Libre+Caslon+Text), [Libre Caslon Display](https://fonts.google.com/specimen/Libre+Caslon+Display) | OFL | Text wght 400 to 700; Display 400 | Impallari Type |
| [Noto Serif Display](https://fonts.google.com/specimen/Noto+Serif+Display) | OFL | wdth 62.5 to 100, wght 100 to 900 | Google |
| [Brygada 1918](https://fonts.google.com/specimen/Brygada+1918) | OFL | wght 400 to 700 | Capitalics and others |
| [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) | OFL | wght 100 to 800 | JetBrains |
| [Fragment Mono](https://fonts.google.com/specimen/Fragment+Mono) | OFL | 400 | Wei Huang, URW Design Studio |
| [Martian Mono](https://fonts.google.com/specimen/Martian+Mono) | OFL | wdth 75 to 112.5, wght 100 to 800 | Evil Martians |

Fontshare (Indian Type Foundry), [ITF Free Font License 2.0](https://www.fontshare.com/licenses/itf-ffl), checked on [Switzer](https://www.fontshare.com/fonts/switzer), [General Sans](https://www.fontshare.com/fonts/general-sans), [Zodiak](https://www.fontshare.com/fonts/zodiak), [Gambetta](https://www.fontshare.com/fonts/gambetta): free for commercial use and self-hosting on the licensee's own websites. But the licence also forbids subsetting or format conversion and forbids giving the files to "external designers, agencies, contractors"; each third party must download its own copy. For client sites built by a contractor and handed over, that is a real risk. **Rule: client sites use OFL faces only. Fontshare faces only on the owner's own sites, served unmodified.**

Not verified, so not recommended: Commit Mono (its repository LICENSE is MIT; the font files' own licence was not confirmed).

## 8. Rules for agents

### 8.1 Recommended free pairings per category

| Category | Pairing 1 (default) | Pairing 2 | Pairing 3 |
|---|---|---|---|
| Trades | Public Sans only: heads 600, body 400. Any trade that sells reliability. | Barlow Semi Condensed 600 heads (caps only if under 6 words) + Barlow 400 body. Emergency, value or fleet-led trades. | Mona Sans at width 100 (never above 110 for heads): heads 500 + body 400. Modern installers (heat pumps, solar). |
| Clinics | Albert Sans only, heads 400 to 500; set it differently from any earlier clinic site in the ledger (section 6). | Lora 400 heads + Albert Sans body. Warmer, for dental and physio. | Choose under section 6 and show the owner a board of three type options before choosing. |
| Professional services | Libre Caslon Display heads + Public Sans body. Law and old-firm authority. | Spectral 300 to 400 heads + Schibsted Grotesk body. Advisory, modern law, finance. | Schibsted Grotesk or Host Grotesk only, heads 300 to 400, small sizes. Architecture, bookkeeping (check tabular figures with `font-variant-numeric: tabular-nums` before choosing). |
| SaaS and developer tools | Host Grotesk only, heads 400 to 500 at -0.03em + JetBrains Mono for code. | Mona Sans only + Martian Mono. Developer tools that want a little more engineering edge. | Schibsted Grotesk + Fragment Mono. Calmer B2B software. |
| Agencies | Schibsted Grotesk only, every size at 400 (the Pentagram approach). | Noto Serif Display 300 heads + Host Grotesk body. Studios that want an editorial voice. | Familjen Grotesk only. Smaller studios that want a bit of warmth. |
| Personal brand and coaching | Source Serif 4 body 19 to 21px + Libre Franklin 600 heads. Writers and newsletter-led brands. | Libre Franklin only, heads 600, body 18px. Speakers and coaches. | Brygada 1918 heads 400 + Public Sans body. Authors who want a bookish voice. |
| Restaurants, bars, bakeries | EB Garamond 400 and italic for heads and body + Schibsted Grotesk caps labels +0.08em. Bistros, bakeries, wine bars. | Libre Caslon Text heads + Libre Franklin body. Pubs, chop houses, oyster and cocktail bars. | Jost only, heads 500, labels caps +0.1em. Modern cafés and mid-century diners. |
| Shops and makers | Noto Serif Display 300 to 400 heads at -0.02em + Public Sans body. Plants, ceramics, homeware. | Libre Franklin only at small sizes + Fragment Mono for specs and prices. Furniture and printing studios. | Spectral 300 heads + Albert Sans body. Pottery and craft classes. |
| Education and childcare | Nunito 700 heads + Nunito Sans body 17 to 18px. Nurseries and early years. | Albert Sans only, heads 600. Tutoring and schools. | Source Serif 4 heads + Inclusive Sans body. Montessori and independent schools. |
| Wellness and fitness | Barlow Condensed 600 caps heads (lh 0.9) + Barlow body. Gyms and HIIT. | Cardo or Spectral 300 heads + Public Sans body. Yoga, Pilates, massage. | Mona Sans body at width 100 + labels at width 125, 12px caps +0.1em. Running clubs and shops. |
| Tours and hospitality | Cardo 400 heads + Public Sans body. Boutique hotels and guesthouses. | League Gothic caps for the h1 only + Libre Franklin body. Adventure tours. | EB Garamond at small sizes (28 to 36px heads) + Schibsted Grotesk. Quiet luxury. |
| Creative services | Jost only, heads 400 to 500. Music schools and recording studios. | Libre Franklin small + EB Garamond italic captions. Photographers. | Familjen Grotesk + Fragment Mono. Podcast and production studios. |

Clinic settings to avoid: Source Serif 4 heads + Source Sans 3 body, never use (the pairing reads as a stock template); Albert Sans at weight 300 for heads reads weak, so clinic heads stay at 400 to 500.

When all three pairings in a category are taken at their setting, reuse one at a different setting stated in DNA.md, or borrow the nearest category's pairing.

### 8.2 General typesetting rules (from the measurements)

1. **Display size:** 52 to 72px at 1440px wide (measured middle half; median 60). Above 96px only for a headline of 5 words or fewer.
2. **Display weight:** 300 to 500 by default (83% of measured displays are 600 or lighter). 600 to 700 only for a sans in education, gyms or value trades. Never a serif heavier than 500 at display size.
3. **Tracking:** lowercase display 0 to -0.03em (measured median of the negative ones -0.02em; SaaS up to -0.06em). Never positive on lowercase display. Uppercase headings +0.05 to +0.08em; uppercase labels and buttons +0.06 to +0.1em, never more.
4. **Display line-height:** 1.0 to 1.15. Below 0.95 only for condensed caps.
5. **Body:** 16 to 18px (writers 19 to 21px), line-height 1.45 to 1.65, measure 45 to 75 characters (median measured 66). `max-width: 65ch` on prose.
6. **Scale:** display about 3 to 4.5 times body (median 3.4). A ratio above 6 is a poster; use it only when the hero has no image.
7. **Families:** one family, or two (display plus text), plus an optional mono for data. Never three text families.
   Before choosing, check the weights next/font actually ships for the pinned Next version (`node_modules/next/dist/compiled/@next/font/dist/google/font-data.json`): the licence table above was read from google/fonts and can list more than next/font offers (Libre Caslon Text is variable upstream but 400 and 700 only in next/font 16.4.6). Rule 8's four-weight minimum applies to text faces; a display face set only at 400 may have fewer.
8. **Weights loaded:** 3 to 4 (for example 400, 500, 600, italic 400). The family must have at least 4 weights and an italic; avoid single-weight faces.
9. **Width:** normal width for anything above 24px. Wide or condensed cuts only for short uppercase labels, or a condensed caps h1 in gyms, value trades and adventure travel.
10. **Case:** sentence case for headings. Uppercase only for labels, buttons, and condensed gothic h1s.
11. **Figures:** prices, times and amounts use `font-variant-numeric: tabular-nums` and the face must support it (test it).
12. **Text colour:** body text is not pure black on white; use the palette's darkest ink and keep at least 4.5:1 contrast.
13. **Controls (buttons, chips, tabs, steppers, slider labels, toggles):** one control type system with at most 3 styles on the page: (a) primary and secondary buttons, (b) in-widget controls (chips, tabs, steppers, next and previous), (c) at most one small label style. Same family as the body text unless the DNA says otherwise. Sizes: buttons 16 to 17px at weight 600; in-widget controls 15 to 16px at weight 500 to 600, never below 15px and never regular 400; the active state changes weight or fill, not only colour. Sentence case at 0 to +0.01em; uppercase only for the one label style, at 12 to 13px, +0.06 to +0.1em, and never on a control people press. Line-height 1 to 1.2 inside the control, text optically centred, numbers in controls tabular. Hit area at least 44px tall. A site with 5 or 7 different control styles, or interactive chips at 14px regular, reads as unfinished. Define the control styles once as classes in `app/globals.css` (for example `.ctl-btn` 16px 600 and `.ctl-in` 16px 500, 600 when active) and put them on every control, so new controls cannot drift. The logo or wordmark link and icon-only controls (no visible text) are not counted. Everything else a visitor can press counts, whatever attribute or class it carries: measure by what the element does, not by an exemption flag (pressable menu rows marked exempt still count).

### 8.3 Red flags (fail the type check if any is true)

- The display face is a fat face, slab poster, stencil or ornamental face set above 36px, or a single-weight face whose one weight is heavier than 500.
- The display face is set wider than normal width (a width axis above 110) or is a condensed face set in lowercase above 48px.
- The face was chosen because it is rare or because of a historical story the visitor cannot see. The test is "does it look like the best business of this kind", not "is it unused".
- Display weight 600 or more on a serif, or 800 or more on anything.
- Positive tracking on lowercase, or more than +0.1em on caps.
- A hero headline that breaks into more than 4 lines at 1440px.
- More than 2 text families, or a third "accent" face.
- More than 3 distinct control text styles on the page, any control text under 15px, or in-widget controls at weight 400.
- Any face from the excluded list, or a body face whose letterforms are deliberately unusual (Atkinson Hyperlegible, dyslexia faces) used as the main text face.
- For client sites: any non-OFL font file in the repository.

### 8.4 How an agent should choose (process)

1. Find the category in 8.1. Start from pairing 1 unless the brief clearly points to 2 or 3.
2. Set it with the numbers in 8.2 before judging it. Most "bad font" impressions are bad setting.
3. Compare a screenshot of the hero next to two measured sites of the same category (section 5). If the site's hero is louder, lower the weight before changing the face.
4. Get the site's distinctiveness from layout, colour, photography and one signature component, not from the font.

## 9. Sources

- Muzli, font pairings 2026, 2,190 gallery sites measured in headless Chrome: https://muz.li/blog/font-pairings-2026/
- HTTP Archive Web Almanac 2025, Fonts chapter: https://almanac.httparchive.org/en/2025/fonts
- Butterick's Practical Typography: line length https://practicaltypography.com/line-length.html, line spacing https://practicaltypography.com/line-spacing.html, point size https://practicaltypography.com/point-size.html
- Typewolf, Söhne: https://www.typewolf.com/sohne
- Klim, Söhne design information: https://klim.co.nz/blog/soehne-design-information/
- Frank Chimero, Redesign: Picking Typefaces: https://frankchimero.com/blog/2020/picking-typefaces
- Creative Boom, 15 typefaces designers love in 2026: https://www.creativeboom.com/the-edit/15-typefaces-designers-cant-stop-using-or-admiring-in-2026/
- Creative Boom, White & Case rebrand: https://www.creativeboom.com/work/this-rebrand-ditches-every-law-firm-cliche-as-white-case-loses-the-navy-blue/
- Progress, choosing fonts for healthcare: https://www.progress.com/blogs/choosing-fonts-healthcare-marketing-branding
- Monotype, why AI brands use serifs: https://www.monotype.com/company/thought-leadership/why-ai-brands-are-obsessed-serif-fonts
- Modern Restaurant Management, restaurant design trends 2025: https://modernrestaurantmanagement.com/biting-into-branding-restaurant-design-trends-for-2025/
- Print, KinderCare identity: https://www.printmag.com/branding-identity-design/design-bridge-s-kindercare-brand-identity-builds-confidence-for-life/
- RGD, Lighthouse Montessori identity: https://rgd.ca/articles/gutsulyak-studio-crafts-a-visual-identity-for-lighthouse-montessori-canada-rooted-in-illumination-direction-and-self-led-growth
- Fontshare licence and FAQ: https://www.fontshare.com/licenses/itf-ffl, https://www.fontshare.com/faq
- google/fonts repository (licence metadata): https://github.com/google/fonts

## 10. Known limits

- **The recommended pairings are reasoned from the measurements, not yet judged on many real sites.** Reactions to them on real builds go back through retro (factory/lessons/typography.md).
- Category samples are 4 to 9 sites, desktop homepages only; several famous sites were blocked.
- "Closest free face" is a judgement about shared structure (width, contrast, terminals, weight range), not a measured similarity score.
