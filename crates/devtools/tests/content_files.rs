//! The content folder's walk and the bundle tool (`devtools::content_files`), on scratch folders: what a clean tree
//! gives, and each thing the walk and the loader refuse, with the tree left as it was. Then the repository's own
//! `content/` (from 4b's step 8: Mustafa's movement table and the test scene), and five of his values reaching the
//! loader by a second route.
#![cfg(unix)]

use std::path::{Path, PathBuf};

use devtools::content_files::{BUNDLE, bundle, run, walk};
use devtools::files::read_plain;

/// The repository's root, from this crate's folder.
fn repository() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("../..")
}

/// A map the loader takes, in canonical form (made-up sizes: no value of the game rests on it).
fn map_text() -> String {
    let text = r#"{"bounds": {"max": [50, 20, 50], "min": [-50, 0, -50]}, "format": "shamble-map", "id": "test-yard", "regions": [], "shapes": [{"id": "step", "max": [1, 0.55, 1], "min": [0, 0, 0], "type": "box"}], "spawns": [{"at": [0, 0, -5], "facing_deg": 90, "id": "a"}], "version": 1}"#;
    content::write::canonical(&content::json::parse(text.as_bytes()).expect("a map in the grammar"))
}

/// A scratch `content/` with one file of each kind and a `source/` folder that holds what no loader would take.
fn tree(case: &str) -> PathBuf {
    let root = Path::new(env!("CARGO_TARGET_TMPDIR")).join(format!("content-files-{case}"));
    let _ = std::fs::remove_dir_all(&root);
    let content = root.join("content");
    for folder in ["maps", "movement", "source"] {
        std::fs::create_dir_all(content.join(folder)).expect("a scratch folder");
    }
    std::fs::create_dir_all(root.join("out")).expect("a scratch folder");
    let write =
        |path: &str, text: &str| std::fs::write(content.join(path), text).expect("a scratch file");
    write("maps/test-yard.json", &map_text());
    write("movement/test-soldier.json", content::movement::TEST_TEXT);
    write(
        "source/export.json",
        "{\"anything\": true, \"at\": 1.0}\r\n",
    );
    root
}

/// Every entry under a folder with its type, its bytes and its time of change: what "left as it was" means.
fn snapshot(folder: &Path) -> Vec<String> {
    let mut found = Vec::new();
    let mut open = vec![folder.to_path_buf()];
    while let Some(next) = open.pop() {
        for entry in std::fs::read_dir(&next).expect("a readable folder") {
            let path = entry.expect("an entry").path();
            let meta = std::fs::symlink_metadata(&path).expect("an entry's own type");
            let bytes = if meta.is_file() {
                std::fs::read(&path).expect("a file")
            } else {
                Vec::new()
            };
            found.push(format!(
                "{} {:?} {:?} {:?}",
                path.display(),
                meta.file_type(),
                meta.modified().ok(),
                bytes
            ));
            if meta.is_dir() {
                open.push(path);
            }
        }
    }
    found.sort();
    found
}

/// Changes a clean tree, runs the tool in both modes, and gives what the check said. Both modes must agree, and
/// neither may leave a trace: the tree as the change left it, and no bundle written.
fn refused(case: &str, change: impl FnOnce(&Path)) -> String {
    let root = tree(case);
    change(&root.join("content"));
    let before = snapshot(&root);
    let check = run(&root.join("content"), None).expect_err("the check refuses");
    let write =
        run(&root.join("content"), Some(&root.join("out"))).expect_err("the writer refuses");
    assert_eq!(check, write, "{case}: the two modes say different things");
    assert_eq!(snapshot(&root), before, "{case}: the tool left a trace");
    check
}

#[test]
fn a_clean_tree_gives_its_files_in_path_order_and_one_bundle_the_loader_takes() {
    let root = tree("clean");
    let content = root.join("content");
    let files = walk(&content).expect("a clean tree");
    let paths: Vec<&str> = files.iter().map(|(path, _)| path.as_str()).collect();
    assert_eq!(paths, ["maps/test-yard.json", "movement/test-soldier.json"]);
    let text = bundle(&files).expect("the loader takes them");
    let set = content::load(text.as_bytes()).expect("the bundle loads");
    assert!(set.map("test-yard").is_some() && set.movement("test-soldier").is_some());
    // The check writes nothing; the writer puts exactly the bundle into the folder it is given.
    let before = snapshot(&root);
    let said = run(&content, None).expect("the check");
    assert!(
        said.starts_with("2 content files, a bundle of ") && said.ends_with("nothing written"),
        "{said}"
    );
    assert_eq!(snapshot(&root), before);
    run(&content, Some(&root.join("out"))).expect("the writer");
    assert_eq!(
        std::fs::read_to_string(root.join("out").join(BUNDLE)).expect("the bundle"),
        text
    );
    let left: Vec<_> = std::fs::read_dir(root.join("out"))
        .expect("the folder")
        .collect();
    assert_eq!(left.len(), 1, "the writer left more than the bundle");
    // Written again over the first: the same bytes.
    run(&content, Some(&root.join("out"))).expect("the writer, again");
    assert_eq!(
        std::fs::read_to_string(root.join("out").join(BUNDLE)).expect("the bundle"),
        text
    );
}

#[test]
fn a_file_that_is_not_in_canonical_form_is_refused_in_the_loaders_words() {
    let soldier = content::movement::TEST_TEXT;
    let rewrite = |to: String| {
        move |content: &Path| {
            std::fs::write(content.join("movement/test-soldier.json"), to).expect("a scratch file")
        }
    };
    for (case, text, must) in [
        (
            "crlf",
            soldier.replace('\n', "\r\n"),
            "movement/test-soldier.json",
        ),
        (
            "no-newline",
            soldier.trim_end().to_owned(),
            "movement/test-soldier.json",
        ),
        (
            "one-point-zero",
            soldier.replace("\"air_control_pct\": 100", "\"air_control_pct\": 100.0"),
            "movement/test-soldier.json",
        ),
        (
            "unsorted",
            {
                let (first, rest) = soldier.split_once(",\n").expect("two members");
                format!(
                    "{{\n{},\n{}\n}}\n",
                    rest.trim_end()
                        .trim_end_matches('}')
                        .trim_end()
                        .split_once(",\n")
                        .expect("three members")
                        .0,
                    first.trim_start_matches("{\n")
                )
            },
            "movement/test-soldier.json",
        ),
    ] {
        assert_ne!(text, soldier, "{case}: the plant changed nothing");
        let said = refused(case, rewrite(text));
        assert!(said.contains(must), "{case}: {said}");
    }
    // A value outside its range, and an id that is not the file's name: the kind's rules, through the same door.
    let range = refused(
        "range",
        rewrite(soldier.replace("\"air_control_pct\": 100", "\"air_control_pct\": 101")),
    );
    assert!(range.contains("air_control_pct"), "{range}");
    let id = refused("id", |content| {
        std::fs::rename(
            content.join("movement/test-soldier.json"),
            content.join("movement/other.json"),
        )
        .expect("a rename");
    });
    assert!(id.contains("movement/other.json"), "{id}");
}

#[test]
fn whatever_is_not_a_kinds_folder_with_plain_id_files_is_refused_before_it_is_read() {
    let secret = Path::new(env!("CARGO_TARGET_TMPDIR")).join("content-files-outside.json");
    std::fs::write(&secret, content::movement::TEST_TEXT).expect("a scratch file");
    let link = |to: &Path, at: PathBuf| std::os::unix::fs::symlink(to, at).expect("a link");
    type Change<'a> = Box<dyn FnOnce(&Path) + 'a>;
    let cases: Vec<(&str, Change, &str)> = vec![
        // A link in a file's place, to a file the loader would take: refused for what it is, never read.
        (
            "link-file",
            Box::new(|content| {
                std::fs::remove_file(content.join("movement/test-soldier.json"))
                    .expect("the file goes");
                link(&secret, content.join("movement/test-soldier.json"));
            }),
            "content/movement/test-soldier.json is not a plain file",
        ),
        (
            "link-folder",
            Box::new(|content| {
                std::fs::rename(content.join("movement"), content.join("../moved"))
                    .expect("a move");
                link(&content.join("../moved"), content.join("movement"));
            }),
            "content/movement is not a folder",
        ),
        (
            "link-source",
            Box::new(|content| {
                std::fs::remove_dir_all(content.join("source")).expect("the folder goes");
                link(&content.join("maps"), content.join("source"));
            }),
            "content/source is not a folder",
        ),
        (
            "pipe",
            Box::new(|content| {
                let made = std::process::Command::new("mkfifo")
                    .arg(content.join("maps/pipe.json"))
                    .status()
                    .expect("mkfifo runs");
                assert!(made.success(), "mkfifo made no pipe");
            }),
            "content/maps/pipe.json is not a plain file",
        ),
        (
            "nested-source",
            Box::new(|content| {
                std::fs::create_dir(content.join("maps/source")).expect("a folder");
            }),
            "content/maps/source is not a plain file",
        ),
        (
            "unknown-folder",
            Box::new(|content| {
                std::fs::create_dir(content.join("vehicles")).expect("a folder");
            }),
            "content/vehicles is no kind's folder",
        ),
        (
            "top-file",
            Box::new(|content| {
                std::fs::write(content.join("readme.json"), "{}\n").expect("a file");
            }),
            "content/readme.json is not a folder",
        ),
        (
            "capital",
            Box::new(|content| {
                std::fs::write(content.join("movement/Soldier.json"), "x").expect("a file");
            }),
            "content/movement/Soldier.json: a content file is named <id>.json",
        ),
        (
            "ending",
            Box::new(|content| {
                std::fs::write(content.join("movement/notes.txt"), "x").expect("a file");
            }),
            "content/movement/notes.txt: a content file is named <id>.json",
        ),
        (
            "device-name",
            Box::new(|content| {
                std::fs::write(content.join("maps/con.json"), "x").expect("a file");
            }),
            "content/maps/con.json: a content file is named <id>.json",
        ),
        (
            "too-large",
            Box::new(|content| {
                std::fs::write(content.join("maps/huge.json"), vec![b' '; 1024 * 1024 + 2])
                    .expect("a file");
            }),
            "content/maps: huge.json: more than the 1048576 bytes a read takes",
        ),
        (
            "not-text",
            Box::new(|content| {
                std::fs::write(content.join("maps/bytes.json"), [0xff, 0xfe]).expect("a file");
            }),
            "content/maps/bytes.json is not text",
        ),
    ];
    for (case, change, must) in cases {
        let said = refused(case, change);
        assert!(said.starts_with(must), "{case}: {said}");
    }
    assert_eq!(
        std::fs::read_to_string(&secret).expect("the outside file"),
        content::movement::TEST_TEXT
    );
    // The folder itself: missing, or a link to a real one.
    let root = tree("no-folder");
    let missing = run(&root.join("nothing"), None).expect_err("no folder");
    assert!(
        missing.ends_with("is not there as a plain folder"),
        "{missing}"
    );
    link(&root.join("content"), root.join("linked"));
    let linked = run(&root.join("linked"), None).expect_err("a link to the folder");
    assert!(
        linked.ends_with("is not there as a plain folder"),
        "{linked}"
    );
}

#[test]
fn the_bundle_is_written_outside_the_content_folder_and_never_through_a_link() {
    let root = tree("out");
    let content = root.join("content");
    let before = snapshot(&root);
    // Inside the content folder, by any spelling; a folder that is not there; a link to a folder.
    for inside in [
        content.clone(),
        content.join("maps"),
        content.join("source"),
        root.join("out/../content/maps"),
    ] {
        let said = run(&content, Some(&inside)).expect_err("an output inside content");
        assert!(
            said.ends_with(
                "lies inside the content folder: the bundle is build output, never content"
            ),
            "{said}"
        );
    }
    let nowhere = run(&content, Some(&root.join("nowhere"))).expect_err("no such folder");
    assert!(nowhere.ends_with("is not a plain folder"), "{nowhere}");
    assert_eq!(snapshot(&root), before);
    std::os::unix::fs::symlink(root.join("out"), root.join("linked-out")).expect("a link");
    let linked = run(&content, Some(&root.join("linked-out"))).expect_err("a link to a folder");
    assert!(linked.ends_with("is not a plain folder"), "{linked}");
    // A link where the bundle goes, and a leftover of an earlier write: refused, and what the link leads to is whole.
    let outside = root.join("outside.txt");
    std::fs::write(&outside, "not to be touched").expect("a scratch file");
    std::os::unix::fs::symlink(&outside, root.join("out").join(BUNDLE)).expect("a link");
    let through = run(&content, Some(&root.join("out"))).expect_err("a link in the bundle's place");
    assert!(
        through.ends_with("is a link or not a plain file"),
        "{through}"
    );
    std::fs::remove_file(root.join("out").join(BUNDLE)).expect("the link goes");
    std::os::unix::fs::symlink(&outside, root.join("out").join(".content.json.new"))
        .expect("a link");
    let leftover = run(&content, Some(&root.join("out"))).expect_err("a leftover");
    assert!(leftover.starts_with(".content.json.new: "), "{leftover}");
    assert_eq!(
        std::fs::read_to_string(&outside).expect("the outside file"),
        "not to be touched"
    );
}

/// The repository's own `content/`: the walk finds his camera table (from change-set 4c's step 4), his movement
/// table, the test scene and his two guns' tables (the SMG, then the rifle) and nothing else, the loader
/// takes each file and the whole, and the check writes nothing (what `content_bundle --check` says, held in the job
/// CI already has).
#[test]
fn the_repositorys_content_is_his_camera_the_test_scene_his_movement_table_and_his_guns_and_the_loader_takes_each()
 {
    let content = repository().join("content");
    let files = walk(&content).unwrap_or_else(|why| panic!("{why}"));
    let paths: Vec<&str> = files.iter().map(|(path, _)| path.as_str()).collect();
    assert_eq!(
        paths,
        [
            "camera/follow.json",
            "maps/test-scene.json",
            "movement/soldier.json",
            "weapons/rifle.json",
            "weapons/smg.json"
        ]
    );
    let text = bundle(&files).unwrap_or_else(|why| panic!("{why}"));
    let set = content::load(text.as_bytes()).expect("the bundle loads");
    assert!(set.map("test-scene").is_some() && set.movement("soldier").is_some());
    // The page's camera: the one camera table, under the id the page asks for (content.ts, `LOCAL_CAMERA`).
    assert_eq!(set.cameras().len(), 1);
    assert!(set.camera("follow").is_some());
    // The match's guns: the two weapon tables.
    assert_eq!(set.weapons().len(), 2);
    assert!(set.weapon("smg").is_some() && set.weapon("rifle").is_some());
    let said = run(&content, None).unwrap_or_else(|why| panic!("{why}"));
    assert!(
        said.starts_with("5 content files, a bundle of ") && said.ends_with("nothing written"),
        "{said}"
    );
}

/// A value of his Export by its own name in the Export's text, read with the standard library's number reader. In
/// the Export's own layout: `    "<group>": {` inside `  "values": {`, then one line `      "<name>": <number>`
/// before the group closes.
fn his_value(export: &str, group: &str, name: &str) -> f64 {
    let lines: Vec<&str> = export.lines().collect();
    let values = lines
        .iter()
        .position(|line| *line == "  \"values\": {")
        .expect("the Export's values");
    let open = format!("    \"{group}\": {{");
    let start = values
        + lines[values..]
            .iter()
            .position(|line| *line == open)
            .unwrap_or_else(|| panic!("values.{group} in his Export"));
    let end = start
        + lines[start..]
            .iter()
            .position(|line| line.starts_with("    }"))
            .expect("the group's end");
    let head = format!("      \"{name}\": ");
    let found: Vec<&str> = lines[start..end]
        .iter()
        .filter_map(|line| line.strip_prefix(head.as_str()))
        .collect();
    assert_eq!(
        found.len(),
        1,
        "values.{group}.{name} stands once in its group"
    );
    found[0]
        .trim_end_matches(',')
        .parse()
        .unwrap_or_else(|_| panic!("values.{group}.{name} is a number"))
}

/// His Export's text, as saved.
fn his_export() -> String {
    String::from_utf8(
        read_plain(
            &repository().join("content/source"),
            "testlines-export.json",
        )
        .unwrap_or_else(|why| panic!("{why}")),
    )
    .expect("his Export is text")
}

/// Six of the gun's values reach the loader by the same second route as the movement table's five below: the fire
/// interval, the range, and the magazine and the reload's three, each a number no other of its fields holds. A row sent
/// to the wrong field would show on them. (The wait after a sprint and the kept click are both 0.15 s, and both
/// spreads 0: equal values show no swap, and the hand-over's own tests hold each row to the field of its name.)
#[test]
fn six_of_his_guns_values_reach_the_loader_by_a_second_route() {
    let export = his_export();
    let smg = read_plain(&repository().join("content/weapons"), "smg.json")
        .unwrap_or_else(|why| panic!("{why}"));
    let Ok(content::Document::Weapon(weapon)) = content::load_file("weapons/smg.json", &smg) else {
        panic!("the loader takes the gun's table");
    };
    for (name, loaded) in [
        ("fire_interval_s", weapon.fire_interval_s),
        ("range_m", weapon.range_m),
        ("magazine", weapon.magazine),
        ("reload_time_s", weapon.reload_time_s),
        (
            "active_reload_window_start_pct",
            weapon.active_reload_window_start_pct,
        ),
        (
            "active_reload_window_width_pct",
            weapon.active_reload_window_width_pct,
        ),
    ] {
        let value = his_value(&export, "smg", name);
        assert_eq!(
            value.to_bits(),
            loaded.to_bits(),
            "values.smg.{name} is {value} in his Export, and the loader's {name} is {loaded}"
        );
    }
    assert_ne!(weapon.fire_interval_s, weapon.range_m);
}

/// Five of his values reach the loader by a second route (the test list's T-should 8). `testlines.mjs` writes the
/// movement table and checks it through one table of rows, so a row sent to the wrong field would pass both. Here
/// each value is found by its own name in his Export's text, apart from that table; read with the standard
/// library's number reader, not the loader's; and held bit for bit against the field the loader reads. No value is
/// typed (his rule: the values come from his Export and from nothing else), only names, each pair from the movement
/// kind's own fields. The five stand once among the table's fifteen values. What holds the other ten in place is the
/// table's names: `packages/client/scripts/testlines.test.mjs` holds every row's field to the last step of its Export
/// name, but for one named rename, so no two rows can trade fields, equal values or not (test-engineer's round of
/// 2026-11-27).
#[test]
fn five_of_his_values_reach_the_loader_by_a_second_route() {
    let root = repository();
    let export = his_export();
    let soldier = read_plain(&root.join("content/movement"), "soldier.json")
        .unwrap_or_else(|why| panic!("{why}"));
    let Ok(content::Document::Movement(movement)) =
        content::load_file("movement/soldier.json", &soldier)
    else {
        panic!("the loader takes the movement table");
    };
    let his = |group: &str, name: &str| his_value(&export, group, name);
    for (group, name, field, loaded) in [
        (
            "movement",
            "walk_speed_m_per_s",
            "walk_speed_m_per_s",
            movement.walk_speed_m_per_s,
        ),
        (
            "movement",
            "sprint_multiplier",
            "sprint_multiplier",
            movement.sprint_multiplier,
        ),
        (
            "jump",
            "gravity_m_per_s2",
            "gravity_m_per_s2",
            movement.gravity_m_per_s2,
        ),
        (
            "stamina",
            "refill_time_from_empty_s",
            "stamina_refill_time_s",
            movement.stamina_refill_time_s,
        ),
        (
            "pushing",
            "push_strength_per_s",
            "push_strength_per_s",
            movement.push_strength_per_s,
        ),
    ] {
        let value = his(group, name);
        assert_eq!(
            value.to_bits(),
            loaded.to_bits(),
            "values.{group}.{name} is {value} in his Export, and the loader's {field} is {loaded}"
        );
    }
}

/// The three bundles a match is made on today each make a match on their one movement document and their one or two
/// weapon documents (B5 (c), rust-reviewer's row 33): the content crate's test bundle, the repository's own
/// `content/` (his SMG and his rifle), and the first recording's frozen bundle. His soldier stands in slot 0 with that document's full
/// stamina.
#[test]
fn the_three_bundles_of_today_each_make_a_match_on_their_one_movement_document_and_their_guns() {
    let files = walk(&repository().join("content")).unwrap_or_else(|why| panic!("{why}"));
    let ours = bundle(&files).unwrap_or_else(|why| panic!("{why}"));
    let recordings = Path::new(env!("CARGO_MANIFEST_DIR")).join("recordings");
    let frozen =
        read_plain(&recordings, "first-loop.content.json").unwrap_or_else(|why| panic!("{why}"));
    let bundles = [
        (
            "the test bundle",
            content::bundle::test_bundle().into_bytes(),
            1,
        ),
        ("the repository's content", ours.into_bytes(), 2),
        ("first-loop's frozen bundle", frozen, 1),
    ];
    for (name, bytes, guns) in bundles {
        let set = content::load(&bytes).unwrap_or_else(|why| panic!("{name}: {}", why.message()));
        assert_eq!(
            (set.movements().len(), set.weapons().len()),
            (1, guns),
            "{name}"
        );
        let rules = sim::rules::Rules::take(&set.movements()[0]).expect("its movement table plays");
        let made = sim_wasm::Sim::create(&[7; sim::SEED_BYTES], sim_wasm::MODE_LOCAL, 0, &bytes);
        let sim = made.unwrap_or_else(|why| panic!("{name}: {}", why.message()));
        let row = sim.local().room().world().soldiers().rows()[usize::from(sim::PLAYER_SLOT)];
        assert_eq!(row.stamina, rules.stamina_full, "{name}");
        assert_eq!(row.weapon.stowed > 0, guns == 2, "{name}");
    }
}
