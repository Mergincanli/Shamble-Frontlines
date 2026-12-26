//! A hit's damage against the old game's own (PM-0005-22): `shot::damage_at` on every row of
//! `vectors/legacy-damage.txt`, which `packages/client/scripts/legacy-damage.mjs` makes by running the old game's shot.
//! Damage, falloff and parts are that file's, never `content/`'s: his next change of a number breaks nothing here. That
//! our numbers are the old ones is the old values' list to say (`legacy-fates.txt`, its `kept` lines).

use std::collections::BTreeMap;
use std::path::Path;

use devtools::files::read_plain;
use sim::shot::damage_at;
use sim::weapon::Gun;

/// Half a hundredth of a point: our count's own step.
const TOLERANCE: f64 = 0.005;

/// A gun with this damage and this falloff, which are all `damage_at` reads of it; the rest is the SMG's as it is.
fn gun([damage, falloff_start, falloff_end, falloff_min]: [f32; 4]) -> Gun {
    let smg = include_bytes!("../../../content/weapons/smg.json");
    let Ok(content::Document::Weapon(table)) = content::load_file("weapons/smg.json", smg) else {
        panic!("a gun to start from");
    };
    Gun {
        damage,
        falloff_start,
        falloff_end,
        falloff_min,
        ..Gun::take(&table).expect("it plays")
    }
}

#[test]
fn every_part_at_every_distance_takes_what_it_took_in_the_old_game() {
    let folder = Path::new(env!("CARGO_MANIFEST_DIR")).join("vectors");
    let bytes = read_plain(&folder, "legacy-damage.txt").expect("the table");
    let text = String::from_utf8(bytes).expect("text");
    let (mut guns, mut parts, mut rows) = (BTreeMap::new(), BTreeMap::new(), 0);
    for line in text.lines().filter(|line| !line.starts_with('#')) {
        let fields: Vec<&str> = line.split('\t').collect();
        let number = |at: usize| fields[at].parse::<f64>().expect("a number");
        match fields[0] {
            "gun" => {
                let made = gun([2, 3, 4, 5].map(|at| number(at) as f32));
                assert!(guns.insert(fields[1], made).is_none(), "{line}");
            }
            "part" => assert!(
                parts.insert(fields[1], number(2) as f32).is_none(),
                "{line}"
            ),
            "shot" => {
                let (gun, times) = (&guns[fields[1]], parts[fields[3]]);
                let ours = f64::from(damage_at(gun, number(2) as f32, times)) / 100.0;
                let old = number(4);
                assert!((ours - old).abs() <= TOLERANCE + 1e-9, "{line}: {ours}");
                // The draft's own tolerance gives the same answer on these rows.
                assert!((ours - old).abs() < 1e-6, "{line}: {ours}");
                rows += 1;
            }
            _ => panic!("{line}"),
        }
    }
    assert_eq!((guns.len(), parts.len(), rows), (2, 3, 42));
}
