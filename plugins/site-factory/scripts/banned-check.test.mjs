// Self-check for banned-check.mjs. Run: node banned-check.test.mjs  (exits 1 on any failure)
// Builds a throwaway workspace in the OS temp folder (website-factory/LEDGER.md plus one site with package.json),
// writes each case to a file in it, and runs the hook with that file as the tool input.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const script = path.join(here, "banned-check.mjs");
const ws = fs.mkdtempSync(path.join(os.tmpdir(), "sf-banned-"));
fs.mkdirSync(path.join(ws, "website-factory"), { recursive: true });
fs.writeFileSync(path.join(ws, "website-factory", "LEDGER.md"), "# ledger\n");
// An isolated settings folder with this test's workspace registered (hooks act only in registered workspaces).
process.env.XDG_CONFIG_HOME = fs.mkdtempSync(path.join(os.tmpdir(), "sf-conf-"));
const { trustWorkspace } = await import("./lib.mjs");
trustWorkspace(ws);
const site = path.join(ws, "own", "test-site");
fs.mkdirSync(site, { recursive: true });
fs.writeFileSync(path.join(site, "package.json"), "{}\n");

const run = (rel, text) => {
  const file = path.join(site, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  return spawnSync(process.execPath, [script], { input: JSON.stringify({ tool_input: { file_path: file } }) }).status;
};
const DASH = String.fromCharCode(0x2014);
const cases = [
  ["app/api/chat/route.ts", 'import { anthropic } from "@ai-sdk/anthropic";\nexport const m = anthropic("claude-haiku-5-5");\n', 0],
  ["app/api/chat/route.ts", "const key = process.env.ANTHROPIC_API_KEY;\n", 2],
  ["components/chat/ChatWidget.tsx", "const k = process.env.ANTHROPIC_API_KEY;\n", 2],
  ["lib/chat/limits.ts", "if (!process.env.ANTHROPIC_API_KEY) throw new Error('x');\n", 2],
  ["src/app/page.tsx", "const k = process.env.ANTHROPIC_API_KEY;\n", 2],
  ["components/chat/ChatWidget.tsx", "const site = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;\n", 0],
  ["components/chat/ChatWidget.tsx", "const k = process.env.NEXT_PUBLIC_ANTHROPIC_KEY;\n", 2],
  ["app/page.tsx", "const s = process.env.NEXT_PUBLIC_STRIPE_SECRET;\n", 2],
  ["app/page.tsx", "const u = process.env.NEXT_PUBLIC_SITE_URL;\n", 0],
  [".env.example", "ANTHROPIC_API_KEY=\n", 0],
  ["docs/notes.md", "The route reads ANTHROPIC_API_KEY from the host.\n", 0],
  ["app/page.tsx", `export const t = "a ${DASH} b";\n`, 2],
  ["app/layout.tsx", 'import { Inter } from "next/font/google";\n', 2],
  ["app/layout.tsx", 'import {\n  Fraunces,\n  Inter,\n} from "next/font/google";\n', 2],
  ["app/layout.tsx", 'import {\n  Space_Grotesk as Sans,\n} from "next/font/google";\n', 2],
  ["app/layout.tsx", 'import { Inter_Tight, Fraunces } from "next/font/google";\n', 0],
  ["app/globals.css", "body { font-family: 'Inter Tight', sans-serif; }\n", 0],
  ["app/globals.css", ":root { --font-sans: Inter Tight, system-ui; }\n", 0],
  ["app/globals.css", "body { font-family: Inter, sans-serif; }\n", 2],
  ["app/globals.css", ":root { --font-sans: 'Space Grotesk', sans-serif; }\n", 2],
];
let failed = 0;
for (const [rel, text, want] of cases) {
  const got = run(rel, text);
  if (got !== want) { failed++; console.log(`FAIL want ${want} got ${got}: ${rel}: ${text.trim().slice(0, 60)}`); }
}
fs.rmSync(ws, { recursive: true, force: true });
console.log(failed ? `${failed} failed` : `all ${cases.length} passed`);
process.exit(failed ? 1 : 0);
