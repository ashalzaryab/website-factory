// ideas-check.mjs: proves each step offered real ideas (build skill "The point"), not a token line.
// What: reads CHECKLIST.md (step name, status, date) and the BRIEF.md "Ideas offered" table. Every step marked done
//   (or done on or after --since <date>, for a site that began before it adopted this rule), or the one named with
//   --step, needs at least 2
//   ideas. Each idea must: say what and where in 8 words or more; cite why it fits (BRIEF.md, DNA.md, STORY.md,
//   SEARCH.md, REFERENCES.md, an approved site, LESSONS, an owner decision, or a kept reference by name); carry an
//   answer (picked, declined or pending); and not repeat an idea declined earlier.
// When: before a step is marked done (--step "<name>"), at every STOP, and in the end-of-session report. The quality
//   of the ideas is judged by the ideas-critic agent; this script checks that they exist and are grounded.
// Inputs: node ideas-check.mjs <site-folder> [--step "<step name>"] [--since YYYY-MM-DD]
// Returns: one line per step and per weak idea; exit 0 when every checked step passes, 1 otherwise, 3 when no step
//   was checked (nothing done since --since: not a pass), 2 on bad
//   arguments or a missing CHECKLIST.md or BRIEF.md.
// DO NOT USE FOR: judging whether an idea is good (ideas-critic agent), or steps finished before a site adopted the rule (pass --since).
import fs from "node:fs";
import path from "node:path";

const a = process.argv.slice(2);
const opt = (k, d) => { const i = a.indexOf(`--${k}`); return i < 0 ? d : a[i + 1]; };
const site = a.find((x, i) => !x.startsWith("--") && !(i > 0 && a[i - 1].startsWith("--")));
const since = opt("since", "0000-00-00"), only = opt("step");
const read = (f) => (site && fs.existsSync(path.join(site, f)) ? fs.readFileSync(path.join(site, f), "utf8") : null);
const checklist = read("CHECKLIST.md"), brief = read("BRIEF.md"), refs = read("REFERENCES.md") || "";
if (!checklist || !brief || !/^\d{4}-\d{2}-\d{2}$/.test(since)) { console.error('usage: node ideas-check.mjs <site-folder> [--step "<step name>"] [--since YYYY-MM-DD]  (needs CHECKLIST.md and BRIEF.md)'); process.exit(2); }

const cells = (l) => l.split("|").slice(1, -1).map((c) => c.trim());
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
const stepName = (label) => label.split(/:|\(/)[0].trim();
const rows = checklist.split("\n").filter((l) => /^\|\s*\d/.test(l)).map(cells).map((c) => ({ name: stepName(c[1] || ""), status: (c[2] || "").toLowerCase(), date: c[4] || "" }))
  .filter((r) => r.name && !/^optimise gate \d/i.test(r.name));
let steps = only ? [{ name: only, status: "checking", date: since }] : rows.filter((r) => r.status.startsWith("done") && r.date >= since);

const sec = (brief.split("## Ideas offered")[1] || "").split("\n## ")[0];
const ideas = sec.split("\n").filter((l) => l.startsWith("| ") && !/^\|\s*-/.test(l) && !/^\|\s*Date\b/.test(l)).map(cells)
  .map((c) => ({ date: c[0] || "", step: c[1] || "", idea: c[2] || "", why: c[3] || "", answer: (c[4] || "").toLowerCase() }));
const refNames = [...refs.matchAll(/^\|\s*([^|(]+?)\s*\(https?:/gm)].map((m) => m[1].split(",")[0].trim().toLowerCase()).filter((n) => n.length > 2);
const grounded = (why) => /\b(BRIEF|DNA|STORY|SEARCH|REFERENCES|approved|LESSONS|owner decision|from peers|reference|peer)\b/i.test(why) || refNames.some((n) => why.toLowerCase().includes(n));
const declined = ideas.filter((i) => /declin/.test(i.answer));

let fail = 0;
// Nothing checked is not a pass: exit 3 (not clean), as the secure gates do for a SKIPPED check.
if (!steps.length) { console.log(`NOTHING CHECKED: no step done since ${since}; pass --step for the current one.`); process.exit(3); }
for (const s of steps) {
  const key = norm(s.name).split(" ").slice(0, 2).join(" ");
  const mine = ideas.filter((i) => norm(i.step).startsWith(key) || norm(i.step).includes(norm(s.name)));
  const weak = [];
  for (const i of mine) {
    const why = [];
    if (i.idea.split(/\s+/).filter(Boolean).length < 8) why.push("under 8 words: say what and where");
    if (!grounded(i.why)) why.push("no grounding: cite BRIEF.md, DNA.md, STORY.md, a reference or an approved site");
    if (!/picked|declin|pending/.test(i.answer)) why.push("no answer recorded (picked, declined or pending)");
    const k = norm(i.idea).split(" ").slice(0, 8).join(" ");
    if (declined.some((d) => d !== i && d.date <= i.date && d.date !== "" && norm(d.idea).split(" ").slice(0, 8).join(" ") === k && i.date > d.date)) why.push("repeats an idea declined earlier");
    if (why.length) weak.push(`    weak: "${i.idea.slice(0, 70)}": ${why.join("; ")}`);
  }
  const good = mine.length - weak.length;
  const ok = good >= 2;
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${s.name}: ${mine.length} idea(s), ${good} well-formed (need 2)`);
  for (const w of weak) console.log(w);
}
console.log(fail ? `\nFAIL: ${fail} step(s) without 2 grounded ideas in BRIEF.md "Ideas offered" (build skill "The point").` : "\nPASS: every checked step offered 2 or more grounded ideas.");
process.exit(fail ? 1 : 0);
