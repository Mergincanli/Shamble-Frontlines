//! The movement table: how a soldier walks, sprints, jumps and tires (`content/movement/<id>.json`).
//!
//! Its fields carry the names and units of Mustafa's Testlines Export, so the check between the two is plain
//! equality (the values come from his Export and from nothing else: his point 8, 2026-11-25). Since version 2, twelve
//! fields hold numbers his sandbox keeps in its code and not in its Export, each a row of the hand-over table that
//! names its place in his sandbox (his NO-SOURCE (b), 2026-11-28: "not from his Export"), and one more comes from his
//! Export's measured block (`body_height_m`). Since version 3 one more comes from his Export's block of the numbers
//! its code keeps (`gun_height_m`), and `pull_done_under_m` is above 0 (at 0 the pull never ends). Since version 4 a
//! second comes from that block (`aim_dead_zone_m`). Since version 5 five more come from his Export, a dummy's (the
//! dummy and the hit): its full health and how long it stays down from his `pushing` group, and from the block of the
//! numbers its code keeps (`shot_geometry`) the upright cylinder a shot hits it in and the grace a level shot is given
//! above its head and below its feet. Since version 6 one comes from his word (`slope_limit_deg`, his SLOPE-WHERE (b)),
//! and `pull_share_per_step` starts at 0.000001 (a share under about 0.00000006 never shrinks a pull). Since version 7
//! where on that cylinder a hit is a head's or the legs' stands here, and what a hit on the body and on the legs does to
//! a shot's damage: the two multipliers are the old game's (`T.bodyMult`, `T.legMult`, docs/legacy-tuning.json), the
//! two heights defaults for his veto. Since version 8 the head's multiplier is each gun's own (`crate::weapon`). The
//! ranges are wide bounds that keep a typing mistake out of the simulation; they are no tuning. The simulation works out its own constants from these once, when a match starts.

use crate::error::Error;
use crate::json::Node;
use crate::read::{Field, Object, Range};

/// The `format` of a movement file, and its `version`: the one version the typed read takes (an older file is
/// migrated before it, ADR 0005's CD-4; version 1, without the thirteen fields of version 2, version 2, without the
/// gun's height, version 3, without the close aim, version 4, without a dummy's five, version 5, without the slope
/// limit, version 6, without the parts' numbers, and version 7, with the head's multiplier, have no migration: no such
/// file exists outside the repository's history).
pub const FORMAT: &str = "shamble-movement";
pub const VERSION: u32 = 8;

/// The fields, in the order of [`Movement`]'s own. A dummy's health and its time down are above 0: the simulation
/// refuses at a match's start what its counts cannot hold (`sim::rules`). The slope limit ends below 90 degrees: every
/// rule in play is a finite number. The parts' two heights lie in order and on the cylinder: the simulation refuses them
/// else (`sim::rules`).
#[rustfmt::skip]
pub const FIELDS: [Field; 40] = [
    Field { name: "walk_speed_m_per_s", unit: "m/s", range: Range::above(0.0, 20.0) },
    Field { name: "sprint_multiplier", unit: "times", range: Range::closed(1.0, 3.0) },
    Field { name: "speed_up_time_to_90pct_s", unit: "s", range: Range::above(0.0, 5.0) },
    Field { name: "stop_time_to_10pct_s", unit: "s", range: Range::above(0.0, 5.0) },
    Field { name: "air_control_pct", unit: "%", range: Range::closed(0.0, 100.0) },
    Field { name: "body_radius_m", unit: "m", range: Range::closed(0.1, 2.0) },
    Field { name: "jump_reach_m", unit: "m", range: Range::closed(0.0, 10.0) },
    Field { name: "gravity_m_per_s2", unit: "m/s2", range: Range::above(0.0, 100.0) },
    Field { name: "step_up_m", unit: "m", range: Range::closed(0.0, 1.5) },
    Field { name: "sprint_time_from_full_s", unit: "s", range: Range::above(0.0, 60.0) },
    Field { name: "stamina_refill_time_s", unit: "s", range: Range::above(0.0, 120.0) },
    Field { name: "sprint_returns_at_pct", unit: "%", range: Range::closed(0.0, 100.0) },
    Field { name: "push_strength_per_s", unit: "1/s", range: Range::closed(0.0, 100.0) },
    Field { name: "push_radius_m", unit: "m", range: Range::closed(0.1, 2.0) },
    Field { name: "ads_speed_multiplier", unit: "times", range: Range::above(0.0, 1.0) },
    Field { name: "body_height_m", unit: "m", range: Range::closed(0.5, 4.0) },
    Field { name: "foot_radius_m", unit: "m", range: Range::closed(0.01, 2.0) },
    Field { name: "pull_share_per_step", unit: "share", range: Range::closed(0.000_001, 1.0) },
    Field { name: "pull_done_under_m", unit: "m", range: Range::above(0.0, 1.0) },
    Field { name: "pull_to_foot_pct", unit: "%", range: Range::closed(0.0, 100.0) },
    Field { name: "step_allowance_m", unit: "m", range: Range::closed(0.0, 0.1) },
    Field { name: "snap_down_m", unit: "m", range: Range::closed(0.0, 1.5) },
    Field { name: "push_height_gap_m", unit: "m", range: Range::closed(0.0, 5.0) },
    Field { name: "push_sideways_share", unit: "share", range: Range::closed(0.0, 1.0) },
    Field { name: "push_keep_going_share", unit: "share", range: Range::closed(0.0, 1.0) },
    Field { name: "push_most_m_per_step", unit: "m", range: Range::closed(0.0, 2.0) },
    Field { name: "push_head_on_gate_m_per_s", unit: "m/s", range: Range::closed(0.0, 20.0) },
    Field { name: "push_keep_going_gate_m_per_s", unit: "m/s", range: Range::closed(0.0, 20.0) },
    Field { name: "gun_height_m", unit: "m", range: Range::closed(0.1, 4.0) },
    Field { name: "aim_dead_zone_m", unit: "m", range: Range::closed(0.0, 2.0) },
    Field { name: "dummy_health", unit: "health", range: Range::above(0.0, 1000.0) },
    Field { name: "dummy_down_time_s", unit: "s", range: Range::above(0.0, 60.0) },
    Field { name: "hit_cylinder_radius_m", unit: "m", range: Range::closed(0.01, 2.0) },
    Field { name: "hit_cylinder_height_m", unit: "m", range: Range::closed(0.1, 4.0) },
    Field { name: "level_shot_height_grace_m", unit: "m", range: Range::closed(0.0, 2.0) },
    Field { name: "slope_limit_deg", unit: "deg", range: Range::closed(10.0, 89.0) },
    Field { name: "hit_head_from_m", unit: "m", range: Range::closed(0.0, 4.0) },
    Field { name: "hit_legs_to_m", unit: "m", range: Range::closed(0.0, 4.0) },
    Field { name: "body_damage_multiplier", unit: "times", range: Range::above(0.0, 10.0) },
    Field { name: "legs_damage_multiplier", unit: "times", range: Range::above(0.0, 10.0) },
];

/// One movement table, read and checked.
#[derive(Debug, Clone, PartialEq)]
#[cfg_attr(test, derive(ts_rs::TS))]
pub struct Movement {
    pub id: String,
    pub walk_speed_m_per_s: f64,
    pub sprint_multiplier: f64,
    pub speed_up_time_to_90pct_s: f64,
    pub stop_time_to_10pct_s: f64,
    pub air_control_pct: f64,
    pub body_radius_m: f64,
    pub jump_reach_m: f64,
    pub gravity_m_per_s2: f64,
    pub step_up_m: f64,
    pub sprint_time_from_full_s: f64,
    pub stamina_refill_time_s: f64,
    pub sprint_returns_at_pct: f64,
    pub push_strength_per_s: f64,
    pub push_radius_m: f64,
    pub ads_speed_multiplier: f64,
    pub body_height_m: f64,
    pub foot_radius_m: f64,
    pub pull_share_per_step: f64,
    pub pull_done_under_m: f64,
    pub pull_to_foot_pct: f64,
    pub step_allowance_m: f64,
    pub snap_down_m: f64,
    pub push_height_gap_m: f64,
    pub push_sideways_share: f64,
    pub push_keep_going_share: f64,
    pub push_most_m_per_step: f64,
    pub push_head_on_gate_m_per_s: f64,
    pub push_keep_going_gate_m_per_s: f64,
    pub gun_height_m: f64,
    pub aim_dead_zone_m: f64,
    pub dummy_health: f64,
    pub dummy_down_time_s: f64,
    pub hit_cylinder_radius_m: f64,
    pub hit_cylinder_height_m: f64,
    pub level_shot_height_grace_m: f64,
    pub slope_limit_deg: f64,
    pub hit_head_from_m: f64,
    pub hit_legs_to_m: f64,
    pub body_damage_multiplier: f64,
    pub legs_damage_multiplier: f64,
}

/// Reads a movement file's tree: its header, each field inside its range, and no key beyond them.
pub fn read(top: &Node) -> Result<Movement, Error> {
    let mut object = Object::of(top, "")?;
    let id = object.header(FORMAT, VERSION)?.to_owned();
    let mut values = [0.0; FIELDS.len()];
    for (value, field) in values.iter_mut().zip(&FIELDS) {
        *value = object.number(field)?;
    }
    object.finish()?;
    let [
        walk_speed_m_per_s,
        sprint_multiplier,
        speed_up_time_to_90pct_s,
        stop_time_to_10pct_s,
        air_control_pct,
        body_radius_m,
        jump_reach_m,
        gravity_m_per_s2,
        step_up_m,
        sprint_time_from_full_s,
        stamina_refill_time_s,
        sprint_returns_at_pct,
        push_strength_per_s,
        push_radius_m,
        ads_speed_multiplier,
        body_height_m,
        foot_radius_m,
        pull_share_per_step,
        pull_done_under_m,
        pull_to_foot_pct,
        step_allowance_m,
        snap_down_m,
        push_height_gap_m,
        push_sideways_share,
        push_keep_going_share,
        push_most_m_per_step,
        push_head_on_gate_m_per_s,
        push_keep_going_gate_m_per_s,
        gun_height_m,
        aim_dead_zone_m,
        dummy_health,
        dummy_down_time_s,
        hit_cylinder_radius_m,
        hit_cylinder_height_m,
        level_shot_height_grace_m,
        slope_limit_deg,
        hit_head_from_m,
        hit_legs_to_m,
        body_damage_multiplier,
        legs_damage_multiplier,
    ] = values;
    Ok(Movement {
        id,
        walk_speed_m_per_s,
        sprint_multiplier,
        speed_up_time_to_90pct_s,
        stop_time_to_10pct_s,
        air_control_pct,
        body_radius_m,
        jump_reach_m,
        gravity_m_per_s2,
        step_up_m,
        sprint_time_from_full_s,
        stamina_refill_time_s,
        sprint_returns_at_pct,
        push_strength_per_s,
        push_radius_m,
        ads_speed_multiplier,
        body_height_m,
        foot_radius_m,
        pull_share_per_step,
        pull_done_under_m,
        pull_to_foot_pct,
        step_allowance_m,
        snap_down_m,
        push_height_gap_m,
        push_sideways_share,
        push_keep_going_share,
        push_most_m_per_step,
        push_head_on_gate_m_per_s,
        push_keep_going_gate_m_per_s,
        gun_height_m,
        aim_dead_zone_m,
        dummy_health,
        dummy_down_time_s,
        hit_cylinder_radius_m,
        hit_cylinder_height_m,
        level_shot_height_grace_m,
        slope_limit_deg,
        hit_head_from_m,
        hit_legs_to_m,
        body_damage_multiplier,
        legs_damage_multiplier,
    })
}

/// A valid movement file's text with made-up values, for this crate's tests and the tools' (never a content file:
/// no value of the game rests on it).
#[doc(hidden)]
pub const TEST_TEXT: &str = "{\n  \"ads_speed_multiplier\": 0.5,\n  \"aim_dead_zone_m\": 0.4,\n  \"air_control_pct\": 100,\n  \"body_damage_multiplier\": 1,\n  \"body_height_m\": 1.75,\n  \"body_radius_m\": 0.5,\n  \"dummy_down_time_s\": 2.5,\n  \"dummy_health\": 150,\n  \"foot_radius_m\": 0.2,\n  \"format\": \"shamble-movement\",\n  \"gravity_m_per_s2\": 20,\n  \"gun_height_m\": 0.9,\n  \"hit_cylinder_height_m\": 1.7,\n  \"hit_cylinder_radius_m\": 0.35,\n  \"hit_head_from_m\": 1.5,\n  \"hit_legs_to_m\": 0.5,\n  \"id\": \"test-soldier\",\n  \"jump_reach_m\": 3,\n  \"legs_damage_multiplier\": 0.5,\n  \"level_shot_height_grace_m\": 0.45,\n  \"pull_done_under_m\": 0.05,\n  \"pull_share_per_step\": 0.25,\n  \"pull_to_foot_pct\": 80,\n  \"push_head_on_gate_m_per_s\": 0.3,\n  \"push_height_gap_m\": 0.75,\n  \"push_keep_going_gate_m_per_s\": 0.15,\n  \"push_keep_going_share\": 0.4,\n  \"push_most_m_per_step\": 0.2,\n  \"push_radius_m\": 0.5,\n  \"push_sideways_share\": 0.6,\n  \"push_strength_per_s\": 10,\n  \"slope_limit_deg\": 50,\n  \"snap_down_m\": 0.25,\n  \"speed_up_time_to_90pct_s\": 0.25,\n  \"sprint_multiplier\": 1.5,\n  \"sprint_returns_at_pct\": 25,\n  \"sprint_time_from_full_s\": 8,\n  \"stamina_refill_time_s\": 4,\n  \"step_allowance_m\": 0.01,\n  \"step_up_m\": 0.5,\n  \"stop_time_to_10pct_s\": 0.25,\n  \"version\": 8,\n  \"walk_speed_m_per_s\": 6\n}\n";

#[cfg(test)]
mod tests {
    use super::*;
    use crate::error::Kind;
    use crate::json::parse;

    #[test]
    fn a_movement_file_reads_field_by_field() {
        let movement =
            read(&parse(TEST_TEXT.as_bytes()).expect("valid text")).expect("a movement table");
        assert_eq!(movement.id, "test-soldier");
        assert_eq!(
            (
                movement.walk_speed_m_per_s,
                movement.sprint_multiplier,
                movement.ads_speed_multiplier
            ),
            (6.0, 1.5, 0.5)
        );
        assert_eq!(
            (
                movement.jump_reach_m,
                movement.gravity_m_per_s2,
                movement.step_up_m
            ),
            (3.0, 20.0, 0.5)
        );
    }

    #[test]
    fn a_key_beyond_the_fields_a_missing_one_and_a_value_out_of_range_are_refused() {
        let kind = |text: &str| {
            read(&parse(text.as_bytes()).expect("valid text"))
                .expect_err("refused")
                .kind
        };
        assert!(matches!(
            kind(&TEST_TEXT.replace("\"version\": 8", "\"version\": 8,\n  \"vigour\": 2")),
            Kind::UnknownKey { .. }
        ));
        // What a hit on a head does is each gun's own since version 8: here it is a key like any other unknown one.
        let head = "  \"head_damage_multiplier\": 3,\n  \"hit_head_from_m\"";
        assert!(matches!(
            kind(&TEST_TEXT.replace("  \"hit_head_from_m\"", head)),
            Kind::UnknownKey { .. }
        ));
        assert_eq!(
            kind(&TEST_TEXT.replace("  \"step_up_m\": 0.5,\n", "")),
            Kind::MissingKey { key: "step_up_m" }
        );
        assert!(matches!(
            kind(&TEST_TEXT.replace("\"step_up_m\": 0.5", "\"step_up_m\": 1.6")),
            Kind::OutOfRange { .. }
        ));
        assert!(matches!(
            kind(&TEST_TEXT.replace("\"walk_speed_m_per_s\": 6", "\"walk_speed_m_per_s\": 0")),
            Kind::OutOfRange { .. }
        ));
        assert!(matches!(
            kind(&TEST_TEXT.replace("shamble-movement", "shamble-map")),
            Kind::WrongFormat { .. }
        ));
    }

    /// The typed read takes version 8 and no other (the advisor agent's VERSION-RULE ruling, 2026-11-28): version 7 has
    /// the head's multiplier too, version 6 lacks the parts' numbers, version 5 the slope limit as well, version 4 a dummy's five too, version 3 the close aim,
    /// version 2 the gun's height (and took a pull done under 0 m), version 1 thirteen fields more, and none has a
    /// migration, so each is refused as a version, not read as 8.
    #[test]
    fn version_8_is_read_and_every_other_version_is_refused_as_a_version() {
        let kind = |version: &str| {
            let text = TEST_TEXT.replace("\"version\": 8", &format!("\"version\": {version}"));
            assert_ne!(text, TEST_TEXT, "version {version}");
            read(&parse(text.as_bytes()).expect("valid text"))
                .expect_err("refused")
                .kind
        };
        assert!(read(&parse(TEST_TEXT.as_bytes()).expect("valid text")).is_ok());
        for version in ["1", "2", "3", "4", "5", "6", "7", "9", "0", "1.5", "-1"] {
            assert!(
                matches!(kind(version), Kind::WrongVersion { newest: 8, .. }),
                "version {version}"
            );
        }
    }

    /// The parts' four: each lands in its own member; each is taken at both ends of its range and
    /// refused past them by its own name (a multiplier must be above 0); and a file without one is refused by the
    /// key's name.
    #[test]
    fn the_parts_four_read_inside_their_ranges_and_each_is_missed_by_its_name() {
        let with = |find: &str, put: &str| {
            assert_eq!(TEST_TEXT.matches(find).count(), 1, "{find}");
            read(&parse(TEST_TEXT.replace(find, put).as_bytes()).expect("valid text"))
        };
        let table =
            read(&parse(TEST_TEXT.as_bytes()).expect("valid text")).expect("a movement table");
        assert_eq!(
            [
                table.hit_head_from_m,
                table.hit_legs_to_m,
                table.body_damage_multiplier,
                table.legs_damage_multiplier,
            ],
            [1.5, 0.5, 1.0, 0.5]
        );
        let height = [("0", true), ("4", true), ("-0.01", false), ("4.01", false)];
        let times = [("1e-9", true), ("10", true), ("0", false), ("10.01", false)];
        for (name, written, puts) in [
            ("hit_head_from_m", "1.5", height),
            ("hit_legs_to_m", "0.5", height),
            ("body_damage_multiplier", "1", times),
            ("legs_damage_multiplier", "0.5", times),
        ] {
            for (put, taken) in puts {
                let got = with(
                    &format!("\"{name}\": {written},"),
                    &format!("\"{name}\": {put},"),
                );
                assert_eq!(got.is_ok(), taken, "{name} at {put}");
                if let Err(error) = got {
                    assert!(
                        matches!(error.kind, Kind::OutOfRange { .. }),
                        "{name} at {put}"
                    );
                    assert_eq!(error.path, name);
                }
            }
            let missing = with(&format!("  \"{name}\": {written},\n"), "")
                .expect_err("a part's number missing");
            assert_eq!(missing.kind, Kind::MissingKey { key: name });
        }
    }

    /// Version 6's own: the slope limit lands in its own member, inside 10 to 89 degrees with both ends taken and the
    /// next number past each refused by its name (at 90 its tangent would be no finite number), a file without it is
    /// refused by the key's name; and the pull's share starts at 0.000001, that end taken and the next below refused.
    #[test]
    fn the_slope_limit_and_the_pull_s_share_read_inside_their_ranges() {
        let with = |find: &str, put: &str| {
            assert_eq!(TEST_TEXT.matches(find).count(), 1, "{find}");
            read(&parse(TEST_TEXT.replace(find, put).as_bytes()).expect("valid text"))
        };
        let table =
            read(&parse(TEST_TEXT.as_bytes()).expect("valid text")).expect("a movement table");
        assert_eq!(table.slope_limit_deg, 50.0);
        #[rustfmt::skip]
        let cases = [
            ("slope_limit_deg", "50", [(10.0, true), (89.0, true), (10.0_f64.next_down(), false), (89.0_f64.next_up(), false)]),
            ("pull_share_per_step", "0.25", [(0.000_001, true), (1.0, true), (0.000_001_f64.next_down(), false), (1.0_f64.next_up(), false)]),
        ];
        for (name, written, puts) in cases {
            for (put, taken) in puts {
                let put = crate::number::number_text(put);
                let got = with(
                    &format!("\"{name}\": {written}"),
                    &format!("\"{name}\": {put}"),
                );
                assert_eq!(got.is_ok(), taken, "{name} at {put}");
                if let Err(error) = got {
                    assert!(matches!(error.kind, Kind::OutOfRange { .. }), "{put}");
                    assert_eq!(error.path, name);
                }
            }
        }
        let missing = with("  \"slope_limit_deg\": 50,\n", "").expect_err("no slope limit");
        assert_eq!(
            missing.kind,
            Kind::MissingKey {
                key: "slope_limit_deg"
            }
        );
    }

    /// Version 5's own, a dummy's five: each lands in its own member; each is taken at both ends of its range and
    /// refused past them by its own name (a health and a time down must be above 0, a grace may be 0); and a file
    /// without one is refused by the key's name.
    #[test]
    fn a_dummy_s_five_read_inside_their_ranges_and_each_is_missed_by_its_name() {
        let with = |find: &str, put: &str| {
            assert_eq!(TEST_TEXT.matches(find).count(), 1, "{find}");
            read(&parse(TEST_TEXT.replace(find, put).as_bytes()).expect("valid text"))
        };
        let table =
            read(&parse(TEST_TEXT.as_bytes()).expect("valid text")).expect("a movement table");
        assert_eq!(
            [
                table.dummy_health,
                table.dummy_down_time_s,
                table.hit_cylinder_radius_m,
                table.hit_cylinder_height_m,
                table.level_shot_height_grace_m,
            ],
            [150.0, 2.5, 0.35, 1.7, 0.45]
        );
        #[rustfmt::skip]
        let cases = [
            ("dummy_health", "150", [("1e-9", true), ("1000", true), ("0", false), ("1000.5", false), ("-150", false)]),
            ("dummy_down_time_s", "2.5", [("1e-9", true), ("60", true), ("0", false), ("60.01", false), ("-2.5", false)]),
            ("hit_cylinder_radius_m", "0.35", [("0.01", true), ("2", true), ("0.009", false), ("2.01", false), ("0", false)]),
            ("hit_cylinder_height_m", "1.7", [("0.1", true), ("4", true), ("0.09", false), ("4.01", false), ("0", false)]),
            ("level_shot_height_grace_m", "0.45", [("0", true), ("2", true), ("-0.01", false), ("2.01", false), ("1e+300", false)]),
        ];
        for (name, written, puts) in cases {
            for (put, taken) in puts {
                let got = with(
                    &format!("\"{name}\": {written}"),
                    &format!("\"{name}\": {put}"),
                );
                assert_eq!(got.is_ok(), taken, "{name} at {put}");
                if let Err(error) = got {
                    assert!(
                        matches!(error.kind, Kind::OutOfRange { .. }),
                        "{name} at {put}"
                    );
                    assert_eq!(error.path, name);
                }
            }
            let missing = with(&format!("  \"{name}\": {written},\n"), "")
                .expect_err("a dummy's number missing");
            assert_eq!(missing.kind, Kind::MissingKey { key: name });
        }
    }

    /// Version 3's own: the gun's height lands in its own member, inside 0.1 to 4 m with both ends taken, and a pull
    /// done under 0 m is refused (PULL-ZERO: at 0 the pull toward the foot would never end) while 1 m is taken.
    #[test]
    fn the_gun_s_height_reads_inside_its_range_and_a_pull_done_under_nothing_is_refused() {
        let with = |find: &str, put: &str| {
            assert_eq!(TEST_TEXT.matches(find).count(), 1, "{find}");
            read(&parse(TEST_TEXT.replace(find, put).as_bytes()).expect("valid text"))
        };
        let table =
            read(&parse(TEST_TEXT.as_bytes()).expect("valid text")).expect("a movement table");
        assert_eq!(table.gun_height_m, 0.9);
        let gun = "\"gun_height_m\": 0.9";
        for (put, taken) in [("0.1", true), ("4", true), ("0.09", false), ("4.01", false)] {
            let got = with(gun, &format!("\"gun_height_m\": {put}"));
            assert_eq!(got.is_ok(), taken, "a gun at {put} m");
            if let Err(error) = got {
                assert!(matches!(error.kind, Kind::OutOfRange { .. }), "{put}");
                assert_eq!(error.path, "gun_height_m");
            }
        }
        let missing = with("  \"gun_height_m\": 0.9,\n", "").expect_err("no gun's height");
        assert_eq!(
            missing.kind,
            Kind::MissingKey {
                key: "gun_height_m"
            }
        );
        let pull = "\"pull_done_under_m\": 0.05";
        let at_zero = with(pull, "\"pull_done_under_m\": 0").expect_err("a pull done under 0 m");
        assert!(matches!(at_zero.kind, Kind::OutOfRange { .. }));
        assert_eq!(at_zero.path, "pull_done_under_m");
        assert!(with(pull, "\"pull_done_under_m\": 1").is_ok());
        assert!(with(pull, "\"pull_done_under_m\": 1e-9").is_ok());
    }

    /// Version 4's own: the close aim lands in its own member, inside 0 to 2 m with both ends taken (at 0 he turns
    /// toward every aim that can turn him), and a file without it is refused by the key's name.
    #[test]
    fn the_close_aim_reads_inside_its_range() {
        let with = |find: &str, put: &str| {
            assert_eq!(TEST_TEXT.matches(find).count(), 1, "{find}");
            read(&parse(TEST_TEXT.replace(find, put).as_bytes()).expect("valid text"))
        };
        let table =
            read(&parse(TEST_TEXT.as_bytes()).expect("valid text")).expect("a movement table");
        assert_eq!((table.aim_dead_zone_m, table.gun_height_m), (0.4, 0.9));
        let near = "\"aim_dead_zone_m\": 0.4";
        for (put, taken) in [("0", true), ("2", true), ("-0.01", false), ("2.01", false)] {
            let got = with(near, &format!("\"aim_dead_zone_m\": {put}"));
            assert_eq!(got.is_ok(), taken, "a close aim of {put} m");
            if let Err(error) = got {
                assert!(matches!(error.kind, Kind::OutOfRange { .. }), "{put}");
                assert_eq!(error.path, "aim_dead_zone_m");
            }
        }
        let missing = with("  \"aim_dead_zone_m\": 0.4,\n", "").expect_err("no close aim");
        assert_eq!(
            missing.kind,
            Kind::MissingKey {
                key: "aim_dead_zone_m"
            }
        );
    }

    /// The thirteen fields of version 2 read as their own: each field's value lands in its own member.
    #[test]
    fn the_fields_of_version_2_each_land_in_their_own_member() {
        let movement =
            read(&parse(TEST_TEXT.as_bytes()).expect("valid text")).expect("a movement table");
        assert_eq!(
            [
                movement.body_height_m,
                movement.foot_radius_m,
                movement.pull_share_per_step,
                movement.pull_done_under_m,
                movement.pull_to_foot_pct,
                movement.step_allowance_m,
                movement.snap_down_m,
            ],
            [1.75, 0.2, 0.25, 0.05, 80.0, 0.01, 0.25]
        );
        assert_eq!(
            [
                movement.push_height_gap_m,
                movement.push_sideways_share,
                movement.push_keep_going_share,
                movement.push_most_m_per_step,
                movement.push_head_on_gate_m_per_s,
                movement.push_keep_going_gate_m_per_s,
            ],
            [0.75, 0.6, 0.4, 0.2, 0.3, 0.15]
        );
    }

    #[test]
    fn every_field_has_finite_bounds_and_its_own_name() {
        // PM-0005-5's and the loader's premise: no number field without a finite range (a number such as 1e300 is
        // refused by its range, not carried into the simulation).
        for field in &FIELDS {
            assert!(
                field.range.min.is_finite()
                    && field.range.max.is_finite()
                    && field.range.min < field.range.max,
                "{}",
                field.name
            );
            assert!(field.range.max.abs() < 9_007_199_254_740_992.0);
            assert!(crate::json::is_key(field.name));
        }
        let mut names: Vec<&str> = FIELDS.iter().map(|field| field.name).collect();
        names.sort_unstable();
        names.dedup();
        assert_eq!(names.len(), FIELDS.len());
    }
}
