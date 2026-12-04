// illustrations-alive.mjs: proves every drawing on the page moves or reacts.
// What: finds every SVG, canvas and [data-illustration] element at least 120px on both sides (its own layout size,
//   offsetWidth or clientWidth, so a small stamp rotated 45 degrees is not counted by its larger rotated box),
//   scrolls it to the centre, compares two screenshots of its box 1.2 s apart (does it move?),
//   then moves the pointer over it and compares again (does it react?).
// When: verify-site gate 3, on every site: every drawing moves or reacts to the pointer.
// Inputs: node illustrations-alive.mjs <url> [width=1440]
//   env PW_CORE and CHROME override the tools from scripts/setup.mjs.
// Returns: one line per drawing (moves or STILL, reacts or no-reaction) and exit 1 if any drawing
//   is both STILL and no-reaction, or could not be measured. Hidden (zero size) drawings are listed as skip. Icons and logos under 120px are ignored.
//   Opt-out: an element marked [data-decorative] (a stamp, a texture, an ornament that is not a drawing) or
//   [data-through-line] (the page-height through-line, judged by the continuity scripts) is skipped with
//   everything inside it. Use it only for what is not an illustration; a drawing that should move stays unmarked.
// DO NOT USE FOR: proving a drawing responds to its own controls (use interact-pixels.mjs), or
//   reduced-motion behaviour (run the continuity scripts with reduced motion).
import { chromium, launchOpts, gotoSafe } from "../../../scripts/browser.mjs";

const [url, widthArg] = process.argv.slice(2);
if (!url) { console.error("usage: node illustrations-alive.mjs <url> [width=1440]"); process.exit(2); }
const W = Number(widthArg ?? 1440);

const browser = await chromium.launch(launchOpts());
const page = await browser.newPage({ serviceWorkers: "block", viewport: { width: W, height: 900 } });
await gotoSafe(page, url, { waitUntil: "networkidle" });
// Playwright's evaluate runs this fixed function in the test browser; no eval() of page content.
const n = await page.evaluate(() => {
  const els = [...document.querySelectorAll("svg, canvas, [data-illustration]")].filter((e) => {
    if (e.parentElement?.closest("svg")) return false;
    if (e.closest("[data-decorative], [data-through-line]")) return false;
    // Unrotated layout size: an outer <svg> has no offsetWidth, so clientWidth (neither includes transforms).
    const w = e.offsetWidth ?? e.clientWidth, h = e.offsetHeight ?? e.clientHeight;
    return w >= 120 && h >= 120;
  });
  els.forEach((e, i) => e.setAttribute("data-alive-check", String(i)));
  return els.length;
});

let dead = 0;
for (let i = 0; i < n; i++) {
  const loc = page.locator(`[data-alive-check="${i}"]`);
  try {
    await loc.evaluate((e) => e.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(1500);
    const box = await loc.boundingBox();
    if (!box || box.width < 1 || box.height < 1) { console.log(`skip   #${i} (hidden or zero size)`); continue; }
    const shot = () => page.screenshot({ clip: box });
    const a = await shot(); await page.waitForTimeout(1200); const b = await shot();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.waitForTimeout(600);
    const c = await shot();
    await page.mouse.move(0, 0);
    const moves = !a.equals(b), reacts = !b.equals(c);
    const where = await loc.evaluate((e) => {
      const sec = e.closest("section");
      const cap = (e.closest("figure")?.innerText || e.getAttribute("aria-label") || "").replace(/\s+/g, " ").slice(0, 60);
      return `${sec?.id || "?"} | ${cap}`;
    });
    if (!moves && !reacts) dead++;
    console.log(`${!moves && !reacts ? "FAIL " : "PASS "} ${moves ? "moves" : "STILL"} / ${reacts ? "reacts" : "no-reaction"}  #${i} ${where}`);
  } catch {
    // An error here means the drawing could not be proven, which is not a pass.
    dead++;
    console.log(`FAIL   #${i} (could not be measured: offscreen or detached; prove it separately)`);
  }
}
console.log(dead ? `\nFAIL: ${dead} drawing(s) neither move nor react.` : "\nPASS: every drawing moves or reacts.");
await browser.close();
process.exit(dead ? 1 : 0);
