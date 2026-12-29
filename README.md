# papamabotja.com

Papa Mabotja's personal site. Plain HTML, CSS and a little JavaScript, no framework, no build step.

- `index.html`: the site. One teaching from top to bottom ("He came looking for you", Luke 19:10 to John 8:31-32), then messages, about, Davar, follow. Serif italic is always scripture.
- `faith.html`: redirects to `/` (the old address, in case it was shared).
- The Tech page and the Faith/Tech chooser were taken down on 2026-12-09. Both are in commit `6454a38` if Tech comes back.
- `flow.js`, `flow.css`: loading and motion (blurred previews that pull into focus, a progress line that only shows on slow connections, scroll reveals, prefetch).
  - `data-words`: a verse lights up word by word on scroll.
  - `data-turn`: bars close over the sin statement, then part onto Romans 5:8.
  - `data-clip`: a silent clip under 5 seconds plays once over a posted message. Skipped on data saver, slow connections and reduced motion.
- `assets/fonts/`: self-hosted fonts (SIL OFL), Latin only. Playfair Display and Frank Ruhl Libre hold only the letters of "Davar" and its Hebrew, so re-download them if that text changes.
- `404.html`, `robots.txt`, `sitemap.xml`: assume the site is served from papamabotja.com.

## Adding or replacing a photo

1. Put the JPEG in `assets/` (for example `assets/new-hero.jpg`).
2. Reference it in the page as `<img data-lq="new-hero" src="assets/new-hero.webp" ...>`.
3. Run `python3 tools/images.py`. It makes the WebP sizes and bakes the blurred preview into the page. Needs macOS (`sips`) and `cwebp` (`brew install webp`).

`hand-raised-cut.webp` and `spirit-vs-flesh-cut.webp` (plus `-800`) are Papa cut out of those two photos, same size and position as the originals, drawn on top so his hand leaves the frame (`.pop` in `index.html`). Replace a photo and its cut-out together. The cut-outs come from macOS Vision's foreground mask.

Hosted on GitHub Pages from `main`.
