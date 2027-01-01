// PreToolUse (Write|Edit|MultiEdit): no site code before the brief exists.
// Blocks edits to app/, components/, src/, blocks/, lib/ in a site that lacks
// BRIEF.md, STORY.md or DNA.md. A site with a .factory-legacy file is exempt.
// Also blocks them once DNA.md is locked (on or after RULE_DATE) until DNA.md holds
// "Component list approved:" (build skill, Build step "Component board" STOP).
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
if (missing.length === 0) {
  const dna = fs.readFileSync(path.join(site, "DNA.md"), "utf8");
  const status = dna.match(/^\W*Status\W.*$/m)?.[0] ?? "";
  const iso = /\d{4}-\d{2}-\d{2}/;
  const date = status.match(/lock date\W*(\d{4}-\d{2}-\d{2})/i)?.[1] ?? status.match(iso)?.[0];
  // The untouched template line reads "exploring / locked (lock date: )": still exploring. A filled date means locked.
  const locked = /\blocked\b/i.test(status) && (!/exploring/i.test(status) || Boolean(date));
  if (!locked) process.exit(0);
  const RULE_DATE = "2027-01-01"; // directions locked earlier predate the rule
  if (date && date < RULE_DATE) process.exit(0);
  const approved = dna.match(/^\W*Component list approved\W*(\d{4}-\d{2}-\d{2})/m)?.[1];
  if (approved && date && approved >= date) process.exit(0);
  block(
    `Blocked by site-factory: ${path.basename(site)}'s direction is locked but its component list is not approved` +
      (approved ? ` since the lock (approval ${approved} is older than the lock date ${date})` : "") + ". " +
      `Show the owner the component board in docs/components/BOARD.md (every section, its moment, the component, ` +
      `its source and licence, a picture of each; build skill, Direction step) and wait for their answer in this session. ` +
      `Then add a line to DNA.md: Component list approved: <YYYY-MM-DD>, answer: <the owner's words>. ` +
      (date ? "" : `DNA.md's Status line has no lock date; write it as Status: locked (lock date: YYYY-MM-DD). `)
  );
}

block(
  `Blocked by site-factory: ${path.basename(site)} has no ${missing.join(", ")}. ` +
    `Site code is not written before the brief. Run the new-site skill (intake, BRIEF.md) ` +
    `and then the site-brief skill (STORY.md, DNA.md). ` +
    `If this is an older site built before the factory existed, ask the owner whether to ` +
    `backfill the three files or mark it with an empty .factory-legacy file.`
);
