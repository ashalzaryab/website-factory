// browser.mjs: one place where every site-factory script gets its headless browser.
// What: exports `chromium` (Playwright) loaded from the plugin's own pinned tools (tools/node_modules), and
//   `launchOpts` (an explicit binary only when CHROME is set; otherwise Playwright's installed headless shell).
//   Run directly (`node browser.mjs --path`) it prints the headless shell's path, for Lighthouse's --chrome-path.
// When: imported by the verify-site and build-site browser scripts; --path from the Lighthouse commands.
// Inputs: env PW_CORE (a playwright-core folder) and CHROME (a browser binary) override the defaults.
// Returns: the module exports; with --path, the binary path on stdout (exit 1 with the fix if tools are missing).
// DO NOT USE FOR: anything shipped in a site; sites never depend on these tools.
import { createRequire } from "node:module";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// Installed plugins run from a cache copy without node_modules, so setup.mjs records where it installed the
// tools in a per-user file. Only three places are trusted: PW_CORE, this plugin's own tools, that record.
// Never a folder found by searching from the current directory (a downloaded folder could plant one).
export const recordFile = path.join(process.env.XDG_CONFIG_HOME || path.join(os.homedir(), ".config"), "site-factory", "tools-path");
const own = path.join(root, "tools", "node_modules", "playwright-core");
let recorded = "";
try { recorded = path.join(fs.readFileSync(recordFile, "utf8").trim(), "node_modules", "playwright-core"); } catch {}
const pw = process.env.PW_CORE || [own, recorded].find((c) => c && fs.existsSync(c)) || own;
const setup = `node "${path.join(root, "scripts", "setup.mjs")}"`;
if (!fs.existsSync(pw)) {
  console.error(`site-factory tools are not installed (looked for ${pw}). Run once: ${setup}`);
  process.exit(1);
}
export const toolsRoot = path.resolve(pw, "..", ".."); // the folder holding node_modules/
export const { chromium } = createRequire(import.meta.url)(pw);
export const launchOpts = (extra = {}) => (process.env.CHROME ? { executablePath: process.env.CHROME, ...extra } : { ...extra });

if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv.includes("--path")) {
  if (process.env.CHROME) { console.log(process.env.CHROME); process.exit(0); }
  try {
    const b = await chromium.launchServer(); // a server exposes the browser process, a plain launch does not
    const exe = b.process()?.spawnfile;
    await b.close();
    if (!exe) throw new Error("no browser process");
    console.log(exe);
  } catch (e) {
    console.error(`No headless browser found (${e.message.split("\n")[0]}). Run once: ${setup}`);
    process.exit(1);
  }
}
