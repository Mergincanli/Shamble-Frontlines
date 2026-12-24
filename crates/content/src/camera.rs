//! The camera table: where the follow camera stands and how it frames the soldier (`content/camera/<id>.json`).
//!
//! Its fields carry the names and units of Mustafa's Testlines Export (its groups `camera`, `camera_framing` and
//! `mouse`), so the check between the two is plain equality. The two last-named groups' turn numbers joined with the
//! camera's turn by the mouse (version 2; his TURN-NOW (a) of 2026-11-30): a field with no reader is no field. The
//! sights camera joined in version 3 (change-set 4d): from his Export's group `aim_down_sights` its four numbers and
//! its word `ads_camera`, what the camera does while he aims. Two fields are not from his Export, numbers his sandbox
//! keeps in its code (his NO-SOURCE (b), 2026-11-28: "not from his Export"): `look_height_m` and `ads_view_margin`.
//! The ranges are his sandbox's slider limits, so a panel built from the schema offers what his sandbox offers; they
//! are no tuning. The four sights sliders' ends (SIGHT-ENDS, 2026-12-02) are his Advisor's read of his sandbox's panel
//! and then his own drag of each, fully left and fully right, the same ends both times: "Flatten: no flatter than" 5
//! to 89 degrees, "Slide: reach at the screen edge" 0 to 40 m, "Dead zone while aiming" 0 to 1, "Camera eases into
//! aiming at" 1 to 30 per second.
//! The view margin is no slider of his: a share of the screen's half, so its range is the whole of that, 0 to 1.
//! The simulation reads none of this: the camera is the page's.

use crate::error::{Echo, Error, Kind};
use crate::json::Node;
use crate::read::{Field, Object, Range};

/// The `format` of a camera file, and its `version`: the one version the typed read takes (an older file is migrated
/// before it, ADR 0005's CD-4).
pub const FORMAT: &str = "shamble-camera";
pub const VERSION: u32 = 3;

/// The word `angle_override_deg` holds when nothing overrides the view's angle: it then follows from the height, the
/// distance and the look-ahead.
pub const AUTO: &str = "auto";

/// The field that says what the camera does while he aims, and the three words it takes, in [`AdsCamera`]'s order:
/// the old game's own three (`legacy/shamble-game.js`, its "ADS camera reaction") and his sandbox's three choices
/// ("Flatten", "Slide", "Still"). `"pitch"`: the camera stays and the view tips flatter, toward the cursor. `"pan"`:
/// the camera and its look point slide toward the cursor. `"off"`: neither.
pub const ADS_CAMERA: &str = "ads_camera";
pub const ADS_CAMERAS: [&str; 3] = ["pitch", "pan", "off"];

/// The angle override as a number: his sandbox's slider, which keeps a level view (0) and a view straight down (90)
/// out, so the look point it gives is always a finite way ahead of the camera.
pub const ANGLE_OVERRIDE: Field = Field {
    name: "angle_override_deg",
    unit: "deg",
    range: Range::closed(10.0, 89.0),
};

/// The number fields, in the order of [`Camera`]'s own (the angle override, a word or a number, and the sights' word
/// are read beside them). `look_height_m` stays under the lowest `height_m`: the camera is always above the point it
/// looks at. The last five are the sights camera's: the first four of them his sliders, each with its two ends as his
/// Advisor read them and he then dragged them on 2026-12-02 (the header says which), and `ads_view_margin`, his
/// sandbox's 0.92 (its `src/camera.ts`, line 10), how much of the screen's half his feet and his head stay inside.
#[rustfmt::skip]
pub const FIELDS: [Field; 27] = [
    Field { name: "height_m", unit: "m", range: Range::closed(2.0, 120.0) },
    Field { name: "distance_m", unit: "m", range: Range::closed(0.0, 150.0) },
    Field { name: "turn_deg", unit: "deg", range: Range::closed(-180.0, 180.0) },
    Field { name: "lens_vertical_fov_deg", unit: "deg", range: Range::closed(5.0, 90.0) },
    Field { name: "camera_follow_rate_per_s", unit: "1/s", range: Range::closed(0.5, 40.0) },
    Field { name: "look_follow_rate_per_s", unit: "1/s", range: Range::closed(0.5, 40.0) },
    Field { name: "dead_zone_x", unit: "share", range: Range::closed(0.0, 0.95) },
    Field { name: "dead_zone_y", unit: "share", range: Range::closed(0.0, 0.95) },
    Field { name: "edge_push_rate_per_s", unit: "1/s", range: Range::closed(0.5, 40.0) },
    Field { name: "look_ahead_base_m", unit: "m", range: Range::closed(0.0, 20.0) },
    Field { name: "look_ahead_min_m", unit: "m", range: Range::closed(-10.0, 20.0) },
    Field { name: "look_ahead_max_m", unit: "m", range: Range::closed(0.0, 30.0) },
    Field { name: "look_ahead_gain", unit: "times", range: Range::closed(0.0, 2.0) },
    Field { name: "look_forward_range_m", unit: "m", range: Range::closed(0.0, 60.0) },
    Field { name: "look_back_range_m", unit: "m", range: Range::closed(0.0, 60.0) },
    Field { name: "look_side_max_m", unit: "m", range: Range::closed(0.0, 20.0) },
    Field { name: "camera_shift_forward_m", unit: "m", range: Range::closed(0.0, 10.0) },
    Field { name: "camera_shift_back_m", unit: "m", range: Range::closed(0.0, 10.0) },
    Field { name: "camera_shift_side_m", unit: "m", range: Range::closed(0.0, 10.0) },
    Field { name: "turn_follow_rate_per_s", unit: "1/s", range: Range::closed(1.0, 60.0) },
    Field { name: "camera_turn_rad_per_px", unit: "rad/px", range: Range::closed(0.0005, 0.03) },
    Field { name: "look_height_m", unit: "m", range: Range::closed(0.0, 1.9) },
    Field { name: "ads_flatten_floor_deg", unit: "deg", range: Range::closed(5.0, 89.0) },
    Field { name: "ads_slide_reach_m", unit: "m", range: Range::closed(0.0, 40.0) },
    Field { name: "ads_dead_zone_scale", unit: "times", range: Range::closed(0.0, 1.0) },
    Field { name: "ads_camera_ease_per_s", unit: "1/s", range: Range::closed(1.0, 30.0) },
    Field { name: "ads_view_margin", unit: "share", range: Range::closed(0.0, 1.0) },
];

/// The most presets a camera table holds.
pub const MAX_PRESETS: u32 = 8;
/// The numbers a preset sets, by their rows in [`FIELDS`]: the camera's place, its turn and its lens (the first
/// four), and the sights' slide reach. The sights' word ([`ADS_CAMERA`]) is read beside them.
pub const PRESET_FIELDS: [usize; 5] = [0, 1, 2, 3, 23];

/// The fields a preset sets, in the order of [`FIELDS`], which is the order of [`PRESET_FIELDS`] (it ascends).
pub fn preset_fields() -> impl Iterator<Item = &'static Field> {
    FIELDS
        .iter()
        .enumerate()
        .filter(|(row, _)| PRESET_FIELDS.contains(row))
        .map(|(_, field)| field)
}

/// A preset: a named set of the camera's place, turn and lens and of what the camera does while he aims, which the
/// tuning panel applies in one step. It leaves every other number of the table as it is. Each number is held to its
/// field's own range, and the word to the table's own three.
#[derive(Debug, Clone, PartialEq)]
#[cfg_attr(test, derive(ts_rs::TS))]
pub struct Preset {
    pub id: String,
    pub height_m: f64,
    pub distance_m: f64,
    pub turn_deg: f64,
    pub lens_vertical_fov_deg: f64,
    pub ads_slide_reach_m: f64,
    #[cfg_attr(test, ts(type = "\"pitch\" | \"pan\" | \"off\""))]
    pub ads_camera: AdsCamera,
}

/// The view's angle: left to follow from the camera's place (`"auto"`), or held at a number of degrees.
#[derive(Debug, Clone, Copy, PartialEq)]
pub enum AngleOverride {
    Auto,
    Degrees(f64),
}

/// What the camera does while he aims, in the order of [`ADS_CAMERAS`].
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum AdsCamera {
    Pitch,
    Pan,
    Off,
}

/// The sights' word of an object: one of [`ADS_CAMERAS`], and no other text.
fn ads_camera(object: &mut Object<'_>) -> Result<AdsCamera, Error> {
    // `one_of` gives a place in the list of three.
    Ok(
        match object.one_of(ADS_CAMERA, &ADS_CAMERAS, "pitch, pan or off")? {
            0 => AdsCamera::Pitch,
            1 => AdsCamera::Pan,
            _ => AdsCamera::Off,
        },
    )
}

/// One camera table, read and checked.
#[derive(Debug, Clone, PartialEq)]
#[cfg_attr(test, derive(ts_rs::TS))]
pub struct Camera {
    pub id: String,
    pub height_m: f64,
    pub distance_m: f64,
    #[cfg_attr(test, ts(type = "\"auto\" | number"))]
    pub angle_override_deg: AngleOverride,
    pub turn_deg: f64,
    pub lens_vertical_fov_deg: f64,
    pub camera_follow_rate_per_s: f64,
    pub look_follow_rate_per_s: f64,
    pub dead_zone_x: f64,
    pub dead_zone_y: f64,
    pub edge_push_rate_per_s: f64,
    pub look_ahead_base_m: f64,
    pub look_ahead_min_m: f64,
    pub look_ahead_max_m: f64,
    pub look_ahead_gain: f64,
    pub look_forward_range_m: f64,
    pub look_back_range_m: f64,
    pub look_side_max_m: f64,
    pub camera_shift_forward_m: f64,
    pub camera_shift_back_m: f64,
    pub camera_shift_side_m: f64,
    pub turn_follow_rate_per_s: f64,
    pub camera_turn_rad_per_px: f64,
    pub look_height_m: f64,
    pub ads_flatten_floor_deg: f64,
    pub ads_slide_reach_m: f64,
    pub ads_dead_zone_scale: f64,
    pub ads_camera_ease_per_s: f64,
    pub ads_view_margin: f64,
    #[cfg_attr(test, ts(type = "\"pitch\" | \"pan\" | \"off\""))]
    pub ads_camera: AdsCamera,
    pub presets: Vec<Preset>,
}

/// Reads a camera file's tree: its header, each field inside its range, and no key beyond them.
pub fn read(top: &Node) -> Result<Camera, Error> {
    let mut object = Object::of(top, "")?;
    let id = object.header(FORMAT, VERSION)?.to_owned();
    let listed = "\"auto\" (or a number of degrees)";
    let angle_override_deg = match object.number_or_word(&ANGLE_OVERRIDE, AUTO, listed)? {
        None => AngleOverride::Auto,
        Some(degrees) => AngleOverride::Degrees(degrees),
    };
    let mut values = [0.0; FIELDS.len()];
    for (value, field) in values.iter_mut().zip(&FIELDS) {
        *value = object.number(field)?;
    }
    let ads_camera = ads_camera(&mut object)?;
    let presets = presets(&mut object)?;
    object.finish()?;
    let [
        height_m,
        distance_m,
        turn_deg,
        lens_vertical_fov_deg,
        camera_follow_rate_per_s,
        look_follow_rate_per_s,
        dead_zone_x,
        dead_zone_y,
        edge_push_rate_per_s,
        look_ahead_base_m,
        look_ahead_min_m,
        look_ahead_max_m,
        look_ahead_gain,
        look_forward_range_m,
        look_back_range_m,
        look_side_max_m,
        camera_shift_forward_m,
        camera_shift_back_m,
        camera_shift_side_m,
        turn_follow_rate_per_s,
        camera_turn_rad_per_px,
        look_height_m,
        ads_flatten_floor_deg,
        ads_slide_reach_m,
        ads_dead_zone_scale,
        ads_camera_ease_per_s,
        ads_view_margin,
    ] = values;
    Ok(Camera {
        id,
        height_m,
        distance_m,
        angle_override_deg,
        turn_deg,
        lens_vertical_fov_deg,
        camera_follow_rate_per_s,
        look_follow_rate_per_s,
        dead_zone_x,
        dead_zone_y,
        edge_push_rate_per_s,
        look_ahead_base_m,
        look_ahead_min_m,
        look_ahead_max_m,
        look_ahead_gain,
        look_forward_range_m,
        look_back_range_m,
        look_side_max_m,
        camera_shift_forward_m,
        camera_shift_back_m,
        camera_shift_side_m,
        turn_follow_rate_per_s,
        camera_turn_rad_per_px,
        look_height_m,
        ads_flatten_floor_deg,
        ads_slide_reach_m,
        ads_dead_zone_scale,
        ads_camera_ease_per_s,
        ads_view_margin,
        ads_camera,
        presets,
    })
}

/// The table's presets: at most `MAX_PRESETS`, each with its id, its five numbers and its word and no key beyond
/// them, each id once (the later of two equal ones is named).
fn presets(object: &mut Object<'_>) -> Result<Vec<Preset>, Error> {
    let (items, path) = object.array("presets", MAX_PRESETS)?;
    let mut presets: Vec<Preset> = Vec::new();
    for (at, item) in items.iter().enumerate() {
        let mut entry = Object::of(item, &format!("{path}[{at}]"))?;
        let id = entry.id("id")?.to_owned();
        let mut values = [0.0; PRESET_FIELDS.len()];
        for (value, field) in values.iter_mut().zip(preset_fields()) {
            *value = entry.number(field)?;
        }
        let ads_camera = ads_camera(&mut entry)?;
        entry.finish()?;
        if presets.iter().any(|preset| preset.id == id) {
            let kind = Kind::DuplicateId {
                id: Echo::of(id.as_bytes()),
            };
            return Err(Error::at(0, 0, &format!("{path}[{at}].id"), kind));
        }
        let [
            height_m,
            distance_m,
            turn_deg,
            lens_vertical_fov_deg,
            ads_slide_reach_m,
        ] = values;
        presets.push(Preset {
            id,
            height_m,
            distance_m,
            turn_deg,
            lens_vertical_fov_deg,
            ads_slide_reach_m,
            ads_camera,
        });
    }
    Ok(presets)
}

/// A valid camera file's text with made-up values, for this crate's tests and the page's (never a content file: no
/// value of the game rests on it). Every field acts at these values: the look-ahead's base lies between its ends,
/// no shift is zero, and the two turn numbers are not his.
#[doc(hidden)]
pub const TEST_TEXT: &str = "{\n  \"ads_camera\": \"pitch\",\n  \"ads_camera_ease_per_s\": 8,\n  \"ads_dead_zone_scale\": 0.6,\n  \"ads_flatten_floor_deg\": 15,\n  \"ads_slide_reach_m\": 7.5,\n  \"ads_view_margin\": 0.85,\n  \"angle_override_deg\": \"auto\",\n  \"camera_follow_rate_per_s\": 6,\n  \"camera_shift_back_m\": 1.5,\n  \"camera_shift_forward_m\": 2,\n  \"camera_shift_side_m\": 1,\n  \"camera_turn_rad_per_px\": 0.004,\n  \"dead_zone_x\": 0.5,\n  \"dead_zone_y\": 0.4,\n  \"distance_m\": 30,\n  \"edge_push_rate_per_s\": 4,\n  \"format\": \"shamble-camera\",\n  \"height_m\": 20,\n  \"id\": \"test-camera\",\n  \"lens_vertical_fov_deg\": 20,\n  \"look_ahead_base_m\": 5,\n  \"look_ahead_gain\": 0.5,\n  \"look_ahead_max_m\": 12,\n  \"look_ahead_min_m\": 1,\n  \"look_back_range_m\": 6,\n  \"look_follow_rate_per_s\": 12,\n  \"look_forward_range_m\": 10,\n  \"look_height_m\": 1.25,\n  \"look_side_max_m\": 3,\n  \"presets\": [\n    {\n      \"ads_camera\": \"pan\",\n      \"ads_slide_reach_m\": 16,\n      \"distance_m\": 16,\n      \"height_m\": 24,\n      \"id\": \"near\",\n      \"lens_vertical_fov_deg\": 52,\n      \"turn_deg\": 0\n    },\n    {\n      \"ads_camera\": \"off\",\n      \"ads_slide_reach_m\": 11.5,\n      \"distance_m\": 65.5,\n      \"height_m\": 41.5,\n      \"id\": \"far-off\",\n      \"lens_vertical_fov_deg\": 12,\n      \"turn_deg\": 45\n    }\n  ],\n  \"turn_deg\": 30,\n  \"turn_follow_rate_per_s\": 9,\n  \"version\": 3\n}\n";

#[cfg(test)]
mod tests {
    use super::*;
    use crate::json::{Value, parse};

    /// The cases the loader's read and the page's (`readCamera`, content.ts) are both held to: a text to find once
    /// in `base` and what to put there, and whether each reader takes the file. The page's test reads this file too.
    const CASES: &str = include_str!("camera_cases.json");

    fn member<'a>(node: &'a Node, key: &str) -> &'a Node {
        let Value::Object(members) = &node.value else {
            panic!("no object where {key} is looked for");
        };
        &members
            .iter()
            .find(|member| member.key == key)
            .unwrap_or_else(|| panic!("no {key}"))
            .node
    }

    fn text_of<'a>(node: &'a Node, key: &str) -> &'a str {
        match &member(node, key).value {
            Value::Text(text) => text,
            _ => panic!("{key} is no text"),
        }
    }

    /// Whether the loader's read takes a text: its grammar first, then the kind's fields.
    fn taken(text: &str) -> bool {
        parse(text.as_bytes()).is_ok_and(|top| read(&top).is_ok())
    }

    fn kind_of(find: &str, put: &str) -> Kind {
        let text = TEST_TEXT.replace(find, put);
        assert_ne!(text, TEST_TEXT, "{find}");
        read(&parse(text.as_bytes()).expect("valid text"))
            .expect_err("refused")
            .kind
    }

    #[test]
    fn a_camera_file_reads_field_by_field_each_value_into_its_own_member() {
        let camera = read(&parse(TEST_TEXT.as_bytes()).expect("valid text")).expect("a camera");
        assert_eq!(camera.id, "test-camera");
        assert_eq!(camera.angle_override_deg, AngleOverride::Auto);
        assert_eq!(
            [
                camera.height_m,
                camera.distance_m,
                camera.turn_deg,
                camera.lens_vertical_fov_deg,
                camera.camera_follow_rate_per_s,
                camera.look_follow_rate_per_s,
                camera.dead_zone_x,
                camera.dead_zone_y,
                camera.edge_push_rate_per_s,
                camera.look_ahead_base_m,
            ],
            [20.0, 30.0, 30.0, 20.0, 6.0, 12.0, 0.5, 0.4, 4.0, 5.0]
        );
        assert_eq!(
            [
                camera.look_ahead_min_m,
                camera.look_ahead_max_m,
                camera.look_ahead_gain,
                camera.look_forward_range_m,
                camera.look_back_range_m,
                camera.look_side_max_m,
                camera.camera_shift_forward_m,
                camera.camera_shift_back_m,
                camera.camera_shift_side_m,
                camera.look_height_m,
            ],
            [1.0, 12.0, 0.5, 10.0, 6.0, 3.0, 2.0, 1.5, 1.0, 1.25]
        );
        assert_eq!(
            [camera.turn_follow_rate_per_s, camera.camera_turn_rad_per_px],
            [9.0, 0.004]
        );
        // The sights camera's five numbers, no two alike, and its word: the first of the three.
        assert_eq!(
            [
                camera.ads_flatten_floor_deg,
                camera.ads_slide_reach_m,
                camera.ads_dead_zone_scale,
                camera.ads_camera_ease_per_s,
                camera.ads_view_margin,
            ],
            [15.0, 7.5, 0.6, 8.0, 0.85]
        );
        assert_eq!(camera.ads_camera, AdsCamera::Pitch);
        // The test text is a file as the loader takes it: in canonical form, byte for byte.
        let top = parse(TEST_TEXT.as_bytes()).expect("valid text");
        assert_eq!(crate::write::canonical(&top), TEST_TEXT);
        // The presets, each with its own five numbers and its own word, in the file's order: the table's word
        // and its slide reach are neither preset's.
        assert_eq!(
            camera.presets,
            [
                Preset {
                    id: "near".to_owned(),
                    height_m: 24.0,
                    distance_m: 16.0,
                    turn_deg: 0.0,
                    lens_vertical_fov_deg: 52.0,
                    ads_slide_reach_m: 16.0,
                    ads_camera: AdsCamera::Pan,
                },
                Preset {
                    id: "far-off".to_owned(),
                    height_m: 41.5,
                    distance_m: 65.5,
                    turn_deg: 45.0,
                    lens_vertical_fov_deg: 12.0,
                    ads_slide_reach_m: 11.5,
                    ads_camera: AdsCamera::Off,
                },
            ]
        );
        // A preset sets five fields of the table, by their own names: its numbers are held to those ranges.
        assert!(PRESET_FIELDS.is_sorted() && preset_fields().count() == PRESET_FIELDS.len());
        let names: Vec<&str> = preset_fields().map(|field| field.name).collect();
        assert_eq!(
            names,
            [
                "height_m",
                "distance_m",
                "turn_deg",
                "lens_vertical_fov_deg",
                "ads_slide_reach_m"
            ]
        );
        // Each word of the three reads as its own, in the table and in a preset.
        for (word, read_as) in
            ADS_CAMERAS
                .iter()
                .zip([AdsCamera::Pitch, AdsCamera::Pan, AdsCamera::Off])
        {
            let top = TEST_TEXT.replace(
                "  \"ads_camera\": \"pitch\"",
                &format!("  \"ads_camera\": \"{word}\""),
            );
            let camera = read(&parse(top.as_bytes()).expect("valid text")).expect("a camera");
            assert_eq!(camera.ads_camera, read_as, "{word}");
            let preset = TEST_TEXT.replace(
                "\"ads_camera\": \"off\"",
                &format!("\"ads_camera\": \"{word}\""),
            );
            let camera = read(&parse(preset.as_bytes()).expect("valid text")).expect("a camera");
            assert_eq!(camera.presets[1].ads_camera, read_as, "a preset's {word}");
            assert_eq!(camera.ads_camera, AdsCamera::Pitch);
        }
        let number = TEST_TEXT.replace("\"auto\"", "37.5");
        let camera = read(&parse(number.as_bytes()).expect("valid text")).expect("a camera");
        assert_eq!(camera.angle_override_deg, AngleOverride::Degrees(37.5));
    }

    #[test]
    fn the_shared_cases_are_taken_and_refused_as_the_list_says() {
        let list = parse(CASES.as_bytes()).expect("the list of cases parses");
        assert_eq!(
            text_of(&list, "base"),
            TEST_TEXT,
            "the cases start from the test text"
        );
        let Value::Array(cases) = &member(&list, "cases").value else {
            panic!("the cases are a list");
        };
        // How many cases have each pair of verdicts (the loader's, the page's).
        let mut seen = [[0_u32; 2]; 2];
        for case in cases {
            let name = text_of(case, "name");
            let (find, put) = (text_of(case, "find"), text_of(case, "put"));
            let text = if find.is_empty() {
                TEST_TEXT.to_owned()
            } else {
                assert_eq!(TEST_TEXT.matches(find).count(), 1, "{name}: found once");
                TEST_TEXT.replace(find, put)
            };
            let verdict = |key: &str| match text_of(case, key) {
                "takes" => true,
                "refuses" => false,
                other => panic!("{name}: {other} is no verdict"),
            };
            let (loader, page) = (verdict("loader"), verdict("page"));
            assert_eq!(taken(&text), loader, "{name}");
            seen[usize::from(loader)][usize::from(page)] += 1;
        }
        // The page reads only what the loader took, so it never refuses a file the loader takes; what the page takes
        // and the loader refuses are the loader's ranges and the id's grammar, which the page does not copy.
        assert_eq!(
            seen[1][0], 0,
            "no case the loader takes and the page refuses"
        );
        assert!(
            seen[1][1] >= 3 && seen[0][0] >= 10 && seen[0][1] >= 5,
            "{seen:?}"
        );
    }

    #[test]
    fn each_refusal_names_what_is_wrong() {
        let auto = "\"angle_override_deg\": \"auto\"";
        let listed = "\"auto\" (or a number of degrees)";
        assert_eq!(
            kind_of(auto, "\"angle_override_deg\": \"Auto\""),
            Kind::NotOneOf {
                value: Echo::of(b"Auto"),
                allowed: listed
            }
        );
        assert!(matches!(
            kind_of(auto, "\"angle_override_deg\": [45]"),
            Kind::WrongType {
                expected: "a number or a word",
                ..
            }
        ));
        for degrees in ["9.99", "89.01", "0", "90", "-45", "1e+300"] {
            assert!(
                matches!(
                    kind_of(auto, &format!("\"angle_override_deg\": {degrees}")),
                    Kind::OutOfRange { .. }
                ),
                "{degrees}"
            );
        }
        assert_eq!(
            kind_of("  \"look_height_m\": 1.25,\n", ""),
            Kind::MissingKey {
                key: "look_height_m"
            }
        );
        assert_eq!(
            kind_of(&format!("  {auto},\n"), ""),
            Kind::MissingKey {
                key: "angle_override_deg"
            }
        );
        // A name of his Export that is no field of the camera: the sights' walking speed is the movement's. It
        // stands where the file's order puts it, so the refusal is of the key and of nothing else.
        assert_eq!(
            kind_of(
                "  \"ads_view_margin\": 0.85",
                "  \"ads_speed_multiplier\": 0.55,\n  \"ads_view_margin\": 0.85"
            ),
            Kind::UnknownKey {
                key: Echo::of(b"ads_speed_multiplier")
            }
        );
        // The sights' word is one of its three, in the table and in a preset: his sandbox's own names for the
        // three are not words of the file, nor is a number.
        let listed = "pitch, pan or off";
        for (find, word) in [
            ("\"ads_camera\": \"pitch\"", "flatten"),
            ("\"ads_camera\": \"pitch\"", "Pitch"),
            ("\"ads_camera\": \"pitch\"", ""),
            ("\"ads_camera\": \"pan\"", "slide"),
            ("\"ads_camera\": \"off\"", "still"),
        ] {
            assert_eq!(
                kind_of(find, &format!("\"ads_camera\": \"{word}\"")),
                Kind::NotOneOf {
                    value: Echo::of(word.as_bytes()),
                    allowed: listed
                },
                "{word}"
            );
        }
        assert!(matches!(
            kind_of("\"ads_camera\": \"pitch\"", "\"ads_camera\": 1"),
            Kind::WrongType {
                expected: "a string",
                ..
            }
        ));
        assert_eq!(
            kind_of("  \"ads_camera\": \"pitch\",\n", ""),
            Kind::MissingKey { key: "ads_camera" }
        );
        assert_eq!(
            kind_of("      \"ads_camera\": \"pan\",\n", ""),
            Kind::MissingKey { key: "ads_camera" }
        );
        assert_eq!(
            kind_of("      \"ads_slide_reach_m\": 16,\n", ""),
            Kind::MissingKey {
                key: "ads_slide_reach_m"
            }
        );
        assert!(matches!(
            kind_of("\"ads_slide_reach_m\": 16", "\"ads_slide_reach_m\": 40.5"),
            Kind::OutOfRange { .. }
        ));
        // The two turn numbers and the sights' five, each held to its range (his sandbox's sliders, and the view
        // margin's whole share): both ends are taken, a step past each is not.
        for (line, low, high) in [
            (
                "\"turn_follow_rate_per_s\": 9",
                ["1", "60"],
                ["0.99", "60.01"],
            ),
            (
                "\"camera_turn_rad_per_px\": 0.004",
                ["0.0005", "0.03"],
                ["0.00049", "0.0301"],
            ),
            (
                "\"ads_flatten_floor_deg\": 15",
                ["5", "89"],
                ["4.99", "89.01"],
            ),
            (
                "\"ads_slide_reach_m\": 7.5",
                ["0", "40"],
                ["-0.01", "40.01"],
            ),
            (
                "\"ads_dead_zone_scale\": 0.6",
                ["0", "1"],
                ["-0.01", "1.01"],
            ),
            (
                "\"ads_camera_ease_per_s\": 8",
                ["1", "30"],
                ["0.99", "30.01"],
            ),
            ("\"ads_view_margin\": 0.85", ["0", "1"], ["-0.01", "1.01"]),
        ] {
            let name = line.split(':').next().expect("a key");
            for end in low {
                let text = TEST_TEXT.replace(line, &format!("{name}: {end}"));
                assert!(taken(&text), "{name} at {end}");
            }
            for past in high {
                assert!(
                    matches!(
                        kind_of(line, &format!("{name}: {past}")),
                        Kind::OutOfRange { .. }
                    ),
                    "{name} at {past}"
                );
            }
        }
        assert!(matches!(
            kind_of("\"look_height_m\": 1.25", "\"look_height_m\": 2"),
            Kind::OutOfRange { .. }
        ));
        assert!(matches!(
            kind_of("shamble-camera", "shamble-movement"),
            Kind::WrongFormat { .. }
        ));
        // A preset is held as the table is: its key set, its ranges, its id's grammar, and each id once.
        let near = "      \"height_m\": 24,\n      \"id\": \"near\",";
        assert!(matches!(
            kind_of(near, "      \"height_m\": 1,\n      \"id\": \"near\","),
            Kind::OutOfRange { .. }
        ));
        assert_eq!(
            kind_of(near, "      \"id\": \"near\","),
            Kind::MissingKey { key: "height_m" }
        );
        assert_eq!(
            kind_of(
                near,
                "      \"height_m\": 24,\n      \"id\": \"near\",\n      \"look_height_m\": 1,"
            ),
            Kind::UnknownKey {
                key: Echo::of(b"look_height_m")
            }
        );
        assert_eq!(
            kind_of("\"id\": \"near\"", "\"id\": \"far-off\""),
            Kind::DuplicateId {
                id: Echo::of(b"far-off")
            }
        );
        assert!(matches!(
            kind_of("\"id\": \"near\"", "\"id\": \"Near\""),
            Kind::BadId { .. }
        ));
        let one = "    {\n      \"ads_camera\": \"pan\",\n      \"ads_slide_reach_m\": 16,\n      \"distance_m\": 16,\n      \"height_m\": 24,\n      \"id\": \"near\",\n      \"lens_vertical_fov_deg\": 52,\n      \"turn_deg\": 0\n    },\n";
        let many: String = (0..9)
            .map(|at| one.replace("near", &format!("p{at}")))
            .collect();
        assert_eq!(kind_of(one, &many), Kind::TooMany { len: 10, max: 8 });
        // Every other version is refused as a version, the two before this one too: a camera file of version 1 or
        // 2 (a text copied from an earlier build's panel) is brought up to date by the Testlines tool, never read
        // here.
        for version in ["0", "1", "2", "4", "1.5", "-1"] {
            assert!(
                matches!(
                    kind_of("\"version\": 3", &format!("\"version\": {version}")),
                    Kind::WrongVersion { newest: 3, .. }
                ),
                "version {version}"
            );
        }
    }

    #[test]
    fn every_field_has_finite_bounds_and_its_own_name() {
        let all = || FIELDS.iter().chain([&ANGLE_OVERRIDE]);
        for field in all() {
            assert!(
                field.range.min.is_finite()
                    && field.range.max.is_finite()
                    && field.range.min < field.range.max,
                "{}",
                field.name
            );
            assert!(crate::json::is_key(field.name));
        }
        let mut names: Vec<&str> = all().map(|field| field.name).collect();
        names.sort_unstable();
        names.dedup();
        assert_eq!(names.len(), FIELDS.len() + 1);
        // The camera stands above the point it looks at, whatever the file holds: the look height's range ends under
        // the height's. And the override keeps a level view (0) and a view straight down (90) out.
        let range = |name: &str| {
            let found = all().find(|field| field.name == name);
            found.expect("a field of that name").range
        };
        assert!(range("look_height_m").max < range("height_m").min);
        let held = range(ANGLE_OVERRIDE.name);
        assert!(held.min > 0.0 && held.max < 90.0);
        // The sights camera's four sliders, each with its two ends (SIGHT-ENDS, 2026-12-02: his Advisor's read, then
        // his drag, the same), and each range holds his Export's value for it; the reach's holds the old game's 16
        // too, which every preset carries. The sights' floor, like the override, keeps a level view out.
        for (name, low, high, his) in [
            ("ads_flatten_floor_deg", 5.0, 89.0, 36.0),
            ("ads_slide_reach_m", 0.0, 40.0, 9.8),
            ("ads_dead_zone_scale", 0.0, 1.0, 0.45),
            ("ads_camera_ease_per_s", 1.0, 30.0, 7.0),
            ("ads_view_margin", 0.0, 1.0, 0.92),
        ] {
            assert_eq!(range(name), Range::closed(low, high), "{name}");
            assert!(range(name).holds(his), "{name} holds {his}");
        }
        assert!(range("ads_slide_reach_m").holds(16.0));
        assert!(range("ads_flatten_floor_deg").min > 0.0);
        // The word's field is no number's name, and its three words are three.
        assert!(all().all(|field| field.name != ADS_CAMERA) && crate::json::is_key(ADS_CAMERA));
        assert_eq!(ADS_CAMERAS, ["pitch", "pan", "off"]);
        let last = preset_fields().last().map(|field| field.name);
        assert_eq!(last, Some("ads_slide_reach_m"));
    }
}
