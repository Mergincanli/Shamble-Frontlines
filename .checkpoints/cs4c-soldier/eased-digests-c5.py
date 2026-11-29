#!/usr/bin/env python3
"""The eased runs' pins (the advisor agent's third ruling, 3, condition 2: the digests come from the prototype's traces,
never from C5's output): reads one group's trace of rust-reviewer's final-form run (lines "S ..." at a run's start,
"T speed x z feet" at each soldier's tick's end, or in its after-push trace "Q slot x z feet" for every soldier
after each push; "P <group> <n>" after the group's printed line n) and its printed
output, and for each printed case (the S and T lines since the marker before it) gives the printed line's number, its
trace lines (its S and T lines: a case may begin inside a run, where a group prints a line a tick) and the FNV-1a 64
of their text, the S lines without their counter ("S\\n"), each line ending in a newline, the same text the yard
writes. A printed case is kept when the filter's regular expression matches its printed line and it has trace lines;
the kept cases are printed as a Rust table (line, trace lines, digest), or with --list as text.

    python3 -I -B .checkpoints/cs4c-soldier/eased-digests-c5.py <trace> <output> <group> <const name> [<regex>] [--list]

Not part of the product: notes.
"""
import hashlib, re, sys

def fnv1a_64(data):
    value = 0xCBF29CE484222325
    for byte in data:
        value ^= byte
        value = (value * 0x100000001B3) & 0xFFFFFFFFFFFFFFFF
    return value

def cases(trace_path, group):
    found, text = [], []
    for line in open(trace_path):
        line = line.rstrip("\n")
        if line.startswith("S"):
            text.append("S\n")
        elif line.startswith("T ") or line.startswith("Q "):
            text.append(line + "\n")
        elif line.startswith("P "):
            parts = line.split(" ")
            assert len(parts) == 3 and parts[1] == group, line
            found.append((int(parts[2]), len(text), fnv1a_64("".join(text).encode())))
            text = []
        else:
            raise SystemExit(f"a line of no known kind: {line!r}")
    assert not text, "trace text after the last marker"
    return found

def main():
    args = [a for a in sys.argv[1:] if a != "--list"]
    trace_path, output_path, group, name = args[:4]
    keep = re.compile(args[4]) if len(args) > 4 else re.compile("")
    printed = open(output_path).read().split("\n")
    kept = []
    for line, runs, digest in cases(trace_path, group):
        text = printed[line - 1]
        if runs and keep.search(text):
            kept.append((line, runs, digest, text))
    sha = hashlib.sha256(open(trace_path, "rb").read()).hexdigest()
    if "--list" in sys.argv:
        for line, runs, digest, text in kept:
            print(f"{line} {runs} {digest:016x} {text[:100]}")
        print(f"{len(kept)} cases, {sum(k[1] for k in kept)} trace lines; trace sha256 {sha}")
        return
    print(f"/// {group}: {len(kept)} printed cases, {sum(k[1] for k in kept)} trace lines, from the trace of sha256\n/// {sha}")
    print("#[rustfmt::skip]")
    print(f"const {name}: [(u32, u32, u64); {len(kept)}] = [")
    for at in range(0, len(kept), 3):
        print("    " + " ".join(f"({line}, {runs}, 0x{digest:016x})," for line, runs, digest, _ in kept[at:at + 3]))
    print("];")

main()
