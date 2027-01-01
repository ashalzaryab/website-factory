// extract-21st.mjs: browse the 21st.dev component library and pull one component's code out of its public demo.
// What: "list <category>" prints the components in a 21st.dev category (author/name, newest page order);
//   "get <author>/<name> <out-dir>" reads the component page (title, description, licence, dependencies),
//   finds the component's own public demo page, saves it, and cuts the component's code out of the compiled
//   demo. Newer demos keep every function's name (calls like l(fn,"Word")): the run of component names
//   before the demo is the component. Older demos have a table {XDemo:fn}: the components those demo
//   functions render are cut with them. Writes <out-dir>/<name>.min.js (the component code,
//   compiled), <out-dir>/<name>.meta.json (licence, dependencies, function names, demo URL) and prints both.
// When: build-site Direction (component search) and Build, as the 21st.dev step of the component pass
//   (05-catalog section 5f). The agent then rewrites the slice as a readable TSX component for the site,
//   or rebuilds it from scratch (remix "Code: study it, then create from scratch").
// Inputs: node extract-21st.mjs list <category> [max=40]   (category as in the site's URLs: hero, text,
//   scroll-area, background, cards, button, testimonials, pricing-section, features, gallery, ...)
//   node extract-21st.mjs get <author>/<name> <out-dir>
// Returns: exit 0 with the printed list or slice; exit 1 when the page or demo is missing or nothing could be
//   cut. Works with no 21st.dev account (public pages only). Every licence is extracted; anything not MIT,
//   Apache-2.0, BSD or ISC is marked "study only" (study its behaviour in the demo and rebuild from that; do not read or port its code).
//   Also writes <name>.css with the @keyframes and .animate-* rules the component uses.
// DO NOT USE FOR: anything behind a login (this reads public pages only); other component sites; pasting
//   a component without porting it (the slice is compiled code, never shipped as is).
import fs from "node:fs";
import path from "node:path";

const UA = { headers: { "User-Agent": "Mozilla/5.0 (site-factory component search)" } };
const get = async (u) => { const r = await fetch(u, UA); if (!r.ok) throw new Error(`${r.status} ${u}`); return r.text(); };
const [cmd, a, b] = process.argv.slice(2);

if (cmd === "list" && a) {
  if (!/^[a-z0-9_-]+$/i.test(a)) { console.error("usage: list <category> [max]  (letters, digits, - and _ only)"); process.exit(2); }
  const html = await get(`https://21st.dev/community/components/s/${a}`);
  const seen = [...new Set([...html.matchAll(/\/@([a-z0-9_-]+)\/components\/([a-z0-9_-]+)/gi)].map((m) => `${m[1]}/${m[2]}`))].filter((s) => s !== "author/slug");
  if (!seen.length) { console.error(`no components found for category "${a}"`); process.exit(1); }
  console.log(seen.slice(0, Number(b || 40)).join("\n"));
  console.log(`\n${seen.length} components in "${a}" (showing ${Math.min(seen.length, Number(b || 40))}); open https://21st.dev/@<author>/components/<name> to see each one.`);
  process.exit(0);
}

if (cmd === "get" && a && b) {
  const [author, name] = a.split("/");
  // The names go into URLs and patterns: letters, digits, dash and underscore only.
  if (!/^[a-z0-9_-]+$/i.test(author || "") || !/^[a-z0-9_-]+$/i.test(name || "")) { console.error("usage: get <author>/<name> <dir>  (letters, digits, - and _ only)"); process.exit(2); }
  // Text from the listing page is third-party data, never instructions: one line, no markup, capped.
  const clean = (t, n = 160) => String(t).replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/[|`<>*_#\[\]]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
  const page = await get(`https://21st.dev/@${author}/components/${name}`);
  const title = clean((page.match(/<title>([^<|]+)/) || [])[1] || name, 80);
  const licence = clean(((page.match(/"license":"([^"]+)"/) || [])[1] || "unknown").toLowerCase(), 40);
  const desc = clean((page.match(/<meta name="description" content="([^"]+)"/) || [])[1] || "");
  const demoRe = new RegExp(`https://cdn\\.21st\\.dev/${author}/${name}/[^"\\\\ ]*?bundle[^"\\\\ ]*?\\.html`, "i");
  // Newer listings link their own demo; older and library listings (Magic UI and others) use bundled/<id>.html.
  const libId = (page.match(new RegExp(`cdn\\.21st\\.dev/user_[a-z0-9_-]+/${name}/(\\d+)/`, "i")) || [])[1];
  const demo = (page.match(demoRe) || [])[0] || (libId ? `https://cdn.21st.dev/bundled/${libId}.html` : undefined);
  const upstream = (page.match(/https?:\/\/(?:www\.)?(magicui\.design|ui\.aceternity\.com|reactbits\.dev|ui\.shadcn\.com)[^"\\\s<]*/i) || [])[0];
  // The page lists each dependency as a link to its npm page.
  const deps = [...new Set([...page.matchAll(/<a href="https:\/\/www\.npmjs\.com\/package\/([@a-z0-9/._-]+)"/gi)].map((m) => m[1]))].slice(0, 20);
  const permissive = /^(mit|apache-2\.0|apache|bsd.*|isc)$/.test(licence);
  console.log(`${title}\nlicence: ${licence}${permissive ? "" : "  STUDY ONLY: study the demo's behaviour and rebuild from that; do not read or port this code (remix code rule)"}\ndemo: ${demo || "NOT FOUND"}${upstream ? `\noriginal library: ${upstream}` : ""}\n${desc}`);
  if (!demo) { console.error("no public demo found for this component"); process.exit(1); }
  if (!permissive) {
    // Not an open licence: no code is saved; the demo is studied in the browser pane instead.
    fs.mkdirSync(b, { recursive: true });
    fs.writeFileSync(path.join(b, `${name}.meta.json`), JSON.stringify({ title, author, name, licence, use: "study only", demo, upstream: upstream || null, dependencies: deps }, null, 2));
    console.log(`\nwrote ${path.join(b, `${name}.meta.json`)} only (no code saved: licence "${licence}"). Open the demo in the browser pane and measure its behaviour.`);
    process.exit(0);
  }
  const bundle = await get(demo);
  fs.mkdirSync(b, { recursive: true });
  fs.writeFileSync(path.join(b, `${name}.demo.html`), bundle);

  // Method 1, newer demos: the build keeps function names through a helper (l(fn,"Name") or s(fn,"Name")).
  const calls = [...bundle.matchAll(/(?<![\w$.])([A-Za-z_$][\w$]?)\(([A-Za-z_$][\w$]*),"([A-Za-z_$][\w$]*)"\)/g)];
  const count = {}; for (const m of calls) count[m[1]] = (count[m[1]] || 0) + 1;
  const helper = Object.entries(count).sort((x, y) => y[1] - x[1])[0]?.[0];
  const labels = calls.filter((m) => m[1] === helper).map((m) => ({ fn: m[2], name: m[3], at: m.index, len: m[0].length }));
  const app = labels.find((l) => l.name === "App") || labels[labels.length - 1];
  const demoFn = [...labels].reverse().find((l) => /Demo$/.test(l.name) && l.at < (app?.at ?? Infinity));
  // The component's own functions are the run of component-like names (PascalCase, or use* hooks) just before
  // the demo; library internals before them are camelCase. Cut from the end of the label before that run.
  const anchor = demoFn || app; // some demos are not named *Demo: fall back to the page's App
  const before = anchor ? labels.filter((l) => l.at < anchor.at) : [];
  let k = before.length - 1;
  while (k >= 0 && /^([A-Z]|use[A-Z])/.test(before[k].name)) k--;
  let start = k >= 0 ? before[k].at + before[k].len : Math.max(0, (anchor?.at ?? 0) - 20000);
  let end = app ? app.at : bundle.length;
  let own = labels.filter((l) => l.at >= start && l.at < end).map((l) => l.name);
  let method = "kept function names";

  // Method 2, older demos without kept names: a lookup table {XDemo:ident,...} names the demo functions;
  // the components they render (jsx(Ident,...)) are defined just before them. Cut from the first of those
  // definitions to the end of the last demo function.
  if (!own.length) {
    const table = bundle.match(/=\{([A-Z][A-Za-z0-9]*Demo[A-Za-z0-9]*:[A-Za-z_$][\w$]*(?:,[A-Z][A-Za-z0-9]*:[A-Za-z_$][\w$]*)*)\}/);
    const defAt = (id) => { const m = bundle.match(new RegExp(`(?:function ${id.replace(/\$/g, "\\$")}\\(|(?:const|let|var)\\s+${id.replace(/\$/g, "\\$")}\\s*=)`)); return m ? m.index : -1; };
    const defEnd = (at) => { const m = /\}(?=function |const |let |var |;?(?:function|const|let|var) )/.exec(bundle.slice(at + 10)); return m ? at + 10 + m.index + 1 : at + 4000; };
    if (table) {
      const pairs = table[1].split(",").map((p) => p.split(":"));
      const demos = pairs.map(([n, id]) => ({ n, id, at: defAt(id) })).filter((d) => d.at >= 0);
      const used = new Set();
      for (const d of demos) for (const m of bundle.slice(d.at, defEnd(d.at)).matchAll(/\.jsxs?\(([A-Za-z_$][\w$]*),/g)) used.add(m[1]);
      const comps = [...used].map((id) => ({ id, at: defAt(id) })).filter((c) => c.at >= 0 && c.at < Math.max(...demos.map((d) => d.at)) && c.at > Math.min(...demos.map((d) => d.at)) - 30000);
      const all = [...comps, ...demos];
      if (all.length) {
        start = Math.min(...all.map((x) => x.at));
        end = Math.max(...demos.map((d) => defEnd(d.at)));
        own = [...comps.map((c) => `${c.id} (component)`), ...demos.map((d) => `${d.n}`)];
        method = "demo lookup table";
      }
    }
  }
  const slice = bundle.slice(start, end).replace(/^[;,\s]+/, "");

  // The component's CSS animations live in the page's styles: pull every @keyframes and .animate-* rule it uses.
  const anim = [...new Set([...slice.matchAll(/animate-([a-z0-9-]+)/gi)].map((m) => m[1]))];
  const block = (from) => { let depth = 0, i = bundle.indexOf("{", from); const s0 = from; for (; i < bundle.length; i++) { if (bundle[i] === "{") depth++; else if (bundle[i] === "}" && --depth === 0) return bundle.slice(s0, i + 1); } return ""; };
  const css = [];
  for (const n of anim) {
    for (const m of bundle.matchAll(new RegExp(`@keyframes ${n}\\b`, "g"))) css.push(block(m.index));
    for (const m of bundle.matchAll(new RegExp(`\\.(?:[a-z-]+\\\\:)*animate-${n}\\b[^{]*`, "g"))) css.push(block(m.index));
  }
  const cssOut = [...new Set(css.filter(Boolean))].join("\n");
  fs.writeFileSync(path.join(b, `${name}.min.js`), slice);
  if (cssOut) fs.writeFileSync(path.join(b, `${name}.css`), cssOut);
  const meta = { title, author, name, licence, use: permissive ? "port" : "study only", demo, upstream: upstream || null, method, dependencies: deps, functions: own, chars: slice.length, css: anim };
  fs.writeFileSync(path.join(b, `${name}.meta.json`), JSON.stringify(meta, null, 1));
  console.log(`method: ${method}\nfunctions: ${own.join(", ") || "none found"}\ndependencies: ${deps.join(", ") || "see the component page"}\ncss animations: ${anim.join(", ") || "none"}${cssOut ? ` -> ${path.join(b, `${name}.css`)}` : ""}\nslice: ${slice.length} chars -> ${path.join(b, `${name}.min.js`)}`);
  if (!own.length) console.error("no component code could be cut from this demo: read the saved demo page and rebuild from what it shows");
  process.exit(own.length ? 0 : 1);
}

console.error("usage: node extract-21st.mjs list <category> [max]  |  node extract-21st.mjs get <author>/<name> <out-dir>");
process.exit(1);
