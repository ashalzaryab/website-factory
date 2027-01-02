# Website Factory

**Claude Code builds the website. Website Factory makes it one worth launching.**

A Claude Code plugin that takes a business from a first conversation to a live, client-owned website: researched, story-led, designed from scratch for that business, and checked for search, speed, accessibility and security before it ships. Every site comes out different, because the factory remembers every site it has built and refuses to repeat itself.

```bash
/site-factory:new-site bright-dental
```

One command starts the pipeline. It asks the questions a good agency would ask, does the research, and stops only where a person should decide.

## What it builds
Three sites from the trial builds, each for a made-up business, shown as built: the first screen at desktop size. Every picture, film and 3D object on them was made in code, with no stock photos.

<p align="center"><img src="docs/images/sports-physio-clinic.jpg" alt="Website for a sports physio clinic: a headline set inside a running track with an animated runner, and a sport and injury picker that leads to a call" width="100%"></p>
<p align="center"><em>A sports physio clinic: the headline sits inside a running track, and a sport and injury picker leads to the call.</em></p>

<table>
<tr>
<td width="50%"><img src="docs/images/kombucha-brewery.jpg" alt="Website for a kombucha brewery: a fermenting jar with its batch card and daily reading, beside a fermentation-day scale"></td>
<td width="50%"><img src="docs/images/pottery-studio.jpg" alt="Website for a pottery studio: a class picture on a shelf of pots and a timeline that follows your pot from clay to collection"></td>
</tr>
<tr>
<td><em>A kombucha brewery: a live batch jar with its daily reading, and a fermentation-day scale down the side.</em></td>
<td><em>A pottery studio: class pictures on a shelf, and a timeline that follows your pot from clay to collection.</em><br><a href="docs/examples/pottery-studio-scorecard.md">Read its scorecard</a>: the firing chart scored 5 because it works by drag, tap and arrow keys; the reviews section scored 1 and was flagged for more work.</td>
</tr>
</table>

## Why it exists
Ask an AI model for a website and you get the same site everyone gets: the same hero, the same three cards, the same fonts, invented reviews and a contact form that goes nowhere. Website Factory turns Claude Code into a disciplined studio instead:

- **Original every time.** Each site gets its own concept, palette, type pairing, signature piece and motion, drawn from the business's own world. A ledger of every earlier site blocks repeats.
- **Built to rank, not patched for SEO at the end.** Page map from what people really search, briefs from what already ranks, technical search and structured data, a local plan for Business Profile, reviews and links.
- **Fast by default.** Speed budgets measured with Lighthouse on the production build, fixed before launch.
- **Honest by rule.** No invented numbers, reviews or logos. A missing fact becomes a clean placeholder that blocks launch until the client supplies it.
- **Secure before it ships.** Up to 20 scripted security gates: framework patch level, dependencies, secrets, access control, headers, forms and abuse controls.
- **Owned by the client.** Domain, hosting, accounts and the repo sit in the client's name from day one, with a handover pack at the end.

## How it works
Twenty-one steps in five stages, tracked in each site's `CHECKLIST.md`, so a session can stop and resume anywhere.

| Stage | What happens | You decide |
|---|---|---|
| **Understand** | Intake, site type and tier, a page map from real search research | The answers, the tier, the page map |
| **Direct** | Concept, world-class reference sites, the gap against peers, story and design DNA, a locked visual direction | One of three directions, shown as pictures |
| **Build** | Section by section, with real components, scroll choreography, micro-interactions and one signature piece | Review the built page |
| **Prove** | Browser checks at five screen sizes in both themes, a scorecard ([example](docs/examples/pottery-studio-scorecard.md)), enrichment, side by side with the references, security gates, copy sign-off, speed and search | Approve the words and the gaps to fill |
| **Ship** | Launch on the client's own accounts, the off-site search plan, the handover pack, and a retro that teaches the factory | Launch sign-off |

Five independent reviewer agents check the work with fresh eyes: design, copy and honesty, accessibility, security, and the ideas offered at each step.

## Proven on 14 trial builds
The pipeline was run on 14 made-up businesses, each a different kind of site: a bakery, an oyster bar, a kombucha brewery, a pottery studio, a houseplant shop, a bookbinding workshop, an electrician, a tile setter, a heat-pump installer, a sports physio clinic, a dental practice for nervous patients, a running coach, a bookkeeper and a privacy-first analytics product. Every step that runs on the build itself has been completed on them:

| Step | Trial builds that completed it |
|---|---|
| Intake, references, concept, peer gap, story and DNA, locked direction | 14 |
| Build, section by section | 13 |
| Scorecard and fix loop | 12 |
| Browser verification | 11 |
| Enrich | 9 |
| Side by side with the references | 8 |
| Security gates | 8 |
| Retro | 8 |
| Optimise (speed and search) | a trial build: all 8 applicable gates pass on the production build |

Three steps belong to the client stage: copy sign-off, launch and the handover pack run with your client, on the domain and accounts in their name. The factory prepares every check, the accounts list and the pack, then waits for their sign-off.

The plugin's own scripts are covered by over 500 automated checks in 24 test suites, run on two Node versions for every change to main and every pull request.

## What's included
- ✅ **Marketing sites** for any business, from a one-page launch to a full site with articles
- ✅ **Search research** before design: real phrases, what ranks, a content brief per page
- ✅ **Design direction** from world-class references, three directions shown as pictures, one locked
- ✅ **Motion and film:** scroll choreography, micro-interactions, one signature piece, a rendered brand film
- ✅ **Client-editable sites** with an admin on Payload or Sanity
- ✅ **A lead inbox** for staff and **customer accounts**
- ✅ **A site mascot and an FAQ bot**, scripted or model-backed
- ✅ **Photos and film your way:** the client's photos, your OpenAI account (images), your Higgsfield account (images and video), drawings and film made in code at no cost, or licensed stock, with the cost shown before anything is generated
- ✅ **Browser verification** at five screen sizes in both themes, with a scored report
- ✅ **Up to 20 security gates** and **speed budgets** measured on the production build
- ✅ **Technical search:** metadata, sitemap, structured data, redirects, the local search plan
- ✅ **Launch** on the client's own accounts, a **handover pack**, and a monthly search review
- ✅ **Five reviewer agents:** design, copy and honesty, accessibility, security, ideas
- ✅ **A retro** that folds each build's lessons back into the factory

## Requirements
- Claude Code 2.1.139 or newer, Node 22.19 or newer, git.
- macOS or Linux. Power and sleep checks use macOS commands where present; everything else is cross-platform.
- ffmpeg and ffprobe on PATH for video rendering and scroll films (`setup.mjs` reports them).
- For the security step: `trufflehog` and the GitHub CLI (`gh`) on PATH.
- Optional, used when installed: the security-guidance plugin, a Context7 MCP server (current library docs), a Playwright MCP server (the pinned scripts are used when it is absent).

## Install
In Claude Code, run these two commands one at a time. Paste the first, press Enter and let it finish before pasting the second: pasted together, they arrive as a single message and the install fails.

1. Add the marketplace:

   ```
   /plugin marketplace add ashalzaryab/website-factory
   ```

2. Install the plugin:

   ```
   /plugin install site-factory@site-factory
   ```

Or, from a terminal (outside Claude Code), one command adds the marketplace and installs the plugin. It needs a recent Claude Code; if the command reports an unknown option, use the two steps above.

```bash
claude plugin install site-factory --marketplace ashalzaryab/website-factory
```

Then make an empty folder that will hold your sites, open Claude Code in it and type:

```
/site-factory:setup
```

Setup installs the pinned tools (Playwright core, Lighthouse, three.js) in a tools folder for your user, downloads a headless browser, checks ffmpeg and git, creates your `factory/` folder, adds a `CLAUDE.md` with the workspace rules if there is none, and registers the folder so the plugin's hooks act in it.

The workspace holds your factory data and your sites, each site its own git repo:

```
my-websites/
  CLAUDE.md
  factory/
    LEDGER.md           (one entry per site you build)
    approved-sites.md   (the sites you approved as the standard)
    LESSONS.md          (your own lessons)
    lessons/            (lessons the retro folds in)
    prompts/            (reusable prompts)
  own/<site>/
  clients/<client>/<site>/
  practice/<site>/      (optional trial sites)
```

`factory/` is yours: plugin updates never touch it, and setup makes it a git repo so its history is kept.

### Contributing, or running from a clone
Clone the repository into your workspace folder, add the clone as a local marketplace and install from it, then run setup in the workspace:

```bash
git clone https://github.com/ashalzaryab/website-factory.git
claude plugin marketplace add ./website-factory
claude plugin install site-factory@site-factory
```

Then open Claude Code in your workspace folder and type `/site-factory:setup`.

## Use
- **New site:** open Claude Code in the workspace folder and type `/site-factory:new-site <working name>`.
- **Resume or improve a site:** open Claude Code inside the site's folder and type `/site-factory:build`.
- **After a launch:** from the workspace folder, `/site-factory:retro fold <site folder>` folds what the build taught into your `factory/` folder, with client names removed.

## Updating
In Claude Code type `/plugin marketplace update site-factory`, or from a terminal run `claude plugin update site-factory@site-factory`, then restart Claude Code. Run `/site-factory:setup` again only when the startup check says so. Your `factory/` folder is never touched by an update.

Every step, and where you are needed, in plain words: [docs/HOW-TO-START-A-SITE.md](docs/HOW-TO-START-A-SITE.md).

## What it runs and connects to
No telemetry: the plugin never sends anything about you, your clients or your sites to its author or anyone else.

- **Hooks** run locally and make no network calls: the factory guard, brief gate and push gate before an edit or command, the banned-word check after an edit, and a TypeScript check (`tsc`, plus `next typegen` when present) when a session stops.
- **`setup.mjs`** downloads the pinned packages from the npm registry with install scripts turned off, and Playwright's headless browser from Playwright's own download host.
- **Browser checks** (screenshots, measurements, Lighthouse) open only the URLs you give them, normally your site's local preview. Every page runs behind a network fence: a page cannot reach your local network or cloud metadata addresses, and public addresses are checked again at the moment of connection.
- **Search research** opens only the ranking pages you name; it refuses search engine result pages.
- **Components:** the build step lists and downloads components from 21st.dev and the shadcn registries it names.
- **Media,** only on the route you choose: OpenAI's API with your own key, or Higgsfield through Higgsfield's own command-line tool and your sign-in.
- **Security gates:** GitHub's advisory database through your `gh` sign-in, `npm audit`, and `trufflehog` on your machine.

## Safety built in
- **Factory guard:** a session working on a site cannot edit or commit the factory, and any change that slips through is reported.
- **Brief gate:** no site code before the brief, story and design DNA exist.
- **Push gate (optional, off by default):** when on, a `git push` anywhere needs the exact phrase "push approved" as its own message. Turn it on with `/site-factory:setup --push-gate` (or later in a session: ask to run the plugin's push-gate script with `--on`); turn it off yourself, from your own terminal, with the command setup prints.
- **Registered workspaces only:** the hooks act only in a workspace you registered with `setup.mjs` (`--trust` registers one without reinstalling), so a downloaded folder that looks like a workspace runs nothing.
- **Clean client repos:** client repos hold only site code, `OWNERSHIP.md` and `HANDOVER.md`; factory notes live in a separate notes repo.

The guards read each command before it runs. They stop mistakes, not a determined attacker; for a hard block on pushing, also add the deny rule `Bash(git push *)` in Claude Code's permissions and keep the push gate on. See [SECURITY.md](SECURITY.md).

## Contributing
Issues and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence
MIT. See [LICENSE](LICENSE).
