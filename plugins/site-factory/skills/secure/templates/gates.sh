#!/bin/bash
# gates.sh: the secure skill's gates 1 to 18 for one site, one line per gate. Gates 19 (customer accounts)
# and 20 (admin permission matrix) run through scripts/accounts-gate.mjs and are recorded beside this output.
# What: prints "gate | STATUS | evidence" per gate, STATUS one of PASS, PASS-WITH-EXCEPTION, FAIL, N/A, OWED,
#   SKIPPED, BLOCKED-UPSTREAM (gate 1 only, secure SKILL.md "When no patched release exists"). Gate 5 (secrets) is complete: trufflehog over the git history and the working tree with
#   --results=verified,unknown,unverified, and the scanner's own "finished scanning" line must show chunks above 0,
#   so a scanner that failed to run can never read as 0 findings. Every other gate is a TODO that prints SKIPPED
#   until the site fills in its command: an unfilled copy can never print a clean run.
# When: the build step "Secure", before every release and after any dependency change. Copy to the site as
#   scripts/security/gates.sh and replace each TODO with the site's own check (keep the say line format).
# Inputs: bash scripts/security/gates.sh [site dir, default: two folders above this script]
#   env TRUFFLEHOG (scanner binary, default trufflehog on PATH).
# Returns: one line per gate and a summary; exit 0 only when no gate is FAIL, SKIPPED or BLOCKED-UPSTREAM, exit 1 otherwise,
#   exit 2 when the site dir cannot be entered. With any gate OWED the last line reads "CLEAN FOR COPY SIGN-OFF AND
#   OPTIMISE, NOT FOR LAUNCH" (still exit 0): Launch needs every OWED gate closed on a full rerun.
# DO NOT USE FOR: running under zsh (globs and word splitting differ: always bash), or as proof by itself (paste
#   each command's output into the report, as the secure skill asks).
set -u
cd "${1:-$(dirname "$0")/../..}" || { echo "cannot enter site dir"; exit 2; }
TRUFFLEHOG="${TRUFFLEHOG:-trufflehog}"
fail=0; skipped=0; blocked=0; owed=0
# say always returns 0: `check && say PASS || say FAIL` must never fall through to FAIL after a PASS.
say() {
  echo "$1 | $2 | $3"
  case "$2" in FAIL) fail=$((fail + 1));; SKIPPED) skipped=$((skipped + 1));; BLOCKED-UPSTREAM) blocked=$((blocked + 1));; OWED) owed=$((owed + 1));; esac
  return 0
}
todo() { say "$1" SKIPPED "TODO: $2"; }

# trufflehog <source> <args...>: sets TH_FOUND (findings) and TH_CHUNKS (chunks scanned, from the scanner's own
# completion line). TH_CHUNKS stays empty when the scanner did not finish, which the caller must treat as FAIL.
scan() {
  local out err
  out=$(mktemp); err=$(mktemp)
  # --no-verification: the scanner does not send what it finds to the vendors' APIs to test it (a client's secret
  # never leaves the machine). Every finding is therefore unverified and each one is read by a person.
  "$TRUFFLEHOG" "$@" --no-update --no-verification --json --results=verified,unknown,unverified >"$out" 2>"$err"
  TH_FOUND=$(grep -c '"SourceMetadata"' "$out")
  TH_CHUNKS=$(grep '"finished scanning"' "$err" | tail -1 | sed -n 's/.*"chunks":\([0-9]*\).*/\1/p')
  rm -f "$out" "$err"
  return 0
}

# 1 Framework patched. TODO: check every open advisory (secure SKILL.md gate 1) against (a) npm ls next react react-dom,
#   (b) the React Next vendors, judged by commit when it is a canary (gh api repos/react/react/compare/<fix>...<commit>):
#   grep -rhoE '19\.[0-9]+\.[0-9]+(-canary-[0-9a-f]+-[0-9]{8})?' node_modules/next/dist/compiled/{react,react-dom,react-server-dom-webpack,react-server-dom-turbopack} | sort | uniq -c
#   and (c) on a static export the React version in out/_next/static/chunks. No patched stable release: PASS-WITH-EXCEPTION
#   for a static export, BLOCKED-UPSTREAM with the advisory id and date checked for a site that runs a Next server.
#   Canary builds verified to contain the main-branch fix commit, one per line: "<canary commit>|<advisory id>|<compare
#   result, e.g. ahead by 79>|<date>". A vendored canary not listed here is unverified. On a pre-release Next, a listed
#   canary is PASS-WITH-EXCEPTION ("move to the stable release" owed), never PASS.
VERIFIED_CANARIES=""  # TODO: e.g. "89d7b2b4|GHSA-xqc2-xf4c-x3h3|ahead by 79 of 0c9913ae|2026-12-01"
todo 1 "advisories against the app's React, Next's vendored React (by commit for a canary) and out/ chunks"
# 2 Dependencies audited. TODO: npm audit --audit-level=high; judge each high or critical finding in context.
todo 2 "npm audit --audit-level=high"
# 3 Install scripts controlled. TODO: .npmrc ignore-scripts=true, lockfile committed, no unreviewed "hasInstallScript".
todo 3 ".npmrc ignore-scripts, lockfile, install scripts reviewed"
# 4 Dependency freshness. TODO: exact pins in dependencies; package.json changes in the last 48 h checked.
todo 4 "exact pins and the 48 hour freshness window"

# 5 Secrets: history and tree scans, NEXT_PUBLIC_ keys, .env ignored, key patterns in the built bundle.
if ! command -v "$TRUFFLEHOG" >/dev/null 2>&1; then
  say 5 FAIL "scanner not found ($TRUFFLEHOG): 0 findings from a scanner that did not run is not a pass"
else
  # History cannot be checked by content, so generated Lighthouse reports are excluded by name there: lhci's own
  # folder, and reports kept in docs named lh-*.json / lh-*.html (verify and optimise save them under that name).
  scan git "file://$PWD" --exclude-paths=<(printf '(^|/)\\.lighthouseci/\n(^|/)docs/.*/lhr?-[^/]*\\.(json|html)$\n'); g_found=$TH_FOUND; g_chunks=${TH_CHUNKS:-}
  # Generated Lighthouse reports are excluded: they embed base64 screenshots that trufflehog's detectors match. Only lhci's own output
  # folder and files Lighthouse itself wrote (they carry "lighthouseVersion") are excluded, by exact path, so source
  # and config (lighthouserc.js, any hand-written JSON) are still scanned. Only files named lh-* or lhr-* qualify, so a
  # stray "lighthouseVersion" string cannot hide another file from the scan. The history scan excludes only the same reports, by name.
  lhx=$(grep -rlE --include='*.json' --include='*.html' '"lighthouseVersion"' . --exclude-dir=node_modules --exclude-dir=.next --exclude-dir=.git --exclude-dir=.lighthouseci 2>/dev/null | sed -e 's|^\./||' | grep -E '(^|/)lhr?-[^/]*\.(json|html)$' | sed -e 's/[][\.*^$()+?{}|]/\\&/g' -e 's/^/^/' -e 's/$/$/')
  scan filesystem . --exclude-paths=<(printf 'node_modules/\n\\.next/\n\\.git/\n\\.lighthouseci/\n'; [ -n "$lhx" ] && printf '%s\n' "$lhx"); f_found=$TH_FOUND; f_chunks=${TH_CHUNKS:-}
  # The Turnstile site key is public by design (chat-gate.mjs and banned-check.mjs allow it too); any other such name fails.
  np=$(grep -rhoE 'NEXT_PUBLIC_[A-Z0-9_]*(KEY|SECRET|TOKEN)[A-Z0-9_]*' --include='*.ts' --include='*.tsx' --include='*.js' --include='*.mjs' --exclude-dir=node_modules --exclude-dir=.next --exclude-dir=out . 2>/dev/null | sort -u | grep -vxc 'NEXT_PUBLIC_TURNSTILE_SITE_KEY' || true); np=${np:-0}
  # git decides: a line like .env.example or .envrc does not ignore .env.
  ge=0; git check-ignore -q .env 2>/dev/null && ge=1
  # The client bundle: out/ on a static export, .next/static on a server-rendered site.
  bd=""; for d in out .next/static; do [ -d "$d" ] && bd="$bd $d"; done
  kb=0; [ -n "$bd" ] && kb=$(grep -rElo '(sk_live|sk_test|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{20}|xox[bp]-|sk-(proj|ant)-[A-Za-z0-9_-]{10,}|AIza[0-9A-Za-z_-]{30}|-----BEGIN)' $bd | wc -l | tr -d ' ')
  ev="trufflehog git: $g_found findings over ${g_chunks:-NO} chunks; tree: $f_found findings over ${f_chunks:-NO} chunks; NEXT_PUBLIC_ key names other than the Turnstile site key $np; .env in .gitignore $ge; key patterns in${bd:- (no build output)} $kb"
  if [ -z "$g_chunks" ] || [ -z "$f_chunks" ] || [ "$g_chunks" = 0 ] || [ "$f_chunks" = 0 ]; then say 5 FAIL "scanner did not finish or scanned nothing ($ev)"
  elif [ "$g_found" != 0 ] || [ "$f_found" != 0 ] || [ "$np" != 0 ] || [ "$ge" -lt 1 ] || [ "$kb" != 0 ]; then say 5 FAIL "$ev (read each finding: unverified ones may be false positives, record the judgment)"
  elif [ -z "$bd" ]; then say 5 SKIPPED "no build output (out/ or .next/static): run the production build first ($ev)"
  else say 5 PASS "$ev"; fi
fi

# 6 Every server entry point checks auth. TODO: list "use server" exports, route handlers and middleware or proxy
#   matchers; FAIL any data-touching one without an auth and ownership check inside it. N/A only with 0 of each.
todo 6 "server entry points list and auth check per entry"
# 7 Logged-out and cross-user probes. TODO: scripted requests with no session and as user A on user B's records.
todo 7 "logged-out and cross-user probes"
# 8 Input and payload limits. TODO: schema validation; oversized and malformed bodies rejected.
todo 8 "input validation and body size limits"
# 9 Rate limiting and bot control. TODO: a scripted burst hits the limit; bot-check token verified on the server.
todo 9 "rate limit burst and bot check"
# 10 Security headers. TODO: curl -sI the live host; a static export with no host yet is OWED (BRIEF.md Still owed).
todo 10 "security headers on the live host"
# 11 No open redirects or SSRF. TODO: list redirects, rewrites and server fetches built from user input.
todo 11 "redirects, rewrites and server fetches from user input"
# 12 Untrusted files. TODO: remote SVGs, uploads and next/og inputs restricted or converted.
todo 12 "untrusted files and image optimiser inputs"
# 13 Third-party code. Sinks, new-tab links and third-party script tags are counted here; the outbound hosts are the site's.
#   The one allowed sink is optimize's JSON-LD helper (seo-technical.md section 7): in lib/seo/schema.ts(x), only a line
#   that is dangerouslySetInnerHTML={{ __html: JSON.stringify(<name>).replace(/</g, "\\u003c") }} with nothing else that
#   could be a sink on it (keep it on one line). It is the site's own data and the < escape blocks a </script> break-out.
#   Any other sink line, in that file or elsewhere, counts.
sinks=$(grep -rnE 'dangerouslySetInnerHTML|eval\(|new Function\(|\.innerHTML\s*=' app components lib src 2>/dev/null \
  | grep -vE '^(src/)?lib/seo/schema\.tsx?:[0-9]+:[^;(.]*dangerouslySetInnerHTML=\{\{ __html: JSON\.stringify\([A-Za-z_][A-Za-z0-9_]*\)\.replace\(/</g, "\\\\u003c"\) \}\}[[:space:]/>;)]*$' | wc -l | tr -d ' ')
# Whole tags, across lines (formatted JSX puts rel= and integrity= on their own lines), any quote style, <Script> too.
f13=$(find app components src -type f \( -name '*.tsx' -o -name '*.jsx' -o -name '*.ts' -o -name '*.js' -o -name '*.mdx' -o -name '*.html' \) 2>/dev/null)
blank=0; nosri=0
if [ -n "$f13" ]; then
  blank=$(find app components src -type f \( -name '*.tsx' -o -name '*.jsx' -o -name '*.ts' -o -name '*.js' -o -name '*.mdx' -o -name '*.html' \) -print0 2>/dev/null | xargs -0 perl -0777 -ne 'while (/<(?:a|Link)\b(?:=>|[^>])*?\btarget=\{?["\x27]_blank["\x27]\}?[^>]*>/gs) { $n++ unless $& =~ /\brel=\{?["\x27](?=[^"\x27]*noopener)(?=[^"\x27]*noreferrer)/s } END { print $n+0 }')
  nosri=$(find app components src -type f \( -name '*.tsx' -o -name '*.jsx' -o -name '*.ts' -o -name '*.js' -o -name '*.mdx' -o -name '*.html' \) -print0 2>/dev/null | xargs -0 perl -0777 -ne 'while (/<script\b[^>]*?\bsrc=\{?["\x27]https?:\/\/[^>]*>/gsi) { $n++ unless $& =~ /\bintegrity=/s } END { print $n+0 }')
fi
HOSTS13="TODO"  # TODO: outbound hosts from the verify network log, each named with why it is there (or "none").
ev13="unsafe sinks $sinks, new-tab links without noopener noreferrer $blank, third-party script tags without integrity $nosri; outbound hosts: $HOSTS13"
if [ "$sinks" != 0 ] || [ "$blank" != 0 ] || [ "$nosri" != 0 ]; then say 13 FAIL "$ev13"
elif [ "$HOSTS13" = TODO ]; then say 13 SKIPPED "TODO: list the outbound hosts ($ev13)"
else say 13 PASS "$ev13"; fi
# 14 Failure behaviour. TODO: a forced error shows no stack trace, query or admin data; error tracking on.
todo 14 "failure pages and error tracking"
# 15 Database rules. TODO: row-level security, Security Advisor, public-key query returns nothing; N/A with no database.
todo 15 "database rules"
# 16 Hosting and accounts. TODO: commercial plan, two-factor confirmed by the owner, backups and a restore drill; OWNERSHIP.md.
todo 16 "hosting plan, two-factor, backups"
# 17 Logging. TODO: auth failures, rate-limit hits and server errors logged where a human sees them.
todo 17 "logging of auth failures, rate limits and errors"
# 18 Model-backed chat. N/A without build-site chat-and-mascot.md PART C. TODO: run
#    node <plugin>/skills/secure/scripts/chat-gate.mjs "$PWD" <preview url> --phone "<number>" and say PASS on exit 0.
todo 18 "model-backed chat gate (or N/A when the site has no chatbot)"

echo "fails: $fail, skipped: $skipped, blocked upstream: $blocked, owed: $owed"
if [ "$fail" -gt 0 ] || [ "$skipped" -gt 0 ] || [ "$blocked" -gt 0 ]; then echo "NOT CLEAN: release is blocked while any gate is FAIL, SKIPPED or BLOCKED-UPSTREAM"; exit 1; fi
if [ "$owed" -gt 0 ]; then echo "CLEAN FOR COPY SIGN-OFF AND OPTIMISE, NOT FOR LAUNCH: $owed gate(s) owed"; exit 0; fi
echo "CLEAN"; exit 0
