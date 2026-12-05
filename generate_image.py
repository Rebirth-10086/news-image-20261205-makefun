#!/usr/bin/env python3
"""Export the competition file (entry.png) from the artwork master.

The make.fun news-image gate accepts a PNG or JPEG of at most 1 MiB and
1024x1024 pixels, stored under the fixed name entry.png. The artwork is
authored at 1600x1600 in artwork_master.png; this script downscales it to
1024x1024 and writes it as JPEG bytes under the entry.png name (the gate
reads the format from the magic bytes, not the file name).

Usage: python3 generate_image.py
Requires: Python 3 with Pillow.
"""

from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
MASTER = HERE / "artwork_master.png"
ENTRY = HERE / "entry.png"
TARGET = (1024, 1024)
JPEG_QUALITY = 88
MAX_BYTES = 1_048_576


def main() -> None:
    master = Image.open(MASTER).convert("RGB")
    if master.size != (1600, 1600):
        raise SystemExit(f"unexpected master size: {master.size}")
    entry = master.resize(TARGET, Image.LANCZOS)
    entry.save(ENTRY, "JPEG", quality=JPEG_QUALITY)
    size = ENTRY.stat().st_size
    print(f"entry.png: {TARGET[0]}x{TARGET[1]} JPEG, {size} bytes")
    if size > MAX_BYTES:
        raise SystemExit(f"entry.png is {size} bytes, over the {MAX_BYTES}-byte gate limit")


if __name__ == "__main__":
    main()
