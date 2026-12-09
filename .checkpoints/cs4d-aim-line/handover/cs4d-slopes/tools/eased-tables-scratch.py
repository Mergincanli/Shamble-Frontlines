#!/usr/bin/env python3
"""Writes the eased pins' digest tables into crates/sim/src/movement_eased.rs from rust-reviewer's final-form traces,
by eased-digests-c5.py (the advisor agent's third ruling, 3, condition 2: never from C5's output). Each table replaces
the one of the same name, or is added at the module's end before its tests when it is new. --check writes nothing and
says whether every table in the module equals what the traces give.

    python3 -I -B .checkpoints/cs4c-soldier/eased-tables-c5.py [--check]

Not part of the product: notes.
"""
import re, subprocess, sys

import os
RUN = os.environ["RUN"]
STAGE = os.environ.get("STAGE", "b5")
MODULE = os.environ["MODULE"]
GENERATOR = "/home/user/Shamble-Frontlines/.gate/cs4c-soldier/.gate/notes/cs4d-slopes/proto/eased-digests-c5.py"
# (group, const, the printed lines kept[, a stage other than STAGE: "bg5" is the final form with his sandbox's headroom test]
# (the printed lines kept: those of C5's form; "" keeps every case with trace lines)
TABLES = [
    ("b12", "B12_EASED", ""),
    ("b9", "B9_EASED", ""),
    ("b9", "B9_SANDBOX", "", os.environ.get("STAGE_G", "bg5")),
    ("b5", "B5_EASED", ""),
    ("b20", "B20_EASED", ""),
    ("b21", "B21_EASED", r"^(?!.*sweep alone)"),
    ("b21w", "B21W_EASED", r"floor-counted true"),
    ("b21x", "B21X_EASED", r"^(?!.*fed P)"),
    ("b6", "B6_EASED", r"^(?!.*crossed in the tick false)(?!push .*\[push-out\])(?!push .* push-out vs sweep final)(?!push .* push-out vs sweep2 final)"),
    ("b6", "B6_PUSHED", r"^(?!.*crossed in the tick false)(?!push .*\[push-out\])(?!push .* push-out vs sweep final)(?!push .* push-out vs sweep2 final)"),
    ("b21", "B21_PUSHED", r"^(?!.*sweep alone)"),
]

def table(group, name, keep, stage=None):
    stage = stage or STAGE
    # A table named ..._PUSHED comes from the after-push trace (the Q lines), the others from the tick trace.
    kind = "qtrace" if name.endswith("_PUSHED") else "trace"
    args = ["python3", "-I", "-B", GENERATOR, f"{RUN}/{kind}-{stage}-{group}.txt", f"{RUN}/out-{stage}-{group}.txt", group, name]
    if keep:
        args.append(keep)
    return subprocess.run(args, check=True, capture_output=True, text=True).stdout

text = open(MODULE).read()
fresh = text
for group, name, keep, *stage in TABLES:
    block = table(group, name, keep, *stage)
    pattern = re.compile(r"/// " + re.escape(group) + r": [^\n]*\n(?:/// [0-9a-f]{64}\n)?#\[rustfmt::skip\]\nconst " + re.escape(name) + r": .*?\n\];\n", re.S)
    if pattern.search(fresh):
        fresh = pattern.sub(lambda _: block, fresh, count=1)
    else:
        at = fresh.index("\n#[test]\n")
        fresh = fresh[:at] + "\n" + block + fresh[at:]
if "--check" in sys.argv:
    print("every table equals the traces" if fresh == text else "a table differs from the traces")
    sys.exit(0 if fresh == text else 1)
open(MODULE, "w").write(fresh)
print(f"{len(TABLES)} tables written")
