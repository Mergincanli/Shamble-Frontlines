//! PM-0004-60, the post's half (netcode-architect's H3): `Sim::input` takes any 13 numbers. A local match on the
//! repository's test scene is fed a hostile post before every step: post numbers in order, repeated, backwards and
//! anywhere; any held bits; press counts that move by anything; any move word, the spare bits above its pair
//! included; and rays whose six numbers hold NaN, infinities, the largest numbers, numbers just past the cast's reach
//! (2^20), zeros of both signs, the smallest number there is, any bits at all, or an ordinary ray onto the scene.
//!
//! Held: no panic; the room refuses nothing, for the endpoint turns every post into a command a room takes (the move
//! held to the reach, at most one press a button a command, an aim inside the map or none); after every step the
//! move his soldier holds is within the reach and his aim is "no aim yet" or a point inside the map's bounds in whole
//! centimetres; he aims down the sights exactly when the room's record holds the aiming button and never sprints
//! while he does; and every number of the state is finite. The floats of the mark ("NaN, infinities") can enter only
//! here: a command carries whole numbers alone.
//!
//! 200,000 posts in the release line, 10,000 in a debug build.

use sim::aim::AimCm;
use sim::collision::RAY_REACH;
use sim::soldiers::{AIMING, SPRINTING};
use sim::{BUTTON_AIM, PLAYER_SLOT, SEED_BYTES, StateSink, move_in_reach};
use sim_wasm::{MODE_LOCAL, Sim};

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

/// The repository's test scene, his movement table and his gun as a bundle: the content a local match is made on.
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
            "weapons/smg.json",
            include_str!("../../../content/weapons/smg.json"),
        ),
    ];
    content::bundle::write(&files).into_bytes()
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

    fn secret<const N: usize>(&mut self, _: &'static str, _: &[u8; N]) {}
}

#[test]
fn two_hundred_thousand_hostile_posts_never_bring_the_local_match_down() {
    let started = std::time::Instant::now();
    let mut random = Random(0x62);
    let mut sim = Sim::create(&[7; SEED_BYTES], MODE_LOCAL, 0, &bundle()).expect("a local match");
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
    let (mut last_aim, mut last_move) = (AimCm::NONE, [0_i8; 2]);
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
        let [p0, p1, p2, p3] = presses;
        let [ox, oy, oz, dx, dy, dz] = random.ray();
        sim.input(post, held, p0, p1, p2, p3, movement, ox, oy, oz, dx, dy, dz);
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
         {aims} times, his move changed {moves} times; rays refused {} and missed {}; {:.1} s",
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
}
