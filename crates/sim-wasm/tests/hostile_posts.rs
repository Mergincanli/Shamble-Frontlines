//! PM-0004-60, the post's half (netcode-architect's H3): `Sim::input` takes any 15 numbers. A local match on the
//! repository's test scene, its dummies in it, is fed a hostile post before every step: post numbers in order,
//! repeated, backwards and anywhere; any held bits; press counts that move by anything; any move word, the spare bits
//! above its pair included; rays whose six numbers hold NaN, infinities, the largest numbers, numbers just past the
//! cast's reach (2^20), zeros of both signs, the smallest number there is, any bits at all, or an ordinary ray onto the
//! scene; and view times of now, of long ago, of a time to come, of no tick at all and with a fraction past a tick's.
//!
//! Held: no panic; the room refuses nothing, for the endpoint turns every post into a command a room takes (the move
//! held to the reach, at most one press a button a command, an aim inside the map or none); after every step the
//! move his soldier holds is within the reach and his aim is "no aim yet" or a point inside the map's bounds in whole
//! centimetres; he aims down the sights exactly when the room's record holds the aiming button and never sprints
//! while he does; and every number of the state is finite. The floats of the mark ("NaN, infinities") can enter only
//! here: a command carries whole numbers alone.
//!
//! The match has his two guns, so the same posts pull the trigger and change the gun any way a page can: held, clicked,
//! clicked by counts that move by anything. Held on every step: his weapon's bytes are lawful (`lawful`), he never sprints while the
//! room's record holds the fire button, and no shot leaves on two ticks in a row. Two more tests post a burst of
//! clicks beside a held button, and clicks with rays that are none beside the same clicks with no ray.
//!
//! 200,000 posts in the release line, 10,000 in a debug build.

use sim::aim::AimCm;
use sim::collision::RAY_REACH;
use sim::soldiers::{AIMING, SPRINTING};
use sim::weapon::{ALL_FLAGS, CLICK_KEPT, Gun, RELOAD_TRIED, Weapon};
use sim::{
    BUTTON_AIM, BUTTON_FIRE, BUTTON_RELOAD, BUTTON_SWAP, PLAYER_SLOT, SEED_BYTES, Secret,
    StateSink, move_in_reach,
};
use sim_wasm::{MODE_LOCAL, MODE_LOCAL_TARGETS, Sim};

const POSTS: u32 = if cfg!(debug_assertions) {
    10_000
} else {
    200_000
};

/// splitmix64: a fixed stream, so a failure names its post and comes again.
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

    /// A number between `low` and `high`, in hundredths.
    fn between(&mut self, low: i32, high: i32) -> f32 {
        let span = u64::from(high.abs_diff(low)) * 100;
        low as f32 + self.below(span) as f32 / 100.0
    }

    /// A post's view time in a match at `tick`: an honest one most often, else any two numbers.
    fn view(&mut self, tick: u32) -> [u32; 2] {
        let near = tick.wrapping_sub(20).wrapping_add(self.below(24) as u32);
        match self.below(8) {
            0 => [self.next() as u32, self.next() as u32],
            1 => [near, 65_535 + self.below(2) as u32],
            2 => [u32::MAX, self.below(65_536) as u32],
            3 => [0, 0],
            _ => [near, self.below(65_536) as u32],
        }
    }

    /// One number of a hostile ray: what no honest page sends, or anything at all.
    fn hostile(&mut self) -> f32 {
        let past = f32::from_bits(RAY_REACH.to_bits() + 1);
        match self.below(16) {
            0 => f32::NAN,
            1 => f32::INFINITY,
            2 => f32::NEG_INFINITY,
            3 => f32::MAX,
            4 => f32::MIN,
            5 => past,
            6 => -past,
            7 => RAY_REACH,
            8 => 0.0,
            9 => -0.0,
            10 => f32::from_bits(1),
            11 | 12 => f32::from_bits(self.next() as u32),
            _ => self.between(-100, 100),
        }
    }

    /// A post's ray: one time in five none (six zeros); two in five an ordinary ray from above the scene, down
    /// onto it or level into the sky; else six hostile numbers.
    fn ray(&mut self) -> [f32; 6] {
        match self.below(5) {
            0 => [0.0; 6],
            1 | 2 => [
                self.between(-30, 78),
                self.between(5, 40),
                self.between(-22, 22),
                self.between(-2, 2),
                self.between(-3, 1),
                self.between(-2, 2),
            ],
            _ => [(); 6].map(|()| self.hostile()),
        }
    }
}

/// The repository's test scene, his movement table and his two guns as a bundle: the content a local match is made on.
fn bundle() -> Vec<u8> {
    let files = [
        (
            "maps/test-scene.json",
            include_str!("../../../content/maps/test-scene.json"),
        ),
        (
            "movement/soldier.json",
            include_str!("../../../content/movement/soldier.json"),
        ),
        (
            "weapons/rifle.json",
            include_str!("../../../content/weapons/rifle.json"),
        ),
        (
            "weapons/smg.json",
            include_str!("../../../content/weapons/smg.json"),
        ),
    ];
    content::bundle::write(&files).into_bytes()
}

/// His guns' rules by their rank, from the weapon documents the bundle holds: the SMG, then the rifle.
fn guns() -> [Gun; 2] {
    let smg = include_bytes!("../../../content/weapons/smg.json");
    let rifle = include_bytes!("../../../content/weapons/rifle.json");
    [
        ("weapons/smg.json", &smg[..]),
        ("weapons/rifle.json", rifle),
    ]
    .map(|(path, table)| {
        let Ok(content::Document::Weapon(table)) = content::load_file(path, table) else {
            panic!("the loader takes {path}");
        };
        Gun::take(&table).expect("his table plays")
    })
}

/// Whether a weapon's bytes are ones the guns' step can leave, whatever was posted: one of the two guns, no flag bit no
/// flag has, its timers inside that gun's own numbers (the gap may still be the other's), no more rounds in either gun
/// than its magazine, and never empty, nor its reload's try used up, with no reload under way.
fn lawful(guns: &[Gun; 2], weapon: &Weapon) -> bool {
    let rank = usize::from(weapon.gun);
    let (Some(gun), Some(other)) = (guns.get(rank), guns.get(rank ^ 1)) else {
        return false;
    };
    weapon.flags & !ALL_FLAGS == 0
        && weapon.cooldown <= u16::max(gun.interval, other.interval)
        && weapon.raise <= gun.raise
        && weapon.ammo <= gun.magazine
        && weapon.stowed <= other.magazine
        && weapon.reload <= gun.reload
        && (weapon.ammo > 0 || weapon.reload > 0)
        && (weapon.flags & RELOAD_TRIED == 0 || weapon.reload > 0)
}

/// His weapon as the local match's room holds it.
fn weapon(sim: &Sim) -> Weapon {
    sim.local().room().world().soldiers().rows()[usize::from(PLAYER_SLOT)].weapon
}

/// One step of a local match on a post with these held buttons, this count of the fire button's presses and this
/// ray; no move, and no other press.
fn step_on(sim: &mut Sim, number: u32, held: u32, clicks: u8, ray: [f32; 6]) {
    // The fire button's count is the last byte of the counts' second word.
    assert_eq!((BUTTON_FIRE / 4, BUTTON_FIRE % 4), (1, 3));
    let counts = u32::from(clicks) << 24;
    let [ox, oy, oz, dx, dy, dz] = ray;
    sim.input(
        number, held, 0, counts, 0, 0, 0, ox, oy, oz, dx, dy, dz, 0, 0,
    );
    sim.step(f64::from(number) * 1000.0 / 30.0);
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
fn two_hundred_thousand_hostile_posts_never_bring_the_local_match_down() {
    let started = std::time::Instant::now();
    let mut random = Random(0x62);
    let mut sim =
        Sim::create(&[7; SEED_BYTES], MODE_LOCAL_TARGETS, 0, &bundle()).expect("a local match");
    let [low, high] = sim
        .local()
        .room()
        .statics()
        .bounds_cm()
        .expect("the scene's bounds hold aims");
    let (mut post, mut held, mut presses, mut movement) = (0_u32, 0_u32, [0_u32; 4], 0_u32);
    // How often his aim was a point of the map, and how many different points and moves he held.
    let (mut aimed, mut aims, mut moves) = (0_u32, 0_u32, 0_u32);
    // On how many steps he aimed down the sights.
    let mut sights = 0_u32;
    // His guns: the steps a shot left on (his weapon's gap rose), a gun each, those in the wait after a sprint, those with
    // a click kept, and those a reload ended on; the gap, the reload and the rank after the step before, and whether a
    // shot left on it.
    let guns = guns();
    let (mut shots, mut waits, mut kept, mut loads) = ([0_u32; 2], 0_u32, 0_u32, 0_u32);
    let (mut gap, mut reload, mut rank, mut shot_before) = (0_u16, 0_u16, 0_u8, false);
    let (mut last_aim, mut last_move) = (AimCm::NONE, [0_i8; 2]);
    let mut quiet_presses = 0_u32;
    let mut now = 0.0_f64;
    for number in 0..POSTS {
        // The post's number: the next one most often; else the same again, an earlier one, or any number.
        post = match random.below(20) {
            0 => post,
            1 => post.wrapping_sub(random.below(300) as u32),
            2 => random.next() as u32,
            _ => post.wrapping_add(1),
        };
        // The held buttons and the move: held for a while, then anything; one time in ten the largest number.
        if random.below(8) == 0 {
            held = random.next() as u32;
            movement = random.next() as u32;
        }
        if random.below(10) == 0 {
            (held, movement) = (u32::MAX, u32::MAX);
        }
        // The press counts, four to a word: a press on some buttons, and one time in ten any four words.
        for word in &mut presses {
            *word = match random.below(10) {
                0 => random.next() as u32,
                1..=3 => word.wrapping_add(1 << (8 * random.below(4))),
                _ => *word,
            };
        }
        // Three stretches of 512 posts in four leave the reload button's count and the swap's alone (the third word's first
        // two bytes), so that his guns also fire: with any count they reload, or change, nearly all the time.
        assert_eq!((BUTTON_RELOAD, BUTTON_SWAP), (8, 9));
        if (number / 512) % 4 != 0 {
            presses[2] = presses[2] & !0xFFFF | quiet_presses;
        }
        quiet_presses = presses[2] & 0xFFFF;
        let [p0, p1, p2, p3] = presses;
        let [ox, oy, oz, dx, dy, dz] = random.ray();
        let [view, part] = random.view(sim.local().room().world().tick());
        sim.input(
            post, held, p0, p1, p2, p3, movement, ox, oy, oz, dx, dy, dz, view, part,
        );
        now += 1000.0 / 30.0;
        sim.step(now);
        let room = sim.local().room();
        assert_eq!(
            (
                room.counters().refused(),
                room.counters().snapshots_unwritten
            ),
            (0, 0),
            "post {number}: {:?}",
            room.counters()
        );
        let row = room.world().soldiers().rows()[usize::from(PLAYER_SLOT)];
        // The sights rule under any post: he aims exactly when the room's record holds the aiming button, and an
        // aiming soldier never sprints.
        let aiming = row.flags & AIMING != 0;
        let held_aim = room.world().player().buttons & (1 << BUTTON_AIM) != 0;
        assert_eq!(aiming, held_aim, "post {number}: aiming");
        assert!(
            !(aiming && row.flags & SPRINTING != 0),
            "post {number}: he aims and sprints"
        );
        sights += u32::from(aiming);
        // The gun under any post: lawful bytes; no sprinting tick while the room's record holds the fire button;
        // and never a shot on two ticks in a row (his SMG's gap is 2.16 ticks, and one step is one tick).
        let his = row.weapon;
        assert!(lawful(&guns, &his), "post {number}: {his:?}");
        let held_fire = room.world().player().buttons & (1 << BUTTON_FIRE) != 0;
        assert!(
            !(held_fire && row.flags & SPRINTING != 0),
            "post {number}: he fires and sprints"
        );
        let shot = his.cooldown > gap;
        assert!(!(shot && shot_before), "post {number}: two shots in a row");
        // The gun he held as the step began fired, and a reload is over when that gun is still in his hand.
        loads += u32::from(reload > 0 && his.reload == 0 && his.gun == rank);
        shots[usize::from(rank)] += u32::from(shot);
        (gap, reload, shot_before) = (his.cooldown, his.reload, shot);
        rank = his.gun;
        waits += u32::from(his.raise != 0);
        kept += u32::from(his.flags & CLICK_KEPT != 0);
        let [x, y] = row.held_move;
        assert!(
            move_in_reach(x, y),
            "post {number}: he holds the move ({x}, {y})"
        );
        let aim = row.aim_cm;
        let point = [i32::from(aim.x), i32::from(aim.y), i32::from(aim.z)];
        let inside = (0..3).all(|axis| low[axis] <= point[axis] && point[axis] <= high[axis]);
        assert!(
            aim == AimCm::NONE || inside,
            "post {number}: his aim is {aim:?}"
        );
        let mut finite = Finite(None);
        room.world().visit(&mut finite);
        assert_eq!(finite.0, None, "post {number}: not finite");
        aimed += u32::from(aim != AimCm::NONE);
        aims += u32::from(aim != last_aim);
        moves += u32::from(row.held_move != last_move);
        (last_aim, last_move) = (aim, row.held_move);
    }
    let room = sim.local().room();
    let (counters, readout) = (room.counters(), sim.local().endpoint().readout());
    println!(
        "hostile posts: {POSTS} posts; {} commands ran; his aim was a point of the map after {aimed} steps and changed \
         {aims} times, his move changed {moves} times; rays refused {} and missed {}; {shots:?} shots left, a gun each, the gun \
         waited after a sprint on {waits} steps, kept a click on {kept} and was loaded {loads} times; {:.1} s",
        counters.commands_run,
        readout.rays_refused,
        readout.rays_missed,
        started.elapsed().as_secs_f64()
    );
    // The run reached what it is for: a command ran in nearly every step, rays were refused for a number that is
    // none and missed the scene, and real aims and moves came through in number.
    assert!(counters.commands_run >= POSTS - POSTS / 100, "{counters:?}");
    assert!(readout.rays_refused > POSTS / 20 && readout.rays_missed > POSTS / 100);
    assert!(
        aims > POSTS / 20 && moves > POSTS / 20,
        "{aims} aims, {moves} moves"
    );
    // The held buttons reach the aiming one: he aimed down the sights on a good part of the steps and not on another.
    assert!(
        sights > POSTS / 5 && POSTS - sights > POSTS / 5,
        "he aimed down the sights on {sights} of {POSTS} steps"
    );
    // And the fire button and the reload's: shots left on a good part of the steps and not on another, the gun waited
    // after sprints, clicks were kept, and it was loaded many times. (Fewer kept than with the SMG alone: the rifle is in
    // his hand on more than half of the steps, and keeps a click only at the end of its reload or its wait.)
    assert!(
        shots[0] > POSTS / 20
            && shots[1] > POSTS / 2_000
            && waits > POSTS / 20
            && kept > POSTS / 60
            && loads > POSTS / 1_000,
        "{shots:?} shots, {waits} waiting steps, {kept} with a click kept, {loads} reloads, in {POSTS} steps"
    );
}

/// A burst of clicks banks no shot (the fire button's bound of two presses, through the whole local match). From
/// post 11 to post 70 one match is posted ten more clicks a post with the button never held, beside a twin whose
/// button is held over the same posts. While both fire, the two guns' timers are equal on every step: a burst
/// fires at a hold's rate and no faster, and the endpoint counts what it dropped (eight of the first ten, nine of
/// each ten after). When the burst stops, one click is still on its way (the endpoint's second): it is kept and
/// fires, one shot more than the holder, two steps after the last post of the burst; two steps on, the weapon is
/// at rest with the rounds he has left, and it stays so to the end: no click is left to fire with no button touched.
#[test]
fn a_burst_of_clicks_fires_at_a_hold_s_rate_and_banks_no_shot() {
    let (guns, bundle) = (guns(), bundle());
    let make = || Sim::create(&[7; SEED_BYTES], MODE_LOCAL, 0, &bundle).expect("a local match");
    let (mut burst, mut hold) = (make(), make());
    let mut clicks = 0_u8;
    // Each one's shots, the step its last one left on, and its gap after the step before.
    let (mut shots, mut last, mut gaps) = ([0_u32; 2], [0_u32; 2], [0_u16; 2]);
    for number in 1..=400 {
        let bursting = (11..=70).contains(&number);
        clicks = clicks.wrapping_add(if bursting { 10 } else { 0 });
        step_on(&mut burst, number, 0, clicks, [0.0; 6]);
        let held = u32::from(bursting) << BUTTON_FIRE;
        step_on(&mut hold, number, held, 0, [0.0; 6]);
        let both = [weapon(&burst), weapon(&hold)];
        assert!(
            both.iter().all(|his| lawful(&guns, his)),
            "{number}: {both:?}"
        );
        for (at, his) in both.iter().enumerate() {
            if his.cooldown > gaps[at] {
                (shots[at], last[at]) = (shots[at] + 1, number);
            }
            gaps[at] = his.cooldown;
        }
        let [bursts, holds] = both;
        // The holder keeps no click; the burst's record differs from his by that bit alone.
        assert_eq!(holds.flags, 0, "post {number}");
        if bursting {
            let timers = |his: Weapon| (his.cooldown, his.raise, his.ammo);
            assert_eq!(timers(bursts), timers(holds), "post {number}");
        }
        if number >= 74 {
            let rest = [36 - 29, 36 - 28].map(|ammo| Weapon {
                ammo,
                stowed: 1,
                ..Weapon::NONE
            });
            assert_eq!(both, rest, "post {number}");
        }
    }
    // Sixty ticks at 2.16 ticks a shot: 28 shots for the holder, the last on the burst's last post (68 units
    // late, so its gap is 148). The burst's last click comes a step later, inside that gap, and is kept; its shot
    // leaves on the step after, when 48 units of the gap are left.
    assert_eq!((shots, last), ([29, 28], [72, 70]));
    let dropped = |sim: &Sim| sim.local().endpoint().pacer().refused();
    assert_eq!((dropped(&burst), dropped(&hold)), ((8 + 59 * 9, 0), (0, 0)));
}

/// A click with a ray that is no ray is an honest click. Two matches on one seed are posted the same buttons: a
/// click every seventh post, and the button held from post 100 to 150. One is posted, from post 10 on, rays no
/// page of ours posts (a number that is no number, infinities, a number past the cast's reach, the largest number,
/// no direction); the other is posted no ray there (six zeros). Both were posted one honest ray first, so each
/// holds a real aim. After every step every number of the hostile one's state is finite and the two shared hashes
/// are equal: his whole row, his aim and his weapon's bytes in it, is the honest click's. Both fired the same
/// shots. The endpoint counted every one of the 191 rays: refused where a number was not finite, missed where the
/// numbers were finite and met nothing; none in the other match. And the compare can fail: one honest ray onto
/// another point parts the two.
#[test]
fn a_click_with_a_ray_that_is_no_ray_is_an_honest_click() {
    let bundle = bundle();
    let make = || Sim::create(&[7; SEED_BYTES], MODE_LOCAL, 0, &bundle).expect("a local match");
    let (mut hostile, mut honest) = (make(), make());
    let past = f32::from_bits(RAY_REACH.to_bits() + 1);
    let none: [[f32; 6]; 6] = [
        [f32::NAN, 50.0, 0.0, 0.0, -1.0, 0.0],
        [0.0, 50.0, 0.0, 0.0, f32::NEG_INFINITY, 0.0],
        [f32::INFINITY, 50.0, 0.0, 0.0, -1.0, 0.0],
        [past, 50.0, 0.0, 0.0, -1.0, 0.0],
        [0.0, f32::MAX, 0.0, 0.0, -1.0, 0.0],
        [0.0, 50.0, 0.0, 0.0, 0.0, 0.0],
    ];
    // Straight down onto the street beside him, and onto another point of it.
    let (street, other) = (
        [-15.0, 20.0, 0.0, 0.0, -1.0, 0.0],
        [-12.0, 20.0, 0.0, 0.0, -1.0, 0.0],
    );
    let aim =
        |sim: &Sim| sim.local().room().world().soldiers().rows()[usize::from(PLAYER_SLOT)].aim_cm;
    let (mut clicks, mut shots, mut gaps) = (0_u8, [0_u32; 2], [0_u16; 2]);
    for number in 1..=200_u32 {
        clicks = clicks.wrapping_add(u8::from(number >= 10 && number % 7 == 0));
        let held = u32::from((100..=150).contains(&number)) << BUTTON_FIRE;
        let (bad, plain) = match number {
            5 => (street, street),
            10.. => (none[number as usize % none.len()], [0.0; 6]),
            _ => ([0.0; 6], [0.0; 6]),
        };
        step_on(&mut hostile, number, held, clicks, bad);
        step_on(&mut honest, number, held, clicks, plain);
        let mut finite = Finite(None);
        hostile.local().room().world().visit(&mut finite);
        assert_eq!(finite.0, None, "post {number}: not finite");
        assert_eq!(hostile.shared_hash(), honest.shared_hash(), "post {number}");
        for (at, his) in [weapon(&hostile), weapon(&honest)].iter().enumerate() {
            shots[at] += u32::from(his.cooldown > gaps[at]);
            gaps[at] = his.cooldown;
        }
    }
    // The aim both hold is the honest ray's point; the clicks and the hold fired, alike in both.
    let on_street = AimCm {
        x: -1500,
        y: 0,
        z: 0,
    };
    assert_eq!((aim(&hostile), aim(&honest)), (on_street, on_street));
    // The whole magazine, alike in both: its last round leaves in the hold, and the run ends in the reload.
    assert_eq!(shots, [36, 36]);
    let turned_away = |sim: &Sim| {
        let readout = sim.local().endpoint().readout();
        (readout.rays_refused, readout.rays_missed)
    };
    assert_eq!(
        (turned_away(&hostile), turned_away(&honest)),
        ((96, 95), (0, 0))
    );
    // One honest ray onto another point of the street, in one of the two: they part.
    step_on(&mut hostile, 201, 0, clicks, other);
    step_on(&mut honest, 201, 0, clicks, [0.0; 6]);
    assert_ne!(hostile.shared_hash(), honest.shared_hash());
}
