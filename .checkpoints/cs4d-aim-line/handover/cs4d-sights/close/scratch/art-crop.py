"""Enlarged crops of the close renders (scratch). usage: crop.py <file-stem> <x0> <y0> <x1> <y1> <scale> <out-name> [mark-x mark-y]..."""
import sys
from PIL import Image, ImageDraw

R = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/renders/close/"
OUT = "/tmp/claude-0/s/792714475757/scratchpad/crops/"

stem, x0, y0, x1, y1, scale, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), int(sys.argv[6]), sys.argv[7]
img = Image.open(R + stem + ".png").convert("RGB").crop((x0, y0, x1, y1))
img = img.resize(((x1 - x0) * scale, (y1 - y0) * scale), Image.NEAREST)
draw = ImageDraw.Draw(img)
marks = sys.argv[8:]
for i in range(0, len(marks), 2):
    mx, my = float(marks[i]), float(marks[i + 1])
    cx, cy = (mx - x0 + 0.5) * scale, (my - y0 + 0.5) * scale
    # a small cyan bracket beside the point (never over it): where the cursor rested
    draw.line([(cx + 6 * scale, cy), (cx + 12 * scale, cy)], fill=(0, 255, 255), width=max(1, scale // 2))
    draw.line([(cx - 12 * scale, cy), (cx - 6 * scale, cy)], fill=(0, 255, 255), width=max(1, scale // 2))
img.save(OUT + out + ".png")
print(OUT + out + ".png", img.size)
