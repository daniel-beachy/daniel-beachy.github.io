#!/usr/bin/env python3
"""Write the small WebP copies that the page loads. Run it after any thumbnail or the portrait changes.

    python3 scripts/thumbs.py        (needs Pillow: pip install pillow)

src/img/<slug>-image.png      ->  src/img/<slug>-image.webp       same size, a fraction of the bytes
src/img/profile-dark-bg.webp  ->  src/img/profile-dark-bg-1140.webp  3x its largest size on screen

The PNGs and the full-size portrait are the sources. They stay in the repo but aren't imported, so
visitors never download them.
"""
from pathlib import Path

from PIL import Image

IMG = Path(__file__).resolve().parent.parent / "src" / "img"


def save(image, out, quality):
    image.save(out, "WEBP", quality=quality, method=6)
    print(f"{out.name}: {out.stat().st_size // 1024} KB")


for png in sorted(IMG.glob("*-image.png")):
    picture = Image.open(png).convert("RGB")
    if picture.size != (1200, 750):
        raise SystemExit(f"{png.name} is {picture.size}, not 1200x750")
    save(picture, png.with_suffix(".webp"), 88)

portrait = Image.open(IMG / "profile-dark-bg.webp")
save(portrait.resize((1140, 1140), Image.LANCZOS), IMG / "profile-dark-bg-1140.webp", 90)
