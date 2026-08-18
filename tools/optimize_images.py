#!/usr/bin/env python3
"""Downscale and recompress the site's photos.

The originals were straight off a stock site: up to 1920px wide and 1.3 MB each,
rendered in slots no wider than ~700 CSS px. This caps the long edge, strips EXIF
and recompresses as progressive JPEG.

Git holds the originals, so this deliberately writes in place and has no backup
step -- `git checkout -- assets/img` restores everything.

Usage:
    python tools/optimize_images.py            # optimize assets/img in place
    python tools/optimize_images.py --dry-run  # report what would change
"""

import argparse
import fnmatch
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
IMG_DIR = ROOT / "assets" / "img"

JPEG_QUALITY = 78

# Long-edge cap per slot, sized at ~2x the widest CSS box the image renders in
# so it still looks right on a HiDPI screen. First matching pattern wins.
CAPS = (
    ("assets/img/landing/*", 1200),  # half-width hero on the chooser page
    ("assets/img/fotowoltaika/*", 1280),  # carousel + offer thumbnails
    ("assets/img/budowlanka/hero-*", 1000),  # exactly 2x the 500x400 slot
    ("assets/img/budowlanka/galeria.jpg", 700),  # 300x250 gallery slide
    ("assets/img/budowlanka/*", 840),  # 350x420 service photo
)
DEFAULT_CAP = 1400


def cap_for(rel: str) -> int:
    for pattern, cap in CAPS:
        if fnmatch.fnmatch(rel, pattern):
            return cap
    return DEFAULT_CAP


def human(n: int) -> str:
    return f"{n / 1024:.0f} KB" if n < 1024 * 1024 else f"{n / 1024 / 1024:.2f} MB"


def optimize(path: Path, dry_run: bool) -> tuple[int, int]:
    """Return (bytes_before, bytes_after)."""
    before = path.stat().st_size

    with Image.open(path) as im:
        im.load()
        fmt = im.format
        w, h = im.size

        if fmt == "PNG":
            # Only the logo. Keep lossless; just re-pack it.
            if dry_run:
                return before, before
            out = im.convert("RGBA") if im.mode in ("LA", "PA", "RGBA") else im
            out.save(path, "PNG", optimize=True)
            return before, path.stat().st_size

        # Reopening without EXIF drops orientation, so apply it first.
        from PIL import ImageOps

        im = ImageOps.exif_transpose(im)
        if im.mode != "RGB":
            im = im.convert("RGB")

        cap = cap_for(path.relative_to(ROOT).as_posix())
        if max(im.size) > cap:
            im.thumbnail((cap, cap), Image.LANCZOS)

        if dry_run:
            print(f"  would resize {w}x{h} -> {im.size[0]}x{im.size[1]}")
            return before, before

        im.save(
            path,
            "JPEG",
            quality=JPEG_QUALITY,
            optimize=True,
            progressive=True,
            exif=b"",  # strip camera/GPS metadata
        )

    return before, path.stat().st_size


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    if not IMG_DIR.is_dir():
        print(f"no such directory: {IMG_DIR}", file=sys.stderr)
        return 1

    paths = sorted(
        p
        for p in IMG_DIR.rglob("*")
        if p.suffix.lower() in {".jpg", ".jpeg", ".png"}
    )
    if not paths:
        print(f"no images under {IMG_DIR}", file=sys.stderr)
        return 1

    total_before = total_after = 0
    for path in paths:
        before, after = optimize(path, args.dry_run)
        total_before += before
        total_after += after
        rel = path.relative_to(ROOT).as_posix()
        delta = f"-{100 * (before - after) / before:.0f}%" if before else "--"
        print(f"{rel:<45} {human(before):>9} -> {human(after):>9}  {delta}")

    saved = total_before - total_after
    print(
        f"\ntotal {human(total_before)} -> {human(total_after)} "
        f"(saved {human(saved)}, -{100 * saved / total_before:.0f}%)"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
