#!/usr/bin/env python3
"""Writes the eased pins' digest tables into crates/sim/src/movement_eased.rs from rust-reviewer's final-form traces,
by eased-digests-c5.py (the advisor agent's third ruling, 3, condition 2: never from C5's output). Each table replaces
the one of the same name, or is added at the module's end before its tests when it is new. --check writes nothing and
says whether every table in the module equals what the traces give.

    python3 -I -B .checkpoints/cs4c-soldier/eased-tables-c5.py [--check]

Not part of the product: notes.
"""
import re, subprocess, sys

ROOT = "/home/user/Shamble-Frontlines/.gate/cs4b-2"
RUN = f"{ROOT}/.gate/rr22"
MODULE = f"{ROOT}/crates/sim/src/movement_eased.rs"
GENERATOR = f"{ROOT}/.checkpoints/cs4c-soldier/eased-digests-c5.py"
# (group, const, the printed lines kept: those of C5's form; "" keeps every case with trace lines)
TABLES = [
    ("b12", "B12_EASED", ""),
    ("b9", "B9_EASED", ""),
    ("b5", "B5_EASED", ""),
    ("b20", "B20_EASED", ""),
    ("b21", "B21_EASED", r"^(?!.*sweep alone)"),
    ("b21w", "B21W_EASED", r"floor-counted false"),
    ("b21x", "B21X_EASED", r"^(?!.*fed P)"),
]

def table(group, name, keep):
    args = ["python3", "-I", "-B", GENERATOR, f"{RUN}/trace-b3-{group}.txt", f"{RUN}/out-b3-{group}.txt", group, name]
    if keep:
        args.append(keep)
    return subprocess.run(args, check=True, capture_output=True, text=True).stdout

text = open(MODULE).read()
fresh = text
for group, name, keep in TABLES:
    block = table(group, name, keep)
    pattern = re.compile(r"/// " + re.escape(group) + r": [^\n]*\n#\[rustfmt::skip\]\nconst " + re.escape(name) + r": .*?\n\];\n", re.S)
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
