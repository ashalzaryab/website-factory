// Self-check for net.mjs. Run: node net.test.mjs  (no network beyond this machine: literal addresses, local names and a local server)
import http from "node:http";
import zlib from "node:zlib";
// A local server that plays a public site for fetchPinned (listed before net.mjs loads, as the test setting requires).
let hits = 0;
const bomb = zlib.gzipSync(Buffer.alloc(210 * 1024 * 1024)); // about 200 KB that decodes to 210 MB
const srv = http.createServer((q, r) => { hits++; if (q.url === "/bomb") { r.setHeader("content-encoding", "gzip"); return r.end(bomb); } r.setHeader("set-cookie", ["a=1; Path=/", "b=2; Path=/"]); r.setHeader("content-encoding", "gzip"); r.end(zlib.gzipSync(`seen ${q.method} ${q.headers.cookie || ""} ${q.headers["accept-encoding"]}`)); });
await new Promise((r) => srv.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${srv.address().port}`;
process.env.SITE_FACTORY_TEST_PUBLIC_ORIGINS = `${base},http://rebind.test:${srv.address().port}`;
process.env.SITE_FACTORY_TEST_HOSTS = "rebind.test=127.0.0.1"; // .test never resolves for real: no DNS needed, none used
const { isPrivateIp, isLocalUrl, publicUrlProblem, fetchPinned, safeLookup, redirectMethod, nextHopHeaders } = await import("./net.mjs");

let failed = 0, total = 0;
const expect = (name, got, want) => { total++; if (got !== want) { failed++; console.log(`FAIL ${name}: want ${want} got ${got}`); } };
for (const ip of ["127.0.0.1", "127.9.9.9", "10.1.2.3", "172.16.0.1", "172.31.255.255", "192.168.1.1", "169.254.169.254", "100.64.0.1",
  "0.0.0.0", "224.0.0.1", "255.255.255.255", "::1", "::", "fe80::1", "fd00::1", "fc12::3", "::ffff:127.0.0.1", "::ffff:7f00:1",
  "::ffff:a9fe:a9fe", "0:0:0:0:0:ffff:192.168.0.1", "64:ff9b::7f00:1", "::7f00:1", "[::1]", "fe80::1%en0", "not-an-ip"]) expect(`private ${ip}`, isPrivateIp(ip), true);
for (const ip of ["8.8.8.8", "1.1.1.1", "172.32.0.1", "100.128.0.1", "2606:4700:4700::1111", "::ffff:8.8.8.8", "::ffff:808:808"]) expect(`public ${ip}`, isPrivateIp(ip), false);
for (const u of ["http://localhost:3000/", "http://127.0.0.1:3000", "http://[::1]:3000/", "http://site.localhost/", "https://127.1.2.3/"]) expect(`local ${u}`, isLocalUrl(u), true);
for (const u of ["https://example.com/", "http://192.168.1.10/", "http://10.0.0.1/", "ftp://localhost/", "not a url", "http://localhost.example.com/"]) expect(`not local ${u}`, isLocalUrl(u), false);
// The WHATWG URL parser normalises odd IPv4 spellings to dotted form, so they are judged as the address they are.
for (const u of ["http://127.0.0.1/", "http://2130706433/", "http://0x7f.1/", "http://0177.0.0.1/", "http://[::ffff:127.0.0.1]/", "http://169.254.169.254/latest/meta-data/",
  "http://localhost/", "http://app.localhost/", "http://printer.local/", "http://db.internal/", "file:///etc/passwd", "javascript:alert(1)", "gopher://x/"])
  expect(`refused ${u}`, (await publicUrlProblem(u)) !== null, true);
expect("public literal address allowed", await publicUrlProblem("http://8.8.8.8/"), null);
// fetchPinned: decodes the body, keeps both cookies, sets its own encoding header and drops a caller's host header.
const ok = await fetchPinned(`${base}/x`, { method: "POST", headers: { cookie: "k=v", host: "evil.example", "accept-encoding": "zstd" }, body: Buffer.from("b") });
expect("fetchPinned: status", ok.status, 200);
expect("fetchPinned: body decoded, cookie sent, own encoding header", ok.body.toString(), "seen POST k=v gzip, deflate, br");
expect("fetchPinned: both set-cookie lines kept", ok.headers["set-cookie"], "a=1; Path=/\nb=2; Path=/");
expect("fetchPinned: decoded, so no content-encoding", ok.headers["content-encoding"], undefined);
const err = async (p) => { try { await p; return "no error"; } catch (e) { return e.code || e.message; } };
expect("fetchPinned: private literal refused", await err(fetchPinned("http://127.0.0.1:9/")), "EPRIVATE");
// DNS rebinding: the name passes the up-front check (listed as public) but resolves to this machine when connecting.
const before = hits;
expect("fetchPinned: refused at connection time", await err(fetchPinned(`http://rebind.test:${srv.address().port}/`)), "EPRIVATE");
// By its reason, so the check cannot pass because the name failed to resolve at all.
const why = await fetchPinned(`http://rebind.test:${srv.address().port}/`).then(() => "", (e) => e.message);
expect("fetchPinned: refused because it resolves to a local address", /resolves to (127\.|::1)/.test(why), true);
expect("fetchPinned: the server was never reached", hits, before);
expect("fetchPinned: a body that decodes past 200 MB is refused", /ERR_BUFFER_TOO_LARGE|larger than/i.test(await fetchPinned(`${base}/bomb`).then(() => "", (e) => `${e.code} ${e.message}`)), true);
expect("safeLookup: localhost refused", await new Promise((res) => safeLookup("localhost", {}, (e) => res(e ? e.code : "no error"))), "EPRIVATE");
// Redirects as browsers follow them: 303 always becomes GET (HEAD stays HEAD), 301 and 302 turn a POST into GET, 307 and 308 keep it.
for (const [status, method, want] of [[303, "POST", "GET"], [303, "PUT", "GET"], [303, "HEAD", "HEAD"], [302, "POST", "GET"], [301, "POST", "GET"], [302, "PUT", "PUT"], [307, "POST", "POST"], [308, "POST", "POST"], [302, "GET", "GET"]])
  expect(`redirect ${status} after ${method}`, redirectMethod(status, method), want);
// Headers for the next hop: credentials never cross to another site, a method change drops the body headers.
{
  const h = { cookie: "s=1", authorization: "Bearer x", "proxy-authorization": "p", "content-type": "text/plain", "content-length": "3", accept: "*/*" };
  const keys = (o) => Object.keys(o).sort().join(",");
  expect("cross-site hop drops credentials", keys(nextHopHeaders(h, "https://a.example/x", "https://b.example/y", false)), "accept,content-length,content-type");
  expect("same-site hop keeps authorization, cookie rebuilt", keys(nextHopHeaders(h, "https://a.example/x", "https://a.example/y", false)), "accept,authorization,content-length,content-type,proxy-authorization");
  expect("method change drops body headers", keys(nextHopHeaders(h, "https://a.example/x", "https://a.example/y", true)), "accept,authorization,proxy-authorization");
}
srv.close();
console.log(failed ? `${failed} failed` : `all ${total} passed`);
process.exit(failed ? 1 : 0);
