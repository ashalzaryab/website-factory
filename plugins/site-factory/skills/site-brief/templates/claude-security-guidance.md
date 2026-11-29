# Security rules for <site name>

Read by Anthropic's security-guidance plugin on every diff review (copy to the site as `.claude/claude-security-guidance.md`, committed). Its contents are sent with each review, so never put a secret, key, password or customer name here. Keep it short: the plugin's prompt budget is 8 KB.

## Threat model in plain words
- Who visits: <for example homeowners looking for a plumber; the owner and one staff member log in>.
- What data exists: <none / contact form submissions / bookings / customer accounts / payments through a hosted checkout>.
- Worst realistic outcome: <for example a stranger reads every lead; spam fills the client's CRM; the site serves malware>.
- Tier: A / B / C / C+ (from BRIEF.md).

## Secure gates that apply (from the secure skill)
Always: 1 framework patched, 2 dependencies audited, 3 install scripts controlled, 4 dependency freshness, 5 secrets, 10 security headers, 13 third-party code, 14 failure behaviour, 16 hosting and accounts.
If any form, login or stored data: 6 auth on every server entry point, 7 logged-out and cross-user probes, 8 input and payload limits, 9 rate limiting and bot control, 11 no open redirects or SSRF, 12 untrusted files, 15 database rules, 17 logging.
Only when they apply: 18 model-backed chat, 19 customer accounts (tier C+), 20 admin permission matrix (tiers B, C, C+).

## Rules for this codebase
- Every `"use server"` export and every `route.ts` handler checks the session and record ownership inside the function. Middleware or a page-level check does not count.
- No `NEXT_PUBLIC_` variable holds a key or secret.
- Remote images and SVGs only from hosts listed in `next.config` `images.remotePatterns`; never pass a user-supplied URL to the image optimiser or `next/og`.
- Every form validates type, length and format on the server with a schema, verifies the bot check on the server, and is rate limited.
- No `dangerouslySetInnerHTML` with content a visitor or the client can edit.
- <add rules specific to this site's stack: the database, the CMS, the email provider>
