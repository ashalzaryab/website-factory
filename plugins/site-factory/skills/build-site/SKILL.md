---
name: build-site
description: Build or change a website in the workspace from its locked BRIEF.md, STORY.md and DNA.md. Holds the technical playbook (setup pins, component catalog, recipes, taste and honesty rules, theming, mobile, page blueprint) as reference files loaded only when needed. Use for any site build or edit after the direction is locked.
---

# Build site

`<plugin>` in this skill's reference files means `${CLAUDE_PLUGIN_ROOT}`. `factory/` means the factory/ folder at the workspace root, also when the session works inside a site folder (from a site: ../../factory or ../../../factory).
Before reading any of this plugin's reference files, also read `factory/lessons/<same file name>` in the workspace when it exists: it holds what this workspace learned since.

## Tools and evidence (pipeline steps by name, see the build skill)
- **Build.** Tools: Context7 (if installed) before any API call into a pinned library (next, react, three, @react-three/fiber, @tsparticles, gsap, motion), fetched for the pinned version; security-guidance (if installed) runs on every edit and its warnings are fixed in the same session. Evidence: Context7 lookups logged per library touched (library, version, topic); zero open security-guidance warnings at the end of the step.
- **Fix loop.** Tools: security-guidance (if installed) on each fix; re-run only the failed gates with Playwright. Evidence: the updated gate table.
A pipeline step that uses this skill is done only when every tool on its Tools line appears in the site's CHECKLIST.md "Tools used" column with its evidence. If a tool is unavailable, use its substitute from the build skill's "Substitutes" list and record it in "Tools used"; only a tool with no substitute blocks the step (tell the owner). Never substitute silently.


Build what STORY.md and DNA.md say. They are locked. If something in them is wrong or missing, stop and raise it, do not improvise a new direction.

Before touching code: read the site's CLAUDE.md, BRIEF.md (including owner rejections), STORY.md and DNA.md, and run `git log --oneline`.

## What to read, and when
Read only the reference the task needs. For a full build read 03, 05, 06, 07, 08, premium, 13, fresh-components, brand-mark, imagery and video-kinds before starting (plus video-styles and scroll-film-and-3d when the video or signature uses them), and the rest at the step that needs them. For a small edit read only the relevant one.

| Task | Reference |
|---|---|
| How to work: criteria first, measure, revert first, minimal diffs, honest report | [references/01-process.md](references/01-process.md) |
| Reading reference sites, clean-room rebuilds, translating owner feedback | [references/02-skills-and-abilities.md](references/02-skills-and-abilities.md) |
| Scaffold, version pins, dark mode variant, React 19 fixes | [references/03-setup.md](references/03-setup.md) |
| Registries, access rules, security checklist for copied code, assets and logos | [references/04-sourcing-and-security.md](references/04-sourcing-and-security.md) |
| The component catalog with known problems per component | [references/05-catalog.md](references/05-catalog.md) |
| Combination recipes and the per-screen effect budget | [references/06-recipes.md](references/06-recipes.md) |
| Honesty rules (hard) | [references/07-honesty.md](references/07-honesty.md) |
| Content standard: sources, page shape, first-hand copy, Who/How/Why, docs/CONTENT.md, copy sign-off (hard) | [references/content-standard.md](references/content-standard.md) |
| Taste rules (hard) | [references/08-taste.md](references/08-taste.md) |
| Scroll films (photoreal or rendered) and grabbable 3D, reverse-engineered from measured sites: production line, scrub encoding, the scroll-film component, 3D packaging in code | [references/scroll-film-and-3d.md](references/scroll-film-and-3d.md) |
| Mascot, scripted FAQ bot, model-backed chatbot (build step "Conversational features") | [references/chat-and-mascot.md](references/chat-and-mascot.md) |
| Premium craft: tone, paths, characters and motion matched to the audience (intake question 9), the film (hard) | [references/premium.md](references/premium.md) |
| Light-mode audit | [references/09-theming-light-audit.md](references/09-theming-light-audit.md) |
| Mobile tailoring | [references/11-mobile.md](references/11-mobile.md) |
| Something broke: check the reference for its area | setup, build and hydration errors: [references/03-setup.md](references/03-setup.md); registry installs: [references/04-sourcing-and-security.md](references/04-sourcing-and-security.md); a vendored component: [references/05-catalog.md](references/05-catalog.md) "Known problems"; motion and reduced motion: [references/motion.md](references/motion.md); layout, sticky and phones: [references/11-mobile.md](references/11-mobile.md); measuring and screenshots: verify-site references/10-verification.md |
| Page blueprint and final checklist | [references/13-blueprint-and-checklist.md](references/13-blueprint-and-checklist.md) |
| The five richness layers and how to build each | [references/richness-layers.md](references/richness-layers.md) |
| Motion engines, scroll choreography, scroll films, performance | [references/motion.md](references/motion.md) |
| One continuous page: backdrop, handovers, through-line, motion density, recipes | [references/continuity.md](references/continuity.md) |
| Photos, stock, video and 2D character films: where they go, how they are treated, sourcing, generated media through a connector, the renderer and embed pattern | [references/imagery.md](references/imagery.md) |
| Getting a working image or video generator, or asking the owner for photos or a model: the routes, the key, the cost | [references/media-generation.md](references/media-generation.md) |
| Owed facts: what the client has not supplied yet, hidden in production, listed for the owner | [references/owed-facts.md](references/owed-facts.md) |
| The brand mark: one file, used in the nav, hero, drawings, video and generated images | [references/brand-mark.md](references/brand-mark.md) |
| Fresh components for every site: search anywhere, study, build from scratch, prove, log | [references/fresh-components.md](references/fresh-components.md) |
| Which kind of video goes where (2D, stick figure, 3D, kinetic type, ambient loop, cut-out, stock, demo, stop-motion, data-viz) | [references/video-kinds.md](references/video-kinds.md) |
| Registries beyond the original five, and the shadcn MCP | [references/registries-extra.md](references/registries-extra.md) |
| Third-party skills and pattern libraries worth borrowing from, and which to avoid | [references/skills-directory.md](references/skills-directory.md) |
| Admin panel on Payload (tiers B, C, C+) | [references/admin-standard.md](references/admin-standard.md) |
| Admin on Sanity (tier B, hosted) | [references/admin-sanity.md](references/admin-sanity.md) |
| Customer accounts (tier C+) | [references/customer-accounts.md](references/customer-accounts.md) |
| Locked video styles M1 to M4 and the rule for varying them | [references/video-styles.md](references/video-styles.md) |

Note on reference 02: it names four optional skills. No design generator is used: DNA.md plus the taste reference (08) and premium.md replace them (`frontend-design`, `taste-design` and `ui-ux-pro-max` are not required). For conversion copy use `marketing-skills:copywriting` and `marketing-skills:page-cro`.

## Rules that override everything
1. **The site follows its DNA.** Fonts, colours, motion character, signature piece and atmosphere come from DNA.md, not from habit and not from the last site.
2. **All five layers ship.** Signature piece, scroll choreography, micro-interactions on every control, atmosphere, working features. See richness-layers.md. A site missing a layer is not done.
3. **Per-screen budget.** At most one hero effect, one text effect and one card effect in view at once. Rich across the page, focused per screen.
4. **One motion engine per site**, named in DNA.md. One exception allowed for the signature piece.
5. **Fresh components first, measured (not the same 6 to 10 components on every site).** Every site searches the web for components it has not used before: at least half of the components on the page (6 of the 12 minimum) are found fresh for this site and appear on no earlier site in LEDGER.md, each found anywhere on the web, studied and written from scratch per [references/fresh-components.md](references/fresh-components.md) (open-licensed sources first; code with no licence or a closed one is studied for its behaviour only, never rewritten from its source; every licence recorded), and logged in DNA.md "Component search log". The catalog is the fallback and the record of known problems, not the menu. Before hand-writing any section, run the registry search across the libraries (`npx shadcn@4.24.1 search`, reference 05 section 5f) and then the 21st.dev component pass (reference 05 section 5f: scroll the library by category, shortlist, `${CLAUDE_PLUGIN_ROOT}/skills/build-site/scripts/extract-21st.mjs`, port). Compose sections from the catalog and registries (reference 05, registries-extra.md: Aceternity, Magic UI, React Bits, Motion Primitives, Cult UI and the rest), adapted to the DNA (brand colours, radius, timing). Hand-write only the glue and the content-specific artifacts. An unmodified registry block is a default: restyle it to the tokens. Minimums, counted at verify: at least 12 registry or catalog components on the page, at least 6 of them interactive (respond to hover, drag, scroll position or click with visible state). A page built from plain hand-written sections with CSS-only motion fails this rule however good the story is.
6. **Borrow patterns, never property.** When DNA.md has a remix plan, rebuild each borrowed pattern with your own code or with licensed registry components. Reading a reference's code to learn how it works is allowed; then write it from scratch. Paste code only when its licence allows, with the licence notice kept in the file; no author credit (the owner handles licences) (remix "Code: study it, then create from scratch"). No text, images, video, fonts or logos from the reference sites.
7. **No sameness.** Before adding a component, check the ledger. If more than a quarter of this site's named components appear on any earlier site, or a component sits on the same beat as on an earlier site, swap it (site-brief Step 4). At least half are new to the ledger (rule 5), including the signature piece hand-built from the concept and at least one from outside the core registries.
8. **Honesty and taste references are hard rules.** No invented metrics, testimonials or logos. Example data worded as an example; no ILLUSTRATIVE labels on screen. No dead UI. A fact the client has not supplied is an owed fact ([references/owed-facts.md](references/owed-facts.md)): never an example value on the page, hidden in production, on the owner's list until supplied.
9. **Tier B and C work goes through the admin-gate skill.** Never add a login, a database, stored form data, an admin page or a model-backed chatbot without it.
10. **Security of copied code.** Run the checklist in reference 04 on every batch of vendored components.
11. **Ownership as you go (client sites).** Any account, environment variable, paid or licensed component, font, or stock or AI-generated image added: run the handover skill, point 2, in the same step (a row in OWNERSHIP.md, HANDOVER.md updated). A licence that does not transfer is flagged to the owner at once.
12. **The hero moves.** The first screen carries a real animation in the site's motion engine (`motion` or GSAP, installed and named in DNA.md): an entrance plus either ongoing motion or motion tied to scroll or the pointer. A static hero with a drawing fails. Reduced motion still gets a complete, still hero.
13. **Components from the references, rebuilt.** Every reference kept in REFERENCES.md gives two to three concrete components or ideas (hero, card, nav, scroller, gallery, menu, pricing, form, photo treatment, layout pattern), each rebuilt to behave like the original (interaction states, timing, easing, measured from the live site), then given this site's own look: its tokens, fonts, content and concept. Record each as "from <site>: <component>" in DNA.md, with a side-by-side screenshot in `docs/remix/`. With 4 to 6 references that is 8 to 18 borrowed pieces across the site; each counts toward the fresh-component count when it is new to the ledger (fresh-components.md). Their source code, scripts, images and copy are never taken (the remix skill's line).
14. **One page, one story.** The page reads as one continuous story, not stacked boxes: one fixed backdrop with at most 3 colours and slow scroll-blended handovers, transparent sections, one through-line element visible on at least 70 percent of the scroll that changes at every chapter, something moving on at least 85 percent of screens (2 to 6 moving things), and the third colour as the story marker. Rules R1 to R12 and the recipes in [references/continuity.md](references/continuity.md).

## Working loop
1. Write 3 to 6 pass or fail checks for the task before generating.
2. Build one section at a time, in STORY.md order. Commit at each working checkpoint with a message a cold reader can follow.
3. After each section: look at it in the browser at 1440 and 375, measure what should match, fix every occurrence of a bug pattern.
4. If the owner says revert, revert first from git, then re-apply only what they asked for. Add the rejection to BRIEF.md.
5. **Feel pass.** With the page built, scroll it section by section at 1440 and 375 and list the sections that feel flat or static. Give each flat section ONE restrained motion or cursor interaction that serves its story beat (a pointer-following light, a hairline that draws, a word reveal), then make it more subtle. Stay inside premium.md (nothing loops past 5 s, no overshoot) and the per-screen budget; interactions that answer the pointer are not loops. Record each addition in CHECKLIST.md under the Build step.
6. **Polish in batches, by intent.** When the owner or a review asks for more, write the request as the feeling wanted ("more handcrafted, not busier"), propose a batch of 3 to 6 concrete changes in one message, get one yes, and ship them together. Never drip one tweak per message.
7. Before calling anything done, run the `verify-site` skill.
8. When a milestone ships or the owner rejects something, run the `retro` skill so the ledger and failure catalog stay current.

Report format: WHAT changed (files), HOW verified (commands and results), RISK (the single most likely weakness and how to check it), and what is unverified.
