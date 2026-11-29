// encode-scrub.mjs: turns any video clip into scroll-scrub-ready files for a scroll film.
// WHAT: re-encodes <in> to <out>-1080.mp4 and <out>-720.mp4 (H.264 High, yuv420p, a keyframe every 8 frames,
//   no scene-cut keyframes, no audio, +faststart) and writes <out>-poster.jpg (first frame), then checks the
//   keyframe spacing with ffprobe. Short GOPs are what keep backward scrubbing smooth.
// WHEN: every clip of a scroll-tied film (video-styles M1, scroll-film-and-3d.md), whether rendered in code
//   (render-video.mjs) or made with an AI video tool the owner uses. One clip per scroll scene, 3 to 15 s.
// INPUTS: node encode-scrub.mjs <in.mp4|mov|webm> <out-base> [fps=24] [kbps1080=3500] [kbps720=1600]
// RETURNS: exit 0 and a JSON line {files:{name:bytes}, keyframes, maxKeyframeGapFrames}; exit 1 if ffmpeg fails,
//   the probe finds fewer than 2 keyframes (the gap cannot be measured), or the measured gap is wider than 8 frames.
// DO NOT USE FOR: autoplay loops (render-video's default 2 s GOP is smaller), or clips with sound you need.
import { execFileSync } from "node:child_process";
import { mkdirSync, statSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
const FFMPEG = process.env.FFMPEG || "ffmpeg", FFPROBE = process.env.FFPROBE || "ffprobe";
const [inp, out, fpsA = "24", k1A = "3500", k7A = "1600"] = process.argv.slice(2);
if (!inp || !out) { console.error("usage: node encode-scrub.mjs <in> <out-base> [fps=24] [kbps1080=3500] [kbps720=1600]"); process.exit(1); }
const fps = Number(fpsA);
const enc = (h, k, file) => execFileSync(FFMPEG, ["-y", "-loglevel", "error", "-i", inp, "-vf", `scale=-2:${h}:flags=lanczos,fps=${fps},format=yuv420p`,
  "-c:v", "libx264", "-profile:v", "high", "-preset", "slow", "-b:v", `${k}k`, "-maxrate", `${Math.round(k * 1.5)}k`, "-bufsize", `${k * 3}k`,
  "-g", "8", "-keyint_min", "8", "-sc_threshold", "0", "-movflags", "+faststart", "-an", file]);
mkdirSync(dirname(resolve(out)), { recursive: true });
const f1 = `${out}-1080.mp4`, f7 = `${out}-720.mp4`, poster = `${out}-poster.jpg`;
enc(1080, Number(k1A), f1); enc(720, Number(k7A), f7);
execFileSync(FFMPEG, ["-y", "-loglevel", "error", "-i", f1, "-frames:v", "1", "-q:v", "3", poster]);
const keys = execFileSync(FFPROBE, ["-v", "error", "-select_streams", "v:0", "-skip_frame", "nokey", "-show_entries", "frame=pts_time", "-of", "csv=p=0", f1]).toString().trim().split("\n").map((l) => parseFloat(l)).filter((n) => Number.isFinite(n));
const gaps = keys.slice(1).map((t, i) => t - keys[i]);
const maxGapFrames = Math.round(Math.max(...gaps, 0) * fps);
const files = Object.fromEntries([f1, f7, poster].map((f) => [basename(f), statSync(f).size]));
console.log(JSON.stringify({ files, keyframes: keys.length, maxKeyframeGapFrames: maxGapFrames }));
if (keys.length < 2) { console.error(`only ${keys.length} keyframe(s) found: the gap cannot be measured (clip too short, or ffprobe failed)`); process.exit(1); }
if (maxGapFrames > 8) { console.error(`keyframe gap ${maxGapFrames} frames is over 8`); process.exit(1); }
