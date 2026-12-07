# Scratch: every ramp literal `ramp([..], [..], axis, up)` in the movement test files, with its grade in degrees
# (rise over run along its axis), flagged when at or past 45 degrees.
import math, re, sys
root = "/home/user/Shamble-Frontlines/.gate/cs4c-soldier/crates/sim/src/"
num = r"\s*(-?[0-9.]+(?:_?[0-9]+)*)\s*"
pat = re.compile(r"ramp\(\s*\[" + num + "," + num + "," + num + r"\]\s*,\s*\[" + num + "," + num + "," + num +
                 r"\]\s*,\s*([02])\s*,\s*(true|false)")
for name in ["movement_eased.rs", "movement_yard.rs"]:
    for no, line in enumerate(open(root + name), 1):
        for m in pat.finditer(line):
            v = [float(m.group(i).replace("_", "")) for i in range(1, 7)]
            axis = int(m.group(7))
            rise = v[4] - v[1]
            run = v[3 + axis] - v[axis]
            deg = math.degrees(math.atan2(rise, run))
            flag = "STEEP" if deg > 45.0 + 1e-9 else ("EXACT45" if abs(deg - 45.0) < 1e-9 else "")
            print(f"{name}:{no}: rise {rise:g} run {run:g} = {deg:.2f} deg {flag}")
