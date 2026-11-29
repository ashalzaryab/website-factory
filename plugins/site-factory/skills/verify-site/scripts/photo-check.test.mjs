// Self-check for photo-check.mjs against local pages. Run: node photo-check.test.mjs
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "photo-check.mjs");
// zlib.crc32 exists only on newer Node; the table-free fallback gives the same CRC-32 so the PNG stays valid.
const crc32 = zlib.crc32 ?? ((b) => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); } return ~c >>> 0; });
// A real 400x300 PNG (solid colour) so naturalWidth is real.
const png = (() => { const w = 400, h = 300, row = Buffer.alloc(1 + w * 3, 200); row[0] = 0; const raw = Buffer.concat(Array(h).fill(row));
  const chunk = (t, d) => { const len = Buffer.alloc(4); len.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td) >>> 0); return Buffer.concat([len, td, crc]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]); })();
const img = (n) => `<img src="/p${n}.png" width="400" height="300">`;
const pages = { "/three": `<body>${img(1)}${img(2)}${img(3)}</body>`, "/texture": `<body><div style="width:800px;height:600px;background-image:url(/p1.png)"></div><div style="width:800px;height:600px;background:url(/grain.png) no-repeat"></div>${img(1)}</body>`, "/drawn": `<body><svg width="400" height="300"><circle r="50" cx="60" cy="60"/></svg>${img(1)}</body>` };
const srv = http.createServer((q, r) => { if (/^\/(p\d|grain)\.png$/.test(q.url)) { r.setHeader("content-type", "image/png"); return r.end(png); } r.setHeader("content-type", "text/html"); r.end(`<!doctype html><html>${pages[q.url] || ""}</html>`); });
await new Promise((r) => srv.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${srv.address().port}`;
const mk = (profile, rows) => { const d = fs.mkdtempSync(path.join(os.tmpdir(), "photo-")); fs.writeFileSync(path.join(d, "SEARCH.md"), `## Site category\nProfile: **${profile}. Something**\n`); fs.writeFileSync(path.join(d, "DNA.md"), `## Imagery plan\n| Beat | Photo, video or illustration | Source | Treatment |\n|---|---|---|---|\n${rows.map((r) => `| x | ${r} | y | z |`).join("\n")}\n`); return d; };
const run = (args) => new Promise((res) => { const p = spawn(process.execPath, [script, ...args]); let o = ""; p.stdout.on("data", (d) => (o += d)); p.on("close", (s) => res({ s, o })); });
let failed = 0; const check = (n, c) => { if (!c) { failed++; console.log(`FAIL ${n}`); } };
const three = ["Photo: loaves", "Photo: the room", "Photo: the baker"];
check("restaurant with three photos passes", (await run([mk(3, three), `${base}/three`])).s === 0);
check("restaurant drawn fails", (await run([mk(3, ["Illustration: loaves", "Photo: room"]), `${base}/drawn`])).s === 1);
check("plan ok but page drawn fails", (await run([mk(3, three), `${base}/drawn`])).s === 1);
check("textures are not photographs", (await run([mk(3, three), `${base}/texture`])).s === 1);
check("saas not photo-led passes", (await run([mk(6, ["Illustration"]), `${base}/drawn`])).s === 0);
check("bad args exit 2", (await run(["/nonexistent", base])).s === 2);
srv.close();
console.log(failed ? `${failed} failed` : "all 6 passed");
process.exit(failed ? 1 : 0);
