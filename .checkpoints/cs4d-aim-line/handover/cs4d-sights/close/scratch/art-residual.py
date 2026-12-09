"""What differs between before and after outside the expected places (the strokes' column, his figure, the new window wall)."""
import numpy as np
from PIL import Image

R = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/"
# expected boxes (x0, y0, x1, y1) per scene, in the 2200 x 1400 file
FIG = (1050, 900, 1150, 1210)          # his figure and gun bar
COL = (1060, 0, 1130, 1000)            # the strokes' column
EXPECT = {
    "street-rest": [FIG], "street-aim": [FIG, COL], "window": [FIG, COL, (815, 575, 1385, 960)],
    "thin-wall": [FIG, COL], "cover-wall-top": [FIG, COL], "cover-wall-over": [FIG, COL], "roof": [FIG, COL],
    "steep-side": [FIG, COL], "near-feet": [FIG, COL], "raised-dive": [FIG, COL], "raised-dive-far": [FIG, COL],
    "raised-level": [FIG, COL, (1190, 0, 1235, 225)],
}
for s, boxes in EXPECT.items():
    a = np.asarray(Image.open(R + f"after-{s}.png").convert("RGB")).astype(np.int32)
    b = np.asarray(Image.open(R + f"before-{s}.png").convert("RGB")).astype(np.int32)
    d = np.abs(a - b).max(axis=2)
    keep = np.ones(d.shape, dtype=bool)
    for (x0, y0, x1, y1) in boxes:
        keep[y0:y1, x0:x1] = False
    out = d * keep
    n10 = int((out > 10).sum())
    n40 = int((out > 40).sum())
    # the largest run of changed pixels in any 12 x 12 block outside the boxes
    m = (out > 10).astype(np.int32)
    h, w = m.shape
    blocks = m[: h - h % 12, : w - w % 12].reshape(h // 12, 12, w // 12, 12).sum(axis=(1, 3))
    by, bx = np.unravel_index(blocks.argmax(), blocks.shape)
    print(f"{s}: outside the expected boxes {n10} px differ by more than 10 ({n40} by more than 40), max {int(out.max())}; "
          f"densest 12x12 block holds {int(blocks.max())} px at x {bx*12} y {by*12}")
