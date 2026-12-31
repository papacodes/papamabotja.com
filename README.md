# papamabotja.com

Papa Mabotja's personal site. Plain HTML, CSS and a little JavaScript, no framework, no build step.

- `index.html`: the site. One teaching from top to bottom (God keeps coming to us: the garden, the command, the choice, God's question, the cost, those He came to, the mountain and the tabernacle, Jesus and the veil, God in us, the garden again, "What are you carrying?"), then messages, about, Davar, follow. Serif italic is always scripture.
- `faith.html`: redirects to `/` (the old address, in case it was shared).
- The Tech page and the Faith/Tech chooser were taken down on 2026-12-09. Both are in commit `6454a38` if Tech comes back.
- `flow.js`, `flow.css`: loading and motion (blurred previews that pull into focus, a progress line that only shows on slow connections, scroll reveals, prefetch).
  - `data-words`: a verse lights up word by word on scroll.
  - `data-clip`: a silent clip under 5 seconds plays once over a posted message. Skipped on data saver, slow connections and reduced motion.
- `story.js`, `story.css`: the teaching's scenes, drawn by code on `<canvas>` (no image files). Gold light only ever means God's presence, and He is never drawn as a figure.
  - `data-scene`: which scene. `--len`: how long it is, in screens x 100. `data-at="in out"` on a `.beat`: when those words arrive and leave (0 to 1).
  - The words live in `index.html`, in order, and read as plain sections without JavaScript or with reduced motion.
  - The order and wording follow Scripture first. Genesis 2 and 3 run as written: given, commanded (2:17), taken (3:6), hidden (3:8), called (3:9), told the cost (3:16-19). Check any new line against the passage, not only the quote.
  - `data-scene="tent"` is one unbroken shot. The mountain, stars and cloud are painted; the camp and the tabernacle are filmed (`assets/tabernacle/`, stills of Davar's 3D model relit at night); the veil, the cross and the empty light are painted again. `SHOTS` in `story.js` says when each shot is on screen. Pictures load just before they're needed, and only one per shot on data saver or slow connections. Any missing picture is covered by its neighbour.
  - `versions/`: earlier tabernacles, each a complete `story.js`. To go back, point the `story.js` script tag in `index.html` at `versions/story-walk.js` (the painted walk-through) or `versions/story-shadows.js` (shadows on linen).
  - Extra `.view` divs are the still pictures shown when an act is a plain section.
  - `[data-load]`: "What are you carrying?"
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
