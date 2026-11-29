# Routes: how each tier is built, used and run

tiers.md decides the tier; this file is the route for each one, from setup to the day after handover. The deep references it points to (admin-standard.md, admin-sanity.md, customer-accounts.md, the secure skill, the handover skill) stay the source for detail; this file never repeats them.

Vendor facts were read from each vendor's own pricing, terms and docs pages on 2026-11-29. Plans change: check the live page before quoting a client, and record the plan chosen in OWNERSHIP.md. "Unconfirmed" means the vendor's own pages did not answer it.

## Facts every route relies on
| Area | Fact (2026-11-29) |
|---|---|
| Vercel | Hobby is for personal or non-commercial use only (terms section 4): never for a client site. Pro is $20 per developer seat a month, viewer seats free |
| Cloudflare | The free plan allows commercial sites (no non-commercial limit in its terms). Pages free: 500 builds a month, static asset requests unlimited. Workers free: 100k requests a day, 10 ms CPU per request; paid from $5 a month. Since 2026-09-04 the worker size limit is 64 MiB uncompressed on every plan (the old 3 MiB free and 10 MiB paid compressed limits were removed; Cloudflare changelog, read 2026-11-30). The free plan's real limit is 10 ms of CPU per request (server rendering typically uses 10 to 20 ms, per Cloudflare's limits page); Workers Paid ($5 a month) allows up to 5 minutes. Durable Objects with SQLite storage and R2 (10 GB free) are available on the free plan. A Next.js 16 server app runs on Workers through OpenNext: setup in "Deploying to Cloudflare Workers" below |
| Netlify | Free allows commercial use, but when its 300 monthly credits run out every project in the team pauses until the next cycle; Netlify Forms are free and pause with it. Pro $20 a month |
| Railway | Hobby $5 a month including $5 of usage; one-click Postgres |
| Render | Free web services sleep after 15 minutes and free Postgres expires after 30 days: not for production |
| Neon (Postgres) | Free: 1 GB per project, scales to zero after 5 idle minutes (cold start), 6-hour restore window. Paid (Launch) is usage-based with no minimum |
| Supabase | Free pauses after a week idle and has no automatic backups: never for client content. Pro from $25 a month with daily backups kept 7 days |
| Resend (email) | Free: 100 a day, 3,000 a month, 3 domains. Pro $20 a month |
| Turnstile | Free with unlimited challenges, 20 widgets per account |
| Web3Forms | Free 250 submissions a month; its commercial-use terms and paid price are unconfirmed (its pages refuse automated reads): read them before relying on it |
| Formspree | Free 50 a month: too tight for most sites |
| Payload | MIT licence. Newest 3.x on npm is 3.94.2 (published 2026-11-28); the factory pin stays 3.93.0 until 3.94.x passes the 14-day rule; 4.0 is in beta. Payload Cloud is closed to new projects, so Payload always runs on the site's own host |
| Sanity | Free: 20 seats, roles Administrator and Viewer, public datasets only, 10k documents. Growth: $15 per seat a month, five roles, private datasets. Whether the Free plan allows a commercial client site is unconfirmed: ask Sanity or use Growth |

## Tier A: static pages and a form
**When:** nothing changes more than monthly, no logins, leads are handled by email.
**Stack:** Next.js 16 static export (`output: "export"`), the form posts to a form service (Web3Forms, or Netlify Forms when hosted on Netlify), Turnstile on the form.
**Host:** Cloudflare Pages free (commercial use allowed). Not Vercel Hobby. Netlify free only if the owner accepts that the site pauses when credits run out.
**The client owns:** the domain, the Cloudflare (or Netlify) account, the form-service account, analytics and Search Console.
**Setup:** scaffold (new-site), build, connect the repo in the client's GitHub organisation to the host, set the security headers at the host (secure gate 10), point the form at the client's form account.
**Day to day, the client:** reads enquiries in their inbox. Content changes go through the builder (a care plan or a quoted change).
**The builder, after launch:** framework patches (secure gate 1) on the care plan; each change is a branch, a preview deploy, then merge.
**Gates:** secure 1 to 5, 10, 13, 14, 16; optimise all nine.
**Cost:** $0 hosting on Cloudflare free, $0 for the form at small volume, plus the domain.

## Tier B: the client edits content
Two routes. Sanity is the default: use it unless a Payload condition below fires. Choose at Site type and record which, with the reason, in BRIEF.md "Site type":
- **B on Sanity (hosted)** when every editable thing is public content anyway (menu, prices, hours, pages, posts, photos) and one or a few people edit it. The client runs no server or database, and Sanity carries the logins and roles.
- **B on Payload (in the repo)** when content must stay private before publishing beyond drafts, the matrix needs roles the Sanity plan cannot give, or the client will grow into tier C (leads, records) on the same system.

### B on Sanity
**Stack:** Next.js 16, next-sanity, Sanity Studio embedded at `/studio` or hosted by Sanity, details in build-site admin-sanity.md.
**Host:** a server host for preview and draft mode: Vercel Pro, or Cloudflare Workers through OpenNext ("Deploying to Cloudflare Workers" below). A site without preview can stay a static export that rebuilds from a Sanity webhook.
**The client owns:** the Sanity organisation and project (Administrator), the host, the domain, email and analytics. The builder is a project member until handover.
**Setup:** admin-sanity.md sections 1 to 4: plan and roles, tokens server-side only, CORS, Studio, draft mode, webhook revalidation. Then docs/ADMIN.md (task list and permission matrix, owner STOP).
**Day to day, the client:** logs in to the Studio, edits a draft, previews it, publishes; history restores a mistake.
**The builder, after launch:** framework and next-sanity updates on the care plan; schema changes are a branch and a preview; a monthly `sanity dataset export` backup kept in the client's storage.
**Gates:** tier A's plus secure 6 to 9, 11, 12, 15, 17 and 20 (Sanity gate: `<plugin>/skills/secure/scripts/sanity-gate.mjs`).
**Cost:** Sanity Free (if its terms allow the client's use) or Growth at $15 per editing seat a month, plus hosting ($0 to $20).
**First project on this route:** run `<plugin>/skills/secure/scripts/sanity-gate.mjs` and the hand checks against the live Sanity project before launch and record the results in docs/security/.

### B on Payload
**Stack:** Next.js 16 with Payload 3.93.0 in the same repo, Postgres, details in build-site admin-standard.md.
**Host:** Railway Hobby (app plus one-click Postgres), or Vercel Pro with Neon. Payload Cloud is closed to new projects.
**The client owns:** the host, the database, the domain, email and analytics.
**Setup:** admin-standard.md sections 1 to 14, starting with docs/ADMIN.md (owner STOP). Before the first client site on this route, build one throwaway reference project and run the full gate on it (tiers.md "Before the first site on a new tier").
**Day to day, the client:** logs in to `/admin`, edits with drafts and live preview, publishes.
**The builder, after launch:** Payload and framework updates on the care plan, all `@payloadcms/*` at one version; database backups checked monthly (Neon free keeps only a 6-hour restore window, so a client site needs a paid plan or a scheduled export).
**Gates:** as B on Sanity, with secure 20 by `accounts-gate.mjs --only 20`.
**Cost:** about $5 to $25 a month (Railway Hobby, or Vercel Pro plus Neon).
**First project on this route:** run every gate against a deployed preview before launch and record the results in docs/security/.

## Tier C: operations admin
**When:** leads are being lost with no tool, staff need different views, or the business tracks light records (tiers.md row 3, after the off-the-shelf CRM recommendation).
**Stack and host:** B on Payload plus the Leads collection and any record collections (admin-standard.md section 9). Never Sanity: stored leads are private records.
**The client owns:** as B on Payload, plus the email provider (Resend) for lead notifications.
**Setup:** admin-standard.md in full, with roles from intake Q6 and the forbidden list in `docs/security/accounts-gate.json`.
**Day to day, the client:** works the lead inbox (status, owner, notes, follow-up date), exports CSV.
**The builder, after launch:** as B on Payload, plus the retention job (leads past the agreed period deleted or anonymised).
**Gates:** B's plus secure 18 when a model-backed chat exists.
**Cost:** B on Payload plus a database plan with backups (about $25 a month more) and email (free at small volume).
**First project on this route:** run every gate against a deployed preview before launch and record the results in docs/security/.

## Tier C+: customer accounts
**When:** customers log in to see or manage their own simple records (tiers.md row 2).
**Stack and host:** tier C plus the customer side in build-site customer-accounts.md (signup, login, account area, ownership on every owned collection).
**The client owns:** as tier C; the privacy decisions are written in BRIEF.md before the build.
**Setup:** customer-accounts.md in full, including PRIVACY and the gate config.
**Day to day:** customers serve themselves; staff unlock accounts and manage customers in the panel.
**The builder, after launch:** as tier C, plus watching the auth-failure and rate-limit logs (secure gate 17).
**Gates:** tier C's plus secure 19 (`accounts-gate.mjs`, no `--only`).
**Cost:** tier C plus email volume.
**Checks:** the sketches are type-checked and run on Payload's Local API. Run every gate against a deployed preview before launch and record the results in docs/security/.

## Tier D: a separate project
**When:** any D trigger in tiers.md fires (payments on the site, multi-organisation accounts, health, legal or financial records, real-time, a mobile app, logic beyond the customer's own records).
**Route:** the website is built at the highest tier that fits without the trigger; the D system is scoped, quoted and built as its own project, and the website links to it. BRIEF.md records what it must integrate with later.

## Deploying to Cloudflare Workers (Next.js 16 with server routes)
Checked on a Next 16.4.6 test app with `cacheComponents` and one server route, in the local Workers runtime: every page 200, the 404 page 404, the order route refusing a bad request with 400, no runtime errors. Run the same checks on the deployed site before cutover.
- Packages, pinned under the 14-day rule: `@opennextjs/cloudflare` (1.20.19 on 2026-11-30) and `wrangler` (4.169.1); Next 16.1 or later needs wrangler 4.59.2 or later. The adapter supports Next `>=16.4.1`.
- **A minimal setup fails on this stack.** With only `defineCloudflareConfig()` and no cache store, every page returned 500 ("This promise was created by a request that has since ended", then a hung request). Cache Components need the full cache:
```ts
// open-next.config.ts
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";
import doShardedTagCache from "@opennextjs/cloudflare/overrides/tag-cache/do-sharded-tag-cache";
import doQueue from "@opennextjs/cloudflare/overrides/queue/do-queue";
export default defineCloudflareConfig({ incrementalCache: r2IncrementalCache, tagCache: doShardedTagCache({ baseShardSize: 12 }), queue: doQueue });
```
```jsonc
// wrangler.jsonc (name: the site's worker name, in the client's account)
{
  "main": ".open-next/worker.js",
  "name": "<worker-name>",
  "compatibility_date": "2026-08-01",
  "compatibility_flags": ["nodejs_compat", "global_fetch_strictly_public"],
  "assets": { "directory": ".open-next/assets", "binding": "ASSETS" },
  "durable_objects": { "bindings": [ { "name": "NEXT_CACHE_DO_QUEUE", "class_name": "DOQueueHandler" }, { "name": "NEXT_TAG_CACHE_DO_SHARDED", "class_name": "DOShardedTagCache" } ] },
  "migrations": [ { "tag": "v1", "new_sqlite_classes": ["DOQueueHandler", "DOShardedTagCache"] } ],
  "r2_buckets": [ { "binding": "NEXT_INC_CACHE_R2_BUCKET", "bucket_name": "<worker-name>-cache" } ],
  "services": [ { "binding": "WORKER_SELF_REFERENCE", "service": "<worker-name>" } ]
}
```
- Check before Launch, locally: `npx opennextjs-cloudflare build`, then `npx opennextjs-cloudflare preview` (it fills the local cache first; plain `wrangler dev` without that returns 500s), then request every SEARCH.md route and each server route with a bad request: all 200 (404 for a missing page), the server route a clean 4xx, no ERROR lines in the log. `npx wrangler deploy --dry-run` reports the size ("Total Upload" counts against 64 MiB).
- Unverified until a live deploy: CPU time per request on the free plan (watch Workers Logs for exceeded-CPU errors in the first week; Workers Paid removes the limit), and whether the account needs a payment method to enable R2. The client creates the Cloudflare account, the R2 bucket and the deploy in their own name (handover skill).
