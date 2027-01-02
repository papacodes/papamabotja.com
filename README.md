# papamabotja.com

Papa Mabotja's personal site. Plain HTML, CSS and a little JavaScript, no framework, no build step.

- `index.html`: the site. One teaching from top to bottom (God keeps coming to us: the garden, the command, the choice, God's question, the cost, those He came to, the mountain and the tabernacle, Jesus and the veil, God in us, the garden again, "What are you carrying?"), then messages, about, Davar, follow. Serif italic is always scripture.
- `faith.html`: redirects to `/` (the old address, in case it was shared).
- `ai/index.html`: how he works with AI (the Workspace Method). One cube of crystal gains a cube for each of the six layers as you scroll.
- `resume/index.html`: his résumé, locked. Without the private link it shows a closed bud and a way to ask for one. With it, a crystal flower opens year by year, then the plain version, which also prints. **Never commit the readable résumé: this repo is public.** Only `resume/resume.json` (scrambled) belongs here. How to edit it or change the link: `tools/lock-resume.mjs`. It has `noindex`, and it stands on its own: nothing on it links to the other pages.
- `davar/index.html`: why he built Davar. A rough stone finds its shape, and lights up when the idea turns to Scripture. The product itself stays on davarapp.co.za.
- `pages.css`: the shared look of those three pages.
- `assets/blueprint-*.svg`: each crystal as a technical drawing (anatomy sheets, the résumé's print mark). Drawn from the real shapes in `glyphs/glyphs.js` by `node tools/blueprints.mjs`; run it again if a shape changes.
- `glyphs/glyphs.js`: **the one source of truth for the four glyphs**: shapes, colours, cores, stages, smoke and lore. The site, the blueprints, the videos and the link page all use it, so change a glyph here and nowhere else. `glyphs/render.js` draws them (also frame by frame for videos: `manual: true`).
- `glyphs/plan.js` + `assets/plans/`: each glyph as a house plan (site plan with land size, the core as the foundation, each part as a room on its own level, an elevation with level heights). `node tools/plans.mjs` writes the standard set, plus see-through copies in `assets/plans/page/` that sit behind the long text on every page (`.plan` in `pages.css` and `story.css`), so the drawing always matches the stone on the page. The interactive plan room for trying any mix lives in the brand notes, not here. `glyphs/drawing.js` holds the drawing maths shared with `tools/blueprints.mjs`.
- `crystals.js`, `crystals.css`: places the glyphs on the page, with no image files. `<footer class="worlds">` shows every page but the one you're on, Faith biggest. `<div class="scene" data-stone>` is the scroll scene. Without WebGL 2 the footer is plain links.
- The first Tech page and the Faith/Tech chooser are in commit `6454a38`.
- `flow.js`, `flow.css`: loading and motion (blurred previews that pull into focus, a progress line that only shows on slow connections, scroll reveals, prefetch).
  - `data-words`: a verse lights up word by word on scroll.
  - `data-clip`: a silent clip under 5 seconds plays once over a posted message. Skipped on data saver, slow connections and reduced motion.
- `story.js`, `story.css`: the teaching, told in cut paper on `<canvas>`, with no image files. Rules, taken from Davar's Christmas star: thick textured paper in close tones, every edge cut so it catches the light and drops a shadow, and one other colour only, warm light coming from behind. That light only ever means God's presence, and He is never drawn as a figure. `cut()` makes one sheet, `lay()` puts it down, `stack()` makes sheets just before they're needed and throws them away after, so phones don't run out of memory.
  - `data-scene`: which scene. `--len`: how long it is, in screens x 100. `data-at="in out"` on a `.beat`: when those words arrive and leave (0 to 1).
  - The words live in `index.html`, in order, and read as plain sections without JavaScript or with reduced motion.
  - The order and wording follow Scripture first. Genesis 2 and 3 run as written: given, commanded (2:17), taken (3:6), hidden (3:8), called (3:9), told the cost (3:16-19). Check any new line against the passage, not only the quote.
  - `data-scene="tent"` is one unbroken shot: the cloud on Sinai, the camp, the glory moving to the tent, then each piece of the tabernacle cut out of its own sheet (`PIECE`), the veil, the cross, the veil torn, the empty tomb.
  - "See Davar's rendering" (`[data-render]`) swaps the paper for Davar's own 3D picture of that piece (`assets/tabernacle/`, loaded only when asked for).
  - `#lesson` opens the full lesson on Davar. Its QR code is drawn into the page and holds the same address as the button: if the lesson's address changes, change the button, `data-share` and the code together.
  - `versions/`: earlier versions of `story.js`: `story-film.js` (filmed tabernacle), `story-walk.js` (painted walk-through), `story-shadows.js` (shadows on linen). For an exact copy of the filmed site, use commit `843bc4c`.
  - Extra `.view` divs are the still pictures shown when an act is a plain section.
  - `[data-load]`: "What are you carrying?"
- `card.css`: the Scripture card, Davar's night quote card from the videos. Every verse sits on one (`.page`): reference, who is speaking (`data-by`, "The Bible says" if left out), the verse, and Davar's name along the bottom. The whole card opens the verse.
- `.in-davar`: every scripture reference opens that verse at `davarapp.co.za/verse/<book>/<chapter>/<verse>`. Give any new reference the same link.
  Its Davar mark only shows on hover or tap, unless the reference has `lone` (one scripture, on its own, with nothing blue beside it).
- `.cue`: the "Keep scrolling" button. It rests at the bottom through the story and plays the next part when pressed.
- Every scripture is King James, word for word. Check any new quote against the text before publishing.
- `assets/fonts/`: self-hosted fonts (SIL OFL), Latin only. Playfair Display and Frank Ruhl Libre hold only the letters of "Davar" and its Hebrew, so re-download them if that text changes.
- `404.html`, `robots.txt`, `sitemap.xml`: assume the site is served from papamabotja.com.

## Adding or replacing a photo

1. Put the JPEG in `assets/` (for example `assets/new-hero.jpg`).
2. Reference it in the page as `<img data-lq="new-hero" src="assets/new-hero.webp" ...>`.
3. Run `python3 tools/images.py`. It makes the WebP sizes and bakes the blurred preview into the page. Needs macOS (`sips`) and `cwebp` (`brew install webp`).

`hand-raised-cut.webp` and `spirit-vs-flesh-arm.webp` (plus `-800`) are Papa cut out of those two photos, same size and position as the originals, drawn on top so his hand leaves the frame (`.pop` in `index.html`). Replace a photo and its cut-out together. The cut-outs come from macOS Vision's foreground mask.

Hosted on GitHub Pages from `main`.
