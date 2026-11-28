# C5's reference for rules.rs's air shares (the advisor agent's ruling 4, condition 3): for each easing time and air
# control the test names, the correctly rounded f32 (ties to even) of 1 - exp(-x), where x is the double the simulation
# works out in his sandbox's order (be608cad's movement.ts:95-97): the rate LN_10 over the time, then times the air
# control over 100, then times the tick's length 1 / 30, each a double. Python decimal at 60 digits; x as an exact
# double. It first reproduces C3's ground shares (share-ref-c3.py's numbers for 0.25 s and 5 s). Not part of the
# product: notes. Usage: python3 -I -B .checkpoints/cs4c-soldier/share-ref-c5.py
import struct
from decimal import Decimal, getcontext

getcontext().prec = 60
LN_10 = struct.unpack("<d", struct.pack("<Q", 0x40026BB1BBB55516))[0]
DT = 1.0 / 30.0


def f32_bits(v):
    return struct.unpack("<I", struct.pack("<f", v))[0]


def f32_of_bits(b):
    return struct.unpack("<f", struct.pack("<I", b))[0]


def nearest_f32(d):
    if d == 0:
        return 0
    b = f32_bits(float(d))
    best = None
    for c in (b - 1, b, b + 1):
        e = abs(Decimal(f32_of_bits(c)) - d)
        if best is None or e < best[0] or (e == best[0] and c % 2 == 0):
            best = (e, c)
    return best[1]


def share(rate):
    x = rate * DT  # the double the simulation multiplies out
    return nearest_f32(1 - (-Decimal(x)).exp())


assert LN_10 == 2.302585092994046
assert share(LN_10 / 0.25) == 0x3E8759E6 and share(LN_10 / 5.0) == 0x3C79954B  # C3's, reproduced
print("air shares: (time to a tenth or to 90 %, air control %) -> rate (LN_10 / time) x (air / 100) -> bits")
for time in (0.02, 5.0):
    for air in (0.0, 1.0, 50.0, 100.0):
        rate = (LN_10 / time) * (air / 100.0)
        print(f"  ({time!r}, {air!r}): {share(rate):08x}")
# The old form, the plant's: the ground share times the air control over 100, in f32.
for time in (0.02, 5.0):
    ground = f32_of_bits(share(LN_10 / time))
    old = struct.unpack("<f", struct.pack("<f", ground * 0.5))[0]
    print(f"  old form at 50 %, {time!r}: {f32_bits(old):08x}")
