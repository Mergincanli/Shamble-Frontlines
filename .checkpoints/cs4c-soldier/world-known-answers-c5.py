# The second implementation of world.rs's known answers (change-set 4c-2, C5): the canonical state bytes built here from
# rust-reviewer's block 11.2 table, and the tick of 11.1 (as block 19 and the prototype's tick have it) worked out here
# in f32 for the cases world.rs pins, all on open ground (the test scene's one box, the 0.55 m step at x 0..1, z 0..1,
# lies 4 m and more from every point these cases reach, so no wall, step-up, pull or push takes part). Not the Rust code:
# each f32 operation is the double result rounded once to f32 (exact for + - x / sqrt of two f32: 53 >= 2 x 24 + 2).
# It first reproduces C4's known answers (no tick moves the soldier there), then prints C5's.
# Not part of the product: notes. Usage: python3 -I -B .checkpoints/cs4c-soldier/world-known-answers-c5.py
import math
import struct

BUTTONS = 16
ROWS = 48


def fnv1a_64(data):
    h = 0xCBF29CE484222325
    for byte in data:
        h ^= byte
        h = (h * 0x100000001B3) & 0xFFFFFFFFFFFFFFFF
    return h


def f(value):
    """A double rounded to the nearest f32 (ties to even), as a double."""
    return struct.unpack("<f", struct.pack("<f", value))[0]


def bits(value):
    return struct.unpack("<I", struct.pack("<f", value))[0]


def seed(first):
    return bytes((first + k) & 0xFF for k in range(32))


def f32(value):
    return struct.pack("<f", value)


EMPTY_ROW = bytes(60)


def row(generation, flags, team, position, velocity, stamina, facing, held_move, aim_cm, pull):
    """One row in 11.2's order: u16, u8, u8, 3 f32, 3 f32, u64, 2 f32, 2 i8, i16 u16 i16, 2 f32 (60 bytes)."""
    out = struct.pack("<HBB", generation, flags, team)
    out += b"".join(f32(v) for v in position) + b"".join(f32(v) for v in velocity)
    out += struct.pack("<Q", stamina)
    out += b"".join(f32(v) for v in facing)
    out += struct.pack("<bb", *held_move)
    out += struct.pack("<hHh", *aim_cm)
    out += b"".join(f32(v) for v in pull)
    assert len(out) == 60
    return out


def state(tick, buttons, presses, rows, seed_bytes):
    out = struct.pack("<IH", tick, buttons) + bytes(presses) + b"".join(rows)
    return out, out + seed_bytes


# The test bundle's movement (content's movement TEST_TEXT): walk 6 m/s, speed-up and stop 0.25 s, gravity 20, reach 3,
# step 0.5, radius 0.5, height 1.75, foot 0.2, allowance 0.01; 8 s of sprint, 4 s of refill. Worked out as rules.rs's
# `Rules::take` does, in doubles, each narrowed once (the exponential by Python's; rules.rs's tests pin libm's).
LN_10 = 2.302585092994046
DT_S = 1.0 / 30.0
G, REACH, STEP_UP = 20.0, 3.0, 0.5
WALK = f(6.0)
EASE_UP = f(1.0 - math.exp(-((LN_10 / 0.25) * DT_S)))
G_DT = f(G * DT_S)
HALF_G_DT2 = f(G * DT_S * DT_S / 2.0)
TAKE_OFF = f(math.sqrt(2.0 * G * (REACH - STEP_UP)))
INV_TWO_G = f(1.0 / (2.0 * G))
DT = f(1.0 / 30.0)  # movement.rs: 1.0 / TICK_HZ as f32, correctly rounded
FULL = 24_000 * 12_000
NONE_AIM = (-32768, 0, 0)
SPAWNED = dict(generation=1, flags=0b111, team=0, position=(0.0, 0.0, -5.0), velocity=(0.0, 0.0, 0.0),
               stamina=FULL, facing=(1.0, 0.0), held_move=(0, 0), aim_cm=NONE_AIM, pull=(0.0, 0.0))


def jump_tick(held_move, aim_cm):
    """One tick from the spawn's rest with a jump requested and the held move and aim given, on open ground."""
    x0, y0, z0 = 0.0, 0.0, -5.0
    # 2a: the wish over 127 (MOVE-AXES (a): move_x along +x, move_y along +z), capped at length 1; no sprint, so a
    # refill that stays at full; the easing from rest with the speed-up share (he stood at the tick's start).
    wx, wz = f(held_move[0] / 127.0), f(held_move[1] / 127.0)
    length_sq = f(f(wx * wx) + f(wz * wz))
    if length_sq > 1.0:
        length = f(math.sqrt(length_sq))
        wx, wz = f(wx / length), f(wz / length)
    moving = wx != 0.0 or wz != 0.0
    assert moving or (wx, wz) == (0.0, 0.0)
    vx = f(0.0 + f(f(f(wx * WALK) - 0.0) * EASE_UP))
    vz = f(0.0 + f(f(f(wz * WALK) - 0.0) * EASE_UP))
    rest = f(1e-4)
    if f(f(vx * vx) + f(vz * vz)) < f(rest * rest):
        vx, vz = 0.0, 0.0
    # 2b: the jump.
    vy = TAKE_OFF
    # 2c: the arc; the head bump's underside is the bounds' top (20 m), far above; no landing while rising.
    y = f(f(y0 + f(vy * DT)) - HALF_G_DT2)
    vy = f(vy - G_DT)
    assert vy > 0.0 and y < f(20.0 - 1.75)
    # 2d, 2e: the move, meeting nothing.
    mx, mz = f(vx * DT), f(vz * DT)
    x, z = f(x0 + mx), f(z0 + mz)
    # 2h: in the air above the floor (0): no landing. 2i: the facing toward the aim, if any.
    facing = (1.0, 0.0)
    if aim_cm != NONE_AIM:
        ax, az = f(aim_cm[0] / 100.0), f(aim_cm[2] / 100.0)
        dx, dz = f(ax - x), f(az - z)
        distance = f(math.sqrt(f(f(dx * dx) + f(dz * dz))))
        if distance > f(0.02):
            facing = (f(dx / distance), f(dz / distance))
    return dict(SPAWNED, flags=0b011, position=(x, y, z), velocity=(vx, vy, vz), facing=facing,
                held_move=held_move, aim_cm=aim_cm)


PRESSED = (0x8001, list(range(1, 17)))
ZERO = (0, [0] * BUTTONS)
soldier = [row(**SPAWNED)] + [EMPTY_ROW] * (ROWS - 1)
empty = [EMPTY_ROW] * ROWS

# C4's answers, reproduced: a tick with no command and no move leaves the spawned soldier as he is.
c4 = [
    (state(0, *ZERO, soldier, seed(0))[1], 0xFE5C1B372BE6B04F),
    (state(3, *ZERO, soldier, seed(0))[1], 0xED7563388A8FE700),
    (state(0, *ZERO, soldier, seed(1))[1], 0x5E87F5EE6B99AE0F),
    (state(131_069, *ZERO, soldier, seed(0))[1], 0x356D70299B574922),
    (state(0xFFFFFFFF, *ZERO, soldier, seed(0))[1], 0x7514161D05D9E31B),
    (state(0, *ZERO, empty, seed(0))[1], 0x449232B723F14DDD),
]
for data, want in c4:
    assert fnv1a_64(data) == want, (hex(fnv1a_64(data)), hex(want))
print("C4's known answers: reproduced (the bytes, the order and FNV-1a 64 hold)")

# His rules as worked out here, by bits, to compare with rules.rs's.
for name, value in [("walk", WALK), ("ease_up", EASE_UP), ("g_dt", G_DT), ("half_g_dt2", HALF_G_DT2),
                    ("take_off", TAKE_OFF), ("inv_two_g", INV_TWO_G), ("dt", DT)]:
    print(f"rule {name} = {value!r} (bits {bits(value):08x})")


def show(name, shared_and_whole, which="state"):
    shared, whole = shared_and_whole
    value = fnv1a_64(whole if which == "state" else shared)
    print(f"{name} {which} 0x{value >> 48:04x}_{(value >> 32) & 0xFFFF:04x}_{(value >> 16) & 0xFFFF:04x}_{value & 0xFFFF:04x}")


# played: [], then [pressed]: the press counter of button 4 (the jump) went 0 to 5, so he jumps in place.
played = jump_tick((0, 0), NONE_AIM)
show("played: [], [pressed]", state(2, *PRESSED, [row(**played)] + [EMPTY_ROW] * 47, seed(0)))
show("played: [], [pressed]", state(2, *PRESSED, [row(**played)] + [EMPTY_ROW] * 47, seed(0)), "shared")
# moving: [moved] (move (127, -3), fed directly, so capped; aim (100, 50, -200)) with the same press counters: a jump.
moving = jump_tick((127, -3), (100, 50, -200))
show("moving: [moved]", state(1, *PRESSED, [row(**moving)] + [EMPTY_ROW] * 47, seed(0)))
print("moving's row 0 bytes:", row(**moving).hex())
for key in ("position", "velocity", "facing"):
    print(f"moving's {key}:", [f"{v!r} ({bits(v):08x})" for v in moving[key]])
