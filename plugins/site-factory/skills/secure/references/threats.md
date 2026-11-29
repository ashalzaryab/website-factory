# What actually breaks in sites like these

Read before running the secure skill. Every entry has a source and a date, because this list goes stale fast. Update it through retro (factory/lessons/threats.md) when a new advisory or study lands.

## The framework itself (highest urgency)
Next.js has shipped a run of security releases in 2026, several of them critical:
- May 2026 (16.2.5): three middleware or proxy auth bypasses and an XSS with CSP nonces.
- July 2026 (16.2.11): nine fixes, including SSRF in rewrites, redirects and Server Actions on custom servers, another middleware bypass (Turbopack with a single locale), Server Action denial of service, unbounded Edge payloads, and disclosure of Server Action endpoint IDs to unauthenticated users.
- August 2026 (16.3.3): critical unauthenticated remote code execution on Windows-hosted servers for apps mixing Pages Router and App Router.
- September 2026 (16.3.6): critical RCE in `next/og` ImageResponse with attacker-controlled SVG values.
- October 2026: two critical unauthenticated RCEs (`use cache` functions, and SVG image optimisation through sharp) plus a high-severity Server Action DoS.
- November 2026 (16.4.5): seven fixes (one high, six moderate) in `use cache` and Cache Components, Edge cookie handling, SVG image optimisation and self-hosted response forwarding. Then on 2026-11-10 a critical unauthenticated RCE in React Server Components (GHSA-xqc2-xf4c-x3h3, CVE-2026-126187, fixed in React 19.3.1, 19.2.9, 19.1.10, 19.0.9). Next.js vendors its own compiled React, so npm overrides cannot patch it; until a stable Next release bundles the fix, a site is exposed whenever a Next.js server runs. Checked against the GitHub advisory database and npm on 2026-11-26.
  - Checked 2026-12-01 with `gh api /advisories/GHSA-xqc2-xf4c-x3h3`: published 2026-11-10, critical; vulnerable packages are react-server-dom-webpack, -turbopack and -parcel; first patched 19.0.9, 19.1.10, 19.2.9, 19.3.1 (npm publish dates: 19.3.1 and 19.2.9 on 2026-10-14, so the fixes shipped before the advisory was published). The app's own floor is react and react-dom 19.3.1 (build-site 03-setup.md pins it).
  - Stable Next 16.4.6 (npm, 2026-11-09) vendors React `19.3.0-canary-278794d7-20261002`. The main-branch fix commit is 0c9913ae (`[Flight] Improve transport protocol`, from the advisory's references); `gh api repos/react/react/compare/0c9913ae...278794d7` prints `behind`, so 16.4.6 lacks the fix. Next 16.5.0-rc.1 (pre-release, 2026-11-30) vendors `19.3.0-canary-89d7b2b4-20261123`, which prints `ahead` (carries it). Semver alone misses this: a 19.3.0 canary sorts below 19.3.0, outside the advisory's ranges. So every server-rendered site is gate 1 `BLOCKED-UPSTREAM` until a stable Next carries the fix (secure SKILL.md "When no patched release exists").

**Pins follow this file.** When an entry here raises a minimum version (of next, react, react-dom or any pinned package), build-site references/03-setup.md's pins are raised in the same change, so a new scaffold never starts below the floor.
Earlier: the 2025 middleware bypass (CVE-2025-29927) and the CVSS 10 "React2Shell" RCE in React Server Components.

Lessons: patch level is a release gate, not a maintenance item. Never rely on middleware alone for auth. Keep untrusted SVGs away from image routes. Bound Server Action payloads. A tier A site with no server features can use a static export (`output: "export"`): nothing server-side runs, so most of the advisories above cannot reach it, and security headers then move to the host.

Sources: Next.js security changelogs and the July 2026 release notes as summarised by Netlify, SentinelOne and others; MakerKit and TurboStarter guides (2026; no links kept).

## What audits of agent-built apps find
- A study of 1,186 vulnerabilities across 200 deployed vibe-coded apps: 91% had at least one, broken access control in 64%, injection in 54%, authentication failures in 52%. The leading root cause (55%) was "hidden security rules": protections nobody asked for, so the agent never built them (arXiv 2606.23130, 2026).
- A scan of about 31,000 deployed apps: 99% had at least one finding, nearly all missing browser security headers; 57% of reachable Supabase-backed apps let a stranger read at least one table without logging in; about 1 in 23 shipped a secret key in public code (reeve.page, 2026; no link kept).
- 35 hands-on audits: a logged-in user could read or change another user's data by editing an ID in 18, database rules open to every authenticated user in 16, no rate limiting on login or payment endpoints in 19, no automated tests in 23 (Entalogics, September 2026; no link kept).
- Another dataset: no rate limiting on auth endpoints in 68% of apps, missing security headers in 84% (LaunchReadyCode, June 2026; no link kept).
- Xint analysis of vibe-coded apps: 434 exploitable flaws, with missing rate limiting and DoS controls the most common, then authorization and secrets exposure (SecurityWeek, July 2026; no link kept).
- Veracode: about 45% of AI-generated code samples contain an OWASP Top 10 weakness, a rate that has stayed flat across model generations (2025, updated 2026; no link kept).

Lesson: the failures are systematic and predictable, which means a fixed gate list catches most of them.

## Supply chain (the 2026 wave)
- axios, March 2026: maintainer's npm account hijacked, two malicious versions published with a dependency whose only job was a postinstall script delivering a remote access trojan. Live for hours on a package with over 100 million weekly downloads.
- May 2026: one compromised maintainer account pushed about 639 malicious versions across 323 packages in roughly an hour ("Mini Shai-Hulud"), a worm that steals npm and GitHub tokens and republishes itself.
- June 2026: 140+ packages in the mastra scope compromised; semver ranges like ^1.11.21 resolved straight to the poisoned release. Also 32 packages under a Red Hat namespace via a compromised employee GitHub account, bypassing code review.
- August 2026: keyv, flat-cache, file-entry-cache and related packages (hundreds of millions of weekly downloads) compromised through the maintainer's GitHub account.
- Dependency-confusion packages with version 100.100.100 and obfuscated postinstall stagers profiling developer machines (Microsoft, May 2026; no link kept).

Lessons: `ignore-scripts=true` by default; exact pins; `npm ci` from a committed lockfile; a cooling-off window before adopting a fresh release; Dependabot without auto-merge; secrets never on the dev machine's shell environment where a postinstall can read them.

Sources: Trend Micro, Microsoft Threat Intelligence, Unit 42, Aikido, Phoenix Security (2026; no links kept).

## OWASP Top 10:2025 (the standard list)
A01 Broken Access Control (now includes SSRF), A02 Security Misconfiguration, A03 Software Supply Chain Failures, A04 Cryptographic Failures, A05 Injection, A06 Insecure Design, A07 Authentication Failures, A08 Software or Data Integrity Failures, A09 Security Logging and Alerting Failures, A10 Mishandling of Exceptional Conditions (new). The top three match exactly what the audits above find.

## Server route checklist
Every hand-written route or server action that takes visitor input is checked against each line, by the security-reviewer agent and by gates 8 and 9 with a scripted probe. Each one is a gap that routes often still have even with a rate limit and a bot check in place.
- **Client IP.** Never trust the first `X-Forwarded-For` value: the visitor writes it, so rotating it defeats a per-IP limit. Use the client IP header the host itself sets and documents (name it, and the doc it came from, in a comment), or the right-most `X-Forwarded-For` hop added by a proxy you trust. Probe: a burst with a different `X-Forwarded-For` on every request still hits 429.
- **Daily or global caps count only valid requests.** Requests that fail validation, the bot check or the rate limit never count toward a cap that switches a feature off, or one script can disable it for every visitor. Probe: a few hundred junk requests, then one valid request still succeeds.
- **In-memory rate maps are swept.** Expired entries are deleted on a timer or on each write, so memory cannot grow without bound under rotating addresses.
- **Body size is capped in bytes while reading.** Stop reading and return 413 past the cap even when there is no `Content-Length` (chunked transfer); checking the header alone is not enough. Probe: a chunked body over the cap gets 413.
- **The bot check fails closed.** When the bot-check secret is unset or verification errors, the route refuses (and logs it); it never accepts unchecked submissions. Probe: run with the secret unset and expect a refusal.
- **Client limits equal server limits.** Every cap the server enforces (item count, field length, message count, file size) is the same number in the client UI, ideally from one shared constant, so a real visitor never builds something the server will reject. Check: grep both sides for each limit and compare.
- **Error messages are true and specific.** Each failure (rate limit, failed bot check, validation, server error) shows its own plain message saying what happened and what to do next (for example call the business), never a guess such as "we are very busy" on a 429, and never a generic "something went wrong" where the cause is known.

## Small-business specifics
- Most attacks are automated and opportunistic. A small site with an unpatched framework or an open form is hit by bots, not by someone targeting the business.
- Form spam and bot traffic are a revenue problem as well as a security one: they fill the client's CRM and trigger automations. Rate limits and a server-verified bot check on every public form.
- Headers (CSP, HSTS, nosniff, referrer policy, frame protection) are near-zero-risk to turn on and are the single most common missing control.
- Two-factor on every account that controls the site (hosting, domain, database, GitHub). One phished maintainer account was the entry point for most of the 2026 supply-chain incidents.

## What this list does not cover
- Physical, email and social-engineering attacks on the client's staff.
- Payment card handling: never build it; use a hosted checkout and let the provider carry the compliance.
- Anything requiring a penetration test. For health, payment or identity data, a paid human review is required before launch and this skill is not a substitute.
