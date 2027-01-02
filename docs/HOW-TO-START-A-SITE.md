# How to start a website (owner guide)

Plain-language version of the pipeline. The rules agents follow live in `plugins/site-factory/skills/build/SKILL.md`; if this guide and that file ever disagree, the skill file wins.

## Start
1. Once: in Claude Code, type `/plugin marketplace add ashalzaryab/website-factory` and press Enter; when it has finished, type `/plugin install site-factory@site-factory` and press Enter. Run them one at a time: pasted together, they arrive as one message and the install fails. Make an empty folder for your sites (the workspace), open Claude Code in it and type `/site-factory:setup`. Setup installs the browser tools, creates your `factory/` folder and adds the workspace rules as `CLAUDE.md`.
2. New site: open a new Claude Code session in the workspace folder. Once the intake creates the site's folder, the session moves into it and stays there. Existing site: open the session inside that site's folder.
3. New site: type `/site-factory:new-site <working name>` (for example `/site-factory:new-site bright-dental`). It first checks the session is in the right place, the plugin is up to date and the folder is free (if the plugin was updated it asks you to restart and type it again), then runs the intake and carries on through every step, keeping `CHECKLIST.md`. Existing site, or to resume: open the session inside the site folder and type `/site-factory:build`.

## Where your data lives
- Each site is its own folder and git repo: `own/<name>`, `clients/<client>/<name>`, or `practice/<name>` for trial sites.
- `factory/` in the workspace holds what the factory learns from you: `LEDGER.md` (every site you build, so no two look alike), `approved-sites.md` (the sites you approved as the standard), `LESSONS.md` (your own lessons), `lessons/` (what the retro folds in) and `prompts/`. It is its own git repo, and plugin updates never touch it.

## Have ready
- What the business does, who visits, the one action they should take (call, book, form).
- Real proof: reviews with links, photos of real work, prices the client will show, licences or credentials. Nothing missing is invented.
- Logo, colours or fonts if they exist; three to five words for how it should feel.
- Photos of the products, the place and the people if you have them. If not, the intake asks how to make them: your OpenAI account (images), your Higgsfield account (images and video), drawn and animated in code by Claude (free, but drawings, not photographs), or licensed stock. You see the cost before anything is generated.
- What customers would type to find the business, the towns or area served, three competitors.
- Any old website address, and who controls the Google Business Profile.
- For a client: their last 20 or so real enquiries (they become the FAQ answers).

## The steps, and where you are needed
| Step | What happens | You |
|---|---|---|
| Intake | Plain questions on the business, visitor, feel, search, and what the site has to do. Folder `own/<name>` or `clients/<client>/<name>` | Answer |
| Site type | Shape (one page, full site, site with articles) and tier: A static + form, B client edits content, C lead inbox for staff, C+ customer accounts, D separate custom system. Scripted FAQ bot or model-backed bot decided here | Decide |
| Page map | What people really search and what ranks for it, measured; every page, the search it serves, its headline and a content brief; location pages only with real local material | Approve |
| Concept, references, peer gap, story and DNA | Concept from the business's own world, 4 to 6 real reference sites studied, story written, mascot or bot designed from it, ledger check so no two sites look alike | |
| Direction | Three directions shown to you as pictures; the one you pick is built to the factory standard, at the level of your approved site (approved-sites.md, when one exists), with one video, then locked | Pick one; approve the keyframe stills |
| Conversational features | Mascot and bot built; a model-backed bot's knowledge file is signed off in writing by the client first | Sign off (bot only) |
| Admin plan | Tiers B and up: the admin task list and who can do what | Approve |
| Build | Section by section | Review the built page |
| Verify, scorecard | Every screen size, both themes, motion, contrast, interactions; each section scored | |
| Enrich | Scores reviewed; more content added if wanted | Review |
| Fix loop, side by side | Your site next to the reference sites | Approve or send back |
| Secure | Up to 20 security gates; nothing ships while one fails | |
| Copy sign-off | All words approved in writing | You and the client |
| Optimise | Speed measured and fixed, technical search setup, a re-check of what ranks; you choose which new gaps to fill | Approve gap list |
| Launch | Domain, host and the client's own accounts needed; checks on the live site; the off-site plan (Business Profile, reviews, directories, local links); client signs off | You and the client |
| Handover pack, retro | Client sites get the pack (ownership, how to update, getting found, 28-day check, the monthly search review); the lessons are written into the site's own notes | Later, open a session in the workspace folder (not inside the site) and type `/site-factory:retro fold <site folder>` to bring the lessons into the factory |

## Rules that always hold
- Each site is its own git repo. A private GitHub repo is created only when you ask, and nothing is pushed until you approve it (with the optional push gate on, by saying "push approved").
- Domain, hosting, Google profiles, email and any AI or database accounts are in the client's name, recorded in the site's `OWNERSHIP.md`.
- No fake reviews, numbers or logos. Missing facts are clean placeholders that block launch until the client supplies them.
