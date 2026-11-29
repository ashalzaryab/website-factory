// PreToolUse (Write|Edit|MultiEdit): no site code before the brief exists.
// Blocks edits to app/, components/, src/, blocks/, lib/ in a site that lacks
// BRIEF.md, STORY.md or DNA.md. A site with a .factory-legacy file is exempt.
import fs from "node:fs";
import path from "node:path";
import { readInput, findWorkspace, findSite, inBuildOutput, block } from "./lib.mjs";

const input = readInput();
const file = input?.tool_input?.file_path;
if (!file || inBuildOutput(file)) process.exit(0);

const ws = findWorkspace(file);
if (!ws) process.exit(0);
const site = findSite(file, ws);
if (!site) process.exit(0);
if (fs.existsSync(path.join(site, ".factory-legacy"))) process.exit(0);

const rel = path.relative(site, path.resolve(file)).split(path.sep);
const codeDirs = new Set(["app", "components", "src", "blocks", "lib"]);
if (!codeDirs.has(rel[0])) process.exit(0);

const missing = ["BRIEF.md", "STORY.md", "DNA.md"].filter(
  (f) => !fs.existsSync(path.join(site, f))
);
if (missing.length === 0) process.exit(0);

block(
  `Blocked by site-factory: ${path.basename(site)} has no ${missing.join(", ")}. ` +
    `Site code is not written before the brief. Run the new-site skill (intake, BRIEF.md) ` +
    `and then the site-brief skill (STORY.md, DNA.md). ` +
    `If this is an older site built before the factory existed, ask the owner whether to ` +
    `backfill the three files or mark it with an empty .factory-legacy file.`
);
