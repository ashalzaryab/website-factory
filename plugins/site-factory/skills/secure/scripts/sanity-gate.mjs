// sanity-gate.mjs: secure gate 20 for a tier B site whose content lives in Sanity (build-site admin-sanity.md).
// What: with no token, checks that (1) drafts are not readable, (2) a mutation is refused, (3) the draft-mode
//   enable route refuses a request without a valid secret, (4) the revalidation webhook refuses an unsigned
//   request (with --webhook; --no-webhook records that the site has none), (5) the site's HTML and JavaScript carry no Sanity token.
// When: secure gate 20 at tier B on Sanity, against the deployed preview, before every release.
// Inputs: node sanity-gate.mjs <site-url> <projectId> <dataset> [--draft-route /api/draft-mode/enable]
//   (--webhook /api/revalidate | --no-webhook) [--api-version 2025-02-19]. Env SANITY_API_HOST overrides the API host (tests only).
// Returns: one PASS or FAIL line per check; exit 0 when none fails, 1 on any FAIL, 2 on bad arguments, 3 when nothing
//   failed but check 4 was SKIPPED because neither --webhook nor --no-webhook was given (not clean, as in accounts-gate.mjs).
// DO NOT USE FOR: Payload sites (accounts-gate.mjs --only 20); checks that need the Sanity dashboard (dataset
//   visibility, CORS list, members): those are done by hand and recorded in docs/security/.
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i < 0 ? d : args[i + 1]; };
const [site, projectId, dataset] = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--") && args[i - 1] !== "--no-webhook"));
if (!site || !/^https?:\/\//.test(site) || !/^[a-z0-9]+$/i.test(projectId || "") || !/^[\w-]+$/.test(dataset || "")) {
  console.error("usage: node sanity-gate.mjs <site-url> <projectId> <dataset> [--draft-route path] (--webhook path | --no-webhook) [--api-version date]");
  process.exit(2);
}
const v = opt("api-version", "2025-02-19");
const api = process.env.SANITY_API_HOST || `https://${projectId}.api.sanity.io`;
const results = [];
let skipped = 0;
const check = (name, pass, detail) => { results.push(pass); console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? `: ${detail}` : ""}`); };
const get = async (u, init) => { try { const r = await fetch(u, { redirect: "manual", ...init }); return { status: r.status, text: await r.text() }; } catch (e) { return { status: 0, text: String(e.message) }; } };

// 1. Drafts are not readable without a token.
const q = encodeURIComponent('*[_id in path("drafts.**")][0...5]{_id}');
const drafts = await get(`${api}/v${v}/data/query/${dataset}?query=${q}&perspective=drafts`);
let leaked = 0;
try { const body = JSON.parse(drafts.text); leaked = Array.isArray(body.result) ? body.result.filter((d) => String(d?._id || "").startsWith("drafts.")).length : 0; } catch {}
// Only an answer proves it: 200 with no drafts, or 401/403. A 404 (wrong project or dataset), 3xx or 5xx proves nothing.
let answered = false; try { answered = drafts.status === 200 && Array.isArray(JSON.parse(drafts.text).result); } catch {}
check("1. drafts unreadable without a token", (answered && leaked === 0) || [401, 403].includes(drafts.status), drafts.status === 0 ? `API not reachable (${drafts.text})` : `status ${drafts.status}, ${leaked} draft(s) returned`);

// 2. A mutation without a token is refused.
// dryRun: if the dataset wrongly accepts the write, nothing is stored (Sanity mutate API parameter).
const mut = await get(`${api}/v${v}/data/mutate/${dataset}?dryRun=true`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ mutations: [{ create: { _type: "gateProbe", note: "secure gate 20 probe" } }] }) });
check("2. mutation refused without a token", [401, 403].includes(mut.status), `status ${mut.status}`);

// 3. The draft-mode enable route refuses a missing or wrong secret.
const route = opt("draft-route", "/api/draft-mode/enable");
const dm = await get(new URL(`${route}?sanity-preview-secret=not-the-secret&sanity-preview-pathname=/`, site));
check("3. draft mode refuses a wrong secret", dm.status === 401 || dm.status === 404, `status ${dm.status}${dm.status === 404 ? " (no draft route: fine if the site has no preview)" : ""}`);

// 4. The revalidation webhook refuses an unsigned request.
const hook = opt("webhook");
if (hook) {
  const wh = await get(new URL(hook, site), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ _type: "probe" }) });
    // 400, 401 or 403 is the handler refusing the signature; 404, 405 or 429 means it never ran.
  check("4. webhook refuses an unsigned request", [400, 401, 403].includes(wh.status), `status ${wh.status}`);
} else if (args.includes("--no-webhook")) console.log("N/A   4. webhook: --no-webhook (the site has no revalidation webhook)");
else { skipped++; console.log("SKIPPED  4. webhook: pass --webhook <path> if the site has a revalidation webhook, or --no-webhook if it has none"); }

// 5. No token in what the browser receives.
const page = await get(site);
// Only the site's own scripts are read (a third-party script is not the site's bundle, and is not fetched).
const scripts = [...page.text.matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => new URL(m[1], site)).filter((u) => u.origin === new URL(site).origin).map((u) => u.href).slice(0, 40);
let found = /\bsk[A-Za-z0-9]{60,}\b/.test(page.text) ? "the HTML" : "";
for (const s of scripts) { if (found) break; const js = await get(s); if (/\bsk[A-Za-z0-9]{60,}\b/.test(js.text)) found = s; }
check("5. no Sanity token in the page or its scripts", page.status >= 200 && page.status < 300 && !found, found ? `token pattern in ${found}` : `${scripts.length} script(s) read`);

const failed = results.filter((r) => !r).length;
console.log(failed ? `\nSANITY GATE FAILED (${failed}).` : skipped ? "\nNOT CLEAN: check 4 SKIPPED (give --webhook or --no-webhook)." : "\nSanity gate passed. Also record by hand: dataset visibility, the CORS list and each member's role (admin-sanity.md section 5).");
process.exit(failed ? 1 : skipped ? 3 : 0);
