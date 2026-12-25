//! The static world's proof, natively (PM-0004-32): the trees this build makes and the rays it casts are the
//! committed lines, the hostile maps' among them (each written as a file, read by the loader, built or refused), and
//! the three rays of the cast's special paths. The committed counts are held to minimums, so a generator that
//! starves a kind of ray, or a cast that loses a sort of answer, fails here and is not committed as the new truth
//! (4B-RAY-COUNTS); and each special path's ray is held to its own path (4B-RAY-WASM). The
//! same check runs in WebAssembly through the test-only module (`packages/sim-worker/boundary/static-world.test.mjs`
//! under Node, `packages/e2e/tests/rules/static-world.spec.ts` in the browsers), so a target whose tree or whose one
//! ray differs is named by its map. Then the maps under `content/` (from 4b's step 8: the test scene), natively.

use std::path::{Path, PathBuf};

use content::map::Form;
use devtools::files::{read_plain, write_plain};
use devtools::world_proofs::{
    Cast, HOSTILE, PATHS, RAY_KINDS, RAYS, RayKind, SHAPES, SpecialPath, check, hostile,
    judge_taken, made, path_world,
};
use sim::collision::{MAX_TREE_DEPTH, RAY_REACH, RayHit, StaticWorld};
use sim::state_hash::fnv1a_64;

const FILE: &str = "static-world.txt";
/// The world of each map under `content/`, one line a map.
const CONTENT_WORLDS: &str = "content-worlds.txt";

fn folder() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("vectors")
}

/// A seeded map's line as the file holds it: per kind of ray how many were cast and how many met a shape, how many
/// answers were of each of the five sorts (a ramp, from inside, a zero part in the direction, a tie, held at its own
/// limit), and how many rays met a shape in all.
struct MapLine {
    shapes: usize,
    cast: [u32; 6],
    met: [u32; 6],
    sorts: [u32; 5],
    total: u32,
}

const SORTS: [&str; 5] = ["ramp", "inside", "zero", "tie", "limit"];

fn map_line(line: &str) -> MapLine {
    let words: Vec<&str> = line.split(' ').collect();
    assert_eq!(words.len(), 28, "{line}");
    let number = |word: &str| word.parse::<u32>().unwrap_or_else(|_| panic!("{line}"));
    assert_eq!(
        [words[0], words[2], words[4], words[6], words[8], words[25]],
        ["map", "shapes", "depth", "tree", "kinds", "rays"],
        "{line}"
    );
    let (mut cast, mut met, mut sorts) = ([0; 6], [0; 6], [0; 5]);
    for kind in 0..RAY_KINDS.len() {
        let (of, hit) = words[9 + kind].split_once('/').expect("cast/met");
        (cast[kind], met[kind]) = (number(of), number(hit));
    }
    for (at, name) in SORTS.into_iter().enumerate() {
        assert_eq!(words[15 + 2 * at], name, "{line}");
        sorts[at] = number(words[16 + 2 * at]);
    }
    MapLine {
        shapes: number(words[3]) as usize,
        cast,
        met,
        sorts,
        total: number(words[26]),
    }
}

/// The least a seeded map of 17 shapes or more must show, by its number in the file: per kind of ray how many met a
/// shape, then how many answers were a ramp, from inside, and with a zero part in the direction. Each is half of what
/// the first run with the kinds gave (change-set 4c-2, step 6-iii, seed 20261127), rounded down, so that another
/// seed passes and a starved kind fails. Ties have no row here: a seeded map shows 0 to 19 of them, which is no
/// minimum with teeth; they are held over the whole file below, and exactly on the hostile maps built for them.
const MINIMUMS: [(usize, [u32; 6], [u32; 3]); 8] = [
    (4, [4, 2, 6, 5, 161, 6], [66, 1, 173]),
    (5, [12, 8, 12, 26, 167, 17], [66, 2, 201]),
    (6, [51, 10, 40, 60, 158, 57], [60, 9, 253]),
    (7, [94, 17, 76, 84, 161, 91], [103, 27, 324]),
    (8, [91, 18, 74, 94, 154, 87], [103, 19, 319]),
    (9, [70, 14, 56, 69, 171, 83], [87, 20, 303]),
    (10, [30, 7, 27, 30, 170, 33], [64, 4, 224]),
    (11, [10, 4, 10, 11, 160, 7], [38, 1, 179]),
];
/// Ties over all seeded maps: half of the first run's 39.
const TIES_AT_LEAST: u32 = 19;
/// The hostile maps' ties, exactly (no seed draws them): every ray down onto the same box 512 times and onto the row
/// of 512 meets all 512 at one distance; of the two piles and the cube between them, every ray but the lone cube's.
const HOSTILE_TIES: [Option<u32>; 9] = [
    Some(512),
    Some(0),
    Some(0),
    Some(0),
    Some(511),
    Some(0),
    Some(512),
    None,
    Some(0),
];

#[test]
fn this_build_makes_the_committed_trees_and_rays() {
    let made = made();
    // SHAMBLE_WRITE_WORLD=1, and no other value, writes the file again (after a change that is meant to change a
    // tree or a ray; the change-set's report says why).
    if std::env::var("SHAMBLE_WRITE_WORLD").as_deref() == Ok("1") {
        write_plain(&folder(), FILE, made.as_bytes()).expect("the proof's file");
    }
    let bytes = read_plain(&folder(), FILE).unwrap_or_else(|why| panic!("{why}"));
    let committed = String::from_utf8(bytes).expect("text");
    assert_eq!(check(&committed), "");
    // The file is a proof of something: every map built, the full worlds among them, and rays that met shapes.
    let lines: Vec<&str> = committed.lines().collect();
    assert_eq!(lines.len(), 1 + SHAPES.len() + HOSTILE.len() + PATHS.len());
    assert_eq!(
        lines[0],
        format!(
            "shamble-static-world 2 {} {RAYS} {} {}",
            SHAPES.len(),
            HOSTILE.len(),
            PATHS.len()
        )
    );
    let maps: Vec<MapLine> = lines[1..=SHAPES.len()]
        .iter()
        .map(|line| map_line(line))
        .collect();
    for ((number, map), count) in maps.iter().enumerate().zip(SHAPES) {
        assert_eq!(map.shapes, count, "map {number}");
        // Every ray is of one kind, and no kind is starved: each is drawn a sixth of the time, and half of that
        // is asked.
        assert_eq!(map.cast.iter().sum::<u32>(), RAYS, "map {number}");
        assert!(
            map.cast.iter().all(|cast| *cast >= RAYS / 12),
            "map {number}: {:?}",
            map.cast
        );
        assert_eq!(map.met.iter().sum::<u32>(), map.total, "map {number}");
        // A limit takes in its own end: every answer is met again with the limit at its own distance, and by
        // nothing one float nearer.
        assert_eq!(map.sorts[4], map.total, "map {number}");
        // Down the plane of a shape's own face a ray touches that shape at the least: every one meets a shape.
        let plane = RayKind::FacePlane as usize;
        if count > 0 {
            assert_eq!(map.met[plane], map.cast[plane], "map {number}");
        }
    }
    // No shape, no hit; a full world is met by more than a third of the rays.
    assert_eq!((maps[0].total, maps[0].sorts), (0, [0; 5]));
    assert!(
        maps[7].total > RAYS / 3 && maps[8].total > RAYS / 3,
        "{} {}",
        maps[7].total,
        maps[8].total
    );
    for (number, met, sorts) in MINIMUMS {
        let map = &maps[number];
        assert!(map.shapes >= 17, "map {number}");
        for kind in RAY_KINDS {
            let (got, least) = (map.met[kind as usize], met[kind as usize]);
            assert!(
                least > 0 && got >= least,
                "map {number}: {got} {kind:?} rays met a shape, and at least {least} must"
            );
        }
        for (sort, least) in sorts.into_iter().enumerate() {
            let got = map.sorts[sort];
            assert!(
                least > 0 && got >= least,
                "map {number}: {got} answers of the sort {:?}, and at least {least} must be",
                SORTS[sort]
            );
        }
    }
    let ties: u32 = maps.iter().map(|map| map.sorts[3]).sum();
    assert!(
        ties >= TIES_AT_LEAST,
        "{ties} ties over the seeded maps, and at least {TIES_AT_LEAST} must be"
    );
    // The hostile maps: the loader takes every one; the builder refuses the chain alone, and by its depth; the
    // chain's first 31 cubes are the deepest tree a world may have.
    let hostile_lines = &lines[1 + SHAPES.len()..][..HOSTILE.len()];
    let digest = |word: &str| word.len() == 16 && word.bytes().all(|byte| byte.is_ascii_hexdigit());
    for (at, line) in hostile_lines.iter().enumerate() {
        let shapes = [512, 512, 512, 512, 512, 512, 512, 34, 31][at];
        let head = format!("hostile {at} shapes {shapes} ");
        let rest = line.strip_prefix(&head).unwrap_or_else(|| panic!("{line}"));
        if at == 7 {
            assert_eq!(
                rest,
                "refused: the tree over the map's shapes is 34 deep, and at most 31 is taken: its shapes are spread \
                 too unevenly"
            );
            continue;
        }
        let ["depth", depth, "tree", tree, "ties", ties] =
            rest.split(' ').collect::<Vec<&str>>()[..]
        else {
            panic!("{line}");
        };
        assert_eq!(ties.parse::<u32>().ok(), HOSTILE_TIES[at], "{line}");
        let depth: u32 = depth.parse().expect("a depth");
        let fits = if at == 8 {
            depth == 31
        } else {
            (10..=31).contains(&depth)
        };
        assert!(fits && digest(tree), "{line}");
    }
    // The three paths' lines: the ray's numbers and "none", then its twin's numbers, the shape and where it is met.
    let met_at = ["36400000", "49800000", "497fffff"];
    for ((number, line), path) in lines[1 + SHAPES.len() + HOSTILE.len()..]
        .iter()
        .enumerate()
        .zip(PATHS)
    {
        let head = format!("path {number} {} ray ", path.name);
        let rest = line.strip_prefix(&head).unwrap_or_else(|| panic!("{line}"));
        let [ray, "none", "twin", twin, "shape", "0", "t", t] =
            rest.split(' ').collect::<Vec<&str>>()[..]
        else {
            panic!("{line}");
        };
        assert_eq!(t, met_at[number], "{line}");
        assert!(ray.len() == 62 && twin.len() == 62 && ray != twin, "{line}");
    }
}

/// Each committed ray takes the path it is named for, and no other (the advisor agent's condition on step 6-iii).
/// Its numbers pull that path's trigger alone; it meets nothing; and its twin, the same cast but for one number one
/// float away, meets the shape at the distance the plain geometry gives. So a ray that came to "nothing" another
/// way (a miss, a cast refused whole) fails by its twin, and one that pulls two triggers fails by its triggers.
#[test]
fn each_committed_ray_takes_its_own_special_path_and_no_other() {
    let next_below = |value: f32| f32::from_bits(value.to_bits() - 1);
    let met_at = [3.0 / RAY_REACH, RAY_REACH, next_below(RAY_REACH)];
    for (path, met_at) in PATHS.into_iter().zip(met_at) {
        let world = StaticWorld::build(&path_world(path.path)).expect("the path's world");
        let solid = world.solids()[0];
        // The three triggers, read off a cast's numbers: a number beyond the reach; a limit beyond it; and, at a
        // ramp, a height above its floor whose product with its length is no `f32` (the rays stand at the ramp's
        // low corner on x, so the test's other product is zero).
        let triggers = |cast: &Cast| {
            let [.., limit] = cast.numbers();
            let beyond = cast.numbers()[..6]
                .iter()
                .any(|value| !(-RAY_REACH..=RAY_REACH).contains(value));
            let product = (cast.origin[1] - solid.min[1]) * (solid.max[0] - solid.min[0]);
            [
                beyond,
                limit > RAY_REACH,
                solid.form != Form::Box && !product.is_finite(),
            ]
        };
        let own = match path.path {
            SpecialPath::BeyondTheReach => [true, false, false],
            SpecialPath::LimitCut => [false, true, false],
            SpecialPath::RampOverflow => [false, false, true],
        };
        assert_eq!(triggers(&path.ray), own, "{}", path.name);
        // The limit's twin keeps the endless limit (both are cut, and the two answers show where); the other two
        // twins pull no trigger at all.
        let twin = if path.path == SpecialPath::LimitCut {
            own
        } else {
            [false; 3]
        };
        assert_eq!(triggers(&path.twin), twin, "{}", path.name);
        let apart: Vec<(f32, f32)> = path
            .ray
            .numbers()
            .into_iter()
            .zip(path.twin.numbers())
            .filter(|(ray, twin)| ray.to_bits() != twin.to_bits())
            .collect();
        let [(ray, twin)] = apart[..] else {
            panic!("{}: {apart:?}", path.name);
        };
        assert_eq!(ray.to_bits().abs_diff(twin.to_bits()), 1, "{}", path.name);
        assert_eq!(path.ray.answer(&world), None, "{}", path.name);
        assert_eq!(
            path.twin.answer(&world),
            Some(RayHit {
                shape: 0,
                t: met_at
            }),
            "{}",
            path.name
        );
    }
    // By the plain geometry the limit's ray meets its box one float beyond the reach, and the ramp's ray its slope's
    // low edge at its own height, which is the limit: neither is a miss.
    let [_, cut, ramp] = PATHS;
    assert_eq!(
        (-1.0 - cut.ray.origin[0]) / cut.ray.direction[0],
        f32::from_bits(RAY_REACH.to_bits() + 1)
    );
    assert_eq!(ramp.ray.origin[1], ramp.ray.limit);
}

#[test]
fn every_hostile_map_is_one_the_judge_passes_and_the_list_ends_where_it_says() {
    for (at, name) in HOSTILE.into_iter().enumerate() {
        let map = hostile(at).unwrap_or_else(|| panic!("{name}: not made"));
        // Built, but for the chain (the judge's `false`: a tree too deep, refused by name).
        assert_eq!(judge_taken(&map), Ok(at != 7), "{name}");
    }
    assert!(hostile(HOSTILE.len()).is_none());
    // The judge has teeth where a map is none the loader takes: a shape without thickness is the builder's own
    // refusal, and no tree's depth.
    let mut flat = hostile(0).expect("the first hostile map");
    flat.shapes[3].max[1] = flat.shapes[3].min[1];
    assert_eq!(
        judge_taken(&flat),
        Err(
            "the world refuses it for more than its tree's depth: shape 3 of the map has no thickness on one of its \
             axes"
            .to_owned()
        )
    );
}

#[test]
fn the_check_names_the_first_map_that_differs() {
    let made = made();
    let line = made.lines().nth(8).expect("the eighth map");
    let (head, digest) = line.rsplit_once(' ').expect("a digest");
    let other = made.replace(line, &format!("{head} {}", "0".repeat(digest.len())));
    assert_eq!(
        check(&other),
        format!("this build gives\n  {line}\nand the file has\n  {head} 0000000000000000")
    );
    let short = made.lines().take(5).collect::<Vec<&str>>().join("\n");
    assert_eq!(
        check(&short),
        "this build gives 25 lines and the file has 5"
    );
    assert_eq!(check(&made), "");
}

/// The test scene, the first map under `content/` (4b's step 8), through the loader and the world's builder: built
/// within the depth a world may have, passed by the judge (a ray straight down onto the middle of every shape meets
/// what a search of every shape meets), and its tree the committed one (`vectors/content-worlds.txt`, natively only;
/// `SHAMBLE_WRITE_WORLD=1`, and no other value, writes it again after a change to the map that is meant to change
/// it, and the change-set's report says why).
#[test]
fn the_test_scene_builds_the_world_whose_tree_is_committed() {
    let maps = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../content/maps");
    let text = read_plain(&maps, "test-scene.json").unwrap_or_else(|why| panic!("{why}"));
    let Ok(content::Document::Map(map)) = content::load_file("maps/test-scene.json", &text) else {
        panic!("the loader takes the test scene");
    };
    assert_eq!(judge_taken(&map), Ok(true));
    let world = StaticWorld::build(&map).unwrap_or_else(|why| panic!("{}", why.message()));
    assert!(
        world.tree_depth() <= MAX_TREE_DEPTH,
        "{}",
        world.tree_depth()
    );
    let made = format!(
        "test-scene shapes {} depth {} tree {:016x}\n",
        map.shapes.len(),
        world.tree_depth(),
        fnv1a_64(&world.tree_bytes())
    );
    if std::env::var("SHAMBLE_WRITE_WORLD").as_deref() == Ok("1") {
        write_plain(&folder(), CONTENT_WORLDS, made.as_bytes()).expect("the worlds' file");
    }
    let committed = String::from_utf8(
        read_plain(&folder(), CONTENT_WORLDS).unwrap_or_else(|why| panic!("{why}")),
    )
    .expect("text");
    assert_eq!(
        committed, made,
        "the test scene's world is not the committed one"
    );
}
