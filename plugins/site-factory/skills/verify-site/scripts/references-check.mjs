// references-check.mjs: proves every kept reference gave two to three rebuilt pieces (build-site rule 13).
// What: reads the kept references from REFERENCES.md ("Owner's picks" and "Found for this site" table rows), the
//   DNA.md lines "from <site>: <piece>", and the images in docs/remix/; for each reference it counts the pieces
//   named in DNA.md and the side-by-side images whose file name carries the reference's name.
// When: the direction lock (site-brief Step 6, once the direction is built; not at the three-picture menu, which
//   has no rebuilt pieces or photographs yet), the build gate "Before showing the owner anything" on built pages, and
//   verify-site gate 3.
// Inputs: node references-check.mjs <site-folder> [--min 2]
// Returns: one line per reference (pieces, images, PASS or FAIL); exit 0 when every reference has at least --min
//   pieces and as many side-by-side images, 1 otherwise, 2 on bad arguments or a missing REFERENCES.md or DNA.md.
// DO NOT USE FOR: judging whether a rebuilt piece is good or close enough (the side-by-side is for the eye), or
//   counting fresh components (fresh-components.md).
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const site = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--min");
const mi = args.indexOf("--min"), MIN = mi < 0 ? 2 : Number(args[mi + 1]);
const read = (f) => (fs.existsSync(path.join(site || "", f)) ? fs.readFileSync(path.join(site, f), "utf8") : null);
const refsMd = site && read("REFERENCES.md"), dna = site && read("DNA.md");
if (!site || !refsMd || !dna || !(MIN >= 1)) { console.error("usage: node references-check.mjs <site-folder> [--min 2]  (needs REFERENCES.md and DNA.md)"); process.exit(2); }

// Kept references: data rows of the two kept tables, the site name is the cell text before " (".
const kept = [];
for (const head of ["## Owner's picks", "## Found for this site"]) {
  const i = refsMd.indexOf(head); if (i < 0) continue;
  const end = refsMd.indexOf("\n## ", i + head.length);
  for (const line of refsMd.slice(i, end < 0 ? undefined : end).split("\n")) {
    if (!line.startsWith("| ") || /^\|\s*-/.test(line) || /^\|\s*Site \(URL\)/.test(line)) continue;
    const name = line.split("|")[1].trim().split(" (")[0].trim();
    if (name) kept.push(name);
  }
}
if (!kept.length) { console.log("FAIL no kept references found in REFERENCES.md (Owner's picks, Found for this site)"); process.exit(1); }
const key = (n) => n.split(/[,(]/)[0].trim().split(/\s+/)[0].toLowerCase().replace(/[^a-z0-9]/g, "");
const from = [...dna.matchAll(/^\s*[-*]?\s*from\s+([^:\n]+):\s*(.+)$/gim)].map((m) => ({ k: key(m[1]), piece: m[2].trim() }));
const remixDir = path.join(site, "docs", "remix");
const images = fs.existsSync(remixDir) ? fs.readdirSync(remixDir).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)) : [];
let fail = 0;
for (const name of kept) {
  const k = key(name);
  const pieces = k ? from.filter((f) => f.k === k) : [];
  // Side-by-side images carry the reference's name; an "ours-" crop is half of one, not a pair.
  // A name with no letters or digits has an empty key, which every file name "includes": it matches nothing instead.
  const sbs = !k ? [] : images.filter((f) => !/^ours-/i.test(f) && f.toLowerCase().replace(/[^a-z0-9]/g, "").includes(k));
  const ok = pieces.length >= MIN && sbs.length >= MIN;
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}: ${pieces.length} piece(s) in DNA.md, ${sbs.length} side-by-side image(s) (need ${MIN} each)${pieces.length ? ": " + pieces.map((p) => p.piece.slice(0, 60)).join(" | ") : ""}`);
}
console.log(fail ? `\nFAIL: ${fail} of ${kept.length} reference(s) gave fewer than ${MIN} rebuilt pieces (build-site rule 13). Name each "from <site>: <piece>" in DNA.md and save docs/remix/<site>-<piece>.png.` : `\nPASS: every kept reference gave at least ${MIN} rebuilt pieces.`);
process.exit(fail ? 1 : 0);
