// generate-image.mjs: one image from OpenAI's Images API, with the user's own key, for a photo slot or a keyframe.
// What: sends the prompt (and optional reference images) to POST /v1/images/generations or /v1/images/edits and
//   writes the result to <out>. The key is read from the OPENAI_API_KEY environment variable and is never printed,
//   logged or written anywhere. No package is installed: it uses Node's own fetch.
// When: build-site media-generation.md route B, only after the owner approved the media plan and its cost at the
//   direction menu STOP. One call per slot; the prompt is also written to the site's docs/prompts.md by the caller.
// Inputs: node generate-image.mjs <out.(webp|png|jpg)> --prompt "<text>" [--size 1536x1024] [--quality medium]
//   [--model gpt-image-2.6-sunburst] [--ref <image> ...up to 16] [--background transparent] [--dry-run]
//   node generate-image.mjs --check   (free: says whether the key is set and accepted and the model is available)
//   env OPENAI_API_KEY (required unless --dry-run), SITE_FACTORY_IMAGE_MODEL (default model), OPENAI_BASE_URL (tests).
//   The prompt must say "no text, no lettering, no logos" (brand-mark.md): the script refuses a prompt without it
//   unless --allow-text is given for a slot that really needs words.
// Returns: writes <out> (folders created) and prints one JSON line: file, bytes, model, size, quality and the token
//   usage the API reported (for the cost record). Exit 0; 1 on an API or network error (the API's own message is
//   shown, never the key); 2 on bad arguments or a missing key.
// DO NOT USE FOR: video (OpenAI's video API was shut down on 2026-09-24: use a connector, media-generation.md route
//   A, or the code-rendered film), real people's likenesses, a client's logo or exact label (composite the real file
//   instead), or generating before the owner approved the cost.
import fs from "node:fs";
import path from "node:path";
import { isLocalUrl } from "../../../scripts/net.mjs";

const a = process.argv.slice(2);
const flag = (k) => a.includes(`--${k}`);
const opt = (k, d) => { const i = a.indexOf(`--${k}`); return i < 0 ? d : (a[i + 1] ?? d); };
const all = (k) => a.flatMap((x, i) => (x === `--${k}` && a[i + 1] ? [a[i + 1]] : []));
const out = a[0] && !a[0].startsWith("--") ? a[0] : "";
const prompt = opt("prompt", ""), size = opt("size", "1536x1024"), quality = opt("quality", "medium");
const model = opt("model", process.env.SITE_FACTORY_IMAGE_MODEL || "gpt-image-2.6-sunburst");
const refs = all("ref"), background = opt("background");
const ext = path.extname(out).slice(1).toLowerCase(), format = { webp: "webp", png: "png", jpg: "jpeg", jpeg: "jpeg" }[ext];
const fail = (msg, code = 2) => { console.error(`generate-image: ${msg}`); process.exit(code); };
// The key travels in a header: never over plain http, except to a local test server.
if (process.env.OPENAI_BASE_URL) {
  let u = null; try { u = new URL(process.env.OPENAI_BASE_URL); } catch {}
  if (!u || !(u.protocol === "https:" || (u.protocol === "http:" && isLocalUrl(u.href)))) fail("OPENAI_BASE_URL must be https (plain http only for a local test server)");
}
// --check: is the key set, does it work, and can this account use the model? One free request, nothing generated.
if (flag("check")) {
  const k = process.env.OPENAI_API_KEY;
  if (!k) { console.log("key: not set. Set OPENAI_API_KEY in your own terminal (media-generation.md section 6), then run this again."); process.exit(2); }
  const b = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  let res; try { res = await fetch(`${b}/models/${encodeURIComponent(model)}`, { headers: { authorization: `Bearer ${k}` } }); } catch (e) { fail(`network error: ${String(e.message).replaceAll(k, "[key]")}`, 1); }
  if (res.ok) { console.log(`key: set and accepted. model ${model}: available. Ready to generate.`); process.exit(0); }
  const t = (await res.text()).replaceAll(k, "[key]"); let m = t.slice(0, 200); try { m = JSON.parse(t).error?.message || m; } catch {}
  console.log(res.status === 401 ? "key: set but refused by OpenAI (wrong or revoked key)." : res.status === 404 ? `key: accepted, but model ${model} is not available to this account (it may be retired, or the account needs organisation verification). ${m}` : `OpenAI answered ${res.status}: ${m}`);
  process.exit(1);
}
if (!out || !format) fail('usage: node generate-image.mjs <out.(webp|png|jpg)> --prompt "<text>" [--size WxH] [--quality low|medium|high|xhigh|max|auto] [--model <name>] [--ref <image> ...] [--background transparent] [--dry-run]');
if (prompt.trim().length < 20) fail("the prompt is missing or too short to describe a photograph");
if (!/^\d{3,4}x\d{3,4}$/.test(size)) fail("--size must be WIDTHxHEIGHT, for example 1536x1024");
if (!/^(low|medium|high|xhigh|max|auto)$/.test(quality)) fail("--quality must be low, medium, high, xhigh, max or auto");
if (!flag("allow-text") && !/no text/i.test(prompt)) fail('the prompt must include "no text, no lettering, no logos" (brand-mark.md); pass --allow-text only for a slot that needs words');
if (refs.length > 16) fail("at most 16 reference images");
for (const r of refs) if (!fs.existsSync(r)) fail(`reference image not found: ${r}`);
if (background === "transparent" && format === "jpeg") fail("a transparent background needs .png or .webp");

const body = { model, prompt, size, quality, output_format: format, n: 1, ...(background ? { background } : {}), ...(format !== "png" ? { output_compression: 85 } : {}) };
if (flag("dry-run")) { console.log(JSON.stringify({ dryRun: true, endpoint: refs.length ? "edits" : "generations", ...body, prompt: prompt.slice(0, 80), refs: refs.length })); process.exit(0); }
const key = process.env.OPENAI_API_KEY;
if (!key) fail("OPENAI_API_KEY is not set. The owner sets it in their own shell or in .claude/settings.local.json; never paste it into the chat (media-generation.md).");

const base = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
let res;
try {
  if (refs.length) {
    const form = new FormData();
    for (const [k, v] of Object.entries(body)) form.append(k, String(v));
    for (const r of refs) form.append("image[]", new Blob([fs.readFileSync(r)]), path.basename(r));
    res = await fetch(`${base}/images/edits`, { method: "POST", headers: { authorization: `Bearer ${key}` }, body: form });
  } else {
    res = await fetch(`${base}/images/generations`, { method: "POST", headers: { authorization: `Bearer ${key}`, "content-type": "application/json" }, body: JSON.stringify(body) });
  }
} catch (e) { fail(`network error: ${String(e.message).replaceAll(key, "[key]")}`, 1); }
const text = await res.text();
let json; try { json = JSON.parse(text); } catch { json = null; }
if (!res.ok || !json?.data?.[0]?.b64_json) {
  const msg = (json?.error?.message || text.slice(0, 300)).replaceAll(key, "[key]");
  fail(`API error ${res.status}: ${msg}`, 1);
}
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
const bytes = Buffer.from(json.data[0].b64_json, "base64");
// A link at the output path would send the image somewhere else: refuse it rather than follow it.
try { if (fs.lstatSync(out).isSymbolicLink()) fail(`${out} is a symbolic link; write to a plain path`); } catch (e) { if (e.code !== "ENOENT") throw e; }
fs.writeFileSync(out, bytes);
console.log(JSON.stringify({ file: out, bytes: bytes.length, model, size, quality, refs: refs.length, usage: json.usage || null }));
