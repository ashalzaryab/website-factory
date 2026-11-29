# Brand mark: one file, used everywhere

The business's name appears in many places: the nav, the hero, the footer, the favicon and share image, every drawing, the video and every generated image. If each place sets the name again (live text here, SVG text there, letters a model drew), it comes out in a different weight, spacing or shape each time and the brand looks unfinished (for example the name on a drawn cup not matching the same name in the film).

## The rule
1. **One mark, made once.** Use the client's logo when one exists (`client-assets/`, new-site step 3). When none exists, design one at Story and DNA (site-brief Step 3): a wordmark set in the site's display face, or a mark plus wordmark, drawn as SVG paths (text converted to outlines, so it never depends on a font loading). Show it to the owner with the direction; record it in DNA.md "Brand mark".
2. **Stored once:** `public/brand/mark.svg` (full colour) and `public/brand/mark-mono.svg` (one colour, `fill="currentColor"`), plus a PNG at 512 px for tools that cannot read SVG. When the client still owes their real logo, the designed mark stands in and the logo is listed as an owed fact (owed-facts.md).
3. **Used everywhere from that file.** The nav, footer, hero lockup, favicon, apple-touch-icon and the share image use the file. Inside drawings and scenes, the mark is placed as the same SVG (an `<image>` or the inlined paths, scaled), never retyped as `<text>`. Live HTML text of the name is fine in sentences and in the page title, never as the logo.
4. **Inside video and generated images.** A frame-rendered video (render-video.mjs) places the mark file in its scenes. A generated image or clip never asks the model to draw the name or a logo: its prompt says "no text, no lettering, no logos", and the mark is composited on afterwards (sharp for stills, ffmpeg `overlay` for video), or the label area is left plain. Models misspell and redraw lettering; the composite is exact.
5. **One lockup per size.** Record the minimum size, clear space and the two colour versions in DNA.md, so every placement picks one of them rather than improvising.

## Check (verify-site gate 3)
- `public/brand/mark.svg` and `mark-mono.svg` exist and every logo placement points at them: `grep -rn "brand/mark" app components` lists the nav, footer and hero.
- No retyped name in drawings: `grep -rn "<text[^>]*>[^<]*<Business Name>" app components docs/film` returns nothing (put the business name from BRIEF.md in the pattern).
- Each generated asset's prompt in `docs/prompts.md` contains the no-text line, and the frame where the name appears was composited from the mark (say which file and step).
- Put the hero, one drawing that carries the name and one video frame that carries it side by side in `docs/verify/brand-mark.png`, at the same height: the mark must be identical in all three.
