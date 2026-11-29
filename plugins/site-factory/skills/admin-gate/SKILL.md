---
name: admin-gate
description: Required for any website work that adds a login, an admin page, a database, stored form submissions, client-editable content, customer accounts or payments. Decides the site's shape (landing, marketing, content) and tier (A, B, C, C+, D) from the intake answers, stops for the owner, then blocks release until scripted security checks pass. Use right after intake, before SEARCH.md, before starting any tier B, C or C+ work, and before every release of such a site.
---

# Admin gate

`<plugin>` in this skill's reference files means `${CLAUDE_PLUGIN_ROOT}`. `factory/` means the factory/ folder at the workspace root, also when the session works inside a site folder (from a site: ../../factory or ../../../factory).
Before reading any of this plugin's reference files, also read `factory/lessons/<same file name>` in the workspace when it exists: it holds what this workspace learned since.

Assume the owner may not read code. For anything that stores data or sits behind a login, safety has to come from the platform's defaults and from tests run from outside, not from reading the code and trusting it.

Read [references/tiers.md](references/tiers.md) first: shapes, tiers, the D triggers, the rules and one worked example per tier.

## Decide the site type (runs right after intake, before SEARCH.md)
Inputs: BRIEF.md with new-site intake "What the site has to do" Q1 to Q8 answered in the client's words, and, when Q5 is yes, the "Customer accounts" follow-up questions. A missing answer is asked, never assumed.

**Shape**
| Answers | Shape |
|---|---|
| Q1 one campaign or offer | Landing |
| Q1 the whole business, Q8 no articles, or no named writer and cadence | Marketing site |
| Q1 the whole business, Q8 names a person and a cadence the client will keep | Content site |

**Tier.** Read top to bottom; the first row that fires wins. Then apply the rules below the table.
| # | Answers | Tier |
|---|---|---|
| 1 | Q5 or Q7 needs any D trigger: payments or subscriptions on the site (a link out to a hosted checkout is not one), multi-organisation accounts, health, legal or financial records about the customer, real-time features, a mobile app, logic beyond create, read and update of the customer's own records, or a CRM, portal or booking engine no off-the-shelf tool models | D: STOP (below) |
| 2 | Q5: customers log in to see or manage their own simple records (profile, enquiries or quotes, bookings or orders, documents or downloads, saved items) | C+ |
| 3 | Q2 shows leads are being lost AND Q3 names no tool, or Q6 needs staff with different views, or Q7 names light records to track | C |
| 4 | Q4: the client changes content more than monthly | B |
| 5 | Otherwise | A |

A model-backed chatbot (build-site chat-and-mascot.md PART C) makes the site at least tier C, whatever the table says. So the bot type is decided here, never later: when the intake asked for a bot, show the owner PART B (scripted FAQ, tier A, no running cost) against PART C (model-backed, at least tier C, a monthly model, Redis and hosting bill in the client's accounts with a spend cap, and the client is responsible for what it says), with who keeps the answers current, and record the choice in BRIEF.md "Site type" with the tier. The Conversational features step then designs and builds that choice and never changes the tier.

**Rules**
1. **Lowest tier that satisfies the answers.** Write down why each lower tier does not.
2. **Integration first.** If Q3 names a CRM, booking, invoicing or email tool, the site integrates with it through the tool's official form, embed or API; never rebuild it. Leads still go to email as well.
3. **Off-the-shelf CRM before tier C.** When row 3 fires only because of a standard lead-to-sale pipeline, recommend an off-the-shelf CRM to the owner with the reason (maintained by someone else, reports and mobile apps included, the client keeps it if the site changes). Tier C stays only if the client declines or Q7 needs something specific to the business.
4. **D stops the build of that part.** Tell the owner, in plain words: this is a separate project with its own scope, quote and timeline; name the trigger that fired and the answer that fired it. The website is still built at the highest tier that fits without the trigger, and BRIEF.md records what it must integrate with later.
5. **Tier C+ needs the privacy decisions first** (build-site customer-accounts.md PRIVACY): what is stored and why, retention, signup mode, whether the breached-password check may call the Have I Been Pwned range API. Two-factor for Admins (payload-totp) is an owner decision recorded here.

**Write the result** to BRIEF.md under "Site type": shape, tier, the row that fired with the answer quoted, why each lower tier does not fit, any integration (tool and method), the CRM recommendation and the client's reply, the D trigger if any, for tier B the route (Sanity by default, Payload only when a condition in [routes.md](references/routes.md) "Tier B" fires) with the reason, and for C+ the privacy and two-factor decisions.

**STOP: the owner approves shape, tier and (when a bot was asked for) the bot type before SEARCH.md is written.** The tier sets the page count, the hosting, the accounts the client must own and the security gates that apply.

## Before building
1. Confirm the tier with the owner in plain words: what will be stored, who can log in, who pays for hosting and database, who owns the accounts.
2. Prefer the option where the platform closes the door by default. A generated admin (a CMS's own admin) beats a hand-built dashboard.
3. Collect less. If a form can email the owner instead of storing data, do that.
4. If the site will hold health, payment or identity data, tell the owner now that a paid human security review is needed before launch. This gate is not enough for that.
5. Keep secrets in environment variables on the host. Never in the repo, never in client code, never in a prompt.
6. Tiers B, C and C+: follow the route in [routes.md](references/routes.md). Every route starts with the task list and permission matrix in docs/ADMIN.md (owner STOP, admin-standard.md section 1). B on Sanity: build-site [admin-sanity.md](../build-site/references/admin-sanity.md). B on Payload, C and C+: build-site [admin-standard.md](../build-site/references/admin-standard.md), pinning payload and every `@payloadcms/*` package to 3.93.0. Tier C+: also build-site [customer-accounts.md](../build-site/references/customer-accounts.md).

## The release gate
Write each check as a script in the site repo under `scripts/security/` so it can be rerun on every change. Report each as a plain pass or fail. Release is blocked until all pass.

| # | Gate | Outside signal that proves it |
|---|---|---|
| 1 | Every server entry point checks login and ownership | A script lists every `"use server"` export and every `route.ts` handler and fails if the auth call is missing. A page-level check does not protect the actions inside it |
| 2 | Logged-out probe | Every admin URL and action, requested with no session, returns a redirect, 401 or 403 and zero data rows |
| 3 | Cross-user test | User A tries to read, change and delete user B's records. All denied |
| 4 | Database enforcement (Supabase only) | Row-level security on every table, the Security Advisor shows no errors, a query with only the public key returns nothing |
| 5 | Secrets | No secret key patterns in the client build output or the git history |
| 6 | Input and abuse | Malformed and oversized payloads rejected, burst requests hit a rate limit, the bot check is verified on the server |
| 7 | Supply chain | `npm audit` clean at high and critical, Next.js and React on patched versions |
| 8 | Failure behaviour | A forced auth error shows no admin data |
| 9 | Backups | Paid database tier with backups on, and one restore drill done before launch |
| 10 | Payload specifics (Payload routes) | Visitor-facing and account-area Local API calls set `overrideAccess: false` with `user`, public read limited to published content, `cookies.secure` on in production, `serverURL` and `csrf` set |
| 11 | Customer accounts (tier C+ only) | secure gate 19: `${CLAUDE_PLUGIN_ROOT}/skills/secure/scripts/accounts-gate.mjs` exits 0 |
| 12 | Admin permission matrix (tiers B, C, C+) | secure gate 20. On Sanity: `${CLAUDE_PLUGIN_ROOT}/skills/secure/scripts/sanity-gate.mjs` exits 0 plus the hand checks in admin-sanity.md section 5. On Payload: every forbidden action in docs/ADMIN.md attempted against the API and refused (`node "${CLAUDE_PLUGIN_ROOT}/skills/secure/scripts/accounts-gate.mjs" --only 20` exits 0 at tiers B and C; at tier C+ one `accounts-gate.mjs` run with no `--only` covers gates 19 and 20) |

Gates 1 to 3, 11 and 12 are the ones that depend on hand-written logic and the ones that fail most often in AI-built apps.

## Also run
- Claude Code's `/security-review` on every change that touches auth, data or forms. It complements review, it does not replace it.
- The `security-reviewer` subagent with fresh context; it reads every access function and reports any collection or restricted field without one.

## Handover and upkeep
- The client is the registrant of their domain and owns the hosting, database, email and form accounts, with the owner added as a member.
- Client sites do not go on a hosting plan limited to personal or non-commercial use.
- Client sites: every account, database, environment variable or licensed service this gate adds runs the handover skill, point 2, in the same step, so OWNERSHIP.md and HANDOVER.md stay current. Tier C+ adds rows for the database and the email provider.
- Dependency updates are part of the job after launch: a framework security fix has to be applied to every live site. Tell the owner which sites need it.

Report: the site type with its reasoning, each gate as pass or fail with the command that proves it, what is unverified, and whether a human review is recommended.
