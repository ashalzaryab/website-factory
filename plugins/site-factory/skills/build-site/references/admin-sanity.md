# Admin on Sanity (tier B, hosted content editing)

The hosted route for tier B: the client edits content in Sanity Studio and owns no server or database. Use it when the site only edits public content (menu, prices, hours, pages, posts, photos). Anything that stores private records (leads, customers, staff-only data) is tier C and uses Payload (admin-standard.md).

Facts below were read from Sanity's docs and pricing page on 2026-11-29. Plans and prices change: check the live pricing page before quoting the client.

## What admin-standard.md sections become on Sanity
admin-standard.md still governs the method (task list first, owner STOP, every state designed, confirm destructive actions, editors see what they publish, handover). Its Payload mechanics map like this:

| admin-standard.md | On Sanity |
|---|---|
| 1. Task list and permission matrix | Same, in docs/ADMIN.md. Columns are document types, not collections; cells are read, create, edit draft, publish, delete |
| 2. Collections | Document types in the Studio schema, named in the client's words, with a `description` on every field and validation (`Rule.required()`, `min`, `max`) so a bad entry cannot publish |
| 3. Access on the server | Sanity enforces roles itself. The site's own code must: query published content only, keep every token server-side, check the preview secret (below) |
| 4. Dashboard | The Studio Structure tool: a desk list that opens on what needs doing (today's bakes, drafts awaiting publish) |
| 7. Destructive actions | Sanity keeps document history; restore from it. Delete stays limited to the Administrator |
| 8. Editors see what they publish | Presentation tool or a preview route through next-sanity draft mode (below) |
| 9. Leads | Not on Sanity. A form that emails stays a form that emails; stored leads make the site tier C |
| 12. Two-factor | Studio login uses the person's Google, GitHub or Sanity account: two-factor is set on that account by its owner. SAML single sign-on needs Enterprise or the Growth add-on |
| 13. Verify | Secure gate 20 on Sanity: `<plugin>/skills/secure/scripts/sanity-gate.mjs` (section 5) |

## 1. Plan and roles
- **Free plan:** 20 seats, roles Administrator and Viewer only, datasets public. Public is acceptable only when every document is public content anyway; drafts are never readable without a token, even in a public dataset.
- **Growth plan** ($15 per seat a month on 2026-11-29; Viewers take no seat): adds the Editor (read and write, limited settings), Contributor (drafts only, cannot publish) and Developer roles, and private datasets.
- **Custom roles:** Enterprise only. The permission matrix must fit the plan's fixed roles; if it needs a custom role, say so at Site type.
- The client is the project's Administrator, in the client's own Sanity organisation. The builder is added as a member and removed at handover (handover skill). Record the plan, the dataset visibility and every member in OWNERSHIP.md.
- **Downgrade trap:** moving a project to Free makes every private dataset public, and upgrading again does not make it private. After any plan change, check with `sanity datasets visibility get <dataset>`.

## 2. Tokens (the one thing that can leak)
- One Viewer token for server reads of drafts and previews (`SANITY_API_READ_TOKEN`). A write token only if the site itself writes (most tier B sites never do).
- Tokens live only in server environment variables at the host. Never with the `NEXT_PUBLIC_` prefix, never in a client component, never committed.
- Published content is read without a token (public dataset) or with the Viewer token on the server (private dataset).

## 3. Studio, CORS and the site
- Studio either embedded at `/studio` with `NextStudio` (next-sanity) or hosted by Sanity. Embedded: the route is noindex and left out of the sitemap.
- CORS origins: only the site's own production and preview origins, plus `http://localhost:3000` during the build, removed at launch. "Allow credentials" only for origins that run the Studio. Never a wildcard.
- Queries default to the `published` perspective. The drafts perspective is used only on the server, with the token, inside draft mode.
- Content is rendered as text or Portable Text, never as raw HTML. Images through Sanity's image URLs, with the CDN host allowlisted in next.config.ts `images.remotePatterns`.

## 4. Preview and revalidation
- Draft mode through `defineEnableDraftMode` (next-sanity) at `app/api/draft-mode/enable/route.ts`: it validates the preview secret with `@sanity/preview-url-secret` and answers 401 without it. Preview pages send `noindex`.
- Content changes reach the site through a Sanity webhook to a route handler that verifies the signature with `parseBody(req, secret)` from `next-sanity/webhook` and rejects an invalid or missing signature, then revalidates by tag.

## 5. Secure gate 20 on Sanity
Run `node <plugin>/skills/secure/scripts/sanity-gate.mjs <site-url> <projectId> <dataset> --webhook <path>` (or `--no-webhook` when the site has no revalidation webhook; with neither it exits 3, not clean) against the deployed preview, and paste its output; exit 0 required. It checks, with no token:
1. A query for drafts returns no draft documents.
2. A mutation (create a document) is refused.
3. The draft-mode enable route refuses a request without a valid secret.
4. The revalidation webhook route refuses a request without a valid signature (pass `--webhook <path>`).
5. The site's HTML and JavaScript contain no Sanity token pattern (`sk` followed by a long key).
Then by hand, recorded in docs/security/: the dataset visibility matches OWNERSHIP.md, the CORS list matches section 3, and every member and their role matches the permission matrix (Manage, Members).

## 6. Backups and handover
- Before launch and monthly under a care plan: `sanity dataset export <dataset> <file>.tar.gz`, kept in the client's storage.
- At handover the client is confirmed as Administrator of the organisation and the project, the builder leaves, and HANDOVER.md "How to update your site" covers each task with one screenshot per step in the Studio.

## First project on this route
Before launch, run sanity-gate.mjs against the live Sanity project together with the hand checks in section 5, and record both in docs/security/.
