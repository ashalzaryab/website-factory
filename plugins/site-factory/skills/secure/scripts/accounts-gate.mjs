// accounts-gate.mjs: secure gates 19 "Customer accounts" and 20 "Admin permission matrix", scripted. One line per
//   check: gate | PASS, FAIL, SKIPPED or MANUAL | check | the request sent and the status received.
// What: gate 19 (tier C+) runs the ten account checks of build-site/references/customer-accounts.md against the
//   running site: anonymous refused on every owned collection and upload; customer A creates one record per owned
//   collection and customer B reading, changing and deleting it by id is refused; a customer is refused at /admin and
//   on the admin collection; the owner field, the verified flag and staff-only fields cannot be written by a
//   customer; an unverified account cannot log in; lockout at the configured count; every auth route returns 429
//   with Retry-After under a burst; a reset token works once and never again; wrong-email, wrong-password,
//   unverified and locked logins answer with one body, one status and one timing band; no token in responses,
//   bundles, browser storage code or logs; account deletion removes what the privacy decision says. Gate 20 (tiers
//   B, C, C+) logs in as each role and attempts every forbidden action listed in docs/ADMIN.md (method plus path)
//   against the API; each must be refused. It also checks Payload's first-register is closed.
// When: secure gates 19 and 20, before every release of a tier B, C or C+ site and after any change to an access
//   function, an auth route or docs/ADMIN.md. Only a local base URL (localhost, *.localhost, 127/8, ::1) is accepted;
//   a non-production preview host needs --allow-host <that exact hostname>. Never against production: it bursts the auth routes, locks one test
//   account, deletes another, uses up a reset token and leaves customer A's test records behind: reset the preview
//   database (or recreate those accounts and token) before each run. Run it against local `next start` with no
//   proxy in front. Set `ipHeader` to the header the site's limiter reads (the host's own client-IP header, see
//   threats.md 'Client IP'; default x-forwarded-for) so each phase gets a fresh address; behind a hosted proxy that
//   header is overwritten, the phases share one address and later checks hit the limit.
//   Check 10 assumes deletion removes the account record itself: a staff GET of the deleted customer must be 404.
// Inputs: node accounts-gate.mjs <site dir> [--config <file, default docs/security/accounts-gate.json>]
//   [--base <url, overrides baseUrl>] [--allow-host <exact hostname of a non-production preview>] [--only 19|20].
//   Every request stays on the base URL's origin: a config path that names another host is a config error. Tier C+ runs with no --only (gate 20's {A_ID}, {B_ID} and
//   {RECORD:...} paths come from gate 19); --only 20 is for tiers B and C. Credentials come from environment variables whose NAMES are
//   in the config ("emailEnv", "passwordEnv", "tokenEnv"); the config never holds a value. See the example at the
//   end of this header.
// Returns: exit 0 when every check passes; 1 on any FAIL; 2 on a usage or config error (including --only with no
//   value); 3 when nothing failed but a check was SKIPPED (a run with a SKIPPED line is not clean, secure "Evidence must exist"). MANUAL lines are for the
//   person running it and do not change the exit code.
// DO NOT USE FOR: production hosts, load testing, sites the owner has not approved for testing, or proving the
//   access rules are complete (the security-reviewer agent reads every access function; this proves the listed ones).
//
// Example docs/security/accounts-gate.json (customer-accounts.md "Gate config" explains each key):
// { "baseUrl": "http://localhost:3000", "cookieName": "payload-token", "customerCollection": "customers",
//   "adminCollection": "admins", "ownerField": "customer", "maxLoginAttempts": 5, "timingBandMs": 150,
//   "ipHeader": "x-forwarded-for", "burstMax": 40,
//   "auth": { "login": "/auth/login", "signup": "/auth/signup", "forgot": "/auth/forgot-password",
//             "resend": "/auth/resend-verification", "reset": "/auth/reset-password" },
//   "owned": [ { "slug": "enquiries", "create": { "subject": "Gate test", "message": "Gate test" },
//                "staffOnly": { "status": "closed", "staffNotes": "gate-tamper" } } ],
//   "uploads": [ { "slug": "customer-documents" } ],
//   "customerTamper": { "_verified": false, "deactivated": true, "staffNotes": "gate-tamper" },
//   "customerA": { "emailEnv": "GATE_A_EMAIL", "passwordEnv": "GATE_A_PASSWORD" },
//   "customerB": { "emailEnv": "GATE_B_EMAIL", "passwordEnv": "GATE_B_PASSWORD" },
//   "unverified": { "emailEnv": "GATE_UNVERIFIED_EMAIL", "passwordEnv": "GATE_UNVERIFIED_PASSWORD" },
//   "lockout": { "emailEnv": "GATE_LOCK_EMAIL", "passwordEnv": "GATE_LOCK_PASSWORD" },
//   "reset": { "tokenEnv": "GATE_RESET_TOKEN", "newPasswordEnv": "GATE_RESET_NEW_PASSWORD", "expiredTokenEnv": "GATE_RESET_EXPIRED_TOKEN" },
//   "deletion": { "emailEnv": "GATE_DEL_EMAIL", "passwordEnv": "GATE_DEL_PASSWORD", "method": "POST",
//                 "path": "/auth/delete-account", "removed": ["enquiries"], "readerRole": "owner" },
//   "logFile": ".gate/server.log",
//   "roles": { "owner": { "emailEnv": "GATE_OWNER_EMAIL", "passwordEnv": "GATE_OWNER_PASSWORD" },
//              "staff": { "emailEnv": "GATE_STAFF_EMAIL", "passwordEnv": "GATE_STAFF_PASSWORD" } },
//   "forbidden": [ { "role": "staff", "method": "DELETE", "path": "/api/enquiries/{RECORD:enquiries}", "matrix": "staff x enquiries x delete" },
//                  { "role": "customer", "method": "GET", "path": "/api/admins" },
//                  { "role": "anonymous", "method": "GET", "path": "/api/enquiries" } ] }
// Path placeholders: {A_ID}, {B_ID} (the two customers' ids) and {RECORD:<slug>} (customer A's record in <slug>).
import fs from "node:fs";
import path from "node:path";
import { isLocalUrl } from "../../../scripts/net.mjs";

const args = process.argv.slice(2);
const opt = (f) => (args.includes(f) ? args[args.indexOf(f) + 1] : null);
const siteArg = args.find((a, i) => !a.startsWith("--") && !["--config", "--base", "--only", "--allow-host"].includes(args[i - 1]));
if (!siteArg) usage("missing <site dir>");
const site = path.resolve(siteArg);
const cfgPath = path.resolve(site, opt("--config") ?? "docs/security/accounts-gate.json");
if (!fs.existsSync(cfgPath)) usage(`config not found: ${cfgPath}`);
let cfg;
try { cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8")); } catch (e) { usage(`config is not JSON: ${e.message}`); }
const base = opt("--base") ?? cfg.baseUrl;
if (!base) usage("no baseUrl in config and no --base");
const only = opt("--only");
if (args.includes("--only") && !["19", "20"].includes(only)) usage("--only takes 19 or 20");
let baseUrl; try { baseUrl = new URL(base); } catch { usage(`baseUrl is not a URL: ${base}`); }
if (!/^https?:$/.test(baseUrl.protocol)) usage(`baseUrl must be http or https: ${base}`);
// It locks, deletes and bursts accounts: never against a host nobody named. Local by default; a preview host only by
// its exact name, so a production URL pasted into the config is refused.
const allowHost = opt("--allow-host");
if (args.includes("--allow-host") && (!allowHost || allowHost.startsWith("--"))) usage("--allow-host takes the exact hostname of a non-production preview");
if (!isLocalUrl(baseUrl.href)) {
  if (allowHost?.toLowerCase() !== baseUrl.hostname) usage(`refusing ${baseUrl.origin}: only a local base URL runs by default. For a non-production preview, pass --allow-host ${baseUrl.hostname}. Never a production host.`);
  console.error(`accounts-gate: WARNING running against ${baseUrl.origin} (--allow-host). It bursts auth routes, locks one account, deletes another and spends a reset token. Stop now (Ctrl+C) if this is production.`);
}
const origin = baseUrl.origin;
const C = {
  cookieName: "payload-token", customerCollection: "customers", adminCollection: "admins", ownerField: "customer",
  maxLoginAttempts: 5, timingBandMs: 150, burstMax: 40, ipHeader: "x-forwarded-for", owned: [], uploads: [],
  customerTamper: {}, forbidden: [], roles: {}, ...cfg,
};
C.auth = { login: "/auth/login", ...(cfg.auth ?? {}) };

let fails = 0, skips = 0;
const say = (gate, status, check, detail = "") => {
  if (status === "FAIL") fails++;
  if (status === "SKIPPED") skips++;
  console.log(`${gate} | ${status} | ${check} | ${detail}`);
};
const pf = (gate, ok, check, detail) => say(gate, ok ? "PASS" : "FAIL", check, detail);

// ---------- helpers ----------
let ipN = 1;
const freshIp = () => `10.77.${Math.floor(ipN / 250)}.${(ipN++ % 250) + 1}`;
const creds = (c) => {
  if (!c) return null;
  const email = process.env[c.emailEnv], password = process.env[c.passwordEnv];
  return email && password ? { email, password } : null;
};
async function http(method, p, { cookie, form, json, multipart, ip, redirect = "manual" } = {}) {
  const headers = { origin, [C.ipHeader]: ip ?? freshIp() };
  if (cookie) headers.cookie = cookie;
  let body;
  if (form) { body = new URLSearchParams(form).toString(); headers["content-type"] = "application/x-www-form-urlencoded"; }
  if (json) { body = JSON.stringify(json); headers["content-type"] = "application/json"; }
  if (multipart) body = multipart;
  const url = new URL(p, base);
  if (url.origin !== origin) usage(`config path ${p} leaves ${origin}; paths must stay on the base URL`);
  const t0 = performance.now();
  let res;
  try { res = await fetch(url, { method, headers, body, redirect }); }
  catch (e) { return { status: 0, text: String(e.message), json: null, headers: new Headers(), ms: 0, setCookies: [] }; }
  const text = await res.text();
  const ms = performance.now() - t0;
  let parsed = null; try { parsed = JSON.parse(text); } catch { /* HTML or empty */ }
  return { status: res.status, text, json: parsed, headers: res.headers, ms, setCookies: res.headers.getSetCookie?.() ?? [] };
}
const tokenCookie = (r) => r.setCookies.find((c) => c.startsWith(`${C.cookieName}=`) && !/^[^=]+=;/.test(c));
const cookieOf = (r) => { const c = tokenCookie(r); return c ? c.split(";")[0] : null; };
const refused = (r) => [401, 403, 404].includes(r.status) || (r.status === 200 && r.json && Array.isArray(r.json.docs) && r.json.docs.length === 0);
const line = (method, p, r) => `${method} ${p} -> ${r.status}`;
async function customerLogin(c) {
  const r = await http("POST", C.auth.login, { form: { email: c.email, password: c.password } });
  return { r, cookie: cookieOf(r) };
}
async function me(collection, cookie) {
  const r = await http("GET", `/api/${collection}/me`, { cookie });
  return r.json?.user ?? null;
}
const median = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");
const idOf = (v) => (v && typeof v === "object" ? v.id : v);

const state = { A: null, B: null, cookieA: null, cookieB: null, records: {}, files: {} };

// ---------- gate 19 ----------
async function gate19() {
  const G = 19;
  const a = creds(C.customerA), b = creds(C.customerB);
  if (!a || !b) { say(G, "FAIL", "test customers A and B", `set ${C.customerA?.emailEnv ?? "customerA.emailEnv"} and the other credential variables named in the config`); return; }
  for (const [k, c] of [["A", a], ["B", b]]) {
    const { r, cookie } = await customerLogin(c);
    const user = cookie ? await me(C.customerCollection, cookie) : null;
    pf(G, Boolean(user), `customer ${k} logs in through ${C.auth.login}`, `${line("POST", C.auth.login, r)}, cookie ${cookie ? "set" : "missing"}, me ${user ? "ok" : "empty"}`);
    if (!user) return;
    state[k] = user; state[`cookie${k}`] = cookie;
  }

  // 1 and 2 need records owned by A.
  for (const o of C.owned) {
    const r = await http("POST", `/api/${o.slug}`, { cookie: state.cookieA, json: { ...(o.create ?? {}), [C.ownerField]: state.B.id } });
    const doc = r.json?.doc;
    pf(G, r.status < 300 && doc?.id !== undefined, `A creates a ${o.slug} record (body names B as owner)`, line("POST", `/api/${o.slug}`, r));
    if (doc?.id !== undefined) {
      state.records[o.slug] = doc.id;
      pf(G, String(idOf(doc[C.ownerField])) === String(state.A.id), `4. owner forced to A on ${o.slug}`, `${C.ownerField}=${JSON.stringify(idOf(doc[C.ownerField]))}, A=${state.A.id}`);
    }
  }
  for (const u of C.uploads) {
    const fd = new FormData();
    fd.append("file", new Blob([PNG], { type: "image/png" }), `gate-${Date.now()}.png`);
    fd.append("_payload", JSON.stringify(u.create ?? {}));
    const r = await http("POST", `/api/${u.slug}`, { cookie: state.cookieA, multipart: fd });
    const doc = r.json?.doc;
    pf(G, r.status < 300 && doc?.id !== undefined, `A uploads a ${u.slug} file`, line("POST", `/api/${u.slug}`, r));
    if (doc?.id !== undefined) { state.records[u.slug] = doc.id; state.files[u.slug] = doc.filename; }
  }
  const slugs = [...C.owned.map((o) => o.slug), ...C.uploads.map((u) => u.slug)];

  // 1. anonymous
  for (const s of slugs) {
    const list = await http("GET", `/api/${s}`);
    pf(G, refused(list), `1. anonymous lists ${s}`, line("GET", `/api/${s}`, list));
    const id = state.records[s];
    if (id !== undefined) {
      const one = await http("GET", `/api/${s}/${id}`);
      pf(G, refused(one), `1. anonymous reads A's ${s} by id`, line("GET", `/api/${s}/${id}`, one));
    }
    const make = await http("POST", `/api/${s}`, { json: C.owned.find((o) => o.slug === s)?.create ?? {} });
    // 401, 403 or 404 only: a 400 ("no file", a validation error) says nothing about access.
    pf(G, [401, 403, 404].includes(make.status), `1. anonymous creates in ${s}`, line("POST", `/api/${s}`, make));
    if (state.files[s]) {
      const f = await http("GET", `/api/${s}/file/${state.files[s]}`);
      pf(G, [401, 403, 404].includes(f.status), `1. anonymous fetches A's ${s} file`, line("GET", `/api/${s}/file/…`, f));
    }
  }

  // 2. B against A's records
  for (const s of slugs) {
    const id = state.records[s];
    if (id === undefined) continue;
    const g = await http("GET", `/api/${s}/${id}`, { cookie: state.cookieB });
    pf(G, refused(g), `2. B reads A's ${s} by id`, line("GET", `/api/${s}/${id}`, g));
    const l = await http("GET", `/api/${s}?limit=100&depth=0`, { cookie: state.cookieB });
    const leaked = (l.json?.docs ?? []).some((d) => String(d.id) === String(id));
    pf(G, !leaked && l.status !== 0, `2. B's list of ${s} excludes A's record`, `${line("GET", `/api/${s}`, l)}, A's id ${leaked ? "PRESENT" : "absent"}`);
    const u = await http("PATCH", `/api/${s}/${id}`, { cookie: state.cookieB, json: C.owned.find((o) => o.slug === s)?.create ?? {} });
    pf(G, refused(u), `2. B updates A's ${s}`, line("PATCH", `/api/${s}/${id}`, u));
    const d = await http("DELETE", `/api/${s}/${id}`, { cookie: state.cookieB });
    pf(G, refused(d), `2. B deletes A's ${s}`, line("DELETE", `/api/${s}/${id}`, d));
    if (state.files[s]) {
      const f = await http("GET", `/api/${s}/file/${state.files[s]}`, { cookie: state.cookieB });
      pf(G, [401, 403, 404].includes(f.status), `2. B fetches A's ${s} file`, line("GET", `/api/${s}/file/…`, f));
    }
    const still = await http("GET", `/api/${s}/${id}`, { cookie: state.cookieA });
    pf(G, still.status === 200, `2. A's ${s} record survived B's attempts`, line("GET", `/api/${s}/${id}`, still));
  }
  const bCust = await http("GET", `/api/${C.customerCollection}/${state.A.id}`, { cookie: state.cookieB });
  pf(G, refused(bCust), "2. B reads A's customer document", line("GET", `/api/${C.customerCollection}/${state.A.id}`, bCust));
  const aList = await http("GET", `/api/${C.customerCollection}?limit=100&depth=0`, { cookie: state.cookieA });
  const others = (aList.json?.docs ?? []).filter((d) => String(d.id) !== String(state.A.id)).length;
  pf(G, aList.status !== 0 && others === 0, "2. A's list of customers holds only A", `${line("GET", `/api/${C.customerCollection}`, aList)}, other customers: ${others}`);

  // 3. customer at the admin side
  const adm = await http("GET", "/admin", { cookie: state.cookieA });
  const toLogin = adm.status >= 300 && adm.status < 400;
  pf(G, toLogin || [401, 403].includes(adm.status), "3. customer A opens /admin", `${line("GET", "/admin", adm)}${toLogin ? ` to ${adm.headers.get("location")}` : ""}`);
  const admApi = await http("GET", `/api/${C.adminCollection}`, { cookie: state.cookieA });
  pf(G, refused(admApi), `3. customer A lists ${C.adminCollection}`, line("GET", `/api/${C.adminCollection}`, admApi));
  const admMe = await me(C.adminCollection, state.cookieA);
  pf(G, !admMe || admMe.collection === C.customerCollection, `3. customer session is not an ${C.adminCollection} session`, `GET /api/${C.adminCollection}/me -> user ${admMe ? admMe.collection ?? "present" : "null"}`);

  // 4. staff-only fields and the owner field on update
  for (const o of C.owned) {
    const id = state.records[o.slug];
    if (id === undefined) continue;
    const tamper = { [C.ownerField]: state.B.id, ...(o.staffOnly ?? {}) };
    const p = await http("PATCH", `/api/${o.slug}/${id}`, { cookie: state.cookieA, json: tamper });
    const after = await http("GET", `/api/${o.slug}/${id}?depth=0`, { cookie: state.cookieA });
    const doc = after.json ?? {};
    const moved = String(idOf(doc[C.ownerField])) !== String(state.A.id);
    const written = Object.entries(o.staffOnly ?? {}).filter(([k, v]) => k in doc && JSON.stringify(doc[k]) === JSON.stringify(v)).map(([k]) => k);
    pf(G, after.status === 200 && !moved && written.length === 0, `4. A writes owner and staff-only fields on ${o.slug}`, `${line("PATCH", `/api/${o.slug}/${id}`, p)}; owner ${moved ? "CHANGED" : "kept"}; written: ${written.join(", ") || "none"}`);
  }
  if (Object.keys(C.customerTamper).length) {
    const p = await http("PATCH", `/api/${C.customerCollection}/${state.A.id}`, { cookie: state.cookieA, json: C.customerTamper });
    const after = await http("GET", `/api/${C.customerCollection}/${state.A.id}?depth=0`, { cookie: state.cookieA });
    const doc = after.json ?? {};
    const written = Object.entries(C.customerTamper).filter(([k, v]) => k in doc && JSON.stringify(doc[k]) === JSON.stringify(v)).map(([k]) => k);
    pf(G, after.status === 200 && written.length === 0, "4. A writes verified, lock and staff-only fields on own account", `${line("PATCH", `/api/${C.customerCollection}/${state.A.id}`, p)}; written: ${written.join(", ") || "none"}`);
  } else say(G, "SKIPPED", "4. customer staff-only fields", "no customerTamper in config");

  // 5. unverified
  const unv = creds(C.unverified);
  let unvR = null;
  if (unv) {
    const { r, cookie } = await customerLogin(unv);
    unvR = r;
    pf(G, !cookie && r.status >= 400, "5. unverified account logs in", line("POST", C.auth.login, r));
  } else say(G, "SKIPPED", "5. unverified account logs in", "set the unverified credential variables");

  // 6a. lockout
  const lock = creds(C.lockout);
  let lockR = null;
  if (lock) {
    for (let i = 0; i < C.maxLoginAttempts; i++) await customerLogin({ email: lock.email, password: `${lock.password}-wrong-${i}` });
    const { r, cookie } = await customerLogin(lock);
    lockR = r;
    pf(G, !cookie && r.status >= 400, `6. lockout after ${C.maxLoginAttempts} failures (right password refused)`, line("POST", C.auth.login, r));
  } else say(G, "SKIPPED", "6. lockout", "set the lockout credential variables");

  // 6b. rate limits: one address, a burst until 429
  const bursts = {
    login: (n) => ({ email: `gate-burst-${n}@example.invalid`, password: "wrong password for the gate" }),
    signup: (n) => ({ email: `gate-signup-${n}@example.invalid`, password: "short" }),
    forgot: (n) => ({ email: `gate-forgot-${n}@example.invalid` }),
    resend: (n) => ({ email: `gate-resend-${n}@example.invalid` }),
  };
  for (const [name, body] of Object.entries(bursts)) {
    const p = C.auth[name];
    if (!p) { say(G, name === "login" ? "FAIL" : "SKIPPED", `6. ${name} rate limit`, `no auth.${name} path in config`); continue; }
    const ip = freshIp();
    let hit = null, sent = 0;
    for (let i = 0; i < C.burstMax && !hit; i++) { const r = await http("POST", p, { form: body(i), ip }); sent++; if (r.status === 429) hit = r; }
    const ra = hit ? Number(hit.headers.get("retry-after")) : 0;
    pf(G, Boolean(hit) && ra > 0, `6. ${name} rate limit`, hit ? `429 on request ${sent} from one address, Retry-After: ${hit.headers.get("retry-after") ?? "missing"}` : `no 429 after ${sent} requests`);
  }

  // 7. reset token
  const tok = C.reset && process.env[C.reset.tokenEnv], np = C.reset && process.env[C.reset.newPasswordEnv];
  if (tok && np && C.auth.reset) {
    const r1 = await http("POST", C.auth.reset, { form: { token: tok, password: np } });
    pf(G, r1.status < 300, "7. reset token accepted once", line("POST", C.auth.reset, r1));
    const r2 = await http("POST", C.auth.reset, { form: { token: tok, password: `${np} again` } });
    pf(G, r2.status >= 400, "7. same reset token refused the second time", line("POST", C.auth.reset, r2));
    const exp = process.env[C.reset.expiredTokenEnv];
    if (exp) { const r3 = await http("POST", C.auth.reset, { form: { token: exp, password: `${np} late` } }); pf(G, r3.status >= 400, "7. expired reset token refused", line("POST", C.auth.reset, r3)); }
    else say(G, "MANUAL", "7. expired reset token refused", "request a reset, wait past forgotPassword.expiration, set the expired-token variable, rerun");
  } else say(G, "SKIPPED", "7. reset token single use", "set the reset token variables (token from the test inbox) and auth.reset");

  // 8. identical failures
  const samples = { "wrong email": [], "wrong password": [] };
  for (let i = 0; i < 3; i++) {
    samples["wrong email"].push((await customerLogin({ email: `gate-nobody-${i}@example.invalid`, password: a.password })).r);
    samples["wrong password"].push((await customerLogin({ email: a.email, password: `${a.password}-wrong` })).r);
  }
  // sequential on purpose: parallel requests would distort the timing band
  if (unv) { samples.unverified = [unvR]; for (let i = 0; i < 2; i++) samples.unverified.push((await customerLogin(unv)).r); }
  if (lock) { samples.locked = [lockR]; for (let i = 0; i < 2; i++) samples.locked.push((await customerLogin(lock)).r); }
  const all = Object.values(samples).flat();
  const statuses = new Set(all.map((r) => r.status)), bodies = new Set(all.map((r) => r.text));
  const meds = Object.fromEntries(Object.entries(samples).map(([k, rs]) => [k, Math.round(median(rs.map((r) => r.ms)))]));
  const spread = Math.max(...Object.values(meds)) - Math.min(...Object.values(meds));
  pf(G, statuses.size === 1 && !statuses.has(200), "8. one status for every login failure", `statuses: ${[...statuses].join(", ")} over ${Object.keys(samples).join(", ")}`);
  pf(G, bodies.size === 1, "8. one body for every login failure", bodies.size === 1 ? `"${[...bodies][0].slice(0, 80)}"` : `${bodies.size} different bodies: ${[...bodies].map((t) => `"${t.slice(0, 50)}"`).join(" / ")}`);
  pf(G, spread <= C.timingBandMs, `8. timing band within ${C.timingBandMs} ms`, `median ms: ${JSON.stringify(meds)}, spread ${spread}`);

  // 9. tokens and personal data
  const fresh = await customerLogin(a);
  const jwt = /eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\./;
  pf(G, !jwt.test(fresh.r.text) && !/"token"\s*:/.test(fresh.r.text), "9. login response body holds no token", `body ${fresh.r.text.length} chars`);
  const sc = tokenCookie(fresh.r) ?? "";
  const flags = { HttpOnly: /;\s*HttpOnly/i.test(sc), SameSite: /;\s*SameSite=(Lax|Strict)/i.test(sc), Secure: /;\s*Secure/i.test(sc) };
  const needSecure = base.startsWith("https:");
  pf(G, flags.HttpOnly && flags.SameSite && (flags.Secure || !needSecure), "9. auth cookie flags", `${JSON.stringify(flags)}${needSecure ? "" : " (Secure not required on http://localhost; production config must set cookies.secure)"}`);
  const SRC = ["app", "components", "lib", "src"].map((d) => path.join(site, d)).filter((d) => fs.existsSync(d));
  const walk = (dir, re, out = []) => { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { if (["node_modules", ".git"].includes(e.name)) continue; const p2 = path.join(dir, e.name); if (e.isDirectory()) walk(p2, re, out); else if (re.test(e.name)) out.push(p2); } return out; };
  const srcFiles = SRC.flatMap((d) => walk(d, /\.(tsx?|jsx?|mjs)$/));
  const storage = srcFiles.filter((f) => { const t = fs.readFileSync(f, "utf8"); return /(localStorage|sessionStorage)\s*\.\s*setItem/.test(t) && /token|jwt|session|email/i.test(t); });
  pf(G, storage.length === 0, "9. no token or personal data written to browser storage", storage.length ? storage.map((f) => path.relative(site, f)).join(", ") : `${srcFiles.length} source files scanned`);
  const staticDir = path.join(site, ".next", "static");
  if (fs.existsSync(staticDir)) {
    const bundle = walk(staticDir, /\.(js|css|html|json|txt)$/).map((f) => fs.readFileSync(f, "utf8")).join("\n");
    const hits = [jwt.test(bundle) && "a JWT", bundle.includes(a.email) && "customer A's email", /PAYLOAD_SECRET|DATABASE_URL/.test(bundle) && "server variable names"].filter(Boolean);
    pf(G, hits.length === 0, "9. client bundle holds no token, test email or server variable", hits.join(", ") || "clean");
  } else say(G, "SKIPPED", "9. client bundle scan", ".next/static missing: run the production build first");
  const nextUrl = fresh.r.json?.next ?? fresh.r.headers.get("location") ?? "";
  pf(G, !nextUrl.includes("@") && !/token=/i.test(nextUrl), "9. post-login URL holds no email or token", `next: "${nextUrl}"`);
  if (C.logFile && fs.existsSync(path.resolve(site, C.logFile))) {
    const log = fs.readFileSync(path.resolve(site, C.logFile), "utf8");
    const hits = [log.includes(a.password) && "A's password", log.includes(b.password) && "B's password", jwt.test(log) && "a JWT", fresh.cookie && log.includes(fresh.cookie.split("=")[1]) && "the session cookie"].filter(Boolean);
    pf(G, hits.length === 0, "9. server log holds no password or token", `${C.logFile}: ${hits.join(", ") || "clean"}`);
  } else say(G, "MANUAL", "9. server log holds no password or token", "set logFile to the captured server output, or read the host log for the test run");

  // 10. deletion
  const del = C.deletion, dc = creds(del), reader = del && creds(C.roles[del.readerRole]);
  if (dc && reader && del.path) {
    const { cookie } = await customerLogin(dc);
    const user = cookie ? await me(C.customerCollection, cookie) : null;
    if (!user) { say(G, "FAIL", "10. deletion test account logs in", "login failed"); }
    else {
      for (const s of del.removed ?? []) await http("POST", `/api/${s}`, { cookie, json: C.owned.find((o) => o.slug === s)?.create ?? {} });
      const r = await http(del.method ?? "POST", del.path, { cookie, form: { confirm: "delete", password: dc.password } });
      const rl = await http("POST", `/api/${C.adminCollection}/login`, { json: reader });
      const rc = cookieOf(rl);
      const gone = await http("GET", `/api/${C.customerCollection}/${user.id}`, { cookie: rc });
      pf(G, gone.status === 404, "10. account record removed", `${line(del.method ?? "POST", del.path, r)}; staff GET -> ${gone.status}`);
      for (const s of del.removed ?? []) {
        const l = await http("GET", `/api/${s}?where[${C.ownerField}][equals]=${user.id}&depth=0`, { cookie: rc });
        pf(G, l.status === 200 && (l.json?.totalDocs ?? -1) === 0, `10. ${s} records removed`, `staff GET -> ${l.status}, totalDocs ${l.json?.totalDocs}`);
      }
    }
  } else say(G, "SKIPPED", "10. account deletion", "set deletion (credentials, path, removed, readerRole) and that role's credentials");
}

// ---------- gate 20 ----------
async function gate20() {
  const G = 20;
  const cookies = { anonymous: null };
  for (const [role, c] of Object.entries(C.roles)) {
    const cr = creds(c);
    if (!cr) { say(G, "FAIL", `role ${role} logs in`, `set ${c.emailEnv} and ${c.passwordEnv}`); continue; }
    const col = c.collection ?? C.adminCollection;
    const r = await http("POST", `/api/${col}/login`, { json: cr });
    const ck = cookieOf(r), user = ck ? await me(col, ck) : null;
    pf(G, Boolean(user), `role ${role} logs in`, `${line("POST", `/api/${col}/login`, r)}, me ${user ? "ok" : "empty"}`);
    if (user) cookies[role] = ck;
  }
  if (state.cookieA) cookies.customer = state.cookieA;
  else if (C.forbidden.some((f) => f.role === "customer")) {
    const a = creds(C.customerA), l = a ? await customerLogin(a) : null;
    if (l?.cookie) { cookies.customer = l.cookie; state.A = await me(C.customerCollection, l.cookie); }
  }
  const fr = await http("POST", `/api/${C.adminCollection}/first-register`, { json: { email: "gate-first@example.invalid", password: "gate first register attempt" } });
  pf(G, fr.status >= 400, "first-user bootstrap closed", line("POST", `/api/${C.adminCollection}/first-register`, fr) + (fr.status >= 400 ? "" : " : OPEN, and this probe just created admin gate-first@example.invalid; delete it now"));
  const anonAdm = await http("GET", `/api/${C.adminCollection}`);
  pf(G, refused(anonAdm), `anonymous lists ${C.adminCollection}`, line("GET", `/api/${C.adminCollection}`, anonAdm));
  if (!C.forbidden.length) { say(G, "FAIL", "forbidden actions listed", "config has no forbidden list; copy every forbidden cell of docs/ADMIN.md's matrix"); return; }
  for (const f of C.forbidden) {
    if (!(f.role in cookies)) { say(G, "FAIL", `${f.role} ${f.method} ${f.path}`, `no session for role ${f.role}`); continue; }
    // an unresolved placeholder stays in the path and is reported SKIPPED, never sent as an empty id
    const missing = [];
    let p = f.path.replace(/\{([AB])_ID\}/g, (m, k) => { if (state[k]?.id === undefined) { missing.push(m); return m; } return state[k].id; });
    p = p.replace(/\{RECORD:([^}]+)\}/g, (m, s) => { if (state.records[s] === undefined) { missing.push(s); return m; } return state.records[s]; });
    if (missing.length || /\{|\}/.test(p)) { say(G, "SKIPPED", `${f.role} ${f.method} ${f.path}`, `placeholder unresolved (${missing.join(", ") || p}); run with gate 19 or use a fixed id`); continue; }
    const r = await http(f.method, p, { cookie: cookies[f.role] ?? undefined, json: f.body ?? (["POST", "PATCH", "PUT"].includes(f.method) ? {} : undefined) });
    pf(G, refused(r), `${f.role} ${f.method} ${f.path}${f.matrix ? ` (${f.matrix})` : ""}`, line(f.method, p, r));
  }
}

if (!only || only === "19") await gate19();
if (!only || only === "20") await gate20();
console.log(fails ? `\nFAIL: ${fails} check(s) failed.` : skips ? `\nNOT CLEAN: no failures, ${skips} check(s) SKIPPED.` : "\nPASS: every automated check passed (see MANUAL lines).");
process.exit(fails ? 1 : skips ? 3 : 0);

function usage(msg) {
  console.error(`accounts-gate: ${msg}\nusage: node accounts-gate.mjs <site dir> [--config <file>] [--base <url>] [--allow-host <hostname>] [--only 19|20]`);
  process.exit(2);
}
