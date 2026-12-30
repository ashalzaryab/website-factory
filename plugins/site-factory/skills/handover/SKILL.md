---
name: handover
description: Client ownership and handover, from intake to after launch. Keeps every account, asset and licence in the client's name from day one, runs the launch cutover, and closes with a handover pack and a signed acceptance. Use at intake for any client site, at every step that creates an account or adds a licensed asset, at launch, and when the owner says handover, go live, or transfer.
---

# Handover: the client owns it from day one

`<plugin>` in this skill's reference files means `${CLAUDE_PLUGIN_ROOT}`. `factory/` means the factory/ folder at the workspace root, also when the session works inside a site folder (from a site: ../../factory or ../../../factory).
Before reading any of this plugin's reference files, also read `factory/lessons/<same file name>` in the workspace when it exists: it holds what this workspace learned since.

## Tools and evidence (pipeline steps by name, see the build skill)
- **Intake (client sites).** Tools: this skill, point 1. Evidence: OWNERSHIP.md and HANDOVER.md exist in the site, every unknown marked TO CONFIRM; the security-headers task is in BRIEF.md "Still owed by the owner".
- **Launch (STOP).** Tools: this skill, point 3; the search skill, Part 4 (off-site plan); the secure skill's header gate (gate 10) against the live domain; Playwright (MCP, or pinned playwright-core scripts) for the form test on the production host. Evidence: every pre-cutover line in OWNERSHIP.md has its evidence; the client's written sign-off recorded; HANDOVER.md "Launch record" filled.
- **Handover pack.** Tools: this skill, point 4; the search skill, Part 5 (monthly search review). Evidence: one deploy from the repo in the client's GitHub organisation (transferred there first if it was the recorded exception) and the owner removed from the organisation; HANDOVER.md exported as a PDF; the client's written acceptance recorded.
A pipeline step that uses this skill is done only when every tool on its Tools line appears in the site's CHECKLIST.md "Tools used" column with its evidence. If a tool is unavailable, use its substitute from the build skill's "Substitutes" list and record it in "Tools used"; only a tool with no substitute blocks the step (tell the owner). Never substitute silently.

Handovers fail when ownership was set up wrong at the start. So this skill has a job at four points in the pipeline, and a file in the site, OWNERSHIP.md, that tracks every account, asset and licence with its owner. A second file, HANDOVER.md, is the client-facing version of the same facts, kept current from intake to handover.

## Rules that never bend
- The factory never registers a domain for a client. The client registers it, in their own registrar account, with their own business name as registrant and their own email for renewals. The factory gets delegated DNS access only.
- Hosting, database, email-sending, form, booking, analytics and search-console accounts are created by the client or in the client's name with the client's payment method. The factory is added as a member and removed at handover unless a care plan keeps it.
- **GitHub:** the client creates a free GitHub organisation in the business's name and invites the owner as a member. The site's private repo is created inside that organisation, so the client owns it from day one and nothing needs transferring. At handover the owner leaves the organisation (point 4). Only when the client cannot create one yet, and the owner says so, is the repo created privately on the owner's account and transferred at handover; record that as an owner decision in OWNERSHIP.md. Either way the client's organisation must exist before launch.
- Nothing from the factory (the plugin, `factory/`, or `website-factory/` in a maintainer's workspace), the ledger, or another site is ever committed into a client repo. The client repo holds only the site code, OWNERSHIP.md and HANDOVER.md; the factory notes live in the site's `.notes-git` (new-site step 4, "two histories"), and every commit carries the neutral author, never the owner's name, username or email.
- HANDOVER.md never contains a password, key, token, account number or recovery code. It says where those live, not what they are.
- The owner is not a lawyer and neither is this skill. The contract is the owner's; this skill supplies the inventory and the artefacts the contract refers to.

## Point 1. Intake (runs inside new-site, at the build step "Intake")
Add to the intake's round 2 (new-site "Round 2", asked at the Build STOP), for client sites only: the client's legal business name, the person who will own the accounts and their email, whether a domain exists and where it is registered, whether the client will create a GitHub organisation and invite the owner (the default, see the GitHub rule above), and which of hosting, email sending, booking and analytics the client already has. Create OWNERSHIP.md from the template and fill the first rows. Show the owner the list in "The owner's own tasks" below, so they know what is theirs from the start.

Add to BRIEF.md "Still owed by the owner": "Set the security headers at the host for this site (secure gate 10): Content-Security-Policy, Strict-Transport-Security, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, frame protection." Static exports cannot send headers themselves, so this is the owner's task on every client site, checked live at launch.

Immediately after intake, write HANDOVER.md from the template, filled with everything known so far and every unknown marked TO CONFIRM. Show it to the owner. It is the first client-facing document and it tells the owner which ownership questions are still open before any code exists.

## Point 2. Every account or asset created (runs inside build-site and admin-gate)
Whenever a step creates an account, adds an environment variable, installs a paid or licensed component, uses a font, or adds stock or AI-generated imagery, add a row to OWNERSHIP.md: what it is, who owns it, who has access, the licence and whether it transfers, the renewal date and cost. Licensed components that do not transfer (paid registries, font licences tied to the factory's account) are flagged at the moment they are added, so the owner can decide then, not at launch.

Update HANDOVER.md in the same step, in client language, so it is always current.

## Point 3. Launch (the build step "Launch", a STOP, after the Optimise step)
**Launch is blocked** unless docs/OPTIMIZE.md "After" shows all nine optimise gates PASS, each with its command and number, or, for every gate that failed, an exception signed by the owner in docs/OPTIMIZE.md (gate, measured number, reason, date). The copy sign-off in docs/CONTENT.md (build-site references/content-standard.md section 10) must also cover every page. Check both first; if either is missing, stop and tell the owner which gate or page.

Pre-cutover, all evidence recorded in OWNERSHIP.md:
- Every row in OWNERSHIP.md shows the client as owner, or has an owner decision recorded.
- Domain: client is registrant, renewal on the client's card, auto-renew on, registrar two-factor on. DNS zone exported and saved.
- Hosting: production project in the client's account on a commercial-use plan, custom domain attached, SSL valid, 404 page in place. Server routes (forms, chat, accounts) run in the region the optimise skill recorded in OWNERSHIP.md.
- Redirects: the SEARCH.md redirect map (built from OLD-SITE.md's URL table) is live on the production host. For a static export the redirects live in the host's config (for example a `_redirects` file or the host dashboard, with the 301 or 308 status written explicitly rather than left to the host's default), because next.config `redirects` do not run with `output: "export"`; for a server-hosted site (tier B and up, or a model-backed chat) they are permanent redirects in next.config. Every old URL returns one permanent redirect hop to a 200, checked with a request per URL (`curl -sI` on the old URL, then on its Location), the results saved in docs/OPTIMIZE.md.
- Security headers: set at the host by the owner (the task added at intake), and returned by the live domain.
- Forms and email: every form tested end to end on the production host, submissions arriving at the client's inbox, not a test mailbox.
- Analytics, Google Search Console and Bing Webmaster Tools: properties in the client's own accounts, the factory as a user. Sitemap submitted in both. robots.txt and noindex checked: nothing production is noindex, every preview deployment sends noindex (for a static export the header is set in the host's config, not next.config).
- Google Business Profile (local sites): owned and verified by the client; name, address, phone and hours on the site match it character for character, confirmed by the owner against the live profile.
- Customer accounts (tier C+): the verify, reset and changed-password emails sent from production arrive through the client's own email provider, with the provider's domain authentication records (SPF and DKIM, plus DMARC) set and passing in the received message headers.
- Backups: pre-launch backup of any database taken. Rollback plan written: previous DNS records, build artefact and database snapshot kept for at least 72 hours.
- Secrets: every environment variable set in the client's hosting account, none in the repo, none in chat. The factory's own tokens removed.
- Owed facts: `node "${CLAUDE_PLUGIN_ROOT}/skills/verify-site/scripts/owed-facts.mjs" <site> --launch` exits 0: every fact the client owed is supplied, or the owner wrote "Launch without: <what>" in BRIEF.md (the element stays hidden).
- Written sign-off from the client decision-maker on the final site before DNS changes.
Deploy method: deploy from the session through the host's own official tool when it has one (a Claude connector, an official MCP server or the host's CLI), signed in by the owner or client with their own account; Claude never types or sees the credentials. On Cloudflare Workers (a Next.js site with server routes), follow admin-gate [routes.md](../admin-gate/references/routes.md) "Deploying to Cloudflare Workers": the full cache setup and its local preview check run before the first deploy, because the minimal setup returns 500 on every page with Cache Components. Always publish to the host's preview or temporary address first, run the checks above against it, then promote to the domain. Without an official tool, upload per the host's own docs (for a zipped upload: zip the folder's contents, not the folder, or the site lands one level too deep and shows a blank page). Later updates use the same route: change, check the preview, publish. Record the deploy method in HANDOVER.md "How to make changes".
Cutover: change DNS, watch propagation, re-run the form test and the secure skill's header gate against the live domain, check Search Console for errors over the following days.

Update HANDOVER.md: fill the "Launch record" section (cutover date, sign-off, rollback window end).

## Point 4. Handover pack and close (after launch, before retro)
- GitHub: the repo already lives in the client's organisation (the default); the owner leaves the organisation, or is lowered to a read-only collaborator if a care plan keeps them. If the repo was the recorded exception on the owner's account, transfer it to the client's organisation now, then reconnect the hosting project to the transferred repo, since deploy connections can break on transfer. Confirm one deploy from the repo's final home.
- Before the repo leaves the owner's hands, check its full history once more: `git log --all --format='%an <%ae>'` shows only the neutral author, and no commit ever contained a factory note (`git log --all --name-only --format= | sort -u`).
- Remove the factory's access to every account unless a care plan keeps it; list what is kept and why.
- Deliver the pack: OWNERSHIP.md (final), the licence register, "How to update your site" (tier B and up: one page per task in the docs/ADMIN.md task list, written from that list), how to reach the lead inbox and how long leads are kept, "Getting found" (the client's own search tasks), "Customer accounts" (tier C+), who to call, the backup and restore steps, the rollback plan, and the list of what the client must do yearly (domain renewal, hosting plan, licences).
- Acceptance: the client confirms in writing that they can log in to every account in OWNERSHIP.md without the factory. That confirmation is the end of the build.
- Care plan: offer the post-launch plan from references/care-plan.md and record the client's answer. Framework security releases are a known recurring cost; the client must know who patches. Whoever holds the plan does the 28-day check in HANDOVER.md "Keeping it safe and running" (real-user Core Web Vitals and Search Console, from the optimize skill's [references/measurement.md](../optimize/references/measurement.md) section 7), then the monthly search review from the search skill's Part 5 (`docs/search/review-template.md`). If the client declines the plan, HANDOVER.md says the review is theirs to run and links the template.

HANDOVER.md, brought fully up to date, is the handover pack: export it as a PDF for the client and keep the markdown in the repo. Record the acceptance in its "Launch record".

## The owner's own tasks
The factory never does these: they need the owner's or the client's accounts, money or words. Show this list at intake and carry each open item in BRIEF.md "Still owed by the owner".
1. **Intake:** create OWNERSHIP.md and HANDOVER.md at intake with every unknown TO CONFIRM; the questions themselves are asked in the intake's round 2 (new-site "Round 2", at the Build STOP, once the owner has seen the site). Collect the client's legal business name, the account owner's name and email, the domain registrar, and existing hosting, email sending, booking and analytics. Ask the client to create a free GitHub organisation in the business's name and invite the owner.
2. **Before build:** get the client's answers on anything marked TO CONFIRM (facts, conflicts, photos, booking widget code). Approve each STOP in the session.
3. **Before the first push:** approve it in the session (with the optional push gate on, by the exact words "push approved"). Nothing is uploaded before that.
4. **Before launch:** have the client create hosting on a commercial plan, the form service, analytics, Search Console and Bing Webmaster in their own name, and add the owner as a member. Set the security headers at the host (secure gate 10). Get the client's written sign-off on the copy and the final site.
5. **At launch:** have the client (or the owner, with delegated DNS access) change the DNS. Keep the old site running until the redirects are live.
6. **At handover:** confirm the client can log in to every account in OWNERSHIP.md without the owner, then leave the client's GitHub organisation and every other client account, unless a care plan keeps the owner on. Record the client's written acceptance in HANDOVER.md.

## Templates
- [templates/OWNERSHIP.md](templates/OWNERSHIP.md) with columns: item, kind (domain, DNS, hosting, repo, database, email sending, forms, booking, analytics, search console, business profile, component licence, font licence, imagery licence, API key, other), owner, access list, transfers at handover (yes, no, decision needed), renewal date, cost, evidence.
- [templates/handover-pack.md](templates/handover-pack.md) with the section headings above.
- [templates/HANDOVER.md](templates/HANDOVER.md), the client-facing document, written in plain words.
- [references/care-plan.md](references/care-plan.md), the post-launch plan to offer at point 4.
