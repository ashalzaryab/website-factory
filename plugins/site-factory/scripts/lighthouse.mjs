// lighthouse.mjs: run the factory's pinned Lighthouse (13.6.0) against a URL with Playwright's headless shell.
// What: finds the tools installed by setup.mjs, starts no browser of its own beyond reading the headless shell
//   path, then runs Lighthouse with --chrome-path set and --chrome-flags="--headless=new", passing every other
//   argument through (for example --only-categories=performance). Unless --output or --output-path is given, it
//   writes JSON and HTML reports into docs/verify/<YYYY-MM-DD>/lighthouse/ under the current folder (created) and
//   prints LCP, TBT and CLS from the JSON.
// When: verify-site gate 4, enrich "Speed", optimize lab runs; works from inside a site folder.
// Inputs: node lighthouse.mjs <url> [any lighthouse options]. Env CHROME overrides the browser.
// Returns: Lighthouse's own exit code and output, plus the report paths and the three metrics.
// DO NOT USE FOR: the site's own `npm run perf` (@lhci/cli in the site, optimize measurement.md).
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { chromium, toolsRoot } from "./browser.mjs";

const [url, ...rest] = process.argv.slice(2);
if (!url) { console.error("usage: node lighthouse.mjs <url> [lighthouse options]"); process.exit(2); }
let exe = process.env.CHROME;
if (!exe) { const b = await chromium.launchServer(); exe = b.process()?.spawnfile; await b.close(); }
const cli = path.join(toolsRoot, "node_modules", "lighthouse", "cli", "index.js");
const own = !rest.some((a) => /^--output(-path)?(=|$)/.test(a));
let base;
if (own) {
  const now = new Date(), pad = (n) => String(n).padStart(2, "0");
  const dir = path.resolve("docs", "verify", `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`, "lighthouse");
  fs.mkdirSync(dir, { recursive: true });
  const host = (() => { try { return new URL(url).host.replace(/[^a-z0-9.-]+/gi, "_"); } catch { return "page"; } })();
  base = path.join(dir, `${host}_${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`);
  rest.push("--output=json", "--output=html", `--output-path=${base}`);
}
const r = spawnSync(process.execPath, [cli, url, `--chrome-path=${exe}`, "--chrome-flags=--headless=new", ...rest], { stdio: "inherit" });
if (own && fs.existsSync(`${base}.report.json`)) {
  const a = JSON.parse(fs.readFileSync(`${base}.report.json`, "utf8")).audits || {};
  const v = (k) => a[k]?.numericValue;
  const ms = (x) => (x == null ? "n/a" : `${Math.round(x)} ms`);
  console.log(`\nReports: ${base}.report.json and .report.html`);
  console.log(`LCP ${ms(v("largest-contentful-paint"))}, TBT ${ms(v("total-blocking-time"))}, CLS ${v("cumulative-layout-shift") == null ? "n/a" : v("cumulative-layout-shift").toFixed(3)}`);
}
process.exit(r.status ?? 1);
