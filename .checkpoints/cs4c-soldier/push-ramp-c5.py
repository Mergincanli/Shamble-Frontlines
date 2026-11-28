#!/usr/bin/env python3
"""The push up the 300 % ramp's slope for the yard (the advisor agent's second ruling, 6, condition 3; rust-reviewer's
block 21, B21-2c and B21-2c'): reads rr21/out-x21a.txt (the fed P, the push alone, "sweep then wall pass") and
rr21/out-fa-b21.txt with rr21/out-fb-b21.txt (b21C2, three soldiers on one spot, "sweep then wall pass"; both drives
print the same: they stand), copies the expected bits into Rust tables and writes the yard's test after row 20's push
test in crates/sim/src/movement_yard.rs. No number is typed: every one comes from the files.

    python3 -I -B .checkpoints/cs4c-soldier/push-ramp-c5.py [--check]

With --check it writes nothing and says whether the yard holds exactly these tables. Not part of the product.
"""
import re, sys

ROOT = "/home/user/Shamble-Frontlines/.gate/cs4b-2"
NOTES = f"{ROOT}/.checkpoints/cs4c-soldier/rr21"
YARD = f"{ROOT}/crates/sim/src/movement_yard.rs"
FED = re.compile(r"^b21X fed P ([\d.]+) m below the slope at x 60\.3, pusher ([\d.]+) m behind, both at 6\.3 \+x, "
                 r"sweep then wall pass: P x ([0-9a-f]{8}) .* velocity bits changed (true|false)$")
THREE = re.compile(r"^b21C2 sweep then wall pass tick (\d): P x ([0-9a-f]{8}) \([^)]*\) z 41500000 \([^)]*\) "
                   r"feet ([0-9a-f]{8}) \([^)]*\) vx 00000000 vz 00000000 vy 00000000 grounded true ")

fed = []
for line in open(f"{NOTES}/out-x21a.txt"):
    m = FED.match(line.rstrip("\n"))
    if m:
        assert m.group(4) == "false", line
        fed.append((m.group(1), m.group(2), m.group(3)))
assert len(fed) == 8, fed

def three_of(path):
    rows = []
    for line in open(path):
        m = THREE.match(line)
        if m:
            rows.append((int(m.group(1)), m.group(2), m.group(3)))
    assert [t for t, _, _ in rows] == [0, 1, 2, 3], rows
    return [(x, feet) for _, x, feet in rows]

three = three_of(f"{NOTES}/out-fa-b21.txt")
assert three == three_of(f"{NOTES}/out-fb-b21.txt"), "the drives differ"

def f32_literal(text):
    return text if "." in text else text + ".0"

FED_TABLE = "\n".join(
    ["/// The fed P (`rr21/out-x21a.txt`, \"sweep then wall pass\"): his feet below the slope, the pusher behind him, and",
     "/// P's x after the push by bits.",
     "#[rustfmt::skip]",
     "const FED_PUSH: [(f32, f32, u32); 8] = ["]
    + [f"    ({f32_literal(below)}, {f32_literal(behind)}, 0x{x})," for below, behind, x in fed]
    + ["];"])
THREE_TABLE = "\n".join(
    ["/// Three on one spot (`rr21/out-fa-b21.txt`, the b21C2 lines, \"sweep then wall pass\"): P's x and feet by bits after",
     "/// the push of ticks 0 to 3.",
     "#[rustfmt::skip]",
     "const THREE_ON_ONE_SPOT: [[u32; 2]; 4] = ["]
    + [f"    [0x{x}, 0x{feet}]," for x, feet in three]
    + ["];"])

TEST = f"""
{FED_TABLE}

{THREE_TABLE}

/// The push up the 300 % ramp's slope from within its width (the advisor agent's second ruling, 6, condition 3), as
/// rust-reviewer's block 21 ran it (B21-2c, B21-2c'; the bits copied by `push-ramp-c5.py`). The push's sweep leaves a
/// ramp within its width to the set-back, so its wall pass sets him back: (1) a fed P on the slope at x 60.3 with his
/// feet 0.2 to 0.5 m below it, the pusher on his spot or 0.2 m behind, both moving +x at 6.3, the push alone: put back
/// onto the set-back's spot wherever the ramp is a wall for him there (0.3 m and more below), never past it; (2) by play,
/// three standing on one spot of the slope, (60.1, 13.0), ticks 0 to 3: set back onto the spot on tick 0, where the push's
/// sweep alone leaves him 3.9 mm past it. Every row's speed is untouched by the push; the tree and every shape agree.
#[test]
fn a_push_up_a_steep_ramp_s_slope_is_set_back_onto_its_spot() {{
    use crate::movement::push_pass_by;
    use crate::soldiers::Soldiers;
    let rules = his();
    let statics = world_of(&[ramp([60.0, 0.0, 12.0], [61.0, 3.0, 14.0], 0, true)]);
    let slope = statics.solids()[0];
    let (mut counts, mut found) = (QueryCounts::default(), [0; MAX_SHAPES]);
    for (below, behind, want) in FED_PUSH {{
        let feet = height_at(&slope, 60.3, 13.0) - below;
        let mut tables = [Soldiers::<2>::new(), Soldiers::<2>::new()];
        for (table, find) in tables.iter_mut().zip([tree as Finder, every as Finder]) {{
            for (slot, x) in [(0, 60.3 - behind), (1, 60.3)] {{
                let walker = Walker::standing(&rules, x, 13.0, feet);
                let id = table.spawn(slot, walker.row.position, walker.row.facing).expect("a free slot");
                *table.resolve_mut(id).expect("just spawned") = Soldier {{
                    generation: id.generation,
                    velocity: V3::new(6.3, 0.0, 0.0),
                    ..walker.row
                }};
            }}
            let speeds = table.rows().map(|row| row.velocity.to_array().map(f32::to_bits));
            push_pass_by(find, &rules, &statics, &mut counts, &mut found, table);
            let after = table.rows().map(|row| row.velocity.to_array().map(f32::to_bits));
            assert_eq!(speeds, after, "{{below}} m below, {{behind}} m behind: the push changed a speed");
            let x = table.rows()[1].position.x;
            assert_eq!(x.to_bits(), want, "{{below}} m below, {{behind}} m behind: P at {{x}}");
        }}
        let [with_tree, with_every] = &tables;
        assert_eq!(with_tree.rows().map(|row| row_bits(&row)), with_every.rows().map(|row| row_bits(&row)));
    }}
    let feet = height_at(&slope, 60.1, 13.0);
    let mut tables = [Soldiers::<3>::new(), Soldiers::<3>::new()];
    for table in &mut tables {{
        for slot in 0..3 {{
            let walker = Walker::standing(&rules, 60.1, 13.0, feet);
            let id = table.spawn(slot, walker.row.position, walker.row.facing).expect("a free slot");
            *table.resolve_mut(id).expect("just spawned") = Soldier {{
                generation: id.generation,
                ..walker.row
            }};
        }}
    }}
    for (tick, want) in THREE_ON_ONE_SPOT.iter().enumerate() {{
        for (table, find) in tables.iter_mut().zip([tree as Finder, every as Finder]) {{
            for slot in 0..3 {{
                let row = table.occupied_mut(slot).expect("his slot");
                let intent = Intent {{
                    wish: (0.0, 0.0),
                    sprint: false,
                    jump: false,
                }};
                step_soldier_by(find, &rules, &statics, &mut counts, &mut found, row, intent);
            }}
            let speeds = table.rows().map(|row| row.velocity.to_array().map(f32::to_bits));
            push_pass_by(find, &rules, &statics, &mut counts, &mut found, table);
            let after = table.rows().map(|row| row.velocity.to_array().map(f32::to_bits));
            assert_eq!(speeds, after, "three on one spot, tick {{tick}}: the push changed a speed");
            let p = table.rows()[2].position;
            assert_eq!([p.x.to_bits(), p.y.to_bits()], *want, "three on one spot, tick {{tick}}: P at {{p:?}}");
        }}
        let [with_tree, with_every] = &tables;
        assert_eq!(with_tree.rows().map(|row| row_bits(&row)), with_every.rows().map(|row| row_bits(&row)));
    }}
}}
"""

text = open(YARD).read()
anchor = "fn the_push_gives_the_same_bits_in_every_slot_order() {"
start = text.index(anchor)
end = text.index("\n}\n", start) + len("\n}\n")
if "--check" in sys.argv:
    tables = [FED_TABLE, THREE_TABLE]
    present = all(text.count(block) == 1 for block in tables)
    print("the yard holds these tables" if present else "the yard does NOT hold these tables")
    sys.exit(0 if present else 1)
assert "fn a_push_up_a_steep_ramp_s_slope_is_set_back_onto_its_spot" not in text, "already written"
open(YARD, "w").write(text[:end] + TEST + text[end:])
print(f"written after row 20's test: {TEST.count(chr(10))} lines")
