#!/usr/bin/env python3
"""Builds the official Spanish sign library from the BOE catalog PDF.

The Catálogo de señales verticales de circulación (RD 465/2025, BOE-A-2025-12199,
tomo I) has one table row per sign: image | code | name | definition. This script
pairs every sign image with its code, in page order, and writes:

    renderer/signs/es/<code>.png   trimmed, square, 320x320, white background, 128-colour palette
    renderer/signs/es/catalog.json [{code, name, definition, page}]

Official BOE texts and their annexes are not subject to copyright (art. 13 LPI).

Usage (needs poppler-utils and Pillow):
    curl -sSL https://www.boe.es/boe/dias/2025/06/17/pdfs/BOE-A-2025-12199.pdf -o rd465.pdf
    python3 scripts/extract-signs.py rd465.pdf --pages 35-140
"""
import argparse, json, re, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageChops

CODE = re.compile(r"^\s{4,}([PRS]-\d+[a-z]?)\s{2,}(\S.*)$")
OUT = Path(__file__).resolve().parent.parent / "renderer" / "signs" / "es"


def page_text(pdf, p):
    return subprocess.run(["pdftotext", "-f", str(p), "-l", str(p), "-layout", pdf, "-"],
                          capture_output=True, text=True).stdout


def parse_rows(text):
    """Return [(code, name, definition)] in reading order."""
    rows, cur, stage = [], None, None
    for line in text.splitlines():
        m = CODE.match(line)
        if m:
            if cur: rows.append(cur)
            cur, stage = [m.group(1), m.group(2).strip().rstrip("."), ""], "name"
            continue
        if cur is None: continue
        s = line.strip()
        if not s:
            if stage == "name": stage = "def"
            continue
        if s.startswith(("cve:", "Verificable", "BOLETÍN", "Núm.", "SEÑALES")) or "Sec. I." in s: continue
        if stage == "name": cur[1] += " " + s
        else: cur[2] = (cur[2] + " " + s).strip()
    if cur: rows.append(cur)
    return [(c, re.sub(r"\s+", " ", n).strip().rstrip("."), re.sub(r"\s+", " ", d).strip()) for c, n, d in rows]


def page_images(pdf, p, tmp):
    listing = subprocess.run(["pdfimages", "-f", str(p), "-l", str(p), "-list", pdf], capture_output=True, text=True).stdout
    keep = [i for i, l in enumerate(listing.splitlines()[2:]) if l.split()[5] == "rgb"]  # skip BOE header logos (indexed)
    prefix = Path(tmp) / f"p{p}"
    subprocess.run(["pdfimages", "-f", str(p), "-l", str(p), "-all", pdf, str(prefix)], check=True)
    files = sorted(Path(tmp).glob(f"p{p}-*"))
    return [files[i] for i in keep]


def normalise(src, dst, size=320):
    im = Image.open(src).convert("RGB")
    bg = Image.new("RGB", im.size, (255, 255, 255))
    diff = ImageChops.difference(im, bg).convert("L").point(lambda v: 255 if v > 24 else 0)
    box = diff.getbbox() or (0, 0, *im.size)
    im = im.crop(box)
    side = max(im.size)
    canvas = Image.new("RGB", (side, side), (255, 255, 255))
    canvas.paste(im, ((side - im.width) // 2, (side - im.height) // 2))
    canvas = canvas.resize((size, size), Image.LANCZOS)
    # signs use few colours: an octree palette keeps red/amber/green exact and files ~6x smaller
    canvas.quantize(colors=128, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(dst, optimize=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("pdf"); ap.add_argument("--pages", default="35-140")
    a = ap.parse_args()
    first, last = map(int, a.pages.split("-"))
    OUT.mkdir(parents=True, exist_ok=True)
    catalog, skipped = [], []
    with tempfile.TemporaryDirectory() as tmp:
        for p in range(first, last + 1):
            rows = parse_rows(page_text(a.pdf, p))
            if not rows: continue
            imgs = page_images(a.pdf, p, tmp)
            if len(imgs) != len(rows):
                skipped.append(f"page {p}: {len(imgs)} images vs {len(rows)} codes ({', '.join(r[0] for r in rows)})")
                continue
            for (code, name, definition), img in zip(rows, imgs):
                normalise(img, OUT / f"{code}.png")
                catalog.append({"code": code, "name": name, "definition": definition, "page": p})
    (OUT / "catalog.json").write_text(json.dumps(catalog, ensure_ascii=False, indent=1) + "\n")
    print(f"{len(catalog)} signs → {OUT}")
    for s in skipped: print("skipped", s, file=sys.stderr)


if __name__ == "__main__":
    main()
