---
name: remix
description: Combine the best ideas from 4 to 6 reference websites into one original site. Studies each reference in the browser, measures its layout, type, colour and motion, picks one borrowed pattern per layer, then rebuilds every pattern clean-room so the result is coherent and not a copy of any source. Use when the owner names inspiration sites, says "like this site", or wants designs, animations or components brought together from several sites.
argument-hint: "[reference URLs, and what to take from each if known]"
---

# Remix: many references, one original site

`<plugin>` in this skill's reference files means `${CLAUDE_PLUGIN_ROOT}`. `factory/` means the factory/ folder at the workspace root, also when the session works inside a site folder (from a site: ../../factory or ../../../factory).
Before reading any of this plugin's reference files, also read `factory/lessons/<same file name>` in the workspace when it exists: it holds what this workspace learned since.

References from the owner: $ARGUMENTS

## The line that is never crossed
The rule in one line: take the same thing, give it a different idea and context. The same structure, scroll behaviour, timing, easing and interaction technique as the reference, rebuilt with this business's own content, concept, tokens and motion engine. What never transfers is property: their copy, images, video, fonts, logos, and a look close enough to be mistaken for theirs. Code is different: read it to learn, then write your own (below).

Borrow **ideas, structure, behaviour and technique**. Rebuild them yourself. Borrowing means a concrete component, not a mood: when the owner points at a reference, the result should be recognisably the same kind of component doing the same thing (same layout proportions, states, timing, easing), in this site's own tokens, type, content and concept. Naming their pattern and drawing something else is a mention, not a rebuild. Each rebuild gets a side-by-side screenshot and a motion trace (positions sampled over time on both) in `docs/remix/`.
**Code: study it, then create from scratch.** Prefer sources under an open licence (MIT, Apache-2.0, BSD, ISC): their code may be read to learn how an effect works. Code with no licence or a closed one is not read to rebuild from: study its behaviour on the page (measured, as measuring.md says) and write the effect from that, because a close rewrite of someone else's code can still copy it. Either way, write the effect from scratch in this site's own code, tokens and motion engine, and record the source's licence in DNA.md "Component search log".
- Copy code directly only when its licence allows it (MIT, Apache-2.0, BSD and similar): no author credit is needed (the owner handles licences). The one thing kept: the licence's own notice text stays inside the copied file, because MIT, Apache and BSD make that a condition of the copy; leave it out only when the owner has arranged a separate licence. Unlicensed or proprietary code is read, never pasted: it stays the other company's copyrighted property.
- Never log in with someone else's account, bypass a paywall or a copy guard, or use a paid source without the account the owner chose to open.

Never take **property**: copy, images, video, icons, font files, logos, or a site's overall look closely enough that a visitor could mistake one for the other.
- Public registry components (shadcn-compatible libraries) may be installed, under their own licence. That is using a product, not copying a site.
- If the owner asks for an exact clone of someone else's site, stop and say plainly that the factory rebuilds patterns, it does not clone. Offer the remix instead.
- You are not a lawyer. When a borrowed element is very distinctive (a famous interaction, a signature illustration style), flag it for the owner and choose something further from the source.

## Step 1. Assign one job to each reference
Use the 4 to 6 kept references from REFERENCES.md. Each contributes to ONE layer, so the result cannot resemble any single source. This one-layer split applies only when the owner asks for a remix; otherwise the direction names its one or two lead borrowed patterns (site-brief step 5) and build-site rule 13 still rebuilds two to three components per kept reference. If the owner did not say what they like about each, ask, or propose a split and confirm it.

| Layer | Take from the reference | Never take |
|---|---|---|
| Structure | Section order, grid, hero composition, density | Their copy or headings |
| Type approach | Scale contrast, pairing logic, how headlines break | Their licensed font files |
| Signature idea | The concept behind their memorable moment; read its code only when its licence is open (MIT, Apache-2.0, BSD, ISC), otherwise study its behaviour | The asset; their code pasted unless its licence allows |
| Scroll behaviour | What pins, what scrubs, pacing; read their scripts to learn the technique | Their scripts pasted unless licensed |
| Micro-interactions | How controls respond, timing, easing; read the component code | Their components' code pasted unless licensed |
| Atmosphere | Texture, light, background treatment; read a shader to learn it | Their images; their shaders pasted unless licensed |

Pick references from different industries where possible. Two layers from the same site is the limit.

## Step 2. Measure each reference
Open each site in the browser at 1440 and 375. Follow [references/measuring.md](references/measuring.md). Record numbers, not impressions: container width, section padding, type sizes and ratio, colour values, animation duration and easing, what pins and for how long, which libraries are present.
Write one short pattern sheet per reference into DNA.md under "Remix plan": what the pattern is, the measurements, why it works, and how you will rebuild it.

## Step 3. Translate into this site's own system
Borrowed patterns arrive with five different styles. They must leave with one.
- **Palette and type:** from DNA.md only. A borrowed layout keeps its proportions and takes this site's tokens. Never import a reference's colours or fonts.
- **Motion:** convert every borrowed timing to this site's motion tokens and its single motion engine. If the reference used a different library, rebuild the behaviour in the site's engine.
- **Content:** every word and image comes from STORY.md and the client.
- **Concept:** each borrowed pattern must serve the concept in DNA.md. If it cannot, drop it, however good it looked.
- **Ledger:** run the ledger check. A pattern already used on an earlier site is not borrowed again.

## Step 4. Rebuild plan
For each pattern choose the route, in this order:
1. A catalog or registry component that already does it (see the build-site catalog and registries references). Restyle to tokens.
2. A recipe from the build-site recipes reference.
3. Hand-built from the measurements, in your own code.
Record the route in the DNA.md section plan. Then continue with site-brief (the one direction) and build-site.

## Step 5. Originality check before the owner sees it
- Put the built page next to each reference at the same viewport. If any single screen could be mistaken for its source, change it.
- Search the site source for the references' brand names, copy fragments and asset URLs. There must be none.
- Network log shows no requests to the references' hosts.
- State in the report which pattern came from which reference, and what was changed.

Report: the split (which layer from which site), the measurements taken, the rebuild route for each, and anything flagged as too distinctive to borrow.
