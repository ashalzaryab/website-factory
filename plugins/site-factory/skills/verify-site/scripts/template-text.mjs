// template-text.mjs: finds template and placeholder text a visitor (or a screen reader) would meet on the built page.
// What: loads the page, opens every <details>, reads document.body.innerText, the title and every alt, aria-label,
//   title and placeholder attribute, and matches the gate 1 phrase list: case-sensitive "TO CONFIRM" (ordinary
//   English "to confirm", as in "press and hold to confirm", is fine), and case-insensitive "launch note", "added at
//   launch", "at launch", "goes here", "go here", "placeholder", "practice site", "invented", "fictional",
//   "illustrative", "[source]", "lorem", "owed:", "example street", "example town", "000 000", and the whole
//   words "todo" and "tbd".
// When: verify-site gate 1, on every build. Why: a page can show "hours TO CONFIRM" in a header strip, and a
//   bare "to confirm" match would flag a hold button's screen-reader text.
// Inputs: node template-text.mjs <url> [width=1440]   env PW_CORE, CHROME.
// Returns: one HIT line per match with its source and context, then PASS or FAIL; exit 1 on any hit.
// DO NOT USE FOR: searching source or build files (library code holds words like "placeholder"), or judging
//   whether example values read as real (that is the copy-honesty-editor's job).
import { chromium, launchOpts, gotoSafe } from "../../../scripts/browser.mjs";
const [url, widthArg] = process.argv.slice(2);
if (!url) { console.error("usage: node template-text.mjs <url> [width=1440]"); process.exit(2); }

const PATTERNS = [
  /TO CONFIRM/g,
  ...["launch note", "added at launch", "at launch", "goes here", "go here", "placeholder", "practice site", "invented", "fictional", "illustrative", "[source]", "lorem", "owed:", "example street", "example town", "000 000"]
    .map((w) => new RegExp(w.replace(/[[\]]/g, "\\$&"), "gi")),
  /\btodo\b/gi, /\btbd\b/gi,
];

const browser = await chromium.launch(launchOpts());
const page = await browser.newPage({ serviceWorkers: "block", viewport: { width: Number(widthArg ?? 1440), height: 900 } });
await gotoSafe(page, url, { waitUntil: "networkidle" });
await page.waitForTimeout(1000);
const sources = await page.evaluate(() => {
  document.querySelectorAll("details").forEach((d) => (d.open = true)); // collapsed answers are still read by visitors
  const out = [["visible text", document.body.innerText], ["title", document.title]];
  for (const e of document.querySelectorAll("[alt],[aria-label],[title],[placeholder]"))
    for (const a of ["alt", "aria-label", "title", "placeholder"]) { const v = e.getAttribute(a); if (v) out.push([`${a} on <${e.tagName.toLowerCase()}>`, v]); }
  return out;
});
let hits = 0, chars = 0;
for (const [src, text] of sources) {
  chars += text.length;
  for (const re of PATTERNS) for (const m of text.matchAll(re)) {
    // "at launch" also matches inside "added at launch": report each place once, under the longer phrase.
    if (/^at launch$/i.test(m[0]) && /added $/i.test(text.slice(Math.max(0, m.index - 6), m.index))) continue;
    hits++;
    console.log(`HIT "${m[0]}" in ${src}: ...${text.slice(Math.max(0, m.index - 40), m.index + m[0].length + 40).replace(/\s+/g, " ")}...`);
  }
}
console.log(hits ? `\nFAIL: ${hits} template phrase(s) a visitor can meet (${chars} chars read).` : `\nPASS: 0 template phrases (${chars} chars read).`);
await browser.close();
process.exit(hits ? 1 : 0);
