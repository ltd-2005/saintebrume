"""Remove the Gemini sparkle from generated originals, and trim two stray frames.

usage: python3 tools/remove-gemini-mark.py <folder with originals> <output folder>

The sparkle is a white 4-point star at the same pixel size and offset in every file: its centre sits
120 px in from the right and bottom edges, drawn at an opacity of about 0.30. tools/gemini-mark-mask.png
holds its shape (0-255 coverage, measured from the cleanest files), so each pixel is restored by
undoing the blend:  original = (pixel - 255 * a) / (1 - a),  a = 0.2956 * coverage.  Nothing is
painted over or blurred, so the texture underneath survives and the picture keeps its size and crop.
Two files carry a frame the generator added, trimmed after the sparkle is gone:
  16-sea-wall-path      52 px of white above and a 52 px ghost band below
  41-sea-holly          white margin with rounded corners
Output is lossless PNG, named like the input; feed it to tools/make-photos.py.
needs: pip install pillow numpy
"""
import os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
MASK = np.asarray(Image.open(os.path.join(HERE, "gemini-mark-mask.png"))).astype(np.float64) / 255
ALPHA = 0.2956
R = MASK.shape[0] // 2          # 48: the mask is a 96 px square around the star
OFFSET = 120
TRIM = {"16": (0, 52, 0, 52), "41": (34, 34, 34, 34)}   # left, top, right, bottom

def remove(a):
    h, w = a.shape[:2]
    ys, xs = slice(h - OFFSET - R, h - OFFSET + R), slice(w - OFFSET - R, w - OFFSET + R)
    k = (MASK * ALPHA)[..., None]
    out = a.copy()
    out[ys, xs] = np.round(np.clip((a[ys, xs].astype(np.float64) - 255 * k) / (1 - k), 0, 255)).astype(np.uint8)
    return out

if __name__ == "__main__":
    if len(sys.argv) != 3: sys.exit(__doc__)
    src, dst = sys.argv[1:]
    os.makedirs(dst, exist_ok=True)
    for f in sorted(os.listdir(src)):
        if not f.lower().endswith((".jpg", ".jpeg", ".png", ".webp")): continue
        im = np.asarray(Image.open(os.path.join(src, f)).convert("RGB"))
        im = remove(im)
        l, t, r, b = TRIM.get(f.split("-")[0], (0, 0, 0, 0))
        im = im[t:im.shape[0] - b, l:im.shape[1] - r]
        Image.fromarray(im).save(os.path.join(dst, os.path.splitext(f)[0] + ".png"), optimize=False, compress_level=1)
        print(f, im.shape[1], "x", im.shape[0])
