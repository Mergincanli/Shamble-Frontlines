# Scratch: makes the C5 copies for runs (c), (d) and (e) from today's crates, each under cs4d-slopes/ws-<x>/crates.
#   (c) the slope rule with a tangent of infinity (plan point 10's test-only rules), today's eased tables;
#   (d) the ridge switch as rust-reviewer-read.md:1036 and proto22.rs:664-666, :716-726 define it, in first_contact,
#       with the eased tables the prototype gives with RIDGE_FIX=1;
#   (e) the yard's Walker eased from rest by default (movement_yard.rs:297, instant false).
import shutil, sys
N = "/home/user/Shamble-Frontlines/.gate/cs4c-soldier/.gate/notes/cs4d-slopes"
which = sys.argv[1]


def edit(path, old, new):
    s = open(path).read()
    assert s.count(old) == 1, (path, old[:60], s.count(old))
    open(path, "w").write(s.replace(old, new))


body = f"{N}/ws-{which}/crates/sim/src/body.rs"
if which == "c":
    edit(body, "pub const SLOPE_TAN_PROTO: f32 = 1.0;", "pub const SLOPE_TAN_PROTO: f32 = f32::INFINITY;")
    shutil.copy("/home/user/Shamble-Frontlines/.gate/cs4c-soldier/crates/sim/src/movement_eased.rs",
                f"{N}/ws-c/crates/sim/src/movement_eased.rs")
elif which == "d":
    edit(body, """            if within_width && !beyond_high {
                continue;
            }
""", """            if within_width && !beyond_high {
                continue;
            }
            // RIDGE (scratch): a high end another shape continues at its height (within 1 cm) is no exposed end.
            if within_width && beyond_high && !exposed_high_end(near.solids, at, solid) {
                continue;
            }
""")
    edit(body, "/// The share of a move at which his circle first touches", """/// RIDGE (scratch, proto22.rs:716-726): whether no other shape meets a ramp's high end along its width with its
/// top there within 1 cm of the ramp's top.
fn exposed_high_end(solids: &[Solid], at: u32, r: &Solid) -> bool {
    let Some((a, up)) = ramp_of(r) else { return false };
    let o = 2 - a;
    let edge = if up { r.max[a] } else { r.min[a] };
    !solids.iter().enumerate().any(|(i, b)| {
        if i as u32 == at {
            return false;
        }
        let top_at_edge = match ramp_of(b) {
            None => b.max[1],
            Some(_) => {
                let (px, pz) = if a == 0 { (edge, (r.min[2] + r.max[2]) * 0.5) } else { ((r.min[0] + r.max[0]) * 0.5, edge) };
                height_at(b, px, pz)
            }
        };
        let meets = b.min[a] <= edge + TINY && b.max[a] >= edge - TINY && b.min[o] < r.max[o] && b.max[o] > r.min[o];
        meets && (top_at_edge - r.max[1]).abs() <= 0.01
    })
}

/// The share of a move at which his circle first touches""")
    shutil.copy(f"{N}/tables/ridge/movement_eased.rs", f"{N}/ws-d/crates/sim/src/movement_eased.rs")
elif which == "e":
    edit(f"{N}/ws-e/crates/sim/src/movement_yard.rs", "            instant: true,\n", "            instant: false,\n")
print("made", which)
