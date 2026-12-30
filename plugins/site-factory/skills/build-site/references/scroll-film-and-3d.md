# Scroll films and grabbable 3D (reverse-engineered, 2026-11-29)

How three scroll-film and 3D sites were actually built, measured on the live sites (a car showcase, a drink brand, a product launch; built with an AI media service) and turned into a factory method. It sits ON TOP of video-styles.md M1 and M2: the factory's code-rendered scenes serve the slots BRIEF.md "Media route" gives to code; this adds photoreal films from any AI video tool the owner chooses to use, and generated 3D. The media tools themselves are the owner's to pick and pay for; nothing here depends on one vendor.

## 1. What the sites contain (measured)
| Site | Media | Delivery |
|---|---|---|
| Car showcase, 18,500 px tall | 5 scene clips, 1920x1080, 8 to 15.5 s each, 47 MB in all, plus 14 JPEG stills (2.3 MB) | One clip per scroll band, tied to scroll; no 3D at all |
| Drink brand, one screen | 6 small meshes (157 to 406 KB, a custom quantized format), 19 WebP images, three.js r180 | Cans built in code from flat label images; fruit and props as generated meshes you can grab |
| Product launch, 12,700 px tall | 6 scene clips, 1920x1080, 3 to 6.5 s, 20 MB; one GLB model 1.1 MB; GSAP ScrollTrigger, Lenis, model-viewer | Scroll-tied clips per step (open, scoop, pour, stir, ready); a grabbable 3D pouch |

Encoding of every clip (ffprobe): H.264 High, yuv420p, 24 fps, about 2.5 to 4.3 Mbit/s, no audio, **a keyframe every 8 frames (0.33 s)**. The GLB: optimised with glTF-Transform 4.5.1 (WebP textures, KHR_mesh_quantization), about 32,000 vertices, two materials.

## 2. How the films were made (the production line)
Reconstructed from the sites' files, in order:
1. **One scene per story beat.** The film is cut into scenes of 3 to 15 s, one per scroll band (STORY.md beat), never one long film.
2. **Keyframes first.** A still of every scene's start and end, generated from real reference photos of the object (several angles, so the object is exact) plus one style reference; the owner approves them before any video is made (site-brief Step 5 "Stills before motion").
3. **Image to video per scene,** using each scene's approved stills as first (and, where the tool allows, last) frame, so consecutive scenes join. Two takes per camera move, keep the better.
4. **Re-encode every clip for scrubbing** (section 3). The generator's own export has keyframes seconds apart and stutters when scrolled backward.
5. **A still per scene** (the poster) for loading, reduced motion and phones that cannot keep up.

In the factory: steps 1, 2 and 5 always apply; step 3 uses the AI video tool the owner chose, or `render-video.mjs --scrub` for a scene drawn in code (any of video-styles M1 to M4); step 4 is `encode-scrub.mjs`.

## 3. Encoding: `<plugin>/skills/build-site/scripts/encode-scrub.mjs`
`node <plugin>/skills/build-site/scripts/encode-scrub.mjs <clip> public/film/<scene> 24` writes `<scene>-1080.mp4`, `<scene>-720.mp4` (H.264 High, yuv420p, keyframe every 8 frames, no scene-cut keyframes, no audio, +faststart) and `<scene>-poster.jpg`, and fails if the measured keyframe gap is over 8 frames. For a scene rendered in code, `render-video.mjs --scrub` already encodes this way. Tested 2026-11-29: a clip with a keyframe every 96 frames came out at 8.

Budgets (the measured sites shipped 20 to 47 MB of film; the factory is stricter): 3 to 6 scenes, each at most 3.5 Mbit/s at 1080p and 1.6 Mbit/s at 720p; the whole film at most 12 MB on desktop and 6 MB on phones; clips load per band, never all at start. These count in the optimise page weight; the film is the page's one showcase motion (premium.md 5).

## 4. Playback: the scroll-film component
Method measured in the sites' own code, written fresh for the factory and tested in Next 16.4.6 (2026-11-29: video time 0, 1, 2, 2.99, 3.99 s at scroll 0 to 100% of a 4 s clip, 2.41 and 0.81 s scrolling back; one whole-file request; no errors; reduced motion loads no video and shows the poster):
- Each scene is a tall band (about 250 to 350 vh) with a sticky full-screen frame inside.
- Load the clip only when its band comes within one screen, with `fetch` to a Blob and `URL.createObjectURL`: playing from memory makes every seek instant (no range requests mid-scroll). Revoke the URL on unmount. Phones get the 720p file.
- Every animation frame: scroll position in the band gives a target 0 to 1; the shown position eases toward it by 20% per frame; set `currentTime` only when it differs by more than 8 ms (20 ms on phones) and never while `seeking`.
- `muted`, `playsInline`, and one `play()` then `pause()` after load (unlocks iOS); no audio track.
- The poster image sits under the video and fades out once the first frame is ready.
- Reduced motion: no video, the poster (or each scene's poster in order) as stills, with the scene's words. Read the preference after mount (motion.md "Reduced motion and the 5 second rule", hydration-safe).
- With GSAP ScrollTrigger or Lenis already on the site (the product-launch site used both), drive the same target from the ScrollTrigger progress instead of measuring; keep one motion engine (build-site rule 4).

```tsx
"use client";
import { useEffect, useRef, useState } from "react";

export function ScrollFilm({ src1080, src720, poster, alt, heightVh = 300 }: { src1080: string; src720: string; poster: string; alt: string; heightVh?: number }) {
  const band = useRef<HTMLDivElement>(null), video = useRef<HTMLVideoElement>(null);
  const [still, setStill] = useState(false), [ready, setReady] = useState(false);
  useEffect(() => { setStill(matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  useEffect(() => {
    if (still) return;
    const el = band.current!, v = video.current!, phone = matchMedia("(max-width: 767px)").matches;
    let url = "", alive = true, raf = 0, current = 0, target = 0;
    const abort = new AbortController();
    const io = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting || url) return;
      try {
        const blob = await (await fetch(phone ? src720 : src1080, { signal: abort.signal })).blob();
        if (!alive) return;
        url = URL.createObjectURL(blob); v.src = url;
        v.addEventListener("loadeddata", async () => { try { await v.play(); v.pause(); } catch {} setReady(true); }, { once: true });
      } catch { /* the poster stays */ }
    }, { rootMargin: "100% 0px" });
    io.observe(el);
    const tick = () => {
      const r = el.getBoundingClientRect(), total = r.height - innerHeight;
      target = Math.min(1, Math.max(0, -r.top / (total || 1)));
      current += (target - current) * 0.2;
      if (v.duration && !v.seeking) { const t = Math.min(current, 0.999) * v.duration; if (Math.abs(v.currentTime - t) > (phone ? 0.02 : 0.008)) v.currentTime = t; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { alive = false; abort.abort(); io.disconnect(); cancelAnimationFrame(raf); if (url) URL.revokeObjectURL(url); };
  }, [still, src1080, src720]);
  return (
    <div ref={band} data-film style={{ position: "relative", height: still ? "auto" : `${heightVh}vh` }}>
      <div style={{ position: still ? "relative" : "sticky", top: 0, height: "100dvh", overflow: "hidden" }}>
        <img src={poster} alt={alt} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: ready ? 0 : 1 }} />
        {!still && <video ref={video} muted playsInline preload="none" aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />}
      </div>
    </div>
  );
}
```
Under reduced motion it rests like every loop, and any idle spin stops within 5 s (motion.md "Reduced motion and the 5 second rule"); verify with `interact-pixels`-style screenshots at three scroll positions and `pause-check.mjs`.

## 5. Grabbable 3D (what the sites did, and the factory rule)
- **Packaging is built in code, not generated.** The drink cans are a can shape made in three.js with the flat label artwork wrapped on it: exact, free, and the label stays sharp. Boxes, pouches, bottles, jars, tubes and cans of a client's real product follow this route from the client's label or packaging files.
- **Only organic or decorative props are generated models** (fruit, a scoop, an ice-cream bar), and only the hero-sized ones (video-styles "3D by cost and risk").
- **Optimise every generated model** with glTF-Transform 4.5.1 (MIT): `npx @gltf-transform/cli@4.5.1 optimize in.glb out.glb --compress meshopt --texture-compress webp --texture-size 2048`; at most 1.5 MB per model and 3 MB of models per page.
- **Show it** with `@google/model-viewer` 4.4.0 (Apache-2.0) for one product to turn and inspect (the launch site), or three.js for a scene of several objects with pointer physics (the drink site: spring-damped position, rotation and scale that follow the pointer, grab and throw). Load the 3D stage with a dynamic import only when its section is near; give it a poster image of the same size; under reduced motion show the poster with a "turn it" button that rotates in fixed steps.
- **Proof:** a drag changes at least 2% of the canvas pixels, the stage costs nothing on first load (optimise first-load JS), and the model file sizes are recorded in docs/SCORECARD.md.

## 6. What the factory does better than the measured sites
They shipped 20 to 47 MB of 1080p film to every visitor, used a real car brand's product, and the 1080p clips are the only size. The factory adds: a 720p phone set and a 12 MB ceiling, per-band loading, posters and a reduced-motion path, the client's own products only (never another brand's), and real products from real reference photos.
