# Customer accounts (tier C+)

Tier C+ is tier C (admin-standard.md) plus a customer-facing signup, login and account area in the same repo, for customers who see or manage THEIR OWN simple records: profile, their enquiries or quotes, their bookings or orders, their documents or downloads, saved items. Anything more is tier D (admin-gate). Research behind every rule: Payload 3.93.0 types and compiled source, Payload docs, and the OWASP Authentication, Session Management and Forgot Password cheat sheets.

**Paths.** Factory sites are scaffolded with `--no-src-dir` (03-setup), so paths start at the site root (`app/`, `collections/`, `lib/`). On a src/ site, put the same paths under `src/`.

**Proof behind this file** (2026-11-28, scratch project, nothing from it ships): every code sketch below passed `tsc --noEmit` (TypeScript 5.9.3, strict) against `payload@3.93.0`, `@payloadcms/next@3.93.0`, `next@16.4.6` and `@upstash/ratelimit@2.2.1` installed with `--ignore-scripts`; three planted mistakes (a field access returning a query, `maxLoginAttempt` misspelled, a collection `admin` access returning a query) each failed tsc. The same collections then ran on Payload's Local API with SQLite and passed 24 checks: short and breached passwords refused on signup, change and reset; anonymous signup cannot set `_verified`; unverified login refused; owner forced from the session; customer B cannot list, read, update or delete A's record; A cannot move a record to B or write staff-only fields; Payload-REST-style customer login, password change and self-delete refused; reset token refused on second use; lockout after 5; deactivated customers cannot log in and their live sessions read nothing. Not run end to end: the Next route handlers in a real `next start` (accounts-gate.mjs does that per site).

## Pins
| Package | Pin | Why |
|---|---|---|
| payload and every `@payloadcms/*` | 3.93.0, all identical | Newest at least 14 days old on 2026-11-28 (3.94.2 is newer). `@payloadcms/next@3.93.0` peers on `payload: 3.93.0` exactly and on `next >=16.3.3 <17`, so the factory's next 16.4.6 fits |
| @upstash/ratelimit, @upstash/redis | 2.2.1, 1.41.0 | The factory's existing rate-limit pair (chat-and-mascot.md PART C) |
| zod | 4.6.7 | Body validation, same pin as chat |
| payload-totp (only if the owner chooses two-factor for Admins) | 3.0.7 | See "Admins" below; check its age and peers again at install |

Install with `npm i --save-exact` under `.npmrc` `ignore-scripts=true` (secure gate 3).

## ARCHITECTURE (one repo, one database, two user collections)
```
payload.config.ts                 admin.user 'admins'; serverURL; csrf; cors; graphQL off; maxDepth
collections/Admins.ts             auth, roles field; the ONLY collection allowed into the panel
collections/Customers.ts          auth, verify on, never in the panel, no field a customer can use to raise itself
collections/<Owned>.ts            Enquiries, Bookings, Documents...: each has a required `customer` relationship
lib/access.ts                     the shared access functions (sketch below); nothing else decides access
lib/auth/limits.ts                rate limiters, padTo, sameOrigin, tooMany
lib/auth/password-policy.ts       the password `validate`; lib/auth/breached.ts the breached check
app/(site)/                       public pages
app/(account)/login, signup, verify, forgot-password, reset-password, account, account/<records>, account/profile,
              account/password, account/delete    pages designed from DNA.md like the rest of the site
app/auth/login, signup, resend-verification, forgot-password, reset-password, verify, change-password, logout,
         export, delete-account /route.ts            the auth endpoints (POST only)
app/(payload)/admin, app/(payload)/api             Payload's panel and REST API, generated
```
- **Admins** (`collections/Admins.ts`): auth on, `roles` select (from the permission matrix in docs/ADMIN.md), `access.admin` true only for admins. `admin: { user: 'admins' }` in the config: one auth collection reaches the panel.
- **Customers** (`collections/Customers.ts`): auth on with `verify`, `access.admin: () => false`, no roles field, staff-only fields guarded by field access.
- **Customer-owned collections** each carry `customer` (relationship to `customers`, `required: true`, `index: true`), set on the server from the session in a `beforeChange` hook, never from the request body.
- **Auth endpoints are route handlers, not server actions.** Route handlers are chosen over server actions because they return real status codes (401, 403, 429 with `Retry-After`), which the account gates measure, and because a script can call them. Each one checks `Origin` against `NEXT_PUBLIC_SITE_URL` first (route handlers have no built-in origin check; server actions do). The account pages post to them with `fetch` from a small client form component and show the JSON `error`.
- **Every auth action calls Payload's own operations**: `login` and `logout` from `@payloadcms/next/auth` (they set and clear the HTTP-only cookie through `next/headers`), and the Local API `payload.create`, `payload.verifyEmail`, `payload.forgotPassword`, `payload.resetPassword`, `payload.update`. No hand-rolled hashing, token generation or session storage. No auth token in `localStorage`, `sessionStorage` or a URL (verify and reset links carry Payload's one-time token by design; those two pages send `Referrer-Policy: no-referrer`).
- **Payload's own REST writes and auth endpoints for customers are closed.** Payload serves `/api/customers/login`, `/forgot-password`, `/reset-password`, `POST /api/customers`, `PATCH` and `DELETE /api/customers/:id` itself, which would skip the site's rate limits, error mapping, bot check and the current-password check (a `PATCH` with a new `password` would change it without one). A `beforeOperation` hook on Customers throws `Forbidden` for `create`, `update`, `delete`, `login`, `forgotPassword` and `resetPassword` unless `req.payloadAPI === 'local'` or the caller is an admin (sketch below; proven in the scratch run). Customers still read their own document over REST (`/api/customers/me`).
- **Proxy is convenience only.** `proxy.ts` (Next 16 renamed middleware to proxy) may redirect a logged-out visitor from `/account` to `/login`; every server component and route in `(account)` and `app/auth` re-checks the session itself with `payload.auth({ headers: await headers() })`.

## Payload config (the security-relevant lines)
```ts
export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SITE_URL,          // links in emails are built from this, never the Host header
  csrf: [process.env.NEXT_PUBLIC_SITE_URL!],             // without serverURL or csrf, Payload's cookie origin check is OFF
  cors: [process.env.NEXT_PUBLIC_SITE_URL!],             // never '*' with cookie auth
  admin: { user: 'admins' },
  collections: [Admins, Customers, Enquiries /* , ... */],
  graphQL: { disable: true },                            // unless the site uses it; one less surface
  maxDepth: 3,
  // email: the client's own provider adapter (OWNERSHIP.md row); db: managed Postgres with backups (tier C)
})
```
On each auth collection: `cookies: { secure: process.env.NODE_ENV === 'production', sameSite: 'Lax' }` for Customers and `'Strict'` for Admins. **`cookies.secure` defaults to false in 3.93.0**; it is on in production and off only on `http://localhost`. The cookie is always HTTP-only. `removeTokenFromResponses: true` keeps the token out of response bodies.

## ACCESS RULES (the part that leaks data when wrong)
Payload 3.93.0 facts that shape them:
- Collection `read`, `update`, `delete`, `readVersions` may return `true`, `false` or a Where query. `create` is boolean. **Field-level access and collection `admin` access return a boolean only** (types reject a query; proven by tsc).
- With no access function, Payload allows any logged-in user, from ANY auth collection. A public signup makes that "any customer", so every collection and every staff-only field gets an explicit function.
- The Local API skips access control by default (`overrideAccess` defaults to true). **Every account-area Local API call passes `overrideAccess: false` and `user`** (or `req`). The only exceptions are written in the code with a one-line reason: the resend-verification lookup, the deletion of owned records, and reading the stored verification token.

Rules:
1. Every customer-owned collection: `read`, `update`, `delete` return `true` for admin roles allowed by the matrix, `{ customer: { equals: req.user.id } }` for a customer, `false` for anonymous. `create` is boolean (admins or customers). `readVersions` admins only.
2. `beforeChange` forces the owner: on create a customer's `customer` is set from `req.user.id`; on update it is reset to `originalDoc.customer` (dropping the key fails `required`).
3. Customers collection: a customer reads and updates only `{ id: { equals: req.user.id } }`; `_verified`, `deactivated` and every staff field are overridden with field access `adminsOnlyField` (Payload's own `_verified` access is "any logged-in user"; a same-name field in `fields` deep-merges over it, per the Payload default-fields docs and `mergeBaseFields`). `loginAttempts` and `lockUntil` are already closed by Payload. `unlock` admins only (Payload's default lets any logged-in user unlock).
4. `isCustomer` is false for a deactivated customer, so their live sessions lose access at once (Payload reloads `req.user` from the database on every request).
5. Every server component and route in `(account)` re-checks the session server-side.
6. Uploads owned by customers: an upload collection with the same access as rule 1, served only through Payload's `/api/<slug>/file/<filename>` route, which applies `read` access including its Where query (`uploads/checkFileAccess.js`). `staticDir` outside `public/`; with a cloud storage adapter, keep Payload's access control on (never a public bucket URL, never `disablePayloadAccessControl`).
7. docs/ADMIN.md's permission matrix (admin-standard.md) gains a **Customer** column and an **Anonymous** column; every forbidden cell becomes a line in the gate config's `forbidden` list.
8. The security-reviewer agent reads every collection and global and reports any without an explicit access function for every operation, and any staff-only field without field access (secure gate 19).

**Sketch: `lib/access.ts`** (type-checked)
```ts
import type { Access, FieldAccess, PayloadRequest } from 'payload'

export const isAdmin = (req: PayloadRequest): boolean => req.user?.collection === 'admins'
// A deactivated customer's live sessions stop working at once: Payload reloads req.user from the database per request.
export const isCustomer = (req: PayloadRequest): boolean =>
  req.user?.collection === 'customers' && !(req.user as { deactivated?: boolean }).deactivated
export const hasRole = (req: PayloadRequest, role: 'owner' | 'staff'): boolean => {
  const roles = (req.user as { roles?: unknown } | null)?.roles // typed once payload-types.ts is generated
  return isAdmin(req) && Array.isArray(roles) && roles.includes(role)
}

// Collection level (read, update, delete): admins see all, a customer only rows they own, anonymous nothing.
export const adminsOrOwner: Access = ({ req }) => {
  if (isAdmin(req)) return true
  if (isCustomer(req) && req.user) return { customer: { equals: req.user.id } }
  return false
}
export const adminsOnly: Access = ({ req }) => isAdmin(req)
export const adminsOrCustomers: Access = ({ req }) => isAdmin(req) || isCustomer(req) // create: boolean only

// Field level returns a boolean only (FieldAccess has no Where form).
export const adminsOnlyField: FieldAccess = ({ req }) => isAdmin(req)
```
Where the matrix splits staff roles (for example only the owner deletes), use `hasRole` in that cell instead of `isAdmin`.

**Sketch: one owned collection with the owner forced** (`collections/Enquiries.ts`, type-checked and run)
```ts
import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'
import { adminsOnly, adminsOnlyField, adminsOrCustomers, adminsOrOwner, isAdmin, isCustomer } from '@/lib/access'

// The owner comes from the session, never from the request body.
const forceOwner: CollectionBeforeChangeHook = ({ data, operation, originalDoc, req }) => {
  if (isAdmin(req)) return data // staff may file an enquiry for a customer; the field is required
  if (!isCustomer(req) || !req.user) throw new Error('No session') // access already refused this; defence in depth
  if (operation === 'create') return { ...data, customer: req.user.id }
  return { ...data, customer: originalDoc?.customer } // a customer can never move a record; dropping the key fails `required`
}

export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  labels: { singular: 'Enquiry', plural: 'Enquiries' },
  admin: { useAsTitle: 'subject', defaultColumns: ['subject', 'customer', 'status', 'createdAt'] },
  versions: { maxPerDoc: 50 }, // every staff change is kept
  access: { create: adminsOrCustomers, read: adminsOrOwner, update: adminsOrOwner, delete: adminsOrOwner, readVersions: adminsOnly },
  hooks: { beforeChange: [forceOwner] },
  fields: [
    { name: 'customer', type: 'relationship', relationTo: 'customers', required: true, index: true,
      access: { update: adminsOnlyField }, admin: { description: 'Set from the logged-in customer. Staff can choose one when filing on their behalf.' } },
    { name: 'subject', type: 'text', required: true, maxLength: 200 },
    { name: 'message', type: 'textarea', required: true, maxLength: 5000 },
    { name: 'status', type: 'select', defaultValue: 'new', required: true,
      options: [{ label: 'New', value: 'new' }, { label: 'Answered', value: 'answered' }, { label: 'Closed', value: 'closed' }],
      access: { create: adminsOnlyField, update: adminsOnlyField } },
    { name: 'staffNotes', type: 'textarea', access: { read: adminsOnlyField, create: adminsOnlyField, update: adminsOnlyField } },
  ],
}
```
Whether a customer may delete their own record is a matrix decision; with soft delete for leads (admin-standard.md), customers get no `delete`.

**Sketch: the Customers collection** (`collections/Customers.ts`, type-checked and run; the email templates are placeholders for the DNA-branded ones)
```ts
import { Forbidden, type CollectionBeforeLoginHook, type CollectionBeforeOperationHook, type CollectionConfig } from 'payload'
import { adminsOnly, adminsOnlyField, isAdmin, isCustomer } from '@/lib/access'
import { passwordPolicy } from '@/lib/auth/password-policy'

const SITE = process.env.NEXT_PUBLIC_SITE_URL // the configured origin, never the Host header
const SIGNUP_OPEN = process.env.SIGNUP_MODE === 'open' // BRIEF.md decides open or invite-only

// Every customer write and auth step goes through the site's own rate-limited, re-authenticating routes (Local API).
// Payload's REST and GraphQL versions are refused unless staff call them from the panel.
const SITE_ROUTES_ONLY = ['create', 'update', 'delete', 'login', 'forgotPassword', 'resetPassword']
const onlyThroughSiteRoutes: CollectionBeforeOperationHook = ({ operation, req }) => {
  if (req.payloadAPI !== 'local' && !isAdmin(req) && SITE_ROUTES_ONLY.includes(operation)) throw new Forbidden(req.t)
}
const refuseDeactivated: CollectionBeforeLoginHook = ({ user }) => {
  if (user.deactivated) throw new Forbidden() // the login route maps this to the one generic failure
}
const own = ({ req }: { req: Parameters<typeof isAdmin>[0] }) =>
  isAdmin(req) ? true : isCustomer(req) && req.user ? { id: { equals: req.user.id } } : false

export const Customers: CollectionConfig = {
  slug: 'customers',
  auth: {
    verify: {
      generateEmailSubject: () => 'Confirm your email',
      generateEmailHTML: ({ token }) => `<p><a href="${SITE}/verify?token=${token}">Confirm your email</a></p>`,
    },
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,      // ms
    tokenExpiration: 8 * 60 * 60,  // seconds: the absolute session limit
    useSessions: true,
    removeTokenFromResponses: true,
    cookies: { secure: process.env.NODE_ENV === 'production', sameSite: 'Lax' },
    forgotPassword: {
      expiration: 30 * 60 * 1000,  // ms
      generateEmailSubject: () => 'Reset your password',
      generateEmailHTML: (args) => `<p><a href="${SITE}/reset-password?token=${args?.token ?? ''}">Choose a new password</a></p>`,
    },
  },
  admin: { useAsTitle: 'email', defaultColumns: ['email', 'name', '_verified', 'createdAt'] },
  access: { admin: () => false, create: ({ req }) => isAdmin(req) || (!req.user && SIGNUP_OPEN),
            read: own, update: own, delete: own, unlock: adminsOnly, readVersions: adminsOnly },
  hooks: { beforeOperation: [onlyThroughSiteRoutes], beforeLogin: [refuseDeactivated] },
  fields: [
    { name: 'password', type: 'text', hidden: true, validate: passwordPolicy }, // Payload's own minimum is 3
    { name: '_verified', type: 'checkbox', access: { create: adminsOnlyField, update: adminsOnlyField } },
    { name: 'name', type: 'text', maxLength: 120 },
    { name: 'deactivated', type: 'checkbox', defaultValue: false, access: { create: adminsOnlyField, update: adminsOnlyField } },
    { name: 'staffNotes', type: 'textarea', access: { read: adminsOnlyField, create: adminsOnlyField, update: adminsOnlyField } },
  ],
}
```

## ACCOUNT SECURITY
| Rule | How, with the 3.93.0 option or call | Why |
|---|---|---|
| Email verified before login | `auth.verify` on Customers. An unverified login throws `UnverifiedEmail` (mapped below). The verify page shows a button that POSTs to `app/auth/verify` (`payload.verifyEmail({ collection, token })`), so mail scanners that open links do not consume the token | Proves the customer owns the address; OWASP |
| Resend verification | Payload 3.93.0 has no resend operation (`sendVerificationEmail` is internal, not exported). `app/auth/resend-verification` finds an unverified customer by email with the Local API (`overrideAccess: true`, `showHiddenFields: true`, reason in a comment), and re-sends the stored `_verificationToken` with `payload.sendEmail` and the same template. No new token is made. Same answer and padded time whether or not the address exists | No hand-rolled tokens |
| Bot check on signup | Cloudflare Turnstile token verified server-side in `app/auth/signup` (the chat route's `siteverify` call, chat-and-mascot.md PART C step 3) | Prevents bot sign-ups |
| Per-IP rate limits | `lib/auth/limits.ts`, the factory's `@upstash/ratelimit` pattern: login 10 per 15 min, signup, forgot-password and resend-verification 5 per hour, reset-password 10 per hour; each limit runs BEFORE validation so bad bodies count too; 429 with `Retry-After` in seconds from the limiter's `reset`. Payload has no rate limiting of its own | Payload has no rate limiting |
| Lockout | `maxLoginAttempts: 5` and `lockTime` (milliseconds) on BOTH auth collections (Payload defaults: 5 and 600000). Per account. A successful password reset clears the lock, so a locked-out customer recovers alone | OWASP; a lockout that only expires is a denial-of-service risk |
| One login failure answer | Payload 3.93.0 answers differently for a locked account (`LockedAuth`), an unverified one (`UnverifiedEmail`) and unknown versus wrong password (same message, but unknown exits before hashing, so it is faster). `app/auth/login` maps every failure to one message and status 401 and pads every answer to a fixed minimum time (sketch below). Payload alone fails GATES item 8 below | OWASP Authentication |
| Forgot password | Always answers "If that address has an account, we have sent a link." with status 200 and the same padded time. `forgotPassword.expiration` 30 minutes; `minRequestInterval` stays at Payload's 15000 ms per account | OWASP Forgot Password |
| Reset | `payload.resetPassword({ collection, data: { token, password }, overrideAccess: false })`. Payload makes the token single use (expiry set to now on use; proven) and revokes every session. Payload then logs the user in and returns a token; the route discards it (no cookie is set) and sends the customer to `/login`, because OWASP says no auto-login. A "your password was changed" email goes out. Known limit: Payload stores reset tokens unhashed (160 random bits) | OWASP Forgot Password |
| Password length | 15 minimum (OWASP: 15 without a second factor; the owner may set a lower minimum, with the reason in BRIEF.md), 128 maximum (bounds hashing work; OWASP asks at least 64), no composition rules, every character allowed, never truncated. Payload's own minimum is 3, so the `password` field override carries `validate: passwordPolicy` (Payload docs "default fields": override with `hidden: true`; Payload runs it on create, update and reset, proven) | OWASP Authentication |
| Breached passwords | **Have I Been Pwned range API** (`GET https://api.pwnedpasswords.com/range/<first 5 SHA-1 hex>` with `Add-Padding: true`; only 5 hash characters leave the server; no key; padding rows have count 0) when the BRIEF.md privacy decision allows that outbound call; it fails closed with "We could not check this password just now" rather than skipping. If the privacy decision forbids the call: offline `@zxcvbn-ts/core` with `@zxcvbn-ts/language-common`, which blocks common passwords but NOT the full breach list; say which one the site uses in docs/ADMIN.md. No maintained offline full-list package exists on npm | OWASP |
| Cookies | HTTP-only always; `cookies.secure` true in production (default false); `sameSite` 'Lax' (Customers) and 'Strict' (Admins); no `domain`. `serverURL` and `csrf` set so Payload's cookie origin check is on; `cors` the site origin only | Payload leaves `cookies.secure` off by default, and its cookie origin check off without `serverURL` and `csrf` |
| Change password | `app/auth/change-password`: session check, rate limit, current password re-checked with `payload.login` (failures count toward lockout), then `payload.update({ collection: 'customers', id, data: { password }, overrideAccess: false, user })`, then `logout({ allSessions: true, config })` from `@payloadcms/next/auth`, a "password changed" email, and a redirect to `/login`. Payload on its own keeps the current session id on a password change; OWASP wants a new one, so the customer logs in again | OWASP Session Management |
| Log out everywhere | A button on the account page posts to `app/auth/logout` with `allSessions: true` | Ends sessions on a lost or shared device |
| Session lifetime | `useSessions: true` (server-side sessions that logout revokes); `tokenExpiration` 8 h for customers, 4 h for admins is the absolute limit. Payload has no idle timeout | OWASP; no idle timeout in Payload |
| Email change | Not offered by default. If BRIEF.md asks for it: re-check the current password, send verification to the new address before it replaces the old one, notify the old address. Not yet run on a live site; build it with its own gate line | OWASP |

**Admins.** A separate collection, lockout on (`maxLoginAttempts: 5`, `lockTime: 30 * 60 * 1000`), passwords of 15 or more created by each person in their password manager, `access.create` owner only, so the first-user bootstrap (`/admin/create-first-user`, Payload's `/api/admins/first-register`) is closed once the first admin exists (Payload refuses it then; secure gate 20 checks). Two-factor: Payload 3.93.0 has none built in and there is no official plugin. The widely used option is **payload-totp** (MIT, 3.0.7, peers `^3.88.0`; needs a proxy change and a migration; enforces through collection access, so REST, GraphQL and Local API with `overrideAccess: false` are covered, custom endpoints are not; no recovery codes in its README; one maintainer). It is offered to the owner for Admins as a decision recorded in BRIEF.md "Site type"; never hand-rolled. Customers get no second factor at tier C+; that is one reason the password minimum is 15.

**Sketch: the login route mapping every failure** (`app/auth/login/route.ts`, type-checked)
```ts
import { login } from '@payloadcms/next/auth'
import config from '@payload-config'
import { clientIp, limiters, padTo, sameOrigin, tooMany } from '@/lib/auth/limits'

const LOGIN_FAILED = 'That email and password did not work. New here? Open the link we emailed you first. Forgotten it? Reset your password.'
const MIN_MS = 1500 // above the slowest real path (PBKDF2 600,000 rounds); GATES item 8 below measures it

export async function POST(req: Request): Promise<Response> {
  const started = Date.now()
  if (!sameOrigin(req)) return Response.json({ error: 'Forbidden' }, { status: 403 })
  const limit = await limiters.login.limit(clientIp(req))
  if (!limit.success) return tooMany(limit.reset)

  let ok = false
  try {
    const form = await req.formData()
    const email = String(form.get('email') ?? '').trim().toLowerCase()
    const password = String(form.get('password') ?? '')
    if (email.length > 0 && email.length <= 254 && password.length > 0 && password.length <= 128) {
      await login({ collection: 'customers', config, email, password }) // sets the HTTP-only cookie itself
      ok = true
    }
  } catch {
    // AuthenticationError, LockedAuth, UnverifiedEmail, Forbidden (deactivated): one answer for all
  }
  await padTo(started, MIN_MS)
  return ok ? Response.json({ ok: true, next: '/account' }) : Response.json({ error: LOGIN_FAILED }, { status: 401 })
}
```
`lib/auth/limits.ts` holds the limiters (`new Ratelimit({ redis: Redis.fromEnv(), limiter: Ratelimit.slidingWindow(10, '15 m'), prefix: 'auth:login' })` and one per route), `clientIp` (the host's forwarded-for header; confirm the host overwrites it before launch, or the limit can be dodged), `tooMany(reset)` (429 with `Retry-After`), `sameOrigin` and `padTo`. Measure the slowest real login on the production host once and set `MIN_MS` above it.

## ACCOUNT UX (designed from DNA.md, measured, both themes, both viewports)
Screens, each a verify-site "Account" line: signup, login, verify pending ("check your inbox", resend), verified, forgot password, reset password, account home, each owned record list and detail, edit profile, change password, log out everywhere, export my data, delete account.
- Every form: visible labels, inline errors tied with `aria-describedby`, loading and success states, the submit button disabled while sending, keyboard and screen-reader pass (a11y-reviewer).
- Password managers: `autocomplete="email"` (or `username`) on the email field, `current-password` on login and the change form's current field, `new-password` on signup, reset and the new field; one password field per form plus a show-password toggle instead of a confirm field (OWASP allows either; the reset form confirms twice only if the owner asks).
- Errors say what to do next, never which part was wrong at login.
- Empty states on every list: "No bookings yet" plus the next action.
- Transactional emails (verify, reset, password changed, account deleted) branded from DNA.md, sent through the client's own email provider account with SPF, DKIM and DMARC set up on the client's domain; provider recorded in OWNERSHIP.md.
- Account and auth routes are `noindex` and left out of the sitemap; they are dynamic by design and exempt from the static-route gate, but meet the lab budgets (optimize skill).

## PRIVACY (owner and client decisions, written in BRIEF.md before build)
- What is stored, why, the retention period, and who can see it (the matrix).
- Signup mode: open, or invite-only (staff create the customer, the site sends a set-password link through `forgotPassword`).
- Breached-password check: HIBP range API allowed or not (see the table).
- Export: `app/auth/export` returns the customer's own profile and owned records as JSON, read with `overrideAccess: false` and `user`.
- Deletion: `app/auth/delete-account` re-checks the password, deletes the customer, and removes or anonymises owned records per the retention decision (an `afterDelete` hook on Customers, the one place deletion of owned records uses `overrideAccess: true`, with the reason in a comment). Uploaded files are deleted with their documents.
- The privacy policy and consent text name the account data. The client's own lawyer confirms the wording for their country; the factory gives no legal sign-off.

## ADMIN SIDE
- Staff see customers and their records in the Payload panel per the permission matrix: list views with search and filters, a customer detail view that links all their records (a `join` field or list filters), and only the actions the task list needs: resend verification, unlock (Payload's Unlock action, `access.unlock`), deactivate. No "log in as customer" feature.
- Every staff change to a customer-owned record is versioned (`versions` on each owned collection). Versions on the Customers collection itself are NOT turned on until a test shows the snapshots hold no `hash`, `salt`, `sessions` or tokens; until then, customer-profile edits by staff are recorded in an Activity collection (who, when, which field) instead.
- Everything else follows admin-standard.md.

## GATES (secure gate 19, scripted by <plugin>/skills/secure/scripts/accounts-gate.mjs)
1. Anonymous request to every customer-owned collection's API (list, by id, create, file): refused.
2. Customer A creates a record in every owned collection and upload; customer B reads, updates and deletes it by id and lists the collection: refused, and A's record survives.
3. Customer at `/admin` and the admin collection's API: refused.
4. Customer writes the owner field, `_verified`, `deactivated` and every staff-only field: ignored or refused.
5. Unverified account cannot log in.
6. Lockout at the configured count; signup, login, forgot-password and resend-verification return 429 with `Retry-After` under a burst.
7. A reset token works once, never again, and not after expiry.
8. Wrong email, wrong password, unverified and locked: identical body and status, medians within one timing band (150 ms by default).
9. No auth token or personal data in response bodies, browser storage code, URLs, the client bundle or the server log; the cookie is HTTP-only, SameSite, and Secure on https.
10. Account deletion removes what the privacy decision says it removes.
Plus the security-reviewer agent's read of every access function (Access rule 8).

### Gate config
`docs/security/accounts-gate.json` in the site; the full example sits in the script's header. Keys: `baseUrl`; `auth` (the route paths above); `owned` (each slug with a valid `create` body and its `staffOnly` fields with tamper values); `uploads`; `customerTamper`; credential blocks (`customerA`, `customerB`, `unverified`, `lockout`, `deletion`, each `roles` entry) holding environment variable NAMES only; `reset` (the variable names for a reset token taken from the test inbox, the new password and an expired token); `logFile` (captured server output); `forbidden` (gate 20); `ipHeader` (default `x-forwarded-for`: set it to the header the site's limiter reads, and run the gate against local `next start` with no proxy in front, so each phase gets a fresh address); `burstMax` (requests per burst before a 429 is expected, default 40). Test accounts live only in the preview database; the run locks one of them and deletes another. Run it against `next start` or a preview, never production:
```
node <plugin>/skills/secure/scripts/accounts-gate.mjs <site dir>
```
Exit 0 is clean; 1 a FAIL; 2 a usage or config error; 3 a SKIPPED check (not clean). Only a local `baseUrl` runs by default; a non-production preview needs `--allow-host <its exact hostname>`, and every config path must stay on the base URL.

## WIRING (owned by other files)
admin-gate decides C+ and tier D; verify-site walks every screen above in an "Account" section; the optimize skill keeps account and admin routes out of the index and the sitemap; the handover skill writes HANDOVER.md "Customer accounts" (what customers can do, how staff help a locked-out customer, what data is held and for how long, who the email provider is) and OWNERSHIP.md rows for the database and the email provider.
