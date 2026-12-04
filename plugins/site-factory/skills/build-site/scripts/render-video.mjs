// render-video.mjs: frame-by-frame renderer for short web video loops (hero, process, explainer).
//
// WHAT: opens a local HTML file or URL whose page defines window.renderFrame(t) (draw the frame at
//   time t seconds; may be async; must be deterministic: same t, same pixels, no reliance on
//   requestAnimationFrame, Date.now or random without a seed). Steps t = i / fps for every frame,
//   screenshots each frame with headless Chromium (pinned playwright-core), then encodes:
//   <name>.mp4 (H.264 High, yuv420p, +faststart, no audio), <name>.webm (VP9, yuv420p, no audio),
//   <name>-poster.jpg (the frame at --poster seconds). Prints a JSON report and asserts the outputs.
// WHEN: a site needs a 5 to 20 second muted loop made in code (2D character story, ambient scene,
//   process animation) that should ship as a video file instead of live JS. Typical: 12 s at 1920x1080.
// INPUTS (flags):
//   --src <file.html | http(s)://url>   required
//   --out <dir/name>                    required, writes dir/name.mp4, .webm, -poster.jpg
//   --duration <s> (12)  --fps <n> (30)  --width <px> (1920)  --height <px> (1080)
//   --poster <s> (0)     frame time used for the poster (pick the frame that tells the story)
//   --mp4-kbps <n> (2500)  --webm-kbps <n> (1800)   average bitrate targets; maxrate is 1.5x
//   --keep-frames        keep the JPEG frames (default: deleted after encoding)
//   --scrub              encode for scroll scrubbing: a keyframe every 8 frames, no scene-cut keyframes
//                        (seeking backward stays smooth); use for any film tied to scroll (video-styles M1)
// RETURNS: exit 0 and a JSON line {frames, renderSeconds, encodeSeconds, files:{name:bytes}, probe};
//   exit 1 with a message if renderFrame is missing, a frame fails, or ffprobe disagrees with the request.
// DO NOT USE FOR: screen recordings of a live, non-deterministic site (use a real-time capture);
//   anything with audio; videos longer than about 30 s (frames are held on disk as JPEG, about
//   250 KB each at 1080p); photoreal footage (this draws what the page draws, nothing more).
// Needs: ffmpeg and ffprobe on PATH (or env FFMPEG, FFPROBE) and the tools from scripts/setup.mjs.
import { createRequire } from 'node:module';
import { mkdirSync, mkdtempSync, rmSync, statSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname, basename } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';

import { chromium, launchOpts, gotoSafe } from '../../../scripts/browser.mjs';
const FFMPEG = process.env.FFMPEG || 'ffmpeg', FFPROBE = process.env.FFPROBE || 'ffprobe';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const flag = (k) => args.includes('--' + k);
const src = opt('src'), out = opt('out');
if (!src || !out) { console.error('usage: node render-video.mjs --src scene.html --out dir/name [--duration 12 --fps 30 --width 1920 --height 1080 --poster 0 --mp4-kbps 2500 --webm-kbps 1800 --keep-frames --scrub]'); process.exit(1); }
const num = (k, d) => { const v = Number(opt(k, d)); if (!Number.isFinite(v) || v <= 0) { console.error(`--${k} must be a positive number`); process.exit(1); } return v; };
const duration = num('duration', 12), fps = num('fps', 30), W = num('width', 1920), H = num('height', 1080);
const posterT = Number(opt('poster', 0)), mp4k = num('mp4-kbps', 2500), webmk = num('webm-kbps', 1800);
if (W % 2 || H % 2) { console.error('width and height must be even (yuv420p)'); process.exit(1); }
if (!(posterT >= 0 && posterT < duration)) { console.error('--poster must be within the duration'); process.exit(1); }
const frames = Math.round(duration * fps);
const url = /^https?:\/\//.test(src) ? src : pathToFileURL(resolve(src)).href;
mkdirSync(dirname(resolve(out)), { recursive: true });
const frameDir = mkdtempSync(join(tmpdir(), 'render-video-'));
const fname = (i) => join(frameDir, `f${String(i).padStart(5, '0')}.jpg`);

// The frame folder is removed on every exit, success or failure, unless --keep-frames.
try {
  const t0 = Date.now();
  const browser = await chromium.launch(launchOpts({ args: ['--enable-gpu', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--font-render-hinting=none'] }));
  try {
    const page = await browser.newPage({ serviceWorkers: "block", viewport: { width: W, height: H }, deviceScaleFactor: 1, reducedMotion: 'no-preference' });
    page.on('pageerror', (e) => { console.error('page error:', e.message); process.exitCode = 1; });
    await gotoSafe(page, url, { waitUntil: 'load', timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
    if (!(await page.evaluate(() => typeof window.renderFrame === 'function'))) throw new Error('page has no window.renderFrame(t)');
    // Freeze anything the page did not ask for: CSS animations and transitions would make frames non-deterministic.
    await page.addStyleTag({ content: '*,*::before,*::after{animation-play-state:paused!important;transition:none!important;caret-color:transparent!important}' });
    for (let i = 0; i < frames; i++) {
      await page.evaluate((t) => window.renderFrame(t), i / fps);
      await page.screenshot({ path: fname(i), type: 'jpeg', quality: 95 });
    }
  } finally { await browser.close(); }
  const renderSeconds = (Date.now() - t0) / 1000;
  if (process.exitCode) throw new Error('page errors during render, outputs not written');

  const t1 = Date.now();
  const input = ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', join(frameDir, 'f%05d.jpg')];
  // JPEG frames are full range (yuvj420p); convert to limited-range BT.709 yuv420p, which every browser decodes the same way.
  const colour = ['-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv'];
  const rate = (k) => ['-b:v', `${k}k`, '-maxrate', `${Math.round(k * 1.5)}k`, '-bufsize', `${k * 3}k`];
  const mp4 = out + '.mp4', webm = out + '.webm', poster = out + '-poster.jpg';
  // Keyframe every 2 s so the loop restarts and seeks cleanly; with --scrub every 8 frames so a scroll-tied
  // film can seek backward without stutter (measured on sites built this way, 2026-11-29).
  const gop = flag('scrub') ? ['-g', '8', '-keyint_min', '8', '-sc_threshold', '0'] : ['-g', String(fps * 2)];
  execFileSync(FFMPEG, [...input, '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', ...rate(mp4k), ...gop, ...colour, '-movflags', '+faststart', '-an', mp4]);
  execFileSync(FFMPEG, [...input, '-c:v', 'libvpx-vp9', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '2', ...rate(webmk), ...gop, ...colour, '-an', webm]);
  execFileSync(FFMPEG, ['-y', '-loglevel', 'error', '-i', fname(Math.min(frames - 1, Math.round(posterT * fps))), '-q:v', '4', poster]);
  const encodeSeconds = (Date.now() - t1) / 1000;

  // Self-check: every file exists and the encoded streams match the request.
  const probe = {};
  for (const f of [mp4, webm]) {
    const p = JSON.parse(execFileSync(FFPROBE, ['-v', 'error', '-select_streams', 'v:0', '-count_frames', '-show_entries', 'stream=codec_name,width,height,pix_fmt,nb_read_frames:format=duration,bit_rate', '-of', 'json', f]).toString());
    const s = p.streams[0];
    probe[basename(f)] = { codec: s.codec_name, size: `${s.width}x${s.height}`, pix: s.pix_fmt, frames: +s.nb_read_frames, duration: +(+p.format.duration).toFixed(2), kbps: Math.round(p.format.bit_rate / 1000) };
    if (s.width !== W || s.height !== H || +s.nb_read_frames !== frames || s.pix_fmt !== 'yuv420p') throw new Error(`${f}: probe mismatch ${JSON.stringify(probe[basename(f)])}`);
  }
  if (!existsSync(poster)) throw new Error('poster missing');
  const files = Object.fromEntries([mp4, webm, poster].map((f) => [basename(f), statSync(f).size]));
  if (flag('keep-frames')) console.error('frames kept in', frameDir);
  console.log(JSON.stringify({ src: url, frames, fps, size: `${W}x${H}`, renderSeconds, encodeSeconds, files, probe }));
} finally { if (!flag('keep-frames')) rmSync(frameDir, { recursive: true, force: true }); }
