#![cfg(test)]
//! The eased runs' pins (the advisor agent's third ruling, 3, and its plan review of 2026-11-29): C5 against
//! rust-reviewer's independent prototype of the tick in its final form, tick for tick and push for push. The final
//! form (its block 23, stage "5"): block 21's form with C5's wish cap, his sandbox's kept pull, the ground counted in
//! the landing crossing (his FLOOR-CYCLE (b)), HEADROOM-FEET (a), and the slide's pass passing over the shape it slid
//! on; stage "g5" is the same under his sandbox's headroom test, for the (b) pins. Each group of that run is replayed
//! here in the prototype's order, eased as its drive (b) starts a run (the speed set to the raw wish times the case's
//! speed before tick 0, then the step's own easing every tick), every tick stepped with the tree and with every shape
//! (`Walker::tick`). The replay writes the prototype's trace form ("S" at a run's start, "T speed x z feet", the bits,
//! at the end of each tick of each soldier; apart, "Q slot x z feet" for every soldier after each push), and the trace
//! lines behind each printed line of the prototype's output are hashed (`fnv1a_64`, the state hash's) against the
//! digest `eased-digests-c5.py` took from the prototype's own traces, never from C5's output (`eased-tables-c5.py`
//! writes the tables; each names its trace's sha256). On a difference the test names every printed line that differs
//! and prints C5's trace of the first.
//!
//! The prototype's source as run is `.checkpoints/cs4c-soldier/rr22/proto22.rs.txt` with its run script `run22.sh`
//! beside it (rustc 1.99.1, `-O --edition 2024`; `git log -- .checkpoints/cs4c-soldier/rr22/proto22.rs.txt` names the
//! commit, since `.checkpoints/` leaves the head when the pull request is marked ready). Not pinned, and why: the
//! push's own counters (pushes, turned, kept-going, capped, largest push, stalled) and the set-back counts are the
//! prototype's statistics, not state; the positions after every tick and every push carry them. Speeds are in neither
//! trace: the yard's made cases pin them (ONE-PASS's slot, the ramp push's unchanged speeds). Block 6's printed lines
//! 340 and 565 (a landing at the thin wall's corner; the corner push case) are the cases whose trace tells the
//! pass-over from the earlier by-bits form of the corner-stall fix.
//!
//! The slope rule (2026-12-24): the tables B21_EASED, B21_PUSHED, B9_EASED, B9_SANDBOX and B5_EASED come from that
//! source with the patch below, which rust-reviewer wrote from the rule's words and not from this crate's code, run by
//! the same script's stages "5" and "g5" with `SLOPE_LIMIT=1 HIGH_END=1` added to their switches; the other six tables
//! are the same with it and without it, and with both switches off every trace is the earlier one. `SLOPE_LIMIT` is the
//! limit: a ramp steeper than 45 degrees is no top, and from its slope's side it holds his centre to a line that starts
//! one body radius before its foot. `HIGH_END` is a ramp's high end: an exposed one pushes him out unless he came up
//! over the slope in that move, one that another shape continues is no wall, and from beyond an exposed high end a
//! too-steep ramp's wall test has no step. Two sentences came with the review, and the prototype was run again for them
//! (they move printed line 52 of B21_EASED and B21_PUSHED): a too-steep ramp that held him goes on holding him until his
//! circle, less 1 cm, is off its side; and a low one that another shape continues leaves him his speed (no table has
//! such a ramp: `a_low_steep_lip_is_stepped_over_from_every_start` pins it). The patch is `diff -U0` from
//! `proto22.rs.txt`: each line without its first "// ".

// The patch begins.
// --- proto22.rs
// +++ proto24.rs
// @@ -144 +144 @@
// -    tk: u32,
// +    tk: u32, from: (f32, f32),
// @@ -158,0 +159,2 @@
// +static SLOPE_LIMIT: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);
// +static HIGH_END: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);
// @@ -331,0 +334,37 @@
// +/// Rule 1: a ramp whose rise is more than its run, each corner a whole millimetre (the limit's tangent is 1).
// +fn too_steep(b: &Block) -> bool {
// +    let mm = |v: f32| (f64::from(v) * 1000.0).round() as f32;
// +    on(&SLOPE_LIMIT) && b.ramp.is_some_and(|(a, _)| mm(b.max[1]) - mm(b.min[1]) > (mm(b.max[a]) - mm(b.min[a])) * 1.0)
// +}
// +/// His centre at or beyond a ramp's high end, along the rise.
// +fn beyond_high(b: &Block, x: f32, z: f32) -> bool {
// +    b.ramp.is_some_and(|(a, up)| { let p = if a == 0 { x } else { z }; if up { p >= b.max[a] } else { p <= b.min[a] } })
// +}
// +/// Rule 3: a too-steep ramp's held line: where it starts, its length, its height at his centre.
// +fn held_line(b: &Block, x: f32, z: f32) -> Option<(f32, f32, f32)> {
// +    let (a, up) = b.ramp.filter(|_| too_steep(b))?;
// +    let before = if b.max[1] - b.min[1] <= STEP + 0.005 { 0.0 } else { R };
// +    let start = if up { b.min[a] - before } else { b.max[a] + before };
// +    let length = b.max[a] - b.min[a] + before;
// +    let along = if a == 0 { x } else { z };
// +    let gone = if up { along - start } else { start - along };
// +    Some((start, length, b.min[1] + (b.max[1] - b.min[1]) * clampf(gone / length, 0.0, 1.0)))
// +}
// +/// Rule 3: his centre `c` within a ramp's width; a too-steep ramp that holds him already at `was` has a wider one.
// +fn within(b: &Block, c: (f32, f32), was: (f32, f32)) -> bool {
// +    let Some((a, _)) = b.ramp else { return false };
// +    let (o, h) = (2 - a, R - 0.01);
// +    let side = if a == 0 { c.1 } else { c.0 };
// +    let held = too_steep(b) && !beyond_high(b, was.0, was.1) && overlaps(b, was.0, was.1, h);
// +    let w = if held { h } else { 0.0 };
// +    side > b.min[o] - w && side < b.max[o] + w
// +}
// +/// The wall test's height, and whether it has no step: a too-steep ramp's held line from its slope's side (rule 3), and
// +/// from beyond its high end, when that is exposed, the height near him (rule 6); any other shape as before.
// +fn wall_top(world: &[Block], b: &Block, x: f32, z: f32) -> (f32, bool) {
// +    match held_line(b, x, z) {
// +        Some(l) if !beyond_high(b, x, z) => (l.2, true),
// +        l => (height_near(b, x, z), l.is_some() && on(&HIGH_END) && exposed_high_end(world, b)),
// +    }
// +}
// +
// @@ -342 +381 @@
// -        if !overlaps(r, x, z, R) { return false; }
// +        if too_steep(r) || !overlaps(r, x, z, R) { return false; }
// @@ -378 +417 @@
// -        let h = height_near(b, s.x, s.z);
// +        let (h, no_step) = wall_top(world, b, s.x, s.z);
// @@ -382 +421 @@
// -        let no_wall = h <= test_feet + STEP + 0.005 && headroom(world, h, s.x, s.z) && b.min[1] <= test_feet + TINY;
// +        let no_wall = h <= if no_step { test_feet + TINY } else { test_feet + STEP + 0.005 } && headroom(world, h, s.x, s.z) && b.min[1] <= test_feet + TINY;
// @@ -391 +430 @@
// -            let within_width = q > b.min[o] && q < b.max[o];
// +            let within_width = within(b, (s.x, s.z), s.from);
// @@ -395 +434,5 @@
// -            if within_width && (!guard || over_slope) {
// +            // He came up over the slope when his move began within the width, short of the high end: set back.
// +            let came_up = within(b, s.from, s.from) && !beyond_high(b, s.from.0, s.from.1);
// +            let high_end = on(&HIGH_END) && within_width && beyond_high(b, s.x, s.z) && !came_up;
// +            if high_end && !exposed_high_end(world, b) { n -= 1; continue; }
// +            if within_width && !high_end && (!guard || over_slope) {
// @@ -397,3 +440,3 @@
// -                let t = clampf((test_feet + STEP - b.min[1]) / (b.max[1] - b.min[1]), 0.0, 1.0);
// -                let len = b.max[a] - b.min[a];
// -                let c = if up { b.min[a] + t * len } else { b.max[a] - t * len };
// +                let (lift, from, len) = held_line(b, s.x, s.z).map_or((STEP, if up { b.min[a] } else { b.max[a] }, b.max[a] - b.min[a]), |l| (0.0, l.0, l.1));
// +                let t = clampf((test_feet + lift - b.min[1]) / (b.max[1] - b.min[1]), 0.0, 1.0);
// +                let c = if up { from + t * len } else { from - t * len };
// @@ -405 +448,3 @@
// -                    if !OLD_SETBACK.load(std::sync::atomic::Ordering::Relaxed) {
// +                    // A too-steep ramp no higher than a step, its high end continued, leaves him his speed.
// +                    let low_lip = too_steep(b) && b.max[1] - b.min[1] <= STEP + 0.005 && !exposed_high_end(world, b);
// +                    if !low_lip && !OLD_SETBACK.load(std::sync::atomic::Ordering::Relaxed) {
// @@ -458 +503 @@
// -    world.iter().filter(|b| b.ramp.is_some() && overlaps(b, x, z, FOOT)).inspect(|b| near_chk(b)).map(grade).fold(0.0, f32::max)
// +    world.iter().filter(|b| b.ramp.is_some() && !too_steep(b) && overlaps(b, x, z, FOOT)).inspect(|b| near_chk(b)).map(grade).fold(0.0, f32::max)
// @@ -506 +551 @@
// -                if overlaps(b, s.x, s.z, FOOT) && h <= y0 + 1e-4 && h > s.y && h > hit { hit = h; near_chk(b); }
// +                if !too_steep(b) && overlaps(b, s.x, s.z, FOOT) && h <= y0 + 1e-4 && h > s.y && h > hit { hit = h; near_chk(b); }
// @@ -551 +596 @@
// -        if !overlaps(b, s.x, s.z, R) { continue; }
// +        if too_steep(b) || !overlaps(b, s.x, s.z, R) { continue; }
// @@ -593 +638 @@
// -        if !overlaps(b, s.x, s.z, rad) { continue; }
// +        if too_steep(b) || !overlaps(b, s.x, s.z, rad) { continue; }
// @@ -637,0 +683 @@
// +    s.from = (s.x, s.z);
// @@ -648 +694 @@
// -            let h = height_near(b, s.x, s.z);
// +            let (h, no_step) = wall_top(world, b, s.x, s.z);
// @@ -650 +696 @@
// -            let no_wall = h <= test_feet + STEP + 0.005 && headroom(world, h, s.x, s.z) && b.min[1] <= test_feet + TINY;
// +            let no_wall = h <= if no_step { test_feet + TINY } else { test_feet + STEP + 0.005 } && headroom(world, h, s.x, s.z) && b.min[1] <= test_feet + TINY;
// @@ -655,3 +701,2 @@
// -                let o = 2 - ax;
// -                let (p, q) = if ax == 0 { (s.x, s.z) } else { (s.z, s.x) };
// -                let within_width = q > b.min[o] && q < b.max[o];
// +                let p = if ax == 0 { s.x } else { s.z };
// +                let within_width = within(b, (s.x, s.z), (s.x, s.z));
// @@ -664,3 +709 @@
// -                    // The ridge fix (switch): a high end that another shape continues at its height (within 1 cm) is no
// -                    // exposed end, so it is left to the set-back and the push-out, as the sandbox reads it.
// -                    if within_width && beyond_high && RIDGE_FIX.load(std::sync::atomic::Ordering::Relaxed) && !exposed_high_end(world, b) { continue; }
// +                    if within_width && beyond_high && on(&HIGH_END) && !exposed_high_end(world, b) { continue; }
// @@ -714,2 +757,2 @@
// -/// Whether a ramp's high end is exposed: no other shape whose top lies within 1 cm of the ramp's top meets the
// -/// high-end edge along its width.
// +/// Rule 5: a ramp's high end is exposed unless one other shape meets it at its height (within 1 cm), covers the
// +/// ramp's whole width there and reaches down to the ramp's bottom.
// @@ -723 +766 @@
// -        let meets = b.min[a] <= edge + TINY && b.max[a] >= edge - TINY && b.min[o] < r.max[o] && b.max[o] > r.min[o];
// +        let meets = b.min[a] <= edge && b.max[a] >= edge && b.min[o] <= r.min[o] && b.max[o] >= r.max[o] && b.min[1] <= r.min[1];
// @@ -809 +852 @@
// -        pullv: None, pull_carry: 0.0, setbacks: 0, max_setback: 0.0, max_rise: 0.0, pen_after_sweep: 0.0, tk: 0 }
// +        pullv: None, pull_carry: 0.0, setbacks: 0, max_setback: 0.0, max_rise: 0.0, pen_after_sweep: 0.0, tk: 0, from: (x, z) }
// @@ -1544,0 +1588 @@
// +    for (k, f) in [("SLOPE_LIMIT", &SLOPE_LIMIT), ("HIGH_END", &HIGH_END)] { if std::env::var(k).is_ok() { f.store(true, Relaxed); } }
// The patch ends.

use crate::body::QueryCounts;
use crate::collision::MAX_SHAPES;
use crate::collision::StaticWorld;
use crate::movement::{DT, Finder, Intent, push_pass_by, step_soldier_by};
use crate::movement_yard::{
    PUSH_CASES, SPEEDS, Walker, at_walk, block, every, height_at, his, ramp, row_bits, tree,
    world_of, yard,
};
use crate::rules::{HEADROOM_FEET, HeadroomFeet, Rules};
use crate::soldiers::{Soldier, Soldiers};
use crate::state_hash::fnv1a_64;
use crate::vec::V3;

/// One group's trace in the prototype's form, line by line: "S" at a run's start, "T speed x z feet" (the bits) at the
/// end of each tick of each soldier; and, apart, its after-push trace: "Q slot x z feet" for every soldier after each
/// push (a tick's "T" line is written before the push, so the last push of a run shows only there).
#[derive(Default)]
struct Runs(Vec<String>, Vec<String>);

impl Runs {
    /// A run begins with his row as placed and, eased, his speed set to the wish times the case's speed, as the
    /// prototype's drive (b) starts a run.
    fn begin(&mut self, mut s: Walker, instant: bool, wish: (f32, f32), speed: f32) -> Walker {
        s.instant = instant;
        s.row.velocity.x = wish.0 * speed;
        s.row.velocity.z = wish.1 * speed;
        self.0.push(String::from("S\n"));
        s
    }

    /// One tick of his, written as the prototype's "T" line.
    fn tick(
        &mut self,
        s: &mut Walker,
        statics: &StaticWorld,
        rules: &Rules,
        (wish, jump): ((f32, f32), bool),
        speed: f32,
    ) {
        s.tick(statics, rules, wish, jump);
        self.0.push(format!(
            "T {speed} {:08x} {:08x} {:08x}\n",
            s.x().to_bits(),
            s.z().to_bits(),
            s.y().to_bits()
        ));
    }
}

/// A group's trace against the prototype's printed cases: (its printed line, its trace lines, their digest). A case
/// may begin inside a run (a group that prints a line a tick). Every case is compared before the test fails: it names
/// each printed line whose trace differs and shows C5's trace of the first.
fn check(group: &str, lines: &[String], cases: &[(u32, u32, u64)]) {
    let mut at = 0_usize;
    let mut differ = Vec::new();
    let mut first = String::new();
    for &(line, count, digest) in cases {
        let next = at + count as usize;
        let text = lines
            .get(at..next)
            .map(<[String]>::concat)
            .unwrap_or_default();
        if fnv1a_64(text.as_bytes()) != digest {
            if differ.is_empty() {
                first = text;
            }
            differ.push(line);
        }
        at = next;
    }
    assert!(
        differ.is_empty(),
        "{group}: C5's trace differs from the prototype's on {} printed lines, {differ:?}; C5's trace of the first:\n{first}",
        differ.len()
    );
    assert_eq!(
        at,
        lines.len(),
        "{group}: C5 wrote {} trace lines, the printed cases hold {at}",
        lines.len()
    );
}

/// Block 12 (rust-reviewer's final-form prototype, its `block12`): test 7, a start exactly on a face walked into for 30
/// ticks; test 8, the raised ramp gained by a running jump at its edge.
fn b12(instant: bool) -> Runs {
    let mut runs = Runs::default();
    let face = world_of(&[block([40.0, 0.0, -4.0], [43.0, 3.1, -1.0])]);
    for speed in SPEEDS {
        let rules = at_walk(speed);
        let start = Walker::standing(&rules, 40.0 - rules.radius, -2.5, 0.0);
        let mut s = runs.begin(start, instant, (1.0, 0.0), speed);
        for _ in 0..30 {
            runs.tick(&mut s, &face, &rules, ((1.0, 0.0), false), speed);
        }
    }
    let raised = world_of(&[
        block([70.0, 0.0, -10.0], [76.0, 2.6, -4.0]),
        ramp([70.0, 2.6, -10.0], [76.0, 3.6, -6.0], 2, true),
    ]);
    for speed in SPEEDS {
        for d in [0.5_f32, 1.0, 1.5] {
            let rules = at_walk(speed);
            let start = Walker::standing(&rules, 73.0, -10.0 - rules.radius - d, 0.0);
            let mut s = runs.begin(start, instant, (0.0, 1.0), speed);
            for t in 0..60 {
                runs.tick(&mut s, &raised, &rules, ((0.0, 1.0), t == 0), speed);
                if s.z() >= -6.5 {
                    break;
                }
            }
        }
    }
    runs
}

/// Block 20 (the final-form prototype's `block20`): row 41's made maps, a start inside a wide block 0.2 m off its centre
/// line, with a wall of higher index off the face he leaves by, with a 0.3 m step abutting that face, and with the wall
/// first in index order; standing, walking -x and walking +z, eight ticks each.
fn b20(instant: bool) -> Runs {
    let mut runs = Runs::default();
    let wide = world_of(&[
        block([0.0, 0.0, -4.0], [6.0, 2.5, 4.0]),
        block([-2.0, 0.0, 0.2], [0.0, 2.5, 0.5]),
    ]);
    let step = world_of(&[
        block([0.0, 0.0, -4.0], [6.0, 2.5, 4.0]),
        block([-1.0, 0.0, -4.0], [0.0, 0.3, 4.0]),
    ]);
    let wall_first = world_of(&[
        block([-2.0, 0.0, 0.2], [0.0, 2.5, 0.5]),
        block([0.0, 0.0, -4.0], [6.0, 2.5, 4.0]),
    ]);
    for map in [&wide, &step, &wall_first] {
        for (wish, speed) in [
            ((0.0_f32, 0.0_f32), 0.0_f32),
            ((-1.0, 0.0), 6.3),
            ((0.0, 1.0), 6.3),
        ] {
            let case = Held {
                at: (2.8, -0.1, 0.0),
                falling: false,
                wish,
                speed,
                ticks: 8,
            };
            held(&mut runs, map, &case, instant, &|_| false);
        }
    }
    runs
}

/// One soldier of a pushed run: where he starts (standing), his wish and speed, and the tick he jumps on.
struct Mate {
    at: (f32, f32, f32),
    wish: (f32, f32),
    speed: f32,
    jump_on: Option<u32>,
}

/// A run of soldiers as the prototype's push runs go: each tick every soldier steps in slot order (each with his own
/// speed, written as his "T" line), then the push; on a table stepped with the tree and on one with every shape, the
/// two equal by bits after every tick.
fn pushed(runs: &mut Runs, statics: &StaticWorld, mates: &[Mate], ticks: u32, instant: bool) {
    let push_rules = his();
    let rules: Vec<Rules> = mates
        .iter()
        .map(|mate| {
            if mate.speed == 0.0 {
                his()
            } else {
                at_walk(mate.speed)
            }
        })
        .collect();
    let mut tables = [Soldiers::<3>::new(), Soldiers::<3>::new()];
    for table in &mut tables {
        for (slot, mate) in (0..).zip(mates) {
            let (x, z, feet) = mate.at;
            let walker = Walker::standing(&push_rules, x, z, feet);
            let id = table
                .spawn(slot, walker.row.position, walker.row.facing)
                .expect("a free slot");
            *table.resolve_mut(id).expect("just spawned") = Soldier {
                generation: id.generation,
                velocity: V3::new(mate.wish.0 * mate.speed, 0.0, mate.wish.1 * mate.speed),
                ..walker.row
            };
        }
    }
    for _ in mates {
        runs.0.push(String::from("S\n"));
    }
    let (mut counts, mut found) = (QueryCounts::default(), [0; MAX_SHAPES]);
    for tick in 0..ticks {
        for (written, (table, find)) in tables
            .iter_mut()
            .zip([tree as Finder, every as Finder])
            .enumerate()
        {
            for ((slot, mate), rules) in (0..).zip(mates).zip(&rules) {
                let row = table.occupied_mut(slot).expect("his slot");
                if instant {
                    row.velocity.x = mate.wish.0 * mate.speed;
                    row.velocity.z = mate.wish.1 * mate.speed;
                }
                let intent = Intent {
                    wish: mate.wish,
                    sprint: false,
                    jump: mate.jump_on == Some(tick),
                    aim: false,
                };
                step_soldier_by(find, rules, statics, &mut counts, &mut found, row, intent);
                if written == 0 {
                    let at = row.position;
                    runs.0.push(format!(
                        "T {} {:08x} {:08x} {:08x}\n",
                        mate.speed,
                        at.x.to_bits(),
                        at.z.to_bits(),
                        at.y.to_bits()
                    ));
                }
            }
            push_pass_by(find, &push_rules, statics, &mut counts, &mut found, table);
            if written == 0 {
                for (slot, row) in table.rows().iter().enumerate().take(mates.len()) {
                    let at = row.position;
                    runs.1.push(format!(
                        "Q {slot} {:08x} {:08x} {:08x}\n",
                        at.x.to_bits(),
                        at.z.to_bits(),
                        at.y.to_bits()
                    ));
                }
            }
        }
        let [with_tree, with_every] = &tables;
        assert_eq!(
            with_tree.rows().map(|row| row_bits(&row)),
            with_every.rows().map(|row| row_bits(&row)),
            "the tree and every shape part ways on tick {tick}"
        );
    }
}

/// Block 21 (the final-form prototype's `block21`), C5's form only (its "sweep then wall pass", never "sweep alone"):
/// the wall-first case and the cap (ONE-PASS), the push up the 300 % ramp's slope with one and with two pushers over
/// 1,260 runs each, the traced three-on-one-spot case, and the steep ramps whose top a level box continues.
fn b21(instant: bool) -> Runs {
    let mut runs = Runs::default();
    let wall_first = world_of(&[
        block([-2.0, 0.0, 0.2], [0.0, 2.5, 0.5]),
        block([0.0, 0.0, -4.0], [6.0, 2.5, 4.0]),
    ]);
    for (wish, speed) in [
        ((0.0_f32, 0.0_f32), 0.0_f32),
        ((0.0, 1.0), 6.3),
        ((-1.0, 0.0), 6.3),
    ] {
        let case = Held {
            at: (2.8, -0.1, 0.0),
            falling: false,
            wish,
            speed,
            ticks: 9,
        };
        held(&mut runs, &wall_first, &case, instant, &|_| false);
    }
    let slot = world_of(&[
        block([-2.0, 0.0, -2.0], [0.0, 2.5, 0.0]),
        block([0.7, 0.0, -2.0], [2.7, 2.5, 0.0]),
    ]);
    for (wish, speed) in [((0.0_f32, 0.0_f32), 0.0_f32), ((0.0, -1.0), 6.3)] {
        let case = Held {
            at: (0.35, 0.1, 0.0),
            falling: false,
            wish,
            speed,
            ticks: 9,
        };
        held(&mut runs, &slot, &case, instant, &|_| false);
    }
    let steep = world_of(&[ramp([60.0, 0.0, 12.0], [61.0, 3.0, 14.0], 0, true)]);
    let slope = steep.solids()[0];
    let on = |x: f32, z: f32| {
        let feet = if (60.0..=61.0).contains(&x) {
            height_at(&slope, x, z)
        } else {
            0.0
        };
        (x, z, feet)
    };
    #[rustfmt::skip]
    let plays: [((f32, f32), f32, Option<u32>); 9] = [
        ((0.0, 0.0), 6.3, None), ((0.0, 0.0), 9.576, None), ((0.0, 0.0), 13.27, None), ((1.0, 0.0), 6.3, None),
        ((1.0, 0.0), 13.27, None), ((1.0, 0.0), 6.3, Some(0)), ((1.0, 0.0), 6.3, Some(2)), ((0.0, 0.0), 6.3, Some(0)),
        ((1.0, 0.0), 13.27, Some(0)),
    ];
    for pushers in [1_usize, 2] {
        for p0 in [
            59.9_f32, 60.0, 60.05, 60.1, 60.2, 60.3, 60.5, 60.7, 60.8, 60.85,
        ] {
            for dq in [0.0_f32, 0.05, 0.1, 0.2, 0.3, 0.5, 0.7] {
                for (wish, pushers_speed, jump_on) in plays {
                    for z in [12.5_f32, 13.0] {
                        let mut mates: Vec<Mate> = (0..pushers)
                            .map(|_| Mate {
                                at: on(p0 - dq, z),
                                wish: (1.0, 0.0),
                                speed: pushers_speed,
                                jump_on: None,
                            })
                            .collect();
                        mates.push(Mate {
                            at: on(p0, z),
                            wish,
                            speed: 6.3,
                            jump_on,
                        });
                        pushed(&mut runs, &steep, &mates, 30, instant);
                    }
                }
            }
        }
    }
    let three = [0, 1, 2].map(|_| Mate {
        at: on(60.1, 13.0),
        wish: (0.0, 0.0),
        speed: 0.0,
        jump_on: None,
    });
    pushed(&mut runs, &steep, &three, 4, instant);
    for length in [1.0_f32, 1.5] {
        let head = world_of(&[
            ramp([61.0 - length, 0.0, 12.0], [61.0, 3.0, 14.0], 0, true),
            block([61.0, 0.0, 12.0], [63.0, 3.0, 14.0]),
        ]);
        for speed in SPEEDS {
            let case = Held {
                at: (58.0, 13.0, 0.0),
                falling: false,
                wish: (1.0, 0.0),
                speed,
                ticks: 40,
            };
            held(&mut runs, &head, &case, instant, &|s| s.x() >= 62.0);
        }
    }
    runs
}

/// The walk route (the final-form prototype's `block21w`), its shapes-only form alone, C5's (FLOOR-CROSS (a), kept
/// provisionally: his FLOOR-CYCLE is open, and with the floor counted every run steps on once and falls once): block 9's
/// pull layout, a 0.55 m step 0.2 m deep before a 3 m wall, walked at from the ground at 15 distances and three speeds,
/// 150 ticks, from three starts. On the prototype's drive (b) its "un-eased" runs are eased from full speed too.
fn b21w(instant: bool) -> Runs {
    let mut runs = Runs::default();
    let pull = world_of(&[
        block([65.0, 0.0, -1.0], [65.2, 0.55, 1.0]),
        block([65.2, 0.0, -1.0], [66.0, 3.0, 1.0]),
    ]);
    let r = his().radius;
    #[rustfmt::skip]
    let distances = [0.0_f32, 0.02, 0.05, 0.1, 0.2, 0.3, 0.5, 0.8, 1.07, 1.13, 1.2, 1.5, 2.0, 3.0, 5.0];
    for (set_each_tick, from_rest) in [(instant, false), (false, true), (false, false)] {
        for speed in SPEEDS {
            for d in distances {
                let rules = at_walk(speed);
                let placed = Walker::standing(&rules, 65.0 - r - d, 0.0, 0.0);
                let first = if from_rest { (0.0, 0.0) } else { (1.0, 0.0) };
                let mut s = runs.begin(placed, set_each_tick, first, speed);
                for _ in 0..150 {
                    runs.tick(&mut s, &pull, &rules, ((1.0, 0.0), false), speed);
                }
            }
        }
    }
    runs
}

/// The block 21 extra (the final-form prototype's `block21x`), its walked cases: the slot's mouth walked into from
/// three offsets at two speeds, and a fed start between two parallel faces 0.7 m apart (a known edge: he stays 0.1 m
/// inside the first wall). Its fed P cases move by the push alone, with no tick and so no trace line: the yard's 300 %
/// ramp test pins them.
fn b21x(instant: bool) -> Runs {
    let mut runs = Runs::default();
    let slot = world_of(&[
        block([-2.0, 0.0, -2.0], [0.0, 2.5, 0.0]),
        block([0.7, 0.0, -2.0], [2.7, 2.5, 0.0]),
    ]);
    for speed in [6.3_f32, 13.27] {
        for x0 in [0.35_f32, 0.30, 0.2] {
            let walk = Held {
                at: (x0, 1.0, 0.0),
                falling: false,
                wish: (0.0, -1.0),
                speed,
                ticks: 12,
            };
            held(&mut runs, &slot, &walk, instant, &|_| false);
        }
    }
    for (wish, speed) in [((0.0_f32, 0.0_f32), 0.0_f32), ((0.0, -1.0), 6.3)] {
        let fed = Held {
            at: (0.35, -0.5, 0.0),
            falling: false,
            wish,
            speed,
            ticks: 4,
        };
        held(&mut runs, &slot, &fed, instant, &|_| false);
    }
    runs
}

/// What a driven run does on its next tick, from the tick's number and the walker so far: the wish and whether he
/// jumps, or none to end the run.
type Drive<'a> = dyn FnMut(u32, &Walker) -> Option<((f32, f32), bool)> + 'a;

/// A run that starts standing at `at`, eased from rest when `from_rest`, with the wish and the jump given per tick by
/// `drive` (the tick's number and the walker so far), ended when `drive` returns none.
fn driven(
    runs: &mut Runs,
    statics: &StaticWorld,
    (at, speed, first): ((f32, f32, f32), f32, (f32, f32)),
    instant: bool,
    drive: &mut Drive,
) {
    let rules = at_walk(speed);
    let mut s = runs.begin(
        Walker::standing(&rules, at.0, at.1, at.2),
        instant,
        first,
        speed,
    );
    let mut t = 0;
    while let Some(input) = drive(t, &s) {
        runs.tick(&mut s, statics, &rules, input, speed);
        t += 1;
    }
}

/// Block 6 (the final-form prototype's `block6`), C5's form only (the landing crossing on, the push through the sweep
/// and the wall pass): ramps met from their sides and walked off them, the 240 landings with the two air-time runs,
/// the high drop, the snap down the step and the ramps, the easing from rest at the steps and the ledges, the
/// ceilings, the ledges and the beam again, and the push's 16 cases in every slot order.
fn b6(instant: bool) -> Runs {
    let mut runs = Runs::default();
    let world = world_of(&yard());
    let r = his().radius;
    let gentle_xs: &[f32] = &[41.2, 42.0, 42.9, 43.0, 43.1, 43.6, 44.4, 45.0];
    let steep_xs: &[f32] = &[42.2, 42.6, 42.8, 42.9, 43.0, 43.2, 43.6, 44.4, 45.0];
    let (far, near) = ([1.2_f32, 1.13, 1.07], [0.5_f32, 0.43, 0.37]);
    for (face, dirz, xs, ds) in [
        (4.0_f32, 1.0_f32, gentle_xs, far),
        (8.0, -1.0, gentle_xs, near),
        (10.0, 1.0, steep_xs, near),
        (14.0, -1.0, steep_xs, far),
    ] {
        for &x in xs {
            for speed in SPEEDS {
                for d in ds {
                    let case = Held {
                        at: (x, face - dirz * (r + d), 0.0),
                        falling: false,
                        wish: (0.0, dirz),
                        speed,
                        ticks: 40,
                    };
                    held(&mut runs, &world, &case, instant, &|s| {
                        (s.z() - face) * dirz >= 1.0
                    });
                }
            }
        }
    }
    for (slope, z0, dirz, face) in [
        (13_usize, 6.0_f32, -1.0_f32, 4.0_f32),
        (15, 12.0, 1.0, 14.0),
    ] {
        for x in [41.6_f32, 42.6, 43.6, 44.6] {
            for speed in SPEEDS {
                let feet = height_at(&world.solids()[slope], x, z0);
                let case = Held {
                    at: (x, z0, feet),
                    falling: false,
                    wish: (0.0, dirz),
                    speed,
                    ticks: 60,
                };
                held(&mut runs, &world, &case, instant, &|s| {
                    (s.z() - face) * dirz >= 1.5 && s.grounded()
                });
            }
        }
    }
    let tops = [
        (31.5_f32, -2.5_f32, 2.9_f32),
        (36.5, -2.5, 3.05),
        (47.0, 6.0, 1.0),
        (47.0, 12.0, 1.5),
        (31.0, -9.0, 0.55),
    ];
    #[rustfmt::skip]
    #[allow(clippy::approx_constant, reason = "the prototype's own 0.7071, not the constant")]
    let dirs = [(1.0_f32, 0.0_f32), (-1.0, 0.0), (0.0, 1.0), (0.0, -1.0), (0.7071, 0.7071), (0.7071, -0.7071), (-0.7071, 0.7071), (-0.7071, -0.7071)];
    for at in tops {
        for jump in [false, true] {
            for speed in SPEEDS {
                for dir in dirs {
                    let (mut landed, mut was_air, mut after) = (false, false, 0);
                    driven(&mut runs, &world, (at, speed, dir), instant, &mut |t, s| {
                        if t > 0 {
                            was_air |= !s.grounded();
                            if landed {
                                after += 1;
                            } else if was_air && s.grounded() {
                                landed = true;
                            }
                        }
                        (t < 120 && after < 15)
                            .then_some((if landed { (0.0, 0.0) } else { dir }, jump && t == 0))
                    });
                }
            }
        }
    }
    for jump in [false, true] {
        driven(
            &mut runs,
            &world,
            ((31.5, -2.5, 2.9), 6.3, (-1.0, 0.0)),
            instant,
            &mut |t, s| {
                let down = t > 0 && s.grounded() && s.y() == 0.0 && s.airborne_ticks > 0;
                (t < 90 && !down).then_some(((-1.0, 0.0), jump && t == 0))
            },
        );
    }
    let ceilings = world_of(&[
        block([55.0, 2.0, -1.0], [57.0, 2.3, 1.0]),
        block([60.0, 1.7, -1.0], [62.0, 2.0, 1.0]),
        block([65.0, 0.0, -1.0], [67.0, 0.55, 1.0]),
        block([66.0, 2.2, -1.0], [68.0, 2.5, 1.0]),
        block([55.0, 0.0, 5.0], [57.0, 2.0, 7.0]),
    ]);
    for k in 0..21_u8 {
        let fall = Held {
            at: (56.0, 6.0, 10.0 + f32::from(k) * 0.4),
            falling: true,
            wish: (0.0, 0.0),
            speed: 0.0,
            ticks: 60,
        };
        held(&mut runs, &ceilings, &fall, instant, &Walker::grounded);
    }
    for speed in SPEEDS {
        let step_down = Held {
            at: (31.0, -9.0, 0.55),
            falling: false,
            wish: (0.0, -1.0),
            speed,
            ticks: 40,
        };
        held(&mut runs, &world, &step_down, instant, &|s| s.z() < -12.0);
        for (z, top) in [(6.0_f32, 1.0_f32), (12.0, 1.5)] {
            let ramp_down = Held {
                at: (47.0, z, top),
                falling: false,
                wish: (-1.0, 0.0),
                speed,
                ticks: 90,
            };
            held(&mut runs, &world, &ramp_down, instant, &|s| s.x() <= 39.0);
        }
    }
    // The easing group eases from rest on both drives.
    for (face, top) in [(30.0_f32, 0.55_f32), (34.0, 0.56)] {
        for d in [0.05_f32, 0.3, 0.6, 1.2] {
            for speed in SPEEDS {
                for letgo in [false, true] {
                    let mut gone: Option<u32> = None;
                    driven(
                        &mut runs,
                        &world,
                        ((face - r - d, -9.0, 0.0), speed, (0.0, 0.0)),
                        false,
                        &mut |t, s| {
                            if t > 0 {
                                let last = t - 1;
                                if letgo && gone.is_none() && s.steps > 0 {
                                    gone = Some(last);
                                }
                                let over = gone.is_some_and(|t0| last >= t0 + 30)
                                    || (!letgo && s.x() >= face + 1.0)
                                    || (top > 0.555 && last > 40);
                                if over {
                                    return None;
                                }
                            }
                            (t < 90).then_some((
                                if gone.is_some() {
                                    (0.0, 0.0)
                                } else {
                                    (1.0, 0.0)
                                },
                                false,
                            ))
                        },
                    );
                }
            }
        }
    }
    for (face, _) in [(35.0_f32, 3.05_f32), (40.0, 3.1)] {
        for d in [0.05_f32, 0.3, 0.8, 1.2] {
            for speed in SPEEDS {
                driven(
                    &mut runs,
                    &world,
                    ((face - r - d, -2.5, 0.0), speed, (0.0, 0.0)),
                    false,
                    &mut |t, s| {
                        (t < 90 && !(t > 0 && s.x() >= face + 1.2)).then_some(((1.0, 0.0), t == 0))
                    },
                );
            }
        }
    }
    let beam_jump = |runs: &mut Runs, x0: f32, wish: (f32, f32), speed: f32| {
        driven(
            runs,
            &ceilings,
            ((x0, 0.0, 0.0), speed, wish),
            instant,
            &mut |t, s| (t < 60 && !(t > 1 && s.grounded())).then_some((wish, t == 0)),
        );
    };
    // The prototype runs the ceilings twice (its older head rule's two forms): one form in the final tick.
    for _ in 0..2 {
        for speed in SPEEDS {
            for (x0, end) in [(52.0_f32, 58.5_f32), (58.0, 63.0), (63.0, 69.0)] {
                let walk = Held {
                    at: (x0, 0.0, 0.0),
                    falling: false,
                    wish: (1.0, 0.0),
                    speed,
                    ticks: 60,
                };
                held(&mut runs, &ceilings, &walk, instant, &|s| s.x() >= end);
            }
            beam_jump(&mut runs, 56.0, (0.0, 0.0), speed);
            beam_jump(&mut runs, 54.0, (1.0, 0.0), speed);
        }
    }
    // And the ledges and the beam twice (its "toward" switch, read by no rule of the final tick).
    for _ in 0..2 {
        for (face, _) in [(30.0_f32, 2.9_f32), (35.0, 3.05), (40.0, 3.1)] {
            for speed in SPEEDS {
                for d in [0.05_f32, 0.3, 0.8, 1.2] {
                    driven(
                        &mut runs,
                        &world,
                        ((face - r - d, -2.5, 0.0), speed, (1.0, 0.0)),
                        instant,
                        &mut |t, s| {
                            (t < 90 && !(t > 0 && s.x() >= face + 1.2))
                                .then_some(((1.0, 0.0), t == 0))
                        },
                    );
                }
            }
        }
        for speed in SPEEDS {
            for _ in 0..2 {
                beam_jump(&mut runs, 54.0, (1.0, 0.0), speed);
            }
        }
    }
    let orders: [&[usize]; 6] = [
        &[0, 1, 2],
        &[0, 2, 1],
        &[1, 0, 2],
        &[1, 2, 0],
        &[2, 0, 1],
        &[2, 1, 0],
    ];
    for (_, starts, wishes, speed, ticks) in PUSH_CASES {
        let n = starts.len();
        for order in orders.iter().filter(|o| n == 3 || (o[2] == 2 && o[0] < 2)) {
            let mates: Vec<Mate> = order
                .iter()
                .filter(|&&k| k < n)
                .map(|&k| Mate {
                    at: starts[k],
                    wish: wishes[k],
                    speed,
                    jump_on: None,
                })
                .collect();
            pushed(&mut runs, &world, &mates, ticks, instant);
        }
    }
    runs
}

/// b12: 12 printed cases, 299 trace lines, from the trace of sha256
/// 5ffd36ad46919a72b90f75b05f7c45a44ff2588d363d26c758fc32ba9c2f208e
#[rustfmt::skip]
const B12_EASED: [(u32, u32, u64); 12] = [
    (1, 31, 0x52b09b70b2ed32cc), (2, 31, 0x4362c194c9f83208), (3, 31, 0x9ed8b8c527349080),
    (4, 28, 0x8ffe863bf239c393), (5, 28, 0x67af7af7481a35ec), (6, 27, 0x8087c2c198af0fee),
    (7, 22, 0xb2f554ea4722bf7b), (8, 22, 0x294ac91eff13a269), (9, 22, 0x1b64250045d5d756),
    (10, 19, 0x35df00089fbd141a), (11, 19, 0x34044392b8c498ad), (12, 19, 0x81661f41c46ee923),
];

/// b20: 72 printed cases, 81 trace lines, from the trace of sha256
/// 1d534250d849dea4a0a428853e820032590124c1594803f7d8bb72e632683164
#[rustfmt::skip]
const B20_EASED: [(u32, u32, u64); 72] = [
    (1, 2, 0x702a066214d1d189), (2, 1, 0x5c50fad906433802), (3, 1, 0x5c50fad906433802),
    (4, 1, 0x5c50fad906433802), (5, 1, 0x5c50fad906433802), (6, 1, 0x5c50fad906433802),
    (7, 1, 0x5c50fad906433802), (8, 1, 0x5c50fad906433802), (9, 2, 0x83655e32d839ea50),
    (10, 1, 0x3e9d99333d87c93f), (11, 1, 0x58cdd0af011c8094), (12, 1, 0xa2d8425a5c4dcee3),
    (13, 1, 0x5f2c9ef7c85f1d79), (14, 1, 0xdd637d432a2dc0b5), (15, 1, 0x97874abfc1b30115),
    (16, 1, 0x263f771691feb54c), (17, 2, 0x83655e32d839ea50), (18, 1, 0x1b469cbbfca4d7bb),
    (19, 1, 0x1b469cbbfca4d7bb), (20, 1, 0x1b469cbbfca4d7bb), (21, 1, 0x1b469cbbfca4d7bb),
    (22, 1, 0x1b469cbbfca4d7bb), (23, 1, 0x1b469cbbfca4d7bb), (24, 1, 0x1b469cbbfca4d7bb),
    (25, 2, 0x7e2575fff3023223), (26, 1, 0xd1b7bba1eaada904), (27, 1, 0xd1b7bba1eaada904),
    (28, 1, 0xd1b7bba1eaada904), (29, 1, 0xd1b7bba1eaada904), (30, 1, 0xd1b7bba1eaada904),
    (31, 1, 0xd1b7bba1eaada904), (32, 1, 0xd1b7bba1eaada904), (33, 2, 0x0a5046a991ea785a),
    (34, 1, 0xb81f82e21a2e2849), (35, 1, 0x1bb418d396f597ae), (36, 1, 0x61caebf19ec58a7d),
    (37, 1, 0x31483f9d6547caf3), (38, 1, 0x0aee307de7036fab), (39, 1, 0x446f6a04848c5dae),
    (40, 1, 0xa2c1442719111873), (41, 2, 0x83f8d7754c88457a), (42, 1, 0x8c3fa9527adf0c44),
    (43, 1, 0xb3d89b60e76fdead), (44, 1, 0x44ed0b0a98241cde), (45, 1, 0x86880ef40c276e54),
    (46, 1, 0xb276411dc98cdef0), (47, 1, 0x41f6ec569705f6f2), (48, 1, 0x51b22a3ee45cef88),
    (49, 2, 0x702a066214d1d189), (50, 1, 0x5c50fad906433802), (51, 1, 0x5c50fad906433802),
    (52, 1, 0x5c50fad906433802), (53, 1, 0x5c50fad906433802), (54, 1, 0x5c50fad906433802),
    (55, 1, 0x5c50fad906433802), (56, 1, 0x5c50fad906433802), (57, 2, 0x83655e32d839ea50),
    (58, 1, 0x3e9d99333d87c93f), (59, 1, 0x58cdd0af011c8094), (60, 1, 0xa2d8425a5c4dcee3),
    (61, 1, 0x5f2c9ef7c85f1d79), (62, 1, 0xdd637d432a2dc0b5), (63, 1, 0x97874abfc1b30115),
    (64, 1, 0x263f771691feb54c), (65, 2, 0x83655e32d839ea50), (66, 1, 0x1b469cbbfca4d7bb),
    (67, 1, 0x1b469cbbfca4d7bb), (68, 1, 0x1b469cbbfca4d7bb), (69, 1, 0x1b469cbbfca4d7bb),
    (70, 1, 0x1b469cbbfca4d7bb), (71, 1, 0x1b469cbbfca4d7bb), (72, 1, 0x1b469cbbfca4d7bb),
];

/// b21: 291 printed cases, 195611 trace lines, from the trace of sha256
/// 2f02e9e51e19e2042b9a20369a532736cf154dc51e7cc5dcacb6490a417f0403
#[rustfmt::skip]
const B21_EASED: [(u32, u32, u64); 291] = [
    (1, 2, 0x702a066214d1d189), (2, 1, 0x5c50fad906433802), (3, 1, 0x5c50fad906433802),
    (4, 1, 0x5c50fad906433802), (5, 1, 0x5c50fad906433802), (6, 1, 0x5c50fad906433802),
    (7, 1, 0x5c50fad906433802), (8, 1, 0x5c50fad906433802), (9, 1, 0x5c50fad906433802),
    (10, 2, 0x83655e32d839ea50), (11, 1, 0x1b469cbbfca4d7bb), (12, 1, 0x1b469cbbfca4d7bb),
    (13, 1, 0x1b469cbbfca4d7bb), (14, 1, 0x1b469cbbfca4d7bb), (15, 1, 0x1b469cbbfca4d7bb),
    (16, 1, 0x1b469cbbfca4d7bb), (17, 1, 0x1b469cbbfca4d7bb), (18, 1, 0x1b469cbbfca4d7bb),
    (19, 2, 0x83655e32d839ea50), (20, 1, 0x3e9d99333d87c93f), (21, 1, 0x58cdd0af011c8094),
    (22, 1, 0xa2d8425a5c4dcee3), (23, 1, 0x5f2c9ef7c85f1d79), (24, 1, 0xdd637d432a2dc0b5),
    (25, 1, 0x97874abfc1b30115), (26, 1, 0x263f771691feb54c), (27, 1, 0x21fc29c234228de0),
    (28, 2, 0x2f1ce2fdc0bc075a), (29, 1, 0xe2caaa89da427997), (30, 1, 0x5f793849347b036b),
    (31, 1, 0x5beec30a4f36fb3f), (32, 1, 0x80da09ea074c017a), (33, 1, 0x80da09ea074c017a),
    (34, 1, 0x80da09ea074c017a), (35, 1, 0x80da09ea074c017a), (36, 1, 0x80da09ea074c017a),
    (37, 2, 0x248a5378fd6fbe67), (38, 1, 0xe3741b86c493ad4a), (39, 1, 0x3ca678a3ae91b816),
    (40, 1, 0x886a93761be341aa), (41, 1, 0xd4da99081dc26a73), (42, 1, 0xd4da99081dc26a73),
    (43, 1, 0xd4da99081dc26a73), (44, 1, 0xd4da99081dc26a73), (45, 1, 0xd4da99081dc26a73),
    (48, 78120, 0xab9e4c5e24bca228), (52, 117180, 0x1812e4f57f16a0f7), (58, 6, 0xb7194cfc93c9c34b),
    (59, 3, 0xb7d2ec2e43524a9a), (60, 3, 0xb4e4734ed9d41974), (61, 3, 0x37f8fda736a0d584),
    (62, 2, 0x6667c9f0f024e54b), (63, 1, 0x8da3a4175c757fde), (64, 1, 0x98d54ff742a960d8),
    (65, 1, 0x9362556842577c4a), (66, 1, 0x89b1d13d05717cc8), (67, 1, 0xafc8b3a6870efe6d),
    (68, 1, 0xc541b1a322af254e), (69, 1, 0xfc0b29d206f34f9f), (70, 1, 0xfc0b29d206f34f9f),
    (71, 1, 0xfc0b29d206f34f9f), (72, 1, 0xfc0b29d206f34f9f), (73, 1, 0xfc0b29d206f34f9f),
    (74, 1, 0xfc0b29d206f34f9f), (75, 1, 0xfc0b29d206f34f9f), (76, 1, 0xfc0b29d206f34f9f),
    (77, 1, 0xfc0b29d206f34f9f), (78, 1, 0xfc0b29d206f34f9f), (79, 1, 0xfc0b29d206f34f9f),
    (80, 1, 0xfc0b29d206f34f9f), (81, 1, 0xfc0b29d206f34f9f), (82, 1, 0xfc0b29d206f34f9f),
    (83, 1, 0xfc0b29d206f34f9f), (84, 1, 0xfc0b29d206f34f9f), (85, 1, 0xfc0b29d206f34f9f),
    (86, 1, 0xfc0b29d206f34f9f), (87, 1, 0xfc0b29d206f34f9f), (88, 1, 0xfc0b29d206f34f9f),
    (89, 1, 0xfc0b29d206f34f9f), (90, 1, 0xfc0b29d206f34f9f), (91, 1, 0xfc0b29d206f34f9f),
    (92, 1, 0xfc0b29d206f34f9f), (93, 1, 0xfc0b29d206f34f9f), (94, 1, 0xfc0b29d206f34f9f),
    (95, 1, 0xfc0b29d206f34f9f), (96, 1, 0xfc0b29d206f34f9f), (97, 1, 0xfc0b29d206f34f9f),
    (98, 1, 0xfc0b29d206f34f9f), (99, 1, 0xfc0b29d206f34f9f), (100, 1, 0xfc0b29d206f34f9f),
    (101, 1, 0xfc0b29d206f34f9f), (102, 2, 0xc593d5e618c86207), (103, 1, 0x8f7f4e44046fcbb3),
    (104, 1, 0x4627ba77102e4ed1), (105, 1, 0x3c9364d1f45b1bd8), (106, 1, 0xbf893f3959767c8a),
    (107, 1, 0xf70256a81bf4dd8d), (108, 1, 0xf70256a81bf4dd8d), (109, 1, 0xf70256a81bf4dd8d),
    (110, 1, 0xf70256a81bf4dd8d), (111, 1, 0xf70256a81bf4dd8d), (112, 1, 0xf70256a81bf4dd8d),
    (113, 1, 0xf70256a81bf4dd8d), (114, 1, 0xf70256a81bf4dd8d), (115, 1, 0xf70256a81bf4dd8d),
    (116, 1, 0xf70256a81bf4dd8d), (117, 1, 0xf70256a81bf4dd8d), (118, 1, 0xf70256a81bf4dd8d),
    (119, 1, 0xf70256a81bf4dd8d), (120, 1, 0xf70256a81bf4dd8d), (121, 1, 0xf70256a81bf4dd8d),
    (122, 1, 0xf70256a81bf4dd8d), (123, 1, 0xf70256a81bf4dd8d), (124, 1, 0xf70256a81bf4dd8d),
    (125, 1, 0xf70256a81bf4dd8d), (126, 1, 0xf70256a81bf4dd8d), (127, 1, 0xf70256a81bf4dd8d),
    (128, 1, 0xf70256a81bf4dd8d), (129, 1, 0xf70256a81bf4dd8d), (130, 1, 0xf70256a81bf4dd8d),
    (131, 1, 0xf70256a81bf4dd8d), (132, 1, 0xf70256a81bf4dd8d), (133, 1, 0xf70256a81bf4dd8d),
    (134, 1, 0xf70256a81bf4dd8d), (135, 1, 0xf70256a81bf4dd8d), (136, 1, 0xf70256a81bf4dd8d),
    (137, 1, 0xf70256a81bf4dd8d), (138, 1, 0xf70256a81bf4dd8d), (139, 1, 0xf70256a81bf4dd8d),
    (140, 1, 0xf70256a81bf4dd8d), (141, 1, 0xf70256a81bf4dd8d), (142, 2, 0xcda8fca1e3613eb4),
    (143, 1, 0xde43760cee8b9740), (144, 1, 0x6034ff8f66d1fb2a), (145, 1, 0x87645f4bd7422a1f),
    (146, 1, 0x87645f4bd7422a1f), (147, 1, 0x87645f4bd7422a1f), (148, 1, 0x87645f4bd7422a1f),
    (149, 1, 0x87645f4bd7422a1f), (150, 1, 0x87645f4bd7422a1f), (151, 1, 0x87645f4bd7422a1f),
    (152, 1, 0x87645f4bd7422a1f), (153, 1, 0x87645f4bd7422a1f), (154, 1, 0x87645f4bd7422a1f),
    (155, 1, 0x87645f4bd7422a1f), (156, 1, 0x87645f4bd7422a1f), (157, 1, 0x87645f4bd7422a1f),
    (158, 1, 0x87645f4bd7422a1f), (159, 1, 0x87645f4bd7422a1f), (160, 1, 0x87645f4bd7422a1f),
    (161, 1, 0x87645f4bd7422a1f), (162, 1, 0x87645f4bd7422a1f), (163, 1, 0x87645f4bd7422a1f),
    (164, 1, 0x87645f4bd7422a1f), (165, 1, 0x87645f4bd7422a1f), (166, 1, 0x87645f4bd7422a1f),
    (167, 1, 0x87645f4bd7422a1f), (168, 1, 0x87645f4bd7422a1f), (169, 1, 0x87645f4bd7422a1f),
    (170, 1, 0x87645f4bd7422a1f), (171, 1, 0x87645f4bd7422a1f), (172, 1, 0x87645f4bd7422a1f),
    (173, 1, 0x87645f4bd7422a1f), (174, 1, 0x87645f4bd7422a1f), (175, 1, 0x87645f4bd7422a1f),
    (176, 1, 0x87645f4bd7422a1f), (177, 1, 0x87645f4bd7422a1f), (178, 1, 0x87645f4bd7422a1f),
    (179, 1, 0x87645f4bd7422a1f), (180, 1, 0x87645f4bd7422a1f), (181, 1, 0x87645f4bd7422a1f),
    (182, 2, 0x6667c9f0f024e54b), (183, 1, 0x8da3a4175c757fde), (184, 1, 0x98d54ff742a960d8),
    (185, 1, 0x9362556842577c4a), (186, 1, 0x89b1d13d05717cc8), (187, 1, 0x00381c67ea76a3fd),
    (188, 1, 0x00381c67ea76a3fd), (189, 1, 0x00381c67ea76a3fd), (190, 1, 0x00381c67ea76a3fd),
    (191, 1, 0x00381c67ea76a3fd), (192, 1, 0x00381c67ea76a3fd), (193, 1, 0x00381c67ea76a3fd),
    (194, 1, 0x00381c67ea76a3fd), (195, 1, 0x00381c67ea76a3fd), (196, 1, 0x00381c67ea76a3fd),
    (197, 1, 0x00381c67ea76a3fd), (198, 1, 0x00381c67ea76a3fd), (199, 1, 0x00381c67ea76a3fd),
    (200, 1, 0x00381c67ea76a3fd), (201, 1, 0x00381c67ea76a3fd), (202, 1, 0x00381c67ea76a3fd),
    (203, 1, 0x00381c67ea76a3fd), (204, 1, 0x00381c67ea76a3fd), (205, 1, 0x00381c67ea76a3fd),
    (206, 1, 0x00381c67ea76a3fd), (207, 1, 0x00381c67ea76a3fd), (208, 1, 0x00381c67ea76a3fd),
    (209, 1, 0x00381c67ea76a3fd), (210, 1, 0x00381c67ea76a3fd), (211, 1, 0x00381c67ea76a3fd),
    (212, 1, 0x00381c67ea76a3fd), (213, 1, 0x00381c67ea76a3fd), (214, 1, 0x00381c67ea76a3fd),
    (215, 1, 0x00381c67ea76a3fd), (216, 1, 0x00381c67ea76a3fd), (217, 1, 0x00381c67ea76a3fd),
    (218, 1, 0x00381c67ea76a3fd), (219, 1, 0x00381c67ea76a3fd), (220, 1, 0x00381c67ea76a3fd),
    (221, 1, 0x00381c67ea76a3fd), (222, 2, 0xc593d5e618c86207), (223, 1, 0x8f7f4e44046fcbb3),
    (224, 1, 0x4627ba77102e4ed1), (225, 1, 0xac34c75921d09aaf), (226, 1, 0xac34c75921d09aaf),
    (227, 1, 0xac34c75921d09aaf), (228, 1, 0xac34c75921d09aaf), (229, 1, 0xac34c75921d09aaf),
    (230, 1, 0xac34c75921d09aaf), (231, 1, 0xac34c75921d09aaf), (232, 1, 0xac34c75921d09aaf),
    (233, 1, 0xac34c75921d09aaf), (234, 1, 0xac34c75921d09aaf), (235, 1, 0xac34c75921d09aaf),
    (236, 1, 0xac34c75921d09aaf), (237, 1, 0xac34c75921d09aaf), (238, 1, 0xac34c75921d09aaf),
    (239, 1, 0xac34c75921d09aaf), (240, 1, 0xac34c75921d09aaf), (241, 1, 0xac34c75921d09aaf),
    (242, 1, 0xac34c75921d09aaf), (243, 1, 0xac34c75921d09aaf), (244, 1, 0xac34c75921d09aaf),
    (245, 1, 0xac34c75921d09aaf), (246, 1, 0xac34c75921d09aaf), (247, 1, 0xac34c75921d09aaf),
    (248, 1, 0xac34c75921d09aaf), (249, 1, 0xac34c75921d09aaf), (250, 1, 0xac34c75921d09aaf),
    (251, 1, 0xac34c75921d09aaf), (252, 1, 0xac34c75921d09aaf), (253, 1, 0xac34c75921d09aaf),
    (254, 1, 0xac34c75921d09aaf), (255, 1, 0xac34c75921d09aaf), (256, 1, 0xac34c75921d09aaf),
    (257, 1, 0xac34c75921d09aaf), (258, 1, 0xac34c75921d09aaf), (259, 1, 0xac34c75921d09aaf),
    (260, 1, 0xac34c75921d09aaf), (261, 1, 0xac34c75921d09aaf), (262, 2, 0xcda8fca1e3613eb4),
    (263, 1, 0xde43760cee8b9740), (264, 1, 0x8b9151e1bac57e7d), (265, 1, 0x8b9151e1bac57e7d),
    (266, 1, 0x8b9151e1bac57e7d), (267, 1, 0x8b9151e1bac57e7d), (268, 1, 0x8b9151e1bac57e7d),
    (269, 1, 0x8b9151e1bac57e7d), (270, 1, 0x8b9151e1bac57e7d), (271, 1, 0x8b9151e1bac57e7d),
    (272, 1, 0x8b9151e1bac57e7d), (273, 1, 0x8b9151e1bac57e7d), (274, 1, 0x8b9151e1bac57e7d),
    (275, 1, 0x8b9151e1bac57e7d), (276, 1, 0x8b9151e1bac57e7d), (277, 1, 0x8b9151e1bac57e7d),
    (278, 1, 0x8b9151e1bac57e7d), (279, 1, 0x8b9151e1bac57e7d), (280, 1, 0x8b9151e1bac57e7d),
    (281, 1, 0x8b9151e1bac57e7d), (282, 1, 0x8b9151e1bac57e7d), (283, 1, 0x8b9151e1bac57e7d),
    (284, 1, 0x8b9151e1bac57e7d), (285, 1, 0x8b9151e1bac57e7d), (286, 1, 0x8b9151e1bac57e7d),
    (287, 1, 0x8b9151e1bac57e7d), (288, 1, 0x8b9151e1bac57e7d), (289, 1, 0x8b9151e1bac57e7d),
    (290, 1, 0x8b9151e1bac57e7d), (291, 1, 0x8b9151e1bac57e7d), (292, 1, 0x8b9151e1bac57e7d),
    (293, 1, 0x8b9151e1bac57e7d), (294, 1, 0x8b9151e1bac57e7d), (295, 1, 0x8b9151e1bac57e7d),
    (296, 1, 0x8b9151e1bac57e7d), (297, 1, 0x8b9151e1bac57e7d), (298, 1, 0x8b9151e1bac57e7d),
    (299, 1, 0x8b9151e1bac57e7d), (300, 1, 0x8b9151e1bac57e7d), (301, 1, 0x8b9151e1bac57e7d),
];

/// b21w: 135 printed cases, 20385 trace lines, from the trace of sha256
/// 4a2f7c76eceaee9c48c2d5597491436f477eb549bd65d87d28ee875713e9f8bd
#[rustfmt::skip]
const B21W_EASED: [(u32, u32, u64); 135] = [
    (139, 151, 0xf944e90f4f866c48), (140, 151, 0xbbb6107b14ad5755), (141, 151, 0xbbb6107b14ad5755),
    (142, 151, 0x6f061a89a0c66e00), (143, 151, 0x2ffb71e8d1d82b8d), (144, 151, 0x465767b502e2ae7e),
    (145, 151, 0x9c72eb1b001fd333), (146, 151, 0x3348cddebb13b0f0), (147, 151, 0xdcb5ddce269b8609),
    (148, 151, 0x75aa7e3c161c4804), (149, 151, 0xe1121216973e43ac), (150, 151, 0x4b77a2bdc24c63d9),
    (151, 151, 0x55a3f334ed6a4fee), (152, 151, 0x44cf6d4958848743), (153, 151, 0xf3c9af6d6ede49e7),
    (154, 151, 0xa2b49d7bc046837c), (155, 151, 0xa2b49d7bc046837c), (156, 151, 0xa2b49d7bc046837c),
    (157, 151, 0xa2b49d7bc046837c), (158, 151, 0x7b15057a7c98559f), (159, 151, 0xf260b0f189d4d508),
    (160, 151, 0x25453c0c9a469651), (161, 151, 0x77a787cc5544d05c), (162, 151, 0x20f558cf1ab92cb6),
    (163, 151, 0x63289dc7f1dee055), (164, 151, 0x92f52800093c28c7), (165, 151, 0x925888f34555eedf),
    (166, 151, 0xb549f7c59a5f560f), (167, 151, 0x6b40ea4f0d8f4363), (168, 151, 0x3fc90f861721e61a),
    (169, 151, 0x29f15de38d7cb728), (170, 151, 0x29f15de38d7cb728), (171, 151, 0x29f15de38d7cb728),
    (172, 151, 0x29f15de38d7cb728), (173, 151, 0x29f15de38d7cb728), (174, 151, 0x51b5b717c5d0b6d6),
    (175, 151, 0xf674f052d0c0c2db), (176, 151, 0x0227c39a1fe52ba5), (177, 151, 0xae0ffe451a557d96),
    (178, 151, 0xa0813fa0650b0ab6), (179, 151, 0xedef2f5d5e68b8ba), (180, 151, 0x02085492b5747a2f),
    (181, 151, 0x93e9aa80d19233e9), (182, 151, 0xa3032c0b386e628b), (183, 151, 0xdd804ae5968ef49f),
    (185, 151, 0x0adfc2712306e204), (186, 151, 0xa7196245cbfa1550), (187, 151, 0x2cdcf0f4fc6f9408),
    (188, 151, 0xbd2b361d829e7901), (189, 151, 0xf48f70fc27c04ee7), (190, 151, 0xb5bd187fa7fd6334),
    (191, 151, 0xafb806aa87931434), (192, 151, 0xb0ef3c54679bfb79), (193, 151, 0x8474c1f429a336f5),
    (194, 151, 0xd6506bd9cb5ebe7e), (195, 151, 0x27661a0e771c8c68), (196, 151, 0x982d24bda9b478fa),
    (197, 151, 0x42b788513583baee), (198, 151, 0xb0d33a08810bade2), (199, 151, 0xe72d8cc43a1b55c4),
    (200, 151, 0xde7ea73dbea2bfae), (201, 151, 0x7d23e537cfdb3b66), (202, 151, 0x651fd2df8d98a6e1),
    (203, 151, 0x6452234db10b6652), (204, 151, 0xf27cf4248db8c435), (205, 151, 0x5cceb61fd11de8a8),
    (206, 151, 0xd99e57de05aaf8a4), (207, 151, 0x851c5f8b56496adb), (208, 151, 0x1d3dd5c515725bdb),
    (209, 151, 0x8022de6f0e07b0f4), (210, 151, 0xd88d61e210df6062), (211, 151, 0x0f7269bdd260f7ac),
    (212, 151, 0x7b28e9d9dc5514a6), (213, 151, 0x84a40c90b2684ed0), (214, 151, 0x296e3cd56aadffab),
    (215, 151, 0x1a632b8653fe4c91), (216, 151, 0x1a632b8653fe4c91), (217, 151, 0xcce8ba082a0bed2e),
    (218, 151, 0x4622c2f9cbc86d9d), (219, 151, 0x36b393bab2470d64), (220, 151, 0xe3682521cf402e98),
    (221, 151, 0xe9a506da5c2ba52f), (222, 151, 0xa3c4948f500fd529), (223, 151, 0x73dd72c8f2b182a3),
    (224, 151, 0x0b9ff5e3f9d4e4b0), (225, 151, 0x7dfbda93b01ffca5), (226, 151, 0x77fff7d2bcbb70ce),
    (227, 151, 0x290df06ad703a179), (228, 151, 0x4c2cd298e15e4681), (229, 151, 0x9939454af55595a7),
    (231, 151, 0xf944e90f4f866c48), (232, 151, 0xbbb6107b14ad5755), (233, 151, 0xbbb6107b14ad5755),
    (234, 151, 0x6f061a89a0c66e00), (235, 151, 0x2ffb71e8d1d82b8d), (236, 151, 0x465767b502e2ae7e),
    (237, 151, 0x9c72eb1b001fd333), (238, 151, 0x3348cddebb13b0f0), (239, 151, 0xdcb5ddce269b8609),
    (240, 151, 0x75aa7e3c161c4804), (241, 151, 0xe1121216973e43ac), (242, 151, 0x4b77a2bdc24c63d9),
    (243, 151, 0x55a3f334ed6a4fee), (244, 151, 0x44cf6d4958848743), (245, 151, 0xf3c9af6d6ede49e7),
    (246, 151, 0xa2b49d7bc046837c), (247, 151, 0xa2b49d7bc046837c), (248, 151, 0xa2b49d7bc046837c),
    (249, 151, 0xa2b49d7bc046837c), (250, 151, 0x7b15057a7c98559f), (251, 151, 0xf260b0f189d4d508),
    (252, 151, 0x25453c0c9a469651), (253, 151, 0x77a787cc5544d05c), (254, 151, 0x20f558cf1ab92cb6),
    (255, 151, 0x63289dc7f1dee055), (256, 151, 0x92f52800093c28c7), (257, 151, 0x925888f34555eedf),
    (258, 151, 0xb549f7c59a5f560f), (259, 151, 0x6b40ea4f0d8f4363), (260, 151, 0x3fc90f861721e61a),
    (261, 151, 0x29f15de38d7cb728), (262, 151, 0x29f15de38d7cb728), (263, 151, 0x29f15de38d7cb728),
    (264, 151, 0x29f15de38d7cb728), (265, 151, 0x29f15de38d7cb728), (266, 151, 0x51b5b717c5d0b6d6),
    (267, 151, 0xf674f052d0c0c2db), (268, 151, 0x0227c39a1fe52ba5), (269, 151, 0xae0ffe451a557d96),
    (270, 151, 0xa0813fa0650b0ab6), (271, 151, 0xedef2f5d5e68b8ba), (272, 151, 0x02085492b5747a2f),
    (273, 151, 0x93e9aa80d19233e9), (274, 151, 0xa3032c0b386e628b), (275, 151, 0xdd804ae5968ef49f),
];

/// b21x: 14 printed cases, 88 trace lines, from the trace of sha256
/// 971cf05c7107b52c51f6c13131d75a2787c30a04c4243996bf596589d0217e9c
#[rustfmt::skip]
const B21X_EASED: [(u32, u32, u64); 14] = [
    (1, 13, 0x9a9787e1eeee3c4c), (3, 13, 0x187e139d5a27d38f), (5, 13, 0xca721d59d302f11b),
    (7, 13, 0x15a072cf6c03202a), (9, 13, 0xcbdd18ad6c372015), (11, 13, 0x86b6427b3ee3f5e6),
    (13, 2, 0xef981ff3bbf47c58), (14, 1, 0x5df0b434b3c7a303), (15, 1, 0x5df0b434b3c7a303),
    (16, 1, 0x5df0b434b3c7a303), (17, 2, 0x91fba91cfd9b3211), (18, 1, 0x9a416042d2740023),
    (19, 1, 0x2c61e3ba34b8069b), (20, 1, 0x50ebea78247a3614),
];

/// b6: 459 printed cases, 30885 trace lines, from the trace of sha256
/// 0ea2427e431546651e1e90ac6aaae91755bfc8f4d2596b298ea35f59e981eaad
#[rustfmt::skip]
const B6_EASED: [(u32, u32, u64); 459] = [
    (2, 13, 0x489a55a5548d81a3), (3, 13, 0x108a03ee6073f3d0), (4, 13, 0xf9df946169657c4d),
    (5, 9, 0x260ffa934362853d), (6, 9, 0x6f0d2565231f9322), (7, 9, 0x90beebe823653a72),
    (8, 7, 0x527116d7e2c6f98d), (9, 7, 0x20dcaa099ca9c704), (10, 7, 0xd2f366005e50b12f),
    (11, 13, 0x7de99f738e3fc5d2), (12, 13, 0x2abf9ad44667ea5d), (13, 13, 0xe2f5c12cabbe4598),
    (14, 9, 0x3fb216627a1fd552), (15, 9, 0x369b577011c6c32d), (16, 9, 0xfb799db63acf9131),
    (17, 7, 0xeca32a2f2cf5d13b), (18, 7, 0x22f2b867f03536d2), (19, 7, 0xfbbd185389786419),
    (20, 13, 0xb052a8d02d77f7ef), (21, 13, 0x70cde2a727cbc0f0), (22, 13, 0xdf89510c4e9a7141),
    (23, 9, 0x7f09636b92ac4c11), (24, 9, 0xa7a7bee576b5010e), (25, 9, 0x8f66eaa28d5a1cea),
    (26, 7, 0x5cc4fb4045561903), (27, 7, 0x294c236624ebc496), (28, 7, 0x2ac0da1d0742b655),
    (29, 13, 0xbd8c950811f2361b), (30, 13, 0x4bb6c63b87c0a47c), (31, 13, 0x7e771934363a545d),
    (32, 9, 0x02b8f5f32a791cc9), (33, 9, 0x059a135cdd2fed96), (34, 9, 0x18d47357558b910e),
    (35, 7, 0xf5dad58dfdda59f1), (36, 7, 0xeb1085048998c2f8), (37, 7, 0x10f8000ecd11ab97),
    (38, 13, 0xe446c760341d98ab), (39, 13, 0x5f486c4219a9f9f4), (40, 13, 0xd04ef156cf9f87e5),
    (41, 9, 0x4de9de14dce7fc69), (42, 9, 0xc6e066ae0d7e16a6), (43, 9, 0xe7f91cb2c1078e36),
    (44, 7, 0xf11316026604de09), (45, 7, 0xf1484023705d8750), (46, 7, 0x333d32355070d1f7),
    (47, 41, 0xdd4659c573c27983), (48, 41, 0x9e3754f7292f43c9), (49, 41, 0x9b19942ff3012b6a),
    (50, 41, 0x67127a78eb29c834), (51, 41, 0x18b2e4683e1055ea), (52, 41, 0xdc23fa0aab4c1017),
    (53, 41, 0xc4854e92ac34ff8e), (54, 41, 0x1b60d611d3b534c2), (55, 41, 0x4c7e4ced2658673d),
    (56, 41, 0xf072fa5136131127), (57, 41, 0x441dbd21815d90dd), (58, 41, 0xe199bc57fbbf66fe),
    (59, 41, 0x524e9cb596dadb84), (60, 41, 0x550875605fa79bf6), (61, 41, 0xcc96efb1babff94b),
    (62, 41, 0x56b1736426ad0f72), (63, 41, 0x330a272fdadc5ca6), (64, 41, 0xe25c256ad9a65245),
    (65, 41, 0x014cb302ed033557), (66, 41, 0x1ebcce99bba2abfd), (67, 41, 0x8048e41d940183f6),
    (68, 41, 0x19b1ff44ed370d2c), (69, 41, 0xb2ea37f00f40b0ba), (70, 41, 0x1d42d0867f264d1f),
    (71, 41, 0xde0a6d58a8938aca), (72, 41, 0xc8ce236a520f3e7e), (73, 41, 0x1c8698c863d5c9f5),
    (74, 10, 0x768eea08b0a052d6), (75, 10, 0xff13d15de91d73d9), (76, 9, 0x8aaa690b4f1f0a99),
    (77, 7, 0xb9d9958b5c458a5e), (78, 7, 0x406a1cf3dcc0536b), (79, 7, 0xa0cfb020a35d3c50),
    (80, 6, 0xf1ef4791f76ced80), (81, 5, 0x70405be1a526ef7c), (82, 5, 0xf46b044688b781e4),
    (83, 10, 0x45b724abfc6051c4), (84, 10, 0x620a966a19921e03), (85, 9, 0x49eed4be6e284fa8),
    (86, 7, 0xf8bbe297942375a7), (87, 7, 0x94fc0e0837adbeaa), (88, 7, 0x135f71b9bb055f89),
    (89, 6, 0x619dab214a3ac1c3), (90, 5, 0x97bc8f5996b38ec4), (91, 5, 0x2bcbac60178fb704),
    (92, 10, 0x185888bc6a73ad6b), (93, 10, 0x077508a6dbd2a2bc), (94, 9, 0x9d13bbf754321795),
    (95, 7, 0x339e3cf27694faf4), (96, 7, 0xfaed3492518c8f81), (97, 7, 0xa929fa493a5260c6),
    (98, 6, 0xc6b85656c7bba1d5), (99, 5, 0x603519f32daeadfc), (100, 5, 0xf815042176595530),
    (101, 10, 0x50ec8faa4a962552), (102, 10, 0x55620eec7dd57aa9), (103, 9, 0xa586898fe4b52c35),
    (104, 7, 0x5ac20a4d9f0d352a), (105, 7, 0x9c8cf65cafdcdc43), (106, 7, 0x024f7d045627208c),
    (107, 6, 0xf761d32e27d04ed0), (108, 5, 0x7df8547195e30944), (109, 5, 0x8b9c164fbedaf548),
    (110, 10, 0x30e910355508bf7a), (111, 10, 0x89b6e740b312fe19), (112, 9, 0xe9f32f9a69cb35d5),
    (113, 7, 0x18db1b1997016d52), (114, 7, 0x6ea1f0d03d57a35b), (115, 7, 0x0866ed9311712a64),
    (116, 6, 0xbbaa3de099358380), (117, 5, 0xd14e7a91a038e6b4), (118, 5, 0x08e988d9137480a8),
    (119, 41, 0xd44f1e7775bdbf10), (120, 41, 0x69e4613a30cd4ba1), (121, 41, 0x73f17a7f28cfea43),
    (122, 41, 0xa486dd1a7f25d085), (123, 41, 0x91350b68486e99fe), (124, 41, 0xfcaf1b77f4b9da89),
    (125, 41, 0x66bfb9b74b206a62), (126, 41, 0x5556dda96089cd50), (127, 41, 0x5556dda96089cd50),
    (128, 41, 0xcf24cf14cb9500c8), (129, 41, 0xc2832cde4a2f7c25), (130, 41, 0x16ca873ffcfded67),
    (131, 41, 0xd7226378bd406cb1), (132, 41, 0xf73489fab2472a3a), (133, 41, 0x0d55992b247b4781),
    (134, 41, 0x928f3da312adb442), (135, 41, 0xf63a79596af06898), (136, 41, 0xf63a79596af06898),
    (137, 41, 0x4017517e45fc804c), (138, 41, 0xf86a208328cc0235), (139, 41, 0xfb46bcffc65c9e9f),
    (140, 41, 0xdb1829b8386f1399), (141, 41, 0x5b8177d5e383c72e), (142, 41, 0x12b9bb4ae1b0860d),
    (143, 41, 0xf9b394bcbfaaa0be), (144, 41, 0x7dc901b716a40a20), (145, 41, 0x7dc901b716a40a20),
    (146, 10, 0x77cea3542040a017), (147, 10, 0x3ee83796e90e083d), (148, 9, 0x93338d4d11afbe73),
    (149, 7, 0x417a9171b693a8c6), (150, 7, 0xf35be0d873534372), (151, 7, 0xcd3a86ffab0d53fd),
    (152, 6, 0x015b7603595a2796), (153, 5, 0xb4ffb7681e31e73f), (154, 5, 0x91ebe3a482f3692a),
    (155, 10, 0x4338bdbc6ade6093), (156, 10, 0xdc9f18f5a4b6e37d), (157, 9, 0x40d6d4a079a4c6c9),
    (158, 7, 0xe84bb82bffc039b8), (159, 7, 0xb3f7ac7bc186eebc), (160, 7, 0x48ce5c7370b4b983),
    (161, 6, 0xa77b865c29fa2df4), (162, 5, 0x9398bc7433694c6f), (163, 5, 0xc54f0d207f85c2b6),
    (164, 10, 0xd1ca7ae3c8697a6b), (165, 10, 0x22bd76a3921e7ba5), (166, 9, 0xa6b3d4f3b9afef4e),
    (167, 7, 0x10694062d1925c63), (168, 7, 0xc669dc7158dab9df), (169, 7, 0x45fa6566a5045050),
    (170, 6, 0x245b15882d6dc567), (171, 5, 0x98d28e68c324cedb), (172, 5, 0xf549d513a0e080b6),
    (173, 10, 0xb325d1f968985a1f), (174, 10, 0x0c498f8928f4de81), (175, 9, 0x5960278351a3f07a),
    (176, 7, 0x9804653ca88dd77f), (177, 7, 0xc1011f65835a6cfb), (178, 7, 0xdcaaa0b28c20269c),
    (179, 6, 0xd2ee74ecd6fe199f), (180, 5, 0xc8bf281e49611d6b), (181, 5, 0x1dcb7350ca113506),
    (182, 10, 0x03a38b7b49647e28), (183, 10, 0x46e93bc553347cca), (184, 9, 0x3c02ea2130221110),
    (185, 7, 0x3bd668c3ac4a7c0f), (186, 7, 0x351e379d60538acf), (187, 7, 0xe73f07b7b3690e74),
    (188, 6, 0x59b7b16f7db20e2a), (189, 5, 0x5b1ac8910b71ea33), (190, 5, 0x11130da941ead3d2),
    (191, 41, 0x5c487d3428314ff5), (192, 41, 0xaa9fb40a8b1a60e5), (193, 41, 0xcece4c0a8b1ee95e),
    (194, 41, 0x053ed35c75e439be), (195, 41, 0x46ef33fb7910b917), (196, 41, 0x490aef573b51917c),
    (197, 41, 0x92c42c6411ef26c2), (198, 41, 0xbbd7414d723b4908), (199, 41, 0xbbd7414d723b4908),
    (200, 41, 0x75cc8b0246fdfd85), (201, 41, 0x89b1149ca4642b05), (202, 41, 0x0824ee8eded274f6),
    (203, 41, 0xc15100781574d4de), (204, 41, 0x53018135100057e3), (205, 41, 0x9a4076a306581388),
    (206, 41, 0xe961d974b3f4302a), (207, 41, 0x0dd00cedf798bde0), (208, 41, 0x0dd00cedf798bde0),
    (209, 41, 0xe81316aa9cede549), (210, 41, 0x3fbd1bdefaae932d), (211, 41, 0xe1a04684633272a6),
    (212, 41, 0x8b83d4a9fa4d9012), (213, 41, 0x2c583509dcbffc53), (214, 41, 0xdc4470dc540bf2c8),
    (215, 41, 0x386b5136788f8212), (216, 41, 0x7b6dde46df1f3a38), (217, 41, 0x7b6dde46df1f3a38),
    (218, 41, 0x5931f2d1fcac6a51), (219, 41, 0x93594253015f2165), (220, 41, 0x687d082e21e50e36),
    (221, 41, 0x6fdfcc983ef9b972), (222, 41, 0xabd778337557966f), (223, 41, 0x2a721c776382b904),
    (224, 41, 0xdeec842b4e78382a), (225, 41, 0xa0b5c185238b5510), (226, 41, 0xa0b5c185238b5510),
    (227, 13, 0x602eb5de05000567), (228, 13, 0xb3edf144c432aa13), (229, 13, 0x45490f0f5cc2bf5a),
    (230, 9, 0x704ab019c6985f71), (231, 9, 0xdc014dfe1a6f4d01), (232, 9, 0xa84024c3fa591b17),
    (233, 7, 0x044d19475708dfea), (234, 7, 0x57d59ae2fdbd2f1a), (235, 7, 0x47bdb53e88106dab),
    (236, 13, 0x7e15118433a7b81d), (237, 13, 0x2cdd4cf3373518bd), (238, 13, 0x148324f2cbc9be08),
    (239, 9, 0xebb6ed8110942cdb), (240, 9, 0xa7174cfd1ac39373), (241, 9, 0x129e598873bf7fe5),
    (242, 7, 0xfc4cd232a70bfd16), (243, 7, 0x20427c7aa03ba3e2), (244, 7, 0x22110e35831ecf67),
    (245, 13, 0xd212d1f899e3349e), (246, 13, 0x2e6e5999f4046f22), (247, 13, 0x8603a86586daebe7),
    (248, 9, 0x58e52a25595326fa), (249, 9, 0xa3cde4d9f94c1e82), (250, 9, 0xee5056192f642d50),
    (251, 7, 0xf2e6d26ef2196d68), (252, 7, 0xc99394fb627df7f4), (253, 7, 0xca7017d548dcdd51),
    (254, 13, 0x1f7653347e266152), (255, 13, 0x4498402e92df7c5e), (256, 13, 0xc8bda5a5d95ac913),
    (257, 9, 0x034f2d71dc3ecc46), (258, 9, 0x1a7d13d82fc71e9e), (259, 9, 0xe2da97e8eebbae5c),
    (260, 7, 0x5a82932a6d238480), (261, 7, 0x467b771233edf36c), (262, 7, 0x1eddd33a3aaf8679),
    (263, 13, 0xea610753403904f0), (264, 13, 0x0d599e32ced1ba78), (265, 13, 0x91ca874d706191e9),
    (266, 9, 0x436311cec6641c88), (267, 9, 0x896562b4d7f57cb0), (268, 9, 0xaf4666f3bd69e8a6),
    (269, 7, 0xc50033191827c73a), (270, 7, 0xfed38ce6f0cd1e16), (271, 7, 0xf64af177e28ea7a7),
    (272, 41, 0xb17e2f457122336d), (273, 41, 0xd1ebceed138d6934), (274, 41, 0x54df530054275ca3),
    (275, 41, 0x5edff6678d74c0ef), (276, 41, 0xa914176af5383002), (277, 41, 0x168761da4ab97f9b),
    (278, 41, 0x3d3f1066a9b01b01), (279, 41, 0xf000517390c92619), (280, 41, 0xe6b1c92f56e6b5e4),
    (281, 41, 0xc7fc7b4059a0dc55), (282, 41, 0xa0e1cb8e93cd3dfc), (283, 41, 0x349e014b250c221b),
    (284, 41, 0xd3b75802dc366baf), (285, 41, 0xfb1716d157907fde), (286, 41, 0x55d1ce666049d0bb),
    (287, 41, 0x4495a2890b3da591), (288, 41, 0x3c7411ec87916475), (289, 41, 0xd7e9d557fc4b5850),
    (290, 41, 0xc35fe2f67185386d), (291, 41, 0xffa92f37a6233514), (292, 41, 0xbb1c30097f3ad24b),
    (293, 41, 0xc027a3a27bf3ad5b), (294, 41, 0xf8c518687ae166ea), (295, 41, 0x968b0892ce0d968f),
    (296, 41, 0xace384e0a0d62b0d), (297, 41, 0x305ed4dd36ced319), (298, 41, 0x43bc61c6ae1966d4),
    (299, 41, 0xe6df037de5e5a3dd), (300, 41, 0xc9a8dccc5e4ec5ec), (301, 41, 0xa07f86daf315aba3),
    (302, 41, 0x19b2944bb10ea9db), (303, 41, 0x893d5afbb29f408e), (304, 41, 0x6e9f02b53c558447),
    (305, 41, 0x121fe9e7daeaa5ad), (306, 41, 0x83eeb7c041924f25), (307, 41, 0x698df471880cf9c8),
    (309, 18, 0x0c8b750917d3148c), (310, 12, 0xcc06659265664b0f), (311, 9, 0x965f7f1b3ac56625),
    (312, 18, 0xab2b5a518fe8c19f), (313, 14, 0xfbbfbc809e8db0bf), (314, 12, 0xc9fb7fe5eee25258),
    (315, 19, 0xde0dc14e0697746e), (316, 15, 0xf87285dae538a056), (317, 13, 0xcabb194849f6c6dc),
    (318, 21, 0x128bf6f201badf44), (319, 17, 0xbfe8e01f600b495c), (320, 15, 0xe811093eeb8f61a8),
    (321, 18, 0xa36d312bf755d14c), (322, 12, 0x3bf6bbad3d108c97), (323, 9, 0xb8b27f902d22f6c4),
    (324, 18, 0xc4f417f0cc8879cb), (325, 13, 0x4b4d6f63bb961658), (326, 11, 0x5f3b057b936ded5a),
    (327, 20, 0x4f7b79e4a0235075), (328, 16, 0x6e905325a6181459), (329, 14, 0x2b1d3816426a0a81),
    (330, 22, 0x9e63b2c991c3df48), (331, 18, 0xb9e5fad908354232), (332, 16, 0x8520a675b979bcaa),
    (334, 156, 0x809f4f12adb58345), (336, 1788, 0x0a7fe7e53e1a4673), (338, 916, 0xe0932911e2dbaabf),
    (340, 112, 0xb016804a72b78935), (342, 647, 0x2d0b2169364e0bd4), (344, 96, 0x904286d0e6bddfcb),
    (346, 304, 0xcd1a2bc63e489144), (348, 861, 0x38d311b397460014), (350, 340, 0xe2c2a9ff236f2976),
    (352, 355, 0x487b5916ea63f7ae), (354, 790, 0xfc5eccad7d6013f5), (356, 398, 0xc2050729f589379f),
    (358, 365, 0x5e93f418555dbfc8), (360, 348, 0x286f13afbe45fa72), (362, 380, 0xfee7d5ea079660e2),
    (364, 2267, 0x535a43765dddcf45), (366, 212, 0xf64625c40d27d2ad), (398, 24, 0x9a3ded13c04d5cb4),
    (399, 35, 0x66099e5a14044cb9), (402, 657, 0x5ec93c5e5fd0813f), (405, 16, 0xaf89f9d3ed840cf2),
    (406, 40, 0x5d155aa50188d760), (407, 40, 0xc0396f40e169b411), (409, 11, 0x4b00ac8f2182dce8),
    (410, 27, 0x1b4f745cd45b4444), (411, 27, 0x66fecd036d49c324), (413, 8, 0x58f06896cbe37d64),
    (414, 20, 0x9db57584a4e84eff), (415, 20, 0x5e64d9246f96eb83), (417, 9, 0x84e944cf21e932f3),
    (418, 32, 0x05c7e3df0c9d5318), (419, 7, 0x7050159973924508), (420, 32, 0xeb212db1e187719e),
    (421, 6, 0x8ab798c92f291cda), (422, 32, 0x82ce3807b96453d5), (423, 448, 0xe21aadde15e3ab1d),
    (424, 43, 0x0f80cf154f673714), (425, 43, 0xb08b1bf28368ce30), (426, 43, 0xb08b1bf28368ce30),
    (427, 43, 0xc477e6a55ca47d20), (428, 43, 0xc477e6a55ca47d20), (429, 796, 0xf36caca51f3a4081),
    (430, 20, 0x6833a042869bc578), (431, 18, 0x62af79117170ca56), (432, 22, 0xe922d49a7b376357),
    (433, 20, 0x88e2ab8b73d4784c), (434, 18, 0x9d749f7ddd55ee14), (435, 22, 0x41cac7d5111ce516),
    (436, 20, 0x237f2840ec15fb0a), (437, 18, 0xc7fce12f641b807e), (438, 22, 0xf4a1f2242d70c50b),
    (439, 20, 0x161a16a2bd969bdd), (440, 18, 0x8ece2fe90af4c33b), (441, 91, 0x88b17a024439a283),
    (442, 91, 0xe57d0928cf8eb35b), (443, 91, 0x6491eddc5e59751f), (444, 91, 0x7358f184d1a2752a),
    (445, 91, 0x4928c566a36b6900), (446, 91, 0x647764128eb7f14e), (447, 91, 0x921c489c21eb542a),
    (448, 91, 0x53f657dd1626509e), (449, 91, 0xbea89c0a44e07177), (450, 91, 0x45ee60394b85c33c),
    (451, 91, 0xd4ccffc73b0e3b7a), (452, 91, 0x3079fc708033d0f5), (454, 32, 0x42dc29166f5d3bcb),
    (455, 61, 0xcaf625dbf172f334), (456, 61, 0x752195d9c5fd2e20), (457, 6, 0x384cdd78710ccb0a),
    (458, 9, 0xc1c922d743d20f58), (459, 22, 0xff5839908bc9d3ee), (460, 61, 0x604b4460182321a9),
    (461, 61, 0x16693cb52d08c1d0), (462, 6, 0xb92760b651422eb0), (463, 9, 0x9229a5b851cb4abd),
    (464, 16, 0xf6758d3b5fd83e77), (465, 61, 0x890cb06db2cf113c), (466, 61, 0x208084c4491f60e3),
    (467, 6, 0x00b28a5f7006a32e), (468, 9, 0x3abc9fad11558ca0), (469, 32, 0x42dc29166f5d3bcb),
    (470, 61, 0xcaf625dbf172f334), (471, 61, 0x752195d9c5fd2e20), (472, 6, 0x384cdd78710ccb0a),
    (473, 9, 0xc1c922d743d20f58), (474, 22, 0xff5839908bc9d3ee), (475, 61, 0x604b4460182321a9),
    (476, 61, 0x16693cb52d08c1d0), (477, 6, 0xb92760b651422eb0), (478, 9, 0x9229a5b851cb4abd),
    (479, 16, 0xf6758d3b5fd83e77), (480, 61, 0x890cb06db2cf113c), (481, 61, 0x208084c4491f60e3),
    (482, 6, 0x00b28a5f7006a32e), (483, 9, 0x3abc9fad11558ca0), (485, 216, 0xaf9ba94d6a4d806c),
    (486, 240, 0xa0b4b591847b5341), (487, 1092, 0xf018426c9c9c8ec1), (488, 9, 0xc1c922d743d20f58),
    (489, 9, 0xc1c922d743d20f58), (490, 9, 0x9229a5b851cb4abd), (491, 9, 0x9229a5b851cb4abd),
    (492, 9, 0x3abc9fad11558ca0), (493, 9, 0x3abc9fad11558ca0), (494, 216, 0xaf9ba94d6a4d806c),
    (495, 240, 0xa0b4b591847b5341), (496, 1092, 0xf018426c9c9c8ec1), (497, 9, 0xc1c922d743d20f58),
    (498, 9, 0xc1c922d743d20f58), (499, 9, 0x9229a5b851cb4abd), (500, 9, 0x9229a5b851cb4abd),
    (501, 9, 0x3abc9fad11558ca0), (502, 9, 0x3abc9fad11558ca0), (509, 164, 0xe2c08fe08d36c1b7),
    (516, 124, 0xbdf383b6e35f7587), (523, 164, 0x71e2e8d9e611e2fb), (530, 164, 0x36c606a01350b24b),
    (537, 244, 0x6c959de4147b6c23), (544, 244, 0xe7dda3600d9c5931), (551, 244, 0x458f8ce105b6e993),
    (558, 244, 0x29b8f0d0172d709b), (565, 244, 0xac5199e0fc78f179), (572, 244, 0x3d94b8095a7a7ac7),
    (579, 164, 0x62d5d27792831537), (586, 164, 0x4e412974e38ed1d3), (593, 164, 0x1eb9d0c8f483aee5),
    (600, 738, 0x4ffc76b0bff350ed), (607, 1098, 0x976885117ad8d289), (614, 1098, 0x4bbcf1c40aecf46d),
];

/// b6: 16 printed cases, 5400 trace lines, from the trace of sha256
/// b395d852e5136b3f9efd07819627508fd9a7e23147cadb04a6c7cd545db8d98d
#[rustfmt::skip]
const B6_PUSHED: [(u32, u32, u64); 16] = [
    (509, 160, 0x82b8de99a26c4557), (516, 120, 0xaee2f9fa3f2d5cdf), (523, 160, 0xddf86754bbe5d1d3),
    (530, 160, 0x680f41b63126aafb), (537, 240, 0x1ff12bba08f59f0b), (544, 240, 0x8e6611641d9692a5),
    (551, 240, 0x57450c33a9224a69), (558, 240, 0x17e3ba61906bd3c7), (565, 240, 0x3eb03b8ad1a0fb8d),
    (572, 240, 0xfc15c586df2ea97b), (579, 160, 0xb97f4cccfdcb3a7b), (586, 160, 0xe5eb3c29824dbcb5),
    (593, 160, 0x89c60c27385dbb9d), (600, 720, 0x498fc56ab42dd6d9), (607, 1080, 0x608486576d7ee81d),
    (614, 1080, 0x467ebba1c5141495),
];

/// b21: 6 printed cases, 189012 trace lines, from the trace of sha256
/// ddd1b35f45d225a1c81163f1208cf76691535178ea37a6dd87eceff22559e254
#[rustfmt::skip]
const B21_PUSHED: [(u32, u32, u64); 6] = [
    (48, 75600, 0x7e02f60497f20a03), (52, 113400, 0xf004831cfd4fa3dc), (58, 3, 0x32a9fe7f1a9df42b),
    (59, 3, 0x78290aee675a9f01), (60, 3, 0x04a2fd261585ff77), (61, 3, 0x103f542b94253156),
];

/// b9: 48 printed cases, 5258 trace lines, from the trace of sha256
/// a4e25284d13960e0387be78ff79f2bfe929ae9409d83c1db21169ec053a071ca
#[rustfmt::skip]
const B9_SANDBOX: [(u32, u32, u64); 48] = [
    (2, 13, 0x5899f5716a9a37fc), (3, 13, 0x2ab4106d482f4a0d), (4, 13, 0xd8471d918fe79cc0),
    (5, 9, 0x6af083704832a1dd), (6, 9, 0x37a55bd8dc1cc015), (7, 9, 0xda448df133e9fbfa),
    (8, 7, 0x2268f10c81d6f035), (9, 7, 0x68c56a388af5007a), (10, 7, 0xd153a4228be6cf0f),
    (11, 41, 0x16d599235c1c7d1c), (12, 41, 0x5f80c544ea85ce54), (13, 41, 0x15831c6f2c1cb035),
    (14, 41, 0x2340820d540ee927), (15, 41, 0x48df880f1d8a9025), (16, 41, 0xf4068a0a56dd52aa),
    (17, 41, 0x124c25f768d4d18a), (18, 41, 0x7b3f71d36ad10df6), (19, 41, 0x62fc9e37c18ebfd6),
    (21, 21, 0x87d2c7a34e1f1997), (22, 21, 0x30bbeb738cf00c07), (23, 21, 0xb82132a1352dd041),
    (24, 623, 0xda80cca237747fca), (25, 41, 0x8523ee8d3712ba78), (26, 41, 0x2c3abbd990dde001),
    (27, 41, 0x83b695a033909a80), (29, 41, 0x1b5a0b977f68e664), (30, 41, 0xa60f3cd472ed83b6),
    (31, 41, 0x6176bd8d2810d654), (32, 41, 0x31a91dc448dab558), (33, 41, 0x5b3193943c66abe1),
    (34, 41, 0xd85f82d030c0e094), (35, 41, 0x9455cfb9ab09864d), (36, 41, 0x69d030d546dd482f),
    (37, 41, 0x8983133e57a26f0f), (39, 41, 0xdda57e245255dd4f), (40, 41, 0xb3b6344a434a59b0),
    (41, 41, 0xb0da720f0ac194d5), (42, 41, 0x7f58cd9f1fc60caf), (43, 18, 0x1fd50311bb00eac0),
    (45, 402, 0x0246e6fa8c9dadc6), (46, 275, 0x4cb78d4daa30a1a1), (47, 207, 0xea13364961172dd3),
    (48, 716, 0x544c7da7b8ca5ca3), (49, 322, 0xc2b5b305fa796356), (50, 241, 0x3eddaf45d1fc64cd),
    (51, 716, 0xe3f9c780ce03eb75), (52, 322, 0x19c3ef6fa32158fc), (53, 241, 0x9423e523b9bb7c6e),
];

#[test]
fn block_12_eased_meets_the_final_form_prototype() {
    check("b12", &b12(false).0, &B12_EASED);
}

/// One soldier's run with the wish held: placed at (x, z) with his feet at `feet` (standing, or falling), at the case's
/// speed (0 for a fall with no wish, on his own table), for at most `ticks` ticks, ended early when `stop` says so.
struct Held {
    at: (f32, f32, f32),
    falling: bool,
    wish: (f32, f32),
    speed: f32,
    ticks: usize,
}

fn held(
    runs: &mut Runs,
    statics: &StaticWorld,
    case: &Held,
    instant: bool,
    stop: &dyn Fn(&Walker) -> bool,
) {
    held_in(HEADROOM_FEET, runs, statics, case, instant, stop);
}

/// `held` under a headroom mode given (the game's, or his sandbox's test kept as a switch).
fn held_in(
    mode: HeadroomFeet,
    runs: &mut Runs,
    statics: &StaticWorld,
    case: &Held,
    instant: bool,
    stop: &dyn Fn(&Walker) -> bool,
) {
    let rules = if case.speed == 0.0 {
        his()
    } else {
        at_walk(case.speed)
    }
    .with_headroom_feet(mode);
    let (x, z, feet) = case.at;
    let placed = if case.falling {
        Walker::falling(&rules, x, z, feet)
    } else {
        Walker::standing(&rules, x, z, feet)
    };
    let mut s = runs.begin(placed, instant, case.wish, case.speed);
    for _ in 0..case.ticks {
        runs.tick(&mut s, statics, &rules, (case.wish, false), case.speed);
        if stop(&s) {
            break;
        }
    }
}

/// Block 9 (the final-form prototype's `block9`): the pull at the 0.55 m step, the pull layout (a 0.2 m deep step before
/// a 3 m wall), the set-back from beyond a ramp's high end, falls onto the slope, the 300 % ramp walked up, headroom and
/// the step from below, the window wall and the upper floor, and the walk-off catches (30 phases each).
fn b9(instant: bool, mode: HeadroomFeet) -> Runs {
    let mut runs = Runs::default();
    let world = world_of(&yard());
    let r = his().radius;
    let go = |at, wish, speed, ticks| Held {
        at,
        falling: false,
        wish,
        speed,
        ticks,
    };
    for speed in SPEEDS {
        for d in [1.2_f32, 1.13, 1.07] {
            held_in(
                mode,
                &mut runs,
                &world,
                &go((30.0 - r - d, -9.0, 0.0), (1.0, 0.0), speed, 60),
                instant,
                &|s| s.x() >= 31.0,
            );
        }
    }
    let pull = world_of(&[
        block([65.0, 0.0, -1.0], [65.2, 0.55, 1.0]),
        block([65.2, 0.0, -1.0], [66.0, 3.0, 1.0]),
    ]);
    for speed in SPEEDS {
        for d in [1.2_f32, 1.13, 1.07] {
            held_in(
                mode,
                &mut runs,
                &pull,
                &go((65.0 - r - d, 0.0, 0.0), (1.0, 0.0), speed, 40),
                instant,
                &|_| false,
            );
        }
    }
    let slopes = world_of(&[
        ramp([60.0, 0.0, 5.0], [69.0, 2.5, 9.0], 0, true),
        ramp([60.0, 0.0, 12.0], [61.0, 3.0, 14.0], 0, true),
    ]);
    for speed in SPEEDS {
        held_in(
            mode,
            &mut runs,
            &slopes,
            &go((70.2, 7.0, 0.0), (-1.0, 0.0), speed, 20),
            instant,
            &|_| false,
        );
    }
    for k in 0..21_u8 {
        let fall = Held {
            at: (64.5, 7.0, 8.0 + f32::from(k) * 0.4),
            falling: true,
            wish: (0.0, 0.0),
            speed: 0.0,
            ticks: 80,
        };
        held_in(mode, &mut runs, &slopes, &fall, instant, &Walker::grounded);
    }
    for speed in SPEEDS {
        held_in(
            mode,
            &mut runs,
            &slopes,
            &go((58.0, 13.0, 0.0), (1.0, 0.0), speed, 40),
            instant,
            &|s| s.x() >= 60.95,
        );
    }
    let headroom = world_of(&[
        block([70.0, 0.0, -5.0], [72.0, 0.55, -3.0]),
        block([69.8, 2.2, -5.0], [72.0, 2.5, -3.0]),
        block([74.0, 0.3, -5.0], [76.0, 0.5, -3.0]),
        block([65.0, 0.0, -1.0], [67.0, 0.55, 1.0]),
        block([66.0, 2.2, -1.0], [68.0, 2.5, 1.0]),
    ]);
    for speed in SPEEDS {
        for (x0, z0, end) in [
            (68.0_f32, -4.0_f32, 71.0_f32),
            (72.5, -4.0, 75.0),
            (63.0, 0.0, 69.0),
        ] {
            held_in(
                mode,
                &mut runs,
                &headroom,
                &go((x0, z0, 0.0), (1.0, 0.0), speed, 40),
                instant,
                &|s| s.x() >= end,
            );
        }
    }
    let window = world_of(&[
        block([50.0, 0.0, 0.0], [54.0, 3.0, 0.2]),
        block([54.0, 0.0, 0.0], [55.5, 0.9, 0.2]),
        block([54.0, 2.1, 0.0], [55.5, 3.0, 0.2]),
        block([55.5, 0.0, 0.0], [60.0, 3.0, 0.2]),
        block([60.0, 3.0, 2.0], [70.0, 3.2, 8.0]),
        block([64.0, 0.0, 4.0], [65.0, 1.5, 5.0]),
    ]);
    for speed in [6.3_f32, 9.576] {
        held_in(
            mode,
            &mut runs,
            &window,
            &go((51.0, 0.1, 3.0), (1.0, 0.0), speed, 40),
            instant,
            &|s| s.x() >= 58.0,
        );
        held_in(
            mode,
            &mut runs,
            &window,
            &go((61.0, 4.5, 3.2), (1.0, 0.0), speed, 40),
            instant,
            &|s| s.x() >= 68.0,
        );
    }
    let drop = Held {
        at: (54.75, 0.1, 3.6),
        falling: true,
        wish: (0.0, 0.0),
        speed: 0.0,
        ticks: 40,
    };
    held_in(mode, &mut runs, &window, &drop, instant, &Walker::grounded);
    for (x_top, z, y) in [
        (31.0_f32, -9.0_f32, 0.55_f32),
        (36.5, -2.5, 3.05),
        (31.5, -2.5, 2.9),
    ] {
        for speed in SPEEDS {
            for k in 0..30_u8 {
                let x = x_top + speed * DT * f32::from(k) / 30.0;
                let stop = |s: &Walker| s.grounded() && s.airborne_ticks > 0;
                held_in(
                    mode,
                    &mut runs,
                    &world,
                    &go((x, z, y), (1.0, 0.0), speed, 60),
                    instant,
                    &stop,
                );
            }
        }
    }
    runs
}

/// Block 5 (the final-form prototype's `block5`): the 0.55 and 0.56 m steps, the slow steps (walked on, or let go once
/// a step has fired), the ledges jumped at, the two ramps up and down, the roofs, the thin wall's 10,000 starts, and
/// walking off the platform and the step.
fn b5(instant: bool) -> Runs {
    let mut runs = Runs::default();
    let world = world_of(&yard());
    let r = his().radius;
    for (face, _) in [(30.0_f32, 0.55_f32), (34.0, 0.56)] {
        for speed in SPEEDS {
            for d in [1.2_f32, 1.13, 1.07] {
                let walk = Held {
                    at: (face - r - d, -9.0, 0.0),
                    falling: false,
                    wish: (1.0, 0.0),
                    speed,
                    ticks: 60,
                };
                held(&mut runs, &world, &walk, instant, &|s| s.x() >= face + 1.0);
            }
        }
    }
    for speed in [1.0_f32, 2.0, 6.3] {
        for d in [1.2_f32, 1.13, 1.07] {
            for stop in [false, true] {
                if !stop && speed == 6.3 {
                    continue;
                }
                let rules = at_walk(speed);
                let start = Walker::standing(&rules, 30.0 - r - d, -9.0, 0.0);
                let mut s = runs.begin(start, instant, (1.0, 0.0), speed);
                let mut stopped_at: Option<u16> = None;
                for t in 0..400_u16 {
                    let wish = if stopped_at.is_some() {
                        (0.0, 0.0)
                    } else {
                        (1.0, 0.0)
                    };
                    runs.tick(&mut s, &world, &rules, (wish, false), speed);
                    if stop && stopped_at.is_none() && s.steps > 0 {
                        stopped_at = Some(t);
                    }
                    if stopped_at.is_some_and(|t0| t >= t0 + 20) || (!stop && s.x() >= 31.0) {
                        break;
                    }
                }
            }
        }
    }
    for (face, _) in [(35.0_f32, 3.05_f32), (40.0, 3.1)] {
        for speed in SPEEDS {
            for d in [0.3_f32, 0.8, 1.2] {
                let rules = at_walk(speed);
                let start = Walker::standing(&rules, face - r - d, -2.5, 0.0);
                let mut s = runs.begin(start, instant, (1.0, 0.0), speed);
                for t in 0..90 {
                    runs.tick(&mut s, &world, &rules, ((1.0, 0.0), t == 0), speed);
                    if s.x() >= face + 1.2 {
                        break;
                    }
                }
            }
        }
    }
    for (z, top) in [(6.0_f32, 1.0_f32), (12.0, 1.5)] {
        for speed in SPEEDS {
            for x0 in [38.0_f32, 38.07, 38.13] {
                let up = Held {
                    at: (x0, z, 0.0),
                    falling: false,
                    wish: (1.0, 0.0),
                    speed,
                    ticks: 90,
                };
                held(&mut runs, &world, &up, instant, &|s| s.x() >= 47.0);
                let down = Held {
                    at: (47.0 + (x0 - 38.0), z, top),
                    falling: false,
                    wish: (-1.0, 0.0),
                    speed,
                    ticks: 90,
                };
                held(&mut runs, &world, &down, instant, &|s| s.x() <= 39.0);
            }
        }
    }
    for (x, face) in [(-9.0_f32, -8.0_f32), (-2.0, -7.4)] {
        for speed in SPEEDS {
            for d in [0.5_f32, 1.0, 1.5] {
                let rules = at_walk(speed);
                let start = Walker::standing(&rules, x, face - r - d, 0.0);
                let mut s = runs.begin(start, instant, (0.0, 1.0), speed);
                for t in 0..120 {
                    runs.tick(&mut s, &world, &rules, ((0.0, 1.0), t == 0), speed);
                    if s.z() >= face + 2.1 {
                        break;
                    }
                }
            }
        }
    }
    let mut seed = 0x9e37_79b9_u32;
    let mut next = move || {
        seed ^= seed << 13;
        seed ^= seed >> 17;
        seed ^= seed << 5;
        seed
    };
    for _ in 0..10_000 {
        let x = 29.0 + (next() % 600) as f32 / 1000.0;
        let z = 4.5 + (next() % 5000) as f32 / 1000.0;
        let side = (next() % 1000) as f32 / 1000.0 - 0.5;
        let length = (1.0 + side * side).sqrt();
        let wish = (1.0 / length, side / length);
        let thin = Held {
            at: (x, z, 0.0),
            falling: false,
            wish,
            speed: 13.27,
            ticks: 1,
        };
        held(&mut runs, &world, &thin, instant, &|_| false);
    }
    for (x0, z, y, edge) in [
        (47.0_f32, 6.0_f32, 1.0_f32, 49.0_f32),
        (31.0, -9.0, 0.55, 32.0),
    ] {
        for speed in SPEEDS {
            let off = Held {
                at: (x0, z, y),
                falling: false,
                wish: (1.0, 0.0),
                speed,
                ticks: 30,
            };
            held(&mut runs, &world, &off, instant, &|s| s.x() > edge + 1.5);
        }
    }
    runs
}

/// b9: 48 printed cases, 5200 trace lines, from the trace of sha256
/// d65b584db3881354f725f9501b3c252e6700ca383a541269c9c8514906e37615
#[rustfmt::skip]
const B9_EASED: [(u32, u32, u64); 48] = [
    (2, 13, 0x5899f5716a9a37fc), (3, 13, 0x2ab4106d482f4a0d), (4, 13, 0xd8471d918fe79cc0),
    (5, 9, 0x6af083704832a1dd), (6, 9, 0x37a55bd8dc1cc015), (7, 9, 0xda448df133e9fbfa),
    (8, 7, 0x2268f10c81d6f035), (9, 7, 0x68c56a388af5007a), (10, 7, 0xd153a4228be6cf0f),
    (11, 41, 0x16d599235c1c7d1c), (12, 41, 0x5f80c544ea85ce54), (13, 41, 0x15831c6f2c1cb035),
    (14, 41, 0x2340820d540ee927), (15, 41, 0x48df880f1d8a9025), (16, 41, 0xf4068a0a56dd52aa),
    (17, 41, 0x124c25f768d4d18a), (18, 41, 0x7b3f71d36ad10df6), (19, 41, 0x62fc9e37c18ebfd6),
    (21, 21, 0x87d2c7a34e1f1997), (22, 21, 0x30bbeb738cf00c07), (23, 21, 0xb82132a1352dd041),
    (24, 623, 0xda80cca237747fca), (25, 41, 0x8523ee8d3712ba78), (26, 41, 0x2c3abbd990dde001),
    (27, 41, 0x83b695a033909a80), (29, 41, 0x1b5a0b977f68e664), (30, 41, 0xa60f3cd472ed83b6),
    (31, 41, 0x6176bd8d2810d654), (32, 41, 0x31a91dc448dab558), (33, 41, 0x5b3193943c66abe1),
    (34, 41, 0xd85f82d030c0e094), (35, 41, 0x9455cfb9ab09864d), (36, 41, 0x69d030d546dd482f),
    (37, 41, 0x8983133e57a26f0f), (39, 35, 0x1d842d40cc965357), (40, 35, 0x07ab38633612b305),
    (41, 23, 0x9bcddbff36406261), (42, 23, 0xf772cc66b0b38e78), (43, 8, 0x1e13707b2da36c9e),
    (45, 402, 0x0246e6fa8c9dadc6), (46, 275, 0x4cb78d4daa30a1a1), (47, 207, 0xea13364961172dd3),
    (48, 716, 0x544c7da7b8ca5ca3), (49, 322, 0xc2b5b305fa796356), (50, 241, 0x3eddaf45d1fc64cd),
    (51, 716, 0xe3f9c780ce03eb75), (52, 322, 0x19c3ef6fa32158fc), (53, 241, 0x9423e523b9bb7c6e),
];

/// b5: 94 printed cases, 23806 trace lines, from the trace of sha256
/// 67ac4d9428ba3fed3cb71af9e6238ca312f004ea34dc854bc1fc15019e269626
#[rustfmt::skip]
const B5_EASED: [(u32, u32, u64); 94] = [
    (1, 13, 0x5899f5716a9a37fc), (2, 13, 0x2ab4106d482f4a0d), (3, 13, 0xd8471d918fe79cc0),
    (4, 9, 0x6af083704832a1dd), (5, 9, 0x37a55bd8dc1cc015), (6, 9, 0xda448df133e9fbfa),
    (7, 7, 0x2268f10c81d6f035), (8, 7, 0x68c56a388af5007a), (9, 7, 0xd153a4228be6cf0f),
    (10, 61, 0x6c894c5ec0265dda), (11, 61, 0x37b84a269b58dc82), (12, 61, 0x37afa32da09468ad),
    (13, 61, 0x8af5e2048bc5180e), (14, 61, 0xfe5da4018f5947b9), (15, 61, 0x3c8eff7497d19a57),
    (16, 61, 0x2ee136161f0b7911), (17, 61, 0x863f22ed7baf4201), (18, 61, 0x3a2ac7c12640daf2),
    (19, 73, 0x27e8ecc0df79d608), (20, 58, 0x5a630bf16156a4fb), (21, 70, 0x5aec164412211878),
    (22, 55, 0xe26be97290c734cf), (23, 69, 0x0f5f6eeb51328b17), (24, 54, 0x1c4c892008c042fc),
    (25, 37, 0x140515fb8df0e110), (26, 39, 0x0ae74c059336891d), (27, 36, 0x8dbc2fe20daab46c),
    (28, 38, 0xe5211e540555e801), (29, 36, 0x6dfa9de6942e7cb6), (30, 38, 0xd966c98ea2cbd7e2),
    (31, 27, 0x9841793a2fe6b385), (32, 27, 0xd9504daea9ae9094), (33, 27, 0xec15db0ee9edc9db),
    (34, 22, 0x22f50ea2dcc27fcd), (35, 22, 0xe5ca85de53aadc9c), (36, 22, 0x413ec52ab75c4aa4),
    (37, 20, 0x6833a042869bc578), (38, 20, 0xaa29481ffed3b0f3), (39, 20, 0xbc094eaffe0ef453),
    (40, 18, 0x62af79117170ca56), (41, 18, 0xa8a8b76f91c87dc5), (42, 18, 0xf802ec357e19a3cb),
    (43, 91, 0x40a18178f639ddc7), (44, 91, 0x222cc28500236e09), (45, 91, 0xca7391dc6afcbc01),
    (46, 91, 0xe57d0928cf8eb35b), (47, 91, 0x450f5e9e1d6e7cce), (48, 91, 0x279e19c4257f5447),
    (49, 91, 0x6491eddc5e59751f), (50, 91, 0xbde933254a285e53), (51, 91, 0x27e8cfeede2b0652),
    (52, 84, 0x2f7aa98040fbaf88), (53, 84, 0xe7159ecc94e6bb0b), (54, 84, 0xc7f38feb45646af0),
    (55, 57, 0xfd57b9c9bfe86129), (56, 56, 0xcb13ad71391f779f), (57, 56, 0x7f59bc89c43b4980),
    (58, 42, 0xe1281f7e80907fd7), (59, 42, 0x06bc30d96ff780df), (60, 42, 0x06b3f8bea359ec17),
    (61, 84, 0xe1c9941df1271da1), (62, 84, 0xc5299485fc473a49), (63, 84, 0xc0f3b4e9d39c4b8c),
    (64, 57, 0x233914e6be362dc6), (65, 56, 0x030d29ee28a61e4d), (66, 56, 0x1e9f2a5555f433bf),
    (67, 42, 0xd53dc135ad32ef7c), (68, 42, 0xfb4644dcbbd2f407), (69, 42, 0xf8754c5753375828),
    (70, 21, 0xc282a71c755a8c43), (71, 21, 0x71032eaf9d585282), (72, 20, 0x340364dc03938ff9),
    (73, 18, 0xb6e833fc41bc9646), (74, 18, 0xa19eaef877916218), (75, 18, 0x5439f926f6ac3a6f),
    (76, 16, 0x46341f8c67c959f1), (77, 16, 0x8f31f24909446cc0), (78, 16, 0xe16c31868f223dee),
    (79, 20, 0x70295671d8fc1bf5), (80, 20, 0xf2ddae1eaa9971d7), (81, 19, 0x9f730d4eba5f7afa),
    (82, 18, 0x15db498dd5f7b53f), (83, 18, 0xdf9dde35f0c52b19), (84, 18, 0x8cd5640af8badd2b),
    (85, 16, 0x58990f619e3264a5), (86, 16, 0x4cc69e67efbac9b7), (87, 16, 0xeb9d1b8ab3140f32),
    (88, 20000, 0xc86f5c6184780007), (89, 18, 0x48aad30ba0e53763), (90, 12, 0x4ea307ee49ab7a11),
    (91, 9, 0x29b81f773f296a46), (92, 13, 0xef05f7ae5b4d2066), (93, 9, 0x43cabcd764dc4cf8),
    (94, 7, 0xe8005009b7963967),
];

#[test]
fn block_9_eased_meets_the_final_form_prototype() {
    check("b9", &b9(false, HEADROOM_FEET).0, &B9_EASED);
}

#[test]
fn block_5_eased_meets_the_final_form_prototype() {
    check("b5", &b5(false).0, &B5_EASED);
}

#[test]
fn block_20_eased_meets_the_final_form_prototype() {
    check("b20", &b20(false).0, &B20_EASED);
}

#[test]
fn block_21_eased_meets_the_final_form_prototype() {
    let runs = b21(false);
    check("b21", &runs.0, &B21_EASED);
    check("b21, after each push", &runs.1, &B21_PUSHED);
}

#[test]
fn the_walk_route_eased_meets_the_final_form_prototype() {
    check("b21w", &b21w(false).0, &B21W_EASED);
}

#[test]
fn block_21_extra_eased_meets_the_final_form_prototype() {
    check("b21x", &b21x(false).0, &B21X_EASED);
}

#[test]
fn block_6_eased_meets_the_final_form_prototype() {
    let runs = b6(false);
    check("b6", &runs.0, &B6_EASED);
    check("b6, after each push", &runs.1, &B6_PUSHED);
}

/// Both ways stay tested (his answer HEADROOM-FEET (a), 2026-11-29): block 9 again under his sandbox's headroom test,
/// against the prototype's final form with only that switch turned back.
#[test]
fn block_9_eased_under_his_sandbox_s_headroom_test_meets_the_prototype() {
    check(
        "b9, his sandbox's headroom test",
        &b9(false, HeadroomFeet::SandboxTest).0,
        &B9_SANDBOX,
    );
}
