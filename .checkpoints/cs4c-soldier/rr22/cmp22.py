# rust-reviewer block 22 scratch: what moved between two runs of the prototype. Per group: every printed line that
# differs (by line number: the two outputs have the same line count, asserted), and every printed case (the S / T lines
# since the marker before it) whose trace differs, with its first differing trace line (run within the case, tick).
# Usage: python3 -I cmp22.py <dirA> <tagA> <dirB> <tagB> [groups...]   (dirA's trace may lack markers: rr21's)
import sys

da, ta, db, tb = sys.argv[1:5]
groups = sys.argv[5:] or ["b5", "b6", "b9", "b12", "b20", "b21", "b21w", "b21x"]


def cases(path, nlines):
    """The trace split by its P markers: case n = the S and T lines after marker n-1 up to marker n."""
    out = {}
    cur = []
    have = False
    for line in open(path):
        line = line.rstrip("\n")
        if line.startswith("P "):
            have = True
            n = int(line.split()[2])
            out[n] = cur
            cur = []
        else:
            cur.append(line)
    out["tail"] = cur
    return out if have else None


def first_diff(a, b):
    run, tick = -1, -1
    for i in range(max(len(a), len(b))):
        x = a[i] if i < len(a) else None
        y = b[i] if i < len(b) else None
        if x == "S" or y == "S":
            if x != y:
                return f"run {run + 1} (S line differs: {x} / {y})"
            run += 1
            tick = -1
            continue
        tick += 1
        if x != y:
            return f"run {run} tick {tick}: {x} -> {y}"
    return None


for g in groups:
    try:
        oa = open(f"{da}/out-{ta}-{g}.txt").read().splitlines()
        ob = open(f"{db}/out-{tb}-{g}.txt").read().splitlines()
    except FileNotFoundError:
        continue
    print(f"## {g}: {ta} -> {tb}")
    if len(oa) != len(ob):
        print(f"  LINE COUNTS DIFFER {len(oa)} {len(ob)}")
    moved = [i + 1 for i in range(min(len(oa), len(ob))) if oa[i] != ob[i]]
    ca = cases(f"{da}/trace-{ta}-{g}.txt", len(oa))
    cb = cases(f"{db}/trace-{tb}-{g}.txt", len(ob))
    tmoved = []
    if ca is not None and cb is not None:
        tmoved = [n for n in range(1, len(ob) + 1) if ca.get(n) != cb.get(n)]
    elif cb is not None:
        # rr21's trace has no markers: compare the whole trace with the markers removed.
        ta_lines = [l.rstrip("\n") for l in open(f"{da}/trace-{ta}-{g}.txt")]
        tb_lines = [l for n in range(1, len(ob) + 1) for l in cb.get(n, [])] + cb["tail"]
        d = first_diff(ta_lines, tb_lines)
        print(f"  whole trace: {'equal' if d is None else 'differs, first ' + d}")
    print(f"  printed lines moved: {len(moved)}; cases whose trace moved: {len(tmoved)}")
    for n in moved:
        print(f"  L{n}: - {oa[n - 1]}")
        print(f"  L{n}: + {ob[n - 1]}")
        if ca is not None and cb is not None:
            d = first_diff(ca.get(n, []), cb.get(n, []))
            if d is None and n > 1:
                d0 = first_diff(ca.get(n - 1, []), cb.get(n - 1, []))
                d = f"own case equal; the case before (L{n - 1}): {d0}" if d0 else "own case and the case before equal (moved only by a number the T lines do not hold)"
            print(f"       trace: {d}")
    for n in tmoved:
        if n not in moved and (n + 1) not in moved:
            print(f"  case L{n} trace moved, no printed line moved: {first_diff(ca.get(n, []), cb.get(n, []))}")
