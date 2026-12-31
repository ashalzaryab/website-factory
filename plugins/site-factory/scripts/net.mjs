// net.mjs: which network addresses a site-factory script may reach. No dependencies.
// What: isPrivateIp (loopback, private, link-local, carrier-grade NAT, cloud metadata, multicast, documentation and
//   reserved ranges, IPv4-mapped and NAT64 IPv6 forms), isLocalUrl (this machine only: localhost, *.localhost,
//   127.0.0.0/8, ::1), and publicUrlProblem (null for an http(s) URL whose host resolves only to public addresses,
//   else the reason).
// When: accounts-gate.mjs (destructive tests run only against this machine), browser.mjs gotoSafe (a public page may
//   not lead the headless browser into a private network), rank-pages.mjs (third-party URLs only).
// Inputs: an IP string or a URL. Env SITE_FACTORY_TEST_PUBLIC_ORIGINS (comma-separated origins treated as public) and
//   SITE_FACTORY_TEST_HOSTS (comma-separated name=IP pairs that safeLookup answers without asking the system resolver)
//   are for the test suites only, which serve "public" pages from 127.0.0.1 and must pass on machines with no DNS.
//   A mapped address still goes through the private-address check.
//   fetchPinned makes one request with every address the name resolves to checked when the connection is made, so a
//   name that answers public to publicUrlProblem and private a moment later (DNS rebinding) still cannot reach a
//   private address.
// Returns: booleans, a reason string (publicUrlProblem), or { status, headers, body } (fetchPinned).
// DO NOT USE FOR: requests the browser makes itself; only requests sent through fetchPinned get the connection-time
//   check (browser.mjs gotoSafe sends every public request through it).
import dns from "node:dns/promises";
import { lookup as dnsLookup } from "node:dns";
import http from "node:http";
import https from "node:https";
import net from "node:net";
import zlib from "node:zlib";

const bad = new net.BlockList();
for (const [a, n] of [["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12],
  ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["198.51.100.0", 24], ["203.0.113.0", 24], ["224.0.0.0", 4], ["240.0.0.0", 4]]) bad.addSubnet(a, n, "ipv4");
// ::/96 covers ::, ::1 and the old IPv4-compatible form; 64:ff9b::/96 is NAT64 (it can reach any IPv4 address).
for (const [a, n] of [["::", 96], ["fc00::", 7], ["fe80::", 10], ["fec0::", 10], ["ff00::", 8], ["2001:db8::", 32], ["64:ff9b::", 96], ["64:ff9b:1::", 48]]) bad.addSubnet(a, n, "ipv6");

export function isPrivateIp(ip) {
  ip = String(ip).replace(/^\[|\]$/g, "").replace(/%.*$/, "");
  const v = net.isIP(ip);
  if (v === 4) return bad.check(ip, "ipv4");
  if (v !== 6) return true; // not an address at all: never treat as public
  // IPv4-mapped (::ffff:127.0.0.1, which the URL parser writes as ::ffff:7f00:1): judge the IPv4 address inside.
  const m = ip.toLowerCase().match(/^(?:0{0,4}:){0,5}:?ffff:(?:(\d+\.\d+\.\d+\.\d+)|([0-9a-f]{1,4}):([0-9a-f]{1,4}))$/);
  if (m) { const v4 = m[1] || [parseInt(m[2], 16) >> 8, parseInt(m[2], 16) & 255, parseInt(m[3], 16) >> 8, parseInt(m[3], 16) & 255].join("."); return bad.check(v4, "ipv4"); }
  return bad.check(ip, "ipv6");
}

const hostOf = (u) => u.hostname.replace(/^\[|\]$/g, "").toLowerCase();
export function isLocalUrl(url) {
  let u; try { u = new URL(url); } catch { return false; }
  if (!/^https?:$/.test(u.protocol)) return false;
  const h = hostOf(u);
  if (h === "localhost" || h.endsWith(".localhost")) return true;
  if (net.isIP(h) === 4) return h.startsWith("127.");
  return h === "::1";
}

const testOrigins = (process.env.SITE_FACTORY_TEST_PUBLIC_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
const cache = new Map();
export async function publicUrlProblem(url) {
  let u; try { u = new URL(url); } catch { return "not a valid URL"; }
  if (!/^https?:$/.test(u.protocol)) return `${u.protocol} is not http or https`;
  if (testOrigins.includes(u.origin)) return null;
  const h = hostOf(u);
  if (net.isIP(h)) return isPrivateIp(h) ? `${h} is a private or local address` : null;
  if (h === "localhost" || /\.(localhost|local|internal|home\.arpa)$/.test(h)) return `${h} is a local name`;
  if (!cache.has(h)) cache.set(h, dns.lookup(h, { all: true, verbatim: true }).then((a) => a.map((x) => x.address), () => null));
  const addrs = await cache.get(h);
  if (!addrs || !addrs.length) return `${h} did not resolve`;
  const priv = addrs.find(isPrivateIp);
  return priv ? `${h} resolves to ${priv}, a private or local address` : null;
}

// A dns.lookup that refuses a name with any private or local address, for http(s).request's `lookup` option: it runs
// at connection time, on the addresses the connection will use. (Node skips it for an IP literal; publicUrlProblem
// has already judged those.)
const testHosts = new Map((process.env.SITE_FACTORY_TEST_HOSTS || "").split(",").map((s) => s.trim().split("=")).filter((p) => p.length === 2 && net.isIP(p[1])).map(([h, a]) => [h.toLowerCase(), a]));
export function safeLookup(host, opts, cb) {
  if (typeof opts === "function") { cb = opts; opts = {}; }
  const mapped = testHosts.get(String(host).toLowerCase());
  const resolve = mapped ? (h, o, done) => done(null, [{ address: mapped, family: net.isIP(mapped) }]) : dnsLookup;
  resolve(host, { ...opts, all: true }, (err, addrs) => {
    if (err) return cb(err);
    const priv = addrs.find((a) => isPrivateIp(a.address));
    if (priv || !addrs.length) return cb(Object.assign(new Error(`${host} resolves to ${priv ? priv.address : "nothing"}, a private or local address`), { code: "EPRIVATE" }));
    return opts.all ? cb(null, addrs) : cb(null, addrs[0].address, addrs[0].family);
  });
}

const MAX_BODY = 200 * 1024 * 1024;
const cap = { maxOutputLength: MAX_BODY }; // the decoded body is capped too, not only the bytes received
const decoders = { gzip: (b) => zlib.gunzipSync(b, cap), "x-gzip": (b) => zlib.gunzipSync(b, cap), br: (b) => zlib.brotliDecompressSync(b, cap), deflate: (b) => { try { return zlib.inflateSync(b, cap); } catch { return zlib.inflateRawSync(b, cap); } } };
// One http(s) request to a public address, redirects not followed. Headers the network layer owns (host, length,
// encoding, connection) are set here; the body comes back decoded, set-cookie lines joined by newlines (the form
// Playwright's route.fulfill expects). Throws on a refused address, a network error, 30 s without data, 60 s in all, or a body over 200 MB (received or decoded).
// The method for the next hop of a redirect, as browsers do it (Fetch standard): 303 turns anything but HEAD into GET,
// 301 and 302 turn POST into GET, 307 and 308 keep the method and body. A GET carries no body.
export const redirectMethod = (status, method) =>
  (status === 303 && method !== "HEAD") || ((status === 301 || status === 302) && method === "POST") ? "GET" : method;

// Headers for the next hop of a redirect: the cookie is always rebuilt from the browser's jar for the new address,
// authorization never crosses to another site (as browsers do), and a switch to GET drops the body's headers.
export function nextHopHeaders(headers, from, to, methodChanged) {
  const cross = new URL(from).origin !== new URL(to).origin;
  return Object.fromEntries(Object.entries(headers).filter(([k]) => {
    const n = k.toLowerCase();
    return n !== "cookie" && !(cross && /^(proxy-)?authorization$/.test(n)) && !(methodChanged && /^content-(type|length)$/.test(n));
  }));
}

export async function fetchPinned(url, { method = "GET", headers = {}, body } = {}) {
  const why = await publicUrlProblem(url);
  if (why) throw Object.assign(new Error(`refused: ${why}`), { code: "EPRIVATE" });
  const u = new URL(url);
  const out = {};
  for (const [k, v] of Object.entries(headers)) if (!/^(?::|host$|content-length$|connection$|keep-alive$|transfer-encoding$|accept-encoding$)/i.test(k)) out[k] = v;
  out["accept-encoding"] = "gzip, deflate, br";
  const r = await new Promise((resolve, reject) => {
    const rq = (u.protocol === "https:" ? https : http).request(u, { method, headers: out, lookup: safeLookup, timeout: 30000 }, (res) => {
      const chunks = []; let size = 0;
      res.on("data", (c) => { size += c.length; if (size > MAX_BODY) rq.destroy(new Error("response body over 200 MB")); else chunks.push(c); });
      res.on("error", reject);
      res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, raw: Buffer.concat(chunks) }));
    });
    rq.on("timeout", () => rq.destroy(new Error("timed out after 30 s")));
    const total = setTimeout(() => rq.destroy(new Error("took over 60 s in all")), 60000); // a slow drip stays under the idle timeout
    rq.on("close", () => clearTimeout(total));
    rq.on("error", reject);
    rq.end(body ?? undefined);
  });
  const enc = String(r.headers["content-encoding"] || "").trim().toLowerCase();
  const decode = r.raw.length ? decoders[enc] : null;
  const res = { status: r.status, headers: {}, body: decode ? decode(r.raw) : r.raw };
  for (const [k, v] of Object.entries(r.headers)) {
    if (/^(content-length|transfer-encoding|connection|keep-alive)$/.test(k) || (k === "content-encoding" && (decode || !r.raw.length))) continue;
    res.headers[k] = Array.isArray(v) ? v.join("\n") : String(v);
  }
  return res;
}
