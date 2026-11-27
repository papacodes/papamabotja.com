#!/usr/bin/env python3
"""Image prep for papamabotja.com (2026-11-27). Run from site-faith/: python3 tools/images.py

For every <img data-lq="name"> in the pages:
  1. makes assets/name.webp (max 1920 wide) and assets/name-800.webp when the source is wider than 900,
     from assets/name.jpg (needs cwebp; skips files that are already newer than their source)
  2. bakes a 24px blurred preview of assets/name.jpg into the img's style as --lq, so the photo
     has something to paint before a single image byte arrives. Safe to re-run.
"""
import base64, re, subprocess, tempfile, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
A = ROOT / "assets"
PAGES = ["index.html", "faith.html", "tech.html"]

def width(p):
    out = subprocess.run(["sips", "-g", "pixelWidth", str(p)], capture_output=True, text=True).stdout
    return int(out.split()[-1])

def webp(name):
    src = A / f"{name}.jpg"
    w = width(src)
    for out, size, q in [(A / f"{name}.webp", min(w, 1920), 78), (A / f"{name}-800.webp", 800, 76)]:
        if out.name.endswith("-800.webp") and w <= 900:
            continue
        if out.exists() and out.stat().st_mtime >= src.stat().st_mtime:
            continue
        subprocess.run(["cwebp", "-quiet", "-q", str(q), "-resize", str(size), "0", str(src), "-o", str(out)], check=True)

def lqip(name):
    with tempfile.NamedTemporaryFile(suffix=".jpg") as t:
        subprocess.run(["sips", "-Z", "24", "-s", "format", "jpeg", "-s", "formatOptions", "40",
                        str(A / f"{name}.jpg"), "--out", t.name], capture_output=True, check=True)
        return "data:image/jpeg;base64," + base64.b64encode(pathlib.Path(t.name).read_bytes()).decode()

cache = {}
def bake(tag):
    name = re.search(r'data-lq="([^"]+)"', tag).group(1)
    if name not in cache:
        webp(name)
        cache[name] = lqip(name)
    lq = f"--lq:url({cache[name]});"
    m = re.search(r'style="([^"]*)"', tag)
    if m:
        rest = re.sub(r"--lq:url\([^)]*\);\s*", "", m.group(1)).strip()
        return tag[:m.start()] + f'style="{lq}{(" " + rest) if rest else ""}"' + tag[m.end():]
    return tag.replace("<img ", f'<img style="{lq}" ', 1)

for page in PAGES:
    p = ROOT / page
    s = p.read_text()
    s2 = re.sub(r"<img\b[^>]*\bdata-lq=\"[^\"]+\"[^>]*>", lambda m: bake(m.group(0)), s)
    p.write_text(s2)
    print(f"{page}: {len(re.findall(r'data-lq=', s2))} photos baked")
