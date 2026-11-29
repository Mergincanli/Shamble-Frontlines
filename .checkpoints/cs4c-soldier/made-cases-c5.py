#!/usr/bin/env python3
"""ONE-PASS's made cases for the yard (the advisor agent's second ruling, 4, conditions 2 and 3): reads rust-reviewer's
block 21 outputs (rr21/out-fa-b21.txt, the prototype's drive; rr21/out-fb-b21.txt, eased from full speed), copies each
tick's end bits of the wall-first case (b21A) and the cap (b21B) into Rust tables, and writes the yard's test after row
41's test in crates/sim/src/movement_yard.rs. No number is typed: every bit comes from the two files.

    python3 -I -B .checkpoints/cs4c-soldier/made-cases-c5.py [--check]

With --check it writes nothing and says whether the yard holds exactly these tables (the test's other\nlines may be reflowed by rustfmt after writing). Not part of the product.
"""
import re, sys

ROOT = "/home/user/Shamble-Frontlines/.gate/cs4b-2"
NOTES = f"{ROOT}/.checkpoints/cs4c-soldier/rr22"
YARD = f"{ROOT}/crates/sim/src/movement_yard.rs"
LINE = re.compile(r"^b21([AB]) .*? wish \(([-\d.]+), ([-\d.]+)\) speed ([\d.]+) tick (\d+): x ([0-9a-f]{8}) \([^)]*\) "
                  r"z ([0-9a-f]{8}) \([^)]*\) feet ([0-9a-f]{8}) \([^)]*\) vx ([0-9a-f]{8}) vz ([0-9a-f]{8}) "
                  r"vy ([0-9a-f]{8}) grounded (true|false)")

def read(path):
    runs = {}
    for line in open(path):
        m = LINE.match(line)
        if not m: continue
        case, wx, wz, speed, tick = m.group(1), m.group(2), m.group(3), m.group(4), int(m.group(5))
        assert m.group(12) == "true", line
        runs.setdefault((case, wx, wz, speed), []).append((tick, tuple(m.group(k) for k in range(6, 12))))
    for key, ticks in runs.items():
        assert [t for t, _ in ticks] == list(range(9)), (key, [t for t, _ in ticks])
        runs[key] = [bits for _, bits in ticks]
    return runs

drive, eased = read(f"{NOTES}/out-a3-b21.txt"), read(f"{NOTES}/out-b3-b21.txt")
wall_keys = [("A", "0.0", "0.0", "0"), ("A", "0.0", "1.0", "6.3"), ("A", "-1.0", "0.0", "6.3")]
slot_keys = [("B", "0.0", "0.0", "0"), ("B", "0.0", "-1.0", "6.3")]
assert sorted(drive) == sorted(wall_keys + slot_keys) == sorted(eased), (sorted(drive), sorted(eased))
for key in wall_keys:
    assert drive[key] == eased[key], f"the wall-first case differs between the drives: {key}"
for key in slot_keys:
    assert [b[:3] for b in drive[key]] == [b[:3] for b in eased[key]], f"the slot's positions differ: {key}"

def table(name, keys, runs, what):
    rows = [f"/// {what}", "#[rustfmt::skip]", f"const {name}: [[TickEnd; 9]; {len(keys)}] = ["]
    for key in keys:
        rows.append("    [")
        for bits in runs[key]:
            rows.append("        [" + ", ".join(f"0x{b}" for b in bits) + "],")
        rows.append("    ],")
    rows.append("];")
    return "\n".join(rows)

TEST = f"""
/// One tick's end in rust-reviewer's made cases, by bits: x, z, feet, and the speed's x, z and y.
type TickEnd = [u32; 6];

{table("WALL_FIRST", wall_keys, drive, "The wall-first case (b21A), standing, walking +z and walking -x at 6.3: both drives print the same.")}

{table("SLOT_DRIVE", slot_keys, drive, "The cap (b21B), standing and walking -z at 6.3, on the prototype's drive.")}

{table("SLOT_EASED", slot_keys, eased, "The cap (b21B) eased from full speed: the same positions, other speeds walking.")}

/// ONE-PASS (b) (the advisor agent's second ruling, 4): the wall pass runs again while the pass before changed his
/// centre by bits, at most `body::WALL_PASSES` (three) passes, as his sandbox's does (yard.ts:301, :351-353). Its two
/// made cases, every tick's end by bits from the prototype's final form (rust-reviewer's block 22: `rr22/out-a3-b21.txt`,
/// the prototype's drive, the speed set to the wish times the case's speed at each tick's start; `out-b3-b21.txt`, eased
/// from full speed; copied by `made-cases-c5.py`), each tick stepped with the tree and with every shape: the wall-first
/// case (b21A: a wall at index 0 below a block at index 1, his start inside the block) leaves the block and then the wall
/// in the same tick in every wish (one pass leaves him 0.10 m inside the wall standing, 0.31 m walking +z, for that
/// tick); the cap (b21B: a fed start at the mouth of a slot 0.7 m wide, narrower than his body) moves on every pass, the
/// third stands (tick 0 ends 8.6 mm inside the first wall, where a fourth pass would leave 2.6 mm), and each tick after it
/// brings him nearer the point clear of both walls, held from tick 4. A walk into the slot's mouth from (0.35, 1.0) or
/// (0.3, 1.0) reaches that point with no tick inside (rust-reviewer's B21-2b'); a fed row or a spawn reaches the cap.
#[test]
fn the_wall_pass_runs_again_while_it_moves_him_three_passes_at_most() {{
    let rules = his();
    let wall_first = world_of(&[
        block([-2.0, 0.0, 0.2], [0.0, 2.5, 0.5]),
        block([0.0, 0.0, -4.0], [6.0, 2.5, 4.0]),
    ]);
    let slot = world_of(&[
        block([-2.0, 0.0, -2.0], [0.0, 2.5, 0.0]),
        block([0.7, 0.0, -2.0], [2.7, 2.5, 0.0]),
    ]);
    type Made<'a> = (&'a str, &'a StaticWorld, (f32, f32), (f32, f32), &'a [TickEnd; 9], &'a [TickEnd; 9]);
    #[rustfmt::skip]
    let cases: [Made; 5] = [
        ("the wall first, standing", &wall_first, (2.8, -0.1), (0.0, 0.0), &WALL_FIRST[0], &WALL_FIRST[0]),
        ("the wall first, walking +z", &wall_first, (2.8, -0.1), (0.0, 1.0), &WALL_FIRST[1], &WALL_FIRST[1]),
        ("the wall first, walking -x", &wall_first, (2.8, -0.1), (-1.0, 0.0), &WALL_FIRST[2], &WALL_FIRST[2]),
        ("the slot, standing", &slot, (0.35, 0.1), (0.0, 0.0), &SLOT_DRIVE[0], &SLOT_EASED[0]),
        ("the slot, walking -z", &slot, (0.35, 0.1), (0.0, -1.0), &SLOT_DRIVE[1], &SLOT_EASED[1]),
    ];
    for (name, statics, (x, z), wish, on_its_drive, eased) in cases {{
        for (instant, ends) in [(true, on_its_drive), (false, eased)] {{
            let mut s = Walker::standing(&rules, x, z, 0.0);
            s.instant = instant;
            s.row.velocity = V3::new(wish.0 * rules.walk, 0.0, wish.1 * rules.walk);
            for (tick, end) in ends.iter().enumerate() {{
                s.tick(statics, &rules, wish, false);
                let (at, speed) = (s.row.position, s.row.velocity);
                let got = [at.x, at.z, at.y, speed.x, speed.z, speed.y].map(f32::to_bits);
                let drive = if instant {{ "the prototype's drive" }} else {{ "eased" }};
                assert!(s.grounded(), "{{name}}, {{drive}}, tick {{tick}}");
                assert_eq!(got, *end, "{{name}}, {{drive}}, tick {{tick}}");
            }}
        }}
    }}
}}
"""

text = open(YARD).read()
anchor = "fn the_wall_pass_after_the_sweep() {"
start = text.index(anchor)
end = text.index("\n}\n", start) + len("\n}\n")
if "--check" in sys.argv:
    # The tables are kept as written (#[rustfmt::skip]); the rest of the test may be reflowed by rustfmt.
    tables = [block for block in TEST.split("\n\n") if block.startswith("/// ") and "#[rustfmt::skip]\nconst " in block]
    present = len(tables) == 3 and all(text.count(block) == 1 for block in tables)
    print("the yard holds these tables" if present else "the yard does NOT hold these tables")
    sys.exit(0 if present else 1)
if "--retake" in sys.argv:
    # The three tables written again in place from the outputs named above (rust-reviewer's block 22, the final form).
    for name, keys, runs in [("WALL_FIRST", wall_keys, drive), ("SLOT_DRIVE", slot_keys, drive), ("SLOT_EASED", slot_keys, eased)]:
        body = table(name, keys, runs, "").split("\n", 2)[2]
        pattern = re.compile(r"const " + name + r": \[\[TickEnd; 9\]; \d+\] = \[\n.*?\n\];", re.S)
        assert len(pattern.findall(text)) == 1, name
        text = pattern.sub(lambda _: body, text, count=1)
    open(YARD, "w").write(text)
    print("the three tables written again")
    sys.exit(0)
assert "fn the_wall_pass_runs_again_while_it_moves_him_three_passes_at_most" not in text, "already written"
open(YARD, "w").write(text[:end] + TEST + text[end:])
print(f"written after row 41's test: {TEST.count(chr(10))} lines")
