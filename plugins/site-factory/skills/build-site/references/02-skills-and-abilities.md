## 2. Abilities and skills to bring to bear

If the executing agent has formal skills available, invoke them at these moments. If not, apply the distilled lesson listed with each.

| Moment | Skill | What it contributes (distilled lesson if unavailable) |
|---|---|---|
| Before any design work | `taste-design` | The anti-slop ban list (reference 08 is the distillation): one accent, no purple gradients, no equal card rows, no fabricated data, distinctive fonts. |
| Before composing pages | `frontend-design` | Forces ONE committed aesthetic direction per page instead of defaults. Ask: what is the single thing a visitor will remember? Build that first. |
| Choosing palette/fonts/structure | `ui-ux-pro-max` | Design-system generation (narrative arc, CTA placement, priority-ordered UX rules: contrast 4.5:1, 44px targets, cursor-pointer on interactive, no emoji icons). Client brand tokens always override its palette. |
| Copy and conversion | `page-cro` style analysis | Value prop readable in 5 seconds, one primary CTA per viewport, CTA copy states value ("Book the audit") not action ("Submit"), objections answered near the CTA. |
| After building | accessibility guidelines | Focus states, keyboard order, alt text, form labels, contrast in BOTH themes. |
| Every change | browser automation (headless) | The verification playbook in verify-site references/10-verification.md. Nothing is done until it renders. |

Beyond skills, the abilities that matter:

- **Reading reference sites properly.** To replicate a site: fingerprint it first (extract page text, look for template-author tells; demo testimonial names often identify the kit), find the kit's public registry, and study PUBLIC previews. Measure the live DOM of the reference for exact geometry (widths, insets, row heights) instead of guessing from screenshots.
- **Study, then create from scratch.** Public code (page source, demo bundles, devtools, open repositories) may be read to learn how an effect works; then write it from scratch in the site's own code. Licensed code (MIT and similar) may be pasted with its licence notice kept in the file (no author credit needed; the owner handles licences); unlicensed code is never pasted. Never bypass a login, paywall or copy guard.
- **Design judgment under owner feedback.** Owners speak in outcomes ("too basic", "doesn't fit", "make it pop"). Translate to mechanics: "too basic" usually means no depth layers, no interactive response, or dead whitespace; "doesn't fit" means measure it; "make it bigger, there is still room" means find the next lever (scale, radius, padding) and verify the ceiling empirically.
