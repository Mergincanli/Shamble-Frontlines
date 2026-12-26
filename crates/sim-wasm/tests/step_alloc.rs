//! "Nothing is allocated per tick" for local play's one step, counted and not inferred: a global allocator that
//! counts, around the system's. The step runs the whole exchange (the endpoint's command through the codec and the
//! loopback, the room's checks and queue, the world's step, the snapshot back, the block), so this is the count
//! for all of them together, with a move and a cursor ray in every post: the endpoint's cast and the soldier's walk
//! run in every tick (netcode-architect's T2-10).
//!
//! A test binary of its own, because a program has one global allocator; the count is kept per thread, because the
//! test harness allocates on its own threads while a test runs.

// A global allocator cannot be written without `unsafe`; the workspace denies it everywhere else, and this file is
// a test that ships nowhere.
#![allow(unsafe_code)]

use std::alloc::{GlobalAlloc, Layout, System};
use std::cell::Cell;

use client_endpoint::post::{Post, PostRay};
use sim::aim::AimCm;
use sim::collision::StaticWorld;
use sim::rules::Rules;
use sim::soldiers::{ALIVE, spawn_points, target_spawns};
use sim::weapon::Gun;
use sim::{BUTTONS, MatchSetup, PLAYER_SLOT, SEED_BYTES};
use sim_wasm::local_match::{LocalMatch, loopback};

thread_local! {
    /// Calls on this thread that took memory: `alloc`, `alloc_zeroed` and `realloc`. A constant start value, so the
    /// counter itself never allocates.
    static TAKEN: Cell<u64> = const { Cell::new(0) };
}

fn count() {
    // A thread that is ending may no longer have the counter; such a call is not this test's.
    let _ = TAKEN.try_with(|taken| taken.set(taken.get().wrapping_add(1)));
}

struct Counting;

// SAFETY: every call is passed to the system allocator unchanged, with the caller's own arguments, so its contract
// is the system allocator's; the only thing added is a count in a thread-local number.
unsafe impl GlobalAlloc for Counting {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        count();
        // SAFETY: the caller's contract for `alloc`, passed on.
        unsafe { System.alloc(layout) }
    }

    unsafe fn alloc_zeroed(&self, layout: Layout) -> *mut u8 {
        count();
        // SAFETY: the caller's contract for `alloc_zeroed`, passed on.
        unsafe { System.alloc_zeroed(layout) }
    }

    unsafe fn realloc(&self, ptr: *mut u8, layout: Layout, new_size: usize) -> *mut u8 {
        count();
        // SAFETY: the caller's contract for `realloc`, passed on.
        unsafe { System.realloc(ptr, layout, new_size) }
    }

    unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
        // SAFETY: the caller's contract for `dealloc`, passed on.
        unsafe { System.dealloc(ptr, layout) }
    }
}

#[global_allocator]
static ALLOCATOR: Counting = Counting;

#[test]
fn a_tick_of_the_local_match_takes_no_memory_once_the_match_is_warm() {
    // The control: the counter sees an allocation when there is one.
    let before = TAKEN.get();
    drop(std::hint::black_box(Vec::<u8>::with_capacity(64)));
    assert_eq!(
        TAKEN.get() - before,
        1,
        "the counting allocator does not see an allocation"
    );

    let seed = [7; SEED_BYTES];
    let setup = MatchSetup {
        seed,
        start_tick: 0,
    };
    // The match is made on the content crate's test bundle, as a local match is always made on its content: the
    // map's static world (the room keeps it and checks each command's aim against its bounds), the movement
    // document's rules and the map's spawn table (his soldier stands at the first spawn).
    let bundle = content::bundle::test_bundle();
    let set = content::load(bundle.as_bytes()).expect("the test bundle loads");
    let map = set.map("test-scene").expect("the test map");
    let statics = StaticWorld::build(map).expect("it builds");
    let rules = Rules::take(&set.movements()[0]).expect("its movement table plays");
    // And its weapon document's gun, as a local match is made: his weapon's step runs in every tick too.
    let rules = Rules {
        gun: Some(Gun::take(&set.weapons()[0]).expect("its weapon plays")),
        ..rules
    };
    let mut local = LocalMatch::new(&setup, 0, 0, loopback(), rules, statics, &spawn_points(map))
        .expect("no padding is allowed");
    let mut presses = [0u8; BUTTONS];
    let mut step = |local: &mut LocalMatch, number: u32| {
        // A press every tick, round the buttons, and every bit pattern of the held buttons in turn.
        let button = number as usize % BUTTONS;
        presses[button] = presses[button].wrapping_add(1);
        let buttons = number as u16;
        // A move that turns every second, round the keyboard's eight directions, so he walks the map and meets it.
        const MOVES: [(i8, i8); 8] = [
            (127, 0),
            (89, 89),
            (0, 127),
            (-89, 89),
            (-127, 0),
            (-89, -89),
            (0, -127),
            (89, -89),
        ];
        let (move_x, move_y) = MOVES[number as usize / 30 % MOVES.len()];
        // A ray of another kind each tick: down onto the map at a point that wanders over it (a shape or the
        // floor), to the sky (it meets nothing), six numbers that are no ray, one so flat that it crosses the floor
        // far outside the map (held to the bounds), and no ray at all.
        let wander = (number % 97) as f32 - 48.0;
        let ray = match number % 5 {
            0 => [wander, 15.0, -wander, 0.25, -1.0, 0.125],
            1 => [wander, 15.0, 0.0, 0.5, 1.0, 0.0],
            2 => [wander, f32::NAN, 0.0, 0.0, -1.0, 0.0],
            3 => [0.0, 15.0, wander, 1.0, -1.0e-3, 0.0],
            _ => [0.0; 6],
        };
        local.set_post(Post {
            number,
            buttons,
            presses,
            move_x,
            move_y,
            ray: PostRay::from_numbers(ray),
            view: [number, number % 3 * 0x8000],
        });
        local.step(f64::from(number));
    };
    // The join and the first commands size what is reused: the token and the mode id of the join exchange, and
    // the room's two lists.
    let before = TAKEN.get();
    for number in 0..3 {
        step(&mut local, number);
    }
    let warm_up = TAKEN.get() - before;
    assert!(
        (1..=8).contains(&warm_up),
        "the first three steps took memory {warm_up} times"
    );

    // Ten minutes of ticks at 30 a second: not one more. The shared hash is read after every tick, as a replay
    // reads it: it takes no memory either, from its first call on (it has no buffer).
    let before = TAKEN.get();
    let (mut hashes, mut shots, mut gap) = (0u64, 0u32, 0u16);
    // The reloads that ran to their end: the script presses the reload button too, once in every 16 ticks.
    let (mut loads, mut reload) = (0u32, 0u16);
    // The shots that reached the block: each went through the snapshot's codec and the endpoint (the shot's pull
    // request, the advisor agent's condition 14), read from the header's count.
    let count_at = client_endpoint::layout::field("header", "shot_count")
        .expect("the header counts the shots")
        .offset as usize;
    let mut carried = 0u32;
    for number in 3..18_003 {
        // A gun put in between two ticks (the gun tuning panel) takes no memory either: here the match's own again.
        let gun = *local.room().gun(0).expect("the bundle's gun");
        local.set_gun(0, gun);
        step(&mut local, number);
        hashes ^= local.shared_hash();
        let weapon = local.room().world().soldiers().rows()[usize::from(PLAYER_SLOT)].weapon;
        (shots, gap) = (shots + u32::from(weapon.cooldown > gap), weapon.cooldown);
        loads += u32::from(reload > 0 && weapon.reload == 0);
        reload = weapon.reload;
        let block = local.block();
        let word = [0, 1, 2, 3].map(|at| block[count_at + at]);
        carried += u32::from_le_bytes(word);
    }
    assert_eq!(
        TAKEN.get() - before,
        0,
        "a later step or its hash took memory"
    );
    assert_ne!(std::hint::black_box(hashes), 0);
    assert_eq!(local.room().counters().commands_run, 18_002);
    assert_eq!(local.room().counters().refused(), 0);
    // The run did the work it counts: his gun fired and was loaded, a fifth of the rays met nothing and a fifth were no ray, his
    // row holds an aim, and he has walked off his spawn.
    assert!(shots > 400 && loads > 200, "{shots} shots, {loads} reloads");
    assert_eq!(carried, shots, "every shot reached the block, once");
    let readout = local.endpoint().readout();
    assert!(readout.rays_missed > 3_500 && readout.rays_refused > 3_500);
    let row = local.room().world().soldiers().rows()[usize::from(PLAYER_SLOT)];
    assert_ne!(row.aim_cm, AimCm::NONE);
    let spawn = spawn_points(map)[0].at;
    assert_ne!((row.position.x, row.position.z), (spawn.x, spawn.z));
}

/// The same count with a dummy (the dummy and the hit; the rust-reviewer's Low): the game's own content in the mode
/// with the map's targets, so the yard's dummy stands at target_yard (22, 0, 1), and the fire button held with a
/// cursor ray onto its chest. Its hits, falls and returns, the other soldiers' records through the codec, the
/// endpoint and the block, and NC-6's check of every command run in every tick; after the warm-up, ten minutes of
/// ticks take no memory.
#[test]
fn a_tick_with_the_yard_s_dummy_falling_and_standing_again_takes_no_memory() {
    let file = |path: &str, text: &[u8]| content::load_file(path, text).expect("it loads");
    let content::Document::Map(map) = file(
        "maps/test-scene.json",
        include_bytes!("../../../content/maps/test-scene.json"),
    ) else {
        panic!("the test scene is a map");
    };
    let content::Document::Movement(movement) = file(
        "movement/soldier.json",
        include_bytes!("../../../content/movement/soldier.json"),
    ) else {
        panic!("his movement table");
    };
    let content::Document::Weapon(weapon) = file(
        "weapons/smg.json",
        include_bytes!("../../../content/weapons/smg.json"),
    ) else {
        panic!("his SMG's table");
    };
    let rules = Rules {
        gun: Some(Gun::take(&weapon).expect("his SMG plays")),
        targets: target_spawns(&map),
        ..Rules::take(&movement).expect("his movement table plays")
    };
    let statics = StaticWorld::build(&map).expect("it builds");
    let setup = MatchSetup {
        seed: [7; SEED_BYTES],
        start_tick: 0,
    };
    let mut local = LocalMatch::new(
        &setup,
        0,
        0,
        loopback(),
        rules,
        statics,
        &spawn_points(&map),
    )
    .expect("no padding is allowed");
    let mut presses = [0u8; BUTTONS];
    let mut step = |local: &mut LocalMatch, number: u32| {
        // From above and behind him onto the dummy's chest, 1.2 m up; fire held, pressed once.
        if number == 3 {
            presses[sim::BUTTON_FIRE] = presses[sim::BUTTON_FIRE].wrapping_add(1);
        }
        local.set_post(Post {
            number,
            buttons: 1 << sim::BUTTON_FIRE,
            presses,
            move_x: 0,
            move_y: 0,
            ray: PostRay::from_numbers([22.0, 20.0, -14.0, 0.0, -18.8, 15.0]),
            // The view time of a page that draws a tick and a half in the past.
            view: [number.saturating_sub(2), 0x8000],
        });
        local.step(f64::from(number));
    };
    for number in 0..30 {
        step(&mut local, number);
    }
    let before = TAKEN.get();
    let (mut hits, mut falls, mut returns) = (0u32, 0u32, 0u32);
    for number in 30..18_030 {
        let was = local.room().world().soldiers().rows()[1];
        step(&mut local, number);
        let now = local.room().world().soldiers().rows()[1];
        falls += u32::from(was.flags & ALIVE != 0 && now.flags & ALIVE == 0);
        returns += u32::from(now.generation != was.generation);
        let shots = local.room().world().shots().iter();
        hits += shots.filter(|shot| shot.damage > 0).count() as u32;
        std::hint::black_box(local.shared_hash());
    }
    assert_eq!(TAKEN.get() - before, 0, "a tick with the dummy took memory");
    // The run did the work it counts: many hits, many falls, as many returns but the one still lying down, and no
    // aim refused or taken as none.
    println!("with the yard's dummy: {hits} hits, {falls} falls, {returns} returns");
    assert!(hits > 1_000 && falls > 50, "{hits} hits, {falls} falls");
    assert!(
        returns + 1 >= falls && returns <= falls,
        "{falls} falls, {returns} returns"
    );
    let counters = local.room().counters();
    assert_eq!((counters.refused(), counters.aims_dropped), (0, 0));
}
