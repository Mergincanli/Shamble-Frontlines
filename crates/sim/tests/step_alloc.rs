//! Row 24 (rust-reviewer's 11.7): the movement takes no memory, counted and not inferred, with a global allocator
//! that counts around the system's: 1,800 ticks (a minute) of 12 scripted soldiers on his yard, walking, sprinting,
//! jumping, stepping up, pushing one another and starting inside shapes, each stepped by `step_soldier` and the
//! push by `push_pass`, with the player's world stepped by `World::authority_step` beside them, armed with the made
//! test gun (its spread turns every shot) and firing for a third of the minute, so the shots' phase, its draws and
//! its list run in the count (the shot's pull request); and the totality case
//! (the advisor agent's ruling 2, condition 5): a fed row whose speed is (f32::MAX, NaN) and whose pull is
//! (infinity, 0) steps 30 ticks with no panic and nothing taken. NaN's bits are not claimed equal across targets:
//! honest play never makes one. And since the dummy and the hit, a match with a dummy: his shots meet its body,
//! fell it, and it stands again, over and over, with nothing taken.
//!
//! It is a test binary of its own because a program has one global allocator, and the count is kept per thread
//! because the test harness allocates on its own threads while a test runs.

// A global allocator cannot be written without `unsafe`; the workspace denies it everywhere else, and this file is
// a test that ships nowhere.
#![allow(unsafe_code)]

use std::alloc::{GlobalAlloc, Layout, System};
use std::cell::Cell;
use std::hint::black_box;

use content::map::{Bounds, Form, MapDocument, Shape, Toward};
use sim::body::QueryCounts;
use sim::collision::{MAX_SHAPES, StaticWorld};
use sim::movement::{Intent, push_pass, step_soldier};
use sim::rules::Rules;
use sim::soldiers::{ALIVE, GROUNDED, Soldiers, spawn_points, target_spawns};
use sim::vec::V3;
use sim::weapon::Gun;
use sim::{
    BUTTON_AIM, BUTTON_FIRE, BUTTON_JUMP, BUTTON_SPRINT, BUTTONS, MatchSetup, PlayerCommand,
    SEED_BYTES, World,
};

thread_local! {
    /// Calls on this thread that took memory: `alloc`, `alloc_zeroed` and `realloc`. A constant start value, so the
    /// counter itself never allocates and has nothing to tear down.
    static TAKEN: Cell<u64> = const { Cell::new(0) };
}

fn count() {
    // A thread that is ending may no longer have the counter; such a call is not this test's.
    let _ = TAKEN.try_with(|taken| taken.set(taken.get().wrapping_add(1)));
}

fn taken() -> u64 {
    TAKEN.with(Cell::get)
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

/// His movement table, as the repository's content holds it.
fn his() -> Rules {
    let text = include_str!("../../../content/movement/soldier.json");
    match content::bundle::load_file("movement/soldier.json", text.as_bytes()) {
        Ok(content::bundle::Document::Movement(movement)) => {
            Rules::take(&movement).expect("his table plays")
        }
        other => panic!("his movement table: {other:?}"),
    }
}

/// The prototype's yard (rust-reviewer's rr-body-proto-7.rs:41-62), ranked as written, with one spawn.
fn yard() -> MapDocument {
    let b = |min: [f64; 3], max: [f64; 3]| (min, max, Form::Box);
    let r = |min: [f64; 3], max: [f64; 3]| {
        (
            min,
            max,
            Form::Ramp {
                rises_toward: Toward::PlusX,
            },
        )
    };
    let blocks = [
        b([30.0, 0.0, -10.0], [32.0, 0.55, -8.0]),
        b([34.0, 0.0, -10.0], [36.0, 0.56, -8.0]),
        b([30.0, 0.0, -4.0], [33.0, 2.9, -1.0]),
        b([35.0, 0.0, -4.0], [38.0, 3.05, -1.0]),
        b([40.0, 0.0, -4.0], [43.0, 3.1, -1.0]),
        b([30.0, 0.0, 4.0], [30.2, 2.5, 10.0]),
        r([41.0, 0.0, 4.0], [45.0, 1.0, 8.0]),
        b([45.0, 0.0, 4.0], [49.0, 1.0, 8.0]),
    ];
    MapDocument {
        id: "yard".to_owned(),
        bounds: Bounds {
            min: [-100.0, 0.0, -100.0],
            max: [100.0, 40.0, 100.0],
        },
        spawns: vec![content::map::Spawn {
            id: "a".to_owned(),
            at: [20.0, 0.0, 0.0],
            facing_deg: 90.0,
        }],
        shapes: blocks
            .iter()
            .enumerate()
            .map(|(at, &(min, max, form))| Shape {
                id: format!("s{at:03}"),
                min,
                max,
                form,
            })
            .collect(),
        regions: Vec::new(),
    }
}

#[test]
fn the_movement_takes_no_memory() {
    let rules = his();
    let map = yard();
    let statics = StaticWorld::build(&map).expect("the yard builds");
    // Twelve soldiers: walkers toward the steps, sprinters, jumpers at the ledges, two pairs that push, a walker up
    // the ramp, and two that start inside the ledges.
    // Each soldier's start (x, z), his wish, whether he sprints and whether he jumps.
    type Script = (f32, f32, (f32, f32), bool, bool);
    let starts: [Script; 12] = [
        (28.0, -9.0, (1.0, 0.0), false, false),
        (32.0, -9.5, (1.0, 0.0), true, false),
        (34.0, -2.5, (1.0, 0.0), false, true),
        (39.0, -2.5, (1.0, 0.0), true, true),
        (60.0, 0.0, (1.0, 0.0), false, false),
        (60.3, 0.0, (-1.0, 0.0), false, false),
        (60.0, 3.0, (0.0, 0.0), false, false),
        (60.0, 3.0, (0.0, 0.0), false, false),
        (38.0, 6.0, (1.0, 0.0), true, false),
        (25.0, 7.0, (1.0, 0.3), true, true),
        (37.0, -2.5, (1.0, 0.0), false, false),
        (31.5, -2.5, (-1.0, 0.0), false, true),
    ];
    let mut soldiers = Soldiers::<48>::new();
    for (slot, &(x, z, _, _, _)) in (0..).zip(&starts) {
        let id = soldiers
            .spawn(slot, V3::new(x, 0.0, z), [1.0, 0.0])
            .expect("a free slot");
        let row = soldiers.resolve_mut(id).expect("just spawned");
        row.flags |= GROUNDED;
        row.stamina = rules.stamina_full;
    }
    let setup = MatchSetup {
        seed: [7; SEED_BYTES],
        start_tick: 0,
    };
    let mut world = World::new(&setup, &rules, &spawn_points(&map));
    let (mut counts, mut found) = (QueryCounts::default(), [0; MAX_SHAPES]);
    let mut presses = [0u8; BUTTONS];
    // His world carries the made test gun: 0.05 rad of spread from the hip and 0.02 at the sights.
    let made = match content::bundle::load_file(
        "weapons/test-smg.json",
        content::weapon::TEST_TEXT.as_bytes(),
    ) {
        Ok(content::bundle::Document::Weapon(weapon)) => {
            Gun::take(&weapon).expect("the made gun plays")
        }
        other => panic!("the made gun's table: {other:?}"),
    };
    let armed = Rules {
        gun: Some(made),
        ..rules.clone()
    };
    let mut shots = 0_usize;

    // The control: the counter sees an allocation when there is one.
    let before = taken();
    let seen = black_box(Vec::<u8>::with_capacity(64));
    assert_eq!(
        taken() - before,
        1,
        "the counting allocator does not see an allocation"
    );
    drop(seen);

    let before = taken();
    for tick in 0..1_800_u32 {
        for (slot, &(_, _, wish, sprint, jumps)) in (0..).zip(&starts) {
            let Some(row) = soldiers.occupied_mut(slot) else {
                continue;
            };
            let turn = if (tick / 90) % 2 == 0 { 1.0 } else { -1.0 };
            let intent = Intent {
                wish: (wish.0 * turn, wish.1 * turn),
                sprint,
                jump: jumps && tick % 45 == 0,
                aim: false,
            };
            step_soldier(&rules, &statics, &mut counts, &mut found, row, intent);
        }
        push_pass(&rules, &statics, &mut counts, &mut found, &mut soldiers);
        let [low, ..] = u32::to_le_bytes(tick);
        presses[BUTTON_JUMP] = presses[BUTTON_JUMP].wrapping_add(u8::from(tick % 40 == 0));
        let held = |on: bool, button: usize| if on { 1 << button } else { 0 };
        let command = PlayerCommand {
            buttons: held(tick % 300 < 150, BUTTON_SPRINT)
                | held(tick % 200 < 70, BUTTON_FIRE)
                | held(tick % 400 >= 300, BUTTON_AIM),
            presses,
            move_x: (low % 120) as i8,
            move_y: 60,
            ..PlayerCommand::NONE
        };
        world.authority_step(&armed, &statics, &mut counts, &[command]);
        shots += world.shots().len();
        black_box(world.shared_hash());
        black_box(world.state_hash());
    }
    assert_eq!(taken() - before, 0, "the movement took memory");
    assert!(counts.queries > 1_800 * 12, "{counts:?}");
    // The shots' phase ran: a third of the minute's ticks held fire, at the made gun's 0.09 s.
    assert!(shots > 150, "{shots} shots");

    // The totality case: a fed row with a speed and a pull that are no honest numbers.
    let id = soldiers
        .resolve_mut(sim::ids::SoldierId {
            slot: 0,
            generation: 1,
        })
        .expect("slot 0");
    id.velocity = V3::new(f32::MAX, 0.0, f32::NAN);
    id.pull = [f32::INFINITY, 0.0];
    let before = taken();
    for _ in 0..30 {
        let row = soldiers.occupied_mut(0).expect("slot 0");
        step_soldier(
            &rules,
            &statics,
            &mut counts,
            &mut found,
            row,
            Intent {
                wish: (1.0, 0.0),
                sprint: true,
                jump: false,
                aim: false,
            },
        );
        push_pass(&rules, &statics, &mut counts, &mut found, &mut soldiers);
    }
    assert_eq!(taken() - before, 0, "a fed row took memory");
}

/// The dummy and the hit (the advisor agent's condition 8 for its step 2): his yard with a dummy's spawn 5 m ahead of
/// his, his SMG and his tables (100 points, 4 s down): fire held for 600 ticks fells the dummy again and again, and
/// it stands again each time, with the cast against the rows in place, the hits, the falls and the returns all in
/// the count, and no memory taken.
#[test]
fn a_hit_a_fall_and_a_return_take_no_memory() {
    let mut map = yard();
    map.spawns.push(content::map::Spawn {
        id: "target_lane".to_owned(),
        at: [25.0, 0.0, 0.0],
        facing_deg: 270.0,
    });
    let statics = StaticWorld::build(&map).expect("the yard builds");
    let gun = match content::bundle::load_file(
        "weapons/smg.json",
        include_str!("../../../content/weapons/smg.json").as_bytes(),
    ) {
        Ok(content::bundle::Document::Weapon(weapon)) => Gun::take(&weapon).expect("his SMG plays"),
        other => panic!("his SMG's table: {other:?}"),
    };
    let rules = Rules {
        gun: Some(gun),
        targets: target_spawns(&map),
        ..his()
    };
    let setup = MatchSetup {
        seed: [3; SEED_BYTES],
        start_tick: 0,
    };
    let mut world = World::new(&setup, &rules, &spawn_points(&map));
    let mut counts = QueryCounts::default();
    let fire = PlayerCommand {
        buttons: 1 << BUTTON_FIRE,
        ..PlayerCommand::NONE
    };
    let (mut hits, mut falls, mut returns) = (0_usize, 0_usize, 0_usize);
    let before = taken();
    for _ in 0..600 {
        let was = world.soldiers().rows()[1];
        world.authority_step(&rules, &statics, &mut counts, &[fire]);
        let now = world.soldiers().rows()[1];
        hits += world.shots().iter().filter(|shot| shot.damage > 0).count();
        falls += usize::from(was.flags & ALIVE != 0 && now.flags & ALIVE == 0);
        returns += usize::from(now.generation != was.generation);
        black_box(world.state_hash());
    }
    assert_eq!(taken() - before, 0, "a hit, a fall or a return took memory");
    assert!(
        falls >= 3 && returns >= 3,
        "{falls} falls, {returns} returns"
    );
    assert!(hits >= 13 * falls, "{hits} hits");
}
