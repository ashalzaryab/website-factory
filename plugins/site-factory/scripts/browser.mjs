// browser.mjs: one place where every site-factory script gets its headless browser.
// What: exports `chromium` (Playwright) loaded from the plugin's own pinned tools (tools/node_modules), and
//   `launchOpts` (an explicit binary only when CHROME is set; otherwise Playwright's installed headless shell), and
//   `gotoSafe` (page.goto that keeps a public page from leading the browser into a private network).
//   Run directly (`node browser.mjs --path`) it prints the headless shell's path, for Lighthouse's --chrome-path.
// When: imported by the verify-site and build-site browser scripts; --path from the Lighthouse commands.
// Inputs: env PW_CORE (a playwright-core folder) and CHROME (a browser binary) override the defaults.
// Returns: the module exports; with --path, the binary path on stdout (exit 1 with the fix if tools are missing).
// DO NOT USE FOR: anything shipped in a site; sites never depend on these tools.
import { createRequire } from "node:module";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { publicUrlProblem, isLocalUrl, fetchPinned, redirectMethod } from "./net.mjs";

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

// page.goto behind a network fence. Every request the page's context makes (sub-resource, frame, fetch, popup,
// redirect hop) to a public address is sent from here through net.mjs fetchPinned, which checks each address when the
// connection is made (so DNS rebinding cannot reach a private address); anything private or local is refused, and
// WebSockets are closed. The one exception is the start page's own site when it is not public (the owner's preview):
// its own origin, and when it runs on this machine any address on this machine, load directly (WebSockets only to its exact origin,
// for dev reload). Other private addresses (the local network, cloud metadata) stay refused even then. The exception
// holds only for requests from the page gotoSafe opened the preview in, from a frame showing the preview's own site
// (or a navigation of that page): another page in the context (a popup, an earlier public page) stays fenced. Each
// gotoSafe call sets the mode again, so a reused page can switch between a public page and the preview. Playwright follows redirects without asking the route again, so public requests are
// fetched with redirects off: a main-frame redirect is re-checked and followed by a new goto, any other redirect is
// followed here hop by hop (same protocol) or dropped. Cookies come from the context's store (a route handler does not
// see the browser's Cookie header; every cookie matching the URL is sent, SameSite and third-party rules are not
// applied) and Set-Cookie goes back through route.fulfill. Limits: a redirect sent by the
// owner's own preview is followed by the browser unchecked; service workers bypass routing, so create the page with
// serviceWorkers: "block". Returns page.goto's response.
const guarded = new WeakSet(); // contexts with the fence installed
const preview = new WeakMap(); // context -> { page, origin, local } of a non-public start page, or null while the start is public
const pending = new WeakMap(); // page -> main-frame redirect target seen during its current goto
const going = new WeakMap(); // page -> the URL gotoSafe is navigating it to right now
const wsRouted = new WeakSet(); // pages with the preview's WebSocket route
const ownSite = (ctx, url) => {
  const m = preview.get(ctx); if (!m) return false;
  try { return new URL(url).origin === m.origin || (m.local && isLocalUrl(url)); } catch { return false; }
};
// Is this request made by the preview: its page, from a frame showing the preview's own site. A navigation counts when
// it is the page's top frame, or a frame the preview itself holds that is still blank or on its own site; a foreign
// frame inside the preview (an embed, an ad) cannot navigate itself onto this machine.
const blank = (u) => !u || u === "about:blank" || u === "about:srcdoc";
const fromPreview = (ctx, req) => {
  const m = preview.get(ctx); if (!m) return false;
  let f; try { f = req.frame(); } catch { return false; } // a service worker's request has no frame
  if (f.page() !== m.page) return false;
  if (!req.isNavigationRequest()) return ownSite(ctx, f.url());
  const parent = f.parentFrame();
  // The frame must be blank or on the preview's own site (a foreign page shown in the preview cannot send it onto this
  // machine), or this is gotoSafe's own navigation of the page.
  const href = (u) => { try { return new URL(u).href; } catch { return u; } };
  if (!parent) return blank(f.url()) || ownSite(ctx, f.url()) || going.get(f.page()) === href(req.url());
  return (blank(f.url()) || ownSite(ctx, f.url())) && ownSite(ctx, parent.url());
};
export async function gotoSafe(page, url, opts) {
  const ctx = page.context();
  let origin = null; try { origin = new URL(url).origin; } catch {}
  // Only an address that is local by its spelling (this machine's names, or an IP literal) counts as the owner's preview.
  // A hostname that merely resolves to a private address could change its answer once the browser looks it up itself,
  // so it is fenced like a public page (and so loads nothing private).
  let host = ""; try { host = new URL(url).hostname.replace(/^\[|\]$/g, ""); } catch {}
  const isPreview = (await publicUrlProblem(url)) && (isLocalUrl(url) || net.isIP(host) !== 0);
  preview.set(ctx, isPreview ? { page, origin, local: isLocalUrl(url) } : null);
  // WebSocket routes carry no frame, so the preview's own ones are let through by a route on its page only (a page
  // route is asked before the context's, which closes every other WebSocket).
  if (preview.get(ctx) && !wsRouted.has(page)) {
    wsRouted.add(page);
    // Only to the preview's exact origin, and only while the page shows it (a WebSocket route does not say which frame opened it).
    const sameOrigin = (u) => { try { return new URL(u).origin === preview.get(ctx)?.origin; } catch { return false; } };
    await page.routeWebSocket(/.*/, (ws) => (preview.get(ctx)?.page === page && sameOrigin(page.url()) && sameOrigin(ws.url().replace(/^ws/, "http")) ? ws.connectToServer() : ws.close()));
  }
  if (!guarded.has(ctx)) {
    guarded.add(ctx);
    await ctx.routeWebSocket(/.*/, (ws) => ws.close());
    await ctx.route("**/*", async (route) => {
      const req = route.request();
      if (fromPreview(ctx, req) && ownSite(ctx, req.url())) return route.continue();
      let u = req.url(), method = req.method(), body = req.postDataBuffer(), headers = req.headers();
      try {
        for (let hop = 0; hop < 6; hop++) {
          if (await publicUrlProblem(u)) return route.abort("blockedbyclient");
          const cookie = (await ctx.cookies(u)).map((c) => `${c.name}=${c.value}`).join("; ");
          const r = await fetchPinned(u, { method, headers: { ...headers, ...(cookie ? { cookie } : {}) }, body });
          const loc = r.status >= 300 && r.status < 400 && r.headers.location;
          if (!loc) return route.fulfill({ status: r.status, headers: r.headers, body: r.body });
          const to = new URL(loc, u).href;
          const owner = req.isNavigationRequest() && req.frame().parentFrame() === null ? req.frame().page() : null;
          // An empty page, not an abort: an abort loads Chrome's error page, which would interrupt the next goto.
          if (owner && pending.has) { pending.set(owner, to); return route.fulfill({ status: 200, contentType: "text/html", body: "" }); }
          if (new URL(to).protocol !== new URL(req.url()).protocol) return route.abort("blockedbyclient");
          u = to;
          const next = redirectMethod(r.status, method);
          if (next !== method) { method = next; body = undefined; headers = Object.fromEntries(Object.entries(headers).filter(([k]) => !/^content-(type|length)$/i.test(k))); }
        }
        return route.abort("blockedbyclient");
      } catch { try { await route.abort("failed"); } catch {} }
    });
  }
  try {
    for (let hop = 0; hop < 6; hop++) {
      pending.set(page, null);
      let res;
      going.set(page, (() => { try { return new URL(url).href; } catch { return url; } })());
      try { res = await page.goto(url, opts); } catch (e) { if (!pending.get(page)) throw e; } finally { going.delete(page); }
      const next = pending.get(page);
      if (!next) return res;
      const why = await publicUrlProblem(next);
      if (why) throw new Error(`redirect refused: ${why}`);
      url = next;
    }
    throw new Error("too many redirects");
  } finally { pending.delete(page); }
}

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
