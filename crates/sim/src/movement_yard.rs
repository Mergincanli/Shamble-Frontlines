#![cfg(test)]
//! The movement's measured cases (rust-reviewer's 11.7 rows 6 to 20; its prototype's blocks 5, 6, 9 and 12, the
//! form blocks 10, 12, 13 and 19 measured, in `.checkpoints/cs4c-soldier/rr-body-proto-7.rs`), on his table
//! (`content/movement/soldier.json`: radius 0.4, height 1.8, foot 0.15, step 0.55 with 5 mm, walk 6.3) and the
//! prototype's yard and made maps. Each case drives his speed as the prototype's runs did: the speed across the map
//! set to the wish times the case's speed at each tick's start (so the easing holds it, and a wall's slide is undone
//! the next tick), the case's speed being his walk (6.3), his sprint (9.576) or 13.27. The easing group eases from
//! rest, as the game does, and so does every row run a second time by `the_rows_hold_from_rest` (his EASED (a)): the
//! outcomes are the same rules', but a number held only `from_rest()` is this code's own, with no prototype behind it,
//! unless its line names the rule it comes from. Every tick is stepped twice, once with the tree's candidates and once with every shape
//! (`Near::every`), and the two give the same bits (the advisor agent's ruling 2, condition 6): the proof that the
//! candidates and their re-query meet what a pass over the whole world meets. The pass rules and the counts are the
//! prototype's; its runs' outputs are in `.gate/rr19/out-b*-fpo.txt` (the landing crossing on, the push-out after
//! the sweep).

use std::cell::Cell;

use content::map::{Bounds, Form, MapDocument, Shape, Toward};

use crate::aim::AimCm;
use crate::body::{Near, QueryCounts};
use crate::collision::{MAX_SHAPES, Solid, StaticWorld};
use crate::fmath::{clamp_f32, max_f32};
use crate::movement::{Finder, Intent, step_soldier_by};
use crate::rules::{HeadroomFeet, Rules};
use crate::soldiers::{ALIVE, GROUNDED, OCCUPIED, Soldier};
use crate::vec::V3;

/// His movement table, as the repository's content holds it.
pub(crate) fn his() -> Rules {
    let text = include_str!("../../../content/movement/soldier.json");
    match content::bundle::load_file("movement/soldier.json", text.as_bytes()) {
        Ok(content::bundle::Document::Movement(movement)) => {
            Rules::take(&movement).expect("his table plays")
        }
        other => panic!("his movement table: {other:?}"),
    }
}

/// His table at another walk (the cases' 13.27 m/s), the sprint as it is.
pub(crate) fn at_walk(walk: f32) -> Rules {
    Rules { walk, ..his() }
}

/// The cases' three speeds: his walk, his sprint, and 13.27 m/s.
pub(crate) const SPEEDS: [f32; 3] = [6.3, 9.576, 13.27];

thread_local! {
    /// Whether this thread's walkers start at rest and ease, as the game does, and how many ticks did so with a wish.
    static FROM_REST: Cell<bool> = const { Cell::new(false) };
    static EASED: Cell<u32> = const { Cell::new(0) };
}

fn from_rest() -> bool {
    FROM_REST.get()
}

/// Before a step: his speed set to the wish times the case's speed, as the prototype's runs did; or left to ease.
fn drive(row: &mut Soldier, instant: bool, wish: (f32, f32), speed: f32) {
    if instant {
        row.velocity.x = wish.0 * speed;
        row.velocity.z = wish.1 * speed;
    } else if wish != (0.0, 0.0) {
        EASED.set(EASED.get() + 1);
    }
}

/// A box and a ramp (axis 0 for x, 2 for z; `up` toward that axis's high side), as the prototype writes them.
pub(crate) fn bx(min: [f32; 3], max: [f32; 3]) -> Form {
    let _ = (min, max);
    Form::Box
}

/// One shape of a made map, its corners as the prototype's f32 written as doubles.
#[derive(Clone, Copy)]
pub(crate) struct Block {
    pub min: [f32; 3],
    pub max: [f32; 3],
    pub form: Form,
}

pub(crate) const fn block(min: [f32; 3], max: [f32; 3]) -> Block {
    Block {
        min,
        max,
        form: Form::Box,
    }
}

pub(crate) const fn ramp(min: [f32; 3], max: [f32; 3], axis: usize, up: bool) -> Block {
    let rises_toward = match (axis, up) {
        (0, true) => Toward::PlusX,
        (0, false) => Toward::MinusX,
        (_, true) => Toward::PlusZ,
        (_, false) => Toward::MinusZ,
    };
    Block {
        min,
        max,
        form: Form::Ramp { rises_toward },
    }
}

/// A made map of these blocks, ranked as written (ids s000, s001, ...: the static world ranks shapes by id), inside
/// bounds wide enough that no side or top takes part.
pub(crate) fn world_of(blocks: &[Block]) -> StaticWorld {
    let shapes = blocks
        .iter()
        .enumerate()
        .map(|(at, b)| Shape {
            id: format!("s{at:03}"),
            min: b.min.map(f64::from),
            max: b.max.map(f64::from),
            form: b.form,
        })
        .collect();
    let map = MapDocument {
        id: "yard".to_owned(),
        bounds: Bounds {
            min: [-200.0, 0.0, -200.0],
            max: [200.0, 60.0, 200.0],
        },
        spawns: Vec::new(),
        shapes,
        regions: Vec::new(),
    };
    StaticWorld::build(&map).expect("the made map builds")
}

/// The prototype's yard (rr-body-proto-7.rs:41-62): the two houses with their roofs, a low box, the 0.55 and 0.56 m
/// steps, the 2.9, 3.05 and 3.1 m ledges, a thin wall, and the 25 % and 50 % ramps onto their platforms.
pub(crate) fn yard() -> Vec<Block> {
    vec![
        block([-12.0, 0.0, -8.0], [-5.9, 2.6, -3.6]),
        ramp([-12.0, 2.6, -8.0], [-5.9, 4.7, -5.8], 2, true),
        ramp([-12.0, 2.6, -5.8], [-5.9, 4.7, -3.6], 2, false),
        block([-4.4, 0.0, -7.4], [0.2, 2.6, -3.6]),
        ramp([-4.4, 2.6, -7.4], [0.2, 4.3, -5.5], 2, true),
        ramp([-4.4, 2.6, -5.5], [0.2, 4.3, -3.6], 2, false),
        block([-6.0, 0.0, 3.0], [-2.9, 1.0, 3.45]),
        block([30.0, 0.0, -10.0], [32.0, 0.55, -8.0]),
        block([34.0, 0.0, -10.0], [36.0, 0.56, -8.0]),
        block([30.0, 0.0, -4.0], [33.0, 2.9, -1.0]),
        block([35.0, 0.0, -4.0], [38.0, 3.05, -1.0]),
        block([40.0, 0.0, -4.0], [43.0, 3.1, -1.0]),
        block([30.0, 0.0, 4.0], [30.2, 2.5, 10.0]),
        ramp([41.0, 0.0, 4.0], [45.0, 1.0, 8.0], 0, true),
        block([45.0, 0.0, 4.0], [49.0, 1.0, 8.0]),
        ramp([42.0, 0.0, 10.0], [45.0, 1.5, 14.0], 0, true),
        block([45.0, 0.0, 10.0], [49.0, 1.5, 14.0]),
    ]
}

/// The prototype's made map for the ceilings and the high drop (:64-72).
pub(crate) fn ceiling_map() -> Vec<Block> {
    vec![
        block([55.0, 2.0, -1.0], [57.0, 2.3, 1.0]),
        block([60.0, 1.7, -1.0], [62.0, 2.0, 1.0]),
        block([65.0, 0.0, -1.0], [67.0, 0.55, 1.0]),
        block([66.0, 2.2, -1.0], [68.0, 2.5, 1.0]),
        block([55.0, 0.0, 5.0], [57.0, 2.0, 7.0]),
    ]
}

/// Every shape, never asked again: the control's finder.
pub(crate) fn every<'w>(
    statics: &'w StaticWorld,
    found: &'w mut [u32; MAX_SHAPES],
    _: (f32, f32),
    _: f32,
    _: &mut QueryCounts,
) -> Near<'w> {
    Near::every(statics, found)
}

pub(crate) fn tree<'w>(
    statics: &'w StaticWorld,
    found: &'w mut [u32; MAX_SHAPES],
    centre: (f32, f32),
    reach: f32,
    counts: &mut QueryCounts,
) -> Near<'w> {
    Near::around(statics, found, centre, reach, counts)
}

/// A row's every field by its bits, to compare two steps.
pub(crate) fn row_bits(row: &Soldier) -> Vec<u64> {
    let mut out = vec![
        u64::from(row.generation),
        u64::from(row.flags),
        u64::from(row.team),
        row.stamina,
    ];
    let floats = [
        row.position.x,
        row.position.y,
        row.position.z,
        row.velocity.x,
        row.velocity.y,
        row.velocity.z,
        row.facing[0],
        row.facing[1],
        row.pull[0],
        row.pull[1],
    ];
    out.extend(floats.iter().map(|v| u64::from(v.to_bits())));
    out
}

/// A height of a block at (x, z), held into its footprint (a second implementation of body.rs's, for the checks).
pub(crate) fn height_at(b: &Solid, x: f32, z: f32) -> f32 {
    match b.form {
        Form::Box => b.max[1],
        Form::Ramp { rises_toward } => {
            let (axis, up) = match rises_toward {
                Toward::PlusX => (0, true),
                Toward::MinusX => (0, false),
                Toward::PlusZ => (2, true),
                Toward::MinusZ => (2, false),
            };
            let p = if axis == 0 {
                clamp_f32(x, b.min[0], b.max[0])
            } else {
                clamp_f32(z, b.min[2], b.max[2])
            };
            let length = b.max[axis] - b.min[axis];
            let share = if up {
                (p - b.min[axis]) / length
            } else {
                (b.max[axis] - p) / length
            };
            b.min[1] + (b.max[1] - b.min[1]) * share
        }
    }
}

fn nearest(b: &Solid, x: f32, z: f32) -> (f32, f32) {
    (
        clamp_f32(x, b.min[0], b.max[0]),
        clamp_f32(z, b.min[2], b.max[2]),
    )
}

fn distance_sq(b: &Solid, x: f32, z: f32) -> f32 {
    let (nx, nz) = nearest(b, x, z);
    (x - nx) * (x - nx) + (z - nz) * (z - nz)
}

/// Whether he is inside a solid (the prototype's `embedded`, :494-504): his centre inside a footprint below its
/// height there, or his circle (less 1 mm) into a face higher than the step.
pub(crate) fn inside(statics: &StaticWorld, rules: &Rules, row: &Soldier) -> bool {
    let (x, y, z) = (row.position.x, row.position.y, row.position.z);
    statics.solids().iter().any(|b| {
        if b.min[1] >= y + rules.height {
            return false;
        }
        let within = x > b.min[0] + 1e-4
            && x < b.max[0] - 1e-4
            && z > b.min[2] + 1e-4
            && z < b.max[2] - 1e-4;
        if within && y < height_at(b, x, z) - 1e-3 && y + rules.height > b.min[1] {
            return true;
        }
        let (nx, nz) = nearest(b, x, z);
        let top = height_at(b, nx, nz);
        let reach = rules.radius - 1e-3;
        top > y + rules.step_up + rules.step_allowance
            && distance_sq(b, x, z) < reach * reach
            && y < top
    })
}

/// One soldier through the cases, with the prototype's tallies of what he did.
pub(crate) struct Walker {
    pub row: Soldier,
    /// Falls that began while he stood, without a jump; ticks that ended in the air; landings back at the height he
    /// fell from (a flicker); step-ups (a tick that rose him onto a top while he ends it standing).
    pub falls_unjumped: u32,
    pub airborne_ticks: u32,
    pub flickers: u32,
    pub steps: u32,
    /// Where his first fall without a jump began, and the height it began at.
    pub fall_at: Option<(f32, f32)>,
    fall_from: Option<f32>,
    /// The largest rise in one tick that ended with him standing.
    pub max_rise: f32,
    /// How far his feet stood above a ramp's slope with his centre over it: anywhere on it (the seams included), and
    /// on its open slope (more than his radius from its ends) only (the prototype's `max_float` and `open_float`).
    pub max_float: f32,
    pub open_float: f32,
    /// Whether to drive his speed as the prototype's runs did (else he eases).
    pub instant: bool,
    pub counts: QueryCounts,
}

impl Walker {
    /// Standing at rest at (x, z) with his feet at y, stamina full, no aim.
    pub(crate) fn standing(rules: &Rules, x: f32, z: f32, y: f32) -> Self {
        Self {
            row: Soldier {
                generation: 1,
                flags: OCCUPIED | ALIVE | GROUNDED,
                team: 0,
                position: V3::new(x, y, z),
                velocity: V3::new(0.0, 0.0, 0.0),
                stamina: rules.stamina_full,
                facing: [1.0, 0.0],
                held_move: [0, 0],
                aim_cm: AimCm::NONE,
                pull: [0.0, 0.0],
                weapon: crate::weapon::Weapon::NONE,
                health: rules.dummy_health,
            },
            falls_unjumped: 0,
            airborne_ticks: 0,
            flickers: 0,
            steps: 0,
            fall_at: None,
            fall_from: None,
            max_rise: 0.0,
            max_float: 0.0,
            open_float: 0.0,
            instant: !from_rest(),
            counts: QueryCounts::default(),
        }
    }

    /// In the air at rest at (x, z) with his feet at y.
    pub(crate) fn falling(rules: &Rules, x: f32, z: f32, y: f32) -> Self {
        let mut walker = Self::standing(rules, x, z, y);
        walker.row.flags &= !GROUNDED;
        walker
    }

    pub(crate) fn grounded(&self) -> bool {
        self.row.flags & GROUNDED != 0
    }

    pub(crate) fn x(&self) -> f32 {
        self.row.position.x
    }

    pub(crate) fn y(&self) -> f32 {
        self.row.position.y
    }

    pub(crate) fn z(&self) -> f32 {
        self.row.position.z
    }

    /// One tick: his speed set as the prototype's runs set it (when `instant`), then the step with the tree's
    /// candidates and, on a copy, with every shape; the two must give the same bits.
    pub(crate) fn tick(
        &mut self,
        statics: &StaticWorld,
        rules: &Rules,
        wish: (f32, f32),
        jump: bool,
    ) {
        drive(&mut self.row, self.instant, wish, rules.walk);
        let (before, grounded_before) = (self.row, self.grounded());
        let intent = Intent {
            wish,
            sprint: false,
            jump,
            aim: false,
        };
        let mut control = self.row;
        let mut found = [0; MAX_SHAPES];
        let mut found_all = [0; MAX_SHAPES];
        let mut ignored = QueryCounts::default();
        step_soldier_by(
            tree as Finder,
            rules,
            statics,
            &mut self.counts,
            &mut found,
            &mut self.row,
            intent,
        );
        step_soldier_by(
            every as Finder,
            rules,
            statics,
            &mut ignored,
            &mut found_all,
            &mut control,
            intent,
        );
        assert_eq!(
            row_bits(&self.row),
            row_bits(&control),
            "the tree's candidates and every shape part ways: from {before:?}"
        );
        let jumped = jump && grounded_before;
        if grounded_before && !self.grounded() && !jumped {
            self.falls_unjumped += 1;
            if self.fall_at.is_none() {
                self.fall_at = Some((self.x(), self.z()));
            }
            self.fall_from = Some(before.position.y);
        }
        if !self.grounded() {
            self.airborne_ticks += 1;
        } else {
            let rise = self.y() - before.position.y;
            if rise > 1e-6 && rise <= rules.step_up + rules.step_allowance && grounded_before {
                self.steps += 1;
            }
            self.max_rise = max_f32(self.max_rise, rise);
            if let Some(from) = self.fall_from.take()
                && (self.y() - from).abs() < 1e-3
            {
                self.flickers += 1;
            }
            let (x, y, z) = (self.x(), self.y(), self.z());
            for b in statics.solids() {
                let Form::Ramp { rises_toward } = b.form else {
                    continue;
                };
                if x < b.min[0] || x > b.max[0] || z < b.min[2] || z > b.max[2] {
                    continue;
                }
                let float = y - height_at(b, x, z);
                self.max_float = max_f32(self.max_float, float);
                let (along, axis) = match rises_toward {
                    Toward::PlusX | Toward::MinusX => (x, 0),
                    Toward::PlusZ | Toward::MinusZ => (z, 2),
                };
                if along > b.min[axis] + rules.radius && along < b.max[axis] - rules.radius {
                    self.open_float = max_f32(self.open_float, float);
                }
            }
        }
    }
}

/// The yard's walls stop him, its steps lift him, its ledges catch a jump or refuse it, its ramps take him up and
/// down, its roofs are gained, the thin wall is never crossed, and he falls off an edge once his foot leaves it (row
/// 6; the prototype's block 5, its 69 cases and the thin wall's 10,000).
#[test]
fn the_yard_s_steps_ledges_ramps_roofs_thin_wall_and_edges() {
    let statics = world_of(&yard());
    let mut passed = 0;
    // The 0.55 m step is gained and the 0.56 m one stops him (PM-0004-30), from three starts at three speeds.
    for (face, top) in [(30.0_f32, 0.55_f32), (34.0, 0.56)] {
        for speed in SPEEDS {
            let rules = at_walk(speed);
            for d in [1.2_f32, 1.13, 1.07] {
                let mut s = Walker::standing(&rules, face - rules.radius - d, -9.0, 0.0);
                let mut on_top = None;
                for _ in 0..60 {
                    s.tick(&statics, &rules, (1.0, 0.0), false);
                    if on_top.is_none() && s.x() >= face + 1.0 {
                        on_top = Some((s.y(), s.grounded()));
                        break;
                    }
                }
                let pass = s.falls_unjumped == 0
                    && if top < 0.555 {
                        on_top == Some((top, true))
                    } else {
                        on_top.is_none() && s.y() == 0.0 && s.x() <= face - rules.radius + 1e-4
                    };
                assert!(
                    pass,
                    "step {top} at {speed} from {d}: x {} feet {}",
                    s.x(),
                    s.y()
                );
                passed += 1;
            }
        }
    }
    // Slow walks onto the 0.55 m step, walking on or stopping at the touch.
    for speed in [1.0_f32, 2.0, 6.3] {
        let rules = at_walk(speed);
        for d in [1.2_f32, 1.13, 1.07] {
            for stop in [false, true] {
                if !stop && speed == 6.3 {
                    continue;
                }
                let mut s = Walker::standing(&rules, 30.0 - rules.radius - d, -9.0, 0.0);
                let mut stopped_at = None;
                for t in 0..400 {
                    let wish = if stopped_at.is_some() {
                        (0.0, 0.0)
                    } else {
                        (1.0, 0.0)
                    };
                    s.tick(&statics, &rules, wish, false);
                    if stop && stopped_at.is_none() && s.steps > 0 {
                        stopped_at = Some(t);
                    }
                    if let Some(t0) = stopped_at
                        && t >= t0 + 20
                    {
                        break;
                    }
                    if !stop && s.x() >= 31.0 {
                        break;
                    }
                }
                let pass = s.y() == 0.55 && s.grounded() && s.falls_unjumped == 0;
                assert!(
                    pass,
                    "slow step at {speed} from {d}, stop {stop}: x {} feet {}",
                    s.x(),
                    s.y()
                );
                passed += 1;
            }
        }
    }
    // The 3.05 m ledge catches a running jump and the 3.10 m one refuses it (PM-0004-59: his reach is 3.071 m).
    for (face, top) in [(35.0_f32, 3.05_f32), (40.0, 3.1)] {
        for speed in SPEEDS {
            let rules = at_walk(speed);
            for d in [0.3_f32, 0.8, 1.2] {
                let mut s = Walker::standing(&rules, face - rules.radius - d, -2.5, 0.0);
                let mut first_top = None;
                for t in 0..90 {
                    s.tick(&statics, &rules, (1.0, 0.0), t == 0);
                    if first_top.is_none() && s.grounded() && s.y() == top {
                        first_top = Some(t);
                    }
                    if s.x() >= face + 1.2 {
                        break;
                    }
                }
                let caught = s.y() == top && s.grounded();
                let pass = s.falls_unjumped == 0
                    && if top < 3.076 {
                        caught
                    } else {
                        !caught && first_top.is_none()
                    };
                assert!(
                    pass,
                    "ledge {top} at {speed} jump {d} m out: feet {} x {}",
                    s.y(),
                    s.x()
                );
                passed += 1;
            }
        }
    }
    // Up both ramps onto their platforms and back down to the ground.
    for (z, top) in [(6.0_f32, 1.0_f32), (12.0, 1.5)] {
        for speed in SPEEDS {
            let rules = at_walk(speed);
            for x0 in [38.0_f32, 38.07, 38.13] {
                let mut s = Walker::standing(&rules, x0, z, 0.0);
                for _ in 0..90 {
                    s.tick(&statics, &rules, (1.0, 0.0), false);
                    if s.x() >= 47.0 {
                        break;
                    }
                }
                assert!(
                    s.y() == top && s.grounded(),
                    "up the ramp at {speed} from {x0}: feet {}",
                    s.y()
                );
                // Row 14 (G4, the slope head): on the open slope his feet are on it, and at the seam onto the
                // platform (x 45) they rise at most 0.0175 m (25 %) and 0.035 m (50 %), the prototype's own figures;
                // from rest, at most the slope times his foot's radius: the platform is under his foot no sooner.
                assert!(
                    s.open_float <= 1e-6,
                    "up the ramp at {speed} from {x0}: open {}",
                    s.open_float
                );
                let slope = if top == 1.0 { 0.25 } else { 0.5 };
                let seam = slope * if from_rest() { rules.foot_radius } else { 0.07 };
                assert!(
                    s.max_float <= seam + 1e-4,
                    "up the ramp at {speed} from {x0}: seam {}",
                    s.max_float
                );
                let mut d = Walker::standing(&rules, 47.0 + (x0 - 38.0), z, top);
                for _ in 0..90 {
                    d.tick(&statics, &rules, (-1.0, 0.0), false);
                    if d.x() <= 39.0 {
                        break;
                    }
                }
                assert!(
                    d.y() == 0.0 && d.grounded(),
                    "down the ramp at {speed} from {x0}: feet {}",
                    d.y()
                );
                passed += 1;
            }
        }
    }
    // The roofs: a running jump at a house's wall gains its 2.6 m edge and walks up its roof to the ridge.
    for (x, face, ridge) in [(-9.0_f32, -8.0_f32, 4.7_f32), (-2.0, -7.4, 4.3)] {
        for speed in SPEEDS {
            let rules = at_walk(speed);
            for d in [0.5_f32, 1.0, 1.5] {
                let mut s = Walker::standing(&rules, x, face - rules.radius - d, 0.0);
                let (mut highest, mut gained) = (0.0_f32, false);
                for t in 0..120 {
                    s.tick(&statics, &rules, (0.0, 1.0), t == 0);
                    gained |= s.grounded() && s.y() >= 2.6;
                    if s.grounded() {
                        highest = max_f32(highest, s.y());
                    }
                    if s.z() >= face + 2.1 {
                        break;
                    }
                }
                assert!(
                    gained && s.falls_unjumped == 0,
                    "roof at {speed} jump {d} m out"
                );
                // From rest a tick may end on either side of the ridge, one of the two within half a step of it (the
                // roofs rise less than they run).
                let half_step = speed * crate::movement::DT / 2.0;
                let short = if from_rest() { half_step } else { 1e-3 };
                assert!(
                    (-short..1e-3).contains(&(highest - ridge)),
                    "roof at {speed} jump {d} m out: highest {highest}"
                );
                passed += 1;
            }
        }
    }
    // The prototype's 69 cases with a pass rule, and its 18 roof runs (printed there as "edge gained true").
    assert_eq!(passed, 69 + 18);
    // The thin wall (0.2 m) at 13.27 m/s: of 10,000 seeded starts and headings, none ends past its mid-plane. From rest
    // the first tick is a short one, so he gets six: 1.9 m in the open, past the wall from every start, and only a run
    // that ends beside the wall is judged (a few walk round its end by then).
    let rules = at_walk(13.27);
    let ticks = if from_rest() { 6 } else { 1 };
    let (mut seed, mut through, mut beside) = (0x9e37_79b9_u32, 0, 0);
    for _ in 0..10_000 {
        let mut next = || {
            seed ^= seed << 13;
            seed ^= seed >> 17;
            seed ^= seed << 5;
            seed
        };
        let x = 29.0 + (next() % 600) as f32 / 1000.0;
        let z = 4.5 + (next() % 5000) as f32 / 1000.0;
        let side = (next() % 1000) as f32 / 1000.0 - 0.5;
        let length = (1.0 + side * side).sqrt();
        let mut s = Walker::standing(&rules, x, z, 0.0);
        for _ in 0..ticks {
            s.tick(&statics, &rules, (1.0 / length, side / length), false);
        }
        if (4.0..=10.0).contains(&s.z()) {
            beside += 1;
            through += i32::from(s.x() > 30.1);
        }
    }
    assert_eq!(through, 0);
    assert!(beside > 9_000, "beside the wall: {beside}");
    // Walking off the 1.0 m platform and the 0.55 m step: he falls once his foot circle has left the edge (his centre
    // past it by more than the foot's radius), never sooner.
    for (x0, z, y, edge) in [
        (47.0_f32, 6.0_f32, 1.0_f32, 49.0_f32),
        (31.0, -9.0, 0.55, 32.0),
    ] {
        for speed in SPEEDS {
            let rules = at_walk(speed);
            let mut s = Walker::standing(&rules, x0, z, y);
            for _ in 0..30 {
                s.tick(&statics, &rules, (1.0, 0.0), false);
                if s.x() > edge + 1.5 {
                    break;
                }
            }
            let (at, _) = s.fall_at.expect("he falls off the edge");
            assert!(
                at - edge > rules.foot_radius,
                "off the edge at {speed}: {}",
                at - edge
            );
        }
    }
}

/// Test 7: he starts on push-out's own spot before the 3.10 m ledge's x 40 face (40 - 0.4) and walks into it for 30
/// ticks: right after each sweep, before the wall pass, his circle is 0 m into the wall, and he ends on that spot to
/// the bit (rust-reviewer's block 12, first-sweep bug 1).
#[test]
fn a_start_on_a_face_stays_on_it_to_the_bit() {
    let statics = world_of(&[block([40.0, 0.0, -4.0], [43.0, 3.1, -1.0])]);
    for speed in SPEEDS {
        let rules = at_walk(speed);
        let spot = 40.0_f32 - rules.radius;
        let mut s = Walker::standing(&rules, spot, -2.5, 0.0);
        for _ in 0..30 {
            // The sweep alone, from where he stands, as the step runs it.
            let mut found = [0; MAX_SHAPES];
            let mut counts = QueryCounts::default();
            let near = Near::around(&statics, &mut found, (s.x(), s.z()), 2.0, &mut counts);
            let mut speed_now = (speed, 0.0);
            let moved = crate::movement::DT * speed;
            let (x, _) = crate::body::sweep_circle(
                &near,
                &rules,
                &mut counts,
                (s.x(), s.z()),
                (moved, 0.0),
                s.y(),
                Some(&mut speed_now),
            );
            assert!(
                x <= spot,
                "{speed}: {x} past the face's spot after the sweep"
            );
            s.tick(&statics, &rules, (1.0, 0.0), false);
            assert_eq!(s.x().to_bits(), spot.to_bits(), "{speed}");
        }
    }
}

/// Test 8: a raised ramp of 25 % on a 2.6 m block (its low end at the block's edge): a running jump from 0.5, 1.0
/// and 1.5 m out gains the edge and walks up the ramp, at all three speeds, 9 of 9 (rust-reviewer's block 12,
/// first-sweep bug 2: the ramp swept at its low end stopped him at the edge).
#[test]
fn a_raised_ramp_s_low_end_is_gained_from_a_jump() {
    let statics = world_of(&[
        block([70.0, 0.0, -10.0], [76.0, 2.6, -4.0]),
        ramp([70.0, 2.6, -10.0], [76.0, 3.6, -6.0], 2, true),
    ]);
    let mut gained_all = 0;
    for speed in SPEEDS {
        let rules = at_walk(speed);
        for d in [0.5_f32, 1.0, 1.5] {
            let mut s = Walker::standing(&rules, 73.0, -10.0 - rules.radius - d, 0.0);
            let (mut gained, mut inside_ticks) = (false, 0);
            for t in 0..60 {
                s.tick(&statics, &rules, (0.0, 1.0), t == 0);
                inside_ticks += u32::from(inside(&statics, &rules, &s.row));
                gained |= s.grounded() && s.y() >= 2.6;
                if s.z() >= -6.5 {
                    break;
                }
            }
            assert!(
                gained && inside_ticks == 0,
                "{speed} from {d}: inside {inside_ticks}"
            );
            gained_all += 1;
        }
    }
    assert_eq!(gained_all, 9);
    let _ = (bx([0.0; 3], [0.0; 3]), HeadroomFeet::SandboxTest);
}

/// b21D on the prototype's drive (`rr21/out-fa-b21.txt`, copied by `ramp-head-c5.py`): the ramp's length (1 m: 300 %;
/// 1.5 m: 200 %), the speed, whether he stood at each tick's end, and each tick's x and feet by bits until he is past
/// x 62.
#[rustfmt::skip]
const RAMP_HEAD: [(f32, f32, &str, &[[u32; 2]]); 6] = [
    (1.0, 6.3, "11111111111111111111", &[
        [0x4268d70a, 0x00000000], [0x4269ae14, 0x00000000], [0x426a851e, 0x00000000], [0x426b5c28, 0x00000000], [0x426c3332, 0x00000000],
        [0x426d0a3c, 0x00000000], [0x426de146, 0x00000000], [0x426eb850, 0x00000000], [0x426f8f5a, 0x00000000], [0x42706664, 0x3e999600],
        [0x42712220, 0x3f599800], [0x4271dddc, 0x3fb33280], [0x42729998, 0x3ff99900], [0x42735554, 0x401fffc0], [0x42742c5e, 0x40400000],
        [0x42750368, 0x40400000], [0x4275da72, 0x40400000], [0x4276b17c, 0x40400000], [0x42778886, 0x40400000], [0x42785f90, 0x40400000],
    ]),
    (1.0, 9.576, "111111111111111", &[
        [0x426946dc, 0x00000000], [0x426a8db8, 0x00000000], [0x426bd494, 0x00000000], [0x426d1b70, 0x00000000], [0x426e624c, 0x00000000],
        [0x426fa928, 0x00000000], [0x4270bbbc, 0x3f0ccd00], [0x42717778, 0x3f8ccd00], [0x42723334, 0x3fd33380], [0x4272eef0, 0x400ccd00],
        [0x4273aaac, 0x40400000], [0x4274f188, 0x40400000], [0x42763864, 0x40400000], [0x42777f40, 0x40400000], [0x4278c61c, 0x40400000],
    ]),
    (1.0, 13.27, "111111111111", &[
        [0x4269c4f3, 0x00000000], [0x426b89e6, 0x00000000], [0x426d4ed9, 0x00000000], [0x426f13cc, 0x00000000], [0x4270bbbc, 0x3f0ccd00],
        [0x42717778, 0x3f8ccd00], [0x42723334, 0x3fd33380], [0x4272eef0, 0x400ccd00], [0x4273aaac, 0x40400000], [0x42756f9f, 0x40400000],
        [0x42773492, 0x40400000], [0x4278f985, 0x40400000],
    ]),
    (1.5, 6.3, "11111111111111111111", &[
        [0x4268d70a, 0x00000000], [0x4269ae14, 0x00000000], [0x426a851e, 0x00000000], [0x426b5c28, 0x00000000], [0x426c3332, 0x00000000],
        [0x426d0a3c, 0x00000000], [0x426de146, 0x00000000], [0x426eb850, 0x3eb85000], [0x426f8f5a, 0x3f47ad00], [0x42706664, 0x3f999900],
        [0x42713d6e, 0x3fcf5b80], [0x42721478, 0x40028f00], [0x4272eb82, 0x401d7040], [0x4273c28c, 0x40400000], [0x42749996, 0x40400000],
        [0x427570a0, 0x40400000], [0x427647aa, 0x40400000], [0x42771eb4, 0x40400000], [0x4277f5be, 0x40400000], [0x4278ccc8, 0x40400000],
    ]),
    (1.5, 9.576, "11111111111111", &[
        [0x426946dc, 0x00000000], [0x426a8db8, 0x00000000], [0x426bd494, 0x00000000], [0x426d1b70, 0x00000000], [0x426e624c, 0x3e449800],
        [0x426f7be6, 0x3f3df300], [0x42709580, 0x3fa56000], [0x4271af1a, 0x3febc680], [0x4272c8b4, 0x40191680], [0x4273e24e, 0x40400000],
        [0x4275292a, 0x40400000], [0x42767006, 0x40400000], [0x4277b6e2, 0x40400000], [0x4278fdbe, 0x40400000],
    ]),
    (1.5, 13.27, "11111111111", &[
        [0x4269c4f3, 0x00000000], [0x426b89e6, 0x00000000], [0x426d4ed9, 0x00000000], [0x426f13cc, 0x3f09e600], [0x42702d66, 0x3f8b5980],
        [0x42714700, 0x3fd1c000], [0x4272609a, 0x400c1340], [0x42737a34, 0x40400000], [0x42753f27, 0x40400000], [0x4277041a, 0x40400000],
        [0x4278c90d, 0x40400000],
    ]),
];

/// Row 12's "or already over it" (plant M11; rust-reviewer's block 21, B21-4a (ii)): a steep ramp whose top a level box
/// continues (the slope head: the box no wall for him, and no step-up target), walked up from the ground. The step-up
/// onto it also fires from over a top, so standing reaches from the stepped feet and he stands on the box at its
/// height when the slope's top is gained (at 9.576 on the 300 % ramp, tick 10: feet 3.0; without the clause 2.75, on
/// the slope). Every tick's x and feet by bits, as the prototype's final form prints them, the tree and every shape
/// equal. Under no slope limit: the ramps are steeper than his 45 degrees, and the clause is about any ramp's head.
#[test]
fn a_steep_ramp_s_head_is_stood_on_from_the_stepped_feet() {
    for (length, speed, grounded, ends) in RAMP_HEAD {
        let statics = world_of(&[
            ramp([61.0 - length, 0.0, 12.0], [61.0, 3.0, 14.0], 0, true),
            block([61.0, 0.0, 12.0], [63.0, 3.0, 14.0]),
        ]);
        let rules = at_walk(speed).with_no_slope_limit();
        let mut s = Walker::standing(&rules, 58.0, 13.0, 0.0);
        if from_rest() {
            // The prototype's ticks are its drive's. He stands all the way up, never lower than the tick before; and
            // on the 300 % ramp the clause shows: he is on the box while his centre is still over the slope.
            let mut early = false;
            while s.x() < 62.0 {
                let before = s.y();
                s.tick(&statics, &rules, (1.0, 0.0), false);
                assert!(s.grounded() && s.y() >= before, "{length} m at {speed}");
                early |= s.x() < 61.0 && s.y() == 3.0;
            }
            assert!(early || length > 1.0, "{length} m at {speed}");
            assert_eq!(s.y(), 3.0, "{length} m at {speed}");
            continue;
        }
        for ((tick, end), stood) in ends.iter().enumerate().zip(grounded.chars()) {
            s.tick(&statics, &rules, (1.0, 0.0), false);
            let got = [s.x().to_bits(), s.y().to_bits()];
            assert_eq!(got, *end, "{length} m long at {speed}, tick {tick}");
            assert_eq!(
                s.grounded(),
                stood == '1',
                "{length} m long at {speed}, tick {tick}"
            );
        }
        assert!(
            s.x() >= 62.0 && s.y() == 3.0,
            "{length} m long at {speed}: at {} feet {}",
            s.x(),
            s.y()
        );
    }
}

/// The yard's two ramps: the 25 % one (x 41 to 45, z 4 to 8) and the 50 % one (x 42 to 45, z 10 to 14).
const GENTLE: usize = 13;
const STEEP: usize = 15;

/// A ramp's height at x (they rise along +x), at the prototype's `height_at`.
fn ramp_height(blocks: &[Block], at: usize, x: f32, z: f32) -> f32 {
    let statics = world_of(&blocks[at..=at]);
    height_at(&statics.solids()[0], x, z)
}

/// Ramps met from their sides at every speed: on the slope where its height at the contact is within the step,
/// stopped at the side where it is not, and never inside, never a flicker or a fall (row 9; block 6 A, 306 runs);
/// and walking off a ramp's side to the ground (block 6 A2, 24 runs).
#[test]
fn ramps_met_from_their_sides_and_walked_off_them() {
    let blocks = yard();
    let statics = world_of(&blocks);
    let lim = 0.55_f32 + 0.005;
    let mut runs = 0;
    let gentle_xs: &[f32] = &[41.2, 42.0, 42.9, 43.0, 43.1, 43.6, 44.4, 45.0];
    let steep_xs: &[f32] = &[42.2, 42.6, 42.8, 42.9, 43.0, 43.2, 43.6, 44.4, 45.0];
    type SideCase<'a> = (usize, f32, f32, &'a [f32], [f32; 3]);
    let cases: [SideCase; 4] = [
        (GENTLE, 4.0, 1.0, gentle_xs, [1.2, 1.13, 1.07]),
        (GENTLE, 8.0, -1.0, gentle_xs, [0.5, 0.43, 0.37]),
        (STEEP, 10.0, 1.0, steep_xs, [0.5, 0.43, 0.37]),
        (STEEP, 14.0, -1.0, steep_xs, [1.2, 1.13, 1.07]),
    ];
    for (at, face, dirz, xs, ds) in cases {
        for &x in xs {
            for speed in SPEEDS {
                let rules = at_walk(speed);
                for d in ds {
                    let z0 = face - dirz * (rules.radius + d);
                    let mut s = Walker::standing(&rules, x, z0, 0.0);
                    let mut inside_ticks = 0;
                    for _ in 0..40 {
                        s.tick(&statics, &rules, (0.0, dirz), false);
                        inside_ticks += u32::from(inside(&statics, &rules, &s.row));
                        if (s.z() - face) * dirz >= 1.0 {
                            break;
                        }
                    }
                    let h_near = ramp_height(&blocks, at, x, 0.0);
                    let on = s.grounded() && (s.z() - face) * dirz > 0.0 && s.y() > 0.0;
                    let stopped =
                        s.y() == 0.0 && ((face - s.z()) * dirz - rules.radius).abs() < 1e-3;
                    let stand = ramp_height(&blocks, at, s.x(), s.z());
                    let outcome = if h_near <= lim {
                        on && s.y() == stand
                    } else {
                        stopped
                    };
                    let pass =
                        outcome && inside_ticks == 0 && s.flickers == 0 && s.falls_unjumped == 0;
                    assert!(
                        pass,
                        "side x {x} face {face} at {speed} from {d}: feet {} z {}",
                        s.y(),
                        s.z()
                    );
                    runs += 1;
                }
            }
        }
    }
    assert_eq!(runs, 306);
    for (at, z0, dirz, face) in [
        (GENTLE, 6.0_f32, -1.0_f32, 4.0_f32),
        (STEEP, 12.0, 1.0, 14.0),
    ] {
        for x in [41.6_f32, 42.6, 43.6, 44.6] {
            for speed in SPEEDS {
                let rules = at_walk(speed);
                let h = ramp_height(&blocks, at, x, z0);
                let mut s = Walker::standing(&rules, x, z0, h);
                let mut inside_ticks = 0;
                for _ in 0..60 {
                    s.tick(&statics, &rules, (0.0, dirz), false);
                    inside_ticks += u32::from(inside(&statics, &rules, &s.row));
                    if (s.z() - face) * dirz >= 1.5 && s.grounded() {
                        break;
                    }
                }
                let pass = s.grounded() && s.y() == 0.0 && inside_ticks == 0 && s.flickers == 0;
                assert!(pass, "off the side at x {x}, {speed}: feet {}", s.y());
                runs += 1;
            }
        }
    }
    assert_eq!(runs, 306 + 24);
}

/// Landings off the 2.9 and 3.05 m ledges, the two platforms and the 0.55 m step, in eight directions, walking off
/// or jumping, at every speed: each lands on a top or the ground, stays there 15 ticks with no bounce and no fall,
/// never inside, no flicker (row 17; block 6 B, 240 runs). A bounce is an upward speed after the landing, or a rise that
/// no step or slope made; from rest he glides on a little after it, down a ramp or off an edge too, which is none (the
/// advisor agent's third ruling, condition 3; the runs that moved up or down so are counted). And the high drop from 10 to 18 m onto a 2.0 m top lands
/// on it 21 of 21 (block 6 B2, the landing crossing).
#[test]
fn landings_hold_and_a_high_drop_lands_on_the_top() {
    let statics = world_of(&yard());
    let tops = [
        (31.5_f32, -2.5_f32, 2.9_f32),
        (36.5, -2.5, 3.05),
        (47.0, 6.0, 1.0),
        (47.0, 12.0, 1.5),
        (31.0, -9.0, 0.55),
    ];
    // The prototype's own diagonals (0.7071, not 1 over the square root of 2): the cases are its.
    #[allow(clippy::approx_constant)]
    let dirs = [
        (1.0_f32, 0.0_f32),
        (-1.0, 0.0),
        (0.0, 1.0),
        (0.0, -1.0),
        (0.7071, 0.7071),
        (0.7071, -0.7071),
        (-0.7071, 0.7071),
        (-0.7071, -0.7071),
    ];
    let (mut runs, mut glides) = (0, 0);
    for (x0, z0, y0) in tops {
        for jump in [false, true] {
            for speed in SPEEDS {
                let rules = at_walk(speed);
                for dir in dirs {
                    let mut s = Walker::standing(&rules, x0, z0, y0);
                    let (mut landed, mut inside_ticks, mut bounce, mut was_air, mut after) =
                        (None, 0, 0, false, 0);
                    let mut glided = false;
                    for t in 0..120 {
                        let still = landed.is_some();
                        let (y_before, steps) = (s.y(), s.steps);
                        s.tick(
                            &statics,
                            &rules,
                            if still { (0.0, 0.0) } else { dir },
                            jump && t == 0,
                        );
                        inside_ticks += u32::from(inside(&statics, &rules, &s.row));
                        was_air |= !s.grounded();
                        if let Some(ly) = landed {
                            after += 1;
                            glided |= !s.grounded() || s.y() != ly || s.y() != y_before;
                            let risen = s.y() > y_before && s.steps == steps;
                            bounce += u32::from(risen || s.row.velocity.y > 0.0);
                            if after >= 15 {
                                break;
                            }
                        } else if was_air && s.grounded() {
                            landed = Some(s.y());
                        }
                    }
                    let walked_down = landed.is_none() && s.airborne_ticks == 0;
                    let pass = (landed.is_some() || walked_down)
                        && bounce == 0
                        && inside_ticks == 0
                        && s.flickers == 0;
                    assert!(
                        pass,
                        "landing from {y0} jump {jump} at {speed} toward {dir:?}: {landed:?}, bounce {bounce}"
                    );
                    runs += 1;
                    glides += u32::from(glided);
                }
            }
        }
    }
    assert_eq!((runs, glides), (240, if from_rest() { 15 } else { 0 }));
    let statics = world_of(&ceiling_map());
    let rules = at_walk(0.0);
    for k in 0..21 {
        let mut s = Walker::falling(&rules, 56.0, 6.0, 10.0 + k as f32 * 0.4);
        for _ in 0..60 {
            s.tick(&statics, &rules, (0.0, 0.0), false);
            if s.grounded() {
                break;
            }
        }
        assert_eq!(s.y(), 2.0, "the drop from {}", 10.0 + k as f32 * 0.4);
    }
}

/// The snap: down both ramps at every speed he stays on the slope (0 ticks in the air), and off the 0.55 m step he
/// falls, since 0.55 is more than the snap's 0.2 (row 18; block 6 C, 6 runs).
#[test]
fn the_snap_keeps_him_on_a_ramp_going_down_and_a_step_is_a_fall() {
    let statics = world_of(&yard());
    let mut runs = 0;
    for speed in SPEEDS {
        let rules = at_walk(speed);
        let mut s = Walker::standing(&rules, 31.0, -9.0, 0.55);
        for _ in 0..40 {
            s.tick(&statics, &rules, (0.0, -1.0), false);
            if s.z() < -12.0 {
                break;
            }
        }
        assert!(
            s.fall_at.is_some() && s.flickers == 0,
            "off the 0.55 step at {speed}: a fall"
        );
        for (z, top) in [(6.0_f32, 1.0_f32), (12.0, 1.5)] {
            let mut s = Walker::standing(&rules, 47.0, z, top);
            for _ in 0..90 {
                s.tick(&statics, &rules, (-1.0, 0.0), false);
                if s.x() <= 39.0 {
                    break;
                }
            }
            assert!(
                s.grounded() && s.y() == 0.0 && s.airborne_ticks == 0,
                "down the ramp at {speed}"
            );
            runs += 1;
        }
    }
    assert_eq!(runs, 6);
}

/// Easing from rest at the steps (walking on, or letting go the tick the step fires) and the ledges (jumping from
/// rest): the 0.55 m step gained and the 0.56 m one stopping him, the 3.05 m ledge caught and the 3.10 m one not,
/// never inside, never a fall (row 19; block 6 D, 48 and 24 runs).
#[test]
fn easing_from_rest_at_the_steps_and_the_ledges() {
    let statics = world_of(&yard());
    let mut runs = 0;
    for (face, top) in [(30.0_f32, 0.55_f32), (34.0, 0.56)] {
        for d in [0.05_f32, 0.3, 0.6, 1.2] {
            for speed in SPEEDS {
                let rules = at_walk(speed);
                for let_go in [false, true] {
                    let mut s = Walker::standing(&rules, face - rules.radius - d, -9.0, 0.0);
                    s.instant = false;
                    let (mut gone, mut inside_ticks) = (None, 0);
                    for t in 0..90 {
                        let wish = if gone.is_some() {
                            (0.0, 0.0)
                        } else {
                            (1.0, 0.0)
                        };
                        s.tick(&statics, &rules, wish, false);
                        inside_ticks += u32::from(inside(&statics, &rules, &s.row));
                        if let_go && gone.is_none() && s.steps > 0 {
                            gone = Some(t);
                        }
                        if let Some(t0) = gone
                            && t >= t0 + 30
                        {
                            break;
                        }
                        if !let_go && s.x() >= face + 1.0 {
                            break;
                        }
                        if top > 0.555 && t > 40 {
                            break;
                        }
                    }
                    let pass = inside_ticks == 0
                        && s.falls_unjumped == 0
                        && if top < 0.555 {
                            s.y() == top && s.grounded()
                        } else {
                            s.y() == 0.0 && s.steps == 0 && s.x() <= face - rules.radius + 1e-4
                        };
                    assert!(
                        pass,
                        "easing to the {top} step from {d} at {speed}, let go {let_go}: x {} feet {}",
                        s.x(),
                        s.y()
                    );
                    runs += 1;
                }
            }
        }
    }
    assert_eq!(runs, 48);
    for (face, top) in [(35.0_f32, 3.05_f32), (40.0, 3.1)] {
        for d in [0.05_f32, 0.3, 0.8, 1.2] {
            for speed in SPEEDS {
                let rules = at_walk(speed);
                let mut s = Walker::standing(&rules, face - rules.radius - d, -2.5, 0.0);
                s.instant = false;
                for t in 0..90 {
                    s.tick(&statics, &rules, (1.0, 0.0), t == 0);
                    if s.x() >= face + 1.2 {
                        break;
                    }
                }
                let caught = s.y() == top && s.grounded();
                let pass = s.falls_unjumped == 0 && if top < 3.076 { caught } else { !caught };
                assert!(
                    pass,
                    "easing to the {top} ledge from {d} at {speed}: feet {}",
                    s.y()
                );
                runs += 1;
            }
        }
    }
    assert_eq!(runs, 48 + 24);
}

/// The ceilings (made map): he walks under a 2.0 m beam (his head is 1.8 m), is stopped by a 1.7 m one, steps onto
/// a 0.55 m step but is stopped under the 2.2 m beam over its far part; a jump standing under the 2.0 m beam stops
/// his feet at 0.20 m (his head at its underside), his upward speed 0, then he falls (row 16; block 6 E's C2); and
/// the 36 ledge jumps of block 6 G spend no tick inside (row 12).
#[test]
fn the_ceilings_and_the_head_bump_and_the_ledges_from_inside() {
    let statics = world_of(&ceiling_map());
    for speed in SPEEDS {
        let rules = at_walk(speed);
        for (x0, end, stop_x, feet) in [
            (52.0_f32, 58.5_f32, None, 0.0_f32),
            (58.0, 63.0, Some(59.6_f32), 0.0),
            (63.0, 69.0, Some(65.6), 0.55),
        ] {
            let mut s = Walker::standing(&rules, x0, 0.0, 0.0);
            let mut inside_ticks = 0;
            for _ in 0..60 {
                s.tick(&statics, &rules, (1.0, 0.0), false);
                inside_ticks += u32::from(inside(&statics, &rules, &s.row));
                if s.x() >= end {
                    break;
                }
            }
            assert_eq!((s.y(), inside_ticks), (feet, 0), "from {x0} at {speed}");
            match stop_x {
                Some(x) => assert!(
                    (s.x() - x).abs() < 1e-4,
                    "from {x0} at {speed}: x {}",
                    s.x()
                ),
                None => assert!(s.x() >= end, "from {x0} at {speed}: x {}", s.x()),
            }
        }
        let mut s = Walker::standing(&rules, 56.0, 0.0, 0.0);
        let mut highest = 0.0_f32;
        for t in 0..60 {
            s.tick(&statics, &rules, (0.0, 0.0), t == 0);
            highest = max_f32(highest, s.y());
            if t == 0 {
                continue;
            }
            if s.grounded() {
                break;
            }
            if s.y() == highest && highest > 0.19 {
                assert_eq!(
                    s.row.velocity.y.to_bits(),
                    0.0_f32.to_bits(),
                    "the head bump at {speed}"
                );
            }
        }
        assert!(
            (highest - 0.2).abs() < 1e-4,
            "the head bump at {speed}: highest {highest}"
        );
        assert_eq!((s.x(), s.y()), (56.0, 0.0));
    }
    let statics = world_of(&yard());
    let mut runs = 0;
    for (face, top) in [(30.0_f32, 2.9_f32), (35.0, 3.05), (40.0, 3.1)] {
        for speed in SPEEDS {
            let rules = at_walk(speed);
            for d in [0.05_f32, 0.3, 0.8, 1.2] {
                let mut s = Walker::standing(&rules, face - rules.radius - d, -2.5, 0.0);
                let mut inside_ticks = 0;
                for t in 0..90 {
                    s.tick(&statics, &rules, (1.0, 0.0), t == 0);
                    inside_ticks += u32::from(inside(&statics, &rules, &s.row));
                    if s.x() >= face + 1.2 {
                        break;
                    }
                }
                let caught = s.y() == top && s.grounded();
                let pass = inside_ticks == 0
                    && s.falls_unjumped == 0
                    && if top < 3.076 { caught } else { !caught };
                assert!(
                    pass,
                    "ledge {top} at {speed} from {d}: inside {inside_ticks}"
                );
                runs += 1;
            }
        }
    }
    assert_eq!(runs, 36);
}

/// The pull a step-up fixes (G1): at the 0.55 m step it carries him the prototype's amounts beyond the walk (from
/// 0.205 m down to 0.008 m with the start and the speed) and he stands at 0.55; onto a 0.2 m deep step before a 3 m
/// wall he never goes inside the wall (row 11; block 9 H1).
#[test]
fn the_pull_carries_him_onto_the_step_and_never_into_a_wall() {
    let statics = world_of(&yard());
    #[rustfmt::skip]
    let carried: [(f32, f32, f32, u32); 9] = [
        (6.3, 1.2, 0.2050, 3), (6.3, 1.13, 0.1350, 3), (6.3, 1.07, 0.0750, 2),
        (9.576, 1.2, 0.1882, 3), (9.576, 1.13, 0.1182, 2), (9.576, 1.07, 0.0582, 1),
        (13.27, 1.2, 0.1380, 3), (13.27, 1.13, 0.0680, 2), (13.27, 1.07, 0.0080, 0),
    ];
    let mut pulls_from_rest = 0;
    for (speed, d, carry, ticks) in carried {
        let rules = at_walk(speed);
        let mut s = Walker::standing(&rules, 30.0 - rules.radius - d, -9.0, 0.0);
        let (mut beyond, mut pull_ticks) = (0.0_f32, 0);
        for _ in 0..60 {
            // In the open every tick moves him by his speed exactly, but for the pull (and a rounding of the sum).
            let x0 = s.x();
            s.tick(&statics, &rules, (1.0, 0.0), false);
            let pulled = s.x() - x0 - s.row.velocity.x * crate::movement::DT;
            assert!(pulled > -1e-5, "{speed} from {d}: pulled back {pulled}");
            beyond += pulled;
            pull_ticks += u32::from(s.row.pull != [0.0, 0.0]);
            if s.x() >= 31.0 {
                break;
            }
        }
        assert_eq!(s.y(), 0.55, "{speed} from {d}");
        if from_rest() {
            // From his touch until 90 % of his foot is on the step, and no further.
            let most = rules.radius - 0.9 * rules.foot_radius;
            assert!(beyond < most + 1e-4, "{speed} from {d}: carried {beyond}");
            assert_eq!(beyond > 1e-3, pull_ticks > 0, "{speed} from {d}");
            pulls_from_rest += pull_ticks;
            continue;
        }
        assert!(
            (beyond - carry).abs() < 1e-3,
            "{speed} from {d}: carried {beyond}, the prototype {carry}"
        );
        assert_eq!(pull_ticks, ticks, "{speed} from {d}");
    }
    assert_eq!(pulls_from_rest, if from_rest() { 21 } else { 0 });
    let pull_map = world_of(&[
        block([65.0, 0.0, -1.0], [65.2, 0.55, 1.0]),
        block([65.2, 0.0, -1.0], [66.0, 3.0, 1.0]),
    ]);
    for speed in SPEEDS {
        let rules = at_walk(speed);
        for d in [1.2_f32, 1.13, 1.07] {
            let mut s = Walker::standing(&rules, 65.0 - rules.radius - d, 0.0, 0.0);
            let mut inside_ticks = 0;
            for _ in 0..40 {
                s.tick(&pull_map, &rules, (1.0, 0.0), false);
                inside_ticks += u32::from(inside(&pull_map, &rules, &s.row));
            }
            assert_eq!(inside_ticks, 0, "{speed} from {d}");
            assert!(
                (s.x() - 64.8).abs() < 1e-4 && s.y() == 0.0,
                "{speed} from {d}: x {} feet {}",
                s.x(),
                s.y()
            );
        }
    }
}

/// The set-back (G6): beyond a ramp's exposed high end he stops 0.40 m out at every speed (the sweep's ramp rule); a
/// fall from 8 to 16 m onto its slope lands on the slope 21 of 21; and walking up a 300 % ramp he rises at most
/// 0.55 m a tick (row 10; block 9 H2), under no slope limit, which measures the set-back's lift on a steep ramp.
#[test]
fn the_set_back_and_a_ramp_s_exposed_high_end() {
    let statics = world_of(&[
        ramp([60.0, 0.0, 5.0], [69.0, 2.5, 9.0], 0, true),
        ramp([60.0, 0.0, 12.0], [61.0, 3.0, 14.0], 0, true),
    ]);
    for speed in SPEEDS {
        let rules = at_walk(speed);
        let mut s = Walker::standing(&rules, 70.2, 7.0, 0.0);
        let mut inside_ticks = 0;
        for _ in 0..20 {
            s.tick(&statics, &rules, (-1.0, 0.0), false);
            inside_ticks += u32::from(inside(&statics, &rules, &s.row));
        }
        assert_eq!(
            (s.x(), s.y(), inside_ticks),
            (69.4, 0.0, 0),
            "beyond the high end at {speed}"
        );
    }
    let rules = at_walk(0.0);
    for k in 0..21 {
        let mut s = Walker::falling(&rules, 64.5, 7.0, 8.0 + k as f32 * 0.4);
        for _ in 0..80 {
            s.tick(&statics, &rules, (0.0, 0.0), false);
            if s.grounded() {
                break;
            }
        }
        let slope = height_at(&statics.solids()[0], s.x(), s.z());
        assert!(
            s.grounded() && (s.y() - slope).abs() < 1e-3,
            "the fall {k}: feet {} on {slope}",
            s.y()
        );
    }
    for (speed, highest) in [(6.3_f32, 3.0_f32), (9.576, 2.75), (13.27, 2.75)] {
        let rules = at_walk(speed).with_no_slope_limit();
        let mut s = Walker::standing(&rules, 58.0, 13.0, 0.0);
        let mut top = 0.0_f32;
        for _ in 0..40 {
            s.tick(&statics, &rules, (1.0, 0.0), false);
            if s.grounded() {
                top = max_f32(top, s.y());
            }
            if s.x() >= 60.95 {
                break;
            }
        }
        // From rest he is up at the ramp's head at every speed: its top is under his foot.
        let highest = if from_rest() { 3.0 } else { highest };
        // The step's 0.55 m, and no more than the slope height's rounding (0.550003 at his walk).
        assert!(
            s.max_rise <= 0.55 + 1e-5,
            "the 300 % ramp at {speed}: rise {}",
            s.max_rise
        );
        assert!(
            (top - highest).abs() < 1e-4,
            "the 300 % ramp at {speed}: highest {top}"
        );
    }
}

/// The made layouts of G5 and HEADROOM-FEET under both modes (row 15; block 9 H3 and H5; block 13): a 0.55 m step
/// with a beam over its edge is a wall in both, a floating plank is a wall from the ground in both, and a beam 1 m
/// into a 0.55 m step leaves him on the step 0.40 m short of it, one step, no fall, in both; his window wall's top
/// (3.0 m, the sill 0.9, the opening 1.2) under his sandbox's rule (b) stops him 0.40 m short of the stretch over the
/// window (x 53.6), under (a) he walks it whole; dropped onto that stretch, (b) puts him off the wall to the ground,
/// (a) lets him stand; the upper floor over a 1.5 m crate, (b) stops him 0.40 m short (x 63.6), (a) lets him walk.
#[test]
fn headroom_and_the_two_modes_on_the_made_layouts() {
    let headroom = world_of(&[
        block([70.0, 0.0, -5.0], [72.0, 0.55, -3.0]),
        block([69.8, 2.2, -5.0], [72.0, 2.5, -3.0]),
        block([74.0, 0.3, -5.0], [76.0, 0.5, -3.0]),
        block([65.0, 0.0, -1.0], [67.0, 0.55, 1.0]),
        block([66.0, 2.2, -1.0], [68.0, 2.5, 1.0]),
    ]);
    let window = world_of(&[
        block([50.0, 0.0, 0.0], [54.0, 3.0, 0.2]),
        block([54.0, 0.0, 0.0], [55.5, 0.9, 0.2]),
        block([54.0, 2.1, 0.0], [55.5, 3.0, 0.2]),
        block([55.5, 0.0, 0.0], [60.0, 3.0, 0.2]),
        block([60.0, 3.0, 2.0], [70.0, 3.2, 8.0]),
        block([64.0, 0.0, 4.0], [65.0, 1.5, 5.0]),
    ]);
    for mode in [HeadroomFeet::SandboxTest, HeadroomFeet::OwnTopNeverWall] {
        let sandbox = mode == HeadroomFeet::SandboxTest;
        for speed in SPEEDS {
            let rules = at_walk(speed).with_headroom_feet(mode);
            for (x0, z0, end, x_end, feet, steps) in [
                (68.0_f32, -4.0_f32, 71.0_f32, 69.6_f32, 0.0_f32, 0),
                (72.5, -4.0, 75.0, 73.6, 0.0, 0),
                (63.0, 0.0, 69.0, 65.6, 0.55, 1),
            ] {
                let mut s = Walker::standing(&rules, x0, z0, 0.0);
                let mut inside_ticks = 0;
                for _ in 0..40 {
                    s.tick(&headroom, &rules, (1.0, 0.0), false);
                    inside_ticks += u32::from(inside(&headroom, &rules, &s.row));
                    if s.x() >= end {
                        break;
                    }
                }
                let got = (s.y(), s.steps, inside_ticks, s.falls_unjumped, s.flickers);
                assert_eq!(
                    got,
                    (feet, steps, 0, 0, 0),
                    "from {x0} at {speed}, {mode:?}"
                );
                assert!(
                    (s.x() - x_end).abs() < 1e-4,
                    "from {x0} at {speed}, {mode:?}: x {}",
                    s.x()
                );
            }
            if speed > 9.6 {
                continue;
            }
            let mut s = Walker::standing(&rules, 51.0, 0.1, 3.0);
            let mut inside_ticks = 0;
            for _ in 0..40 {
                s.tick(&window, &rules, (1.0, 0.0), false);
                inside_ticks += u32::from(inside(&window, &rules, &s.row));
                if s.x() >= 58.0 {
                    break;
                }
            }
            assert_eq!(
                (s.y(), s.falls_unjumped, inside_ticks),
                (3.0, 0, 0),
                "the wall's top at {speed}, {mode:?}"
            );
            if sandbox {
                assert!(
                    (s.x() - 53.6).abs() < 1e-4,
                    "the wall's top at {speed}, (b): x {}",
                    s.x()
                );
            } else {
                assert!(s.x() >= 58.0, "the wall's top at {speed}, (a): x {}", s.x());
            }
            let mut s = Walker::standing(&rules, 61.0, 4.5, 3.2);
            for _ in 0..40 {
                s.tick(&window, &rules, (1.0, 0.0), false);
                if s.x() >= 68.0 {
                    break;
                }
            }
            assert_eq!(s.y(), 3.2, "over the crate at {speed}, {mode:?}");
            if sandbox {
                assert!(
                    (s.x() - 63.6).abs() < 1e-4,
                    "over the crate at {speed}, (b): x {}",
                    s.x()
                );
            } else {
                assert!(s.x() >= 68.0, "over the crate at {speed}, (a): x {}", s.x());
            }
        }
        let rules = at_walk(0.0).with_headroom_feet(mode);
        let mut s = Walker::falling(&rules, 54.75, 0.1, 3.6);
        for _ in 0..40 {
            s.tick(&window, &rules, (0.0, 0.0), false);
            if s.grounded() {
                break;
            }
        }
        if sandbox {
            assert!(
                s.y() == 0.0 && (s.z() + 0.4).abs() < 1e-4,
                "dropped, (b): z {} feet {}",
                s.z(),
                s.y()
            );
        } else {
            assert_eq!(s.y(), 3.0, "dropped, (a)");
        }
    }
}

/// Walking off a top toward a slightly higher one 2 m on, over 30 phases of one tick's move: caught on the higher top
/// in 3 of 30 phases at his walk and 30 of 30 at his sprint and at 13.27 m/s, from the 0.55 m step to the 0.56 m one
/// and from the 3.05 m ledge to the 3.10 m one; never from the 2.9 m ledge at his walk (row 13, G3: the test feet at
/// the arc's top; block 9 H4). From rest he leaves the edge a little slower, so at his walk fewer phases catch: the
/// second counts, this code's own.
#[test]
fn walk_off_catches_by_the_phase() {
    let statics = world_of(&yard());
    let cases = [
        (31.0_f32, -9.0_f32, 0.55_f32, 0.56_f32, [3, 30, 30], 1),
        (36.5, -2.5, 3.05, 3.1, [3, 30, 30], 2),
        (31.5, -2.5, 2.9, 3.05, [0, 30, 30], 0),
    ];
    for (x_top, z, y, higher, mut wanted, at_walk_from_rest) in cases {
        if from_rest() {
            wanted[0] = at_walk_from_rest;
        }
        for (speed, want) in SPEEDS.into_iter().zip(wanted) {
            let rules = at_walk(speed);
            let mut caught = 0;
            for k in 0..30_u8 {
                let x = x_top + speed * crate::movement::DT * f32::from(k) / 30.0;
                let mut s = Walker::standing(&rules, x, z, y);
                for _ in 0..60 {
                    s.tick(&statics, &rules, (1.0, 0.0), false);
                    if s.grounded() && s.airborne_ticks > 0 {
                        break;
                    }
                }
                caught += u32::from(s.y() == higher);
            }
            assert_eq!(caught, want, "from {y} to {higher} at {speed}");
        }
    }
}

/// The push's 16 cases (block 6 F): a name, each soldier's start (x, z, feet), each one's wish, the case's speed and
/// its ticks.
pub(crate) type PushCase = (
    &'static str,
    &'static [(f32, f32, f32)],
    &'static [(f32, f32)],
    f32,
    u32,
);
#[rustfmt::skip]
pub(crate) const PUSH_CASES: [PushCase; 16] = [
    ("head-on 6.3", &[(60.0, 0.0, 0.0), (64.0, 0.0, 0.0)], &[(1.0, 0.0), (-1.0, 0.0)], 6.3, 40),
    ("head-on 13.27", &[(60.0, 0.0, 0.0), (66.0, 0.0, 0.0)], &[(1.0, 0.0), (-1.0, 0.0)], 13.27, 30),
    ("glancing 0.5 m", &[(60.0, 0.0, 0.0), (64.0, 0.5, 0.0)], &[(1.0, 0.0), (-1.0, 0.0)], 6.3, 40),
    ("one standing", &[(60.0, 0.0, 0.0), (63.0, 0.0, 0.0)], &[(1.0, 0.0), (0.0, 0.0)], 6.3, 40),
    ("both standing 0.3 m apart", &[(60.0, 0.0, 0.0), (60.3, 0.0, 0.0)], &[(0.0, 0.0), (0.0, 0.0)], 6.3, 60),
    ("both standing on one spot", &[(60.0, 0.0, 0.0), (60.0, 0.0, 0.0)], &[(0.0, 0.0), (0.0, 0.0)], 6.3, 60),
    ("into a wall", &[(37.0, -2.5, 0.0), (39.6, -2.5, 0.0)], &[(1.0, 0.0), (0.0, 0.0)], 6.3, 60),
    ("into a wall, mate 0.15 m clear", &[(37.0, -2.5, 0.0), (39.45, -2.5, 0.0)], &[(1.0, 0.0), (0.0, 0.0)], 6.3, 60),
    ("into a wall corner", &[(37.0, -4.6, 0.0), (39.55, -4.45, 0.0)], &[(0.9806, 0.1961), (0.0, 0.0)], 6.3, 60),
    ("into a wall, glancing", &[(37.0, -2.2, 0.0), (39.6, -2.5, 0.0)], &[(1.0, 0.0), (0.0, 0.0)], 6.3, 60),
    ("across the 0.55 step, walker below", &[(28.0, -9.0, 0.0), (30.3, -9.0, 0.55)], &[(1.0, 0.0), (0.0, 0.0)], 6.3, 40),
    ("across the 0.55 step, walker above", &[(31.5, -9.0, 0.55), (29.6, -9.0, 0.0)], &[(-1.0, 0.0), (0.0, 0.0)], 6.3, 40),
    ("at the 1.0 m gap", &[(51.0, 6.0, 0.0), (48.8, 6.0, 1.0)], &[(-1.0, 0.0), (0.0, 0.0)], 6.3, 40),
    ("three meet", &[(60.0, 0.0, 0.0), (64.0, 0.0, 0.0), (62.0, 2.0, 0.0)], &[(1.0, 0.0), (-1.0, 0.0), (0.0, -1.0)], 6.3, 40),
    ("three standing close", &[(60.0, 0.0, 0.0), (60.3, 0.0, 0.0), (60.15, 0.25, 0.0)], &[(0.0, 0.0), (0.0, 0.0), (0.0, 0.0)], 6.3, 60),
    ("three into a wall", &[(37.0, -2.5, 0.0), (39.6, -2.5, 0.0), (38.8, -2.5, 0.0)], &[(1.0, 0.0), (0.0, 0.0), (0.0, 0.0)], 6.3, 60),
];

/// The push between soldiers (row 20; block 6 F's 16 cases, on the speeds after each one's slide, G10): in every
/// slot order the soldiers end on the same bits (each mapped back to his case), but for the two on one spot, whose
/// tie goes by the lower slot; and none is ever inside a solid. Each tick is stepped with the tree and with every
/// shape on two tables, the bits equal. (Where they end is block 20's to settle first: whether the walk's wall pass
/// follows the push's sweep. The advisor agent's ruling 5 (i): no push number is pinned before it.)
#[test]
fn the_push_gives_the_same_bits_in_every_slot_order() {
    use crate::movement::push_pass_by;
    use crate::soldiers::Soldiers;
    let statics = world_of(&yard());
    let orders: [[usize; 3]; 6] = [
        [0, 1, 2],
        [0, 2, 1],
        [1, 0, 2],
        [1, 2, 0],
        [2, 0, 1],
        [2, 1, 0],
    ];
    for (name, starts, wishes, speed, ticks) in PUSH_CASES {
        let rules = at_walk(speed);
        let n = starts.len();
        let mut finals: Vec<Vec<Vec<u64>>> = Vec::new();
        for order in orders.iter().filter(|o| n == 3 || o[2] == 2 && o[0] < 2) {
            let order: Vec<usize> = order.iter().copied().filter(|&k| k < n).collect();
            let mut tables = [Soldiers::<3>::new(), Soldiers::<3>::new()];
            for table in &mut tables {
                for (slot, &k) in (0..).zip(&order) {
                    let (x, z, y) = starts[k];
                    let walker = Walker::standing(&rules, x, z, y);
                    let id = table
                        .spawn(slot, walker.row.position, walker.row.facing)
                        .expect("a free slot");
                    *table.resolve_mut(id).expect("just spawned") = Soldier {
                        generation: id.generation,
                        ..walker.row
                    };
                }
            }
            let (mut counts, mut found) = (QueryCounts::default(), [0; MAX_SHAPES]);
            for _ in 0..ticks {
                for (table, find) in tables.iter_mut().zip([tree as Finder, every as Finder]) {
                    for (slot, &k) in (0..).zip(&order) {
                        let row = table.occupied_mut(slot).expect("his slot");
                        drive(row, !from_rest(), wishes[k], speed);
                        let intent = Intent {
                            wish: wishes[k],
                            sprint: false,
                            jump: false,
                            aim: false,
                        };
                        step_soldier_by(
                            find,
                            &rules,
                            &statics,
                            &mut counts,
                            &mut found,
                            row,
                            intent,
                        );
                    }
                    let speeds = table
                        .rows()
                        .map(|row| row.velocity.to_array().map(f32::to_bits));
                    push_pass_by(find, &rules, &statics, &mut counts, &mut found, table);
                    let after = table
                        .rows()
                        .map(|row| row.velocity.to_array().map(f32::to_bits));
                    assert_eq!(speeds, after, "{name}: the push changed a speed");
                }
                let [with_tree, with_every] = &tables;
                for (a, b) in with_tree.rows().iter().zip(with_every.rows()) {
                    assert_eq!(
                        row_bits(a),
                        row_bits(b),
                        "{name}: the tree and every shape part ways"
                    );
                    if a.flags & OCCUPIED != 0 {
                        assert!(
                            !inside(&statics, &rules, a),
                            "{name}: inside a solid at {:?}",
                            a.position
                        );
                    }
                }
            }
            let mut by_case = vec![Vec::new(); n];
            for (slot, &k) in order.iter().enumerate() {
                by_case[k] = row_bits(&tables[0].rows()[slot])[4..7].to_vec();
            }
            finals.push(by_case);
        }
        let same = finals.iter().all(|end| *end == finals[0]);
        assert_eq!(
            same,
            name != "both standing on one spot",
            "{name}: the slot orders' ends"
        );
    }
}

/// The fed P (`rr21/out-x21a.txt`, "sweep then wall pass"): his feet below the slope, the pusher behind him, and
/// P's x after the push by bits.
#[rustfmt::skip]
const FED_PUSH: [(f32, f32, u32); 8] = [
    (0.2, 0.0, 0x42719313),
    (0.2, 0.2, 0x42717b1b),
    (0.3, 0.0, 0x42718888),
    (0.3, 0.2, 0x42717b1b),
    (0.4, 0.0, 0x42716666),
    (0.4, 0.2, 0x42716666),
    (0.5, 0.0, 0x42714444),
    (0.5, 0.2, 0x42714444),
];

/// Three on one spot (`rr21/out-fa-b21.txt`, the b21C2 lines, "sweep then wall pass"): P's x and feet by bits after
/// the push of ticks 0 to 3.
#[rustfmt::skip]
const THREE_ON_ONE_SPOT: [[u32; 2]; 4] = [
    [0x42712222, 0x3e999900],
    [0x42719f80, 0x3f599980],
    [0x4271daad, 0x3f9bd000],
    [0x4271daad, 0x3fb200e0],
];

/// The push up the 300 % ramp's slope from within its width (the advisor agent's second ruling, 6, condition 3), as
/// rust-reviewer's block 21 ran it (B21-2c, B21-2c'; the bits copied by `push-ramp-c5.py`). The push's sweep leaves a
/// ramp within its width to the set-back, so its wall pass sets him back: (1) a fed P on the slope at x 60.3 with his
/// feet 0.2 to 0.5 m below it, the pusher on his spot or 0.2 m behind, both moving +x at 6.3, the push alone: put back
/// onto the set-back's spot wherever the ramp is a wall for him there (0.3 m and more below), never past it; (2) by play,
/// three standing on one spot of the slope, (60.1, 13.0), ticks 0 to 3: set back onto the spot on tick 0, where the push's
/// sweep alone leaves him 3.9 mm past it. Every row's speed is untouched by the push; the tree and every shape agree.
/// Under no slope limit: the spot is the walkable ramp's, with the step's lift.
#[test]
fn a_push_up_a_steep_ramp_s_slope_is_set_back_onto_its_spot() {
    use crate::movement::push_pass_by;
    use crate::soldiers::Soldiers;
    let rules = his().with_no_slope_limit();
    let statics = world_of(&[ramp([60.0, 0.0, 12.0], [61.0, 3.0, 14.0], 0, true)]);
    let slope = statics.solids()[0];
    let (mut counts, mut found) = (QueryCounts::default(), [0; MAX_SHAPES]);
    for (below, behind, want) in FED_PUSH {
        let feet = height_at(&slope, 60.3, 13.0) - below;
        let mut tables = [Soldiers::<2>::new(), Soldiers::<2>::new()];
        for (table, find) in tables.iter_mut().zip([tree as Finder, every as Finder]) {
            for (slot, x) in [(0, 60.3 - behind), (1, 60.3)] {
                let walker = Walker::standing(&rules, x, 13.0, feet);
                let id = table
                    .spawn(slot, walker.row.position, walker.row.facing)
                    .expect("a free slot");
                *table.resolve_mut(id).expect("just spawned") = Soldier {
                    generation: id.generation,
                    velocity: V3::new(6.3, 0.0, 0.0),
                    ..walker.row
                };
            }
            let speeds = table
                .rows()
                .map(|row| row.velocity.to_array().map(f32::to_bits));
            push_pass_by(find, &rules, &statics, &mut counts, &mut found, table);
            let after = table
                .rows()
                .map(|row| row.velocity.to_array().map(f32::to_bits));
            assert_eq!(
                speeds, after,
                "{below} m below, {behind} m behind: the push changed a speed"
            );
            let x = table.rows()[1].position.x;
            assert_eq!(
                x.to_bits(),
                want,
                "{below} m below, {behind} m behind: P at {x}"
            );
        }
        let [with_tree, with_every] = &tables;
        assert_eq!(
            with_tree.rows().map(|row| row_bits(&row)),
            with_every.rows().map(|row| row_bits(&row))
        );
    }
    let feet = height_at(&slope, 60.1, 13.0);
    let mut tables = [Soldiers::<3>::new(), Soldiers::<3>::new()];
    for table in &mut tables {
        for slot in 0..3 {
            let walker = Walker::standing(&rules, 60.1, 13.0, feet);
            let id = table
                .spawn(slot, walker.row.position, walker.row.facing)
                .expect("a free slot");
            *table.resolve_mut(id).expect("just spawned") = Soldier {
                generation: id.generation,
                ..walker.row
            };
        }
    }
    for (tick, want) in THREE_ON_ONE_SPOT.iter().enumerate() {
        for (table, find) in tables.iter_mut().zip([tree as Finder, every as Finder]) {
            for slot in 0..3 {
                let row = table.occupied_mut(slot).expect("his slot");
                let intent = Intent {
                    wish: (0.0, 0.0),
                    sprint: false,
                    jump: false,
                    aim: false,
                };
                step_soldier_by(find, &rules, &statics, &mut counts, &mut found, row, intent);
            }
            let speeds = table
                .rows()
                .map(|row| row.velocity.to_array().map(f32::to_bits));
            push_pass_by(find, &rules, &statics, &mut counts, &mut found, table);
            let after = table
                .rows()
                .map(|row| row.velocity.to_array().map(f32::to_bits));
            assert_eq!(
                speeds, after,
                "three on one spot, tick {tick}: the push changed a speed"
            );
            let p = table.rows()[2].position;
            assert_eq!(
                [p.x.to_bits(), p.y.to_bits()],
                *want,
                "three on one spot, tick {tick}: P at {p:?}"
            );
        }
        let [with_tree, with_every] = &tables;
        assert_eq!(
            with_tree.rows().map(|row| row_bits(&row)),
            with_every.rows().map(|row| row_bits(&row))
        );
    }
}

/// A made map with these bounds (min, max) and blocks, ranked as written.
pub(crate) fn bounded_world(min: [f64; 3], max: [f64; 3], blocks: &[Block]) -> StaticWorld {
    let shapes = blocks
        .iter()
        .enumerate()
        .map(|(at, b)| Shape {
            id: format!("s{at:03}"),
            min: b.min.map(f64::from),
            max: b.max.map(f64::from),
            form: b.form,
        })
        .collect();
    let map = MapDocument {
        id: "bounded".to_owned(),
        bounds: Bounds { min, max },
        spawns: Vec::new(),
        shapes,
        regions: Vec::new(),
    };
    StaticWorld::build(&map).expect("the made map builds")
}

/// The wall pass after the sweep (row 41; rust-reviewer's block 19 and the advisor agent's ruling 2): along his
/// window wall's top under (b) he is held at 53.6 on every tick from the first contact, his speed into it 0 (never the
/// 53.81 / 53.92 of a pass without the push-out); on the beam over a step's edge at 13.27 m/s never past 69.6; a start
/// inside the 3.05 m ledge is put on its grown face (38.4) on tick 1 and never inside after; a push-out onto an
/// abutting 0.3 m step stands him on it (the step found only by the query asked again); a push-out out of a wide block
/// into a higher-index wall outside the first query's box meets that wall as the every-shape control does; a centre at
/// a square footprint's centre leaves through -x onto min - r by bits.
#[test]
fn the_wall_pass_after_the_sweep() {
    let window = world_of(&[
        block([50.0, 0.0, 0.0], [54.0, 3.0, 0.2]),
        block([54.0, 0.0, 0.0], [55.5, 0.9, 0.2]),
        block([54.0, 2.1, 0.0], [55.5, 3.0, 0.2]),
        block([55.5, 0.0, 0.0], [60.0, 3.0, 0.2]),
    ]);
    // Along the window wall's top. Under his sandbox's headroom test (HEADROOM-FEET (b), kept as a switch) the stretch
    // over the window is a wall to him and he is held 0.4 m before it; in the game (his answer (a) of 2026-11-29: a top
    // at or below his feet is never a wall) he walks on over it, never stopped, to the prototype's printed end.
    for (speed, end) in [(6.3_f32, "58.1400"), (9.576, "58.0224")] {
        let rules = at_walk(speed).with_headroom_feet(HeadroomFeet::SandboxTest);
        let mut s = Walker::standing(&rules, 51.0, 0.1, 3.0);
        let mut held = false;
        for _ in 0..40 {
            s.tick(&window, &rules, (1.0, 0.0), false);
            held |= s.x() == 53.6;
            if held {
                assert_eq!(
                    (s.x(), s.row.velocity.x),
                    (53.6, 0.0),
                    "the window's top at {speed}, his sandbox's test"
                );
            }
        }
        assert!(held, "the window's top at {speed}: x {}", s.x());
        let rules = at_walk(speed);
        let mut pace = 0.0;
        assert_eq!(rules.headroom_feet, HeadroomFeet::OwnTopNeverWall);
        let mut s = Walker::standing(&rules, 51.0, 0.1, 3.0);
        for _ in 0..40 {
            s.tick(&window, &rules, (1.0, 0.0), false);
            pace = if from_rest() {
                max_f32(pace, s.row.velocity.x)
            } else {
                speed
            };
            assert_eq!(
                (s.y(), s.row.velocity.x, inside(&window, &rules, &s.row)),
                (3.0, pace, false),
                "the window's top at {speed}, the game's rule: x {}",
                s.x()
            );
            if s.x() >= 58.0 {
                break;
            }
        }
        assert!(s.x() >= 58.0 && s.falls_unjumped == 0, "over it at {speed}");
        if !from_rest() {
            assert_eq!(format!("{:.4}", s.x()), end, "the window's top at {speed}");
        }
    }
    let beam = world_of(&[
        block([70.0, 0.0, -5.0], [72.0, 0.55, -3.0]),
        block([69.8, 2.2, -5.0], [72.0, 2.5, -3.0]),
    ]);
    let rules = at_walk(13.27);
    let mut s = Walker::standing(&rules, 68.0, -4.0, 0.0);
    for _ in 0..40 {
        s.tick(&beam, &rules, (1.0, 0.0), false);
        assert!(
            s.x() <= 69.6 && !inside(&beam, &rules, &s.row),
            "the beam at 13.27: x {}",
            s.x()
        );
    }
    let statics = world_of(&yard());
    let rules = his();
    let mut s = Walker::standing(&rules, 37.0, -2.5, 0.0);
    s.tick(&statics, &rules, (1.0, 0.0), false);
    let pace = s.row.velocity.x;
    assert!(pace == 6.3 || from_rest() && pace > 0.0, "his speed {pace}");
    assert_eq!(s.x(), 38.4, "out of the ledge on tick 1");
    for _ in 0..10 {
        s.tick(&statics, &rules, (1.0, 0.0), false);
        assert!(!inside(&statics, &rules, &s.row));
    }
    // Out of a 6 m block 0.2 m off its centre line, through its near face onto the 0.3 m step abutting it.
    let abutting = world_of(&[
        block([0.0, 0.0, -3.0], [6.0, 3.0, 3.0]),
        block([6.0, 0.0, -3.0], [8.0, 0.3, 3.0]),
    ]);
    let mut s = Walker::standing(&rules, 3.2, 0.0, 0.0);
    s.tick(&abutting, &rules, (0.0, 0.0), false);
    assert_eq!((s.x(), s.y()), (6.4, 0.3), "onto the abutting step");
    assert_eq!(s.row.velocity.x, 0.0);
    // Out of a wide block (index 0) into a wall of higher index (1) outside the first query's box: he meets it as a
    // pass over every shape does (the control in `Walker::tick`), pushed back from 10.4 by it.
    let wide = world_of(&[
        block([0.0, 0.0, -1.0], [10.0, 3.0, 1.0]),
        block([10.6, 0.0, -1.0], [11.0, 3.0, 1.0]),
    ]);
    let mut s = Walker::standing(&rules, 9.2, 0.0, 0.0);
    s.tick(&wide, &rules, (0.0, 0.0), false);
    assert!(
        s.x() < 10.4,
        "the wall of higher index was met: x {}",
        s.x()
    );
    assert_eq!(s.x(), 10.6 - rules.radius);
    // The tie: at a square footprint's centre the four faces are as near, and -x wins, onto min - r by bits.
    let square = world_of(&[block([0.0, 0.0, 0.0], [2.0, 3.0, 2.0])]);
    let mut s = Walker::standing(&rules, 1.0, 1.0, 0.0);
    s.tick(&square, &rules, (0.0, 0.0), false);
    assert_eq!(
        (s.x().to_bits(), s.z().to_bits()),
        ((0.0_f32 - rules.radius).to_bits(), 1.0_f32.to_bits())
    );
}

/// One tick's end in rust-reviewer's made cases, by bits: x, z, feet, and the speed's x, z and y.
type TickEnd = [u32; 6];

/// The wall-first case (b21A), standing, walking +z and walking -x at 6.3: both drives print the same.
#[rustfmt::skip]
const WALL_FIRST: [[TickEnd; 9]; 3] = [
    [
        [0xbecccccd, 0xbe4ccccd, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
        [0xbecccccd, 0xbe4ccccd, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
        [0xbecccccd, 0xbe4ccccd, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
        [0xbecccccd, 0xbe4ccccd, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
        [0xbecccccd, 0xbe4ccccd, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
        [0xbecccccd, 0xbe4ccccd, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
        [0xbecccccd, 0xbe4ccccd, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
        [0xbecccccd, 0xbe4ccccd, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
        [0xbecccccd, 0xbe4ccccd, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
    ],
    [
        [0xbecccccd, 0xbe4ccccd, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
        [0xbecccccd, 0xbe4ccccd, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
        [0xbecccccd, 0xbe4ccccd, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
        [0xbecccccd, 0xbe4ccccd, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
        [0xbecccccd, 0xbe4ccccd, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
        [0xbecccccd, 0xbe4ccccd, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
        [0xbecccccd, 0xbe4ccccd, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
        [0xbecccccd, 0xbe4ccccd, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
        [0xbecccccd, 0xbe4ccccd, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
    ],
    [
        [0xbecccccd, 0xbe4ccccd, 0x00000000, 0xc0c9999a, 0x00000000, 0x00000000],
        [0xbf1c28f6, 0xbe4ccccd, 0x00000000, 0xc0c9999a, 0x00000000, 0x00000000],
        [0xbf51eb86, 0xbe4ccccd, 0x00000000, 0xc0c9999a, 0x00000000, 0x00000000],
        [0xbf83d70b, 0xbe4ccccd, 0x00000000, 0xc0c9999a, 0x00000000, 0x00000000],
        [0xbf9eb853, 0xbe4ccccd, 0x00000000, 0xc0c9999a, 0x00000000, 0x00000000],
        [0xbfb9999b, 0xbe4ccccd, 0x00000000, 0xc0c9999a, 0x00000000, 0x00000000],
        [0xbfd47ae3, 0xbe4ccccd, 0x00000000, 0xc0c9999a, 0x00000000, 0x00000000],
        [0xbfef5c2b, 0xbe4ccccd, 0x00000000, 0xc0c9999a, 0x00000000, 0x00000000],
        [0xc0051eb9, 0xbe4ccccd, 0x00000000, 0xc0c9999a, 0x00000000, 0x00000000],
    ],
];

/// The cap (b21B), standing and walking -z at 6.3, on the prototype's drive.
#[rustfmt::skip]
const SLOT_DRIVE: [[TickEnd; 9]; 2] = [
    [
        [0x3eb0b38b, 0x3e3cfba2, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
        [0x3eb32316, 0x3e4611af, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
        [0x3eb332d7, 0x3e464aa9, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
        [0x3eb33331, 0x3e464bf1, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
        [0x3eb33333, 0x3e464bf8, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
        [0x3eb33333, 0x3e464bf8, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
        [0x3eb33333, 0x3e464bf8, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
        [0x3eb33333, 0x3e464bf8, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
        [0x3eb33333, 0x3e464bf8, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
    ],
    [
        [0x3eb0b38b, 0x3e3cfba2, 0x00000000, 0xbea08b70, 0xbf1a5b46, 0x00000000],
        [0x3eb32316, 0x3e4611af, 0x00000000, 0xbd1f92b4, 0xbd906c08, 0x00000000],
        [0x3eb332d7, 0x3e464aa9, 0x00000000, 0xbd0330e6, 0xbd6d1f26, 0x00000000],
        [0x3eb33331, 0x3e464bf1, 0x00000000, 0xbd028ef8, 0xbd6bf875, 0x00000000],
        [0x3eb33333, 0x3e464bf8, 0x00000000, 0xbd028b52, 0xbd6bf1d1, 0x00000000],
        [0x3eb33333, 0x3e464bf8, 0x00000000, 0xbeccddd4, 0xbf392317, 0x00000000],
        [0x3eb33333, 0x3e464bf8, 0x00000000, 0xbeccddd4, 0xbf392317, 0x00000000],
        [0x3eb33333, 0x3e464bf8, 0x00000000, 0xbeccddd4, 0xbf392317, 0x00000000],
        [0x3eb33333, 0x3e464bf8, 0x00000000, 0xbeccddd4, 0xbf392317, 0x00000000],
    ],
];

/// The cap (b21B) eased from full speed: the same positions, other speeds walking.
#[rustfmt::skip]
const SLOT_EASED: [[TickEnd; 9]; 2] = [
    [
        [0x3eb0b38b, 0x3e3cfba2, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
        [0x3eb32316, 0x3e4611af, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
        [0x3eb332d7, 0x3e464aa9, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
        [0x3eb33331, 0x3e464bf1, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
        [0x3eb33333, 0x3e464bf8, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
        [0x3eb33333, 0x3e464bf8, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
        [0x3eb33333, 0x3e464bf8, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
        [0x3eb33333, 0x3e464bf8, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
        [0x3eb33333, 0x3e464bf8, 0x00000000, 0x00000000, 0x00000000, 0x00000000],
    ],
    [
        [0x3eb0b38b, 0x3e3cfba2, 0x00000000, 0xbea08b70, 0xbf1a5b46, 0x00000000],
        [0x3eb32316, 0x3e4611af, 0x00000000, 0xbc8516f4, 0xbcf0e805, 0x00000000],
        [0x3eb332d7, 0x3e464aa9, 0x00000000, 0xbc453224, 0xbcb2360f, 0x00000000],
        [0x3eb33331, 0x3e464bf1, 0x00000000, 0xbc43f7e0, 0xbcb1188f, 0x00000000],
        [0x3eb33333, 0x3e464bf8, 0x00000000, 0xbc43f12c, 0xbcb11274, 0x00000000],
        [0x3eb33333, 0x3e464bf8, 0x00000000, 0xbe19bf9c, 0xbe8af120, 0x00000000],
        [0x3eb33333, 0x3e464bf8, 0x00000000, 0xbe20ce90, 0xbe91520e, 0x00000000],
        [0x3eb33333, 0x3e464bf8, 0x00000000, 0xbe2128b0, 0xbe91a381, 0x00000000],
        [0x3eb33333, 0x3e464bf8, 0x00000000, 0xbe212d2e, 0xbe91a790, 0x00000000],
    ],
];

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
fn the_wall_pass_runs_again_while_it_moves_him_three_passes_at_most() {
    let rules = his();
    let wall_first = world_of(&[
        block([-2.0, 0.0, 0.2], [0.0, 2.5, 0.5]),
        block([0.0, 0.0, -4.0], [6.0, 2.5, 4.0]),
    ]);
    let slot = world_of(&[
        block([-2.0, 0.0, -2.0], [0.0, 2.5, 0.0]),
        block([0.7, 0.0, -2.0], [2.7, 2.5, 0.0]),
    ]);
    type Made<'a> = (
        &'a str,
        &'a StaticWorld,
        (f32, f32),
        (f32, f32),
        &'a [TickEnd; 9],
        &'a [TickEnd; 9],
    );
    #[rustfmt::skip]
    let cases: [Made; 5] = [
        ("the wall first, standing", &wall_first, (2.8, -0.1), (0.0, 0.0), &WALL_FIRST[0], &WALL_FIRST[0]),
        ("the wall first, walking +z", &wall_first, (2.8, -0.1), (0.0, 1.0), &WALL_FIRST[1], &WALL_FIRST[1]),
        ("the wall first, walking -x", &wall_first, (2.8, -0.1), (-1.0, 0.0), &WALL_FIRST[2], &WALL_FIRST[2]),
        ("the slot, standing", &slot, (0.35, 0.1), (0.0, 0.0), &SLOT_DRIVE[0], &SLOT_EASED[0]),
        ("the slot, walking -z", &slot, (0.35, 0.1), (0.0, -1.0), &SLOT_DRIVE[1], &SLOT_EASED[1]),
    ];
    for (name, statics, (x, z), wish, on_its_drive, eased) in cases {
        for (instant, ends) in [(true, on_its_drive), (false, eased)] {
            let mut s = Walker::standing(&rules, x, z, 0.0);
            s.instant = instant;
            s.row.velocity = V3::new(wish.0 * rules.walk, 0.0, wish.1 * rules.walk);
            for (tick, end) in ends.iter().enumerate() {
                s.tick(statics, &rules, wish, false);
                let (at, speed) = (s.row.position, s.row.velocity);
                let got = [at.x, at.z, at.y, speed.x, speed.z, speed.y].map(f32::to_bits);
                let drive = if instant {
                    "the prototype's drive"
                } else {
                    "eased"
                };
                assert!(s.grounded(), "{name}, {drive}, tick {tick}");
                assert_eq!(got, *end, "{name}, {drive}, tick {tick}");
            }
        }
    }
}

/// The corner stall, fixed (rust-reviewer's block 21, B21-6a; the advisor agent's third ruling, 8): walking straight
/// past a box's corner so that his circle meets the corner's arc, he rounds it and goes on down the box's side, never
/// held. One box x -2 to 0, z -2 to 0, 2.5 m high; starts (x0, 1.0) at feet 0, x0 from 0.0025 to 0.4 m in 2.5 mm
/// steps, walking -z for 40 ticks, with his table and with the test bundle's, at the three speeds, on the prototype's
/// drive and eased from full speed, each tick stepped with the tree and with every shape. Before the fix (the slide's
/// second pass counting the arc it had slid on, at t = 0, again) up to 77 of the 160 starts were held, for up to 38
/// ticks, on C5's own step (`c5-corner-probe.rs.txt`); with it, the fixed run's own worst is no tick without a move, so
/// that is the bar: he moves on every tick, is never inside, and ends below z 0, at or beyond the side's line.
#[test]
fn a_walk_past_a_box_s_corner_rounds_it_and_is_never_held() {
    let set =
        content::load(content::bundle::test_bundle().as_bytes()).expect("the test bundle loads");
    let bundle = Rules::take(&set.movements()[0]).expect("its movement table plays");
    let statics = world_of(&[block([-2.0, 0.0, -2.0], [0.0, 2.5, 0.0])]);
    for (table, base) in [("his table", his()), ("the test bundle", bundle)] {
        for instant in [true, false] {
            let drive = if instant {
                "the prototype's drive"
            } else {
                "eased"
            };
            for speed in SPEEDS {
                let rules = Rules {
                    walk: speed,
                    ..base
                };
                for k in 1..=160_u16 {
                    let x0 = 0.0025 * f32::from(k);
                    let mut s = Walker::standing(&rules, x0, 1.0, 0.0);
                    s.instant = instant;
                    s.row.velocity.z = -speed;
                    for tick in 0..40 {
                        let before = [s.x(), s.z()].map(f32::to_bits);
                        s.tick(&statics, &rules, (0.0, -1.0), false);
                        let at = [s.x(), s.z()].map(f32::to_bits);
                        let case = format!("{table}, {drive}, {speed}, from x {x0}, tick {tick}");
                        assert_ne!(at, before, "{case}: held");
                        assert!(!inside(&statics, &rules, &s.row), "{case}: inside");
                    }
                    assert!(
                        s.z() < 0.0 && s.x() >= rules.radius,
                        "{table}, {drive}, {speed}, from x {x0}: ends at ({}, {})",
                        s.x(),
                        s.z()
                    );
                }
            }
        }
    }
}

/// FLOOR-CYCLE (b) (his answer of 2026-11-29: the ground counts as a top in the landing tick): walking into a low
/// ledge before a tall wall (block 9's pull layout: a 0.55 m step 0.2 m deep, then a 3 m wall) he steps on at most
/// once, falls off it at most once, and then stands still at the ledge's foot to the end, never inside: no bob. The
/// 15 starts, three speeds and three drives of the prototype's walk route (its drive, eased from rest, eased from
/// full speed), 150 ticks each; judged by his steps, his unjumped falls and where he ends (the flicker tally cannot
/// see a fall that ends on the ground). The runs that step on, per drive, are the prototype's final form's
/// (rust-reviewer's block 23, its `b21W` lines with the floor counted: 28, 34 and 28 of 45; his last move on tick 35 at the
/// latest); with the ground left to standing he stepped on and fell off every 10 or 11 ticks for as long as the wish
/// was held (34 and 28 of the 45 eased runs).
#[test]
fn a_walk_into_a_low_ledge_before_a_wall_steps_on_once_and_then_stands_at_its_foot() {
    let statics = world_of(&[
        block([65.0, 0.0, -1.0], [65.2, 0.55, 1.0]),
        block([65.2, 0.0, -1.0], [66.0, 3.0, 1.0]),
    ]);
    #[rustfmt::skip]
    let distances = [0.0_f32, 0.02, 0.05, 0.1, 0.2, 0.3, 0.5, 0.8, 1.07, 1.13, 1.2, 1.5, 2.0, 3.0, 5.0];
    let drives = [
        ("the prototype's drive", true, false, 28),
        ("eased from rest", false, true, 34),
        ("eased from full speed", false, false, 28),
    ];
    for (drive, instant, from_rest, step_on) in drives {
        let mut stepped = 0;
        for speed in SPEEDS {
            let rules = at_walk(speed);
            for d in distances {
                let case = format!("{drive}, {speed}, {d} m from the touch");
                let mut s = Walker::standing(&rules, 65.0 - rules.radius - d, 0.0, 0.0);
                s.instant = instant;
                if !from_rest {
                    s.row.velocity.x = speed;
                }
                let (mut last, mut last_move) = ([s.x(), s.y()].map(f32::to_bits), 0);
                for tick in 0..150 {
                    s.tick(&statics, &rules, (1.0, 0.0), false);
                    assert!(
                        !inside(&statics, &rules, &s.row),
                        "{case}: inside on tick {tick}"
                    );
                    let at = [s.x(), s.y()].map(f32::to_bits);
                    if at != last {
                        (last, last_move) = (at, tick);
                    }
                }
                assert!(
                    s.steps <= 1 && s.falls_unjumped == s.steps,
                    "{case}: steps {}, unjumped falls {}",
                    s.steps,
                    s.falls_unjumped
                );
                assert_eq!(
                    (s.x(), s.y(), s.grounded()),
                    (65.2 - rules.radius, 0.0, true),
                    "{case}"
                );
                assert!(
                    last_move <= 35,
                    "{case}: he still moved on tick {last_move}"
                );
                stepped += s.steps;
            }
        }
        assert_eq!(stepped, step_on, "{drive}: the runs that step on");
    }
}

/// The stamina, on his table and on the test text (row 42, block 19's corrected rule, which his sandbox's
/// movement.ts:68-84 agrees with; the counts are the exact integer rule's, STAMINA-TICK (a)): sprinting from full he
/// drains for 210 / 240 ticks and sprints on all but the last, which leaves exactly 0 and locks him; still holding the
/// sprint he refills 45 / 30 ticks to exactly the return level, sprints again on that tick without a drain, then 63 /
/// 60 more; released at 0 he is full after exactly 150 / 120 ticks and never above; Shift with no move drains nothing;
/// a move without Shift refills; 100 ticks of sprint, 10 off, then Shift again sprints at once; a jump's airborne ticks
/// drain; the sprint's two flags change on exactly those ticks; and the speed eases toward his sprint on a sprinting
/// tick only.
#[test]
fn the_stamina_tick_by_tick_on_both_tables() {
    let open = world_of(&[]);
    let test_text = {
        let tree = content::json::parse(content::movement::TEST_TEXT.as_bytes())
            .expect("the test text parses");
        Rules::take(&content::movement::read(&tree).expect("a movement table")).expect("it plays")
    };
    use crate::soldiers::{SPRINT_LOCKED, SPRINTING};
    for (rules, sprint_ticks, back_ticks, again_ticks, fill_ticks) in [
        (his(), 210_u32, 45_u32, 63_u32, 150_u32),
        (test_text, 240, 30, 60, 120),
    ] {
        let flags = |s: &Walker| {
            (
                s.row.flags & SPRINTING != 0,
                s.row.flags & SPRINT_LOCKED != 0,
            )
        };
        let mut s = Walker::standing(&rules, 0.0, 0.0, 0.0);
        s.instant = false;
        let sprint = Intent {
            wish: (1.0, 0.0),
            sprint: true,
            jump: false,
            aim: false,
        };
        let tick = |s: &mut Walker, intent: Intent| {
            let before = s.row.velocity.x;
            let mut found = [0; MAX_SHAPES];
            step_soldier_by(
                tree as Finder,
                &rules,
                &open,
                &mut s.counts,
                &mut found,
                &mut s.row,
                intent,
            );
            let target = if s.row.flags & SPRINTING != 0 {
                rules.sprint
            } else {
                rules.walk
            };
            let share = if intent.wish == (0.0, 0.0) {
                rules.ease_stop
            } else {
                rules.ease_up
            };
            let eased = before + (intent.wish.0 * target - before) * share;
            let eased = if eased * eased < 1e-4 * 1e-4 {
                0.0
            } else {
                eased
            };
            assert_eq!(
                s.row.velocity.x.to_bits(),
                eased.to_bits(),
                "the speed's target"
            );
        };
        for t in 1..=sprint_ticks {
            tick(&mut s, sprint);
            assert_eq!(
                s.row.stamina,
                rules.stamina_full - u64::from(t) * rules.drain
            );
            assert_eq!(
                flags(&s),
                (t < sprint_ticks, t == sprint_ticks),
                "S1 tick {t}"
            );
        }
        for t in 1..=back_ticks {
            tick(&mut s, sprint);
            assert_eq!(s.row.stamina, u64::from(t) * rules.refill);
            assert_eq!(flags(&s), (t == back_ticks, t < back_ticks), "S2 tick {t}");
        }
        assert_eq!(s.row.stamina, rules.returns_at);
        for t in 1..=again_ticks {
            tick(&mut s, sprint);
            assert_eq!(
                flags(&s),
                (t < again_ticks, t == again_ticks),
                "S2 again, tick {t}"
            );
        }
        assert_eq!(s.row.stamina, 0);
        for t in 1..=fill_ticks + 5 {
            tick(
                &mut s,
                Intent {
                    wish: (0.0, 0.0),
                    sprint: false,
                    jump: false,
                    aim: false,
                },
            );
            let want = u64::min(u64::from(t) * rules.refill, rules.stamina_full);
            assert_eq!(s.row.stamina, want, "S3 tick {t}");
            assert_eq!(
                s.row.stamina == rules.stamina_full,
                t >= fill_ticks,
                "S3 tick {t}"
            );
        }
        // S4 and S5: Shift with no move, a move without Shift: neither drains.
        let full = rules.stamina_full;
        tick(
            &mut s,
            Intent {
                wish: (0.0, 0.0),
                sprint: true,
                jump: false,
                aim: false,
            },
        );
        assert_eq!(
            (s.row.stamina, flags(&s)),
            (full, (false, false)),
            "S4: Shift with no move drains nothing"
        );
        tick(
            &mut s,
            Intent {
                wish: (1.0, 0.0),
                sprint: false,
                jump: false,
                aim: false,
            },
        );
        assert_eq!((s.row.stamina, flags(&s)), (full, (false, false)));
        // S6: 100 ticks of sprint, 10 off, then Shift again sprints at once.
        for _ in 0..100 {
            tick(&mut s, sprint);
        }
        for _ in 0..10 {
            tick(
                &mut s,
                Intent {
                    wish: (1.0, 0.0),
                    sprint: false,
                    jump: false,
                    aim: false,
                },
            );
        }
        tick(&mut s, sprint);
        assert_eq!(s.row.stamina, full - 101 * rules.drain + 10 * rules.refill);
        assert_eq!(flags(&s), (true, false));
        // S7: a jump while sprinting; its airborne ticks drain too.
        let before = s.row.stamina;
        tick(
            &mut s,
            Intent {
                wish: (1.0, 0.0),
                sprint: true,
                jump: true,
                aim: false,
            },
        );
        let mut airborne = 0_u32;
        while s.row.flags & GROUNDED == 0 {
            tick(&mut s, sprint);
            airborne += 1;
        }
        assert!(airborne > 10);
        assert_eq!(
            s.row.stamina,
            before - u64::from(airborne + 1) * rules.drain
        );
    }
}

/// Aiming down the sights, on his table and on the test text (4d's sights rule; rust-reviewer's read, tests 1 to 6).
/// While he aims his speed across the map eases toward the aimed walk, by the ground's shares and in the air by the
/// air's, and settles there; the flag is set on exactly the aimed ticks; with Shift and a move held he never sprints
/// and his stamina refills by a tick's share; a sprint ends on the very tick the aiming starts and starts again on
/// the very tick it ends; a locked sprint's lock ends on the same tick aiming or not; and a jump while aiming leaves
/// the ground and comes back to it tick for tick as one without, to the bit.
#[test]
fn the_aimed_walk_tick_by_tick_on_both_tables() {
    use crate::soldiers::{AIMING, SPRINT_LOCKED, SPRINTING};
    let open = world_of(&[]);
    let test_text = {
        let tree = content::json::parse(content::movement::TEST_TEXT.as_bytes())
            .expect("the test text parses");
        Rules::take(&content::movement::read(&tree).expect("a movement table")).expect("it plays")
    };
    for (rules, lock_ticks, back_ticks) in [(his(), 210_u32, 45_u32), (test_text, 240, 30)] {
        // The aimed walk is a speed of its own, under the walk: else the cases below would show nothing.
        assert!(0.0 < rules.ads && rules.ads < rules.walk && rules.walk < rules.sprint);
        let step = |s: &mut Walker, intent: Intent| {
            let mut found = [0; MAX_SHAPES];
            step_soldier_by(
                tree as Finder,
                &rules,
                &open,
                &mut s.counts,
                &mut found,
                &mut s.row,
                intent,
            );
        };
        let flag = |s: &Walker, bit: u8| s.row.flags & bit != 0;
        let intent = |sprint: bool, jump: bool, aim: bool| Intent {
            wish: (1.0, 0.0),
            sprint,
            jump,
            aim,
        };
        let eased = |before: f32, target: f32, share: f32| before + (target - before) * share;

        // 1, on the ground: from rest, every tick's speed is the easing toward the aimed walk, and it settles there.
        let mut s = Walker::standing(&rules, 0.0, 0.0, 0.0);
        s.instant = false;
        for t in 1..=200 {
            let before = s.row.velocity.x;
            step(&mut s, intent(false, false, true));
            let want = eased(before, rules.ads, rules.ease_up);
            assert_eq!(s.row.velocity.x.to_bits(), want.to_bits(), "tick {t}");
            assert!(flag(&s, AIMING) && flag(&s, GROUNDED), "tick {t}");
        }
        let settled = s.row.velocity.x;
        assert!(
            settled <= rules.ads && rules.ads - settled <= rules.ads * 1e-5,
            "he settled at {settled} m/s, and the aimed walk is {} m/s",
            rules.ads
        );
        // The tick the button is let go, the flag is clear and the walk is the target again.
        step(&mut s, intent(false, false, false));
        let want = eased(settled, rules.walk, rules.ease_up);
        assert_eq!(s.row.velocity.x.to_bits(), want.to_bits());
        assert!(!flag(&s, AIMING));

        // 1, in the air: a fall from 40 m, aiming all the way: the air's share, the same target.
        let mut s = Walker::falling(&rules, 0.0, 0.0, 40.0);
        s.instant = false;
        let mut airborne = 0_u32;
        while !flag(&s, GROUNDED) {
            let before = s.row.velocity.x;
            step(&mut s, intent(true, false, true));
            if flag(&s, GROUNDED) {
                break;
            }
            let want = eased(before, rules.ads, rules.ease_up_air);
            assert_eq!(
                s.row.velocity.x.to_bits(),
                want.to_bits(),
                "air tick {airborne}"
            );
            assert!(flag(&s, AIMING) && !flag(&s, SPRINTING));
            airborne += 1;
        }
        assert!(
            airborne >= 50,
            "the fall lasted {airborne} ticks: too short to ease"
        );
        assert!(s.row.velocity.x <= rules.ads && s.row.velocity.x > 0.0);

        // 2: aim, Shift and a move, from a bar that 100 ticks of sprint drained: never a sprint, and a tick's refill.
        let mut s = Walker::standing(&rules, 0.0, 0.0, 0.0);
        s.instant = false;
        for _ in 0..100 {
            step(&mut s, intent(true, false, false));
        }
        assert!(flag(&s, SPRINTING));
        // 3: the very tick the aiming starts, the sprint is off and the target is the aimed walk.
        let (before, stamina) = (s.row.velocity.x, s.row.stamina);
        step(&mut s, intent(true, false, true));
        let want = eased(before, rules.ads, rules.ease_up);
        assert_eq!(s.row.velocity.x.to_bits(), want.to_bits());
        assert!(flag(&s, AIMING) && !flag(&s, SPRINTING) && !flag(&s, SPRINT_LOCKED));
        assert_eq!(s.row.stamina, stamina + rules.refill);
        for t in 2..=20_u64 {
            step(&mut s, intent(true, false, true));
            assert!(flag(&s, AIMING) && !flag(&s, SPRINTING), "tick {t}");
            let want = u64::min(stamina + t * rules.refill, rules.stamina_full);
            assert_eq!(s.row.stamina, want, "tick {t}");
        }
        // 4: the very tick the aiming ends with Shift still held, he sprints: the sprint is the target, and it drains.
        let (before, stamina) = (s.row.velocity.x, s.row.stamina);
        step(&mut s, intent(true, false, false));
        let want = eased(before, rules.sprint, rules.ease_up);
        assert_eq!(s.row.velocity.x.to_bits(), want.to_bits());
        assert!(!flag(&s, AIMING) && flag(&s, SPRINTING));
        assert_eq!(s.row.stamina, stamina - rules.drain);

        // 5: two soldiers run their bars dry and are locked. One then aims with Shift held, the other only holds
        // Shift: the lock ends on the same tick for both, at the return level; on that tick the one sprints and the
        // aiming one does not, and from then on the aiming one's bar keeps filling.
        let (mut aiming, mut plain) = (
            Walker::standing(&rules, 0.0, 0.0, 0.0),
            Walker::standing(&rules, 0.0, 0.0, 0.0),
        );
        (aiming.instant, plain.instant) = (false, false);
        for _ in 0..lock_ticks {
            step(&mut aiming, intent(true, false, false));
            step(&mut plain, intent(true, false, false));
        }
        assert!(flag(&aiming, SPRINT_LOCKED) && flag(&plain, SPRINT_LOCKED));
        assert_eq!((aiming.row.stamina, plain.row.stamina), (0, 0));
        for t in 1..=back_ticks {
            step(&mut aiming, intent(true, false, true));
            step(&mut plain, intent(true, false, false));
            assert_eq!(aiming.row.stamina, plain.row.stamina, "tick {t}");
            let locked = (flag(&aiming, SPRINT_LOCKED), flag(&plain, SPRINT_LOCKED));
            assert_eq!(locked, (t < back_ticks, t < back_ticks), "tick {t}");
            let sprinting = (flag(&aiming, SPRINTING), flag(&plain, SPRINTING));
            assert_eq!(sprinting, (false, t == back_ticks), "tick {t}");
        }
        assert_eq!(aiming.row.stamina, rules.returns_at);
        step(&mut aiming, intent(true, false, true));
        step(&mut plain, intent(true, false, false));
        assert_eq!(
            (aiming.row.stamina, plain.row.stamina),
            (
                rules.returns_at + rules.refill,
                rules.returns_at - rules.drain
            )
        );

        // 6: a jump while aiming and one without, each from a walk at its own speed: he leaves with the take-off
        // speed less a tick of gravity, and his height, his speed up and whether he stands are the same bits on
        // every tick until both have landed. Space held jumps while he aims.
        let (mut aiming, mut plain) = (
            Walker::standing(&rules, 0.0, 0.0, 0.0),
            Walker::standing(&rules, 0.0, 0.0, 0.0),
        );
        (aiming.instant, plain.instant) = (false, false);
        for _ in 0..30 {
            step(&mut aiming, intent(false, false, true));
            step(&mut plain, intent(false, false, false));
        }
        step(&mut aiming, intent(false, true, true));
        step(&mut plain, intent(false, true, false));
        assert_eq!(
            aiming.row.velocity.y.to_bits(),
            (rules.take_off - rules.g_dt).to_bits()
        );
        let mut airborne = 0_u32;
        loop {
            let vertical = |s: &Walker| {
                (
                    s.row.position.y.to_bits(),
                    s.row.velocity.y.to_bits(),
                    flag(s, GROUNDED),
                )
            };
            assert_eq!(vertical(&aiming), vertical(&plain), "air tick {airborne}");
            if flag(&aiming, GROUNDED) {
                break;
            }
            assert!(flag(&aiming, AIMING) && !flag(&plain, AIMING));
            step(&mut aiming, intent(false, false, true));
            step(&mut plain, intent(false, false, false));
            airborne += 1;
        }
        assert!(airborne > 10, "{airborne} ticks in the air");
        assert_eq!(aiming.row.position.y, 0.0);
        // Aiming, he covered less ground than walking, on the ground and through the jump.
        assert!(aiming.row.position.x < plain.row.position.x - 1.0);
    }
}

/// The bounds (row 43; MOVE-RULES row 8 (a): they are walls, and the speed into them is dropped), on the test
/// scene's bounds (x -32 to 80, z -24 to 24, top 20): walking into each side at every speed he ends exactly on its
/// limit (the side less his radius, by bits) with no speed into it; a diagonal move along a side slides along it with
/// the speed along it kept, and into a corner stops on both limits; 10,000 seeded starts within 1 m of a side at
/// 13.27 m/s, none past a limit; a row fed a centre past a limit is put on it the same tick; under a made map's top at
/// 2.0 a jump stops his feet at exactly 0.20, his upward speed 0, then he falls and lands. B6, a known edge, pinned: a
/// centre inside a block flush with a side, nearer that side, is pushed past the side and the bounds put him back on
/// the limit, inside the block's reach (only a fed row or a spawn inside a shape meets it).
#[test]
fn the_bounds_are_walls() {
    let scene = bounded_world([-32.0, 0.0, -24.0], [80.0, 20.0, 24.0], &[]);
    let r = his().radius;
    let limits = [
        (-1.0_f32, 0.0_f32, -32.0 + r),
        (1.0, 0.0, 80.0 - r),
        (0.0, -1.0, -24.0 + r),
        (0.0, 1.0, 24.0 - r),
    ];
    for speed in SPEEDS {
        let rules = at_walk(speed);
        for (wx, wz, limit) in limits {
            let (x0, z0) = if wx != 0.0 {
                (limit - wx * 2.0, 0.0)
            } else {
                (0.0, limit - wz * 2.0)
            };
            let mut s = Walker::standing(&rules, x0, z0, 0.0);
            for _ in 0..30 {
                s.tick(&scene, &rules, (wx, wz), false);
            }
            let (at, into) = if wx != 0.0 {
                (s.x(), s.row.velocity.x)
            } else {
                (s.z(), s.row.velocity.z)
            };
            assert_eq!(
                (at.to_bits(), into),
                (limit.to_bits(), 0.0),
                "into the side ({wx}, {wz}) at {speed}"
            );
        }
        let d = (f32::from(89_i8) / 127.0, f32::from(89_i8) / 127.0);
        let mut s = Walker::standing(&rules, 79.0, 0.0, 0.0);
        for _ in 0..10 {
            s.tick(&scene, &rules, d, false);
        }
        assert_eq!(s.x(), 80.0 - r);
        let along = s.row.velocity.z / (d.1 * speed);
        assert!(
            along == 1.0 || from_rest() && along > 0.98,
            "the speed along the side is kept: {along}"
        );
        for _ in 0..200 {
            s.tick(&scene, &rules, d, false);
        }
        assert_eq!(
            (s.x(), s.z()),
            (80.0 - r, 24.0 - r),
            "into the corner at {speed}"
        );
    }
    // The sweep itself stops him on a side's limit (the bounds' put-back after the wall pass would hide a sweep that
    // went past it).
    let rules = his();
    let (mut found, mut counts) = ([0; MAX_SHAPES], QueryCounts::default());
    let near = Near::around(&scene, &mut found, (79.0, 0.0), 2.0, &mut counts);
    let (x, _) = crate::body::sweep_circle(
        &near,
        &rules,
        &mut counts,
        (79.0, 0.0),
        (0.7, 0.0),
        0.0,
        None,
    );
    assert_eq!(
        x.to_bits(),
        (80.0_f32 - rules.radius).to_bits(),
        "the sweep onto the +x limit"
    );
    let rules = at_walk(13.27);
    let mut seed = 0x2545_f491_u32;
    let mut next = || {
        seed ^= seed << 13;
        seed ^= seed >> 17;
        seed ^= seed << 5;
        (seed % 10_000) as f32 / 10_000.0
    };
    for _ in 0..10_000 {
        let (wx, wz, limit) = limits[(next() * 4.0) as usize % 4];
        let back = 1.0 * next();
        let (x0, z0) = if wx != 0.0 {
            (limit - wx * back, next() * 40.0 - 20.0)
        } else {
            (next() * 100.0 - 30.0, limit - wz * back)
        };
        let angle = next() * 2.0 - 1.0;
        let length = (1.0 + angle * angle).sqrt();
        let wish = if wx != 0.0 {
            (wx / length, angle / length)
        } else {
            (angle / length, wz / length)
        };
        let mut s = Walker::standing(&rules, x0, z0, 0.0);
        s.tick(&scene, &rules, wish, false);
        s.tick(&scene, &rules, wish, false);
        assert!(s.x() >= -32.0 + r && s.x() <= 80.0 - r && s.z() >= -24.0 + r && s.z() <= 24.0 - r);
    }
    let rules = his();
    let mut s = Walker::standing(&rules, 85.0, -30.0, 0.0);
    s.tick(&scene, &rules, (0.0, 0.0), false);
    assert_eq!(
        (s.x(), s.z()),
        (80.0 - r, -24.0 + r),
        "a fed centre past two limits"
    );
    let low = bounded_world([-10.0, 0.0, -10.0], [10.0, 2.0, 10.0], &[]);
    let mut s = Walker::standing(&rules, 0.0, 0.0, 0.0);
    let mut highest = 0.0_f32;
    let mut stopped = false;
    for t in 0..60 {
        s.tick(&low, &rules, (0.0, 0.0), t == 0);
        if s.y() > highest {
            highest = s.y();
            stopped = s.row.velocity.y == 0.0;
        }
        if t > 0 && s.grounded() {
            break;
        }
    }
    assert_eq!(highest.to_bits(), (2.0_f32 - rules.height).to_bits());
    assert!(stopped && s.grounded() && s.y() == 0.0);
    // B6.
    let flush = bounded_world(
        [0.0, 0.0, -10.0],
        [20.0, 20.0, 10.0],
        &[block([0.0, 0.0, -1.0], [2.0, 3.0, 1.0])],
    );
    let mut s = Walker::standing(&rules, 0.5, 0.0, 0.0);
    s.tick(&flush, &rules, (0.0, 0.0), false);
    assert_eq!((s.x(), s.z()), (0.0 + r, 0.0), "B6: back on the limit");
    assert!(
        inside(&flush, &rules, &s.row),
        "B6: still inside the block's reach"
    );
}

/// His table with air control 50 % and a stop time of 0.25 s (his speed-up time stays 0.164 s): a made table on
/// which the four easing shares all differ.
fn made_table() -> Rules {
    let text = include_str!("../../../content/movement/soldier.json");
    let Ok(content::bundle::Document::Movement(mut movement)) =
        content::bundle::load_file("movement/soldier.json", text.as_bytes())
    else {
        panic!("his movement table");
    };
    movement.air_control_pct = 50.0;
    movement.stop_time_to_10pct_s = 0.25;
    Rules::take(&movement).expect("the made table plays")
}

/// The easing's order and choice (the advisor agent's rulings 3 and 4; his sandbox's movement.ts:91-108 at
/// be608cad): the share is chosen by the grounded flag as the tick began, before the jump and the landing, and by the
/// wish, not by whether the speed rises. On the made table each case's tick must ease with the share named, and that
/// share must give other bits than the one a wrong order would take: (a) the jump tick, the ground's; (b) a landing
/// in standing, and (c) one through the crossing, the air's; (d) a walk-off tick, the ground's; (e) an in-air
/// step-up, the air's; (f) the sprint released with the wish held (the target falls), and (g) a reversal with the
/// wish held, the speed-up share.
#[test]
fn the_easing_takes_its_share_from_the_tick_s_start_and_from_the_wish() {
    let rules = made_table();
    assert!(rules.ease_up != rules.ease_stop && rules.ease_up_air != rules.ease_up);
    let open = world_of(&[
        block([10.0, 0.0, -2.0], [12.0, 1.0, 2.0]),
        block([20.0, 0.0, -2.0], [22.0, 0.5, 2.0]),
    ]);
    let run = |row: Soldier, intent: Intent| {
        let mut row = row;
        let mut found = [0; MAX_SHAPES];
        let mut counts = QueryCounts::default();
        step_soldier_by(
            tree as Finder,
            &rules,
            &open,
            &mut counts,
            &mut found,
            &mut row,
            intent,
        );
        row
    };
    let eased = |v: f32, target: f32, share: f32| v + (target - v) * share;
    let check =
        |name: &str, before: Soldier, intent: Intent, target: f32, right: f32, wrong: f32| {
            let after = run(before, intent);
            let (want, other) = (
                eased(before.velocity.x, target, right),
                eased(before.velocity.x, target, wrong),
            );
            assert_ne!(
                want.to_bits(),
                other.to_bits(),
                "{name}: the case cannot tell the shares apart"
            );
            assert_eq!(after.velocity.x.to_bits(), want.to_bits(), "{name}");
            after
        };
    let walk = Intent {
        wish: (1.0, 0.0),
        sprint: false,
        jump: false,
        aim: false,
    };
    let moving = |x: f32, y: f32, vx: f32, vy: f32, grounded: bool| {
        let mut s = Walker::standing(&rules, x, 0.0, y);
        s.row.velocity = V3::new(vx, vy, 0.0);
        if !grounded {
            s.row.flags &= !GROUNDED;
        }
        s.row
    };
    // (a) The jump tick: he stood as it began.
    let after = check(
        "the jump tick",
        moving(0.0, 0.0, 1.0, 0.0, true),
        Intent { jump: true, ..walk },
        rules.walk,
        rules.ease_up,
        rules.ease_up_air,
    );
    assert!(after.flags & GROUNDED == 0 && after.velocity.y > 0.0);
    // (b) A landing in standing: falling onto the ground this tick.
    let after = check(
        "a landing in standing",
        moving(0.0, 0.01, 1.0, -1.0, false),
        walk,
        rules.walk,
        rules.ease_up_air,
        rules.ease_up,
    );
    assert!(after.flags & GROUNDED != 0 && after.position.y == 0.0);
    // (c) A landing through the crossing: falling past the 1.0 m block's top within this tick, over its middle.
    let after = check(
        "a landing through the crossing",
        moving(11.0, 1.05, 1.0, -3.0, false),
        walk,
        rules.walk,
        rules.ease_up_air,
        rules.ease_up,
    );
    assert!(after.flags & GROUNDED != 0 && after.position.y == 1.0);
    // (d) A walk-off: standing at the 1.0 m block's far edge, walking off it this tick.
    let after = check(
        "a walk-off",
        moving(12.14, 1.0, 3.0, 0.0, true),
        walk,
        rules.walk,
        rules.ease_up,
        rules.ease_up_air,
    );
    assert!(after.flags & GROUNDED == 0, "he walked off: {after:?}");
    // (e) An in-air step-up: rising beside the 0.5 m block, his feet within the step of its top.
    let after = check(
        "an in-air step-up",
        moving(19.7, 0.2, 3.0, 2.0, false),
        walk,
        rules.walk,
        rules.ease_up_air,
        rules.ease_up,
    );
    assert!(
        after.flags & GROUNDED != 0 && after.position.y == 0.5,
        "he stepped up: {after:?}"
    );
    // (f) The sprint released, the wish held: the target falls, and the share is still the speed-up's.
    check(
        "the sprint released",
        moving(0.0, 0.0, rules.sprint, 0.0, true),
        walk,
        rules.walk,
        rules.ease_up,
        rules.ease_stop,
    );
    // (g) A reversal, the wish held: the speed-up share.
    let back = Intent {
        wish: (-1.0, 0.0),
        ..walk
    };
    check(
        "a reversal",
        moving(0.0, 0.0, rules.walk, 0.0, true),
        back,
        -rules.walk,
        rules.ease_up,
        rules.ease_stop,
    );
}

/// The step's allowance is the five-millimetre line (row 6's plant): on his table (step 0.55 m with 5 mm), a 0.553 m
/// step is gained and a 0.556 m step stops him, at every speed; and the snap's slope is read under his foot, not
/// under his centre (row 18's plant): walking down the 50 % ramp along its side edge, his centre 0.1 m off it and his
/// foot over it, he stays on the slope with no tick in the air.
#[test]
fn the_five_millimetre_line_and_the_snap_along_a_ramp_s_edge() {
    let statics = world_of(&[
        block([30.0, 0.0, -10.0], [32.0, 0.553, -8.0]),
        block([34.0, 0.0, -10.0], [36.0, 0.556, -8.0]),
    ]);
    for speed in SPEEDS {
        let rules = at_walk(speed);
        for (face, top, gained) in [(30.0_f32, 0.553_f32, true), (34.0, 0.556, false)] {
            let mut s = Walker::standing(&rules, face - rules.radius - 1.2, -9.0, 0.0);
            for _ in 0..60 {
                s.tick(&statics, &rules, (1.0, 0.0), false);
                if s.x() >= face + 1.0 {
                    break;
                }
            }
            if gained {
                assert_eq!(
                    (s.y(), s.grounded()),
                    (top, true),
                    "the {top} m step at {speed}"
                );
            } else {
                assert!(
                    s.y() == 0.0 && s.x() <= face - rules.radius + 1e-4,
                    "the {top} m step at {speed}: x {}",
                    s.x()
                );
            }
        }
    }
    let statics = world_of(&yard());
    let rules = at_walk(13.27);
    let mut s = Walker::standing(&rules, 47.0, 9.9, 1.5);
    for _ in 0..40 {
        s.tick(&statics, &rules, (-1.0, 0.0), false);
        if s.x() <= 39.0 {
            break;
        }
    }
    assert_eq!(
        (s.airborne_ticks, s.y(), s.grounded()),
        (0, 0.0, true),
        "along the steep ramp's edge"
    );
}

/// The steep piece (his SLOPE-SCENE (a)): a ramp 1 m long and 1.5 m high, 56.3 degrees, with its foot at `foot`, and
/// the platform 3 m deep behind it; it rises toward +x (`up` 1) or -x (`up` -1).
fn steep_piece(foot: f32, up: f32) -> StaticWorld {
    let span = |a: f32, b: f32| if up > 0.0 { (a, b) } else { (b, a) };
    let (r0, r1) = span(foot, foot + up);
    let (p0, p1) = span(foot + up, foot + up * 4.0);
    world_of(&[
        ramp([r0, 0.0, 8.0], [r1, 1.5, 12.0], 0, up > 0.0),
        block([p0, 0.0, 8.0], [p1, 1.5, 12.0]),
    ])
}

/// Where the piece's foot stands in the tests below, and the way it rises: the rounding differs by place.
const FEET: [(f32, f32); 6] = [
    (57.0, 1.0),
    (57.0, -1.0),
    (9.0, 1.0),
    (3.0, -1.0),
    (-31.0, 1.0),
    (120.0, -1.0),
];

/// His SLOPE-WHERE (b): "a steeper surface cannot be stood on". Walked at from below, straight, at a slant or at its
/// corner, a ramp over the limit stops his body at its foot as a wall there would, to the bit and for as long as he
/// presses on; he never rises, never leaves the ground and is never inside it. One no higher than a step is no wall:
/// he steps over it onto what lies behind.
#[test]
fn a_ramp_over_the_limit_is_refused_at_its_foot() {
    for (foot, up) in FEET {
        let statics = steep_piece(foot, up);
        for speed in SPEEDS {
            let rules = at_walk(speed);
            for (z, wish, stops) in [
                (10.0, (up, 0.0), true),
                (8.05, (up, 0.0), true),
                (8.6, (up * 0.8, 0.6), false),
                (7.75, (up, 0.0), false),
            ] {
                let mut s = Walker::standing(&rules, foot - up * 2.0, z, 0.0);
                for tick in 0..120 {
                    s.tick(&statics, &rules, wish, false);
                    let at = format!("{foot} {up} at {speed} from z {z}, tick {tick}");
                    assert!(!inside(&statics, &rules, &s.row), "{at}: inside");
                    assert_eq!((s.y(), s.grounded()), (0.0, true), "{at}");
                    if stops && tick >= 60 {
                        assert_eq!(s.x(), foot - up * rules.radius, "{at}");
                    }
                }
            }
            for high in [0.3_f32, 0.55] {
                let lip = world_of(&[
                    ramp([59.8, 0.0, 8.0], [60.0, high, 12.0], 0, true),
                    block([60.0, 0.0, 8.0], [70.0, high, 12.0]),
                ]);
                let mut s = Walker::standing(&rules, 57.0, 10.0, 0.0);
                for _ in 0..30 {
                    s.tick(&lip, &rules, (1.0, 0.0), false);
                }
                assert!(
                    s.x() > 61.5 && s.y() == high,
                    "a lip of {high} m: {}",
                    s.x()
                );
            }
        }
    }
}

/// The limit is judged in whole millimetres of the map: a ramp 1 m long and exactly 1 m high is walked up wherever it
/// stands and whichever way it rises, though its corners' own 32-bit numbers make it a hair steeper than 45 degrees
/// where they lie on two sides of a power of two; one a millimetre higher is not.
#[test]
fn the_limit_holds_both_sides_of_45_in_millimetres() {
    let rules = his();
    let (mut hairs, mut walked) = (0, 0);
    // Low corners in whole centimetres, up to 1 m before 1, 2, 4 ... 64 m from the middle, on both sides of it.
    let places = (0..7).flat_map(|power| (1..100).step_by(7).map(move |by| (100 << power) - by));
    for low_cm in places.flat_map(|cm: i32| [cm, -cm - 100]) {
        let (low, high_end) = (low_cm as f32 / 100.0, (low_cm + 100) as f32 / 100.0);
        for (axis, up) in [(0, true), (0, false), (2, true), (2, false)] {
            let end = if up { high_end } else { low };
            let way = if up { 1.0 } else { -1.0 };
            for (high, walks) in [(0.999_f32, true), (1.0, true), (1.001, false)] {
                let (mut min, mut max) = ([-3.0, 0.0, -3.0], [3.0, high, 3.0]);
                (min[axis], max[axis]) = (low, high_end);
                let statics = world_of(&[ramp(min, max, axis, up)]);
                let from = end - way * 1.6;
                let (x, z) = if axis == 0 { (from, 0.0) } else { (0.0, from) };
                let mut s = Walker::standing(&rules, x, z, 0.0);
                let wish = if axis == 0 { (way, 0.0) } else { (0.0, way) };
                for _ in 0..6 {
                    s.tick(&statics, &rules, wish, false);
                }
                let gained = s.y() > 0.3;
                assert_eq!(
                    gained,
                    walks,
                    "{high} m high from {low} on {axis}: {}",
                    s.y()
                );
                walked += u32::from(gained);
                hairs += u32::from(high == 1.0 && high_end - low < 1.0);
            }
        }
    }
    assert_eq!(walked, 7 * 15 * 2 * 4 * 2);
    assert_eq!(hairs, 176, "of the 840 at 45 degrees, a hair steeper");
}

/// The box a too-steep ramp leads to is a wall like any other: with a ramp shorter than his radius before it, so that
/// his body reaches the box itself, he stops at the ramp's foot and is neither let into the box nor lifted onto it.
#[test]
fn a_box_at_a_steep_ramp_s_head_is_a_wall() {
    for length in [0.2_f32, 0.3] {
        let statics = world_of(&[
            ramp([60.0 - length, 0.0, 8.0], [60.0, 0.8, 12.0], 0, true),
            block([60.0, 0.0, 8.0], [63.0, 0.8, 12.0]),
        ]);
        for speed in SPEEDS {
            let rules = at_walk(speed);
            let mut s = Walker::standing(&rules, 57.0, 10.0, 0.0);
            for tick in 0..60 {
                s.tick(&statics, &rules, (1.0, 0.0), false);
                let at = format!("{length} m at {speed}, tick {tick}: x {}", s.x());
                assert!(!inside(&statics, &rules, &s.row), "{at}");
                assert_eq!((s.y(), s.grounded()), (0.0, true), "{at}");
            }
            assert!((s.x() - (60.0 - length - rules.radius)).abs() < 1e-4);
        }
    }
}

/// "... and the soldier slides off it." Slowly off the platform over its steep side, or dropped onto the slope, he
/// comes down along it, never up, never held, never thrown, lands with his body at its foot and stands there. At a run
/// he goes over the slope and lands beyond it; and from 1 m before it a jump gains the platform.
#[test]
fn a_too_steep_face_is_slid_down_to_its_foot() {
    for (foot, up) in FEET {
        let statics = steep_piece(foot, up);
        let from_foot = |s: &Walker| (s.x() - foot) * up;
        // Off its edge at a slow walk, letting go once he falls; then dropped onto it from 3 m, at rest.
        let off_the_edge = [0.05_f32, 0.15, 0.3, 1.0, 2.0, 3.0].map(|slow| (slow, 1.1));
        let dropped = [0.1_f32, 0.35, 0.5, 0.8].map(|part| (0.0, part));
        for (slow, from) in off_the_edge.into_iter().chain(dropped) {
            let (rules, x) = (at_walk(slow), foot + up * from);
            let mut s = if slow > 0.0 {
                Walker::standing(&rules, x, 10.0, 1.5)
            } else {
                Walker::falling(&rules, x, 10.0, 3.0)
            };
            let mut landed = false;
            for tick in 0..400 {
                let (before, stood) = (s.row.position, s.grounded());
                let off = !stood || landed;
                let wish = if off { 0.0 } else { -up };
                s.tick(&statics, &rules, (wish, 0.0), false);
                let at = format!("{foot} {up} at {slow}, tick {tick}: {:?}", s.row.position);
                assert!(!inside(&statics, &rules, &s.row), "{at}: inside");
                let along = (s.x() - before.x) * up;
                // Along by no more than his fall takes him down the line he is held to (1.4 m along for 1.5 m down).
                let most = (before.y - s.y()) * (1.4 / 1.5) + slow / 30.0 + 1e-4;
                assert!((-most..=0.0).contains(&along), "{at}: moved {along}");
                // The tick he leaves the edge in is level, as off any ledge.
                let falls = s.y() < before.y || stood;
                assert!(s.grounded() || falls, "{at}: held up");
                landed |= !stood && s.grounded();
                if landed {
                    let off = (s.x() - (foot - up * rules.radius)).abs();
                    // From rest he lands with some of his walk left, and may glide off for his stopping time.
                    let glide = if from_rest() { slow * 0.164 } else { 0.0 };
                    assert!(off <= glide && s.y() == 0.0, "{at}");
                }
            }
            assert!(landed, "{foot} {up} at {slow}: he never lands");
        }
        for speed in SPEEDS {
            let rules = at_walk(speed);
            let mut s = Walker::standing(&rules, foot + up * 3.0, 10.0, 1.5);
            while s.y() > 0.0 {
                s.tick(&statics, &rules, (-up, 0.0), false);
                assert!(!inside(&statics, &rules, &s.row));
            }
            // One who slid down it stands a radius before the foot; from rest he clears that by less.
            let clear = if from_rest() { 0.9 } else { 1.5 };
            assert!(from_foot(&s) < -clear, "{speed}: {}", from_foot(&s));
        }
        let rules = his();
        let mut s = Walker::standing(&rules, foot - up * 1.4, 10.0, 0.0);
        s.tick(&statics, &rules, (up, 0.0), true);
        while !s.grounded() {
            s.tick(&statics, &rules, (up, 0.0), false);
        }
        assert_eq!(s.y(), 1.5, "a jump gains the platform");
    }
}

/// What stands at a too-steep ramp's foot, or nearer to it than his radius, stops him as he slides down to it: a wall
/// or another ramp's high back, walked at off the platform or met in a fast fall onto the slope, never lets him through
/// to its other side (netcode-architect's NA-SL-1: he was put a radius before the foot whatever stood there, and then
/// out of the wall's far side). `Walker::tick` holds the tree's candidates to every shape's answer on the way.
#[test]
fn what_stands_at_a_steep_ramp_s_foot_stops_him() {
    let rules = his();
    let (mut through, mut runs) = (Vec::new(), 0);
    for (gap, thick) in [(0.0_f32, 0.2_f32), (0.0, 0.75), (0.1, 0.2), (0.3, 0.3)] {
        for (high, run) in [(1.5_f32, 1.0_f32), (6.0, 5.9), (12.0, 11.9)] {
            let (min, max) = ([-gap - thick, 0.0, 6.0], [-gap, 50.0, 14.0]);
            for wall in [block(min, max), ramp(min, max, 0, true)] {
                let statics = world_of(&[
                    wall,
                    ramp([0.0, 0.0, 8.0], [run, high, 12.0], 0, true),
                    block([run, 0.0, 8.0], [run + 3.0, high, 12.0]),
                ]);
                let walks = [-0.3_f32, -0.6, -1.0].map(|wish| (wish, run + 1.0, high));
                let falls = [0.4_f32, 0.5, 0.6].into_iter().flat_map(|part| {
                    [2.0_f32, 10.0, 30.0].map(|drop| (0.0, run * part, high + drop))
                });
                for (wish, x, y) in walks.into_iter().chain(falls) {
                    let mut s = if wish == 0.0 {
                        Walker::falling(&rules, x, 10.0, y)
                    } else {
                        Walker::standing(&rules, x, 10.0, y)
                    };
                    s.instant = false;
                    for _ in 0..120 {
                        s.tick(&statics, &rules, (wish, 0.0), false);
                    }
                    runs += 1;
                    if s.x() < -gap || s.y() != 0.0 {
                        through.push((high, gap, thick, wall.form, x, y, s.row.position));
                    }
                }
            }
        }
    }
    assert!(
        through.is_empty(),
        "{} of {runs}: {:?}",
        through.len(),
        through.first()
    );
}

/// On a low box whose edge is nearer than his width to a too-steep ramp's foot, or before a ramp's open high end across
/// such a gap, there is no room for him to come down: with the key held at the ramp he waits on the edge, or slides
/// along it at a slant, and is not lifted back onto it tick after tick (netcode-architect's NA-SL-2). Where there is
/// room, he comes down and stands before the ramp.
#[test]
fn he_waits_on_a_box_s_edge_where_a_steep_ramp_leaves_no_room() {
    let rules = his();
    let mut shakes = Vec::new();
    let mut settled = |name: String, statics: &StaticWorld, high: f32, wish: (f32, f32)| {
        let mut s = Walker::standing(&rules, -2.0, 0.0, high);
        s.instant = false;
        let mut seen = Vec::new();
        for tick in 0..150 {
            s.tick(statics, &rules, wish, false);
            if tick >= 90 {
                seen.push((s.y(), s.grounded()));
            }
        }
        if seen.iter().any(|now| *now != seen[0]) {
            shakes.push(name);
        }
        s
    };
    for step in 0..=10_u8 {
        let gap = f32::from(step) * 0.1;
        for (high, run) in [(1.5_f32, 1.0_f32), (3.0, 2.5), (5.0, 4.0)] {
            for low in [0.25_f32, 0.55, 0.75, 1.0] {
                let statics = world_of(&[
                    block([-4.0, 0.0, -60.0], [0.0, low, 60.0]),
                    ramp([gap, 0.0, -60.0], [gap + run, high, 60.0], 0, true),
                ]);
                let at = |way: &str| format!("{low} high, {gap} before {high} over {run}, {way}");
                let straight = settled(at("straight"), &statics, low, (1.0, 0.0));
                let stands = match step {
                    0 | 1 => low,
                    8.. => 0.0,
                    // Between the two he waits on the edge, or slid down off a high box into the gap.
                    _ => straight.y(),
                };
                assert_eq!(straight.y(), stands, "{}", at("where he stands"));
                let slant = settled(at("at a slant"), &statics, low, (0.6, 0.8));
                assert!(slant.z() > 20.0, "{}: {}", at("held back"), slant.z());
            }
        }
        // A step off, then an open high end as high as the box.
        let statics = world_of(&[
            block([-4.0, 0.0, -4.0], [0.0, 1.5, 4.0]),
            ramp([gap, 0.0, -4.0], [gap + 1.0, 1.5, 4.0], 0, false),
        ]);
        settled(format!("open end, {gap}"), &statics, 1.5, (1.0, 0.0));
    }
    assert!(shakes.is_empty(), "{} shake: {shakes:?}", shakes.len());
}

/// The pull's share at the lower end of its range (one in a million; C6): the pull shrinks at every tick all the same,
/// down to the least odd bit, where a share under 2^-25 would leave it as it is for ever.
#[test]
fn a_least_pull_shrinks_at_the_lower_end() {
    let statics = world_of(&[]);
    let least = Rules {
        pull_share: 1e-6,
        ..his()
    };
    for pull in [0.0625_f32, 0.125, 0.25, 0.3, 0.5, 1.0] {
        for bits in [0, 1] {
            let pull = f32::from_bits(pull.to_bits() + bits);
            let mut s = Walker::standing(&least, 0.0, 0.0, 0.0);
            s.row.pull = [pull, 0.0];
            for _ in 0..3 {
                let before = s.row.pull[0];
                s.tick(&statics, &least, (1.0, 0.0), false);
                assert!((0.0..before).contains(&s.row.pull[0]), "{before} stays");
            }
        }
    }
}

/// A whole step of his this tick: `step` on the prototype's drive; from rest his own speed's, and it never drops.
fn whole_step(s: &Walker, before: &Soldier, step: f32) -> f32 {
    if !from_rest() {
        return step;
    }
    let pace = |row: &Soldier| row.velocity.x.abs() + row.velocity.z.abs();
    assert!(pace(&s.row) >= pace(before), "held: {:?}", s.row.position);
    pace(&s.row) * crate::movement::DT
}

/// Over a roof's ridge he keeps his pace (status line Q5): the far slope's high end goes on in the near one, so it is no
/// wall. From 200 starts a way, on both roofs, both ways over, walking and at a sprint, no tick takes him less than a
/// whole step, and none more than the step's pull always did (0.402 m).
#[test]
fn the_ridge_of_each_roof_is_a_full_step_at_every_start() {
    let statics = world_of(&yard());
    // Where he walks, the roof's two eaves and its ridge.
    for (x, eaves, ridge) in [(-9.0, [-8.0, -3.6], -5.8), (-2.0, [-7.4, -3.6], -5.5)] {
        for speed in [6.3, 9.576] {
            let rules = at_walk(speed);
            let step = speed * crate::movement::DT;
            let (mut least, mut most) = (f32::INFINITY, 0.0_f32);
            for (eave, way) in [(eaves[0], 1.0_f32), (eaves[1], -1.0)] {
                for start in 0..200 {
                    let z = eave + way * (0.1 + start as f32 * step / 200.0);
                    let roof = height_at(&statics.solids()[usize::from(x > -5.0) * 3 + 1], x, z);
                    let other = height_at(&statics.solids()[usize::from(x > -5.0) * 3 + 2], x, z);
                    let feet = if way > 0.0 { roof } else { other };
                    let mut s = Walker::standing(&rules, x, z, feet);
                    while (s.z() - ridge) * way < 1.0 {
                        let before = s.row;
                        s.tick(&statics, &rules, (0.0, way), false);
                        let by = (s.z() - before.position.z) * way;
                        let whole = by + step - whole_step(&s, &before, step);
                        (least, most) = (crate::fmath::min_f32(least, whole), max_f32(most, by));
                    }
                    assert_eq!((s.airborne_ticks, s.x()), (0, x), "from {z}");
                }
            }
            assert!(least > step - 1e-5, "{x} at {speed}: least {least}");
            assert!(most < 0.402, "{x} at {speed}: most {most}");
        }
    }
}

/// When a ramp's high end is no wall from behind: one other shape goes on from it at its height, over its whole width
/// and down to its bottom. Every other end stands open, as the table has it; and there he is stopped 0.4 m behind it as
/// at a box, under a floating landing and past a neighbour half as wide too, never inside the ramp.
#[test]
fn a_ramp_s_end_goes_on_only_in_one_whole_shape() {
    let up = ramp([4.0, 0.0, 0.0], [8.0, 1.0, 4.0], 0, true);
    let box_behind = |min: [f32; 3], max: [f32; 3]| vec![up, block(min, max)];
    #[rustfmt::skip]
    let cases: [(&str, bool, Vec<Block>); 13] = [
        ("alone", true, vec![up]),
        ("a box as high", false, box_behind([8.0, 0.0, 0.0], [11.0, 1.0, 4.0])),
        ("a wider box it runs into", false, box_behind([7.5, 0.0, -1.0], [11.0, 1.0, 5.0])),
        ("the other half of a roof", false, vec![up, ramp([8.0, 0.0, 0.0], [12.0, 1.0, 4.0], 0, false)]),
        ("a box a centimetre higher", false, box_behind([8.0, 0.0, 0.0], [11.0, 1.01, 4.0])),
        ("a box two centimetres higher", true, box_behind([8.0, 0.0, 0.0], [11.0, 1.02, 4.0])),
        ("a box two centimetres lower", true, box_behind([8.0, 0.0, 0.0], [11.0, 0.98, 4.0])),
        ("a box a centimetre away", true, box_behind([8.01, 0.0, 0.0], [11.0, 1.0, 4.0])),
        ("a box flush with its end", true, box_behind([6.0, 0.0, 0.0], [8.0, 1.0, 4.0])),
        ("a floating landing", true, box_behind([8.0, 0.9, 0.0], [11.0, 1.0, 4.0])),
        ("a box half as wide", true, box_behind([8.0, 0.0, 0.0], [11.0, 1.0, 2.0])),
        ("two boxes side by side", true,
            vec![up, block([8.0, 0.0, 0.0], [11.0, 1.0, 2.0]), block([8.0, 0.0, 2.0], [11.0, 1.0, 4.0])]),
        ("a ramp across it", true, vec![up, ramp([8.0, 0.0, 0.0], [12.0, 1.0, 4.0], 2, true)]),
    ];
    for (name, open, blocks) in cases {
        // In either order of the two, and mirrored: the same answer for the ramp, and a box never has an open end.
        let mirrored = |b: &Block| {
            let form = match b.form {
                Form::Ramp {
                    rises_toward: Toward::PlusX,
                } => Form::Ramp {
                    rises_toward: Toward::MinusX,
                },
                Form::Ramp {
                    rises_toward: Toward::MinusX,
                } => Form::Ramp {
                    rises_toward: Toward::PlusX,
                },
                form => form,
            };
            Block {
                min: [-b.max[0], b.min[1], b.min[2]],
                max: [-b.min[0], b.max[1], b.max[2]],
                form,
            }
        };
        let turned: Vec<Block> = blocks.iter().rev().copied().collect();
        let mirror: Vec<Block> = blocks.iter().map(mirrored).collect();
        let last = blocks.len() - 1;
        for (blocks, at) in [(blocks, 0), (turned, last), (mirror, 0)] {
            let statics = world_of(&blocks);
            assert_eq!(statics.solids()[at].open_end, open, "{name}");
            let boxes = statics
                .solids()
                .iter()
                .filter(|solid| solid.form == Form::Box);
            assert!(boxes.into_iter().all(|solid| !solid.open_end), "{name}");
        }
    }
    let rules = his();
    let behind = [
        // 2.0 m of room under the landing.
        (
            vec![
                ramp([4.0, 0.0, 0.0], [9.0, 2.2, 4.0], 0, true),
                block([9.0, 2.0, 0.0], [12.0, 2.2, 4.0]),
            ],
            2.0,
        ),
        (
            vec![
                ramp([4.0, 0.0, 0.0], [9.0, 2.2, 4.0], 0, true),
                block([9.0, 0.0, 0.0], [12.0, 2.2, 2.0]),
            ],
            3.0,
        ),
    ];
    for (blocks, z) in behind {
        let statics = world_of(&blocks);
        let mut s = Walker::standing(&rules, 10.8, z, 0.0);
        for tick in 0..30 {
            s.tick(&statics, &rules, (-1.0, 0.0), false);
            assert!(!inside(&statics, &rules, &s.row), "from z {z}, tick {tick}");
        }
        assert_eq!((s.x(), s.y()), (9.0 + rules.radius, 0.0), "from z {z}");
    }
}

/// A roof with one side he can walk and one too steep (62 degrees; C3): over the ridge no tick holds or throws him, at
/// a walk and at a sprint, he falls clear of the steep side or comes down along it to the ground; and from the steep
/// side he stops at its foot.
#[test]
fn a_too_steep_far_side_is_a_ledge_from_the_ridge() {
    let statics = world_of(&[
        ramp([0.0, 0.0, 0.0], [4.0, 1.5, 4.0], 0, true),
        ramp([4.0, 0.0, 0.0], [4.8, 1.5, 4.0], 0, false),
    ]);
    assert!(statics.solids().iter().all(|solid| !solid.open_end));
    for speed in [0.3, 1.0, 6.3, 9.576] {
        let rules = at_walk(speed);
        let step = speed * crate::movement::DT;
        for start in 0..100 {
            let x = 3.0 + start as f32 * step / 100.0;
            let mut s = Walker::standing(&rules, x, 2.0, height_at(&statics.solids()[0], x, 2.0));
            while s.y() > 0.0 {
                let (before, up_there) = (s.row, s.grounded());
                s.tick(&statics, &rules, (1.0, 0.0), false);
                let (by, at) = (
                    s.x() - before.position.x,
                    format!("{speed} from {x}: {:?}", s.row.position),
                );
                assert!(!inside(&statics, &rules, &s.row), "{at}");
                // On his feet a whole step, never back, and no more than the step's pull adds over the ridge of the same
                // roof with a far side he can walk (0.4517 m a tick at a sprint).
                let whole = !up_there || by > whole_step(&s, &before, step) - 1e-5;
                assert!(whole, "{at}: by {by}");
                assert!((0.0..0.4517).contains(&by), "{at}: by {by}");
            }
            let clear = s.x() >= 4.8 + rules.radius - 1e-4;
            assert!(clear, "{speed} from {x}: {}", s.x());
        }
        let mut s = Walker::standing(&rules, 6.0, 2.0, 0.0);
        for _ in 0..200 {
            s.tick(&statics, &rules, (-1.0, 0.0), false);
        }
        assert_eq!((s.x(), s.y()), (4.8 + rules.radius, 0.0), "from its foot");
    }
}

/// A ramp's high end that stands open is a wall like a box's side, and he is pushed out of it, never set through it: he
/// stops 0.4 m behind it wherever it stands (at x 9 the sum of the end and his radius rounds a hair short in 32 bits,
/// and he was thrown the ramp's whole length through it), on both axes and both ways round.
#[test]
fn the_back_of_a_lone_ramp_is_a_wall() {
    let rules = his();
    for place in 0..160 {
        let end = 9.0 + (place * 53 % 6_400) as f32 / 100.0 - 32.0 * (place % 2) as f32;
        for (axis, up) in [(0, true), (0, false), (2, true), (2, false)] {
            let way = if up { 1.0 } else { -1.0 };
            let (mut min, mut max) = ([-3.0, 0.0, -3.0], [3.0, 1.0, 3.0]);
            let low = end - way * 3.0;
            (min[axis], max[axis]) = if up { (low, end) } else { (end, low) };
            let statics = world_of(&[ramp(min, max, axis, up)]);
            let on = |along: f32| {
                if axis == 0 {
                    (along, 0.0)
                } else {
                    (0.0, along)
                }
            };
            let ((x, z), wish) = (on(end + way * 1.5), on(-way));
            let mut s = Walker::standing(&rules, x, z, 0.0);
            for tick in 0..20 {
                s.tick(&statics, &rules, wish, false);
                assert!(!inside(&statics, &rules, &s.row), "{end} tick {tick}");
            }
            let along = if axis == 0 { s.x() } else { s.z() };
            assert_eq!(
                (along, s.y()),
                (end + way * rules.radius, 0.0),
                "{axis} {end}"
            );
        }
    }
}

/// The step has an answer for every shape its queries find, on every face of every form (PM-0004-35's counter): a box,
/// a floating box, and a ramp he can stand on and one he cannot, each rising all four ways, walked and jumped at from
/// eight sides at the three speeds.
#[test]
fn the_unhandled_count_stays_0_on_every_face() {
    let (min, low, high) = ([-1.0, 0.0, -1.0], [1.0, 1.0, 1.0], [1.0, 2.5, 1.0]);
    let mut shapes = vec![block(min, high), block([-1.0, 1.5, -1.0], high)];
    for (axis, up) in [(0, true), (0, false), (2, true), (2, false)] {
        shapes.extend([ramp(min, low, axis, up), ramp(min, high, axis, up)]);
    }
    for (at, shape) in shapes.into_iter().enumerate() {
        let statics = world_of(&[shape]);
        for speed in SPEEDS {
            let rules = at_walk(speed);
            for way in 0..16 {
                let (x, z) = [
                    (1.0, 0.1),
                    (-1.0, 0.1),
                    (0.1, 1.0),
                    (0.1, -1.0),
                    (0.7, 0.7),
                    (0.7, -0.7),
                    (-0.7, 0.7),
                    (-0.7, -0.7),
                ][way % 8];
                let mut s = Walker::standing(&rules, -3.0 * x, -3.0 * z, 0.0);
                for tick in 0..40 {
                    s.tick(&statics, &rules, (x, z), way >= 8 && tick % 8 == 0);
                }
                let met = s.counts.candidates > 0 && s.counts.sweeps > 0;
                assert!(met && s.counts.unhandled == 0, "{at} {way}: {:?}", s.counts);
            }
        }
    }
}

/// A too-steep ramp no higher than a step, with nothing behind it, has no top to step onto: walked at from behind he
/// stops at its back as at a wall, and from its slope's side with his centre at its foot, from every start and at every
/// speed; he is never run through it or thrown over it.
#[test]
fn a_low_steep_ramp_alone_is_crossed_from_neither_side() {
    for (long, high) in [(0.3_f32, 0.5_f32), (0.2, 0.5), (0.1, 0.3), (0.5, 0.55)] {
        let statics = world_of(&[ramp([60.0, 0.0, 8.0], [60.0 + long, high, 12.0], 0, true)]);
        for speed in SPEEDS {
            let rules = at_walk(speed);
            for start in 0..100 {
                let off = 1.0 + start as f32 * speed / 3_000.0;
                for (from, way, stops) in [
                    (60.0 + long + off, -1.0, 60.0 + long + rules.radius),
                    (60.0 - off, 1.0, 60.0),
                ] {
                    let mut s = Walker::standing(&rules, from, 10.0, 0.0);
                    for tick in 0..20 {
                        let before = s.x();
                        s.tick(&statics, &rules, (way, 0.0), false);
                        let by = (s.x() - before) * way;
                        let at = format!("{high} over {long} at {speed} from {from}, tick {tick}");
                        assert!(by > -1e-4 && by < speed / 30.0 + 1e-4, "{at}: by {by}");
                    }
                    assert!((s.x() - stops).abs() < 1e-4 && s.y() == 0.0, "{}", s.x());
                }
            }
        }
    }
}

/// Over the side edge of a too-steep slope he leaves it at his own pace: off the platform and down along the face at a
/// slant, or on foot across a low one, no tick throws him sideways further than a box does that he comes to stand
/// beside (0.346 m at the sprint's speed), and he is never inside it (rust-reviewer's RR-1: the slope let go of him
/// as his centre crossed its edge, and he was pushed out by a whole radius, 0.7 m in the worst tick).
#[test]
fn he_leaves_a_steep_slope_s_side_at_his_own_pace() {
    let piece = [
        ramp([60.0, 0.0, 8.0], [61.0, 1.5, 12.0], 0, true),
        block([61.0, 0.0, 8.0], [64.0, 1.5, 12.0]),
    ];
    let low = [ramp([60.0, 0.0, 8.0], [60.3, 0.5, 12.0], 0, true)];
    let from: [(&[Block], f32, f32, f32); 2] = [(&piece, 61.3, 1.5, -1.0), (&low, 59.0, 0.0, 1.0)];
    for (blocks, x, y, way) in from {
        let statics = world_of(blocks);
        for speed in [2.0, 6.3, 9.576] {
            let rules = at_walk(speed);
            for start in 0..40 {
                let z = 10.0 + start as f32 * 0.04;
                for (dx, dz) in [(0.2_f32, 0.98_f32), (0.4, 0.916), (0.6, 0.8), (0.8, 0.6)] {
                    let mut s = Walker::standing(&rules, x, z, y);
                    for tick in 0..40 {
                        let before = s.z();
                        s.tick(&statics, &rules, (way * dx, dz), false);
                        let by = s.z() - before;
                        let at = format!("{x} {z} at {speed} toward {dx} {dz}, tick {tick}: {by}");
                        assert!(by < 0.35, "{at}");
                        assert!(!inside(&statics, &rules, &s.row), "{at}: inside");
                    }
                }
            }
        }
    }
}

/// A steep lip no higher than a step and shorter than his radius, with a floor of its height behind it, is stepped over
/// from every start and at every speed, eased from rest too (rust-reviewer's RR-2: it took his speed, and only the
/// starts that brought him near enough in one tick got over).
#[test]
fn a_low_steep_lip_is_stepped_over_from_every_start() {
    for long in [0.1_f32, 0.2, 0.3, 0.39] {
        let statics = world_of(&[
            ramp([60.0, 0.0, 8.0], [60.0 + long, 0.5, 12.0], 0, true),
            block([60.0 + long, 0.0, 8.0], [90.0, 0.5, 12.0]),
        ]);
        for (speed, instant) in SPEEDS.into_iter().flat_map(|v| [(v, true), (v, false)]) {
            let rules = at_walk(speed);
            for start in 0..50 {
                let x = 58.0 + start as f32 * speed / 1_500.0;
                let mut s = Walker::standing(&rules, x, 10.0, 0.0);
                s.instant = instant;
                for _ in 0..40 {
                    s.tick(&statics, &rules, (1.0, 0.0), false);
                    assert!(
                        !inside(&statics, &rules, &s.row),
                        "{long} from {x} at {speed}"
                    );
                }
                assert_eq!(
                    (s.y(), s.x() > 60.0 + long),
                    (0.5, true),
                    "{long} from {x} at {speed}"
                );
            }
        }
    }
}

/// A drop beside the platform behind a too-steep ramp, near that ramp's head, never ends a tick in the platform: the
/// ramp's head leads onto no box (rust-reviewer's RR-3, the slope's head in `is_wall`).
#[test]
fn a_drop_by_a_steep_ramp_s_head_is_kept_out_of_its_platform() {
    let statics = world_of(&[
        ramp([60.0, 0.0, 8.0], [61.0, 1.5, 12.0], 0, true),
        block([61.0, 0.0, 8.0], [64.0, 1.5, 12.0]),
    ]);
    let rules = at_walk(6.3);
    for (along, off) in (0..35).flat_map(|along| (16..40).map(move |off| (along, off))) {
        let (x, z) = (61.0 + along as f32 / 100.0, 12.0 + off as f32 / 100.0);
        let mut s = Walker::falling(&rules, x, z, 3.0);
        for _ in 0..60 {
            s.tick(&statics, &rules, (0.0, 0.0), false);
            assert!(
                !inside(&statics, &rules, &s.row),
                "from {x} {z}: {:?}",
                s.row.position
            );
        }
        assert!(s.grounded(), "from {x} {z}");
    }
}

/// Rows 6 to 20 again with every start at rest and his own easing (his EASED (a)); row 19 always was, and row 21, the
/// sweep against another library's, has no walk in it. The tests of no row that hold as they stand come along. Each
/// runs in a thread of its own, and must have eased him: a row that never did would hold on any drive.
#[test]
fn the_rows_hold_from_rest() {
    let rows: [fn(); 34] = [
        the_yard_s_steps_ledges_ramps_roofs_thin_wall_and_edges, // 6 and 14
        a_start_on_a_face_stays_on_it_to_the_bit,                // 7
        a_raised_ramp_s_low_end_is_gained_from_a_jump,           // 8
        ramps_met_from_their_sides_and_walked_off_them,          // 9
        the_set_back_and_a_ramp_s_exposed_high_end,              // 10
        the_pull_carries_him_onto_the_step_and_never_into_a_wall, // 11
        a_steep_ramp_s_head_is_stood_on_from_the_stepped_feet,   // 12
        the_ceilings_and_the_head_bump_and_the_ledges_from_inside, // 12 and 16
        walk_off_catches_by_the_phase,                           // 13
        headroom_and_the_two_modes_on_the_made_layouts,          // 15
        landings_hold_and_a_high_drop_lands_on_the_top,          // 17
        the_snap_keeps_him_on_a_ramp_going_down_and_a_step_is_a_fall, // 18
        the_push_gives_the_same_bits_in_every_slot_order,        // 20
        // And the walks of no row up to 21.
        the_wall_pass_after_the_sweep,
        the_wall_pass_runs_again_while_it_moves_him_three_passes_at_most,
        the_bounds_are_walls,
        a_walk_past_a_box_s_corner_rounds_it_and_is_never_held,
        a_walk_into_a_low_ledge_before_a_wall_steps_on_once_and_then_stands_at_its_foot,
        the_five_millimetre_line_and_the_snap_along_a_ramp_s_edge,
        a_ramp_over_the_limit_is_refused_at_its_foot,
        the_limit_holds_both_sides_of_45_in_millimetres,
        a_box_at_a_steep_ramp_s_head_is_a_wall,
        a_too_steep_face_is_slid_down_to_its_foot,
        what_stands_at_a_steep_ramp_s_foot_stops_him,
        he_waits_on_a_box_s_edge_where_a_steep_ramp_leaves_no_room,
        a_least_pull_shrinks_at_the_lower_end,
        the_ridge_of_each_roof_is_a_full_step_at_every_start,
        a_ramp_s_end_goes_on_only_in_one_whole_shape,
        a_too_steep_far_side_is_a_ledge_from_the_ridge,
        the_back_of_a_lone_ramp_is_a_wall,
        the_unhandled_count_stays_0_on_every_face,
        a_low_steep_ramp_alone_is_crossed_from_neither_side,
        he_leaves_a_steep_slope_s_side_at_his_own_pace,
        a_low_steep_lip_is_stepped_over_from_every_start,
    ];
    let mut fell = Vec::new();
    for (at, row) in rows.into_iter().enumerate() {
        let eased = std::thread::spawn(move || {
            FROM_REST.set(true);
            row();
            EASED.get()
        });
        // What a row said is above. One that never eased him toward a wish would hold on any drive.
        match eased.join() {
            Ok(0) => fell.push((at, "never eased")),
            Ok(_) => {}
            Err(_) => fell.push((at, "fell")),
        }
    }
    assert!(fell.is_empty(), "from rest, by place in the list: {fell:?}");
}
