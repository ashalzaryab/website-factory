# Technical SEO (optimize Phase 2)

Sources, read 2026-11-28:
- Google gallery: https://developers.google.com/search/docs/appearance/structured-data/search-gallery
- Organization: https://developers.google.com/search/docs/appearance/structured-data/organization
- LocalBusiness: https://developers.google.com/search/docs/appearance/structured-data/local-business
- Review snippet (self-serving rule): https://developers.google.com/search/docs/appearance/structured-data/review-snippet
- Structured data policies: https://developers.google.com/search/docs/appearance/structured-data/sd-policies
- Generative AI guide: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- noindex: https://developers.google.com/search/docs/crawling-indexing/block-indexing
- hreflang: https://developers.google.com/search/docs/specialty/international/localized-versions
- Next.js 16.4.6 docs in `node_modules/next/dist/docs/01-app/` (generate-metadata, sitemap, robots, opengraph-image, image-response, json-ld, static-exports, redirects, headers, proxy).
The retro skill re-fetches the Google pages quarterly and diffs this file against them.

## 1. Root layout (`app/layout.tsx`)
```ts
import type { Metadata } from "next";
export const metadata: Metadata = {
  metadataBase: new URL("https://<production domain>"),
  title: { default: "<Brand>: <primary promise>", template: "%s | <Brand>" },
  description: "<from SEARCH.md, home row>",
  robots: { index: true, follow: true },
  openGraph: baseOpenGraph, // shared constant, see section 2
};
```
- `metadataBase` is required: a relative URL field without it is a build error.
- `title.default` is required with `template`; the template applies to child segments only, never to the page in the same segment.
- Child segments merge shallowly: a page that sets `openGraph` or `robots` replaces the parent's whole object. Keep one `baseOpenGraph` constant in `lib/seo/metadata.ts` and spread it.

## 2. Every page
- `export const metadata` or `export async function generateMetadata({ params })` (params is a Promise; await it). Never both in one segment.
- Title about 60 characters or fewer, description about 155 or fewer, both unique and both from the SEARCH.md row for that page.
- `alternates: { canonical: "/<slug>" }` (resolves against `metadataBase`; `/` resolves with no trailing slash).
- `openGraph: { ...baseOpenGraph, title, description, url: "/<slug>" }` and `twitter: { card: "summary_large_image", title, description }`.
- Open Graph image per page type: `opengraph-image.png` (8 MB build limit, `twitter-image` 5 MB) with an `opengraph-image.alt.txt`, or a generated `opengraph-image.tsx` with `ImageResponse` from `next/og` (flexbox only, no grid, 500 KB bundle, fonts as ttf, otf or woff, not woff2). Generated ones show `ƒ` in the build table; that is not a gate 1 failure.
- Prerendered pages put metadata in the initial `<head>`; check the served HTML, not the React tree.

## 3. `app/sitemap.ts` and `app/robots.ts`
```ts
// app/sitemap.ts: dates come from lib/seo/lastmod.json, written from git history by scripts/seo/lastmod.mjs, so the
// build never needs git (hosts that build from a shallow clone or a plain folder would get wrong dates or fail).
import type { MetadataRoute } from "next";
import { ROUTES } from "@/lib/seo/routes";
import lastmod from "@/lib/seo/lastmod.json";
export const dynamic = "force-static"; // only for output: "export" WITHOUT cacheComponents; with cacheComponents Next rejects this line, so delete it
const dates = lastmod as Record<string, string>;
export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map((r) => {
    if (!dates[r.file]) throw new Error(`sitemap: no date for ${r.file}; run node scripts/seo/lastmod.mjs`); // never today
    return { url: `https://<domain>${r.path}`, lastModified: new Date(dates[r.file]) };
  });
}
```
```js
// scripts/seo/lastmod.mjs: writes lib/seo/lastmod.json, each route file's last commit date from git. Run it AFTER
// committing page changes, then commit lastmod.json on its own (that commit does not touch the route files, so --check
// stays current). --check exits 1 when the file is missing a route or out of date.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
const files = [...fs.readFileSync("lib/seo/routes.ts", "utf8").matchAll(/file:\s*["'`]([^"'`]+)["'`]/g)].map((m) => m[1]);
const now = Object.fromEntries(files.map((f) => [f, execFileSync("git", ["log", "-1", "--format=%cI", "--", f]).toString().trim()]));
const missing = files.filter((f) => !now[f]);
if (missing.length) { console.error(`no git history for: ${missing.join(", ")} (commit them first)`); process.exit(1); }
const out = "lib/seo/lastmod.json", json = JSON.stringify(now, null, 2) + "\n";
if (process.argv.includes("--check")) { const ok = fs.existsSync(out) && fs.readFileSync(out, "utf8") === json; console.log(ok ? "lastmod.json is current" : "lastmod.json is stale: run node scripts/seo/lastmod.mjs"); process.exit(ok ? 0 : 1); }
fs.writeFileSync(out, json); console.log(`wrote ${out} (${files.length} routes)`);
```
- `ROUTES` is every indexable route from SEARCH.md, in `lib/seo/routes.ts`, as `{ path: "/about", file: "app/about/page.tsx" }` entries (lastmod.mjs reads the `file:` values). Account, admin, preview and thank-you routes are excluded.
- The dates file is committed (in its own commit right after the page commit), so any host builds the right dates without git history (without it, a build with no git history fails at prerender, and a one-commit shallow clone stamps every page with the same date). Optimise gate 4 runs `node scripts/seo/lastmod.mjs --check`; check the deployed sitemap's dates once.
```ts
// app/robots.ts
import type { MetadataRoute } from "next";
export const dynamic = "force-static"; // same rule as the sitemap: delete it when cacheComponents is on
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/"] }],
    sitemap: "https://<domain>/sitemap.xml",
  };
}
```
- Under `output: "export"` both files need `export const dynamic = "force-static"` or the build fails (proven in a real 16.4.6 static build).
- Admin, account and preview routes are kept out of the index with noindex plus their login, not with Disallow: a disallowed URL is never fetched, so its noindex is never seen and the bare URL can still be listed.
  Google's noindex page says a noindexed page must not be blocked by robots.txt.
- Keep `/api/` only if the site has API routes.
- AI crawlers: an owner decision. Ask allow or block. For "block", read each vendor's own crawler documentation for its current user-agent names, add one rule per name with the doc URL in a code comment, and record the date. Never guess a name.
- Never put noindex in robots.txt (Google does not support it), and never disallow a page you want noindexed: Googlebot must fetch it to see the noindex.
- With a `proxy.ts`, its `matcher` excludes the metadata files, `_next/static`, `_next/image` and public assets. (Next 16 renamed middleware to proxy: file `proxy.ts`, export `proxy`, Node runtime only.)

## 4. Production indexable, previews noindex
- **Static export:** next.config `headers` do not run. Set `X-Robots-Tag: noindex` for preview hosts at the host (its headers file, or its dashboard setting for preview deployments). Prefer password protection on previews; Google names it the way to keep private content out of Search.
- **Server-hosted:** a next.config `headers()` rule with `has: [{ type: "host", value: "<preview host pattern>" }]`, or `robots: { index: false }` in the root metadata when an environment variable says preview. The Next docs have no recipe for this; it is the factory's design, so it is proven by a response check, not by reading config.
- Check (gate 8): `curl -sI https://<preview>/ | grep -i x-robots-tag` shows noindex; on production it is absent and the HTML has no `<meta name="robots" content="noindex">`. "Production" here is the production deployment on the host's own domain at Optimise time (the client's domain is not yet pointed at it); the same check is re-run on the live domain at Launch (handover point 3).
- At launch, a leftover noindex removes the page from Search. The handover cutover checklist re-runs this check on the live domain.

## 5. On-page structure
- One H1 per page, matching SEARCH.md. Headings in order with no skipped level. Link text says where it goes (no "click here", no bare "learn more" without context).
- Alt text on every meaningful image, `alt=""` on decorative ones.
- Breadcrumbs (visible, plus BreadcrumbList JSON-LD) on pages two levels deep.
- Internal links: every page within 3 clicks of home; every service page linked from home and from one related page; no orphans. Gate 4 reads the crawl.

## 6. Redirects and the 404
- The SEARCH.md redirect map, every old URL to its new URL, permanent, one hop to a 200.
- **Server-hosted:** next.config `redirects()` with `permanent: true` (status 308).
- **Static export:** next.config `redirects` do not run. Write the map into the host's redirects file or dashboard (301 or 308), generated from the SEARCH.md table so the two cannot drift.
  A redirect map in next.config only works on a server-hosted site.
- Check (gate 7), per old URL against the preview host: `curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" <old>` shows 301 or 308 and the new URL; then the new URL returns 200 with no second redirect.
- `app/not-found.tsx` designed from DNA.md, linking home and the main service pages. Next adds `noindex` to the 404 itself.

## 7. Structured data
One helper, `lib/seo/schema.tsx` (it returns JSX, so .tsx), typed with `schema-dts` if the site already has it (otherwise plain typed objects; no new dependency for this alone):
```tsx
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
```
- A plain `<script>`, never `next/script` (it is data, not code). The `<` escape blocks a `</script>` injection from any string value.
- Values come from `lib/site/business.ts` (local.md) and the page's own content, so markup and visible text cannot disagree. Every marked-up value is visible on the page.
- **Placement.** Organization, or the most specific LocalBusiness subtype, on the home page or one about page only.
  Not site-wide: Google's Organization page says home page or a single page describing the organization, not every page.
- **WebSite.** Optional. It earns no Google feature since the sitelinks search box was removed (November 2024) and it is not in the current gallery; keep it only as the site name hint on the home page, never with a SearchAction.
- **Per page:** the types the niche profile names, only from Google's current gallery (Article, Breadcrumb, Event, Local business, Organization, Product, Profile page, Review snippet for third-party items, Software app, Video, Image metadata, and the others listed there), each with the specific schema.org subtype.
- **Never:** FAQPage (the FAQ rich result stopped showing for every site on 2026-05-07 and its docs are gone, https://developers.google.com/search/updates, entries of 2026-05-08 and 2026-06-15; FAQ content on the page is still fine), HowTo, review or aggregateRating about the business itself (self-serving: the page becomes ineligible, including through embedded Google or Facebook review widgets), any rating not shown on the page, any type outside the gallery unless the niche profile gives a reason.
- **LocalBusiness detail:** `name` and `address` required; `telephone` with country code; `geo` with 5 or more decimals; `openingHoursSpecification` times as hh:mm:ss; `priceRange` under 100 characters; arrays allowed for several types (`["Electrician", "Plumber"]`); no `additionalType`.
- **Organization detail:** no required properties; `logo` at least 112x112 px, crawlable, legible on white.
- **Validate (gate 6):** run the script below on the built HTML of every route. It extracts every `application/ld+json` block, `JSON.parse`s it (a parse error fails) and prints each type with its required properties present or missing, per the Google pages listed at the top (LocalBusiness and its subtypes require `name` and `address`; Organization has none). A type missing from its `REQUIRED` table prints CHECK: read that type's Google page and add it before passing the gate. Then compare each value with the page text by hand (name, address, phone, hours, prices). Then list the URLs, one per page type, for the owner to paste into Google's Rich Results Test after deploy; that test is recorded as unverified until the owner pastes the results.
```js
// save in the site as scripts/seo/jsonld.mjs; tested 2026-11-28 on a static export with no JSON-LD (0 blocks, exit 0) and on a planted page (one valid block PASS, one broken block and one LocalBusiness subtype without address FAIL, exit 1)
// node scripts/seo/jsonld.mjs out            (a static export: every .html under out/)
// node scripts/seo/jsonld.mjs http://localhost:3000/ http://localhost:3000/about   (a server site: one URL per route)
import fs from "node:fs"; import path from "node:path";
// Required properties per Google's pages, read 2026-11-28. Add a type before using it.
const LOCAL = ["LocalBusiness", "HomeAndConstructionBusiness", "RoofingContractor", "HVACBusiness", "Plumber", "Electrician",
  "MedicalBusiness", "Physiotherapy", "Dentist", "MedicalClinic", "Physician", "FoodEstablishment", "Restaurant",
  "CafeOrCoffeeShop", "Bakery", "BarOrPub", "LegalService", "AccountingService"];
const REQUIRED = { Organization: [], OnlineStore: [], ...Object.fromEntries(LOCAL.map((t) => [t, ["name", "address"]])) };
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith(".html") ? [path.join(d, e.name)] : []);
const sources = process.argv.slice(2).flatMap((a) => /^https?:/.test(a) ? [a] : fs.statSync(a).isDirectory() ? walk(a) : [a]);
if (!sources.length) { console.error("usage: jsonld.mjs <out dir | html file | url>..."); process.exit(2); }
let bad = 0, blocks = 0;
for (const src of sources) {
  const html = /^https?:/.test(src) ? await (await fetch(src)).text() : fs.readFileSync(src, "utf8");
  for (const [, raw] of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    blocks++;
    let data;
    try { data = JSON.parse(raw); } catch (e) { bad++; console.log(`FAIL | ${src} | JSON.parse: ${e.message}`); continue; }
    for (const node of [data].flat().flatMap((n) => n?.["@graph"] ?? [n])) {
      const types = [node?.["@type"]].flat();
      const known = types.filter((t) => t in REQUIRED);
      if (!known.length) { console.log(`CHECK | ${src} | ${types.join(", ")} | not in REQUIRED: read Google's page for this type`); continue; }
      const missing = [...new Set(known.flatMap((t) => REQUIRED[t]))].filter((k) => node[k] === undefined || node[k] === "");
      if (missing.length) bad++;
      console.log(`${missing.length ? "FAIL" : "PASS"} | ${src} | ${types.join(", ")} | missing: ${missing.join(", ") || "none"}`);
    }
  }
}
console.log(`${sources.length} page(s), ${blocks} block(s), ${bad} failure(s). Values against the visible text are checked by hand.`);
process.exit(bad ? 1 : 0);
```
Exit 0: every block parses and has its required properties; 1: any FAIL; 2: no input. Zero blocks is a valid run (exit 0).

## 8. hreflang
Only with more than one language. Use `alternates.languages` (renders `<link rel="alternate" hreflang>`), or the sitemap `alternates`, not both. Every version lists itself and every other version, fully qualified, plus `x-default`. ISO 639-1 language, optional ISO 3166-1 region.

## 9. Generative AI features
Google's guide (updated 2026-07-10): no llms.txt, AI text files, special markup or Markdown copies are used by Google Search; no chunking; no rewriting for AI; no per-query pages (scaled content abuse). What matters is that the page is indexed and eligible for a snippet. So: do not create llms.txt for ranking, do not rewrite copy into "AI chunks", no hidden text or keyword lists, and do not add `nosnippet` or `max-snippet` unless the client asks (they also limit AI features).

## 10. The crawl (Phase 0 and gates 4 and 5)
Serve the build (a static export: `npx serve@14.2.8 out -l 3000`; a server site: `npm run start`), then run this dependency-free script (save it in the site as `scripts/seo/crawl.mjs`; tested 2026-11-28 on a static export's `out/`):
```js
// node scripts/seo/crawl.mjs http://localhost:3000 /sitemap.xml
const base = new URL(process.argv[2]);
const seen = new Map(); const queue = ["/"];
const pick = (html, re) => [...html.matchAll(re)].map((m) => m[1]);
while (queue.length) {
  const path = queue.shift(); if (seen.has(path)) continue;
  const res = await fetch(new URL(path, base), { redirect: "manual" });
  const html = res.headers.get("content-type")?.includes("html") ? await res.text() : "";
  seen.set(path, { status: res.status,
    title: pick(html, /<title[^>]*>([^<]*)<\/title>/g),
    description: pick(html, /<meta name="description" content="([^"]*)"/g),
    canonical: pick(html, /<link rel="canonical" href="([^"]*)"/g),
    robots: pick(html, /<meta name="robots" content="([^"]*)"/g),
    h1: (html.match(/<h1[\s>]/g) || []).length,
    imgNoAlt: (html.match(/<img(?![^>]*\balt=)[^>]*>/g) || []).length });
  for (const href of pick(html, /<a[^>]+href="([^"#]*)[^"]*"/g)) {
    const u = new URL(href || path, new URL(path, base));
    if (u.origin === base.origin) queue.push(u.pathname);
  }
}
const sitemap = process.argv[3] ? await (await fetch(new URL(process.argv[3], base))).text() : "";
const inSitemap = new Set(pick(sitemap, /<loc>([^<]+)<\/loc>/g).map((l) => new URL(l).pathname));
for (const [path, r] of seen) console.log(JSON.stringify({ path, ...r, inSitemap: sitemap ? inSitemap.has(path) : "no sitemap" }));
for (const p of inSitemap) if (!seen.has(p)) console.log(JSON.stringify({ path: p, orphan: "in sitemap, linked from no page" }));
```
It reads server HTML with regular expressions, which is enough for Next's generated markup but not a general HTML parser: a page whose links are built only in client JavaScript will look orphaned. Treat an orphan as a finding to check in the browser before fixing. Any status other than 200 on an internal link, a missing or duplicate title, description or canonical, an H1 count other than 1, or an `imgNoAlt` above 0 fails gate 4 or 5.
