// Self-check for references-check.mjs. Run: node references-check.test.mjs
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "references-check.mjs");
const site = fs.mkdtempSync(path.join(os.tmpdir(), "refs-"));
fs.mkdirSync(path.join(site, "docs", "remix"), { recursive: true });
fs.writeFileSync(path.join(site, "REFERENCES.md"), "## Owner's picks\n| Site (URL) | x |\n|---|---|\n\n## Found for this site\n| Site (URL) | x |\n|---|---|\n| Northside, bakery (https://example.com) | a |\n| Corner Burgers (https://example.org) | b |\n\n## Rejected\n| Ignored Site (https://i) | no |\n");
const dna = (lines) => fs.writeFileSync(path.join(site, "DNA.md"), "# DNA\n" + lines.join("\n") + "\n");
const img = (n) => fs.writeFileSync(path.join(site, "docs", "remix", n), "");
const run = (...a) => spawnSync(process.execPath, [script, site, ...a], { encoding: "utf8" });
let failed = 0; const check = (n, c) => { if (!c) { failed++; console.log(`FAIL ${n}`); } };
dna(["- from Northside: full-bleed film", "- from Corner: stickers"]); img("side-by-side-northside.png"); img("side-by-side-corner.png");
let r = run(); check("one each fails", r.status === 1 && !r.stdout.includes("Ignored"));
dna(["- from Northside: full-bleed film", "- from Northside: menu rail", "- from Corner: stickers", "- From Corner Burgers: organic edges"]); img("northside-menu-rail.png"); img("corner-edges.png");
r = run(); check("two each passes", r.status === 0);
check("--min 3 fails", run("--min", "3").status === 1);
fs.rmSync(path.join(site, "docs", "remix", "corner-edges.png"));
check("missing side-by-side fails", run().status === 1);
{ const f = path.join(site, "REFERENCES.md"), t = fs.readFileSync(f, "utf8"), row = t.split("\n").find((l) => l.startsWith("| Corner Burg")); fs.writeFileSync(f, t.replace(row, row + "\n| \u00e9\u00e9 (https://example.org) | b |")); }
r = run(); check("a name with no letters or digits gets no images", r.status === 1 && /: 0 piece\(s\) in DNA\.md, 0 side-by-side/.test(r.stdout));
check("bad args exit 2", spawnSync(process.execPath, [script, "/nonexistent"]).status === 2);
console.log(failed ? `${failed} failed` : "all 6 passed");
process.exit(failed ? 1 : 0);
