## 3. Project setup (do this once, exactly)

```bash
npx create-next-app@<pinned next version> my-site --ts --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-npm --yes --skip-install --disable-git
cd my-site
printf "legacy-peer-deps=true\nignore-scripts=true\nsave-exact=true\n" > .npmrc
npm install
npm install --save-exact react@19.3.1 react-dom@19.3.1
```

Pin the scaffolder to the exact Next.js version the factory runs (16.4.6 as of 2026-11-26; check secure/references/threats.md for a newer patched one), never `@latest`: an unpinned scaffold breaks secure gate 4. Then pin `next` exactly in package.json. create-next-app@16.4.6 writes react and react-dom 19.3.0 (its template's `nextjsReactPeerVersion`), below the 19.3.1 fix of GHSA-xqc2-xf4c-x3h3 in secure/references/threats.md, so the last line raises both (checked 2026-12-01 against the create-next-app source and npm). These pins and the floors in threats.md must agree: a threats.md entry that raises a minimum version raises the pin here in the same change. Next also vendors its own React, which these pins cannot change: secure gate 1 checks that copy separately. Tier A sites set `output: "export"` in next.config (static export, no server at runtime) and set security headers at the host.

**Right after the scaffold:**
- Name every scratch or log file with the site slug: parallel sessions share the scratchpad and a generic name gets overwritten.
- `.npmrc` is written before the first `npm install` (the command above uses `--skip-install`), so no install ever runs with install scripts enabled.
- On tier A, delete `cacheComponents` and `partialPrefetching` from the scaffolded next.config.ts before adding `output: "export"`, and set `images: { unoptimized: true }`; with either flag left in, the build fails with "PPR cannot be enabled in export mode".
- Run `npm ls next react react-dom` and raise anything below the secure gate 1 floor in secure/references/threats.md now, not at Secure.
- Start `app/globals.css` with the two control classes (buttons, and in-widget controls) at 16px, weights per site-brief typography.md rule 13, and put every hand-written class and element style inside `@layer components` or `@layer base`. Unlayered CSS beats Tailwind's utilities, so a class that sets `display` silently defeats `hidden sm:inline-flex`, and a `.display` class defeats `leading-[1.1]`. When a utility has no effect, confirm with getComputedStyle, then move the rule into a layer, or as a last resort add the important suffix (`leading-[1.1]!`, `max-md:hidden`).
- Prefix hand-written type classes (`t-`, `type-`) so none shares a Tailwind utility name (`h-2`, `p-4`, `gap-1`): a shared name merges both rules, and a heading overlaps the next block.
- Give a scoped class its own rule block, never a selector list with `:root` (`:root, .room { ... }`): the build's CSS minifier can drop the class from the combined selector, so its tokens never arrive. Check the built CSS in `out/` for the selector.

Create `components.json` manually (the shadcn init prompt is interactive and will hang an agent):

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": true,
  "tsx": true,
  "tailwind": { "config": "", "css": "app/globals.css", "baseColor": "neutral", "cssVariables": true, "prefix": "" },
  "aliases": { "components": "@/components", "utils": "@/lib/utils", "ui": "@/components/ui", "lib": "@/lib", "hooks": "@/hooks" },
  "iconLibrary": "lucide"
}
```

Create `lib/utils.ts`:

```ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }
```

```bash
npm install clsx tailwind-merge
```

**Critical version pins** (newest is NOT compatible):

```bash
npm install --save-exact three@0.175.0 @types/three@0.175.0 @react-three/fiber@9.1.2 @react-three/drei
npm install --save-exact @tsparticles/react@3 @tsparticles/slim@3 @tsparticles/engine@3
npm install --save-exact @tabler/icons-react sonner react-element-to-jsx-string class-variance-authority
```

`--save-exact` writes the resolved version (no caret) even where the command names no version or only a major (`@3`): record the resolved versions from package.json in DNA.md. Never leave a range in package.json.

Why: fiber 9.6+ imports `three/addons/inspector/Inspector.js` which breaks under Turbopack; fiber with three 0.185 dies with `Cannot read properties of undefined (reading 'REVISION')`. The pairing fiber 9.1.2 + three 0.175.0 works. `transpilePackages: ["three"]` makes it WORSE, do not add it. tsparticles v4 removed `initParticlesEngine` which the Sparkles component needs; pin v3. `class-variance-authority` is required by shadcn official components (navigation-menu).

**Dark mode (Tailwind v4).** Components use `dark:` classes. Tailwind v4 defaults `dark:` to the OS media query. If you force dark with `<html class="dark">`, you MUST add this to `globals.css` or half the components render their light variants:

```css
@custom-variant dark (&:where(.dark, .dark *));
```

**Brand theme tokens.** When the owner supplies a token block (`:root` + `.dark` + `@theme inline`), install it VERBATIM, then wire the functional hooks yourself: `--font-sans`/`--font-mono` pointing at `next/font` variables, and `--radius-*` derived from `--radius`. Fonts load via `next/font` in the layout (self-hosted at build, zero runtime Google requests). If the owner's theme came with different fonts than the established brand, ask which wins; do not silently switch.

**React 19 strict types will flag vendored registry files.** Known patch classes:
- `useRef()` with no argument fails. Add `null`: `useRef<any>(null)` or `useRef<THREE.Mesh>(null)`.
- Polymorphic `Tag` props fail TS2604/TS2746. Loosen: `const Comp: any = Tag ?? "button"` and render `<Comp>`.
- `React.cloneElement(child, { ...child.props })` fails because props are unknown; narrow with `isValidElement<Record<string, unknown>>(child)` first.
- Motion Primitives scroll-progress passes a `layoutEffect` option to useScroll that the installed motion types no longer accept (tsc error): remove the option.
- Refs pass as normal props in React 19; no `forwardRef` needed in your own components.

**Code rules that keep the build and hydration clean:**
- Nothing random or time-based during render (`Math.random()`, `new Date()`, `Date.now()`): it gives a hydration mismatch, and with `cacheComponents` it fails the build. Compute it in a client effect, pass it in, render the component with `next/dynamic` and `ssr: false`, or drop it (a footer year is not worth it).
- Never put a block element inside `<p>` (a hover-preview card inside a paragraph link): it is a hydration error. Use a `<div>`.
- Shared data never lives in a `"use client"` module: a server component receives it as a client reference and fails at prerender with `X.map is not a function`. Put shared data in a plain lib file.
- No ref reads during render (lint: "Cannot access refs during render"), which includes useGSAP `contextSafe` wrappers and helpers called during render. Use plain functions called from event handlers, or make the helper a component that receives the handler as a prop.
- Keep shared helpers in their own small files: importing a tiny helper from a large page module pulls that module's code into every route (about 19 KB measured).
- Reserve the space for content filled in the browser after load (hours, prices) with a fixed min-height, or render it on the server: otherwise it shifts the layout (CLS 0.11 measured on a phone).
- Share images (next/og) cannot see a self-hosted web font, so their text falls back to a system font: load the display face's .ttf or .woff file and pass it to the renderer.

**AGENTS.md is switched off.** create-next-app writes an AGENTS.md block with em-dash characters, and `next dev` rewrites it on every start when it detects a coding agent. Right after the scaffold, add `agentRules: false` to the config in next.config.ts (a documented top-level NextConfig option, default true, checked in Next 16.4.6): the next `next dev` removes the block and the file, and never writes it again. Remove the `@AGENTS.md` line from the site CLAUDE.md; the site CLAUDE.md template already carries the same guidance (read the docs in node_modules/next/dist/docs/ before writing Next code). Then grep the whole site (excluding node_modules and .next) for em-dashes before each commit.

**Vendored registry code and lint.** Vendored registry folders fail the scaffold's lint rules: add a scoped eslint override for those folders rather than editing their code.

**Machine hygiene.** A broken npm cache (EACCES or EEXIST on `~/.npm`, root-owned files) is fixed for the session with a project-local cache in `.npmrc`, but keep machine-specific paths OUT of the committed file; the durable fix is the owner running the chown themselves. Never commit `.env`, tokens, or tooling directories. Run any script longer than one line from a file by path, never inside `node -e '...'`: the quoting breaks on the first apostrophe in the content.
