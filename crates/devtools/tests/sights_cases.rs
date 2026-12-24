//! The sights' cases, natively (4d's aim line): this build's answers are the committed text's, and so are those of a
//! model of the page's copy, written here the way the page writes it: no tree (every shape, in index order) and
//! doubles narrowed to `f32` after each single operation, as its `Math.fround` does. The model's branches are
//! tagged, and the named cases must reach each one; four shadows of it, each wrong in one thing, are each found by
//! the lines named for them.

use std::cell::RefCell;
use std::collections::BTreeMap;
use std::path::{Path, PathBuf};

use content::map::{Form, Toward};
use content::{Document, load_file};
use devtools::files::{read_plain, write_plain};
use devtools::sights_cases::{
    Answers, CLASSES, FIRST_LINE, SEEDED, Simulation, check, made, written,
};
use sim::aim::{AIM_REACH_M, AimCm, AimFrom, FACING_NEAR};
use sim::collision::{RAY_REACH, RayHit, Solid, StaticWorld};
use sim::rules::Rules;
use sim::shot::{AimCase, HOLD, ShotPath, ShotStop};
use sim::vec::V3;

const FILE: &str = "sights-cases.txt";

fn folder() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("vectors")
}

fn committed() -> String {
    let bytes = read_plain(&folder(), FILE).unwrap_or_else(|why| panic!("{why}"));
    String::from_utf8(bytes).expect("text")
}

fn broken(text: &str) -> Vec<&str> {
    let lines = text.lines();
    lines.filter(|line| line.starts_with("broken:")).collect()
}

/// A text's case lines (the lines with an answer) by their names, a broken line among them. No two cases share a
/// name.
fn cases(text: &str) -> BTreeMap<&str, &str> {
    let mut cases = BTreeMap::new();
    for line in text.lines().filter(|line| line.contains(" -> ")) {
        let mut words = line.strip_prefix("broken: ").unwrap_or(line).split(' ');
        let kind = words.next().unwrap_or("");
        assert!(
            [
                "cast",
                "ray",
                "floor",
                "facing",
                "shot",
                "body-ray",
                "body-shot"
            ]
            .contains(&kind),
            "{line}"
        );
        let name = words.nth(1).expect("a case's name");
        assert!(cases.insert(name, line).is_none(), "two cases named {name}");
    }
    cases
}

/// Every branch of the model a named case must reach, beside the six of [`FACES`]: each refusal, the lift, each
/// keep, each stop, each clause of `on_shape`, and the ties.
#[rustfmt::skip]
const TAGS: [&str; 33] = [
    "cast: a number beyond the reach", "cast: no limit", "cast: no direction", "cast: a limit cut to the reach",
    "cast: two shapes at one distance", "cast: a ramp whose numbers overflow",
    "aim: no box", "aim: a number beyond the reach", "aim: too short a direction", "aim: no shape and no way down",
    "aim: a crossing that is no number", "aim: the floor", "aim: a shape", "aim: a shape lifted",
    "keep: no aim yet", "keep: a distance that is no number", "keep: within the 2 cm",
    "keep: closer than the close aim",
    "shot: a number beyond the reach", "shot: no direction", "shot: a reach not above 0",
    "shot: a reach cut to the cast's", "stop: a shape at the floor's own t", "stop: a shape, short",
    "stop: a shape", "stop: the floor", "stop: the reach",
    "on shape: outside its grown box", "on shape: over a ramp's slope", "on shape: a low side seen",
    "on shape: a high side seen", "on shape: a ramp's slope seen", "on shape: no face seen",
];
/// Where more than one reason refuses or keeps, and how many named cases do. The aim's five: `nan-origin-y` (beyond
/// the reach, and no way down), `nan-direction-x` and `-z` (beyond the reach, and too short), `nan-direction-y`
/// (all three) and `no-direction` (too short, and no way down). The shot's one: `facing-no-number` (beyond the
/// reach, and no direction). Every other named refusal and keep has its one reason alone, by its tag.
const SEVERAL: [(&str, usize); 4] = [
    ("cast: several reasons", 0),
    ("aim: several reasons", 5),
    ("keep: several reasons", 0),
    ("shot: several reasons", 1),
];

/// What a model gets wrong on purpose: nothing, or the one thing that makes it a shadow.
#[derive(Clone, Copy, Default)]
struct Fault {
    /// It computes in doubles and narrows only its answers.
    doubles: bool,
    /// Of two shapes at one distance it takes the higher index.
    higher_on_a_tie: bool,
    /// It rounds a half centimetre up (JavaScript's `Math.round`), not away from zero.
    half_up: bool,
    /// It keeps his facing at the close aim's very distance.
    keep_at_the_zone: bool,
}

/// The model of the page's copy, and every tag its branches reached.
#[derive(Default)]
struct Model {
    fault: Fault,
    reached: RefCell<Vec<&'static str>>,
}

type P = [f64; 3];
const RAY: f64 = RAY_REACH as f64;
const HELD: f64 = HOLD as f64;
/// The tags of an aim held to a face of the map's box, by axis: its low face, its high one.
const FACES: [[&str; 2]; 3] = [
    ["aim: held to x low", "aim: held to x high"],
    ["aim: held to y low", "aim: held to y high"],
    ["aim: held to z low", "aim: held to z high"],
];

fn wide(parts: [f32; 3]) -> P {
    parts.map(f64::from)
}

fn narrow(parts: P) -> V3 {
    V3::new(parts[0] as f32, parts[1] as f32, parts[2] as f32)
}

fn within(parts: [P; 2]) -> bool {
    let mut parts = parts.iter().flatten();
    parts.all(|part| -RAY <= *part && *part <= RAY)
}

/// The axis a ramp rises along, and whether it rises toward that axis's high side.
const fn rise(toward: Toward) -> (usize, bool) {
    match toward {
        Toward::PlusX => (0, true),
        Toward::MinusX => (0, false),
        Toward::PlusZ => (2, true),
        Toward::MinusZ => (2, false),
    }
}

impl Model {
    fn tag(&self, name: &'static str) {
        self.reached.borrow_mut().push(name);
    }

    /// One operation's result as the page holds it: narrowed to `f32`. The doubles shadow leaves it wide.
    fn n(&self, value: f64) -> f64 {
        if self.fault.doubles {
            value
        } else {
            f64::from(value as f32)
        }
    }

    /// Whether a reason holds: tagged by its name where it is the only one, and as `several` where more hold.
    fn refused(&self, several: &'static str, reasons: &[(bool, &'static str)]) -> bool {
        let mut held = reasons.iter().filter(|reason| reason.0);
        match (held.next(), held.next()) {
            (None, _) => return false,
            (Some(only), None) => self.tag(only.1),
            _ => self.tag(several),
        }
        true
    }

    fn length(&self, d: P) -> f64 {
        let squares = d.map(|part| self.n(part * part));
        self.n(self.n(self.n(squares[0] + squares[1]) + squares[2]).sqrt())
    }

    fn along(&self, from: P, d: P, t: f64) -> P {
        [0, 1, 2].map(|k| self.n(from[k] + self.n(d[k] * t)))
    }

    /// `collision.rs`, `enter_box`.
    fn enter_box(&self, min: P, max: P, o: P, d: P, limit: f64) -> Option<(f64, f64)> {
        let (mut enter, mut leave) = (0.0, limit);
        for k in 0..3 {
            if d[k] == 0.0 {
                if o[k] < min[k] || o[k] > max[k] {
                    return None;
                }
            } else {
                let first = self.n(self.n(min[k] - o[k]) / d[k]);
                let second = self.n(self.n(max[k] - o[k]) / d[k]);
                let (near, far) = if first > second {
                    (second, first)
                } else {
                    (first, second)
                };
                if near > enter {
                    enter = near;
                }
                if far < leave {
                    leave = far;
                }
                if enter > leave {
                    return None;
                }
            }
        }
        Some((enter, leave))
    }

    /// A ramp's length along its rise, its height, and how far a point is above its slope (`shot.rs`, `above`).
    fn above(&self, ramp: &Solid, toward: Toward, point: P) -> (f64, f64, f64) {
        let (min, max, (axis, up)) = (wide(ramp.min), wide(ramp.max), rise(toward));
        let (length, height) = (self.n(max[axis] - min[axis]), self.n(max[1] - min[1]));
        let along = if up {
            self.n(point[axis] - min[axis])
        } else {
            self.n(max[axis] - point[axis])
        };
        let over = self.n(self.n(self.n(point[1] - min[1]) * length) - self.n(along * height));
        (length, height, over)
    }

    /// `collision.rs`, `enter_ramp`.
    fn enter_ramp(&self, ramp: &Solid, toward: Toward, o: P, d: P, limit: f64) -> Option<f64> {
        let (mut enter, mut leave) = self.enter_box(wide(ramp.min), wide(ramp.max), o, d, limit)?;
        let ((axis, up), (length, height, above)) = (rise(toward), self.above(ramp, toward, o));
        let along_rate = if up { d[axis] } else { -d[axis] };
        let rate = self.n(self.n(d[1] * length) - self.n(along_rate * height));
        if !(above.is_finite() && rate.is_finite()) {
            self.tag("cast: a ramp whose numbers overflow");
            return None;
        }
        if rate == 0.0 {
            if above > 0.0 {
                return None;
            }
        } else {
            let crossing = self.n(above / -rate);
            if rate < 0.0 {
                if crossing > enter {
                    enter = crossing;
                }
            } else if crossing < leave {
                leave = crossing;
            }
            if enter > leave {
                return None;
            }
        }
        Some(enter)
    }

    /// `StaticWorld::cast_ray`, with no tree: every shape in index order, the first of the nearest.
    fn cast_ray(&self, world: &StaticWorld, o: P, d: P, limit: f64) -> Option<(u32, f64)> {
        let reasons = [
            (!within([o, d]), "cast: a number beyond the reach"),
            (limit.is_nan() || limit < 0.0, "cast: no limit"),
            (d == [0.0; 3], "cast: no direction"),
        ];
        if self.refused("cast: several reasons", &reasons) {
            return None;
        }
        let limit = if limit > RAY {
            self.tag("cast: a limit cut to the reach");
            RAY
        } else {
            limit
        };
        let mut best: Option<(u32, f64)> = None;
        for (index, solid) in world.solids().iter().enumerate() {
            let met = match solid.form {
                Form::Box => {
                    let met = self.enter_box(wide(solid.min), wide(solid.max), o, d, limit);
                    met.map(|(enter, _)| enter)
                }
                Form::Ramp { rises_toward } => self.enter_ramp(solid, rises_toward, o, d, limit),
            };
            let Some(t) = met else { continue };
            let tie = best.is_some_and(|(_, held)| t == held);
            if tie {
                self.tag("cast: two shapes at one distance");
            }
            if best.is_none_or(|(_, held)| t < held) || (tie && self.fault.higher_on_a_tie) {
                best = Some((index as u32, t));
            }
        }
        best
    }

    /// `aim.rs`, `whole_cm`.
    fn whole_cm(&self, metres: f64) -> Option<i32> {
        if !metres.is_finite() {
            return None;
        }
        let scaled = self.n(metres * 100.0);
        let nearest = if self.fault.half_up {
            // `Math.round`: the nearest whole, a half toward plus infinity; the remainder compared as it is.
            let floor = scaled.floor();
            if self.n(scaled - floor) >= 0.5 {
                self.n(floor + 1.0)
            } else {
                floor
            }
        } else {
            let whole = scaled.trunc();
            if self.n(scaled - whole).abs() >= 0.5 {
                self.n(whole + 1.0_f64.copysign(scaled))
            } else {
                whole
            }
        };
        Some(nearest as i32)
    }

    /// `aim.rs`, `turn`.
    fn turn(&self, rules: &Rules, centre: [f64; 2], aim: AimCm) -> Option<([f64; 2], f64)> {
        if aim == AimCm::NONE {
            self.tag("keep: no aim yet");
            return None;
        }
        let (ax, az) = (
            self.n(f64::from(aim.x) / 100.0),
            self.n(f64::from(aim.z) / 100.0),
        );
        let (dx, dz) = (self.n(ax - centre[0]), self.n(az - centre[1]));
        let distance = self.n(self.n(self.n(dx * dx) + self.n(dz * dz)).sqrt());
        if distance.is_nan() {
            self.tag("keep: a distance that is no number");
            return None;
        }
        let zone = f64::from(rules.aim_dead_zone);
        let far = distance > f64::from(FACING_NEAR);
        let out = distance >= zone && !(self.fault.keep_at_the_zone && distance == zone);
        let keeps = [
            (!far, "keep: within the 2 cm"),
            (!out, "keep: closer than the close aim"),
        ];
        if self.refused("keep: several reasons", &keeps) {
            return None;
        }
        Some(([dx, dz], distance))
    }

    /// `shot.rs`, `on_shape`.
    fn on_shape(&self, shape: &Solid, s: P, p: P) -> bool {
        let (min, max) = (wide(shape.min), wide(shape.max));
        let ramp = match shape.form {
            Form::Box => None,
            Form::Ramp { rises_toward } => Some(rises_toward),
        };
        if !(0..3).all(|k| self.n(min[k] - HELD) <= p[k] && p[k] <= self.n(max[k] + HELD)) {
            self.tag("on shape: outside its grown box");
            return false;
        }
        let slope = ramp.map(|toward| {
            let (length, height, over) = self.above(shape, toward, p);
            (
                over,
                self.n(HELD * self.n(length + height)),
                self.above(shape, toward, s).2,
            )
        });
        if slope.is_some_and(|(over, most, _)| over > most || over.is_nan()) {
            self.tag("on shape: over a ramp's slope");
            return false;
        }
        let wedge = ramp.map(rise);
        let low = (0..3).any(|k| {
            let no_face = wedge.is_some_and(|(axis, up)| k == axis && up);
            !no_face && s[k] < min[k] && self.n(p[k] - min[k]).abs() <= HELD
        });
        let high = (0..3).any(|k| {
            let no_face = wedge.is_some_and(|(axis, up)| k == 1 || (k == axis && !up));
            !no_face && s[k] > max[k] && self.n(p[k] - max[k]).abs() <= HELD
        });
        let sloped = slope.is_some_and(|(over, most, start)| start > 0.0 && over.abs() <= most);
        self.tag(match (low, high, sloped) {
            (true, _, _) => "on shape: a low side seen",
            (false, true, _) => "on shape: a high side seen",
            (false, false, true) => "on shape: a ramp's slope seen",
            (false, false, false) => "on shape: no face seen",
        });
        low || high || sloped
    }
}

impl Answers for Model {
    fn cast(&self, world: &StaticWorld, origin: V3, direction: V3, limit: f32) -> Option<RayHit> {
        let (o, d) = (wide(origin.to_array()), wide(direction.to_array()));
        let hit = self.cast_ray(world, o, d, f64::from(limit));
        hit.map(|(shape, t)| RayHit { shape, t: t as f32 })
    }

    /// `aim.rs`, `aim_point`.
    fn aim(&self, world: &StaticWorld, origin: V3, direction: V3) -> Option<(AimCm, AimFrom)> {
        let Some([low, high]) = world.bounds_cm() else {
            self.tag("aim: no box");
            return None;
        };
        let (o, d) = (wide(origin.to_array()), wide(direction.to_array()));
        let reach = self.n(f64::from(AIM_REACH_M) / self.length(d));
        let (fits, floor) = (reach <= RAY, f64::from(world.floor_y()));
        let down = d[1] < 0.0 && o[1] > floor;
        let before = [
            (!within([o, d]), "aim: a number beyond the reach"),
            (!fits, "aim: too short a direction"),
        ];
        if before.iter().any(|reason| reason.0) {
            // "No way down" is judged from the ray alone here, so that a case tagged with one reason has only it.
            let all = [
                before[0],
                before[1],
                (!down, "aim: no shape and no way down"),
            ];
            self.refused("aim: several reasons", &all);
            return None;
        }
        let (at, from) = if let Some((_, t)) = self.cast_ray(world, o, d, reach) {
            (
                self.along(o, d, t).map(|part| self.whole_cm(part)),
                AimFrom::Hit,
            )
        } else {
            if !down {
                self.tag("aim: no shape and no way down");
                return None;
            }
            let t = self.n(self.n(floor - o[1]) / d[1]);
            let across = |k: usize| self.whole_cm(self.n(o[k] + self.n(d[k] * t)));
            ([across(0), Some(low[1]), across(2)], AimFrom::Ground)
        };
        let [Some(x), Some(y), Some(z)] = at else {
            self.tag("aim: a crossing that is no number");
            return None;
        };
        let at = [x, y, z];
        let held = [0, 1, 2].map(|k| {
            if at[k] < low[k] {
                self.tag(FACES[k][0]);
                low[k]
            } else if at[k] > high[k] {
                self.tag(FACES[k][1]);
                high[k]
            } else {
                at[k]
            }
        });
        let lifted =
            matches!(from, AimFrom::Hit | AimFrom::Body) && held[1] == low[1] && low[1] < high[1];
        self.tag(match (from, lifted) {
            (AimFrom::Ground, _) => "aim: the floor",
            (AimFrom::Hit, false) => "aim: a shape",
            (AimFrom::Hit, true) => "aim: a shape lifted",
            (AimFrom::Body, _) => "aim: a body",
        });
        let aim = AimCm {
            x: i16::try_from(held[0]).ok()?,
            y: u16::try_from(held[1] + i32::from(lifted)).ok()?,
            z: i16::try_from(held[2]).ok()?,
        };
        Some((aim, from))
    }

    /// `aim.rs`, `on_floor`.
    fn on_floor(&self, world: &StaticWorld, aim: AimCm) -> bool {
        let at = [i32::from(aim.x), i32::from(aim.y), i32::from(aim.z)];
        world.bounds_cm().is_some_and(|[low, high]| {
            (0..3).all(|k| low[k] <= at[k] && at[k] <= high[k]) && at[1] == low[1]
        })
    }

    /// `aim.rs`, `facing_toward`.
    fn facing(&self, rules: &Rules, centre: [f32; 2], facing: [f32; 2], aim: AimCm) -> [f32; 2] {
        let turn = self.turn(rules, centre.map(f64::from), aim);
        turn.map_or(facing, |(way, distance)| {
            way.map(|part| self.n(part / distance) as f32)
        })
    }

    /// `shot.rs`, `shot_path`, with `aimed`, `toward` and `shot_stop` in it.
    fn shot(
        &self,
        world: &StaticWorld,
        rules: &Rules,
        feet: V3,
        facing: [f32; 2],
        aim: AimCm,
        reach_m: f32,
    ) -> Option<ShotPath> {
        let feet = wide(feet.to_array());
        let start = [
            feet[0],
            self.n(feet[1] + f64::from(rules.gun_height)),
            feet[2],
        ];
        let aimed = self.turn(rules, [start[0], start[2]], aim).map(|_| {
            let (x, z) = (
                self.n(f64::from(aim.x) / 100.0),
                self.n(f64::from(aim.z) / 100.0),
            );
            let floor = self.on_floor(world, aim);
            let y = if floor {
                start[1]
            } else {
                self.n(f64::from(aim.y) / 100.0)
            };
            ([x, y, z], floor)
        });
        let d = aimed.map_or(
            [f64::from(facing[0]), 0.0, f64::from(facing[1])],
            |(point, _)| [0, 1, 2].map(|k| self.n(point[k] - start[k])),
        );
        let length = self.length(d);
        let goes = length > 0.0;
        let reasons = [
            (!within([start, d]), "shot: a number beyond the reach"),
            (!goes, "shot: no direction"),
        ];
        if self.refused("shot: several reasons", &reasons) {
            return None;
        }
        let reach = if reach_m > 0.0 {
            f64::from(reach_m)
        } else {
            self.tag("shot: a reach not above 0");
            0.0
        };
        let asked = self.n(reach / length);
        let limit = if asked <= RAY {
            asked
        } else {
            self.tag("shot: a reach cut to the cast's");
            RAY
        };
        let (mut t, mut stop, floor) = (limit, ShotStop::Reach, f64::from(world.floor_y()));
        if d[1] < 0.0 && start[1] > floor {
            let crossing = self.n(self.n(floor - start[1]) / d[1]);
            if crossing <= t {
                (t, stop) = (crossing, ShotStop::Floor);
            }
        }
        if let Some((shape, met)) = self.cast_ray(world, start, d, limit)
            && met <= t
        {
            if stop == ShotStop::Floor && met == t {
                self.tag("stop: a shape at the floor's own t");
            }
            (t, stop) = (met, ShotStop::Shape(shape));
        }
        let short = match (aimed, stop) {
            (Some((point, floor_aim)), ShotStop::Shape(index)) => {
                let shape = world.solids().get(index as usize);
                shape.is_some_and(|shape| {
                    t < 1.0 && (floor_aim || !self.on_shape(shape, start, point))
                })
            }
            _ => false,
        };
        self.tag(match stop {
            ShotStop::Shape(_) if short => "stop: a shape, short",
            ShotStop::Shape(_) => "stop: a shape",
            ShotStop::Soldier(_) => "stop: a body",
            ShotStop::Floor => "stop: the floor",
            ShotStop::Reach => "stop: the reach",
        });
        let stop_m = self.along(start, d, t);
        Some(ShotPath {
            start: narrow(start),
            aim_case: match aimed {
                None => AimCase::Keep,
                Some((_, true)) => AimCase::Floor,
                Some((_, false)) => AimCase::Shape,
            },
            direction: narrow(d),
            t: t as f32,
            stop,
            aim_m: narrow(aimed.map_or(stop_m, |(point, _)| point)),
            stop_m: narrow(stop_m),
            short,
        })
    }
}

#[test]
fn this_build_makes_the_committed_cases() {
    let made = made();
    // A broken line (a named case whose answer is not its table's) is never written: the text is refused first.
    let broken = broken(&made);
    assert!(
        broken.is_empty(),
        "{} broken lines:\n{}",
        broken.len(),
        broken.join("\n")
    );
    if std::env::var("SHAMBLE_WRITE_SIGHTS").as_deref() == Ok("1") {
        write_plain(&folder(), FILE, made.as_bytes()).expect("the cases' file");
    }
    assert_eq!(check(&committed()), "");
}

#[test]
fn a_model_of_the_page_s_copy_gives_the_committed_text_line_for_line() {
    let (model, committed) = (Model::default(), committed());
    let text = written(&model, SEEDED);
    let differs = text
        .lines()
        .zip(committed.lines())
        .position(|(ours, theirs)| ours != theirs);
    if let Some(at) = differs {
        let line = |text: &str| text.lines().nth(at).unwrap_or("").to_owned();
        panic!(
            "line {}:\n the model: {}\n the file:  {}",
            at + 1,
            line(&text),
            line(&committed)
        );
    }
    assert_eq!(text.len(), committed.len());
}

#[test]
fn the_named_cases_reach_every_branch_of_the_model_each_refusal_by_its_one_reason() {
    let model = Model::default();
    let text = written(&model, 0);
    assert_eq!(text, written(&Simulation, 0));
    assert!(broken(&text).is_empty());
    let reached = model.reached.borrow();
    let count = |tag: &str| reached.iter().filter(|reached| **reached == tag).count();
    for tag in TAGS.iter().chain(FACES.iter().flatten()) {
        assert!(count(tag) > 0, "no named case reaches: {tag}");
        println!("{:>4} {tag}", count(tag));
    }
    for (tag, cases) in SEVERAL {
        assert_eq!(count(tag), cases, "{tag}");
    }
    let declared =
        TAGS.len() + FACES.len() * 2 + SEVERAL.iter().filter(|several| several.1 > 0).count();
    let mut met: Vec<&str> = reached.clone();
    met.sort_unstable();
    met.dedup();
    assert_eq!(met.len(), declared, "a tag no list declares: {met:?}");
}

#[test]
fn each_shadow_of_the_model_is_found_by_the_lines_named_for_it() {
    let committed = committed();
    let file = cases(&committed);
    let fault = Fault::default();
    // Each shadow: its fault, the named cases that must find it, and the ones it must leave as they are.
    #[rustfmt::skip]
    let shadows: [(&str, Fault, &[&str], &[&str]); 4] = [
        ("doubles", Fault { doubles: true, ..fault }, &["crossing-no-number", "odd-angle"], &[]),
        ("the higher index on a tie", Fault { higher_on_a_tie: true, ..fault },
            &["tie-tops", "tie-faces", "tie-ids-17", "tie-ids-18", "tie-ids-19", "tie-two-shapes", "tie-seam-from-above"],
            &["tie-seam", "tie-shape-and-floor"]),
        ("a half centimetre up", Fault { half_up: true, ..fault },
            &["half-down-12.5", "half-down-37.5", "half-down-112.5", "half-down-on-z"],
            &["half-up-12.5", "half-up-37.5", "half-up-112.5", "under-a-half-up", "under-a-half-down"]),
        ("the keep at the close aim's distance", Fault { keep_at_the_zone: true, ..fault },
            &["close-30cm", "close-18-24", "close-30cm-west", "close-18-24-negative", "wide-200cm"],
            &["close-29cm", "close-31cm", "wide-150cm", "near-2cm", "near-3cm"]),
    ];
    for (name, fault, found_by, left) in shadows {
        let model = Model {
            fault,
            ..Model::default()
        };
        let text = written(&model, SEEDED);
        let ours = cases(&text);
        assert_eq!(ours.len(), file.len(), "{name}");
        for case in found_by {
            assert!(
                ours[case].starts_with("broken: "),
                "{name}: not found by {case}: {}",
                ours[case]
            );
        }
        for case in left {
            assert_eq!(ours[case], file[case], "{name} moves {case}");
        }
        let moved = ours
            .iter()
            .filter(|(case, line)| file[*case] != **line)
            .count();
        println!(
            "{name}: {moved} lines differ, {} of them named",
            broken(&text).len()
        );
    }
}

#[test]
fn the_committed_text_stands_on_its_own() {
    let committed = committed();
    let lines: Vec<&str> = committed.lines().collect();
    assert_eq!(lines[0], FIRST_LINE);
    assert!(lines[1].starts_with("constants aim-reach-m "));
    assert!(broken(&committed).is_empty());
    // The last line counts every class of answer, and none is 0.
    let counts = lines.last().and_then(|line| line.strip_prefix("counts "));
    let counts: Vec<&str> = counts.expect("the counts").split(' ').collect();
    assert_eq!(
        counts.iter().step_by(2).copied().collect::<Vec<_>>(),
        CLASSES
    );
    let none = |count: &&str| count.parse::<u32>().map_or(true, |count| count == 0);
    assert!(!counts.iter().skip(1).step_by(2).any(none), "{counts:?}");
    // Each case has a name of its own (`cases`), and the seeded ones are as many as the text is made with; the
    // dummy's cases among bodies (21 rays and 22 shots by name) a fifth as many seeded.
    let cases = cases(&committed);
    let bodies = 21 + 22 + 2 * (SEEDED / 5) as usize;
    assert_eq!(
        cases.len(),
        18 + 86 + 5 + 24 + 75 + 3 * SEEDED as usize + bodies
    );
    for seeded in ["seed-ray-", "seed-shot-", "seed-facing-"] {
        let count = cases.keys().filter(|name| name.starts_with(seeded)).count();
        assert_eq!(count, SEEDED as usize, "{seeded}");
    }
    for seeded in ["seed-body-ray-", "seed-body-shot-"] {
        let count = cases.keys().filter(|name| name.starts_with(seeded)).count();
        assert_eq!(count, (SEEDED / 5) as usize, "{seeded}");
    }
    // Each world a loader takes: its document, put together again from the text's own lines with its last newline,
    // is taken by the loader and gives the box, the floor and the solids the text lists after it, bit for bit.
    let scene = folder().join("../../../content/maps/test-scene.json");
    let scene = std::fs::read_to_string(scene).expect("the test scene");
    let mut documents = Vec::new();
    for (at, line) in lines.iter().enumerate() {
        let words: Vec<&str> = line.split(' ').collect();
        if words[0] != "world" || words[2] != "document" {
            continue;
        }
        let count: usize = words[3].parse().expect("a count of lines");
        let (text, after) = (lines[at + 1..=at + count].join("\n") + "\n", at + 1 + count);
        let file = if words[1] == "scene" {
            "test-scene"
        } else {
            "sights-made"
        };
        assert!(
            words[1] != "scene" || text == scene,
            "the scene's document is not the file's"
        );
        let loaded = load_file(&format!("maps/{file}.json"), text.as_bytes());
        let Ok(Document::Map(map)) = loaded else {
            panic!("{}: its document is not taken", words[1]);
        };
        let mut ids: Vec<&str> = map.shapes.iter().map(|shape| shape.id.as_str()).collect();
        ids.sort_unstable();
        let world = StaticWorld::build(&map).expect("a world");
        let [low, high] = world.bounds_cm().expect("a box");
        let corners: Vec<String> = [low, high].concat().iter().map(i32::to_string).collect();
        assert_eq!(lines[after], format!("box {}", corners.join(" ")));
        let floor = world.floor_y().to_bits();
        assert_eq!(
            lines[after + 1],
            format!("floor {floor:08x} shapes {}", world.solids().len())
        );
        for (index, solid) in world.solids().iter().enumerate() {
            let form = match solid.form {
                Form::Box => "box".to_owned(),
                Form::Ramp { rises_toward } => {
                    let (axis, up) = rise(rises_toward);
                    format!(
                        "ramp{}{}",
                        if up { '+' } else { '-' },
                        if axis == 0 { 'x' } else { 'z' }
                    )
                }
            };
            let corners = solid.min.iter().chain(&solid.max);
            let corners: Vec<String> = corners
                .map(|part| format!("{:08x}", part.to_bits()))
                .collect();
            let listed: Vec<&str> = lines[after + 2 + index].split(' ').collect();
            assert_eq!(
                listed[..3],
                ["solid", index.to_string().as_str(), ids[index]]
            );
            assert_eq!(listed[3..], [vec![form], corners].concat());
        }
        documents.push(words[1]);
    }
    assert_eq!(documents, ["scene", "made"]);
}

#[test]
fn the_check_names_the_first_case_that_differs() {
    let committed = committed();
    let line = cases(&committed)["box-top"];
    let changed = line.replace("-> hit -100 300 0", "-> hit -100 301 0");
    assert_ne!(changed, line);
    let found = check(&committed.replace(line, &changed));
    assert_eq!(
        found,
        format!("this build gives\n  {line}\nand the file has\n  {changed}")
    );
}
