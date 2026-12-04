// Self-check for generate-image.mjs against a local stand-in for the Images API. Run: node generate-image.test.mjs
// It never calls OpenAI. Checks: arguments, the no-text rule, the request it sends, the file it writes, and that the
// key never appears in any output, including an error that echoes it back.
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "generate-image.mjs");
const KEY = "sk-test-" + "k".repeat(40), PIXELS = Buffer.from("fake image bytes");
let last = null;
const srv = http.createServer((q, r) => {
  const chunks = []; q.on("data", (c) => chunks.push(c)); q.on("end", () => {
    const raw = Buffer.concat(chunks).toString("latin1");
    last = { url: q.url, auth: q.headers.authorization, type: q.headers["content-type"] || "", raw };
    r.setHeader("content-type", "application/json");
    if (q.method === "GET") { if (q.headers.authorization !== `Bearer ${KEY}`) { r.statusCode = 401; return r.end(JSON.stringify({ error: { message: "Incorrect API key" } })); } if (/retired-model/.test(q.url)) { r.statusCode = 404; return r.end(JSON.stringify({ error: { message: "The model does not exist" } })); } return r.end(JSON.stringify({ id: "m" })); }
    if (/fail-me/.test(raw)) { r.statusCode = 401; return r.end(JSON.stringify({ error: { message: `Incorrect API key provided: ${KEY}` } })); }
    r.end(JSON.stringify({ data: [{ b64_json: PIXELS.toString("base64") }], usage: { input_tokens: 40, output_tokens: 4000 } }));
  });
});
await new Promise((r) => srv.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${srv.address().port}/v1`;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "gen-"));
const run = (args, env = {}) => new Promise((res) => { const p = spawn(process.execPath, [script, ...args], { env: { ...process.env, OPENAI_API_KEY: "", OPENAI_BASE_URL: base, ...env } }); let o = ""; p.stdout.on("data", (d) => (o += d)); p.stderr.on("data", (d) => (o += d)); p.on("close", (s) => res({ s, o })); });
const P = "A real photograph of a crusty sourdough loaf on a floured board, soft window light, no text, no lettering, no logos";
let failed = 0, n = 0; const check = (name, ok) => { n++; if (!ok) { failed++; console.log(`FAIL ${name}`); } };

check("no arguments exit 2", (await run([])).s === 2);
check("missing key exit 2", (await run([`${dir}/a.webp`, "--prompt", P])).s === 2);
check("prompt without the no-text line refused", (await run([`${dir}/a.webp`, "--prompt", "A real photograph of a sourdough loaf on a board"], { OPENAI_API_KEY: KEY })).s === 2);
check("bad size refused", (await run([`${dir}/a.webp`, "--prompt", P, "--size", "big"], { OPENAI_API_KEY: KEY })).s === 2);
const dry = await run([`${dir}/a.webp`, "--prompt", P, "--dry-run"]);
check("dry run needs no key and sends nothing", dry.s === 0 && /"dryRun":true/.test(dry.o) && last === null);
const ok = await run([`${dir}/sub/a.webp`, "--prompt", P, "--quality", "high"], { OPENAI_API_KEY: KEY });
check("generates and writes the file", ok.s === 0 && fs.readFileSync(`${dir}/sub/a.webp`).equals(PIXELS));
check("calls generations with the key in the header and the right body", last.url === "/v1/images/generations" && last.auth === `Bearer ${KEY}` && /"model":"gpt-image-2.6-sunburst"/.test(last.raw) && /"output_format":"webp"/.test(last.raw) && /"quality":"high"/.test(last.raw));
check("prints usage, never the key", /"output_tokens":4000/.test(ok.o) && !ok.o.includes(KEY));
fs.writeFileSync(`${dir}/ref.png`, "ref");
const ed = await run([`${dir}/b.png`, "--prompt", P, "--ref", `${dir}/ref.png`], { OPENAI_API_KEY: KEY });
check("reference images go to edits as multipart", ed.s === 0 && last.url === "/v1/images/edits" && /multipart\/form-data/.test(last.type) && /name="image\[\]"/.test(last.raw));
const bad = await run([`${dir}/c.png`, "--prompt", P + " fail-me"], { OPENAI_API_KEY: KEY });
check("API error exits 1 and hides the key even when the API echoes it", bad.s === 1 && /API error 401/.test(bad.o) && !bad.o.includes(KEY) && !fs.existsSync(`${dir}/c.png`));
check("transparent jpg refused", (await run([`${dir}/d.jpg`, "--prompt", P, "--background", "transparent"], { OPENAI_API_KEY: KEY })).s === 2);
const c0 = await run(["--check"]);
check("--check without a key says not set", c0.s === 2 && /not set/.test(c0.o));
const c1 = await run(["--check"], { OPENAI_API_KEY: KEY });
check("--check with a good key passes and never shows it", c1.s === 0 && /Ready to generate/.test(c1.o) && !c1.o.includes(KEY));
check("--check with a wrong key says refused", (await run(["--check"], { OPENAI_API_KEY: "sk-wrong" })).s === 1);
const c3 = await run(["--check", "--model", "retired-model"], { OPENAI_API_KEY: KEY });
check("--check names an unavailable model", c3.s === 1 && /not available/.test(c3.o));
// The key never travels over plain http to a remote host, and a link at the output path is not followed.
check("plain-http remote base URL refused", (await run([`${dir}/b.webp`, "--prompt", P], { OPENAI_API_KEY: KEY, OPENAI_BASE_URL: "http://api.example.invalid/v1" })).s === 2);
const target = `${dir}/elsewhere.webp`; fs.symlinkSync(target, `${dir}/link.webp`);
check("symlinked output refused", (await run([`${dir}/link.webp`, "--prompt", P], { OPENAI_API_KEY: KEY })).s === 2 && !fs.existsSync(target));
srv.close();
console.log(failed ? `${failed} failed` : `all ${n} passed`);
process.exit(failed ? 1 : 0);
