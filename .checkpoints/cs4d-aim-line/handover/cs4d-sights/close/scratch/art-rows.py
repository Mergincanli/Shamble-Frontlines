"""Row profiles across a stroke: for a scene and rows, the pixels that differ from 'before' with their colours,
the background beside them, the stroke's width and the WCAG contrast of its strongest pixel against the background.
usage: rows.py <scene> <x0> <x1> <y> [<y> ...]"""
import sys
import numpy as np
from PIL import Image

R = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/"


def lin(c):
    c = c / 255.0
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def lum(rgb):
    r, g, b = [lin(np.float64(v)) for v in rgb]
    return float(0.2126 * r + 0.7152 * g + 0.0722 * b)


def contrast(a, b):
    la, lb = lum(a), lum(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)


scene, x0, x1 = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
a = np.asarray(Image.open(R + f"after-{scene}.png").convert("RGB")).astype(np.int32)
b = np.asarray(Image.open(R + f"before-{scene}.png").convert("RGB")).astype(np.int32)
for y in [int(v) for v in sys.argv[4:]]:
    row = a[y, x0:x1]
    # stroke pixels by colour: chroma (max-min) clearly above the grey world's
    chroma = row.max(axis=1) - row.min(axis=1)
    xs = [x0 + i for i in range(len(row)) if chroma[i] > 24]
    if not xs:
        print(f"{scene} y {y}: no stroke pixel between x {x0} and {x1}")
        continue
    parts = []
    best = None
    for x in xs:
        px = tuple(int(v) for v in a[y, x])
        parts.append(f"x{x}:{px[0]:3d},{px[1]:3d},{px[2]:3d}(c{int(chroma[x - x0])})")
        if best is None or chroma[x - x0] > chroma[best - x0]:
            best = x
    left = tuple(int(v) for v in a[y, min(xs) - 4])
    right = tuple(int(v) for v in a[y, max(xs) + 4])
    core = tuple(int(v) for v in a[y, best])
    was = tuple(int(v) for v in b[y, best])
    print(f"{scene} y {y}: stroke px {len(xs)} (x {min(xs)}..{max(xs)}); core {core} at x {best}; bg left {left} right {right}; "
          f"before there {was}; contrast core:bg {contrast(core, left):.2f} / {contrast(core, right):.2f}")
    print("    " + " ".join(parts))
