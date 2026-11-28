# rust-reviewer block 22: from a b6 stderr (TRACE_BITS and TRACE_SW2 on), per run (S lines numbered from 1) the
# count of walk second-pass t = 0 hits (W2 lines with slide 1); for the runs with any, the slot-0 walker's T lines:
# ticks whose x grew by less than 1 mm (no net progress along his +x wish), and the longest such stretch.
import sys

runs = []  # per S: list of T lines, W2 count
cur = None
order = []
for line in open(sys.argv[1]):
    if line.startswith("S"):
        cur = {"t": [], "w2": 0}
        runs.append(cur)
    elif line.startswith("T ") and cur is not None:
        cur["t"].append(line.split())
    elif line.startswith("W2 1") and cur is not None:
        cur["w2"] += 1
hit = [(i + 1, r) for i, r in enumerate(runs) if r["w2"] > 0]
print(f"runs {len(runs)}; runs with walk second-pass t = 0 hits {len(hit)}; hits {sum(r['w2'] for _, r in hit)}; most in one run {max((r['w2'] for _, r in hit), default=0)}")
# The corner push case: two soldiers, runs come in pairs (S S then T interleaved); the W2 counter lands on the second
# S of a pair (the last S seen), so look at the pair's first soldier (the walker, slot 0 in canonical order 0/1).
for i, r in hit:
    if r["w2"] < 2:
        continue
    pair = runs[i - 2] if i >= 2 else r
    ts = pair["t"] + r["t"]
    # interleaved: the walker's lines are those whose x moves most; take every other line from the pair's merged list
    walker = [t for k, t in enumerate(r["t"])]
    xs = [float.fromhex("0x1p0") * 0 for _ in walker]
    import struct
    def f(h):
        return struct.unpack(">f", bytes.fromhex(h))[0]
    xs = [f(t[2]) for t in r["t"]]
    zs = [f(t[3]) for t in r["t"]]
    # the two soldiers alternate in r["t"]: even lines slot 0, odd lines slot 1
    for slot in (0, 1):
        sx = xs[slot::2]
        sz = zs[slot::2]
        slow = [k for k in range(1, len(sx)) if sx[k] - sx[k - 1] < 1e-3]
        longest, run_, prev = 0, 0, None
        for k in slow:
            run_ = run_ + 1 if prev is not None and k == prev + 1 else 1
            longest = max(longest, run_)
            prev = k
        print(f"  run {i} slot {slot}: hits {r['w2']}; ticks with x grown < 1 mm {len(slow)} of {len(sx) - 1}, longest stretch {longest}; x {sx[0]:.4f} -> {sx[-1]:.4f}, z {sz[0]:.4f} -> {sz[-1]:.4f}")
