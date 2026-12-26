//! The weapon table: how one gun fires and what its shots do (`content/weapons/<id>.json`).
//!
//! Its fields carry the names and units of Mustafa's Testlines Export where the number is his Export's, so the check
//! between the two is plain equality, and the Testlines tool writes the file, never a hand. Version 1 held the six
//! numbers that had a reader in Shoot's first half (the advisor agent's ruling B1 of 2026-12-09: a field with no
//! reader is no field): the time between two shots, the two spreads at rest, the range, the wait after a sprint, and
//! how much of the gap between two shots may be left for a click to be kept. The last has no key in his Export: it is
//! a rule of his sandbox (SANDBOX-RULES in `docs/DECISIONS.md`), and the hand-over table names its source. Version 2
//! adds the four a hit reads (the dummy and the hit): one shot's damage and its falloff with distance, by the old
//! game's curve (`falloffMult`, legacy/shamble-game.js:1484): the full damage up to the falloff's start, then less in
//! a straight line down to its least share at its end, and that share beyond. Version 3 adds the view's kick (the gun
//! tuning panel): how strongly a shot of his own widens his view for a moment. The page alone reads it; the
//! simulation has no kick. Version 4 adds the magazine and the reload: how many rounds the gun holds, how long a
//! reload takes, and the band of it in which a second press ends it at once, in percent of the reload as his Export
//! has them (the band's start and its width). Version 5 adds how many pellets leave with one shot (the shotgun: `damage`
//! is then one pellet's) and what a hit on a head does to the damage, which left the movement table: the old game kept
//! one number for all its guns and another for its shotgun (`T.headMult` and `WEAPONS[1].headMult`).
//!
//! The ranges are wide bounds that keep a typing mistake out of the simulation; they are no tuning. The simulation
//! works out the gun's own numbers from these once, when a match starts, and refuses there what a tick or a hit's
//! count cannot hold, a falloff that ends before it starts, a magazine or pellets that are no whole number and a
//! band that ends after its reload.

use crate::error::Error;
use crate::json::Node;
use crate::read::{Field, Object, Range};

/// The `format` of a weapon file, and its `version`: the one version the typed read takes (the advisor agent's
/// VERSION-RULE: versions 1 to 4, without the damage and the falloff, the kick, the magazine or the pellets, have no
/// migration, as no such file exists outside the repository's history).
pub const FORMAT: &str = "shamble-weapon";
pub const VERSION: u32 = 5;

/// The fields, in the order of [`Weapon`]'s own. A spread stays under a quarter turn, so its tangent is finite. The
/// damage and the falloff's three are above 0: the old game read a 0 there as no falloff, or as a least share of
/// 0.25 (`falloffMult`), and the game does neither, so a 0 is refused rather than read another way. The kick is on
/// the old game's own scale (its guns' `recoil`, 0.3 to 4.5), and 0 is no kick.
#[rustfmt::skip]
pub const FIELDS: [Field; 17] = [
    Field { name: "fire_interval_s", unit: "s", range: Range::above(0.0, 10.0) },
    Field { name: "spread_rest_rad", unit: "rad", range: Range::closed(0.0, 1.5) },
    Field { name: "spread_rest_ads_rad", unit: "rad", range: Range::closed(0.0, 1.5) },
    Field { name: "range_m", unit: "m", range: Range::above(0.0, 1000.0) },
    Field { name: "sprint_to_fire_delay_s", unit: "s", range: Range::closed(0.0, 10.0) },
    Field { name: "click_kept_within_s", unit: "s", range: Range::closed(0.0, 10.0) },
    Field { name: "damage", unit: "health", range: Range::above(0.0, 1000.0) },
    Field { name: "falloff_start_m", unit: "m", range: Range::above(0.0, 1000.0) },
    Field { name: "falloff_end_m", unit: "m", range: Range::above(0.0, 1000.0) },
    Field { name: "falloff_min_share", unit: "share", range: Range::above(0.0, 1.0) },
    Field { name: "recoil_view_kick", unit: "kick", range: Range::closed(0.0, 20.0) },
    Field { name: "magazine", unit: "rounds", range: Range::closed(1.0, 1000.0) },
    Field { name: "reload_time_s", unit: "s", range: Range::above(0.0, 20.0) },
    Field { name: "active_reload_window_start_pct", unit: "%", range: Range::closed(0.0, 100.0) },
    Field { name: "active_reload_window_width_pct", unit: "%", range: Range::closed(0.0, 100.0) },
    Field { name: "pellets", unit: "pellets", range: Range::closed(1.0, 16.0) },
    Field { name: "head_damage_multiplier", unit: "times", range: Range::above(0.0, 10.0) },
];

/// One weapon table, read and checked.
#[derive(Debug, Clone, PartialEq)]
#[cfg_attr(test, derive(ts_rs::TS))]
pub struct Weapon {
    pub id: String,
    pub fire_interval_s: f64,
    pub spread_rest_rad: f64,
    pub spread_rest_ads_rad: f64,
    pub range_m: f64,
    pub sprint_to_fire_delay_s: f64,
    pub click_kept_within_s: f64,
    pub damage: f64,
    pub falloff_start_m: f64,
    pub falloff_end_m: f64,
    pub falloff_min_share: f64,
    pub recoil_view_kick: f64,
    pub magazine: f64,
    pub reload_time_s: f64,
    pub active_reload_window_start_pct: f64,
    pub active_reload_window_width_pct: f64,
    pub pellets: f64,
    pub head_damage_multiplier: f64,
}

/// Reads a weapon file's tree: its header, each field inside its range, and no key beyond them.
pub fn read(top: &Node) -> Result<Weapon, Error> {
    let mut object = Object::of(top, "")?;
    let id = object.header(FORMAT, VERSION)?.to_owned();
    let mut values = [0.0; FIELDS.len()];
    for (value, field) in values.iter_mut().zip(&FIELDS) {
        *value = object.number(field)?;
    }
    object.finish()?;
    let [
        fire_interval_s,
        spread_rest_rad,
        spread_rest_ads_rad,
        range_m,
        sprint_to_fire_delay_s,
        click_kept_within_s,
        damage,
        falloff_start_m,
        falloff_end_m,
        falloff_min_share,
        recoil_view_kick,
        magazine,
        reload_time_s,
        active_reload_window_start_pct,
        active_reload_window_width_pct,
        pellets,
        head_damage_multiplier,
    ] = values;
    Ok(Weapon {
        id,
        fire_interval_s,
        spread_rest_rad,
        spread_rest_ads_rad,
        range_m,
        sprint_to_fire_delay_s,
        click_kept_within_s,
        damage,
        falloff_start_m,
        falloff_end_m,
        falloff_min_share,
        recoil_view_kick,
        magazine,
        reload_time_s,
        active_reload_window_start_pct,
        active_reload_window_width_pct,
        pellets,
        head_damage_multiplier,
    })
}

/// Whether every number of a table made in memory (a development build's tuned gun) is one a weapon file may hold:
/// inside its field's range, and no minus zero, which a file's canonical form has none of. No number that is none is.
#[must_use]
pub fn checked(weapon: &Weapon) -> bool {
    let values = [
        weapon.fire_interval_s,
        weapon.spread_rest_rad,
        weapon.spread_rest_ads_rad,
        weapon.range_m,
        weapon.sprint_to_fire_delay_s,
        weapon.click_kept_within_s,
        weapon.damage,
        weapon.falloff_start_m,
        weapon.falloff_end_m,
        weapon.falloff_min_share,
        weapon.recoil_view_kick,
        weapon.magazine,
        weapon.reload_time_s,
        weapon.active_reload_window_start_pct,
        weapon.active_reload_window_width_pct,
        weapon.pellets,
        weapon.head_damage_multiplier,
    ];
    values
        .iter()
        .zip(&FIELDS)
        .all(|(value, field)| field.range.holds(*value) && value.is_sign_positive())
}

/// A valid weapon file's text with made-up values, for this crate's tests and the tools' (never a content file: no
/// value of the game rests on it). No number in it is the SMG's and no two are alike, both spreads are above 0, the
/// durations are ones a match can count (0.09 s is 270 units, 0.2 s is 600, 0.1 s is 300 and 1.5 s is 4,500), its
/// falloff ends inside its range, after it starts, its band inside its reload, and one pellet leaves with a shot.
#[doc(hidden)]
pub const TEST_TEXT: &str = "{\n  \"active_reload_window_start_pct\": 50,\n  \"active_reload_window_width_pct\": 15,\n  \"click_kept_within_s\": 0.1,\n  \"damage\": 12,\n  \"falloff_end_m\": 30,\n  \"falloff_min_share\": 0.3,\n  \"falloff_start_m\": 10,\n  \"fire_interval_s\": 0.09,\n  \"format\": \"shamble-weapon\",\n  \"head_damage_multiplier\": 3,\n  \"id\": \"test-smg\",\n  \"magazine\": 60,\n  \"pellets\": 1,\n  \"range_m\": 40,\n  \"recoil_view_kick\": 2.5,\n  \"reload_time_s\": 1.5,\n  \"spread_rest_ads_rad\": 0.02,\n  \"spread_rest_rad\": 0.05,\n  \"sprint_to_fire_delay_s\": 0.2,\n  \"version\": 5\n}\n";

#[cfg(test)]
mod tests {
    use super::*;
    use crate::error::Kind;
    use crate::json::parse;

    fn read_text(text: &str) -> Result<Weapon, Error> {
        read(&parse(text.as_bytes()).expect("valid text"))
    }

    /// The test text with `put` in the one place of `find`.
    fn with(find: &str, put: &str) -> Result<Weapon, Error> {
        assert_eq!(TEST_TEXT.matches(find).count(), 1, "{find}");
        read_text(&TEST_TEXT.replace(find, put))
    }

    #[test]
    fn a_weapon_file_reads_each_field_into_its_own_member() {
        let weapon = read_text(TEST_TEXT).expect("a weapon table");
        // Seventeen different numbers, so a field read into another's member shows.
        assert_eq!(
            weapon,
            Weapon {
                id: "test-smg".to_owned(),
                fire_interval_s: 0.09,
                spread_rest_rad: 0.05,
                spread_rest_ads_rad: 0.02,
                range_m: 40.0,
                sprint_to_fire_delay_s: 0.2,
                click_kept_within_s: 0.1,
                damage: 12.0,
                falloff_start_m: 10.0,
                falloff_end_m: 30.0,
                falloff_min_share: 0.3,
                recoil_view_kick: 2.5,
                magazine: 60.0,
                reload_time_s: 1.5,
                active_reload_window_start_pct: 50.0,
                active_reload_window_width_pct: 15.0,
                pellets: 1.0,
                head_damage_multiplier: 3.0,
            }
        );
        // The text is the canonical writer's, as the loader asks of every file.
        let tree = parse(TEST_TEXT.as_bytes()).expect("valid text");
        assert_eq!(crate::write::canonical(&tree), TEST_TEXT);
    }

    /// Version 5 holds seventeen numbers and no more: a key of his Export that is built for one value and is no field
    /// (the spread each shot adds) is refused as any unknown key is, and so are a missing field (the damage, which
    /// version 1 lacked, the kick, which version 2 did, the magazine, which version 3 did, and the pellets and the
    /// head's times, which version 4 did), another kind's format and every version but 5.
    #[test]
    fn a_key_beyond_the_fields_a_missing_one_another_format_and_another_version_are_refused() {
        let kind = |find: &str, put: &str| with(find, put).expect_err("refused").kind;
        assert!(matches!(
            kind("\"version\": 5", "\"version\": 5,\n  \"zoom\": 2"),
            Kind::UnknownKey { .. }
        ));
        let added = "  \"spread_per_shot_rad\": 0,\n  \"spread_rest_rad\": 0.05,";
        assert!(matches!(
            kind("  \"spread_rest_rad\": 0.05,", added),
            Kind::UnknownKey { .. }
        ));
        assert_eq!(
            kind("  \"range_m\": 40,\n", ""),
            Kind::MissingKey { key: "range_m" }
        );
        assert_eq!(
            kind("  \"damage\": 12,\n", ""),
            Kind::MissingKey { key: "damage" }
        );
        assert_eq!(
            kind("  \"recoil_view_kick\": 2.5,\n", ""),
            Kind::MissingKey {
                key: "recoil_view_kick"
            }
        );
        assert_eq!(
            kind("  \"magazine\": 60,\n", ""),
            Kind::MissingKey { key: "magazine" }
        );
        for (key, line) in [
            ("pellets", "  \"pellets\": 1,\n"),
            (
                "head_damage_multiplier",
                "  \"head_damage_multiplier\": 3,\n",
            ),
        ] {
            assert_eq!(kind(line, ""), Kind::MissingKey { key });
        }
        assert!(matches!(
            kind("shamble-weapon", "shamble-movement"),
            Kind::WrongFormat { .. }
        ));
        for version in ["0", "1", "2", "3", "4", "6", "1.5", "-1"] {
            assert!(
                matches!(
                    kind("\"version\": 5", &format!("\"version\": {version}")),
                    Kind::WrongVersion { newest: 5, .. }
                ),
                "version {version}"
            );
        }
    }

    /// Both sides of every bound: an interval, a range, the damage, the falloff's three, the reload and the head's times
    /// must be above 0, a magazine holds a round or more and a shot a pellet or more, a spread, the two waits, the kick
    /// and the band's two may be 0, and each top is taken while the next number written past it is refused, by the
    /// field's own name.
    #[test]
    fn each_field_is_taken_at_its_bounds_and_refused_past_them() {
        #[rustfmt::skip]
        let cases = [
            ("fire_interval_s", "0.09", [("1e-9", true), ("10", true), ("0", false), ("10.01", false), ("-0.09", false)]),
            ("spread_rest_rad", "0.05", [("0", true), ("1.5", true), ("-0.01", false), ("1.51", false), ("1.6", false)]),
            ("spread_rest_ads_rad", "0.02", [("0", true), ("1.5", true), ("-0.01", false), ("1.51", false), ("1.6", false)]),
            ("range_m", "40", [("1e-9", true), ("1000", true), ("0", false), ("1000.5", false), ("-40", false)]),
            ("sprint_to_fire_delay_s", "0.2", [("0", true), ("10", true), ("-0.01", false), ("10.01", false), ("1e+300", false)]),
            ("click_kept_within_s", "0.1", [("0", true), ("10", true), ("-0.01", false), ("10.01", false), ("1e+300", false)]),
            ("damage", "12", [("1e-9", true), ("1000", true), ("0", false), ("1000.5", false), ("-12", false)]),
            ("falloff_start_m", "10", [("1e-9", true), ("1000", true), ("0", false), ("1000.5", false), ("-10", false)]),
            ("falloff_end_m", "30", [("1e-9", true), ("1000", true), ("0", false), ("1000.5", false), ("-30", false)]),
            ("falloff_min_share", "0.3", [("1e-9", true), ("1", true), ("0", false), ("1.01", false), ("-0.3", false)]),
            ("recoil_view_kick", "2.5", [("0", true), ("20", true), ("-0.1", false), ("20.1", false), ("1e+300", false)]),
            ("magazine", "60", [("1", true), ("1000", true), ("0", false), ("1000.5", false), ("-25", false)]),
            ("reload_time_s", "1.5", [("1e-9", true), ("20", true), ("0", false), ("20.01", false), ("-1.5", false)]),
            ("active_reload_window_start_pct", "50", [("0", true), ("100", true), ("-1", false), ("100.1", false), ("1e+300", false)]),
            ("active_reload_window_width_pct", "15", [("0", true), ("100", true), ("-1", false), ("100.1", false), ("1e+300", false)]),
            ("pellets", "1", [("1", true), ("16", true), ("0", false), ("16.5", false), ("-8", false)]),
            ("head_damage_multiplier", "3", [("1e-9", true), ("10", true), ("0", false), ("10.01", false), ("-3", false)]),
        ];
        assert_eq!(cases.len(), FIELDS.len());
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
        }
    }

    /// A table made in memory is held to the file's own ranges, each number by its own field's: at each field's two
    /// ends, just past them, and for the numbers no file can hold.
    #[test]
    fn a_table_made_in_memory_is_held_to_every_field_s_own_range() {
        let table = read_text(TEST_TEXT).expect("a weapon table");
        assert!(checked(&table));
        let put: [fn(&mut Weapon, f64); FIELDS.len()] = [
            |weapon, to| weapon.fire_interval_s = to,
            |weapon, to| weapon.spread_rest_rad = to,
            |weapon, to| weapon.spread_rest_ads_rad = to,
            |weapon, to| weapon.range_m = to,
            |weapon, to| weapon.sprint_to_fire_delay_s = to,
            |weapon, to| weapon.click_kept_within_s = to,
            |weapon, to| weapon.damage = to,
            |weapon, to| weapon.falloff_start_m = to,
            |weapon, to| weapon.falloff_end_m = to,
            |weapon, to| weapon.falloff_min_share = to,
            |weapon, to| weapon.recoil_view_kick = to,
            |weapon, to| weapon.magazine = to,
            |weapon, to| weapon.reload_time_s = to,
            |weapon, to| weapon.active_reload_window_start_pct = to,
            |weapon, to| weapon.active_reload_window_width_pct = to,
            |weapon, to| weapon.pellets = to,
            |weapon, to| weapon.head_damage_multiplier = to,
        ];
        for (field, put) in FIELDS.iter().zip(put) {
            let with = |to: f64| {
                let mut weapon = table.clone();
                put(&mut weapon, to);
                checked(&weapon)
            };
            let (low, high) = (field.range.min, field.range.max);
            assert_eq!(with(low), field.range.min_inclusive, "{}", field.name);
            assert!(with(high) && !with(high.next_up()), "{}", field.name);
            for never in [-0.0, -1e-9, f64::NAN, -f64::NAN, f64::INFINITY] {
                assert!(!with(never), "{} at {never}", field.name);
            }
        }
    }

    #[test]
    fn every_field_has_finite_bounds_and_its_own_name() {
        // The loader's premise (PM-0005-5): no number field without a finite range.
        for field in &FIELDS {
            assert!(
                field.range.min.is_finite()
                    && field.range.max.is_finite()
                    && field.range.min < field.range.max,
                "{}",
                field.name
            );
            assert!(crate::json::is_key(field.name));
        }
        let mut names: Vec<&str> = FIELDS.iter().map(|field| field.name).collect();
        names.sort_unstable();
        names.dedup();
        assert_eq!(names.len(), FIELDS.len());
        // A spread's top is under a quarter turn: the simulation takes its tangent.
        for field in FIELDS.iter().filter(|field| field.unit == "rad") {
            assert!(
                field.range.max < std::f64::consts::FRAC_PI_2,
                "{}",
                field.name
            );
        }
    }
}
