# Website Factory (site-factory plugin)

Website Factory turns Claude Code into a website studio. It takes a business from the first intake question to launch and handover: a search plan from real search research, a story and design DNA unique to each business, three directions shown as pictures with one locked, the build, browser verification at five screen sizes, up to 20 security gates, speed and search work, and a handover pack in the client's name. A ledger of every earlier site keeps each new one original, and five reviewer agents check the work.

Install it in Claude Code in two steps, one at a time: `/plugin marketplace add ashalzaryab/website-factory`, then `/plugin install site-factory@site-factory`. Then open Claude Code in an empty folder for your sites and type `/site-factory:setup`.

Start a site with `/site-factory:new-site <name>` from your workspace folder; resume one with `/site-factory:build` inside its folder. Installation, requirements and the full guide are in the README at the repository root and in `docs/HOW-TO-START-A-SITE.md`.

## What it runs and connects to
No telemetry: the plugin never sends anything about you, your clients or your sites to its author or anyone else.

- **Hooks** run locally and make no network calls: the factory guard, brief gate and push gate before an edit or command, the banned-word check after an edit, and a TypeScript check (`tsc`, plus `next typegen` when present) when a session stops.
- **`scripts/setup.mjs`** downloads the pinned packages in `tools/package-lock.json` from the npm registry with install scripts turned off, and Playwright's headless browser from Playwright's own download host.
- **Browser checks** (screenshots, measurements, Lighthouse) open only the URLs you give them, normally your site's local preview.
- **Search research** opens only the ranking pages you name; it refuses search engine result pages.
- **Components:** the build step lists and downloads components from 21st.dev and the shadcn registries it names.
- **Media,** only on the route you choose: OpenAI's API with your own key, or Higgsfield through Higgsfield's own command-line tool and your sign-in.
- **Security gates:** GitHub's advisory database through your `gh` sign-in, `npm audit`, and `trufflehog` on your machine.

Licence: MIT.
