"""Per-pair pixel diff and stroke measurement for the aim-line close renders (scratch; reads only)."""
import sys
import numpy as np
from PIL import Image
from collections import deque

R = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/"
SCENES = ["street-rest", "street-aim", "window", "thin-wall", "cover-wall-top", "cover-wall-over", "roof",
          "steep-side", "near-feet", "raised-dive", "raised-dive-far", "raised-level"]


def load(name):
    return np.asarray(Image.open(R + name).convert("RGB")).astype(np.int32)


def components(mask, merge=6):
    """Bounding boxes of connected regions of a boolean mask, after dilating by `merge` px so near bits join."""
    h, w = mask.shape
    ys, xs = np.nonzero(mask)
    if len(ys) == 0:
        return []
    # coarse grid labelling: cell size = merge
    cells = {}
    for y, x in zip(ys.tolist(), xs.tolist()):
        cells.setdefault((y // merge, x // merge), []).append((y, x))
    seen = set()
    out = []
    for key in cells:
        if key in seen:
            continue
        q = deque([key])
        seen.add(key)
        pts = []
        while q:
            cy, cx = q.popleft()
            pts.extend(cells[(cy, cx)])
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    n = (cy + dy, cx + dx)
                    if n in cells and n not in seen:
                        seen.add(n)
                        q.append(n)
        py = [p[0] for p in pts]
        px = [p[1] for p in pts]
        out.append((min(px), min(py), max(px), max(py), len(pts)))
    out.sort(key=lambda b: (b[1], b[0]))
    return out


def yellow(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return (r - b > 60) & (g - b > 40) & (r > 120)


def red(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return (r - g > 50) & (r - b > 50) & (r > 110)


for s in SCENES if len(sys.argv) < 2 else sys.argv[1:]:
    b = load(f"before-{s}.png")
    a = load(f"after-{s}.png")
    d = np.abs(a - b).max(axis=2)
    mask = d > 10
    print(f"== {s}: size {a.shape[1]}x{a.shape[0]}; changed px {int(mask.sum())}; max diff {int(d.max())}")
    for box in components(mask, merge=8):
        print(f"   diff box x {box[0]}..{box[2]} y {box[1]}..{box[3]} ({box[2]-box[0]+1}x{box[3]-box[1]+1}), {box[4]} px")
    for label, img in (("before", b), ("after", a)):
        ym = yellow(img)
        rm = red(img)
        print(f"   {label}: yellow px {int(ym.sum())}, red px {int(rm.sum())}")
        if label == "after":
            for box in components(ym, merge=4):
                print(f"      yellow box x {box[0]}..{box[2]} y {box[1]}..{box[3]}, {box[4]} px")
            for box in components(rm, merge=4):
                print(f"      red box x {box[0]}..{box[2]} y {box[1]}..{box[3]}, {box[4]} px")
