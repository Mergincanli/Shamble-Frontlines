#!/usr/bin/env python3
"""Plant M11's catcher for the yard (rust-reviewer's block 21, B21-4a (ii), the made case b21D): a 300 % and a 200 %
ramp whose top a level box continues (the slope head), walked up +x from (58, 13) at the three speeds on the
prototype's drive. Reads rr21/out-fa-b21.txt (or the file named by --from), copies each tick's x and feet bits into a
Rust table, and writes the yard's test after test 8's (the raised ramp) in crates/sim/src/movement_yard.rs. No number
is typed.

    python3 -I -B .checkpoints/cs4c-soldier/ramp-head-c5.py [--from <output file>] [--check]

With --check it writes nothing and says whether the yard holds exactly this table. Not part of the product.
"""
import re, sys

ROOT = "/home/user/Shamble-Frontlines/.gate/cs4b-2"
YARD = f"{ROOT}/crates/sim/src/movement_yard.rs"
source = sys.argv[sys.argv.index("--from") + 1] if "--from" in sys.argv else f"{ROOT}/.checkpoints/cs4c-soldier/rr21/out-fa-b21.txt"
LINE = re.compile(r"^b21D (300|200) % ramp \+ head box at ([\d.]+) tick (\d+): x ([0-9a-f]{8}) \([^)]*\) z 41500000 "
                  r"\([^)]*\) feet ([0-9a-f]{8}) \([^)]*\) vx [0-9a-f]{8} vz 00000000 vy [0-9a-f]{8} grounded (true|false) ")
runs = {}
for line in open(source):
    m = LINE.match(line)
    if not m: continue
    runs.setdefault((m.group(1), m.group(2)), []).append((int(m.group(3)), m.group(4), m.group(5), m.group(6)))
keys = [(ramp, speed) for ramp in ("300", "200") for speed in ("6.3", "9.576", "13.27")]
assert sorted(runs) == sorted(keys), sorted(runs)
for key in keys:
    ticks = runs[key]
    assert [t for t, *_ in ticks] == list(range(len(ticks))), key

def run_rows(key):
    ramp, speed = key
    length = {"300": "1.0", "200": "1.5"}[ramp]
    pairs = [f"[0x{x}, 0x{feet}]" for _, x, feet, _ in runs[key]]
    grounded = "".join("1" if g == "true" else "0" for *_, g in runs[key])
    rows = [f"    ({length}, {speed}, \"{grounded}\", &["]
    for at in range(0, len(pairs), 5):
        rows.append("        " + ", ".join(pairs[at:at + 5]) + ",")
    rows.append("    ]),")
    return rows

TABLE = "\n".join(
    ["/// b21D on the prototype's drive (`rr21/out-fa-b21.txt`, copied by `ramp-head-c5.py`): the ramp's length (1 m: 300 %;",
     "/// 1.5 m: 200 %), the speed, whether he stood at each tick's end, and each tick's x and feet by bits until he is past",
     "/// x 62.",
     "#[rustfmt::skip]",
     "const RAMP_HEAD: [(f32, f32, &str, &[[u32; 2]]); 6] = ["]
    + [row for key in keys for row in run_rows(key)]
    + ["];"])

TEST = f"""
{TABLE}

/// Row 12's "or already over it" (plant M11; rust-reviewer's block 21, B21-4a (ii)): a steep ramp whose top a level box
/// continues (the slope head: the box no wall for him, and no step-up target), walked up from the ground. The step-up
/// onto it also fires from over a top, so standing reaches from the stepped feet and he stands on the box at its
/// height when the slope's top is gained (at 9.576 on the 300 % ramp, tick 10: feet 3.0; without the clause 2.75, on
/// the slope). Every tick's x and feet by bits, as the prototype's final form prints them, the tree and every shape
/// equal.
#[test]
fn a_steep_ramp_s_head_is_stood_on_from_the_stepped_feet() {{
    for (length, speed, grounded, ends) in RAMP_HEAD {{
        let statics = world_of(&[
            ramp([61.0 - length, 0.0, 12.0], [61.0, 3.0, 14.0], 0, true),
            block([61.0, 0.0, 12.0], [63.0, 3.0, 14.0]),
        ]);
        let rules = at_walk(speed);
        let mut s = Walker::standing(&rules, 58.0, 13.0, 0.0);
        for ((tick, end), stood) in ends.iter().enumerate().zip(grounded.chars()) {{
            s.tick(&statics, &rules, (1.0, 0.0), false);
            let got = [s.x().to_bits(), s.y().to_bits()];
            assert_eq!(got, *end, "{{length}} m long at {{speed}}, tick {{tick}}");
            assert_eq!(s.grounded(), stood == '1', "{{length}} m long at {{speed}}, tick {{tick}}");
        }}
        assert!(s.x() >= 62.0 && s.y() == 3.0, "{{length}} m long at {{speed}}: at {{}} feet {{}}", s.x(), s.y());
    }}
}}
"""

text = open(YARD).read()
anchor = "fn a_raised_ramp_s_low_end_is_gained_from_a_jump() {"
start = text.index(anchor)
end = text.index("\n}\n", start) + len("\n}\n")
if "--check" in sys.argv:
    present = text.count(TABLE) == 1
    print("the yard holds this table" if present else "the yard does NOT hold this table")
    sys.exit(0 if present else 1)
assert "fn a_steep_ramp_s_head_is_stood_on_from_the_stepped_feet" not in text, "already written"
open(YARD, "w").write(text[:end] + TEST + text[end:])
print(f"written after test 8's test: {TEST.count(chr(10))} lines")
