//! The sights' cases (4d's aim line): one committed text that holds the page's copy of the aim and the shot to the
//! simulation's, bit for bit. The page casts the aim line each frame with a TypeScript copy of [`sim::aim`],
//! [`sim::shot`] and the cast under them; this text is what that copy is held to, and what every target of this
//! build is held to first: written once here and run natively, and through the test-only module in WebAssembly.
//!
//! The text stands on its own (`vectors/sights-cases.txt`): the constants by their bits; each world as the document
//! a loader takes, where one does, and as its solids by their bits; then the cases, each on one line with every
//! input and the whole answer, floats by their bits. A case names its world and has a name of its own. The rules'
//! two values, the gun's height and the close aim's distance, stand on each line that computes with them: they are
//! this text's own ([`HIS`] and four more), never read from a content file. Named cases come from tables, each with
//! the answer its table expects (a line whose answer is another one is written as `broken:`, and a text with such a
//! line is neither committed nor passed); 1,000 seeded cursor rays, 1,000 seeded shots and 1,000 seeded facings on
//! the test scene follow, and a last line counts the answers of each class ([`CLASSES`]).
//!
//! [`Answers`] is what answers the cases: the simulation ([`Simulation`]), or, in the native test, a model of the
//! page's copy and its four shadows (`tests/sights_cases.rs`).

use std::fmt::Write as _;

use content::map::{
    AIM_HEIGHT_MAX_CM, AIM_REACH_CM, Bounds, Form, MapDocument, Shape, Spawn, Toward,
};
use content::movement::{Movement, TEST_TEXT};
use content::{Document, load_file};
use sim::aim::{self, AIM_REACH_M, AimCm, AimFrom, FACING_NEAR};
use sim::collision::{RAY_REACH, RayHit, StaticWorld};
use sim::rules::Rules;
use sim::shot::{self, AimCase, Bodies, HOLD, ShotPath, ShotStop};
use sim::vec::V3;

use crate::content_proofs::map_file;
use crate::world_proofs::{HEADINGS, PATHS, Rng, SEED, SpecialPath, differs, path_world, ray};

/// The text's first line. A change to a line's fields makes it the next number.
pub const FIRST_LINE: &str = "shamble-sights 1";
/// How many seeded rays, how many seeded shots and how many seeded facings the committed text holds.
pub const SEEDED: u32 = 1_000;
/// The classes of answers the last line counts, in its order. The native test refuses a class counted 0.
pub const CLASSES: [&str; 17] = [
    "cast-none",
    "cast-shape",
    "ray-none",
    "ray-hit",
    "ray-ground",
    "floor-yes",
    "floor-no",
    "facing-kept",
    "facing-turned",
    "shot-none",
    "shot-keep",
    "shot-floor",
    "shot-shape",
    "stop-shape",
    "stop-floor",
    "stop-reach",
    "short",
];

/// What answers the cases: the five questions the page's copy answers.
pub trait Answers {
    fn cast(&self, world: &StaticWorld, origin: V3, direction: V3, limit: f32) -> Option<RayHit>;
    fn aim(&self, world: &StaticWorld, origin: V3, direction: V3) -> Option<(AimCm, AimFrom)>;
    fn on_floor(&self, world: &StaticWorld, aim: AimCm) -> bool;
    fn facing(&self, rules: &Rules, centre: [f32; 2], facing: [f32; 2], aim: AimCm) -> [f32; 2];
    fn shot(
        &self,
        world: &StaticWorld,
        rules: &Rules,
        feet: V3,
        facing: [f32; 2],
        aim: AimCm,
        reach_m: f32,
    ) -> Option<ShotPath>;
}

/// The simulation's own answers: what the committed text holds.
pub struct Simulation;

impl Answers for Simulation {
    fn cast(&self, world: &StaticWorld, origin: V3, direction: V3, limit: f32) -> Option<RayHit> {
        world.cast_ray(origin, direction, limit)
    }

    fn aim(&self, world: &StaticWorld, origin: V3, direction: V3) -> Option<(AimCm, AimFrom)> {
        aim::aim_point(world, &Bodies::NONE, origin, direction)
    }

    fn on_floor(&self, world: &StaticWorld, aim: AimCm) -> bool {
        aim::on_floor(world, aim)
    }

    fn facing(&self, rules: &Rules, centre: [f32; 2], facing: [f32; 2], aim: AimCm) -> [f32; 2] {
        aim::facing_toward(rules, centre, facing, aim)
    }

    fn shot(
        &self,
        world: &StaticWorld,
        rules: &Rules,
        feet: V3,
        facing: [f32; 2],
        aim: AimCm,
        reach_m: f32,
    ) -> Option<ShotPath> {
        shot::shot_path(world, &Bodies::NONE, rules, feet, facing, aim, reach_m)
    }
}

/// The rules' two values a case computes with, as a movement table holds them: the gun's height and the close
/// aim's distance, in metres.
type Two = [f64; 2];
/// His: the gun 1.36 m up, the close aim 0.3 m.
const HIS: Two = [1.36, 0.3];
/// No close aim, so that the 2 cm rule alone decides.
const NEAR: Two = [1.36, 0.0];
/// The widest close aim a table may hold.
const WIDE: Two = [1.36, 2.0];
/// A gun 1 m up, and one at the top of his head.
const LOW: Two = [1.0, 0.3];
const TALL: Two = [1.75, 0.3];
const TWOS: [Two; 5] = [HIS, NEAR, WIDE, LOW, TALL];

/// The rules with these two values: taken by the rules' own constructor from the tools' movement table.
fn rules(two: Two) -> Result<Rules, String> {
    let Ok(Document::Movement(table)) =
        load_file("movement/test-soldier.json", TEST_TEXT.as_bytes())
    else {
        return Err("the tools' movement table is not taken".to_owned());
    };
    let table = Movement {
        gun_height_m: two[0],
        aim_dead_zone_m: two[1],
        ..table
    };
    Rules::take(&table).map_err(|why| format!("no rules with {two:?}: {why:?}"))
}

/// One world of the text: its name, its document's text where a loader takes it, its shapes' ids by index.
struct World {
    name: &'static str,
    text: Option<String>,
    ids: Vec<String>,
    world: StaticWorld,
}

/// A world from a document, its ids ranked as the world ranks its shapes.
fn built(name: &'static str, text: Option<String>, map: &MapDocument) -> Result<World, String> {
    let mut ids: Vec<String> = map.shapes.iter().map(|shape| shape.id.clone()).collect();
    ids.sort_unstable();
    let world = StaticWorld::build(map).map_err(|why| format!("{name}: {}", why.message()))?;
    Ok(World {
        name,
        text,
        ids,
        world,
    })
}

/// A world from the very text the vector holds for it, through the loader.
fn loaded(name: &'static str, path: &str, text: &str) -> Result<World, String> {
    match load_file(path, text.as_bytes()) {
        Ok(Document::Map(map)) if text.ends_with('\n') => built(name, Some(text.to_owned()), &map),
        Ok(_) => Err(format!(
            "{name}: no map, or a text without its last newline"
        )),
        Err(error) => Err(format!("{name}: not taken: {}", error.record())),
    }
}

const fn ramp(rises_toward: Toward) -> Form {
    Form::Ramp { rises_toward }
}

/// A shape of a made world: its id, its two corners, its form.
type Made = (&'static str, [f64; 3], [f64; 3], Form);

fn document(id: &str, min: [f64; 3], max: [f64; 3], shapes: &[Made]) -> MapDocument {
    MapDocument {
        id: id.to_owned(),
        bounds: Bounds { min, max },
        spawns: vec![Spawn {
            id: "s".to_owned(),
            at: [min[0] + 1.0, min[1], min[2] + 1.0],
            facing_deg: 0.0,
        }],
        shapes: shapes
            .iter()
            .map(|(id, min, max, form)| Shape {
                id: (*id).to_owned(),
                min: *min,
                max: *max,
                form: *form,
            })
            .collect(),
        regions: Vec::new(),
    }
}

/// The made map, its floor 1 m up, listed against the order of its ids: the pair that shares the plane x = 0, a
/// ramp toward each side, a floating box, four ids that rank by their bytes (`-` before a digit before `_` before
/// a letter) and share the planes x = 17, 18 and 19, two faces 4 mm off a whole centimetre, a lip 4 mm proud
/// before a box, and a box whose foot a shot meets at the floor's own `t`.
#[rustfmt::skip]
const MADE: [Made; 16] = [
    ("b_left", [-2.0, 1.0, -1.0], [0.0, 3.0, 1.0], Form::Box),
    ("a_right", [0.0, 1.0, -1.0], [2.0, 3.0, 1.0], Form::Box),
    ("ramp_px", [4.0, 1.0, -6.0], [8.0, 3.0, -4.0], ramp(Toward::PlusX)),
    ("ramp_mx", [4.0, 1.0, -3.0], [8.0, 3.0, -1.0], ramp(Toward::MinusX)),
    ("ramp_pz", [10.0, 1.0, -6.0], [12.0, 3.0, -2.0], ramp(Toward::PlusZ)),
    ("ramp_mz", [13.0, 1.0, -6.0], [15.0, 3.0, -2.0], ramp(Toward::MinusZ)),
    ("float", [4.0, 5.0, 4.0], [8.0, 6.0, 8.0], Form::Box),
    ("pa", [19.0, 1.0, 4.0], [20.0, 2.0, 5.0], Form::Box),
    ("p_1", [18.0, 1.0, 4.0], [19.0, 2.0, 5.0], Form::Box),
    ("p0", [17.0, 1.0, 4.0], [18.0, 2.0, 5.0], Form::Box),
    ("p-1", [16.0, 1.0, 4.0], [17.0, 2.0, 5.0], Form::Box),
    ("mm_near", [22.004, 1.0, -8.0], [24.0, 2.2, -6.0], Form::Box),
    ("mm_far", [21.996, 1.0, -12.0], [24.0, 2.2, -10.0], Form::Box),
    ("lip_aimed", [26.0, 1.0, 14.0], [28.0, 2.35, 16.0], Form::Box),
    ("lip_proud", [1.0, 1.0, 14.0], [21.0, 2.354, 16.0], Form::Box),
    ("tie_box", [6.0, 1.0, 10.0], [7.0, 2.0, 12.0], Form::Box),
];

/// The worlds no loader takes, as their solids: a box that rises above its map and one that reaches under its
/// floor; a map beyond the aim's reach, which has no box an aim could lie in; and the cast's two path worlds.
#[rustfmt::skip]
const TALL_MAP: [Made; 2] = [
    ("high", [-1.0, 0.0, -1.0], [1.0, 9.0, 1.0], Form::Box),
    ("low", [3.0, -2.0, 3.0], [5.0, 1.0, 5.0], Form::Box),
];
const NO_BOX_MAP: [Made; 1] = [("block", [410.0, 0.0, 2.0], [420.0, 2.0, 4.0], Form::Box)];

fn worlds() -> Result<Vec<World>, String> {
    let scene = include_str!("../../../content/maps/test-scene.json");
    let (path, text) = map_file(&document(
        "sights-made",
        [-20.0, 1.0, -20.0],
        [30.0, 12.0, 20.0],
        &MADE,
    ));
    let made =
        String::from_utf8(text).map_err(|_| "the made map's text is not UTF-8".to_owned())?;
    let tall = document("tall", [-10.0, 0.0, -10.0], [10.0, 5.0, 10.0], &TALL_MAP);
    let no_box = document(
        "no-box",
        [400.0, 0.0, 0.0],
        [450.0, 10.0, 10.0],
        &NO_BOX_MAP,
    );
    Ok(vec![
        loaded("scene", "maps/test-scene.json", scene)?,
        loaded("made", &path, &made)?,
        built("tall", None, &tall)?,
        built("no-box", None, &no_box)?,
        built("path-box", None, &path_world(SpecialPath::BeyondTheReach))?,
        built("path-ramp", None, &path_world(SpecialPath::RampOverflow))?,
    ])
}

fn bits(values: &[f32]) -> String {
    let words: Vec<String> = values
        .iter()
        .map(|value| format!("{:08x}", value.to_bits()))
        .collect();
    words.join(" ")
}

/// A world's lines: its document or the word `solids`, its box in whole centimetres, its floor, and each solid.
fn told(world: &World, text: &mut String) {
    let _ = match &world.text {
        Some(document) => write!(
            text,
            "world {} document {}\n{document}",
            world.name,
            document.lines().count()
        ),
        None => writeln!(text, "world {} solids", world.name),
    };
    let _ = match world.world.bounds_cm() {
        Some([low, high]) => writeln!(
            text,
            "box {} {} {} {} {} {}",
            low[0], low[1], low[2], high[0], high[1], high[2]
        ),
        None => writeln!(text, "box none"),
    };
    let solids = world.world.solids();
    let _ = writeln!(
        text,
        "floor {} shapes {}",
        bits(&[world.world.floor_y()]),
        solids.len()
    );
    for (index, (solid, id)) in solids.iter().zip(&world.ids).enumerate() {
        let form = match solid.form {
            Form::Box => "box",
            Form::Ramp {
                rises_toward: Toward::PlusX,
            } => "ramp+x",
            Form::Ramp {
                rises_toward: Toward::MinusX,
            } => "ramp-x",
            Form::Ramp {
                rises_toward: Toward::PlusZ,
            } => "ramp+z",
            Form::Ramp {
                rises_toward: Toward::MinusZ,
            } => "ramp-z",
        };
        let _ = writeln!(
            text,
            "solid {index} {id} {form} {} {}",
            bits(&solid.min),
            bits(&solid.max)
        );
    }
}

const NAN: f32 = f32::NAN;
const INF: f32 = f32::INFINITY;
/// The first float beyond the cast's reach.
const BEYOND: f32 = f32::from_bits(RAY_REACH.to_bits() + 1);
/// The shortest direction that still looks 400 m along itself, 25/65,536 m, and the float under it.
const SHORTEST: f32 = 25.0 / 65_536.0;
const SHORTER: f32 = f32::from_bits(SHORTEST.to_bits() - 1);
/// The float under an eighth of a metre (12.5 cm is a half centimetre itself), and the one under 6.
const UNDER: f32 = f32::from_bits(0.125_f32.to_bits() - 1);
const UNDER_SIX: f32 = f32::from_bits(6.0_f32.to_bits() - 1);
const DOWN: [f32; 3] = [0.0, -1.0, 0.0];
/// A scripted cursor's ray: from 50 m above and 30 m toward +z of the floor point it is aimed at.
const CURSOR: [f32; 3] = [0.0, -50.0, -30.0];
const EAST: [f32; 2] = [1.0, 0.0];
const WEST: [f32; 2] = [-1.0, 0.0];
const NORTH: [f32; 2] = [0.0, 1.0];
/// The facing every named facing case starts with: no unit vector, so that no turn gives it back.
const GIVEN: [f32; 2] = [3.0, -4.0];

const fn cm(x: i16, y: u16, z: i16) -> AimCm {
    AimCm { x, y, z }
}

/// A case's expected answer: the answer's own words, or their first ones (`hit`, or `hit 600 200 -500`); nothing
/// for a seeded case.
type Want<'t> = &'t str;
/// A cast through the cast itself: its name, its world, the ray, its limit; the shape by its id, then `t`.
type CastCase<'t> = (&'t str, &'t str, [f32; 3], [f32; 3], f32, Want<'t>);
/// A cursor's ray: `hit` or `ground` and the aim's centimetres, or `none`.
type RayCase<'t> = (&'t str, &'t str, [f32; 3], [f32; 3], Want<'t>);
/// Whether an aim is a spot on the floor: `yes` or `no`.
type FloorCase<'t> = (&'t str, &'t str, AimCm, Want<'t>);
/// A facing from [`GIVEN`]: its rules, his centre, the aim; `kept`, or `turned` and the facing.
type FacingCase<'t> = (&'t str, Two, [f32; 2], AimCm, Want<'t>);
/// A shot: its world, its rules, his feet, his facing, the aim, the reach; `none`, or the aim's case, what stops
/// it (a shape's id, `floor` or `reach`) and `short` or `whole`, as `case/stop/short`, then `t`.
type ShotCase<'t> = (
    &'t str,
    &'t str,
    Two,
    [f32; 3],
    [f32; 2],
    AimCm,
    f32,
    Want<'t>,
);

#[rustfmt::skip]
const CASTS: [CastCase; 12] = [
    // Two shapes at one distance: the lower index, whatever the document's order.
    ("tie-tops", "made", [0.0, 9.0, 0.0], DOWN, 10.0, "a_right 40c00000"),
    ("tie-faces", "made", [0.0, 2.0, -5.0], [0.0, 0.0, 1.0], 10.0, "a_right 40800000"),
    ("tie-ids-17", "made", [17.0, 9.0, 4.5], DOWN, 10.0, "p-1"),
    ("tie-ids-18", "made", [18.0, 9.0, 4.5], DOWN, 10.0, "p0"),
    ("tie-ids-19", "made", [19.0, 9.0, 4.5], DOWN, 10.0, "p_1"),
    ("limit-exact", "made", [-1.0, 9.0, 0.0], DOWN, 6.0, "b_left 40c00000"),
    ("limit-short", "made", [-1.0, 9.0, 0.0], DOWN, UNDER_SIX, "none"),
    ("limit-endless", "made", [-1.0, 9.0, 0.0], DOWN, INF, "b_left 40c00000"),
    ("limit-negative", "made", [-1.0, 9.0, 0.0], DOWN, -1.0, "none"),
    ("limit-no-number", "made", [-1.0, 9.0, 0.0], DOWN, NAN, "none"),
    ("from-inside", "made", [1.0, 2.0, 0.0], [1.0, 0.0, 0.0], 10.0, "a_right 00000000"),
    ("cast-no-direction", "made", [-1.0, 9.0, 0.0], [0.0, 0.0, 0.0], 10.0, "none"),
];

#[rustfmt::skip]
const RAYS: [RayCase; 80] = [
    // A box's top and side, the floor, and the top's edge two boxes share.
    ("box-top", "made", [-1.0, 9.0, 0.0], DOWN, "hit -100 300 0"),
    ("box-side", "made", [-10.0, 2.0, 0.0], [1.0, 0.0, 0.0], "hit -200 200 0"),
    ("floor", "made", [-10.0, 9.0, -10.0], DOWN, "ground -1000 100 -1000"),
    ("tie-seam", "made", [0.0, 9.0, 0.0], DOWN, "hit 0 300 0"),
    // Each ramp: its slope, its side, its low edge (on the floor's centimetre, so lifted) and its high face.
    ("ramp+x-slope", "made", [6.0, 9.0, -5.0], DOWN, "hit 600 200 -500"),
    ("ramp+x-side", "made", [6.0, 1.5, -10.0], [0.0, 0.0, 1.0], "hit 600 150 -600"),
    ("ramp+x-low-edge", "made", [4.0, 9.0, -5.0], DOWN, "hit 400 101 -500"),
    ("ramp+x-high-face", "made", [9.5, 2.0, -5.0], [-1.0, 0.0, 0.0], "hit 800 200 -500"),
    ("ramp-x-slope", "made", [6.0, 9.0, -2.0], DOWN, "hit 600 200 -200"),
    ("ramp-x-side", "made", [6.0, 1.5, 3.0], [0.0, 0.0, -1.0], "hit 600 150 -100"),
    ("ramp-x-low-edge", "made", [8.0, 9.0, -2.0], DOWN, "hit 800 101 -200"),
    ("ramp-x-high-face", "made", [2.5, 2.0, -2.0], [1.0, 0.0, 0.0], "hit 400 200 -200"),
    ("ramp+z-slope", "made", [11.0, 9.0, -4.0], DOWN, "hit 1100 200 -400"),
    ("ramp+z-side", "made", [9.0, 1.5, -4.0], [1.0, 0.0, 0.0], "hit 1000 150 -400"),
    ("ramp+z-low-edge", "made", [11.0, 9.0, -6.0], DOWN, "hit 1100 101 -600"),
    ("ramp+z-high-face", "made", [11.0, 2.0, 0.0], [0.0, 0.0, -1.0], "hit 1100 200 -200"),
    ("ramp-z-slope", "made", [14.0, 9.0, -4.0], DOWN, "hit 1400 200 -400"),
    ("ramp-z-side", "made", [12.5, 1.5, -4.0], [1.0, 0.0, 0.0], "hit 1300 150 -400"),
    ("ramp-z-low-edge", "made", [14.0, 9.0, -2.0], DOWN, "hit 1400 101 -200"),
    ("ramp-z-high-face", "made", [14.0, 2.0, -9.0], [0.0, 0.0, 1.0], "hit 1400 200 -600"),
    // The reach, 400 m, whatever the direction's length: a face 399.5 m off is aimed at, one 400.5 m off is not.
    ("reach-399.5", "made", [-401.5, 2.0, 0.0], [1.0, 0.0, 0.0], "hit -200 200 0"),
    ("reach-399.5-half", "made", [-401.5, 2.0, 0.0], [0.5, 0.0, 0.0], "hit -200 200 0"),
    ("reach-399.5-long", "made", [-401.5, 2.0, 0.0], [400.0, 0.0, 0.0], "hit -200 200 0"),
    ("reach-400.5", "made", [-402.5, 2.0, 0.0], [1.0, 0.0, 0.0], "none"),
    ("reach-400.5-half", "made", [-402.5, 2.0, 0.0], [0.5, 0.0, 0.0], "none"),
    ("reach-400.5-long", "made", [-402.5, 2.0, 0.0], [400.0, 0.0, 0.0], "none"),
    ("shortest-direction", "made", [-1.0, 9.0, 0.0], [0.0, -SHORTEST, 0.0], "hit -100 300 0"),
    ("shortest-to-the-floor", "made", [-10.0, 9.0, -10.0], [0.0, -SHORTEST, 0.0], "ground -1000 100 -1000"),
    ("shorter-direction", "made", [-1.0, 9.0, 0.0], [0.0, -SHORTER, 0.0], "none"),
    // No number, and no end, in each of the six: no ray.
    ("nan-origin-x", "made", [NAN, 9.0, 0.0], DOWN, "none"),
    ("nan-origin-y", "made", [-1.0, NAN, 0.0], DOWN, "none"),
    ("nan-origin-z", "made", [-1.0, 9.0, NAN], DOWN, "none"),
    ("nan-direction-x", "made", [-1.0, 9.0, 0.0], [NAN, -1.0, 0.0], "none"),
    ("nan-direction-y", "made", [-1.0, 9.0, 0.0], [0.0, NAN, 0.0], "none"),
    ("nan-direction-z", "made", [-1.0, 9.0, 0.0], [0.0, -1.0, NAN], "none"),
    ("inf-origin-x", "made", [INF, 9.0, 0.0], DOWN, "none"),
    ("inf-origin-y", "made", [-1.0, INF, 0.0], DOWN, "none"),
    ("inf-origin-z", "made", [-1.0, 9.0, -INF], DOWN, "none"),
    ("inf-direction-x", "made", [-1.0, 9.0, 0.0], [-INF, -1.0, 0.0], "none"),
    ("inf-direction-y", "made", [-1.0, 9.0, 0.0], [0.0, -INF, 0.0], "none"),
    ("inf-direction-z", "made", [-1.0, 9.0, 0.0], [0.0, -1.0, INF], "none"),
    // One float beyond the cast's reach is no ray; the reach itself is one.
    ("beyond-origin", "made", [BEYOND, 9.0, 0.0], DOWN, "none"),
    ("beyond-direction", "made", [-1.0, 9.0, 0.0], [0.0, -BEYOND, 0.0], "none"),
    ("reach-origin", "made", [RAY_REACH, 9.0, 0.0], DOWN, "ground 3000 100 0"),
    ("reach-direction", "made", [-1.0, 9.0, 0.0], [0.0, -RAY_REACH, 0.0], "hit -100 300 0"),
    // No shape and no way down to the floor; and no direction.
    ("sky", "made", [-10.0, 2.0, -10.0], [0.0, 1.0, 0.0], "none"),
    ("level", "made", [-10.0, 2.0, -10.0], [0.0, 0.0, -1.0], "none"),
    ("from-below-the-floor", "made", [-10.0, 0.5, -10.0], DOWN, "none"),
    ("on-the-floor", "made", [-10.0, 1.0, -10.0], DOWN, "none"),
    ("no-direction", "made", [-10.0, 2.0, -10.0], [0.0, 0.0, 0.0], "none"),
    // A half centimetre goes away from zero on both signs; the float under a half does not.
    ("half-up-12.5", "made", [0.125, 9.0, -15.0], DOWN, "ground 13 100 -1500"),
    ("half-down-12.5", "made", [-0.125, 9.0, -15.0], DOWN, "ground -13 100 -1500"),
    ("half-up-37.5", "made", [0.375, 9.0, -15.0], DOWN, "ground 38 100 -1500"),
    ("half-down-37.5", "made", [-0.375, 9.0, -15.0], DOWN, "ground -38 100 -1500"),
    ("half-up-112.5", "made", [1.125, 9.0, -15.0], DOWN, "ground 113 100 -1500"),
    ("half-down-112.5", "made", [-1.125, 9.0, -15.0], DOWN, "ground -113 100 -1500"),
    ("half-down-on-z", "made", [-10.0, 9.0, -15.125], DOWN, "ground -1000 100 -1513"),
    ("under-a-half-up", "made", [UNDER, 9.0, -15.0], DOWN, "ground 12 100 -1500"),
    ("under-a-half-down", "made", [-UNDER, 9.0, -15.0], DOWN, "ground -12 100 -1500"),
    // A crossing of the floor outside the map is held to the box: each side, a corner, and one past `i32`.
    ("past-x-low", "made", [0.0, 11.0, -15.0], [-10.0, -1.0, 0.0], "ground -2000 100 -1500"),
    ("past-x-high", "made", [0.0, 11.0, -15.0], [10.0, -1.0, 0.0], "ground 3000 100 -1500"),
    ("past-z-low", "made", [-10.0, 11.0, 0.0], [0.0, -1.0, -10.0], "ground -1000 100 -2000"),
    ("past-z-high", "made", [-10.0, 11.0, 0.0], [0.0, -1.0, 10.0], "ground -1000 100 2000"),
    ("past-a-corner", "made", [-10.0, 11.0, -15.0], [10.0, -1.0, 10.0], "ground 3000 100 2000"),
    ("past-i32", "made", [0.0, 11.0, -15.0], [1.0e6, -1.0e-3, 0.0], "ground 3000 100 -1500"),
    // The crossing's `t` leaves `f32`: no point (in doubles it would be one).
    ("crossing-no-number", "made", [0.0, 1.0e6, -15.0], [1.0, -f32::MIN_POSITIVE, 0.0], "none"),
    // A point on a shape at the floor's centimetre is lifted; one above or under the box is held to it.
    ("two-millimetres-up", "made", [-10.0, 1.002, 0.0], [1.0, 0.0, 0.0], "hit -200 101 0"),
    ("above-the-box", "tall", [0.0, 20.0, 0.0], DOWN, "hit 0 500 0"),
    ("under-the-floor", "tall", [8.0, -1.0, 4.0], [-1.0, 0.0, 0.0], "hit 500 1 400"),
    ("no-box", "no-box", [415.0, 9.0, 3.0], DOWN, "none"),
    // The window wall (his must-fix): through the hole onto the floor behind it, and onto the wall around it.
    ("window-hole-left", "scene", [65.6, 50.0, 12.2 + 30.0], CURSOR, "ground 6560 0 1220"),
    ("window-hole-middle", "scene", [66.0, 50.0, 12.2 + 30.0], CURSOR, "ground 6600 0 1220"),
    ("window-hole-right", "scene", [66.4, 50.0, 12.2 + 30.0], CURSOR, "ground 6640 0 1220"),
    ("window-under-the-sill", "scene", [66.0, 50.0, 12.9 + 30.0], CURSOR, "hit 6600 50 1320"),
    ("window-sill-top", "scene", [66.0, 50.0, 12.5 + 30.0], CURSOR, "hit 6600 90 1304"),
    ("window-lintel-top", "scene", [66.0, 50.0, 11.6 + 30.0], CURSOR, "hit 6600 250 1310"),
    ("window-left-pier", "scene", [64.6, 50.0, 12.2 + 30.0], CURSOR, "hit 6460 167 1320"),
    // His resting camera's ray over the thin wall, a scripted one over the cover wall, and that wall's foot.
    ("thin-wall-camera", "scene", [57.19, 24.5, 22.21], [31.2 - 57.19, -24.5, 7.0 - 22.21], "ground 3120 0 700"),
    ("cover-wall-beyond", "scene", [-4.0, 50.0, 31.0], CURSOR, "ground -400 0 100"),
    ("cover-wall-foot", "scene", [-4.0, 0.002, 10.0], [0.0, 0.0, -1.0], "hit -400 1 345"),
];

#[rustfmt::skip]
const FLOORS: [FloorCase; 5] = [
    ("floor-spot", "made", cm(0, 100, -1_500), "yes"),
    ("floor-one-up", "made", cm(0, 101, -1_500), "no"),
    ("floor-outside", "made", cm(3_001, 100, 0), "no"),
    ("floor-no-aim", "scene", AimCm::NONE, "no"),
    ("floor-no-box", "no-box", cm(0, 0, 0), "no"),
];

#[rustfmt::skip]
const FACINGS: [FacingCase; 24] = [
    // With no close aim the 2 cm rule decides alone: at 2 cm he keeps his facing, at 3 cm he turns.
    ("no-aim-yet", NEAR, [0.0, 0.0], AimCm::NONE, "kept"),
    ("on-him", NEAR, [0.0, 0.0], cm(0, 0, 0), "kept"),
    ("near-1cm", NEAR, [0.0, 0.0], cm(1, 0, 0), "kept"),
    ("near-2cm", NEAR, [0.0, 0.0], cm(2, 0, 0), "kept"),
    ("near-3cm", NEAR, [0.0, 0.0], cm(3, 0, 0), "turned 3f800000 00000000"),
    ("near-2cm-on-z", NEAR, [0.0, 0.0], cm(0, 0, -2), "kept"),
    ("near-3cm-on-z", NEAR, [0.0, 0.0], cm(0, 0, -3), "turned 00000000 bf800000"),
    ("far", NEAR, [0.0, 0.0], cm(30_000, 0, 0), "turned 3f800000 00000000"),
    // His close aim, 0.3 m: nearer he keeps his facing, at that very distance he turns.
    ("close-29cm", HIS, [0.0, 0.0], cm(29, 0, 0), "kept"),
    ("close-30cm", HIS, [0.0, 0.0], cm(30, 0, 0), "turned 3f800000 00000000"),
    ("close-31cm", HIS, [0.0, 0.0], cm(31, 0, 0), "turned 3f800000 00000000"),
    ("close-18-24", HIS, [0.0, 0.0], cm(18, 0, 24), "turned"),
    ("close-29cm-on-z", HIS, [0.0, 0.0], cm(0, 0, 29), "kept"),
    ("close-29cm-west", HIS, [0.0, 0.0], cm(-29, 0, 0), "kept"),
    ("close-30cm-west", HIS, [0.0, 0.0], cm(-30, 0, 0), "turned bf800000 00000000"),
    ("close-18-24-negative", HIS, [0.0, 0.0], cm(-18, 0, -24), "turned"),
    ("close-off-centre-29cm", HIS, [10.5, -3.25], cm(1_079, 0, -325), "kept"),
    ("close-off-centre-30cm", HIS, [10.5, -3.25], cm(1_080, 0, -325), "turned"),
    ("wide-150cm", WIDE, [0.0, 0.0], cm(150, 0, 0), "kept"),
    ("wide-200cm", WIDE, [0.0, 0.0], cm(200, 0, 0), "turned 3f800000 00000000"),
    ("negative", HIS, [0.0, 0.0], cm(-300, 0, -400), "turned"),
    ("height-ignored", HIS, [0.0, 0.0], cm(300, 5_000, 400), "turned"),
    // Off the axes and off 3-4-5: the sum of the two squares is no f32 until it is narrowed, so a copy that narrows
    // it late, or computes in doubles, turns him another way.
    ("odd-angle", HIS, [0.0, 0.0], cm(-400, 0, -378), "turned bf3a1053 bf2fd48c"),
    // A centre that is no number keeps: no distance from it is far enough.
    ("centre-no-number", HIS, [NAN, 0.0], cm(300, 0, 0), "kept"),
];

#[rustfmt::skip]
const SHOTS: [ShotCase; 74] = [
    // shot.rs's named cases on the test scene, each with the `t` its own test holds.
    ("named-steep-ramp-edge", "scene", HIS, [43.29, 0.0, 0.0], EAST, cm(4_329, 64, 1_002), 400.0, "shape/yard_ramp_steep/whole 3f7f7d30"),
    ("named-seam", "scene", HIS, [40.0, 0.0, 12.0], EAST, cm(4_501, 150, 1_200), 400.0, "shape/yard_ramp_steep/short 3f7f7578"),
    ("named-other-face", "scene", HIS, [47.0, 0.0, 16.0], EAST, cm(4_700, 150, 1_200), 400.0, "shape/yard_platform_steep/short 3f000000"),
    ("named-box-top", "scene", HIS, [79.0, 0.0, 3.2], EAST, cm(-400, 100, 320), 400.0, "shape/street_cover_wall/whole 3f800000"),
    ("named-box-top-far-edge", "scene", HIS, [79.0, 0.0, 3.2], EAST, cm(-599, 100, 320), 400.0, "shape/street_cover_wall/whole 3f800000"),
    ("named-box-side", "scene", HIS, [20.0, 0.0, 7.0], EAST, cm(3_000, 120, 700), 400.0, "shape/yard_thin_wall/whole 3f800000"),
    ("named-ridge", "scene", HIS, [-3.042_355_8, 0.0, -15.639_034], EAST, cm(-412, 430, -549), 400.0, "shape/street_house_b_roof_north/short 3f7fa084"),
    ("named-graze", "scene", HIS, [34.361_42, 0.560_000_06, -8.737_112], EAST, cm(-1_200, 370, -684), 400.0, "shape/street_house_a_roof_north/whole"),
    ("named-lifted-ramp-foot", "scene", HIS, [35.773_487, 0.0, 9.974_558], EAST, cm(4_117, 1, 400), 400.0, "shape/yard_ramp_gentle/short"),
    // The window wall, from the ground and from a 0.55 m step: level through the hole, and onto the wall.
    ("window-left-ground", "scene", HIS, [65.6, 0.0, 18.03], EAST, cm(6_560, 0, 1_220), 60.0, "floor/reach/whole 4124aa5e"),
    ("window-left-step", "scene", HIS, [65.6, 0.55, 18.03], EAST, cm(6_560, 0, 1_220), 60.0, "floor/reach/whole 4124aa5e"),
    ("window-middle-ground", "scene", HIS, [66.0, 0.0, 18.03], EAST, cm(6_600, 0, 1_220), 60.0, "floor/reach/whole 4124aa5e"),
    ("window-middle-step", "scene", HIS, [66.0, 0.55, 18.03], EAST, cm(6_600, 0, 1_220), 60.0, "floor/reach/whole 4124aa5e"),
    ("window-right-ground", "scene", HIS, [66.4, 0.0, 18.03], EAST, cm(6_640, 0, 1_220), 60.0, "floor/reach/whole 4124aa5e"),
    ("window-right-step", "scene", HIS, [66.4, 0.55, 18.03], EAST, cm(6_640, 0, 1_220), 60.0, "floor/reach/whole 4124aa5e"),
    ("under-the-sill-ground", "scene", HIS, [66.0, 0.0, 18.03], EAST, cm(6_600, 50, 1_320), 60.0, "shape/yard_window_sill/whole 3f800000"),
    ("under-the-sill-step", "scene", HIS, [66.0, 0.55, 18.03], EAST, cm(6_600, 50, 1_320), 60.0, "shape/yard_window_sill/whole 3f800000"),
    ("sill-top-ground", "scene", HIS, [66.0, 0.0, 18.03], EAST, cm(6_600, 90, 1_304), 60.0, "shape/yard_window_sill/whole 3f800000"),
    ("sill-top-step", "scene", HIS, [66.0, 0.55, 18.03], EAST, cm(6_600, 90, 1_304), 60.0, "shape/yard_window_sill/whole 3f800000"),
    ("lintel-top-ground", "scene", HIS, [66.0, 0.0, 18.03], EAST, cm(6_600, 250, 1_310), 60.0, "shape/yard_window_lintel/short 3f7acead"),
    ("lintel-top-step", "scene", HIS, [66.0, 0.55, 18.03], EAST, cm(6_600, 250, 1_310), 60.0, "shape/yard_window_lintel/short 3f7acead"),
    ("pier-face-ground", "scene", HIS, [64.6, 0.0, 18.03], EAST, cm(6_460, 167, 1_320), 60.0, "shape/yard_window_left/whole 3f800000"),
    ("pier-face-step", "scene", HIS, [64.6, 0.55, 18.03], EAST, cm(6_460, 167, 1_320), 60.0, "shape/yard_window_left/whole 3f800000"),
    ("behind-the-pier", "scene", HIS, [64.6, 0.0, 18.03], EAST, cm(6_460, 0, 1_220), 60.0, "floor/yard_window_left/short 3f5416d6"),
    // The two walls of his check, a kept facing three ways, a reach that ends before the point, the lifted foot.
    ("thin-wall-floor-spot", "scene", HIS, [26.0, 0.0, 7.0], EAST, cm(3_120, 0, 700), 400.0, "floor/yard_thin_wall/short 3f44ec4d"),
    ("cover-wall-floor-spot", "scene", HIS, [-4.0, 0.0, 9.0], EAST, cm(-400, 0, 100), 400.0, "floor/street_house_b/whole 3fc9999a"),
    ("kept-no-aim", "scene", HIS, [0.0, 0.0, 9.0], EAST, AimCm::NONE, 400.0, "keep/yard_thin_wall/whole 41f00000"),
    ("kept-2cm", "scene", NEAR, [0.0, 0.0, 9.0], EAST, cm(2, 0, 900), 400.0, "keep/yard_thin_wall/whole 41f00000"),
    ("kept-close", "scene", HIS, [0.0, 0.0, 9.0], EAST, cm(20, 0, 920), 400.0, "keep/yard_thin_wall/whole 41f00000"),
    ("reach-before-the-point", "scene", HIS, [20.0, 0.0, 7.0], EAST, cm(3_000, 120, 700), 5.0, "shape/reach/whole"),
    ("lifted-wall-foot", "scene", HIS, [-4.0, 0.0, 9.0], EAST, cm(-400, 1, 345), 400.0, "shape/street_cover_wall/whole 3f800000"),
    ("level-over-the-wall", "scene", HIS, [-4.0, 0.0, 9.0], EAST, cm(-400, 0, 345), 400.0, "floor/street_house_b/whole"),
    // The made map. A spot on the floor is aimed at level, from the ground, a step, a platform and a ramp.
    ("level-from-the-ground", "made", HIS, [-10.0, 1.0, -15.0], EAST, cm(500, 100, -1_500), 400.0, "floor/reach/whole"),
    ("level-from-a-step", "made", HIS, [-10.0, 1.55, -15.0], EAST, cm(500, 100, -1_500), 400.0, "floor/reach/whole"),
    ("level-from-a-platform", "made", HIS, [-10.0, 2.5, -15.0], EAST, cm(500, 100, -1_500), 400.0, "floor/reach/whole"),
    ("level-from-a-ramp", "made", HIS, [6.0, 2.0, -5.0], EAST, cm(2_500, 100, -500), 400.0, "floor/reach/whole"),
    ("level-into-a-box", "made", HIS, [-10.0, 1.0, 0.0], EAST, cm(1_000, 100, 0), 400.0, "floor/b_left/short"),
    ("level-under-a-tall-gun", "made", TALL, [-10.0, 1.0, 0.0], EAST, cm(1_000, 100, 0), 400.0, "floor/b_left/short"),
    // A point on a shape is aimed at itself: a face, a top from below and from above, a slope, a ramp's high face.
    ("to-a-box-face", "made", HIS, [-10.0, 1.0, 0.0], EAST, cm(-200, 200, 0), 400.0, "shape/b_left/whole 3f800000"),
    ("to-a-box-top-from-below", "made", HIS, [-10.0, 1.0, 0.0], EAST, cm(-100, 300, 0), 400.0, "shape/b_left/short"),
    ("to-a-box-top-from-above", "made", HIS, [-10.0, 3.0, 0.0], EAST, cm(-100, 300, 0), 400.0, "shape/b_left/whole"),
    ("to-a-slope", "made", HIS, [-10.0, 1.0, -5.0], EAST, cm(600, 200, -500), 400.0, "shape/ramp_px/whole"),
    ("to-a-point-under-a-slope", "made", HIS, [-10.0, 3.0, -5.0], EAST, cm(601, 200, -500), 400.0, "shape/ramp_px/whole"),
    ("to-a-point-over-a-slope", "made", HIS, [9.5, 1.0, -5.0], WEST, cm(500, 250, -500), 400.0, "shape/ramp_px/short"),
    ("to-a-ramp-high-face", "made", HIS, [9.5, 1.0, -5.0], WEST, cm(800, 200, -500), 400.0, "shape/ramp_px/whole"),
    ("up-to-the-float-top", "made", HIS, [6.0, 1.0, 6.0], EAST, cm(700, 600, 600), 400.0, "shape/float/short"),
    ("down-onto-the-floor", "made", HIS, [0.0, 1.0, -15.0], EAST, cm(500, 150, -1_500), 400.0, "shape/floor/whole"),
    // Ties: two shapes at one `t` (the lower index), and a shape at the floor's own `t` (the shape).
    ("tie-two-shapes", "made", HIS, [0.0, 1.0, -5.0], NORTH, AimCm::NONE, 400.0, "keep/a_right/whole 40800000"),
    ("tie-seam-from-above", "made", HIS, [0.0, 2.0, -6.0], NORTH, cm(0, 300, 0), 400.0, "shape/a_right/whole"),
    ("tie-shape-and-floor", "made", LOW, [0.0, 1.0, 11.0], EAST, cm(300, 150, 1_100), 400.0, "shape/tie_box/whole 40000000"),
    // The hold: a point 4 mm behind a face, 4 mm before one, 4 mm under a top; a lip 4 mm proud is in the way.
    ("mm-face-behind", "made", HIS, [15.0, 1.0, -11.0], EAST, cm(2_200, 200, -1_100), 400.0, "shape/mm_far/whole"),
    ("mm-face-before", "made", HIS, [15.0, 1.0, -7.0], EAST, cm(2_200, 200, -700), 400.0, "shape/mm_near/whole"),
    ("mm-top-from-above", "made", HIS, [-19.0, 3.0, 15.0], EAST, cm(1_100, 235, 1_500), 400.0, "shape/lip_proud/whole"),
    ("lip-before-the-box", "made", HIS, [-19.0, 1.0, 15.0], EAST, cm(2_700, 235, 1_500), 400.0, "shape/lip_proud/short"),
    // A start exactly in a face's plane lies beyond no face there: a gun level with a box's top, aimed at the
    // top's middle, and one in the plane of a box's low side, aimed along that side, see no face the point lies on.
    ("start-level-with-a-top", "made", LOW, [14.0, 1.0, 4.5], EAST, cm(1_650, 200, 450), 400.0, "shape/p-1/short 3f4ccccd"),
    ("start-level-with-a-side", "made", LOW, [16.0, 0.5, 3.0], EAST, cm(1_600, 150, 450), 400.0, "shape/p-1/short 3f2aaaab"),
    // A reach that is nothing, no number, less than nothing, endless, and past the cast's own.
    ("reach-zero", "made", HIS, [-10.0, 1.0, -15.0], EAST, AimCm::NONE, 0.0, "keep/reach/whole 00000000"),
    ("reach-no-number", "made", HIS, [-10.0, 1.0, -15.0], EAST, AimCm::NONE, NAN, "keep/reach/whole 00000000"),
    ("reach-negative", "made", HIS, [-10.0, 1.0, -15.0], EAST, AimCm::NONE, -5.0, "keep/reach/whole 00000000"),
    ("reach-minus-zero", "made", HIS, [-10.0, 1.0, -15.0], EAST, AimCm::NONE, -0.0, "keep/reach/whole 00000000"),
    ("reach-endless", "made", HIS, [-10.0, 1.0, -15.0], EAST, AimCm::NONE, INF, "keep/reach/whole 49800000"),
    ("reach-past-the-cast", "made", HIS, [-10.0, 1.0, -15.0], EAST, AimCm::NONE, 2_097_152.0, "keep/reach/whole 49800000"),
    // No shot: no facing, a facing or feet that are no number, feet beyond the cast's reach.
    ("no-facing", "made", HIS, [-10.0, 1.0, -15.0], [0.0, 0.0], AimCm::NONE, 400.0, "none"),
    ("facing-no-number", "made", HIS, [-10.0, 1.0, -15.0], [NAN, 0.0], AimCm::NONE, 400.0, "none"),
    ("feet-no-number", "made", HIS, [NAN, 1.0, -15.0], EAST, AimCm::NONE, 400.0, "none"),
    ("feet-beyond-the-reach", "made", HIS, [-10.0, BEYOND, -15.0], EAST, AimCm::NONE, 400.0, "none"),
    // The close aim at its two ends, a shot into a ramp's side and one from inside a box, and the world with no box.
    ("zone-none-3cm", "made", NEAR, [0.0, 1.0, -15.0], WEST, cm(3, 100, -1_500), 400.0, "floor/reach/whole"),
    ("zone-none-2cm", "made", NEAR, [0.0, 1.0, -15.0], WEST, cm(2, 100, -1_500), 400.0, "keep/reach/whole"),
    // 2 cm from feet at -10 m is a hair over 2 cm as floats, so he turns: the copy must agree there too.
    ("zone-none-2cm-off-centre", "made", NEAR, [-10.0, 1.0, -15.0], NORTH, cm(-998, 100, -1_500), 400.0, "floor/reach/whole"),
    ("zone-wide-150cm", "made", WIDE, [-10.0, 1.0, -15.0], NORTH, cm(-850, 100, -1_500), 400.0, "keep/reach/whole"),
    ("into-a-ramp-side", "made", HIS, [7.5, 1.0, -10.0], NORTH, AimCm::NONE, 400.0, "keep/ramp_px/whole"),
    ("from-inside-a-box", "made", HIS, [1.0, 1.0, 0.0], EAST, AimCm::NONE, 400.0, "keep/a_right/whole 00000000"),
    ("no-box-kept", "no-box", HIS, [405.0, 0.0, 3.0], EAST, AimCm::NONE, 400.0, "keep/block/whole"),
    ("no-box-aimed", "no-box", HIS, [405.0, 0.0, 3.0], EAST, cm(32_000, 0, 300), 400.0, "shape/floor/whole 3f800000"),
];

/// Where a seeded ray, and a seeded soldier, starts on the test scene: its box across the map, up to 30 m, in
/// centimetres.
const SCENE_BOX: [[i32; 3]; 2] = [[-3_200, 0, -2_400], [8_000, 3_000, 2_400]];

/// The text as it grows, with what answers its cases and how many answers of each class it holds so far.
struct Vector<'v, A> {
    answers: &'v A,
    worlds: &'v [World],
    rules: &'v [Rules],
    text: String,
    classes: [u32; CLASSES.len()],
}

impl<'v, A: Answers> Vector<'v, A> {
    fn world(&self, name: &str) -> Result<&'v World, String> {
        let found = self.worlds.iter().find(|world| world.name == name);
        found.ok_or_else(|| format!("no world named {name}"))
    }

    fn rules(&self, two: Two) -> Result<&'v Rules, String> {
        let at = TWOS.iter().position(|known| *known == two);
        at.and_then(|at| self.rules.get(at))
            .ok_or_else(|| format!("no rules for {two:?}"))
    }

    /// One case's line, its answer counted under `classes`. A named case's answer must be its table's, and no word
    /// of an answer may be a NaN's bits (they differ from engine to engine): else the line is written as broken.
    fn line(&mut self, asked: &str, answer: &str, got: &str, want: Want, classes: &[&str]) {
        for class in classes {
            if let Some(at) = CLASSES.iter().position(|known| known == class) {
                self.classes[at] += 1;
            }
        }
        let as_wanted = want.is_empty()
            || got
                .strip_prefix(want)
                .is_some_and(|rest| rest.is_empty() || rest.starts_with(' '));
        let nan = answer.split(' ').any(|word| {
            word.len() == 8
                && u32::from_str_radix(word, 16).is_ok_and(|bits| f32::from_bits(bits).is_nan())
        });
        let _ = match (as_wanted, nan) {
            (true, false) => writeln!(self.text, "{asked} -> {answer}"),
            (false, _) => writeln!(
                self.text,
                "broken: {asked} -> {answer} (its table says {want})"
            ),
            (true, true) => writeln!(
                self.text,
                "broken: {asked} -> {answer} (no number in an answer)"
            ),
        };
    }

    fn cast(&mut self, case: &CastCase) -> Result<(), String> {
        let (name, world, origin, direction, limit, want) = *case;
        let world = self.world(world)?;
        let hit = self
            .answers
            .cast(&world.world, v(origin), v(direction), limit);
        let asked = format!(
            "cast {} {name} {} {} {}",
            world.name,
            bits(&origin),
            bits(&direction),
            bits(&[limit])
        );
        match hit {
            None => self.line(&asked, "none", "none", want, &["cast-none"]),
            Some(hit) => {
                let t = bits(&[hit.t]);
                let id = world
                    .ids
                    .get(hit.shape as usize)
                    .map_or("?", String::as_str);
                self.line(
                    &asked,
                    &format!("shape {} {t}", hit.shape),
                    &format!("{id} {t}"),
                    want,
                    &["cast-shape"],
                );
            }
        }
        Ok(())
    }

    fn ray(&mut self, case: &RayCase) -> Result<(), String> {
        let (name, world, origin, direction, want) = *case;
        let world = self.world(world)?;
        let asked = format!(
            "ray {} {name} {} {}",
            world.name,
            bits(&origin),
            bits(&direction)
        );
        match self.answers.aim(&world.world, v(origin), v(direction)) {
            None => self.line(&asked, "none", "none", want, &["ray-none"]),
            Some((aim, from)) => {
                let (word, class) = match from {
                    AimFrom::Hit => ("hit", "ray-hit"),
                    AimFrom::Body => ("body", "ray-body"),
                    AimFrom::Ground => ("ground", "ray-ground"),
                };
                let answer = format!("{word} {} {} {}", aim.x, aim.y, aim.z);
                self.line(&asked, &answer, &answer, want, &[class]);
            }
        }
        Ok(())
    }

    fn floor(&mut self, case: &FloorCase) -> Result<(), String> {
        let (name, world, aim, want) = *case;
        let world = self.world(world)?;
        let asked = format!("floor {} {name} {} {} {}", world.name, aim.x, aim.y, aim.z);
        let (answer, class) = match self.answers.on_floor(&world.world, aim) {
            true => ("yes", "floor-yes"),
            false => ("no", "floor-no"),
        };
        self.line(&asked, answer, answer, want, &[class]);
        Ok(())
    }

    fn facing(&mut self, case: &FacingCase) -> Result<(), String> {
        let (name, two, centre, aim, want) = *case;
        let rules = self.rules(two)?;
        let zone = bits(&[rules.aim_dead_zone]);
        let asked = format!(
            "facing - {name} {zone} {} {} {} {} {}",
            bits(&centre),
            bits(&GIVEN),
            aim.x,
            aim.y,
            aim.z
        );
        let facing = self.answers.facing(rules, centre, GIVEN, aim);
        let (word, class) = match facing.map(f32::to_bits) == GIVEN.map(f32::to_bits) {
            true => ("kept", "facing-kept"),
            false => ("turned", "facing-turned"),
        };
        let answer = format!("{word} {}", bits(&facing));
        self.line(&asked, &answer, &answer, want, &[class]);
        Ok(())
    }

    fn shot(&mut self, case: &ShotCase) -> Result<(), String> {
        let (name, world, two, feet, facing, aim, reach, want) = *case;
        let (world, rules) = (self.world(world)?, self.rules(two)?);
        let asked = format!(
            "shot {} {name} {} {} {} {} {} {} {}",
            world.name,
            bits(&[rules.gun_height, rules.aim_dead_zone]),
            bits(&feet),
            bits(&facing),
            aim.x,
            aim.y,
            aim.z,
            bits(&[reach])
        );
        let Some(path) = self
            .answers
            .shot(&world.world, rules, v(feet), facing, aim, reach)
        else {
            self.line(&asked, "none", "none", want, &["shot-none"]);
            return Ok(());
        };
        let (case, case_class) = match path.aim_case {
            AimCase::Keep => ("keep", "shot-keep"),
            AimCase::Floor => ("floor", "shot-floor"),
            AimCase::Shape => ("shape", "shot-shape"),
        };
        let (stop, by, stop_class) = match path.stop {
            ShotStop::Shape(index) => {
                let id = world.ids.get(index as usize).map_or("?", String::as_str);
                (format!("shape {index}"), id, "stop-shape")
            }
            ShotStop::Floor => ("floor -".to_owned(), "floor", "stop-floor"),
            ShotStop::Reach => ("reach -".to_owned(), "reach", "stop-reach"),
            // The sights' cases cast the static world alone: no body stands in them yet (the aim meets bodies in the
            // dummy's third step, with cases of its own).
            ShotStop::Soldier(slot) => (format!("soldier {slot}"), "soldier", "stop-soldier"),
        };
        let (short, short_class) = if path.short {
            ("short", "short")
        } else {
            ("whole", "")
        };
        let t = bits(&[path.t]);
        let answer = format!(
            "{case} {} {} {t} {stop} {} {} {short}",
            bits(&path.start.to_array()),
            bits(&path.direction.to_array()),
            bits(&path.aim_m.to_array()),
            bits(&path.stop_m.to_array())
        );
        self.line(
            &asked,
            &answer,
            &format!("{case}/{by}/{short} {t}"),
            want,
            &[case_class, stop_class, short_class],
        );
        Ok(())
    }

    /// The seeded cases on the test scene: `count` cursor rays of world_proofs' six kinds, then `count` shots from
    /// feet on the centimetre grid (on the ground, a step, a platform or anywhere up to 15 m), facing one of the
    /// sixteen headings, with no aim, an aim within 35 cm of him, or the aim of a drawn cursor ray, a reach of 0,
    /// 50, 400 or 1,000 m or one past the cast's own, and his rules, one time in ten without the close aim. Then
    /// `count` facings from a centre anywhere on the scene's floor, on a grid of 10 micrometres (where he is drawn,
    /// between two ticks, is on no centimetre), to an aim within 30 m of him across the map, one time in five
    /// within 35 cm, with the same rules: the named facings stand at whole centres, where the rule's differences are
    /// exact and a step of it could be taken out unseen.
    fn seeded(&mut self, count: u32) -> Result<(), String> {
        let scene = self.world("scene")?;
        let mut rng = Rng::new(SEED, 100);
        for number in 0..count {
            let (_, origin, direction) = ray(&mut rng, &scene.world, SCENE_BOX);
            let name = format!("seed-ray-{number:04}");
            self.ray(&(&name, "scene", origin.to_array(), direction.to_array(), ""))?;
        }
        let mut rng = Rng::new(SEED, 101);
        for number in 0..count {
            let [x, z] = [0, 2].map(|axis| rng.between(SCENE_BOX[0][axis], SCENE_BOX[1][axis]));
            let y = match rng.between(0, 8) {
                0 => 0.55,
                1 => 1.5,
                2 => rng.between(0, 1_500) as f32 / 100.0,
                _ => 0.0,
            };
            let [run_x, run_z] = HEADINGS[rng.between(0, 16) as usize].map(f32::from);
            let length = (run_x * run_x + run_z * run_z).sqrt();
            let aim = match rng.between(0, 20) {
                0..=2 => AimCm::NONE,
                3..=5 => cm(
                    (x + rng.between(-35, 36)) as i16,
                    0,
                    (z + rng.between(-35, 36)) as i16,
                ),
                _ => {
                    let (_, origin, direction) = ray(&mut rng, &scene.world, SCENE_BOX);
                    aim::aim_point(&scene.world, &Bodies::NONE, origin, direction)
                        .map_or(AimCm::NONE, |(aim, _)| aim)
                }
            };
            let reach = [0.0, 50.0, 400.0, 1_000.0, 2_097_152.0][rng.between(0, 5) as usize];
            let two = if rng.between(0, 10) == 0 { NEAR } else { HIS };
            let (feet, facing) = (
                [x as f32 / 100.0, y, z as f32 / 100.0],
                [run_x / length, run_z / length],
            );
            let name = format!("seed-shot-{number:04}");
            self.shot(&(&name, "scene", two, feet, facing, aim, reach, ""))?;
        }
        // Their own draws, after the shots', so that every line before them stays as it was.
        let mut rng = Rng::new(SEED, 102);
        for number in 0..count {
            let [x, z] = [0, 2]
                .map(|axis| rng.between(SCENE_BOX[0][axis] * 1_000, SCENE_BOX[1][axis] * 1_000));
            let centre = [x as f32 / 100_000.0, z as f32 / 100_000.0];
            let span = if rng.between(0, 5) == 0 { 35 } else { 3_000 };
            let aim = cm(
                (x / 1_000 + rng.between(-span, span + 1)) as i16,
                0,
                (z / 1_000 + rng.between(-span, span + 1)) as i16,
            );
            let two = if rng.between(0, 10) == 0 { NEAR } else { HIS };
            let name = format!("seed-facing-{number:04}");
            self.facing(&(&name, two, centre, aim, ""))?;
        }
        Ok(())
    }
}

const fn v(at: [f32; 3]) -> V3 {
    V3::new(at[0], at[1], at[2])
}

fn write(answers: &impl Answers, seeded: u32) -> Result<String, String> {
    let worlds = worlds()?;
    let rules = TWOS
        .into_iter()
        .map(rules)
        .collect::<Result<Vec<Rules>, String>>()?;
    let mut text = format!(
        "{FIRST_LINE}\nconstants aim-reach-m {} ray-reach {} facing-near {} hold {} aim-reach-cm {AIM_REACH_CM} \
         aim-height-max-cm {AIM_HEIGHT_MAX_CM}\n",
        bits(&[AIM_REACH_M]),
        bits(&[RAY_REACH]),
        bits(&[FACING_NEAR]),
        bits(&[HOLD])
    );
    for world in &worlds {
        told(world, &mut text);
    }
    let mut vector = Vector {
        answers,
        worlds: &worlds,
        rules: &rules,
        text,
        classes: [0; CLASSES.len()],
    };
    for case in &CASTS {
        vector.cast(case)?;
    }
    // The cast's three special paths, each ray with its twin one float away (world_proofs' `PATHS`).
    for path in &PATHS {
        let world = if path.path == SpecialPath::RampOverflow {
            "path-ramp"
        } else {
            "path-box"
        };
        let twin = format!("{}-twin", path.name);
        for (name, cast, want) in [
            (path.name, path.ray, "none"),
            (twin.as_str(), path.twin, "p"),
        ] {
            vector.cast(&(name, world, cast.origin, cast.direction, cast.limit, want))?;
        }
    }
    for case in &RAYS {
        vector.ray(case)?;
    }
    for case in &FLOORS {
        vector.floor(case)?;
    }
    for case in &FACINGS {
        vector.facing(case)?;
    }
    for case in &SHOTS {
        vector.shot(case)?;
    }
    vector.seeded(seeded)?;
    let counts: Vec<String> = CLASSES
        .iter()
        .zip(vector.classes)
        .map(|(class, count)| format!("{class} {count}"))
        .collect();
    let _ = writeln!(vector.text, "counts {}", counts.join(" "));
    Ok(vector.text)
}

/// The text as `answers` makes it, with `seeded` rays and as many shots after the named cases; one broken line
/// when a world or a rule set cannot be made at all.
#[must_use]
pub fn written(answers: &impl Answers, seeded: u32) -> String {
    write(answers, seeded).unwrap_or_else(|why| format!("broken: {why}\n"))
}

/// The text as this build's simulation makes it: what `vectors/sights-cases.txt` holds.
#[must_use]
pub fn made() -> String {
    written(&Simulation, SEEDED)
}

/// Holds this build against the committed text: empty when they are the same, and the first line that differs,
/// from both sides, when they are not.
#[must_use]
pub fn check(expected: &str) -> String {
    differs(&made(), expected)
}
