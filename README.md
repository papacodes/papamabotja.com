# papamabotja.com

Papa Mabotja's personal site. Plain HTML, CSS and a little JavaScript, no framework, no build step.

- `index.html`: the site. Faith-led: messages, about, Davar, follow.
- `faith.html`: redirects to `/` (the old address, in case it was shared).
- The Tech page and the Faith/Tech chooser were taken down on 2026-12-09. Both are in commit `6454a38` if Tech comes back.
- `flow.js`, `flow.css`: the shared loading system (blurred previews that pull into focus, a progress line that only shows on slow connections, scroll reveals, prefetch).

## Adding or replacing a photo

1. Put the JPEG in `assets/` (for example `assets/new-hero.jpg`).
2. Reference it in the page as `<img data-lq="new-hero" src="assets/new-hero.webp" ...>`.
3. Run `python3 tools/images.py`. It makes the WebP sizes and bakes the blurred preview into the page. Needs macOS (`sips`) and `cwebp` (`brew install webp`).

Hosted on GitHub Pages from `main`.
