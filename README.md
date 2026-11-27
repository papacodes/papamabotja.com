# papamabotja.com

Papa Mabotja's personal site. Plain HTML, CSS and a little JavaScript, no framework, no build step.

- `index.html`: the front door. Pick Faith or Tech.
- `faith.html`, `tech.html`: the two pages.
- `flow.js`, `flow.css`: the shared loading system (blurred previews that pull into focus, a progress line that only shows on slow connections, scroll reveals, prefetch).

## Adding or replacing a photo

1. Put the JPEG in `assets/` (for example `assets/new-hero.jpg`).
2. Reference it in the page as `<img data-lq="new-hero" src="assets/new-hero.webp" ...>`.
3. Run `python3 tools/images.py`. It makes the WebP sizes and bakes the blurred preview into the page. Needs macOS (`sips`) and `cwebp` (`brew install webp`).

Hosted on GitHub Pages from `main`.
