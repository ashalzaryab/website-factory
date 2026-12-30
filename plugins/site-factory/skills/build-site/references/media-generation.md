# Media generation: getting a working generator, or asking for one

imagery.md section 6 decides WHEN a site uses photographs and generated media, in what order of sources, and how each pick is checked. brand-mark.md decides how the logo gets onto them. site-brief's Media plan puts the cost in front of the owner. This file covers only the part those leave open: HOW a session gets an image or a clip made, and what it asks the owner when it cannot. It repeats none of their rules.

Vendor facts were read from each vendor's own pages on 2026-12-01 and 2026-12-02. Models, prices and commands change often (OpenAI retired five image model names in 2026): check the live page or the tool's own `--help` before quoting a cost or a flag.

## 1. Find out what this session can do (before the Media plan is written)
Run these checks and write the result in DNA.md "Imagery plan" as one line ("Generator: ...").

| Check | How (each prints yes or no, never a key) | Route |
|---|---|---|
| The client's own photos and footage | `client-assets/` holds them | Always first. No generation for those slots |
| OpenAI key | `node <plugin>/skills/build-site/scripts/generate-image.mjs --check` (one free request: key set, key accepted, model available) | OpenAI (section 3), images only |
| Higgsfield | Either route works. The connector: the session's tools include Higgsfield generation tools (names such as `generate_image`, `generate_video`, `estimate_video_cost`). The command-line tool: `command -v higgsfield` finds it, then `higgsfield account status` shows the plan and credits (it names the account's email: do not repeat it in reports). Higgsfield also offers a read-only connector (models, balance, past generations only): it cannot make anything, so the owner adds the full one (section 4) | Higgsfield (section 4), images and video |
| Claude, in code | Always available: no account, no key, no cost | Made in code (section 4b): drawn scenes and rendered film, never photographs |
| Another connector that generates | List the session's tools. A media connector whose tools only list models, balances or past generations cannot make anything | Other connector (section 5) |
| No photos and no generator | | Section 2: ask the owner |

## 2. The ask (at intake, and again at the Media plan if still open)
Ask once at intake with the photo question, and again at the Media plan if it is still open. Plain words, these choices, no default taken silently:

> This site needs photographs of [the products, the place, the people]. Which do you want?
> 1. **Send real photos.** Drop them in `client-assets/`. Always the best result, and the only one that is truly the client's.
> 2. **Use your OpenAI account (images only).** You set your key in your own terminal; I never see it. Billed to your OpenAI account per image.
> 3. **Use your Higgsfield account (images and video).** You install its tool and sign in through your browser; no key is stored anywhere. Spends your plan's credits.
> 4. **Let me make them, in code.** No account and no cost: I draw the scenes and render the animated film myself. They are drawings, not photographs, so for food, shops, real work and real people they cannot stand in for the product photos; those slots then still need choice 1, 2, 3 or 5.
> 5. **Licensed stock stand-ins.** Free photos from licensed libraries: weaker, and they only approximate your products.
>
> Choices can be mixed (for example 4 for the film and 3 for the product photos). With 2 or 3 you see the cost before anything is generated, and "real photos" stays on your list until the client supplies them.

For a site whose plan has video, add: "OpenAI no longer offers video. A clip needs Higgsfield or another video connector, or I render the film in code (choice 4)."

Record the answer in BRIEF.md "Media route", per slot. Until it is recorded, nothing for the site is generated, drawn as a still or animated, not even a draft or a keyframe. Choices 1 and 5 need nothing further from this file; choice 4 is section 4b.

**The chosen route is the only route.** Being installed, being free or being faster is never a reason to use a route the owner did not choose. When the chosen route is not usable in this session (no tool, no connector, signed out, no credits), STOP: tell the owner what is missing and the exact setup step (sections 3 to 6), and wait. Never fall back to code, stock or another generator without asking; if the owner then switches routes, update "Media route" first.

## 3. OpenAI, with the owner's key (images only)
`node <plugin>/skills/build-site/scripts/generate-image.mjs <out.webp> --prompt "<text>" [--size 1536x1024] [--quality medium] [--ref <image> ...]`
- Setup the owner does: create a key at platform.openai.com, then set it (section 6), then run the `--check` line from section 1. The account may need OpenAI's organisation verification (a government ID) before the image models work; the check names that case.
- Models (2026-12-01): `gpt-image-2.6-sunburst` for finished images and edits, `gpt-image-2.6-flare` for quick drafts. The default lives in one place: the script's `--model`, or the `SITE_FACTORY_IMAGE_MODEL` environment variable, so a retired name is one change.
- Sizes are WIDTHxHEIGHT in multiples of 16, up to 3840 on the long edge. Use the slot's real aspect ratio. Quality `low` for drafts, `medium` or `high` for the final.
- `--ref` sends up to 16 reference images (the client's product photos, an approved keyframe) so the result matches the real thing. A logo or label that must be exact is composited from the real file afterwards (brand-mark.md), never trusted to the model.
- Cost: OpenAI prices these models by tokens ($30 per million image output tokens on 2026-12-01) and publishes no per-image figure. Generate ONE image at the planned size and quality, read the `usage` the script prints, and put that measured cost times the number of slots in the Media plan.
- No video: OpenAI shut its video API and the Sora models down on 2026-09-24.

## 4. Higgsfield, through its connector or its command-line tool (images and video)
Two routes, both Higgsfield's own; use whichever this session has (section 1).
- **Connector:** the owner adds Higgsfield's full connector in Claude (steps on Higgsfield's MCP page, higgsfield.ai/mcp) and signs in in the browser. Its tools generate images and video and price a clip before it is made: list the tools, read each tool's own parameters, price the job with the connector's cost tool, put the total in the Media plan, then generate. Its read-only connector cannot generate: if only that one is present, ask the owner to add the full one.
- **Command-line tool:** the rest of this section.
- Setup the owner does, once: `npm install -g @higgsfield/cli` (or `brew install higgsfield-ai/tap/higgsfield`), then `higgsfield auth login`, which opens the browser to sign in; the browser hands the sign-in back to the tool by itself, so nothing is pasted into the chat (a pasted callback link holds a one-time code: never use or repeat it). Then pick the billing workspace: `higgsfield workspace list`, and `higgsfield workspace set <id>` (with one workspace the session may run this; with several, the owner picks). The session never runs the login and never sees a token. A paid plan is needed: credits are spent on every generation through the tool, and the Starter plan reaches only some models (Higgsfield pricing, 2026-12-02).
- Image, with the client's photos as references: `higgsfield generate create gpt_image_2_6 --prompt "<text>" --image ./client-assets/<photo>.jpg --aspect_ratio 16:9 --resolution 2k --quality high --output_format webp --wait`. The quality default is `low`: always set it. Local files are uploaded by the tool. Higgsfield names `gpt_image_2_6` its default image model; `gpt_image_2_6_flare` is the fast one.
- Clip from an approved keyframe (video-kinds.md): `higgsfield generate create seedance_2_5 --mode omni_reference --start-image ./<keyframe>.png --prompt "<motion>" --duration 5 --resolution 1080p --wait`. Higgsfield names `seedance_2_5` its default video model; `kling3_0_turbo` is the cheaper one.
- `--wait --json` prints the job with its URLs: the full image (`.webp`), a small preview ending `_min.webp`, and each uploaded reference. Download the full one into the site at once with `curl -sSf -o <file> <url>` and log it (section 8). The URLs carry the account's user id: never paste them into a report or commit. A 2k 16:9 image arrives at 2688x1520 and about 4 MB, so it is always resized and compressed for its slot (imagery.md) before use.
- Before the first paid job: `higgsfield model get <model>` shows the model's real flags, and `higgsfield generate cost --help` shows how to price a job. Put the priced total in the Media plan. Measured with `generate cost` on 2026-12-02 (credits): GPT Image 2.6 at 2k, 1.25 low, 1.75 medium, 2 high; the fast model 0.75; a 5 s clip, 80 on Seedance 2.5 at 1080p, 7.5 on Kling 3.0 Turbo. Price again before quoting: these change.
- Training: Higgsfield's pricing lists "no training on your data" only on its Enterprise plan. On other plans, assume uploaded photos and results may be used to train its models. Tell the owner before a client's photos are sent as references; a client who objects gets choice 1, 4 or 5.

## 4b. Made in code by Claude (no account, no cost)
Used only for the slots where BRIEF.md "Media route" says "made in code". Never a fallback for a route the owner chose (section 2). It repeats none of the rules in these files, it only points to them.
- Drawn scenes and illustrations: imagery.md sections 3.3 and 3.5 (one visual language, 2D character films), premium.md (the craft standard).
- The film: imagery.md section 7 (frame-by-frame pipeline), `<plugin>/skills/build-site/scripts/render-video.mjs` and `<plugin>/skills/build-site/scripts/character-rig.js`, the kinds in video-kinds.md and the locked styles in video-styles.md.
- Never photographs: in a photo-led category (imagery.md section 6) the product, place and people slots still need real photos, a generator or licensed stock, and stay owed until then.

## 5. Another connector that generates (images and video)
- Any MCP connector whose tools include generation works. Two run by the vendor themselves, with a browser sign-in so no key sits in a config file: fal.ai (`https://mcp.fal.ai/mcp-relay`) and Replicate (`mcp.replicate.com`). A connector from any other source is third-party code that would hold the owner's account: the owner decides, and its source is read first (04-sourcing-and-security.md).
- The owner adds the connector and signs in themselves. The session never signs in, never creates an account, never types a key.
- Per slot: pick the model from the connector's own list, take the cost from the connector's own figures, put the total in the Media plan. Video starts from an approved keyframe still, as image-to-video.

## 6. Keys and sign-ins
- OpenAI: the owner sets the key in their own terminal (`export OPENAI_API_KEY=...` before starting Claude Code) or in the site's `.claude/settings.local.json` under `env`, a personal file that stays out of git. Never in `.claude/settings.json`, never in a committed `.env`, never in a prompt or a chat message.
- Higgsfield and connectors: browser sign-in by the owner. Nothing to store.
- The session never prints, echoes, logs or writes a key or token, and never asks the owner to paste one. The section 1 checks answer yes or no only.
- Honest limit: a key in the environment is reachable by any command the session runs. The script never shows it (it also scrubs it from error text), and the rules forbid looking, but that is a rule, not a wall. An owner who wants a wall uses Higgsfield or a connector, where no key reaches the session.

## 7. Rights, provenance and limits
- OpenAI's services agreement assigns the output to the account holder and does not bar commercial use (read 2026-12-01). Higgsfield's terms (updated 2026-10-23, section 4.4) claim no ownership of outputs, allow commercial use and allow passing outputs to clients; they also say outputs are not guaranteed unique. For a client site, the contract says how the rights pass on. The owner is not a lawyer and neither is this file.
- Images from OpenAI's API carry C2PA content credentials and an invisible watermark; converting the file can drop the metadata. Whether a country requires AI images to be labelled was not researched: an owner question for client sites in regulated markets.
- Never generate a real person's likeness, a competitor's product or another company's brand. People in generated photos are invented; where people appear and in what role follows imagery.md section 2.3.
- A generated photo of a product is a stand-in, not the client's product. It stays an owed fact ("real photos of <subject>", owed-facts.md) until the client's own photos replace it or the owner records "Launch without".

## 8. After generating (existing steps, in order)
Look at every result on a contact sheet (imagery.md section 6), composite the brand mark where the name appears (brand-mark.md), compress and size it for its slot (imagery.md), log the prompt, model, cost and file in `docs/prompts.md`, and record the asset in OWNERSHIP.md or BRIEF.md "Assets and licences".

## First run on a new account
- OpenAI: run `generate-image.mjs --check` (free), then one draft image at `--quality low`, and read the real cost from the `usage` it prints before planning the rest.
- Higgsfield: `higgsfield account status`, then `generate cost` for the planned job, then one job. The full image downloads as WebP (a 2k 16:9 image arrives at 2688x1520, about 4 MB, so it is compressed for its slot); one 2k high-quality image cost 2 credits, exactly as `generate cost` quoted.
- Video: price it with `generate cost` first and start from an approved keyframe still.
