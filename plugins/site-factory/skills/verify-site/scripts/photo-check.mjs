// photo-check.mjs: proves a photo-led site shows real photographs, not drawings, for its products, place and people.
// What: reads the site category from SEARCH.md ("Site category": niche profile 1 trade, 2 clinic, 3 restaurant or
//   cafe, 5 ecommerce, 7 portfolio, 8 venue are photo-led, archetypes.md "must be real") and the DNA.md "Imagery
//   plan" rows; on the built page it counts raster photographs shown at 240 px or wider (img, picture and CSS
//   background images in jpg, webp, avif or png; repeating or grain, noise, paper and pattern textures excluded). Photo-led sites need 3 or more photo rows in the plan and 3 or
//   more photographs on the page.
// When: the direction lock (site-brief Step 6, once the direction is built; not at the three-picture menu, which
//   has no rebuilt pieces or photographs yet), the build gate "Before showing the owner anything" on built pages, and
//   verify-site gate 3.
// Inputs: node photo-check.mjs <site-folder> <url> [--min 3] [--width 1440]   env PW_CORE, CHROME.
// Returns: the category, the plan rows, each photograph found (src and width); exit 0 when the site is not
//   photo-led or meets both counts, 1 otherwise, 2 on bad arguments or a missing SEARCH.md or DNA.md.
// DO NOT USE FOR: judging photo quality or honesty (stand-ins stay owed: owed-facts.md), or sites whose category
//   is not photo-led (it reports and passes).
import fs from "node:fs";
import path from "node:path";
import { chromium, launchOpts, gotoSafe } from "../../../scripts/browser.mjs";

const a = process.argv.slice(2);
const opt = (k, d) => { const i = a.indexOf(`--${k}`); return i < 0 ? d : a[i + 1]; };
const pos = a.filter((x, i) => !x.startsWith("--") && !(i > 0 && a[i - 1].startsWith("--")));
const [site, url] = pos;
const MIN = Number(opt("min", 3)), W = Number(opt("width", 1440));
const read = (f) => (site && fs.existsSync(path.join(site, f)) ? fs.readFileSync(path.join(site, f), "utf8") : null);
const search = read("SEARCH.md"), dna = read("DNA.md");
if (!search || !dna || !/^https?:\/\//.test(url || "") || !(MIN >= 1)) { console.error("usage: node photo-check.mjs <site-folder> <url> [--min 3] [--width 1440]  (needs SEARCH.md and DNA.md)"); process.exit(2); }

const cat = (search.split("## Site category")[1] || "").split("\n## ")[0];
const prof = Number((cat.match(/\*\*\s*(\d)\./) || cat.match(/\b(\d)\.\s+[A-Z]/) || [])[1]);
const photoLed = [1, 2, 3, 5, 7, 8].includes(prof);
console.log(`Category: profile ${Number.isFinite(prof) ? prof : "not found"} (${photoLed ? "photo-led" : "not photo-led"})`);
if (!Number.isFinite(prof)) { console.log("FAIL SEARCH.md \"Site category\" names no niche profile number (optimize niche-profiles.md)."); process.exit(1); }
if (!photoLed) { console.log("PASS: not a photo-led category; drawings and animation may carry the imagery."); process.exit(0); }

const plan = (dna.split("## Imagery plan")[1] || "").split("\n## ")[0].split("\n").filter((l) => l.startsWith("| ") && !/^\|\s*-/.test(l) && !/^\|\s*Beat/.test(l));
const photoRows = plan.filter((l) => /\bphoto/i.test(l.split("|")[2] || ""));
console.log(`DNA.md Imagery plan: ${photoRows.length} photo row(s) of ${plan.length}`);

const browser = await chromium.launch(launchOpts());
let photos = [];
try {
  const page = await browser.newPage({ serviceWorkers: "block", viewport: { width: W, height: 900 } });
  page.setDefaultTimeout(30000);
  await gotoSafe(page, url, { waitUntil: "networkidle" });
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 700) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(250); } // load lazy images
  photos = await page.evaluate(() => {
    const raster = /\.(jpe?g|webp|avif|png)(\?|$)|^data:image\/(jpe?g|webp|avif|png)/i;
    const out = [];
    for (const img of document.querySelectorAll("img")) {
      const src = img.currentSrc || img.src, r = img.getBoundingClientRect();
      if (raster.test(src) && img.naturalWidth >= 240 && r.width >= 240) out.push({ src: src.slice(0, 120), w: Math.round(r.width) });
    }
    for (const el of document.querySelectorAll("body *")) {
      const cs = getComputedStyle(el), bg = cs.backgroundImage, m = bg && bg.match(/url\("?([^")]+)"?\)/);
      const r = el.getBoundingClientRect();
      // A repeating background or a grain, noise, paper or pattern file is a texture, not a photograph.
      const texture = (m && /grain|noise|texture|pattern|paper/i.test(m[1])) || !/no-repeat/.test(cs.backgroundRepeat);
      if (m && raster.test(m[1]) && !texture && r.width >= 240 && r.height >= 160) out.push({ src: m[1].slice(0, 120), w: Math.round(r.width) });
    }
    return out;
  });
} catch (e) { console.error(`photo-check: ${e.message}`); await browser.close(); process.exit(1); }
await browser.close();
const uniq = [...new Map(photos.map((p) => [p.src, p])).values()];
for (const p of uniq) console.log(`  photo ${p.w}px  ${p.src}`);
const ok = photoRows.length >= MIN && uniq.length >= MIN;
console.log(ok ? `\nPASS: photo-led site with ${photoRows.length} photo slots planned and ${uniq.length} photographs on the page.`
  : `\nFAIL: photo-led site (archetypes.md "must be real") needs ${MIN} or more photo rows in DNA.md "Imagery plan" and ${MIN} or more photographs on the page; found ${photoRows.length} and ${uniq.length}. Products, place and people are photographs (client's own, or photoreal stand-ins owed until supplied: imagery.md section 6). If the plan changed after the lock, edit the Imagery plan table rows themselves; a note below it is not read.`);
process.exit(ok ? 0 : 1);
