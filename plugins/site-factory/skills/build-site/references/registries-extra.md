# Component sources beyond the original five

The catalog (reference 05) covers Aceternity, Magic UI, shadcn, Tailark and 21st.dev. This file widens the pool so sites stop sharing parts, and records the licence position of each source for client work.

Repository facts (stars, licence, last push) were read from GitHub's public search on 2026-11-26 unless marked otherwise. Nothing was cloned or installed. Stars show attention, not quality. Re-read a licence page before using a source on a client site.

## How to pull from any registry
- `npx shadcn@<exact version>` below means: the latest shadcn version that is at least 14 days old, recorded in DNA.md; diff package.json after every add (reference 04, last section).
- The shadcn CLI resolves namespaced registries: `npx shadcn@<exact version> add @namespace/item`.
- Print an item before installing it: `npx shadcn@<exact version> view @namespace/item`. Read it. Registry listing is not a security review.
- Run the security checklist in reference 04 on everything vendored.
- One official shadcn MCP server can search and install across registries: `npx shadcn@<exact version> mcp init --client claude`. Ask the owner before adding an MCP server.
- Pick by fit with DNA.md, then check the ledger so the same parts are not reused on the next site.

## Licence shorthand used below
- **MIT:** use freely in client sites.
- **MIT plus Commons Clause:** use inside a client site is fine. Selling or redistributing the components themselves (alone, bundled or ported) is not. Some add an attribution requirement, noted where found.
- **Check:** licence not confirmed from the repository. Read it before use.

## Animated components and effects (the main pool for marketing sites)
| Source | Stars | Licence | Last push | What it adds |
|---|---|---|---|---|
| React Bits, github.com/DavidHDev/react-bits | 52.7k | MIT plus Commons Clause (licence file read) | Nov 2026 | Largest open library of animated and interactive components, backgrounds, text effects, plus tools (background and texture generators). Exports are yours to use in client sites, not to resell as packs |
| Magic UI, github.com/magicuidesign/magicui | 23.6k | MIT | Nov 2026 | Already in the catalog. Listed for the count |
| Cult UI, github.com/nolly-studio/cult-ui | 7.7k | MIT | Oct 2026 | 150+ animated components on Tailwind and Motion |
| Motion Primitives, github.com/ibelick/motion-primitives | 7.0k | MIT | Sep 2026 | Composable text, hover and transition blocks. Pin your copy |
| Animate UI, github.com/imskyleen/animate-ui | 5.1k | Check (non-standard) | Nov 2026 | Fully animated distribution on Motion and the shadcn CLI |
| rare-ui, github.com/swamimalode07/rare-ui | 2.6k | MIT plus Commons Clause plus attribution (licence file read): a visible link to rareui.com is required wherever any part ships | Nov 2026 | Unusual components and animations. The attribution rule makes it a poor fit for client sites unless the client agrees to the credit |
| itshover, github.com/itshover/itshover | 2.7k | Apache 2.0 | Nov 2026 | Animated icons that move with intent, shadcn-compatible |
| Kokonut UI, github.com/kokonut-labs/kokonutui | 2.4k | MIT | Nov 2026 | 100+ components, many aimed at AI chat interfaces, on Motion |
| beUI, github.com/starc007/ui-components | 2.0k | MIT | Nov 2026 | Animated components on Motion and Tailwind v4, shadcn CLI install |
| Eldora UI, github.com/karthikmudunuri/eldoraui | 2.0k | MIT | Sep 2026 | Components, blocks and templates |
| animateicons, github.com/Avijit07x/animateicons | 1.6k | MIT | Nov 2026 | 1,500 animated icons for React and others |
| spell-ui, github.com/xxtomm/spell-ui | 1.4k | MIT | Oct 2026 | Copy-paste components on Motion |
| uitripled, github.com/moumen-soliman/uitripled | 1.4k | MIT | Aug 2026 | Blocks, components and full pages, plus a background builder and grid generator |
| Lightswind UI, github.com/codewithMUHILAN/Lightswind-UI-Library | 1.3k | MIT | Oct 2026 | 160+ animated components, CLI-first |
| ascii, github.com/bas3line/ascii | 1.3k | MIT | Nov 2026 | Animated ASCII art for pages. Fits a technical or terminal concept |
| number-flow, github.com/barvian/number-flow | 7.8k | MIT | Sep 2026 | Animated numbers. Right for counters, calculators and stats bands |
| tsParticles, github.com/tsparticles/tsparticles | 9.1k | MIT | Nov 2026 | Particles, confetti, fireworks. Already a dependency of the Sparkles component, keep to the v3 pin in setup |

## Blocks and page sections
| Source | Stars | Licence | Last push | What it adds |
|---|---|---|---|---|
| Creative Tim UI, github.com/creativetimofficial/ui | 12.2k | MIT | Mar 2026 | Components and blocks through a registry and MCP. Older push date |
| Kibo UI, github.com/shadcnblocks/kibo | 4.0k | MIT | May 2026 | Composable, accessible components by the shadcnblocks team |
| ReUI, github.com/keenthemes/reui | 4.3k | MIT | Oct 2026 | 1,000+ patterns, strongest for app and dashboard interfaces |
| Page UI, github.com/PageAI-Pro/page-ui | 1.7k | MIT | Jul 2026 | Landing page sections for Next.js on Tailwind |
| shadcn/studio, github.com/shadcnstudio/shadcn-studio | 2.0k | Check (non-standard) | Aug 2026 | Components, blocks, templates and a theme generator |
| Square UI, github.com/zerostaticthemes/square-ui | 6.2k | Check (non-standard) | Sep 2026 | Layout collections, mostly dashboards |
| shadcnblocks (paid), shadcnblocks.com | n/a | Paid, states a client-work licence, forbids repackaging (not re-read on 2026-11-26) | n/a | Large set of marketing blocks |
| Launch UI (paid), launchuicomponents.com | n/a | Paid, check terms (not re-read on 2026-11-26) | n/a | Landing blocks |

## Admin and app interfaces (tier B and C)
| Source | Stars | Licence | Last push | What it adds |
|---|---|---|---|---|
| @rive-app/react-canvas-lite (npm) | n/a | MIT (the runtime; the Rive editor is Rive's own product, files made in it are the client's) | 4.39.0 pinned 2026-11-27 | Interactive mascots driven by a state machine (chat-and-mascot.md PART A) |
| @marsidev/react-turnstile (npm) | n/a | MIT | 1.6.3 pinned 2026-11-27 | Cloudflare Turnstile widget for React; the server still verifies every token (PART C) |
| @upstash/ratelimit (npm) | n/a | MIT | 2.2.1 pinned 2026-11-27 | Sliding-window rate limits on Upstash Redis for the chat route (PART C) |
| shadcn-admin, github.com/satnaing/shadcn-admin | 17.0k | MIT | Nov 2026 | Admin dashboard template on Vite |
| next-shadcn-dashboard-starter, github.com/Kiranism/next-shadcn-dashboard-starter | 7.3k | MIT | Nov 2026 | Admin template on Next.js 16 with tables, forms, auth and billing |
| tablecn, github.com/sadmann7/tablecn | 6.4k | MIT | Nov 2026 | Data tables with sorting, filtering and pagination |
| Dice UI, github.com/sadmann7/diceui | 2.1k | MIT | Nov 2026 | Accessible components including data grids |
| coss ui, github.com/cosscom/ui | 11.2k | MIT | Nov 2026 | Cal.com's design system, built on Base UI. Formerly Origin UI |
| bklit-ui, github.com/bklit/bklit-ui | 2.0k | MIT | Nov 2026 | Charts and UI on Base UI |
| better-auth-ui, github.com/better-auth-ui/better-auth-ui | 1.7k | MIT | Nov 2026 | Ready-made auth screens for Better Auth |
| Atomic CRM, github.com/marmelab/atomic-crm | 1.5k | MIT | Nov 2026 | A full CRM on shadcn and Supabase. A reference for a lead inbox |

## Tools around components
| Source | Stars | Licence | What it does |
|---|---|---|---|
| tweakcn, github.com/jnsahaj/tweakcn | 10.6k | Apache 2.0 | Visual theme editor for shadcn, Tailwind v4. Useful for turning DNA.md tokens into a theme fast |
| shadcn lint, github.com/shadcn-ui/lint | 3.5k | MIT | Agent-first linter for Tailwind design systems: write rules an agent can verify. A candidate for enforcing DNA tokens |
| design-extract, github.com/Manavarya09/design-extract | 5.2k | MIT | Extracts a public site's design tokens, with an MCP server and Tailwind v4 output. For the remix measuring step. Tokens are for study only |
| neobrutalism components, github.com/ekmas/neobrutalism-components | 5.7k | MIT | A whole style in one kit. Only when the concept calls for it |
| awesome-shadcn-ui, github.com/birobirobiro/awesome-shadcn-ui | 20.9k | MIT | The maintained directory of shadcn-compatible libraries. Check it when this file feels stale |

## Not for this workspace
- ai-website-cloner-template (github.com/JCodesMore/ai-website-cloner-template): not used here; this workflow rebuilds patterns from scratch rather than cloning a site.
- Vue, Svelte, Flutter and React Native ports of shadcn: wrong stack.

## Changes to the original five
- Tailark no longer has a plan called "Pro". Paid plans are one-time purchases under other names.
- 21st.dev: never through an account or its MCP. The method is the public demo, cut with `extract-21st.mjs` (05-catalog section 5f), then ported or rebuilt under remix "Code: study it, then create from scratch".
- Origin UI redirects to coss ui.

## Using blocks without looking like a template
- Restyle every block to the site's tokens: colour roles, radius, border, shadow, timing.
- Change the composition: a block is a starting layout, not a finished section.
- Record what was used in the ledger so the next site picks differently.
- Default colours left in a block (the usual purple) are a defect.

## Field notes
- On ETIMEDOUT from a registry host, retry once, then fetch the item JSON with curl and read it before writing the file by hand; never install an older CLI on the error's advice.
- Rough.js (MIT) draws hand-drawn SVG outlines through a ref and `rough.svg(el)`; its last release was 2023-11, so it fails a strict freshness gate unless the owner accepts it. Re-check versions before use.
- @number-flow/react (MIT, React 19 peer) rolls digits; put a NumberFlowGroup inside a flex row with `white-space: nowrap` or it wraps at 375.
