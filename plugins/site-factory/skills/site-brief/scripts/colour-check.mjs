// Third-colour palette checker.
// Usage: node colour-check.mjs palettes.json   (prints a report, writes <input>-report.json next to the input;
//        exits 1 if any check FAILs, 0 if all pass)
// Input: { "<name>": { "bg": "oklch(L C H)", "ink": "...", "accent": "...", "third": "...",
//                      "thirdText": "... (optional darker shade for small text)", "dark": { same keys, optional } } }
// Every check prints PASS/FAIL against the thresholds in colour.md section 3, step 5.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const parse = (s) => { const m = s.match(/oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)/); if (!m) throw new Error('not oklch(): ' + s); return m.slice(1).map(Number); };
const toLab = ([L, C, H]) => [L, C * Math.cos(H * Math.PI / 180), C * Math.sin(H * Math.PI / 180)];
function labToLin([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}
function linToLab([R, G, B]) {
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B), m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B), s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
const clamp = (x) => Math.max(0, Math.min(1, x));
const inGamut = (lin) => lin.every((v) => v >= -0.001 && v <= 1.001);
const enc = (x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);
const hex = (lin) => '#' + lin.map((v) => Math.round(255 * enc(clamp(v))).toString(16).padStart(2, '0')).join('');
const lum = (lin) => { const c = lin.map(clamp); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
// Machado, Oliveira and Fernandes (2009) full-severity matrices, applied to linear RGB
const CVD = {
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
};
const sim = (lin, M) => M.map((r) => r[0] * clamp(lin[0]) + r[1] * clamp(lin[1]) + r[2] * clamp(lin[2]));
const dist = (a, b) => { const p = linToLab(a), q = linToLab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
const dH = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
const f2 = (x) => x.toFixed(2);

export function check(p) {
  const c = Object.fromEntries(Object.entries(p).filter(([, v]) => typeof v === 'string').map(([k, v]) => [k, { lch: parse(v), lin: labToLin(toLab(parse(v))) }]));
  const out = { colours: {}, checks: [] };
  for (const [k, v] of Object.entries(c)) out.colours[k] = { oklch: p[k], hex: hex(v.lin), inSRGB: inGamut(v.lin) };
  const T = c.third, A = c.accent, B = c.bg, I = c.ink, TT = c.thirdText || c.third;
  const add = (name, value, pass, rule) => out.checks.push({ name, value, pass, rule });
  const chromatic = ['bg', 'ink', 'accent'].filter((k) => c[k].lch[1] >= 0.08);
  if (A.lch[1] >= 0.04) add('hue gap third vs accent (deg)', +dH(T.lch[2], A.lch[2]).toFixed(0), +dH(T.lch[2], A.lch[2]).toFixed(0) >= 90, '>= 90, target 120-180');
  else add('hue gap third vs accent (deg)', 'n/a, accent is neutral', true, 'skipped when accent C < 0.04');
  for (const k of chromatic.filter((k) => k !== 'accent')) add(`hue gap third vs ${k} (deg)`, +dH(T.lch[2], c[k].lch[2]).toFixed(0), +dH(T.lch[2], c[k].lch[2]).toFixed(0) >= 90, '>= 90 vs any base colour with C >= 0.08');
  const baseC = Math.max(B.lch[1], I.lch[1]);
  add('third chroma minus max base chroma', +(T.lch[1] - baseC).toFixed(3), +(T.lch[1] - baseC).toFixed(3) >= 0.08, '>= 0.08 (it must be the loudest thing on the page)');
  add('third chroma (absolute)', T.lch[1], T.lch[1] >= 0.13, '>= 0.13');
  add('lightness gap third vs accent', +Math.abs(T.lch[0] - A.lch[0]).toFixed(2), +Math.abs(T.lch[0] - A.lch[0]).toFixed(2) >= 0.08, '>= 0.08 so they differ in greyscale');
  add('contrast third vs bg (non-text)', +f2(ratio(T.lin, B.lin)), ratio(T.lin, B.lin) >= 3, '>= 3:1 if it marks anything meaningful (WCAG 1.4.11); else decorative only');
  add('contrast thirdText vs bg (text)', +f2(ratio(TT.lin, B.lin)), ratio(TT.lin, B.lin) >= 4.5, '>= 4.5:1 for body-size text in the third colour');
  const labels = [['ink', ratio(I.lin, T.lin)], ['white', ratio([1, 1, 1], T.lin)], ['black', ratio([0, 0, 0], T.lin)]].sort((a, b) => b[1] - a[1]);
  add('best text-on-third-fill contrast', `${f2(labels[0][1])} (${labels[0][0]}; white gives ${f2(ratio([1, 1, 1], T.lin))})`, labels[0][1] >= 4.5, '>= 4.5:1, use the named label colour');
  for (const [k, M] of Object.entries(CVD)) {
    const d = dist(sim(T.lin, M), sim(A.lin, M));
    add(`${k}: OKLab distance accent vs third`, +d.toFixed(3), +d.toFixed(3) >= 0.1, '>= 0.10 (still two colours)');
    const db = dist(sim(T.lin, M), sim(B.lin, M));
    add(`${k}: OKLab distance third vs bg`, +db.toFixed(3), +db.toFixed(3) >= 0.15, '>= 0.15 (still pops)');
  }
  const lineOk = ratio(T.lin, B.lin) >= 3;
  out.usageMode = lineOk ? 'third may be used as fill, line, icon, large text (>= 24px or 19px bold) on bg'
    : 'third fails 3:1 on bg: use it ONLY as a fill behind ink text, or as decoration; never as a line, icon or text on bg';
  // Fill-only mode: colour.md section 3 step 5 allows the on-bg contrast lines and the tritan third-vs-bg line to fail.
  if (!lineOk) for (const ch of out.checks) if (!ch.pass && (/^contrast third(Text)? vs bg/.test(ch.name) || ch.name === "tritan: OKLab distance third vs bg")) ch.exempt = true;
  return out;
}

// realpath on both sides: a space in the path or a symlinked script must still run the CLI
if (process.argv[1] && fs.realpathSync(path.resolve(process.argv[1])) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  // self-check: white on black is 21:1, and red/green collapse under deutan
  const w = labToLin(toLab([1, 0, 0])), k = labToLin(toLab([0, 0, 0]));
  if (Math.abs(ratio(w, k) - 21) > 0.05) throw new Error('contrast self-check failed');
  const red = labToLin(toLab(parse('oklch(0.63 0.2 29)'))), green = labToLin(toLab(parse('oklch(0.63 0.2 142)')));
  if (dist(sim(red, CVD.deutan), sim(green, CVD.deutan)) > dist(red, green) / 2) throw new Error('cvd self-check failed');
  const file = process.argv[2];
  if (!file) { console.error('usage: node colour-check.mjs palettes.json'); process.exit(2); }
  const input = JSON.parse(fs.readFileSync(file));
  const report = {};
  for (const [name, pal] of Object.entries(input)) {
    for (const [mode, p] of [['light', pal], ...(pal.dark ? [['dark', pal.dark]] : [])]) {
      const r = check(p); report[`${name} (${mode})`] = r;
      console.log(`\n## ${name} (${mode})`);
      for (const [k, v] of Object.entries(r.colours)) console.log(`  ${k.padEnd(10)} ${v.hex}  ${v.oklch}${v.inSRGB ? '' : '  OUT OF sRGB'}`);
      for (const ch of r.checks) console.log(`  ${ch.pass ? 'PASS' : ch.exempt ? 'EXEMPT (fill-only)' : 'FAIL'}  ${ch.name}: ${ch.value}   [${ch.rule}]`);
      console.log('  MODE  ' + r.usageMode);
    }
  }
  fs.writeFileSync(file.replace(/\.json$/, '') + '-report.json', JSON.stringify(report, null, 1));
  if (Object.values(report).some((r) => r.checks.some((ch) => !ch.pass && !ch.exempt))) process.exit(1);
}
