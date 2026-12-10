"""Build the site's photos from originals.

usage: python3 tools/make-photos.py <folder with originals> [--force]

Name each original after its photo in PHOTOS.md (for example 35-grey-seal-pup.jpg or .png/.webp/.tif).
The leading number is optional. One photo fills several slots (src/photo-map.mjs).
For every original this writes public/photos/<slot>-<hash>-<width>.avif and .webp at up to four
widths (never wider than the original), and records the slot in public/photos/photos.json with its
aspect ratio, average colour and a ~24 px blurred preview that the page paints before the photo arrives.
Quality is chosen per file: the first quality whose SSIM against the resized original is >= 0.975.
The file name carries a hash of the original, so a replaced photo never shows stale from a cache.
Then run `npm run gen` (or build) and the placeholders with a photo switch over by themselves.
needs: pip install pillow numpy   (Pillow 11.2+ writes AVIF; older Pillow also needs pillow-avif-plugin)
"""
import base64, hashlib, io, json, os, re, sys
import numpy as np
from PIL import Image, ImageFilter, ImageOps

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
OUT = os.path.join(ROOT, "public", "photos")
WIDTHS = [640, 1024, 1600, 2400]                       # full-bleed photos need 2400 at 2x; small frames pick 640/1024
QUALITY = {"avif": range(60, 91, 3), "webp": range(82, 97, 2)}   # floors keep fine texture crisp even where SSIM is easy
TARGET = 0.975
EXTS = (".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff", ".avif")

def box(a, k=8):
    """mean over k x k windows (integral image), valid region only"""
    c = np.pad(a, ((1, 0), (1, 0))).cumsum(0).cumsum(1)
    return (c[k:, k:] - c[:-k, k:] - c[k:, :-k] + c[:-k, :-k]) / (k * k)

def ssim(a, b):
    mx, my = box(a), box(b)
    vx, vy, cv = box(a * a) - mx ** 2, box(b * b) - my ** 2, box(a * b) - mx * my
    return float((((2 * mx * my + 6.5025) * (2 * cv + 58.5225)) / ((mx ** 2 + my ** 2 + 6.5025) * (vx + vy + 58.5225))).mean())

lum = lambda im: np.asarray(im.convert("L"), dtype=np.float64)

def encode(im, ext, q, speed=3):
    buf = io.BytesIO()
    im.save(buf, "AVIF" if ext == "avif" else "WEBP", **(dict(quality=q, speed=speed) if ext == "avif" else dict(quality=q, method=6)))
    return buf.getvalue()

def best(im, ext):
    ref = lum(im)
    for q in QUALITY[ext]:                               # search with the fast AVIF encoder, then encode once at full effort
        if ssim(ref, lum(Image.open(io.BytesIO(encode(im, ext, q, 7))))) >= TARGET:
            break
    return encode(im, ext, q), q

def build(path, manifest, force):
    slot = re.sub(r"^\d+-", "", os.path.splitext(os.path.basename(path))[0].lower())  # 35-grey-seal-pup.jpg -> grey-seal-pup
    raw = open(path, "rb").read()
    file = f"{slot}-{hashlib.sha1(raw).hexdigest()[:6]}"
    if not force and manifest.get(slot, {}).get("file") == file:
        print("up to date", slot); return
    im = ImageOps.exif_transpose(Image.open(io.BytesIO(raw))).convert("RGB")
    W, H = im.size
    widths = [w for w in WIDTHS if w < W] + [min(W, WIDTHS[-1])]
    widths = sorted(set(widths))
    for old in os.listdir(OUT):                          # drop the previous version of this slot
        if old.startswith(slot + "-") and old.rsplit("-", 2)[0] == slot:
            os.remove(os.path.join(OUT, old))
    for w in widths:
        r = im.resize((w, round(w * H / W)), Image.LANCZOS)
        for ext in ("avif", "webp"):
            data, q = best(r, ext)
            open(os.path.join(OUT, f"{file}-{w}.{ext}"), "wb").write(data)
            print(f"{file}-{w}.{ext}  q{q}  {len(data) // 1024} KB")
    avg = im.resize((1, 1), Image.LANCZOS).getpixel((0, 0))
    tiny = im.resize((24, max(1, round(24 * H / W))), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1))
    buf = io.BytesIO(); tiny.save(buf, "WEBP", quality=40)
    manifest[slot] = {"file": file, "widths": widths, "ratio": round(W / H, 4), "color": "#%02x%02x%02x" % avg,
                      "blur": "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode()}

if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not args: sys.exit(__doc__)
    os.makedirs(OUT, exist_ok=True)
    mpath = os.path.join(OUT, "photos.json")
    manifest = json.load(open(mpath)) if os.path.exists(mpath) else {}
    for f in sorted(os.listdir(args[0])):
        if f.lower().endswith(EXTS):
            build(os.path.join(args[0], f), manifest, "--force" in sys.argv)
    json.dump(manifest, open(mpath, "w"), indent=1, sort_keys=True)
    print(f"{len(manifest)} slots in {os.path.relpath(mpath, ROOT)}")
