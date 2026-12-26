//! PM-0004-60, the simulation's half (netcode-architect's H2): the world's step fed commands directly, with no room
//! before it to turn any away. So it meets what a room refuses: moves past the reach (every pair of two `i8`, by a
//! counter and counted, (-128, -128) among them), aims anywhere an aim's type can hold, far outside the map
//! included, any held bit, press counters that jump anywhere, and none, one, two or three commands in a tick.
//!
//! Held: no panic; every number of the state finite after every tick; and his soldier inside the map, where its edge
//! rule keeps him: his centre no nearer a side of the bounds than his radius, his feet on or above the ground and
//! his head under the top. The sights rule on every tick: he aims exactly when the record holds the aiming button,
//! an aiming soldier never sprints, and an aimed tick never leaves him faster than he was, past the aimed walk.
//! And the run is no standstill: he walks, sprints, aims and jumps on what the commands hold.
//!
//! The match has his two guns. On every tick his weapon's bytes are ones the guns' step can leave, he never sprints
//! while the record holds the fire button, no shot leaves on two ticks in a row, a magazine gives no more shots than it
//! holds and none in a reload, and no other row's weapon moves; no swap skips a reload, brings a round or undoes a miss
//! (`turn`); shots, waits after a sprint, kept clicks, swaps and whole reloads of both guns all come up.
//!
//! Mustafa's DEPART-4C b (2026-11-28): 2,000,000 commands per CI run, in the release line (the mark's 10 million are
//! a nightly job's, and the mark stays open in lane 1's status file, PM-0004-60, until that job runs); a debug build
//! feeds 20,000.

use sim::aim::AimCm;
use sim::body::QueryCounts;
use sim::collision::StaticWorld;
use sim::rules::Rules;
use sim::soldiers::{AIMING, ALL_FLAGS, GROUNDED, SPRINTING, spawn_points};
use sim::weapon::{self, Gun, Weapon};
use sim::{
    BUTTON_AIM, BUTTON_FIRE, BUTTON_JUMP, BUTTON_RELOAD, BUTTON_SWAP, BUTTONS, MatchSetup,
    PLAYER_SLOT, PlayerCommand, SEED_BYTES, Secret, SpawnPoint, StateSink, World,
};

/// How many commands the run feeds.
const COMMANDS: u64 = if cfg!(debug_assertions) {
    20_000
} else {
    2_000_000
};
/// A tick in the units his gun's timers count.
const TICK_UNITS: u16 = 100;
/// A match's length in ticks: a minute, so the run starts from every spawn of the scene many times over.
const TICKS: u32 = 1_800;

/// splitmix64: a fixed stream, so a failure names its tick and comes again.
struct Random(u64);

impl Random {
    fn next(&mut self) -> u64 {
        self.0 = self.0.wrapping_add(0x9E37_79B9_7F4A_7C15);
        let mixed = (self.0 ^ (self.0 >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        let mixed = (mixed ^ (mixed >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        mixed ^ (mixed >> 31)
    }

    fn below(&mut self, bound: u64) -> u64 {
        self.next() % bound
    }
}

/// The repository's own test scene, his movement table and his two guns, read by the game's loader: the rules, the static
/// world and the spawn table (ranked by id), as a room builds them for a match.
fn constants() -> (Rules, StaticWorld, Vec<SpawnPoint>) {
    let scene = include_bytes!("../../../content/maps/test-scene.json");
    let Ok(content::Document::Map(map)) = content::load_file("maps/test-scene.json", scene) else {
        panic!("the loader takes the test scene");
    };
    let table = include_bytes!("../../../content/movement/soldier.json");
    let Ok(content::Document::Movement(movement)) =
        content::load_file("movement/soldier.json", table)
    else {
        panic!("the loader takes his movement table");
    };
    let gun = |path: &str, table: &[u8]| {
        let Ok(content::Document::Weapon(weapon)) = content::load_file(path, table) else {
            panic!("the loader takes {path}");
        };
        Some(Gun::take(&weapon).expect("his gun plays"))
    };
    let smg = include_bytes!("../../../content/weapons/smg.json");
    let rifle = include_bytes!("../../../content/weapons/rifle.json");
    let rules = Rules {
        gun: gun("weapons/smg.json", smg),
        second: gun("weapons/rifle.json", rifle),
        ..Rules::take(&movement).expect("his table plays")
    };
    let statics = StaticWorld::build(&map).expect("the scene builds");
    (rules, statics, spawn_points(&map))
}

/// What a tick did to his guns.
struct Turn {
    /// A shot left, a reload was over, by a hit, or after a miss, and he changed guns.
    shot: bool,
    loaded: bool,
    hit: bool,
    missed: bool,
    swapped: bool,
}

/// Holds a tick to what it may do to his two guns, whatever was pressed: his weapon before it and after it. The gun he
/// held does its own step first, and then a swap may put it away. So its reload runs down by the tick, or is over with
/// its time, or before it by a hit: a press in its band with its one try not used. Its rounds come by that alone, all of
/// them. A swap takes up the other gun with the rounds it was put away with, its reload from the very start when it has
/// none, the try used when it was used before; and it keeps the old gun's used try.
fn turn(guns: [&Gun; 2], old: &Weapon, his: &Weapon, at: &str) -> Turn {
    let told = |what: &str| format!("{at}: {what}, from {old:?} to {his:?}");
    let gun = guns[usize::from(old.gun)];
    let flag = |weapon: &Weapon, bit: u8| weapon.flags & bit != 0;
    let (tried, rest) = (flag(old, weapon::RELOAD_TRIED), old.reload);
    let swapped = his.gun != old.gun;
    let shot = his.cooldown > old.cooldown;
    // The rounds of the gun he held after its step, before its shot of the tick.
    let rounds = if swapped { his.stowed } else { his.ammo } + u16::from(shot);
    let loaded = rounds > old.ammo;
    let hit = loaded && rest > TICK_UNITS;
    let into = (gun.reload + TICK_UNITS).saturating_sub(rest);
    assert!(
        rounds == if loaded { gun.magazine } else { old.ammo },
        "{}",
        told("rounds from nowhere")
    );
    assert!(!loaded || rest > 0, "{}", told("rounds with no reload"));
    assert!(
        loaded || rest == 0 || rest > TICK_UNITS,
        "{}",
        told("a late reload")
    );
    assert!(
        !hit || (!tried && (gun.band_from..gun.band_to).contains(&into)),
        "{}",
        told("a reload over outside its band")
    );
    assert!(
        !shot || loaded || rest == 0,
        "{}",
        told("a shot in a reload")
    );
    // Its reload goes on: a tick less, and a used try stays used.
    let goes_on = rest > 0 && !loaded;
    if swapped {
        let next = guns[usize::from(his.gun)];
        let empty = old.stowed == 0;
        let (reload, used) = if empty {
            (next.reload, flag(old, weapon::STOWED_TRIED))
        } else {
            (0, false)
        };
        assert_eq!(
            (
                his.ammo,
                his.reload,
                flag(his, weapon::RELOAD_TRIED),
                his.raise
            ),
            (old.stowed, reload, used, next.raise),
            "{}",
            told("the gun he took up")
        );
        let kept = flag(his, weapon::STOWED_TRIED);
        assert!(
            if goes_on { kept || !tried } else { !kept },
            "{}",
            told("the old try")
        );
        assert!(
            !flag(his, weapon::CLICK_KEPT),
            "{}",
            told("a click for the old gun")
        );
    } else {
        let put_away = |weapon: &Weapon| (weapon.stowed, flag(weapon, weapon::STOWED_TRIED));
        assert_eq!(
            put_away(his),
            put_away(old),
            "{}",
            told("the gun he put away")
        );
        let used = flag(his, weapon::RELOAD_TRIED);
        if goes_on {
            assert_eq!(
                his.reload,
                rest - TICK_UNITS,
                "{}",
                told("a reload that jumped")
            );
            assert!(used || !tried, "{}", told("a miss undone"));
        } else {
            assert!(
                [0, gun.reload].contains(&his.reload) && !used,
                "{}",
                told("a new reload")
            );
        }
    }
    Turn {
        shot,
        loaded,
        hit,
        missed: loaded && tried,
        swapped,
    }
}

/// Reads the state for a number that is not finite, and keeps the first one's name.
struct Finite(Option<&'static str>);

impl StateSink for Finite {
    fn u16(&mut self, _: &'static str, _: u16) {}

    fn u32(&mut self, _: &'static str, _: u32) {}

    fn f32(&mut self, name: &'static str, value: f32) {
        if self.0.is_none() && !value.is_finite() {
            self.0 = Some(name);
        }
    }

    fn bytes<const N: usize>(&mut self, _: &'static str, _: &[u8; N]) {}

    fn authority(&mut self) {}

    fn secret(&mut self, _: &'static str, _: Secret<'_>) {}
}

#[test]
fn two_million_hostile_commands_fed_to_the_world_keep_its_state_finite_and_him_inside_the_map() {
    let started = std::time::Instant::now();
    let mut random = Random(0x61);
    // The reload button's own presses and the swap button's, apart, so that they shift nothing else.
    let mut reloading = Random(0x62);
    let (rules, statics, spawns) = constants();
    let [low, high] = statics.bounds_m();
    // A millimetre of slack: the edge rule places him by sums of `f32`.
    let slack = 0.001;
    let (mut fed, mut matches, mut ticks) = (0_u64, 0_u32, 0_u64);
    // What he did over the run: metres walked across the map, ticks in the air, the highest his feet stood, and the
    // fastest he went across the map.
    let (mut walked, mut airborne, mut highest, mut fastest) = (0.0_f64, 0_u64, 0.0_f32, 0.0_f32);
    // The ticks he aimed down the sights, the ticks he sprinted, and the switches from an aimed tick to a sprint.
    let (mut aimed, mut sprinted, mut aim_to_sprint) = (0_u64, 0_u64, 0_u64);
    // His gun: the ticks a shot left on (his weapon's gap rose), those in the wait after a sprint, those with a click
    // kept, and, a gun each, the shots, the reloads that ended (all, by a hit, and after a miss) and the times he took it
    // up empty with its try used up.
    let guns = [&rules.gun, &rules.second].map(|gun| gun.as_ref().expect("he has two guns"));
    let (mut waits, mut kept, mut swaps) = (0_u64, 0_u64, 0_u64);
    let (mut shots, mut loads, mut hits, mut misses, mut brought) =
        ([0_u64; 2], [0_u64; 2], [0_u64; 2], [0_u64; 2], [0_u64; 2]);
    let mut counts = QueryCounts::default();
    // Which of the 65,536 move pairs were fed.
    let mut pairs = vec![false; 1 << 16];
    while fed < COMMANDS {
        // Each match starts him at the next spawn of the scene (the world puts him at the table's first, so the
        // table is turned): on the street, and before the yard's steps, ledges, thin wall and lane.
        let seed = [matches as u8; SEED_BYTES];
        let start_tick = 1_000 * (matches % 1_000);
        let setup = MatchSetup { seed, start_tick };
        let mut table = spawns.clone();
        table.rotate_left(matches as usize % spawns.len());
        let mut world = World::new(&setup, &rules, &table);
        let mut presses = [0_u8; BUTTONS];
        let (mut jump_presses, mut reload_presses, mut swap_presses) = (0_u8, 0_u8, 0_u8);
        let mut shot_before = false;
        assert_eq!(
            world.soldiers().rows()[usize::from(PLAYER_SLOT)].weapon,
            Weapon {
                stowed: guns[1].magazine,
                ..Weapon::loaded(guns[0])
            },
            "match {matches}: he starts with two full guns"
        );
        for tick in 0..TICKS {
            if fed >= COMMANDS {
                break;
            }
            let mut commands = [PlayerCommand::NONE; 3];
            // One command most ticks, as a room hands one; none, two and three now and then.
            let count = [1, 1, 1, 1, 1, 0, 2, 3][random.below(8) as usize];
            for command in commands.iter_mut().take(count) {
                // The move: every fourth command takes the next pair of two `i8`, in turn (an odd step around the
                // 16-bit circle, so the 65,536 pairs come once in every 262,144 commands); the three between hold
                // one pair for 64 commands, so that he gets somewhere. About a fifth of the pairs lie past the reach.
                let pair = if fed % 4 == 0 {
                    ((fed / 4) as u16).wrapping_mul(40_503)
                } else {
                    ((fed / 64) as u16).wrapping_mul(40_503)
                };
                let [move_x, move_y] = pair.to_le_bytes();
                pairs[usize::from(pair)] = true;
                // The press counters: a press on or not, and one time in twenty any byte at all.
                for count in &mut presses {
                    *count = match random.below(20) {
                        0 => random.next() as u8,
                        1..=3 => count.wrapping_add(1),
                        _ => *count,
                    };
                }
                // Every other stretch of 256 commands leaves the jump alone (its bit and its counter), so that he
                // also walks: with any bit and any counter he is in the air nearly every tick.
                let walking = (fed / 256) % 2 == 0;
                let mut buttons = random.next() as u16;
                if walking {
                    buttons &= !(1 << BUTTON_JUMP);
                    presses[BUTTON_JUMP] = jump_presses;
                }
                jump_presses = presses[BUTTON_JUMP];
                // And three stretches of 512 commands in four press the reload button once in 64 commands and the swap
                // button once in 128, so that his gun also fires and a reload's one try also comes in its band: with any
                // counter it reloads nearly all the time, the try is used up at once, and he swaps it away.
                if (fed / 512) % 4 != 0 {
                    let mut press = |per: u64| u8::from(reloading.below(per) == 0);
                    presses[BUTTON_RELOAD] = reload_presses.wrapping_add(press(64));
                    presses[BUTTON_SWAP] = swap_presses.wrapping_add(press(128));
                }
                (reload_presses, swap_presses) = (presses[BUTTON_RELOAD], presses[BUTTON_SWAP]);
                // The aim: "no aim yet", or any point the type can hold (most of them far outside the map).
                let aim = if random.below(4) == 0 {
                    AimCm::NONE
                } else {
                    AimCm {
                        x: random.next() as i16,
                        y: random.next() as u16,
                        z: random.next() as i16,
                    }
                };
                *command = PlayerCommand {
                    buttons,
                    presses,
                    move_x: move_x as i8,
                    move_y: move_y as i8,
                    aim,
                };
                fed += 1;
            }
            let earlier = world.soldiers().rows()[usize::from(PLAYER_SLOT)];
            let before = earlier.position;
            world.authority_step(&rules, &statics, &mut counts, &commands[..count]);
            let at = format!("match {matches}, tick {tick}");
            let mut finite = Finite(None);
            world.visit(&mut finite);
            assert_eq!(finite.0, None, "{at}: not finite");
            let row = world.soldiers().rows()[usize::from(PLAYER_SLOT)];
            // A bit no flag has would leave his row without a wire form.
            assert_eq!(row.flags & !ALL_FLAGS, 0, "{at}: a flag bit no flag has");
            // The sights rule: he aims exactly when the record holds the button (a tick with no command keeps the
            // record's), and an aiming soldier never sprints, whatever else is held.
            let aiming = row.flags & AIMING != 0;
            let held = world.player().buttons & (1 << BUTTON_AIM) != 0;
            assert_eq!(aiming, held, "{at}: aiming against the record's button");
            assert!(
                !(aiming && row.flags & SPRINTING != 0),
                "{at}: he aims and sprints"
            );
            let across =
                |velocity: sim::vec::V3| (velocity.x * velocity.x + velocity.z * velocity.z).sqrt();
            // An aimed tick eases his speed across the map toward at most the aimed walk, and a wall only takes
            // speed away: after it he is no faster than before it, or than the aimed walk.
            if aiming {
                let most = across(earlier.velocity).max(rules.ads);
                assert!(
                    across(row.velocity) <= most * 1.0001,
                    "{at}: aiming, he went from {} to {} m/s",
                    across(earlier.velocity),
                    across(row.velocity)
                );
            }
            // His guns under any command: one of the two there are in his hand, no flag bit no flag has, its timers inside
            // the two guns' own numbers, and never empty without a reload; no sprinting tick while the record holds the
            // fire button; never a shot on two ticks in a row (his SMG's gap is 2.16 ticks); the tick's own change is
            // one they can make (`turn`); and nobody else's weapon moves.
            let his = row.weapon;
            let gun = guns[usize::from(his.gun)];
            assert!(
                his.flags & !weapon::ALL_FLAGS == 0
                    && his.cooldown <= u16::max(guns[0].interval, guns[1].interval)
                    && his.raise <= gun.raise
                    && his.reload <= gun.reload
                    && his.ammo <= gun.magazine
                    && (his.ammo > 0 || his.reload > 0)
                    && (his.flags & weapon::RELOAD_TRIED == 0 || his.reload > 0),
                "{at}: {his:?}"
            );
            let fires = world.player().buttons & (1 << BUTTON_FIRE) != 0;
            assert!(
                !(fires && row.flags & SPRINTING != 0),
                "{at}: he fires and sprints"
            );
            let old = earlier.weapon;
            let turn = turn(guns, &old, &his, &at);
            let shot = turn.shot;
            assert!(!(shot && shot_before), "{at}: two shots in a row");
            shot_before = shot;
            let held = usize::from(old.gun);
            shots[held] += u64::from(shot);
            loads[held] += u64::from(turn.loaded);
            hits[held] += u64::from(turn.hit);
            misses[held] += u64::from(turn.missed);
            swaps += u64::from(turn.swapped);
            let used = turn.swapped && his.flags & weapon::RELOAD_TRIED != 0;
            brought[usize::from(his.gun)] += u64::from(used);
            // The tick's list of shots: his one shot when his gun fired, and none else (3B-ONE-PER-TICK). Its
            // numbers are finite: the reading of the whole state above covers its rows.
            let listed = world.shots();
            assert_eq!(
                listed.len(),
                usize::from(shot),
                "{at}: the tick's shots against his gun"
            );
            assert!(
                listed
                    .iter()
                    .all(|fired| (fired.slot, fired.gun) == (PLAYER_SLOT, old.gun)),
                "{at}: a shot by another slot, or of another gun"
            );
            waits += u64::from(his.raise != 0);
            kept += u64::from(his.flags & weapon::CLICK_KEPT != 0);
            let rows = world.soldiers().rows().iter().enumerate();
            let mut others = rows.filter(|(slot, _)| *slot != usize::from(PLAYER_SLOT));
            assert!(
                others.all(|(_, other)| other.weapon == Weapon::NONE),
                "{at}: another row's weapon moved"
            );
            aimed += u64::from(aiming);
            sprinted += u64::from(row.flags & SPRINTING != 0);
            aim_to_sprint += u64::from(earlier.flags & AIMING != 0 && row.flags & SPRINTING != 0);
            let (x, y, z) = (row.position.x, row.position.y, row.position.z);
            let reach = rules.radius - slack;
            assert!(
                low[0] + reach <= x
                    && x <= high[0] - reach
                    && low[2] + reach <= z
                    && z <= high[2] - reach,
                "{at}: his centre at ({x}, {z}) is past a side of the map"
            );
            assert!(
                low[1] - slack <= y && y + rules.height <= high[1] + slack,
                "{at}: his feet at {y} are under the ground, or his head past the top"
            );
            let (dx, dz) = (x - before.x, z - before.z);
            walked += f64::from((dx * dx + dz * dz).sqrt());
            airborne += u64::from(row.flags & GROUNDED == 0);
            if row.flags & GROUNDED != 0 && y > highest {
                highest = y;
            }
            let speed = across(row.velocity);
            if speed > fastest {
                fastest = speed;
            }
            ticks += 1;
        }
        matches += 1;
    }
    let fed_pairs = pairs.iter().filter(|fed| **fed).count();
    println!(
        "hostile commands: {fed} fed to the world in {matches} matches and {ticks} ticks, {} of the 65,536 move pairs \
         among them; he walked {walked:.0} m, \
         was in the air for {airborne} ticks, stood as high as {highest} m and went as fast as {fastest} m/s; \
         he aimed on {aimed} ticks, sprinted on {sprinted} and went from aiming to a sprint {aim_to_sprint} times; \
         by gun, {shots:?} shots left, {loads:?} reloads ended, {hits:?} by a hit and {misses:?} after a miss, and \
         {brought:?} times he took one up with its try used; he swapped {swaps} times, waited on {waits} ticks and \
         had a click kept on {kept}; \
         {counts:?}; {:.1} s",
        fed_pairs,
        started.elapsed().as_secs_f64()
    );
    assert!(fed >= COMMANDS);
    // Every move pair was fed, in the full run: the walk's counter covers them, and the count says so.
    assert!(
        cfg!(debug_assertions) || fed_pairs == 1 << 16,
        "{fed_pairs} of the 65,536 move pairs were fed"
    );
    // No standstill: he covered ground at a walk's pace or better for a good part of the run, left the ground, and
    // stood on something higher than the ground.
    assert!(walked > ticks as f64 / 30.0, "{walked} m in {ticks} ticks");
    assert!(
        airborne > ticks / 10 && ticks - airborne > ticks / 4,
        "{airborne} of {ticks} ticks in the air"
    );
    assert!(highest >= 0.5, "the highest he stood: {highest} m");
    assert!(
        u64::from(counts.candidates) > ticks / 40,
        "{counts:?} in {ticks} ticks: he was hardly ever near a shape"
    );
    // A move past the reach is no faster than his sprint: the step's own cap holds, whatever the pair's length.
    assert!(fastest <= rules.sprint * 1.001, "{fastest} m/s");
    // The buttons' range reaches the aiming button: he aimed on a good part of the ticks and not on another, and
    // what aiming takes away stays covered beside it: he still sprinted, faster than a walk, and went from an aimed
    // tick straight into a sprint.
    assert!(
        aimed > ticks / 4 && ticks - aimed > ticks / 4,
        "he aimed on {aimed} of {ticks} ticks"
    );
    assert!(
        sprinted > ticks / 50 && aim_to_sprint > ticks / 1_000,
        "{sprinted} sprinted ticks, {aim_to_sprint} from aiming, in {ticks} ticks"
    );
    assert!(fastest > rules.walk * 1.2, "{fastest} m/s");
    // The buttons' range reaches the fire button, the reload's and the swap's too: both guns fired, were loaded by a hit
    // and after a miss, and were taken up with a try used before; his gun waited, and clicks were kept.
    assert!(
        waits > ticks / 10 && kept > ticks / 20 && swaps > ticks / 100,
        "{waits} waiting ticks, {kept} with a click kept, {swaps} swaps, in {ticks} ticks"
    );
    for gun in 0..2 {
        let counts = [loads[gun], misses[gun], brought[gun]];
        assert!(
            counts.iter().all(|count| *count > ticks / 1_000)
                && shots[gun] > ticks / [30, 1_000][gun]
                && hits[gun] > ticks / 10_000,
            "gun {gun}: {counts:?}, {} shots, {} hits in {ticks} ticks",
            shots[gun],
            hits[gun]
        );
    }
}
