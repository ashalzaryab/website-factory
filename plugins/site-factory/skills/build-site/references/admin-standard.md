# Admin standard (tiers B, C and C+)

Payload's generated admin panel is the base; customise only where a task in the task list needs it. Tier C+ adds the customer side in customer-accounts.md; everything here still applies to it.

**Paths** start at the site root (`collections/`, `app/`, `lib/`); on a src/ site put them under `src/`. **Pins:** payload and every `@payloadcms/*` package at 3.93.0, all identical (customer-accounts.md "Pins").

## 1. Task list and permission matrix first (owner STOP)
Before any schema, write docs/ADMIN.md with:
- **A task list per role**, in the client's words, one line each: "add a finished job with photos", "mark a lead contacted", "change Saturday hours". Taken from intake "What the site has to do" Q2, Q4, Q6 and Q7. A task nobody named is not built.
- **A permission matrix**: role x collection x create, read, update, delete, publish. Roles come from intake Q6. Tier C+ adds a **Customer** column and an **Anonymous** column (customer-accounts.md Access rule 7). Every cell is "yes", "no" or "own" (own records only).
- **The forbidden list**: every "no" cell written as a method plus a path (`DELETE /api/leads/{id}` as staff), copied into `docs/security/accounts-gate.json` "forbidden" (secure gate 20).

The owner approves both before collections are written. Record the date and the owner's words in docs/ADMIN.md.

## 2. Collections from the task list
- Named in the client's words (`Jobs`, not `PortfolioItems`); labels singular and plural.
- `admin.description` on every field: what it is for and an example, in plain words.
- Required fields and validation (`required`, `minLength`, `maxLength`, `min`, `max`, a `validate` function where a rule needs one) so a bad entry cannot publish. Drafts (`versions: { drafts: true }`) on anything a visitor sees, so required fields bite at publish time.
- `admin.useAsTitle` and `admin.defaultColumns` set on every collection.

## 3. Access enforced on the server
- An access function for every operation of every collection and every restricted field, matching the matrix; never by hiding UI. Collection `read`, `update`, `delete`, `readVersions` may return a Where query; `create`, field-level access and collection `admin` access return a boolean only (Payload 3.93.0 types). With no function, Payload allows any logged-in user from any auth collection.
- Shared functions in `lib/access.ts` (customer-accounts.md sketch); roles from the Admins `roles` field via `hasRole`.
- Visitor-facing and account-area Local API calls pass `overrideAccess: false` and `user`; public reads limited to published content (`_status: { equals: 'published' }`).
- `admin: { user: 'admins' }`; the panel at `/admin`. The first-user bootstrap closes once the first admin exists (Payload refuses `/api/admins/first-register` then): create the owner account on the preview before the site is public, and secure gate 20 checks it is closed.
- Config: `serverURL`, `csrf` and `cors` set to the site's origins, `cookies.secure` on in production, `graphQL: { disable: true }` unless used (customer-accounts.md "Payload config").

## 4. Dashboard opens on what needs doing
Replace the default dashboard (`admin.components.beforeDashboard` or a custom view) with counts and links only for: new leads not yet contacted, leads past their follow-up date, drafts awaiting publish, items missing required content (for example a job with no photo). Each count links to the filtered list view. No vanity charts.

## 5. List views
- Search (`admin.listSearchableFields`), filters, sort, column choice and pagination: Payload's list view has them; set the defaults (`defaultColumns`, `defaultSort`, `pagination.defaultLimit`).
- Bulk actions where the task list has a batch task (mark several leads contacted).
- Status as labelled chips (a select field with a custom `Cell` component when the plain text is not enough); dates in the client's format; numbers right-aligned.

## 6. Every state designed
Every list and every custom view has an empty state (says why it is empty and what to do next), a loading state, an error state and a zero-results state for search and filters. Screenshot each (section 13).

## 7. Destructive actions are confirmed and recoverable
- Drafts and versions on for pages and posts; `versions.maxPerDoc` set.
- Soft delete for leads: Payload's trash (`trash: true` on the collection) or a `status: archived` field; staff never hard-delete a lead. Hard delete is owner-only in the matrix.
- Payload's delete confirmation stays on; custom actions that delete also confirm.

## 8. Editors see what they publish
Live preview (`admin.livePreview` with the site URL and breakpoints at 375 and 1440) for pages and posts; publish, schedule (`versions.drafts.schedulePublish`) and unpublish are the obvious buttons. Preview routes send `noindex` and are left out of the sitemap.

## 9. Leads
- Stored server-side in a Leads collection with the consent text shown at the time and a timestamp, source page, status (new, contacted, quoted, won, lost), owner (staff member), notes and follow-up date.
- Spam protection on the form: bot check (Turnstile) verified on the server, a rate limit (the `@upstash/ratelimit` pattern), and a honeypot field.
- An email notification to the client on every new lead, through the client's own email provider account.
- CSV export for staff with the export permission in the matrix.
- Retention period agreed with the client and written in HANDOVER.md; leads past it are deleted or anonymised by a scheduled job.
- If intake Q3 named a CRM, leads also go to it through its official integration (admin-gate integration-first rule); the Leads collection is then the backup, not the CRM.

## 10. Light branding, mobile, accessible
Logo and accent colour from DNA.md (`admin.components.graphics.Logo` and `Icon`, and CSS variables for the accent); nothing else restyled. The three most common tasks in the task list work at 375 px (screenshot each). The a11y-reviewer passes the panel's custom parts and the three tasks.

## 11. Custom screens only when a task needs one
Use the admin sources already in registries-extra.md: **shadcn-admin** (MIT, a Vite template: take layouts and patterns, not its build) and **tablecn** (MIT, data tables with sorting, filtering and pagination). Record each source and its licence in DNA.md and OWNERSHIP.md "component licence". A custom screen reads data through the Local API with `overrideAccess: false` and `user`, or through Payload's REST API with the session cookie; never a second data path.

## 12. Two-factor for Admins
Payload 3.93.0 has no two-factor. payload-totp (customer-accounts.md "Admins") is offered; the owner decides and the decision goes in BRIEF.md "Site type". Never hand-rolled.

## 13. Verify (a secure gate and a verify-site section)
- In the browser, as each role, act through every task in the task list; screenshot each state (empty, loading, error, zero results, success) into `docs/verify/admin/`.
- Against the API, attempt every forbidden cell of the matrix as that role and record the refusal, tiers B and C: `node <plugin>/skills/secure/scripts/accounts-gate.mjs <site> --only 20`; tier C+: the same command with no `--only`, which runs gates 19 and 20 together (secure gate 20). It also checks the first-user bootstrap is closed.
- The security-reviewer agent reads every access function and reports any collection or restricted field without one.

## 14. Handover
A one-page "How to update your site" per task, written from the task list in plain words with one screenshot per step, in HANDOVER.md (handover skill).
