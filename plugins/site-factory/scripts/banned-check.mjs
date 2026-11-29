// PostToolUse (Write|Edit|MultiEdit): zero-exception text and secret rules inside a site.
// 1) No em-dash characters anywhere in site source or brief files.
// 2) No Inter or Space Grotesk loaded as a site font (skipped for .factory-legacy sites).
// 3) Chat secrets (build-site chat-and-mascot.md PART C): no code under app/, components/, lib/ or src/ names
//    ANTHROPIC_API_KEY (the provider reads it from the environment itself), and no NEXT_PUBLIC_ variable whose
//    name holds KEY or SECRET except NEXT_PUBLIC_TURNSTILE_SITE_KEY. Applies to legacy sites too.
// The tool has already run, so exit 2 hands the reason to Claude to fix.
import fs from "node:fs";
import path from "node:path";
import { readInput, findWorkspace, findSite, inBuildOutput, block } from "./lib.mjs";

const input = readInput();
const file = input?.tool_input?.file_path;
if (!file || inBuildOutput(file)) process.exit(0);
if (!/\.(tsx?|jsx?|mjs|css|mdx?|json|html|txt)$/i.test(file)) process.exit(0);
if (/(package-lock|tsconfig\.tsbuildinfo)/.test(file)) process.exit(0);

const ws = findWorkspace(file);
if (!ws) process.exit(0);
const site = findSite(file, ws);
if (!site) process.exit(0);

let text;
try {
  text = fs.readFileSync(file, "utf8");
} catch {
  process.exit(0);
}

const EM_DASH = String.fromCharCode(0x2014);
const problems = [];
const lines = text.split("\n");
const dashLines = [];
lines.forEach((l, i) => {
  if (l.includes(EM_DASH)) dashLines.push(i + 1);
});
if (dashLines.length) {
  problems.push(
    `em-dash character on line(s) ${dashLines.slice(0, 12).join(", ")}. Use a comma, period or parentheses.`
  );
}

// Sites built before the factory (marked .factory-legacy) keep the em-dash rule only.
const legacy = fs.existsSync(path.join(site, ".factory-legacy"));
const fontHits = [];
// "Inter Tight" is a different family and is allowed; Inter_Tight never matches \bInter\b in an import.
const BANNED_CSS = /\b(Inter(?!\s+Tight)|Space Grotesk)\b/i;
(legacy ? [] : lines).forEach((l, i) => {
  const familyDecl = /font-family\s*:[^;]*/i.exec(l)?.[0];
  const fontVar = /--font-[a-z-]+\s*:[^;]*/i.exec(l)?.[0];
  if ((familyDecl && BANNED_CSS.test(familyDecl)) || (fontVar && BANNED_CSS.test(fontVar))) fontHits.push(i + 1);
});
// next/font/google imports, single or multi-line: import { Inter, Fraunces } from "next/font/google".
if (!legacy) for (const m of text.matchAll(/import\s*\{([^}]*)\}\s*from\s*["']next\/font\/google["']/g)) {
  if (/\b(Inter|Space_Grotesk)\b/.test(m[1])) fontHits.push(text.slice(0, m.index).split("\n").length);
}
fontHits.sort((a, b) => a - b);
if (fontHits.length) {
  problems.push(
    `banned font (Inter or Space Grotesk) on line(s) ${fontHits.slice(0, 12).join(", ")}. Use the type pair in DNA.md.`
  );
}

const rel = path.relative(site, path.resolve(file)).split(path.sep);
const inCode = ["app", "components", "lib", "src"].includes(rel[0]) && /\.(tsx?|jsx?|mjs|cjs)$/i.test(file);
if (inCode) {
  const keyLines = [];
  const pubLines = [];
  lines.forEach((l, i) => {
    if (l.includes("ANTHROPIC_API_KEY")) keyLines.push(i + 1);
    for (const m of l.matchAll(/NEXT_PUBLIC_[A-Z0-9_]+/g)) {
      if (/KEY|SECRET/.test(m[0]) && m[0] !== "NEXT_PUBLIC_TURNSTILE_SITE_KEY") pubLines.push(`${i + 1} (${m[0]})`);
    }
  });
  if (keyLines.length) {
    problems.push(
      `ANTHROPIC_API_KEY named on line(s) ${keyLines.slice(0, 12).join(", ")}. The Anthropic provider reads it from the environment itself; remove the reference (chat-and-mascot.md PART C).`
    );
  }
  if (pubLines.length) {
    problems.push(
      `public env variable named like a key or secret on line(s) ${pubLines.slice(0, 12).join(", ")}. NEXT_PUBLIC_ values ship to every visitor; keep secrets server-only (only NEXT_PUBLIC_TURNSTILE_SITE_KEY is allowed).`
    );
  }
}

if (problems.length === 0) process.exit(0);
block(
  `site-factory check failed for ${path.relative(ws, path.resolve(file))}:\n- ` +
    problems.join("\n- ") +
    `\nFix every occurrence in this file, then search the site for the same pattern.`
);
