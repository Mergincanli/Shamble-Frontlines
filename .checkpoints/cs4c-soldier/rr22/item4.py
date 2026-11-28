# rust-reviewer block 22, item 4: for every printed line of the new final form (x3, both drives), which of its numbers
# the T lines (x, z, feet bits after each soldier's tick) cannot show. Each line kind (by its prefix) carries the list
# of what is not in the T lines, read from proto22.rs's print statements; position-derived numbers (ends, inside
# counts, overlaps, heights from positions) are in the T lines' reach. A line kind's runs come after the marker before
# it, except where noted. Usage: python3 -I item4.py <dir> <tag> -> per group, kind: its lines (ranges) and the list.
import re
import sys

d, tag = sys.argv[1], sys.argv[2]
POST_PUSH = "every number after a push: the T lines are written inside tick(), before push(); in the Q lines (qtrace) except as listed"
KINDS = [
    # (group, regex, what the T lines cannot show)
    ("b5", r"^step [\d.]+ speed", "PASS / FAIL (on-top needs grounded), steps, unjumped-falls, airborne-ticks"),
    ("b5", r"^slow step", "PASS / FAIL (grounded), steps, unjumped-falls"),
    ("b5", r"^ledge [\d.]+ speed", "PASS / FAIL, on-top-tick (grounded), unjumped-falls, airborne-ticks"),
    ("b5", r"^ramp ", "up / down PASS / FAIL (grounded), float open and at the seams (taken only while grounded), airborne ticks, falls"),
    ("b5", r"^roof ", "edge gained and highest standing (both taken only while grounded), float open / seams (grounded), unjumped-falls"),
    ("b5", r"^thin wall", "nothing (x after one tick)"),
    ("b5", r"^off ", "fell / snapped down and the centre past the edge when it started (the unjumped fall's tick and place); feet now is in the T lines"),
    ("b6", r"^# ", "a heading: no number (the share in '# F' is a constant)"),
    ("b6", r"^side ", "PASS / FAIL (grounded, flickers, falls), on the slope / stopped (grounded), flickers, unjumped-falls, steps"),
    ("b6", r"^off-side ", "PASS / FAIL (grounded), fell / snapped and the centre past the side when it started, airborne-ticks, flickers"),
    ("b6", r"^land17 ", "old / restated PASS, landed (tick and feet, from grounded), bounce-old / bounce-new, flickers, the after-landing labels (vy, steps, grounded)"),
    ("b6", r"^land outcome ", "the landing feet per run (taken on the grounded tick), so the histogram's counts"),
    ("b6", r"^land: largest drop", "largest drop in one airborne tick and deepest moved feet below a top (mid-tick feet before standing)"),
    ("b6", r"^land ", "FAIL, landed, bounce-ticks, flickers, airborne (only failing runs print)"),
    ("b6", r"^air time ", "airborne ticks, landing tick (grounded)"),
    ("b6", r"^high drop ", "nothing (the final feet); the loop's stop uses grounded"),
    ("b6", r"^snap speed ", "constants: no run"),
    ("b6", r"^  down the 0.55 step", "fell / snapped, airborne ticks, flickers"),
    ("b6", r"^  down the .* ramp", "PASS (grounded, airborne), largest drop a tick and smallest margin (taken only while grounded), airborne ticks"),
    ("b6", r"^ease step ", "PASS / FAIL, speed now (vx), steps, unjumped-falls, flickers"),
    ("b6", r"^ease ledge ", "PASS / FAIL (grounded, falls)"),
    ("b6", r"^ceiling C\d jump ", "head-hits"),
    ("b6", r"^ceiling C\d ", "wall-pushes"),
    ("b6", r"^ledge [\d.]+ speed .* fix ", "PASS / FAIL, caught (grounded)"),
    ("b6", r"^ledge [\d.]+ fix ", "nothing (inside counts from positions)"),
    ("b6", r"^beam jump ", "nothing"),
    ("b6", r"^push .* final bits equal", POST_PUSH + "; nothing else. Its runs are the next [rule] line's (that line prints after it)"),
    ("b6", r"^push .*\[push-out\]", POST_PUSH + ": min / end distance, overlapping pair-ticks, embedded-ticks, ends, slot orders, digest, walker stalled ticks (from the start of each tick, i.e. after the last push); not in Q either: pushes, turned, kept-going, capped, largest push"),
    ("b6", r"^push .*\[(sweep|sweep2|sweep2w)\]", POST_PUSH + " (as [push-out]); not in Q either: pushes, turned, kept-going, capped, largest push. Its runs sit under the 'final bits equal' line's marker (the line before)"),
    ("b6", r"^tally ", "every tally (PASS counts)"),
    ("b9", r"^# ", "a heading"),
    ("b9", r"^pull at the 0.55 step", "carried (the pull's carry) and the ticks with a pull running"),
    ("b9", r"^pull onto a 0.2 m deep step", "nothing"),
    ("b9", r"^beyond the high end", "largest set-back in one tick, set-backs"),
    ("b9", r"^fall from 8 to 16 m", "not standing (grounded), largest set-back"),
    ("b9", r"^300 % ramp walked up", "highest standing and largest rise in one tick (taken only while grounded), set-backs"),
    ("b9", r"^(step under a beam|floating plank|step with the beam)", "steps, unjumped falls, flickers, pushed out"),
    ("b9", r"^along the window wall", "lowest standing (grounded), pushed out, unjumped falls"),
    ("b9", r"^on the upper floor", "pushed out"),
    ("b9", r"^dropped onto the wall", "nothing (the loop's stop uses grounded)"),
    ("b9", r"^.* -> .* at [\d.]+: caught in", "nothing (final feet; the loop's stop uses grounded and airborne ticks)"),
    ("b12", r"^test 7 ", "deepest into the wall right after the sweep (mid-tick, before the wall pass)"),
    ("b12", r"^test 8 ", "edge gained, highest standing (taken only while grounded)"),
    ("b20", r"^b20 ", "grounded"),
    ("b21", r"^b21A |^b21B |^b21D ", "vx, vz, vy (bits), grounded; b21D also steps"),
    ("b21", r"^b21C2 ", POST_PUSH + " (P's x, z, feet); not in Q: vx, vz, vy, grounded"),
    ("b21", r"^b21C ", POST_PUSH + ": ticks past the set-back's spot, worst, the first and worst cases, soldier-ticks inside; not in Q: pushes that changed a velocity bit, grounded"),
    ("b21w", r"^b21W summary", "the cycle count (unjumped falls)"),
    ("b21w", r"^b21W ", "steps, unjumped falls, first steps, first falls, period, CYCLE; end x, end feet and ticks inside are in the T lines"),
    ("b21x", r"^b21X slot mouth walk .* tick ", "vx, vz, vy, grounded"),
    ("b21x", r"^b21X slot mouth walk ", "nothing (inside counts)"),
    ("b21x", r"^b21X between the parallel faces", "vx, vz, vy, grounded"),
    ("b21x", r"^b21X fed P ", "no tick runs (push() alone): no T line at all; P's x and feet are in the Q line; not in Q: velocity bits changed"),
]


def ranges(ns):
    out, start, prev = [], None, None
    for n in ns:
        if start is None:
            start = prev = n
        elif n == prev + 1:
            prev = n
        else:
            out.append(f"{start}" if start == prev else f"{start}-{prev}")
            start = prev = n
    if start is not None:
        out.append(f"{start}" if start == prev else f"{start}-{prev}")
    return ", ".join(out)


for g in ["b5", "b6", "b9", "b12", "b20", "b21", "b21w", "b21x"]:
    lines = open(f"{d}/out-{tag}-{g}.txt").read().splitlines()
    groups = {}
    unk = []
    for i, l in enumerate(lines, 1):
        for k, (gg, rx, what) in enumerate(KINDS):
            if gg == g and re.search(rx, l):
                groups.setdefault(k, []).append(i)
                break
        else:
            unk.append(i)
    print(f"## {g} (out-{tag}-{g}.txt, {len(lines)} lines)")
    for k in sorted(groups, key=lambda k: groups[k][0]):
        print(f"  L{ranges(groups[k])} [{KINDS[k][1]}]: {KINDS[k][2]}")
    if unk:
        print(f"  UNCLASSIFIED: L{ranges(unk)}")
