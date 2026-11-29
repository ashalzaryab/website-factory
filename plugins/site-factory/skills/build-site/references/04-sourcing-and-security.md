## 4. Sourcing components: registries, access reality, security

### 4a. The registries

| Registry | URL pattern | Access | Notes |
|---|---|---|---|
| Aceternity UI | `https://ui.aceternity.com/registry/<name>.json` | Public | The structural backbone: nav, heroes, cards, effects. `<name>-demo` installs demo + component. Licence: the Aceternity License (ui.aceternity.com/licence, read 2026-11-29; no version shown, not MIT): end products for yourself or clients, including commercial websites, are allowed, and no attribution is mentioned; reselling the components, or themes and templates made from them, on any marketplace is not. Record each one in OWNERSHIP.md as "Aceternity License, client website use", and re-read the page before launch, since it carries no version. |
| Magic UI | `https://magicui.design/r/<name>.json` | Public | Connective tissue and ambience. Its CLI auto-injects required keyframes into globals.css; do not strip or duplicate them. |
| shadcn official | `npx shadcn@<exact version> add <name>` | Public | Radix-based accessible primitives (navigation-menu for mega menus, accordion, etc.). |
| Tailark free | `https://tailark.com/r/registry.json` (210 blocks), blocks at `/r/<name>.json` | Public | Marketing blocks: logo clouds, stats, testimonials, heroes. Fetch the JSON, read `files[].content` as layout reference or install directly. |
| Tailark paid (one-time plans) | `https://pro.tailark.com/registry/{name}.json` | 401 without license token | Declare the namespace in components.json with `"headers": {"Authorization": "Bearer ${TAILARK_PRO_TOKEN}"}`. Token lives only in the owner's environment. No token: clean-room from the public previews. |
| 21st.dev | `https://21st.dev/r/<author>/<component>` | Public demo | No account used. `<plugin>/skills/build-site/scripts/extract-21st.mjs get <author>/<name> <dir>` reads the public component page (licence, dependencies) and cuts the component's code and CSS animations out of its public demo, for every listing (newer demos, older and library listings, any licence). MIT, Apache-2.0, BSD or ISC: port it with the licence notice kept in the file (no author credit; the owner handles licences). Any other licence: the tool marks it "study only", read it and rebuild from scratch. Tested 2026-11-29: Scroll Fill Headline (MIT) ported into Next 16.4.6 and proven by measurement. |
| Simple Icons | `https://cdn.simpleicons.org/<slug>` (any fill: `/<slug>/ffffff`) | Public | Brand marks as SVG, pre-filled with brand color. Some brands removed for trademark reasons. |
| svgl | `https://svgl.app/library/<name>.svg` | Public | Brand SVGs with transparent backgrounds, good fallback when Simple Icons 404s. |

Install by URL (more reliable for agents than namespaces):

```bash
npx shadcn@<exact version> add --yes --overwrite "https://ui.aceternity.com/registry/<name>.json"
```

Pin the CLI: write `npx shadcn@<exact version>`, choosing the latest version that is at least 14 days old, record it in DNA.md, and diff package.json after every add (see the end of this file).

Verify a 200 on the URL before claiming a component exists. Known registry bugs: aceternity `keyboard.json` declares the import path `motion/react` as an npm dependency (npm reads it as a git SSH repo and fails); fetch the JSON yourself, write `files[].content` to `files[].path`, and install its real deps manually.

### 4b. Security checklist for ALL vendored code (mandatory, every batch)

Treat registry code as untrusted third-party code:

1. **Hunt runtime third-party calls**: `grep -rn "https://" components/ui/`. Known findings: a link-preview component prefetched `api.microlink.io` on every page load (leaking every visitor's IP before any interaction; patch so the prefetch mounts on first hover), a globe defaulted its textures to unpkg at runtime (download to `public/textures/` and pass explicit URLs), a navbar hardcoded the vendor's CDN logo (never render it).
2. **Scan for dangerous sinks**: `eval`, `new Function`, `dangerouslySetInnerHTML`, `innerHTML`, `document.write`, `postMessage` handlers, dynamic script injection.
3. **Verify data files are inert** (GeoJSON is data, not code).
4. **`npm audit` after every batch**, judged by exploitability in context; do not `audit fix --force` into a major framework downgrade over an advisory that cannot fire on a static page.
5. **Fonts via `next/font`**, zero runtime font requests.
6. **`target="_blank"` needs `rel="noopener noreferrer"`.**
7. **Ship hardening**: CSP headers at deploy.
8. **After building, read the network log.** The only runtime hosts should be ones you chose deliberately. Source review lies; the network log does not.

### 4c. Asset pipelines (photos, logos, faces)

**Stock photos (people, places, contexts).** Follow [imagery.md](imagery.md) sections 5 and 6: the official Pexels or Unsplash API with the owner's key, then the Openverse API as the last resort, never scrape stock sites' pages or search (no reader proxies). ALWAYS view every downloaded image before using it; queries return wrong subjects constantly (a search for a tradesperson returns walls of equipment, black-and-white rooftops, gym photos). Iterate queries until the subject actually matches the story the section tells. Self-host everything in `public/`.

**Brand logos.** Fallback order: Simple Icons slug, then the company's own `https://<domain>/apple-touch-icon.png` (usually 180px), then `https://icons.duckduckgo.com/ip3/<domain>.ico`, then `https://www.google.com/s2/favicons?domain=<domain>&sz=128` (sometimes returns HTML instead of an image; VERIFY with `file` that every download is a real image, a 404 page saved as .svg passes curl silently; in the page, check `naturalWidth > 0` for every logo). Monochrome dark marks vanish on dark themes: fetch a white variant (`cdn.simpleicons.org/<slug>/ffffff`, or `sed 's/<svg /<svg fill="#ffffff" /'` on any single-color SVG) and swap with `dark:hidden` / `hidden dark:block`. Only show logos of tools genuinely used or integrated; a wall of famous logos is a fabricated-compatibility claim.

**Faces.** Never scrape a face generator. People come from the client's photos, licensed stock within its licence, or a generator the owner connected ([media-generation.md](media-generation.md)).

## The shadcn CLI can add packages you did not ask for
The shadcn CLI can add an unreviewed npm package (seen with shadcn@4.23.0: a package named `cn`, with three imports rewritten to it). After every `shadcn add`: diff package.json and the lockfile, reject any dependency the component did not document, keep `cn` imported from `@/lib/utils`, and pin the CLI version in the command (`npx shadcn@<exact version>`: the latest version at least 14 days old, recorded in DNA.md). New dependencies go through secure gates 2 to 4 like any other.

## Registry items: what they bring with them
- After every registry add, `git diff package.json package-lock.json app/globals.css` and justify each added dependency and CSS block.
- On a site whose motion engine is not `motion`, read each registry item's dependencies before adding it and reject items that pull in `motion`.
- When a registry item uses only two or three lucide icons, inline them as SVG and remove lucide-react rather than taking a new dependency.
- A registry item whose JSON declares `motion/react` as an npm dependency fails to install with a git SSH error: write its `files[].content` by hand and install the real dependencies.
- A video whose source is missing shows a dead black player, and `onError` does not fire for a 404 source: HEAD-probe the file and render the player only when it exists.
