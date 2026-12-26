//! The scripts the recordings are made from (ADR 0002 part 8). A recording is never captured from play: it is made
//! by a function here, with whole numbers and no clock (a step's host time is one exact division of a whole number
//! of microseconds), so making it again is one exact command and gives the same bytes on any machine. The committed
//! files are these functions' output (`files`), checked on every test run.

use sim::{SEED_BYTES, TICK_HZ};

use crate::recording::{Header, MODE_ALONE, MODE_TARGETS, Recording, Step, TEST_SEED_MARK};
use crate::sha256::sha256;

/// What a recording's header names of the content its match ran on (netcode-architect's route (i), change-set 4b):
/// the sha256 of the bundle's exact bytes, and the id of the map in it the match is played on. A committed
/// recording's bundle lies frozen beside it (`<name>.content.json`, which only `make_recordings --freeze` writes).
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Content {
    pub sha256: [u8; 32],
    pub map_id: String,
}

impl Content {
    /// The content of `bundle`'s exact bytes, played on its map `map_id`.
    #[must_use]
    pub fn of(bundle: &[u8], map_id: &str) -> Self {
        Self {
            sha256: sha256(bundle),
            map_id: map_id.to_owned(),
        }
    }
}

/// The page's buttons, as `packages/client/src/input/keyboard.ts` numbers them. The four the simulation reads carry
/// its own numbers (4A-EA-4C); the four move keys are the page's alone (the simulation reads the move, not the keys).
const W: u32 = 1 << 0;
const A: u32 = 1 << 1;
const S: u32 = 1 << 2;
const D: u32 = 1 << 3;
const SPACE_BUTTON: usize = sim::BUTTON_JUMP;
const SPACE: u32 = 1 << SPACE_BUTTON;
const SHIFT: u32 = 1 << sim::BUTTON_SPRINT;
/// The aiming button: held, it aims down the sights. The page counts a press of it as it does a key's, so the
/// scripts' count of button 6 moves on its down edge like any other button's.
const AIM: u32 = 1 << sim::BUTTON_AIM;
/// The fire button: a press of it is a click, and held it goes on firing. The page counts its presses as a key's.
const FIRE: u32 = 1 << sim::BUTTON_FIRE;

/// The eight directions the move keys make, clockwise from forward.
const DIRECTIONS: [u32; 8] = [W, W | D, D, S | D, S, S | A, A, W | A];

/// A public test seed: `TESTSEED`, then the recording's name (at most 24 bytes of it), then zeros.
#[must_use]
pub fn test_seed(name: &str) -> [u8; SEED_BYTES] {
    let mut seed = [0; SEED_BYTES];
    seed[..8].copy_from_slice(&TEST_SEED_MARK);
    for (byte, letter) in seed[8..].iter_mut().zip(name.bytes()) {
        *byte = letter;
    }
    seed
}

/// A small generator for the scripts' own jitter (a linear congruential one, Knuth's constants): whole numbers
/// only, so the same on every machine. It is no part of the simulation.
struct Jitter(u64);

impl Jitter {
    fn next(&mut self) -> u32 {
        self.0 = self
            .0
            .wrapping_mul(6_364_136_223_846_793_005)
            .wrapping_add(1_442_695_040_888_963_407);
        (self.0 >> 33) as u32
    }
}

/// A match of `steps` ticks of the loop change-set 3b closed, as a page would drive it. `salt` makes another
/// stream of the same kind.
///
/// What it holds: each of the eight directions held in turn, with a pause every fifth stretch and Shift over every
/// third; Space held for a while; a press counted on every key-down, and taps of Space at uneven gaps, two of them
/// in one tick and now and then six at once, which the endpoint's pacer has to spread; a page that is fast (several
/// posts between two ticks, so post numbers are skipped) and now and then slow (no new post, so the same one is
/// handed in again); host times a tick apart with up to 6 ms of jitter, never running backwards. The counts wrap
/// past 255 on the way. Its header names `content`, the content the match runs on.
#[must_use]
pub fn looped(name: &str, steps: u32, salt: u64, content: &Content) -> Recording {
    let mut jitter = Jitter(0x5348_4D42_4C52_4543 ^ salt);
    let turn = (salt % 8) as u32;
    let mut counts = [0u8; 16];
    let mut held_before = 0;
    let mut post = 0u32;
    let mut handed = Step::at(0.0);
    let mut made = Vec::with_capacity(steps as usize);
    for step in 0..steps {
        let stretch = step / 45;
        let mut held = if stretch % 5 == 4 {
            0
        } else {
            DIRECTIONS[((stretch + turn) % 8) as usize]
        };
        if stretch % 3 == 1 {
            held |= SHIFT;
        }
        if (600..700).contains(&step) {
            held |= SPACE;
        }
        // The page counts a press on every key-down.
        for (button, count) in counts.iter_mut().enumerate() {
            if held & !held_before & (1 << button) != 0 {
                *count = count.wrapping_add(1);
            }
        }
        held_before = held;
        let taps = match (step + turn) % 31 {
            3 | 8 | 17 | 19 | 20 => 1,
            25 => 2,
            _ => 0,
        };
        let burst = if step % 450 == 449 { 6 } else { 0 };
        counts[SPACE_BUTTON] = counts[SPACE_BUTTON].wrapping_add(taps + burst);
        // A slow page has no new post for this tick; a fast one has made one to three since the last.
        if step % 11 != 10 {
            post += 1 + jitter.next() % 3;
            handed.post = post;
            handed.held = held;
            let fours = counts.as_chunks::<4>().0;
            for (word, four) in handed.presses.iter_mut().zip(fours) {
                *word = u32::from_le_bytes(*four);
            }
        }
        let micros =
            u64::from(step + 1) * 1_000_000 / u64::from(TICK_HZ) + u64::from(jitter.next() % 6_001);
        made.push(Step {
            host_ms: micros as f64 / 1000.0,
            ..handed
        });
    }
    Recording {
        header: Header {
            seed: test_seed(name),
            start_tick: 0,
            first_sequence: 0,
            tick_rate: TICK_HZ as u16,
            content_hash: content.sha256,
            mode: MODE_ALONE,
            map_id: content.map_id.clone(),
        },
        steps: made,
    }
}

/// The first recording: one minute of the loop.
#[must_use]
pub fn first_loop(content: &Content) -> Recording {
    looped("first-loop", 1_800, 0, content)
}

/// A move as a step's word holds it: x in bits 0 to 7 and y in bits 8 to 15, each an `i8`. The page has turned the
/// keys under the camera already, so x and y are the map's own x and z.
#[must_use]
pub const fn move_word(x: i8, y: i8) -> u32 {
    u32::from_le_bytes([x.to_le_bytes()[0], y.to_le_bytes()[0], 0, 0])
}

/// How a scripted cursor ray comes down onto the point it aims at: from 50 m above and 30 m toward +z of it, like
/// a camera behind and above. An input the script makes up; nothing of the simulation is read for it.
const RAY_DOWN: [f32; 3] = [0.0, -50.0, -30.0];

/// A cursor ray aimed at `point` (metres), as the bits a step holds: its origin and its direction.
fn ray_at(point: [f32; 3]) -> ([u32; 3], [u32; 3]) {
    let mut origin = [0; 3];
    for (bits, (at, down)) in origin.iter_mut().zip(point.into_iter().zip(RAY_DOWN)) {
        *bits = (at - down).to_bits();
    }
    (origin, RAY_DOWN.map(f32::to_bits))
}

/// What the cursor's ray does over a stretch.
#[derive(Debug, Clone, Copy, PartialEq)]
pub enum Aim {
    /// The page posts no ray (six zeros): the soldier keeps the aim he holds.
    None,
    /// A ray that comes down onto this point of the map (metres), from above and behind it (`RAY_DOWN`).
    At([f32; 3]),
    /// A ray by its own numbers, its origin and then its direction: one to the sky, one level with the ground, one
    /// whose floor crossing lies far outside the map, and the ones no page of ours would post (a number that is no
    /// number, an infinity, a number beyond the cast's reach, no direction).
    Ray([f32; 3], [f32; 3]),
}

/// One stretch of a scripted route: a move held for a number of steps, the buttons held meanwhile, the presses of
/// Space the page counts on its first step beyond a key-down (a tap shorter than a tick), the clicks of the fire
/// button and the presses of the reload button and of the swap button it counts there the same way, and what the cursor's
/// ray does.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Stretch {
    pub steps: u32,
    pub move_x: i8,
    pub move_y: i8,
    pub held: u32,
    pub taps: u8,
    pub clicks: u8,
    pub reloads: u8,
    pub swaps: u8,
    pub aim: Aim,
    /// Whether the posts carry a view time: the ray is cast among the soldiers as a frame half-way between the last
    /// two ticks the page can hold drew them. Without it, among the newest snapshot's.
    pub viewed: bool,
    /// What the route means the soldier to have done by the end of this stretch, for the test that reads him
    /// there; empty for a stretch that only leads to the next.
    pub name: &'static str,
}

impl Stretch {
    /// The same stretch with the cursor's ray coming down onto `point`.
    const fn at(self, point: [f32; 3]) -> Self {
        Self {
            aim: Aim::At(point),
            ..self
        }
    }

    /// The same stretch with the cursor's ray given by its own numbers.
    const fn ray(self, origin: [f32; 3], direction: [f32; 3]) -> Self {
        Self {
            aim: Aim::Ray(origin, direction),
            ..self
        }
    }

    /// The same stretch with these buttons held.
    const fn held(self, buttons: u32) -> Self {
        Self {
            held: buttons,
            ..self
        }
    }

    /// The same stretch with this many taps of Space on its first step.
    const fn tap(self, taps: u8) -> Self {
        Self { taps, ..self }
    }

    /// The same stretch with this many clicks of the fire button on its first step.
    const fn click(self, clicks: u8) -> Self {
        Self { clicks, ..self }
    }

    /// The same stretch with this many presses of the reload button on its first step.
    const fn reload(self, reloads: u8) -> Self {
        Self { reloads, ..self }
    }

    /// The same stretch with one press of the swap button on its first step.
    const fn swap(self) -> Self {
        Self { swaps: 1, ..self }
    }

    /// The same stretch with a view time in its posts.
    const fn viewed(self) -> Self {
        Self {
            viewed: true,
            ..self
        }
    }

    /// The same stretch, named for the test that reads the soldier at its end.
    const fn named(self, name: &'static str) -> Self {
        Self { name, ..self }
    }
}

/// Standing still for `steps`, with no new ray.
const fn stand(steps: u32) -> Stretch {
    go(steps, 0, 0)
}

/// The move (`x`, `y`) held for `steps`, with no new ray: the map's own x and z.
const fn go(steps: u32, x: i8, y: i8) -> Stretch {
    Stretch {
        steps,
        move_x: x,
        move_y: y,
        held: 0,
        taps: 0,
        clicks: 0,
        reloads: 0,
        swaps: 0,
        aim: Aim::None,
        viewed: false,
        name: "",
    }
}

/// Walking straight along one of the map's axes for `steps`, aiming at `aim`.
const fn walk_to(steps: u32, move_x: i8, move_y: i8, aim: [f32; 3]) -> Stretch {
    go(steps, move_x, move_y).at(aim)
}

/// The lane recording's route, from the match's spawn on the street (street_1: x -20, z -0.9): south across the
/// grass to the yard's lane line (z 18, beside the posts along z 20), east along it to the lane's far end, then up
/// and down the 50 m lane (x 25 to 75), one straight move at a time with a short stand at each turn. At his walking
/// speed of 0.21 m a tick the counts below put the turns near x 75 and x 25. The cursor's ray aims at the ground
/// far ahead of him on each stretch.
pub const LANE_ROUTE: [Stretch; 10] = [
    stand(10),
    walk_to(90, 0, 127, [-20.0, 0.0, 22.0]),
    stand(6),
    walk_to(452, 127, 0, [79.0, 0.0, 18.0]),
    stand(6),
    walk_to(238, -127, 0, [21.0, 0.0, 18.0]),
    stand(6),
    walk_to(238, 127, 0, [79.0, 0.0, 18.0]),
    stand(6),
    walk_to(148, -127, 0, [21.0, 0.0, 18.0]),
];

/// A match that walks `route`, as a page would drive it: the move, the held buttons, the press counts and the ray
/// of the stretch in every post; host times a tick apart with up to 6 ms of jitter, never running backwards. An
/// even page makes one new post a tick. An `uneven` one is fast (one to three posts between two ticks, so post
/// numbers are skipped) and now and then slow (no new post, so the same one is handed in again: never on a
/// stretch's first step, so every stretch starts on its own tick). Its header names `content`, the content the
/// match runs on.
#[must_use]
pub fn routed(name: &str, route: &[Stretch], uneven: bool, content: &Content) -> Recording {
    let mut jitter = Jitter(0x5348_4D42_4C52_4543 ^ u64::from(sha256(name.as_bytes())[0]));
    let mut made = Vec::new();
    let mut counts = [0u8; 16];
    let mut held_before = 0;
    let mut post = 0u32;
    let mut handed = Step::at(0.0);
    let mut step = 0u32;
    for stretch in route {
        let (ray_origin, ray_direction) = match stretch.aim {
            Aim::None => ([0; 3], [0; 3]),
            Aim::At(point) => ray_at(point),
            Aim::Ray(origin, direction) => (origin.map(f32::to_bits), direction.map(f32::to_bits)),
        };
        for offset in 0..stretch.steps {
            step += 1;
            // The page counts a press on every key-down, and the stretch's taps, clicks, reloads and swaps on its
            // first step.
            for (button, count) in counts.iter_mut().enumerate() {
                if stretch.held & !held_before & (1 << button) != 0 {
                    *count = count.wrapping_add(1);
                }
            }
            held_before = stretch.held;
            if offset == 0 {
                counts[SPACE_BUTTON] = counts[SPACE_BUTTON].wrapping_add(stretch.taps);
                counts[sim::BUTTON_FIRE] = counts[sim::BUTTON_FIRE].wrapping_add(stretch.clicks);
                counts[sim::BUTTON_RELOAD] =
                    counts[sim::BUTTON_RELOAD].wrapping_add(stretch.reloads);
                counts[sim::BUTTON_SWAP] = counts[sim::BUTTON_SWAP].wrapping_add(stretch.swaps);
            }
            if !(uneven && offset != 0 && step % 11 == 10) {
                post += if uneven { 1 + jitter.next() % 3 } else { 1 };
                let mut presses = [0; 4];
                for (word, four) in presses.iter_mut().zip(counts.as_chunks::<4>().0) {
                    *word = u32::from_le_bytes(*four);
                }
                handed = Step {
                    post,
                    held: stretch.held,
                    presses,
                    movement: move_word(stretch.move_x, stretch.move_y),
                    ray_origin,
                    ray_direction,
                    // Step `n` runs tick `n`: the page holds the blocks of the ticks before it. Half a tick is
                    // 32,768 of 65,536 parts.
                    view_tick: if stretch.viewed { step - 2 } else { 0 },
                    view_fraction: if stretch.viewed { 0x8000 } else { 0 },
                    ..handed
                };
            }
            let micros =
                u64::from(step) * 1_000_000 / u64::from(TICK_HZ) + u64::from(jitter.next() % 6_001);
            made.push(Step {
                host_ms: micros as f64 / 1000.0,
                ..handed
            });
        }
    }
    Recording {
        header: Header {
            seed: test_seed(name),
            start_tick: 0,
            first_sequence: 0,
            tick_rate: TICK_HZ as u16,
            content_hash: content.sha256,
            mode: MODE_ALONE,
            map_id: content.map_id.clone(),
        },
        steps: made,
    }
}

/// The lane recording: 40 seconds of walking at constant speed, for the smoothness readings of the paced replay.
#[must_use]
pub fn lane_walk(content: &Content) -> Recording {
    routed("lane-walk", &LANE_ROUTE, false, content)
}

/// The movement recording's route, from the match's spawn on the street (street_1: x -20, z -0.9), through the
/// street corner and the training yard of the test scene. Every count is a whole number of steps at 0.21 m a tick
/// (0.3192 m at a sprint); where the route must be exact it first walks into something that stops him (the map's
/// edge, a wall's face), so no small error is carried along. `tests/walk_reaches.rs` reads the soldier at the end
/// of each part and holds what the comments here say.
pub const WALK_ROUTE: &[Stretch] = &[
    // He stands where he spawned, and the page posts no ray yet.
    stand(20).named("at the spawn"),
    // The eight directions and four other angles on the open street, the ray on the street beside him; then one
    // move beyond the reach, which the endpoint clamps.
    go(6, 0, -127).at([-15.0, 0.0, 0.0]),
    go(6, 89, -89),
    go(6, 127, 0),
    go(6, 89, 89),
    go(6, 0, 127),
    go(6, -89, 89),
    go(6, -127, 0),
    go(6, -89, -89),
    go(6, 100, 37),
    go(6, -37, 100),
    go(6, -100, -37),
    go(6, 37, -100),
    go(1, -128, -128),
    stand(8).named("after the directions"),
    // A sprint round a square on the grass south of the street, until the stamina runs dry and the sprint locks.
    go(55, 0, 127).held(SHIFT).at([-20.0, 0.0, 20.0]),
    go(55, 127, 0).held(SHIFT),
    go(36, 0, -127).held(SHIFT),
    go(55, -127, 0).held(SHIFT),
    go(30, 0, 127).held(SHIFT).named("the sprint locked"),
    stand(8),
    // South into the map's edge, which stops him: z is exact from here. Then north to the cover wall's line and
    // east into the wall's west end, which stops him: x is exact too.
    go(90, 0, 127).named("at the map's south edge"),
    stand(8),
    go(97, 0, -127),
    stand(8),
    go(70, 127, 0).named("at the cover wall's west end"),
    stand(8),
    // Onto the cover wall (1.0 m) by a jump: straight up, three steps east in the air, and down on its top.
    stand(1).tap(1),
    go(3, 127, 0),
    stand(30).named("on the cover wall"),
    // Along its top and off its east end; back west into that end, which stops him.
    go(20, 127, 0),
    stand(8),
    go(30, -127, 0).named("at the cover wall's east end"),
    stand(8),
    // North across the street into house B's south wall, the ray on that wall; west along it to the alley's mouth.
    go(40, 0, -127)
        .at([-2.0, 1.5, -3.6])
        .named("against house B"),
    stand(8),
    go(13, -127, 0).named("at the alley's mouth"),
    stand(8),
    // North through the 1.5 m alley between the two houses.
    go(28, 0, -127).named("through the alley"),
    stand(8),
    // South-east into house B's north wall: he slides east along it, the speed into the wall lost.
    go(20, 89, 89).named("sliding along house B"),
    stand(8),
    go(6, 0, -127),
    stand(8),
    // East to the yard: onto the 0.55 m step without a jump.
    go(158, 127, 0)
        .at([31.0, 0.55, -9.0])
        .named("on the 0.55 m step"),
    stand(8),
    // Off its south side, round to the floor between the two steps, and east into the 0.56 m step from the floor.
    go(12, 0, 127),
    stand(8),
    go(10, 127, 0),
    stand(8),
    go(12, 0, -127),
    stand(8),
    go(10, 127, 0).named("stopped by the 0.56 m step"),
    stand(8),
    // South to the ledges' line, between the 2.90 m and the 3.05 m ledge.
    go(31, 0, 127),
    stand(8),
    // A running jump east: onto the 3.05 m ledge, across it, down, and into the 3.10 m ledge's face.
    go(40, 127, 0)
        .tap(1)
        .at([36.5, 3.05, -2.5])
        .named("over the 3.05 m ledge"),
    stand(8),
    // A step back and a running jump at the 3.10 m ledge: not gained.
    go(4, -127, 0),
    stand(8),
    go(20, 127, 0).tap(1).named("refused by the 3.10 m ledge"),
    stand(8),
    // Round the ledges on their south side to the 2.90 m ledge's west face, which stops him; a step back, a
    // running jump onto it, and a stand on its top. Then off its west edge to the floor again.
    go(17, 0, 127),
    stand(8),
    go(52, -127, 0),
    stand(8),
    go(17, 0, -127),
    stand(8),
    go(10, 127, 0).named("at the 2.90 m ledge's west face"),
    stand(8),
    go(4, -127, 0),
    stand(8),
    go(14, 127, 0).tap(1),
    stand(30).named("on the 2.90 m ledge"),
    go(22, -127, 0),
    stand(20),
    // South to the thin wall's line and a sprint east into it: 0.2 m of wall, never crossed.
    go(46, 0, 127),
    stand(8),
    go(20, 127, 0)
        .held(SHIFT)
        .named("sprinting at the thin wall"),
    stand(8),
    // Round the wall to the gentle ramp: up it onto its platform, the ray on the platform's top; down again, the
    // ray on the ramp's face.
    go(24, 0, -127),
    stand(8),
    go(47, 127, 0),
    stand(8),
    go(19, 0, 127),
    stand(8),
    go(36, 127, 0)
        .at([47.0, 1.0, 6.0])
        .named("on the gentle platform"),
    stand(8),
    go(36, -127, 0)
        .at([43.0, 0.5, 6.0])
        .named("down the gentle ramp"),
    stand(8),
    // The steep ramp the same way.
    go(28, 0, 127),
    stand(8),
    go(36, 127, 0).named("on the steep platform"),
    stand(8),
    go(36, -127, 0).named("down the steep ramp"),
    stand(8),
    // The jumps. Space held: a jump at every landing. Six taps in one post: the endpoint hands them on one a tick,
    // the first makes a jump and the five that follow find him in the air, so there is no second. A count that
    // moved by 200 in one post reads as gone backwards and is no press at all (the 56 after it bring the page's
    // count back to where the endpoint left it). Then one tap, one jump.
    stand(60).held(SPACE).named("Space held"),
    stand(30),
    stand(40).tap(6).named("six taps at once"),
    stand(40).tap(200).named("a count that went backwards"),
    stand(1).tap(56),
    stand(40).tap(1).named("one tap"),
    // The rays: to the sky and level with the ground (no aim: the aim he holds stays), one whose floor crossing
    // lies far outside the map (held to the map's box), one onto a half centimetre.
    stand(6).ray([0.0, 1.0, 0.0], [0.0, 1.0, 0.0]),
    stand(6)
        .ray([-20.0, 1.0, 0.0], [1.0, 0.0, 0.0])
        .named("after the rays that meet nothing"),
    stand(6)
        .ray([0.0, 50.0, 0.0], [100.0, -1.0, 0.0])
        .named("held to the map's box"),
    stand(6)
        .at([0.125, 0.0, 0.375])
        .named("on a half centimetre"),
    // And the ones no page of ours posts: a number that is no number, an infinity, a number beyond the cast's
    // reach, and no direction. Each is no ray; the aim he holds stays.
    stand(6).ray([f32::NAN, 50.0, 0.0], [0.0, -1.0, 0.0]),
    stand(6).ray([0.0, 50.0, 0.0], [0.0, f32::NEG_INFINITY, 0.0]),
    stand(6).ray([2_097_152.0, 50.0, 0.0], [0.0, -1.0, 0.0]),
    stand(6)
        .ray([0.0, 50.0, 0.0], [0.0, 0.0, 0.0])
        .named("after the hostile rays"),
    // South to the lane, a sprint east along it into the map's east edge, which stops him, and a walk back west
    // with the ray on a post's top.
    go(29, 0, 127),
    stand(8),
    go(130, 127, 0)
        .held(SHIFT)
        .at([79.0, 0.0, 18.0])
        .named("at the map's east edge"),
    stand(8),
    go(95, -127, 0).at([45.1, 1.5, 20.1]).named("the last walk"),
    // The sights (change-set 4d), after everything above so that its steps stay what they were: on west along the
    // lane with the aiming button held, which slows him to the aimed walk; Shift joins and starts no sprint; the
    // aiming button let go with Shift still held, and the sprint starts on that step; a jump in the sights, which
    // rises and lands as any jump while he keeps the aimed walk's speed; and the button let go.
    go(40, -127, 0).held(AIM).named("the aimed walk"),
    go(30, -127, 0)
        .held(AIM | SHIFT)
        .named("Shift held in the sights"),
    go(30, -127, 0)
        .held(SHIFT)
        .named("the sprint after the sights"),
    go(40, -127, 0)
        .held(AIM)
        .tap(1)
        .named("a jump in the sights"),
    stand(12).named("the sights let go"),
    // The window wall (change-set 4d's aim line), after everything above so that its steps stay what they were:
    // back east along the lane until he stands before the middle of the window (x 66; a level shot passes the hole
    // from x 65.6 to 66.4), then the aiming button held with the ray coming down through the hole onto the floor
    // beyond the wall.
    go(136, 127, 0),
    stand(30).named("before the window"),
    stand(30)
        .held(AIM)
        .at([66.0, 0.0, 12.2])
        .named("aiming through the window"),
    // The slopes, after everything above so that its steps stay what they were. West and north to the piece that is too
    // steep to stand on (1.5 m high over 1 m, its foot at x 57), and east into it: he stops at its foot.
    go(52, -127, 0),
    stand(8),
    go(38, 0, -127),
    stand(8),
    go(20, 127, 0)
        .at([60.5, 1.5, 8.5])
        .named("stopped at the slide's foot"),
    stand(8),
    // A step back and a running jump onto its platform; then west at a slow walk off its edge, and down along the
    // slope to its foot.
    go(5, -127, 0),
    stand(8),
    go(14, 127, 0).tap(1),
    stand(30).named("on the slide's platform"),
    go(50, -20, 0).named("down the slide"),
    stand(20),
    // Up again the same way, to the platform's far side, and west off it at a sprint: over the slope, to the floor.
    go(4, -127, 0),
    stand(8),
    go(20, 127, 0).tap(1),
    stand(30).named("on the slide's platform again"),
    go(24, -127, 0)
        .held(SHIFT)
        .named("over the slide at a sprint"),
    stand(8),
    // North to the open floor beside the ledges, and west to the street before house B; into its south wall.
    go(38, 0, -127),
    stand(8),
    go(250, -127, 0).named("back on the street"),
    stand(8),
    go(30, 0, -127).named("against house B again"),
    stand(8),
    // A step back and a jump at a sprint onto its roof: up its south half, over the ridge, down the north half, off it.
    // (At 110 of 127 a tick starts 0.65 m before the ridge, where the rule of before the slopes held him for two.)
    go(4, 0, 127),
    stand(8),
    go(44, 0, -110)
        .held(SHIFT)
        .tap(1)
        .named("over house B's roof"),
    stand(20).named("north of house B"),
];

/// How many steps of the movement recording came before the sights' stretches: the walk as it was frozen before
/// change-set 4d, whose steps and hashes those stretches leave as they were. (The aim line's close aim then moved
/// the hashes of the steps nearer his aim than 0.3 m, where he keeps his facing: `tests/walk_reaches.rs` counts them.)
pub const WALK_STEPS_BEFORE_SIGHTS: usize = 2_400;

/// How many steps of the movement recording came before the slopes' stretches: the walk as it was frozen before the slope
/// limit, whose steps and hashes those stretches leave as they were (`tests/recordings.rs` holds them).
pub const WALK_STEPS_BEFORE_SLOPES: usize = 2_748;

/// The movement recording: 117 seconds on the street corner and in the yard, on an uneven page.
#[must_use]
pub fn walk(content: &Content) -> Recording {
    routed("walk", WALK_ROUTE, true, content)
}

/// The trigger's recording's route: the fire button, from the match's spawn on the street (street_1: x -20, z -0.9)
/// and on the grass south of it, where nothing stands in his way; then (the dummy and the hit) east across the grass
/// to the yard's dummy, which he fires at until it falls and stays by while it stands again; last (the walkers) he
/// fires at a spot in the line of the yard's first walker, which walks through his fire. What the route does is
/// read in his row, his weapon's bytes, the tick's shots and the dummy's row: `tests/shoot_fires.rs` reads them
/// after every step and holds what the comments here say. His SMG fires every 0.072 s, 2.16 ticks: held, its shots
/// leave on the ticks 0, 3, 5, 7, 9, 11, 13, 16 and so on. Since the reload its magazine holds 36: the reload button is
/// pressed twice, where he fires nothing for long enough, so that it runs dry in the long hold and across the walker's
/// line only; every other post is what it was.
pub const SHOOT_ROUTE: &[Stretch] = &[
    // He stands where he spawned, his gun at rest.
    stand(20).named("at rest"),
    // One click, shorter than a tick, the ray on the street beside him: one shot.
    stand(10).click(1).at([-15.0, 0.0, 0.0]).named("one click"),
    // The button held for a second: fourteen shots.
    stand(30).held(FIRE).named("held for a second"),
    stand(10),
    // A double click inside one tick: the endpoint hands the second on a tick later, in the gap after the first
    // one's shot, where it is kept until its own shot is due. Two shots.
    stand(10).click(2).named("a double click"),
    // Ten clicks in one post: the endpoint takes two and drops eight. Two shots and no more.
    stand(20).click(10).named("ten clicks at once"),
    // A count that moved by 200 in one post reads as gone backwards and is no click at all (the 56 after it bring
    // the page's count back to where the endpoint left it).
    stand(10).click(200).named("a count that went backwards"),
    stand(1).click(56),
    // South across the grass at a walk with the button held: he fires and keeps his walking speed.
    go(30, 0, 127).held(FIRE).named("firing at a walk"),
    // The reload button, with 3 rounds left of 36: the gun is full again 57 ticks later, on the tenth step of the sprint
    // back north, a whole sprint and its wait in between.
    stand(8).reload(1),
    // A sprint: the gun is down on every tick of it. Shift let go: the gun comes up over the next five ticks, with
    // nothing asked of it.
    go(30, 0, 127).held(SHIFT).named("a sprint"),
    go(10, 0, 127).named("the wait after a sprint"),
    // Back north at a sprint; then the fire button with Shift still held: the sprint ends on that tick, the gun
    // comes up and fires at its rate; and the button let go with Shift still held: he sprints again at once.
    go(20, 0, -127).held(SHIFT),
    go(20, 0, -127)
        .held(SHIFT | FIRE)
        .named("fire held in a sprint"),
    go(20, 0, -127).held(SHIFT).named("the sprint comes back"),
    // South again with Shift held and one click on the first step: the sprint breaks for six ticks, the click is
    // kept, its shot leaves when the gun is up, and he sprints again.
    go(20, 0, 127)
        .held(SHIFT)
        .click(1)
        .named("a click in a sprint"),
    stand(8),
    // In the sights, the ray on the grass ahead of him: the button held fires as it does out of them.
    stand(20)
        .held(AIM | FIRE)
        .at([-20.0, 0.0, 12.0])
        .named("firing in the sights"),
    // The aiming button let go, the fire button still held, and a jump: the hold goes on with no new press, in the
    // air as on the ground.
    stand(30).held(FIRE).tap(1).named("firing in a jump"),
    stand(8),
    // Three clicks, each with a ray no page of ours posts (a number that is no number, an infinity, no direction):
    // no aim comes of them, the aim he holds stays, and each click is a click.
    stand(6)
        .click(1)
        .ray([f32::NAN, 50.0, 0.0], [0.0, -1.0, 0.0])
        .named("a click with a ray that is no number"),
    stand(6)
        .click(1)
        .ray([0.0, 50.0, 0.0], [0.0, f32::NEG_INFINITY, 0.0])
        .named("a click with a ray to an infinity"),
    stand(6)
        .click(1)
        .ray([0.0, 50.0, 0.0], [0.0, 0.0, 0.0])
        .named("a click with a ray of no direction"),
    // The button held for twenty seconds, two rounds left in the gun: two shots, then the reload by itself and 36 more,
    // again and again; what is left of a tick is carried from each gap into the next.
    stand(600).held(FIRE).named("held for twenty seconds"),
    stand(30).named("at rest again"),
    // The dummy and the hit. The match holds the map's targets (the recording's mode), so the yard's dummy has stood
    // at its spawn, target_yard (x 22, z 1), since the first tick, off the line of every shot above. He walks south to
    // z 9 and east along it to x 22, eight metres south of the dummy, keeping the aim he held.
    go(15, 0, 127),
    stand(8),
    go(200, 127, 0),
    stand(20).named("eight metres south of the dummy"),
    // The ray on the dummy's middle, a metre up, and the button held: the aim on its body, on its side toward the
    // ray, and a shot every 2.16 ticks, each a hit of 8 points (he stands inside the falloff's start). The thirteenth,
    // on the stretch's step 26 (counted from 0), fells it; the six after it pass where it lies, the aim on the floor
    // behind it.
    stand(40)
        .held(FIRE)
        .at([22.0, 1.0, 1.0])
        .named("firing at the dummy"),
    // The button let go, the ray where it was: the dummy lies there. And the reload button.
    stand(100)
        .reload(1)
        .at([22.0, 1.0, 1.0])
        .named("the dummy down"),
    // On the 120th tick after its fall it stands again at its spawn, a new generation with its full health, and the
    // aim is on its body again.
    stand(30)
        .at([22.0, 1.0, 1.0])
        .named("the dummy stands again"),
    // The walkers. The button held for three seconds with the ray resting on a spot a metre up in the line of the
    // yard's first walker (target_yard_a_walk: from x 30 to 38 along z 18), 13.5 m away: it walks through the ray
    // and back, and the shots that leave while the ray is on its body hit it. The magazine is out on the stretch's step
    // 76, and the reload that starts there is under way when the recording ends. The posts carry their view time.
    stand(90)
        .held(FIRE)
        .at([32.0, 1.0, 18.0])
        .viewed()
        .named("firing across a walker's line"),
    stand(10)
        .at([32.0, 1.0, 18.0])
        .viewed()
        .named("the walker walks on"),
    // Head and legs, after everything above so that its steps stay what they were. The reload ends (its 57th step is this
    // stretch's 33rd). Then the button held for 24 steps, eleven shots at the dummy: with the ray on its boots five hits
    // of 5.2 points, and with the ray over its face hits of 20.8, the fourth of which fells it; two pass where it lies.
    stand(40).named("the gun full again"),
    stand(10)
        .held(FIRE)
        .at([22.0, 0.0, 1.1])
        .named("firing at its boots"),
    stand(14)
        .held(FIRE)
        .at([22.0, 1.2, 1.0])
        .named("firing at its head"),
];

/// The trigger's recording: 52 seconds of the fire button on an uneven page, in a match with the map's targets
/// (`MODE_TARGETS`): near its end it fells the yard's dummy and sees it stand again, then fires across a walker's line,
/// and last at the dummy's boots and its head.
#[must_use]
pub fn shoot(content: &Content) -> Recording {
    let mut recording = routed("shoot", SHOOT_ROUTE, true, content);
    recording.header.mode = MODE_TARGETS;
    recording
}

/// The reload's recording's route, from the match's spawn on the street, on its content's SMG: 36 rounds, a shot every
/// 2.16 ticks, a reload of 57 ticks and its band from the 23rd to the 34th of them. Each part's first step is the tick
/// its button is pressed on. `tests/reload_runs.rs` reads his gun after every step.
pub const RELOAD_ROUTE: &[Stretch] = &[
    stand(10).at([-15.0, 0.0, 0.0]).named("at rest"),
    // The button held: 36 shots, the reload that starts with the last, and three shots of the next magazine.
    stand(140).held(FIRE).named("the empty gun's own reload"),
    stand(60).reload(1).named("early, with rounds left"),
    stand(10).held(FIRE).named("five shots"),
    // The band: the second press on the 24th tick after the first, the fire button with it.
    stand(24).reload(1).named("a reload up to the band"),
    stand(10).held(FIRE).reload(1).named("a hit"),
    // The one try: used up on the 12th tick, so that the press in the band on the 28th does nothing.
    stand(12).reload(1).named("a reload short of the band"),
    stand(16).reload(1).named("too early"),
    stand(35).reload(1).named("a second press, in the band"),
    stand(5).held(FIRE).named("two shots"),
    stand(40).reload(1).named("a reload past the band"),
    stand(20).reload(1).named("too late"),
    stand(5).held(FIRE).named("two more"),
    // A sprint: the reload starts in it and goes on, and a hit in it fills the gun; then the button without Shift.
    go(26, 0, 127)
        .held(SHIFT)
        .reload(1)
        .named("a reload in a sprint"),
    go(10, 0, 127)
        .held(SHIFT)
        .reload(1)
        .named("a hit in the sprint"),
    go(10, 0, 127).held(FIRE).named("fire after the sprint"),
    // Sixteen seconds of the button: the magazine and three more, each loaded by itself.
    stand(480).held(FIRE).named("magazine after magazine"),
];

/// The reload's recording: 30 seconds of a gun that is emptied and loaded in every way there is.
#[must_use]
pub fn reload(content: &Content) -> Recording {
    routed("reload", RELOAD_ROUTE, true, content)
}

/// The rifle's recording's route, from the match's spawn on the street, on its content's two guns: the SMG in hand, 36
/// rounds, and the rifle, 1 round, up 9 ticks after it is taken up, a reload of 105 ticks and its band from the 42nd to the
/// 62nd of them. Each part's first step is the tick its button is pressed on. `tests/reload_runs.rs` reads his guns after
/// every step.
pub const RIFLE_ROUTE: &[Stretch] = &[
    stand(10).at([-15.0, 0.0, 0.0]).named("at rest"),
    stand(5).held(FIRE).named("two shots of the SMG"),
    stand(5).swap().named("the rifle taken up"),
    // The button held: one shot when the rifle is up, and its reload by itself.
    stand(50).held(FIRE).named("the rifle's one shot"),
    // R in the band with the button held: loaded, fired and reloading again on one tick.
    stand(10).held(FIRE).reload(1).named("a hit and a shot"),
    // A swap ends the reload; back at the empty rifle it starts from the beginning.
    stand(10).swap().named("away in the reload"),
    stand(110).swap().named("back to the empty rifle"),
    stand(10).held(FIRE).named("another shot"),
    // The try used up, and two swaps: the reload starts anew, and the press in its band does nothing.
    stand(5).reload(1).named("too early"),
    stand(5).swap().named("away after the miss"),
    stand(50).swap().named("back after the miss"),
    stand(60).reload(1).named("a second press, in the band"),
    // A swap in a sprint: he goes on sprinting, and the SMG is up after it as after any sprint.
    go(20, 0, 127).held(SHIFT).named("a sprint with the rifle"),
    go(20, 0, 127)
        .held(SHIFT)
        .swap()
        .named("a swap in the sprint"),
    go(10, 0, 127).held(FIRE).named("the SMG after the sprint"),
    // Eighteen seconds of the button: the rifle's own pace, a shot every 105 ticks.
    stand(540).swap().held(FIRE).named("the rifle's own pace"),
];

/// The rifle's recording: 30 seconds of the two guns, taken up and put away in every way there is.
#[must_use]
pub fn rifle(content: &Content) -> Recording {
    routed("rifle", RIFLE_ROUTE, true, content)
}

/// Sixteen directions round the compass, each a move of full length or nearly, and standing still.
const COMPASS: [(i8, i8); 17] = [
    (0, -127),
    (49, -117),
    (89, -89),
    (117, -49),
    (127, 0),
    (117, 49),
    (89, 89),
    (49, 117),
    (0, 127),
    (-49, 117),
    (-89, 89),
    (-117, 49),
    (-127, 0),
    (-117, -49),
    (-89, -89),
    (-49, -117),
    (0, 0),
];

/// A long match that roams the test scene, for the test that compares two processes: `steps` ticks of short
/// stretches drawn from the scripts' own small generator (whole numbers only, so the same on every machine): a
/// direction out of sixteen or a stand, a sprint on about one in three, now and then a tap or a held Space, and on
/// about every second a ray onto a point of the map, on the ground or up to 3 m above it. `salt` makes another
/// roam of the same kind. Never committed: it is made again by every run.
#[must_use]
pub fn roam(name: &str, steps: u32, salt: u64, content: &Content) -> Recording {
    let mut jitter = Jitter(0x524F_414D ^ salt);
    let mut route = Vec::new();
    let mut left = steps;
    while left > 0 {
        let length = (5 + jitter.next() % 40).min(left);
        left -= length;
        let (x, y) = COMPASS[(jitter.next() % 17) as usize];
        let mut stretch = go(length, x, y);
        if jitter.next().is_multiple_of(3) {
            stretch = stretch.held(SHIFT);
        }
        match jitter.next() % 8 {
            0 => stretch = stretch.tap(1),
            1 => stretch = stretch.held(stretch.held | SPACE),
            _ => {}
        }
        if jitter.next().is_multiple_of(2) {
            // A point of the test scene's map, in half metres: x -32 to 80, z -24 to 24, y 0 to 3.
            let x = -32.0 + (jitter.next() % 225) as f32 * 0.5;
            let z = -24.0 + (jitter.next() % 97) as f32 * 0.5;
            let y = (jitter.next() % 7) as f32 * 0.5;
            stretch = stretch.at([x, y, z]);
        }
        route.push(stretch);
    }
    routed(name, &route, true, content)
}

/// A script: it makes one recording on the content it is given, the same every time.
pub type Script = fn(&Content) -> Recording;

/// Every committed recording: its name, the map of its frozen content its match is played on, and the script that
/// makes it.
pub const RECORDINGS: [(&str, &str, Script); 6] = [
    ("first-loop", "test-scene", first_loop),
    ("lane-walk", "test-scene", lane_walk),
    ("walk", "test-scene", walk),
    ("shoot", "test-scene", shoot),
    ("reload", "test-scene", reload),
    ("rifle", "test-scene", rifle),
];

/// The tick whose shared bytes each recording's word-size vector pins.
pub const VECTOR_TICK: u32 = 900;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_test_seed_is_the_mark_then_the_name() {
        let seed = test_seed("first-loop");
        assert_eq!(seed[..18], *b"TESTSEEDfirst-loop");
        assert!(seed[18..].iter().all(|byte| *byte == 0));
        // A long name is cut, never an overflow.
        assert_eq!(test_seed(&"n".repeat(40))[8..], [b'n'; 24]);
    }

    /// The test bundle's content, on its map.
    fn test_content() -> Content {
        Content::of(content::bundle::test_bundle().as_bytes(), "test-scene")
    }

    #[test]
    fn a_recording_s_header_names_the_content_it_is_given() {
        let content = test_content();
        assert_eq!(
            content.sha256,
            sha256(content::bundle::test_bundle().as_bytes())
        );
        let header = first_loop(&content).header;
        assert_eq!(
            (header.content_hash, header.map_id),
            (content.sha256, content.map_id)
        );
    }

    /// The script holds what its text says it holds: checked on the steps themselves.
    #[test]
    fn the_first_loop_holds_what_its_description_says() {
        let recording = first_loop(&test_content());
        let steps = &recording.steps;
        assert_eq!(steps.len(), 1_800);
        assert!(recording.encode().is_ok());
        // Every direction and a pause are held at some step, and so are Shift and Space.
        for keys in DIRECTIONS.into_iter().chain([0]) {
            let seen = steps.iter().any(|step| step.held & 0xF == keys);
            assert!(seen, "move keys {keys:#b}");
        }
        for button in [SHIFT, SPACE] {
            assert!(steps.iter().any(|step| step.held & button != 0));
        }
        // No step aims: the first loop is play without the sights.
        assert!(steps.iter().all(|step| step.held & AIM == 0));
        // Post numbers repeat (a slow page) and skip (a fast one), and never go back.
        let posts = || {
            steps
                .windows(2)
                .map(|pair| pair[1].post.wrapping_sub(pair[0].post))
        };
        assert!(posts().any(|gap| gap == 0) && posts().any(|gap| gap > 1));
        assert!(posts().all(|gap| gap <= 3));
        // Space's count moves by 2 and by 6 or more in one step somewhere, and wraps past 255.
        let space = |step: &Step| step.presses[1].to_le_bytes()[0];
        let jumps = || {
            steps
                .windows(2)
                .map(|pair| space(&pair[1]).wrapping_sub(space(&pair[0])))
        };
        assert!(jumps().any(|by| by == 2) && jumps().any(|by| by >= 6));
        assert!(
            steps
                .windows(2)
                .any(|pair| space(&pair[1]) < space(&pair[0]))
        );
        // Host times: a tick apart on average, jittered, never backwards.
        let gaps = || {
            steps
                .windows(2)
                .map(|pair| pair[1].host_ms - pair[0].host_ms)
        };
        assert!(gaps().all(|gap| gap > 27.0 && gap < 40.0));
        assert!(gaps().any(|gap| gap < 30.0) && gaps().any(|gap| gap > 36.0));
        // Another salt is another stream of the same kind.
        let other = looped("first-loop", 1_800, 3, &test_content());
        assert_ne!(other.steps, recording.steps);
        assert_eq!(other.header, recording.header);
    }

    #[test]
    fn a_move_word_holds_its_two_parts_as_the_step_reads_them() {
        assert_eq!(move_word(0, 0), 0);
        assert_eq!(move_word(127, 0), 0x007F);
        assert_eq!(move_word(0, 127), 0x7F00);
        assert_eq!(move_word(-127, -1), 0xFF81);
        assert_eq!(move_word(-128, -128), 0x8080);
    }

    /// The script holds what its text says it holds: checked on the steps themselves. Where the soldier walks by
    /// them is `tests/walk_reaches.rs`'s.
    #[test]
    fn the_lane_walk_holds_what_its_description_says() {
        let recording = lane_walk(&test_content());
        let steps = &recording.steps;
        assert_eq!(steps.len(), 1_200);
        assert_eq!(recording.header.seed[..17], *b"TESTSEEDlane-walk");
        assert!(recording.encode().is_ok());
        // One new post a tick; nothing held, nothing pressed: he only walks.
        assert!(
            steps
                .iter()
                .enumerate()
                .all(|(at, step)| step.post == at as u32 + 1)
        );
        assert!(
            steps
                .iter()
                .all(|step| step.held == 0 && step.presses == [0; 4])
        );
        // One straight move at a time, along the map's axes at full length, or none.
        let straight = [move_word(0, 127), move_word(127, 0), move_word(-127, 0)];
        assert!(
            steps
                .iter()
                .all(|step| step.movement == 0 || straight.contains(&step.movement))
        );
        for word in straight {
            assert!(
                steps.iter().any(|step| step.movement == word),
                "{word:#06x}"
            );
        }
        // The lane itself: three whole walks of 238 steps or the last part of one, east and west in turn.
        let lane: Vec<&Stretch> = LANE_ROUTE
            .iter()
            .skip(5)
            .filter(|stretch| stretch.move_x != 0)
            .collect();
        assert_eq!(
            lane.iter()
                .map(|stretch| (stretch.steps, stretch.move_x))
                .collect::<Vec<_>>(),
            [(238, -127), (238, 127), (148, -127)]
        );
        // While he walks the cursor's ray comes down on a point of the ground; while he stands the page posts none.
        for step in steps {
            let ray = step.ray_direction.map(f32::from_bits);
            if step.movement == 0 {
                assert_eq!((step.ray_origin, step.ray_direction), ([0; 3], [0; 3]));
            } else {
                assert_eq!(ray, RAY_DOWN);
                let origin = step.ray_origin.map(f32::from_bits);
                assert_eq!(origin[1] + ray[1], 0.0, "the ray's point is on the ground");
            }
        }
        // Host times as a live page's: a tick apart on average, jittered, never backwards.
        let gaps = || {
            steps
                .windows(2)
                .map(|pair| pair[1].host_ms - pair[0].host_ms)
        };
        assert!(gaps().all(|gap| gap > 27.0 && gap < 40.0));
        assert!(gaps().any(|gap| gap < 30.0) && gaps().any(|gap| gap > 36.0));
        // The same script gives the same bytes every time.
        assert_eq!(lane_walk(&test_content()).encode(), recording.encode());
    }

    /// The movement recording's script holds what its text says it holds: checked on the steps themselves. What
    /// the soldier meets by them is `tests/walk_reaches.rs`'s.
    #[test]
    fn the_walk_holds_what_its_description_says() {
        let recording = walk(&test_content());
        let steps = &recording.steps;
        assert_eq!(steps.len(), 3_521);
        assert_eq!(
            WALK_ROUTE.iter().map(|stretch| stretch.steps).sum::<u32>(),
            3_521
        );
        assert_eq!(recording.header.seed[..12], *b"TESTSEEDwalk");
        assert!(recording.encode().is_ok());
        // The eight directions, four other angles and one move beyond the reach (which the endpoint clamps).
        let moves = |x: i8, y: i8| steps.iter().any(|step| step.movement == move_word(x, y));
        for (x, y) in COMPASS.into_iter().step_by(2) {
            assert!(moves(x, y), "({x}, {y})");
        }
        for (x, y) in [(100, 37), (-37, 100), (-100, -37), (37, -100), (-128, -128)] {
            assert!(moves(x, y), "({x}, {y})");
        }
        // Shift, Space and the aiming button are held somewhere; Space's count moves by 1, by 6 and by 200 in one
        // step, and by the 56 that bring it back.
        for button in [SHIFT, SPACE, AIM] {
            assert!(steps.iter().any(|step| step.held & button != 0));
        }
        // The sights' stretches stand between everything else and the slopes': no step before or after them holds the
        // aiming button or counts a press of it, and theirs hold it on 140 steps (40, 30 and 40, and the 30 before the
        // window), with Shift on 30 of them, and count its three presses, one at each time it goes down.
        let aimed = |step: &Step| step.held & AIM != 0;
        let aim_presses =
            |step: &Step| step.presses[sim::BUTTON_AIM / 4].to_le_bytes()[sim::BUTTON_AIM % 4];
        let (before, sights) = steps[..WALK_STEPS_BEFORE_SLOPES].split_at(WALK_STEPS_BEFORE_SIGHTS);
        assert!(
            before
                .iter()
                .all(|step| !aimed(step) && aim_presses(step) == 0)
        );
        assert!(!steps[WALK_STEPS_BEFORE_SLOPES..].iter().any(aimed));
        assert_eq!(sights.len(), 348);
        assert_eq!(sights.iter().filter(|step| aimed(step)).count(), 140);
        let both = |step: &&Step| aimed(step) && step.held & SHIFT != 0;
        assert_eq!(sights.iter().filter(both).count(), 30);
        assert_eq!(steps.last().map(aim_presses), Some(3));
        assert!(sights.windows(2).all(|pair| {
            let pressed = aim_presses(&pair[1]).wrapping_sub(aim_presses(&pair[0]));
            pressed == u8::from(aimed(&pair[1]) && !aimed(&pair[0]))
        }));
        let space = |step: &Step| step.presses[1].to_le_bytes()[0];
        let moved: Vec<u8> = steps
            .windows(2)
            .map(|pair| space(&pair[1]).wrapping_sub(space(&pair[0])))
            .collect();
        for by in [1, 6, 200, 56] {
            assert!(moved.contains(&by), "{by}");
        }
        // An uneven page: post numbers repeat (a slow page) and skip (a fast one), and never go back; a stretch's
        // first step always brings a new post.
        let posts = || {
            steps
                .windows(2)
                .map(|pair| pair[1].post.wrapping_sub(pair[0].post))
        };
        assert!(posts().any(|gap| gap == 0) && posts().any(|gap| gap > 1));
        assert!(posts().all(|gap| gap <= 3));
        let mut first = 0;
        for stretch in WALK_ROUTE {
            assert!(
                first == 0 || steps[first].post != steps[first - 1].post,
                "step {first}"
            );
            first += stretch.steps as usize;
        }
        // The rays: none (six zeros), rays that come down on a point, and rays by their own numbers, among them one
        // with a number that is no number, one with an infinity, one beyond the cast's reach and one with no
        // direction.
        let rays: Vec<([f32; 3], [f32; 3])> = steps
            .iter()
            .map(|step| {
                (
                    step.ray_origin.map(f32::from_bits),
                    step.ray_direction.map(f32::from_bits),
                )
            })
            .collect();
        let zero = [0.0; 3];
        assert!(
            rays.iter()
                .any(|(origin, direction)| *origin == zero && *direction == zero)
        );
        assert!(rays.iter().any(|(_, direction)| *direction == RAY_DOWN));
        assert!(rays.iter().any(|(origin, _)| origin[0].is_nan()));
        assert!(
            rays.iter()
                .any(|(_, direction)| direction[1] == f32::NEG_INFINITY)
        );
        assert!(rays.iter().any(|(origin, _)| origin[0] == 2_097_152.0));
        assert!(
            rays.iter()
                .any(|(origin, direction)| *origin != zero && *direction == zero)
        );
        assert!(rays.iter().any(|(_, direction)| direction[1] > 0.0));
        // Host times as a live page's: a tick apart on average, jittered, never backwards.
        let gaps = || {
            steps
                .windows(2)
                .map(|pair| pair[1].host_ms - pair[0].host_ms)
        };
        assert!(gaps().all(|gap| gap > 27.0 && gap < 40.0));
        // The same script gives the same bytes every time.
        assert_eq!(walk(&test_content()).encode(), recording.encode());
    }

    /// The trigger's recording's script holds what its text says it holds: checked on the steps themselves. What his
    /// gun does by them is `tests/shoot_fires.rs`'s.
    #[test]
    fn the_shoot_recording_holds_what_its_description_says() {
        let recording = shoot(&test_content());
        let steps = &recording.steps;
        assert_eq!(steps.len(), 1_560);
        assert_eq!(
            SHOOT_ROUTE.iter().map(|stretch| stretch.steps).sum::<u32>(),
            1_560
        );
        assert_eq!(recording.header.seed[..13], *b"TESTSEEDshoot");
        // A match with the map's targets, so the yard's dummy stands in it.
        assert_eq!(recording.header.mode, MODE_TARGETS);
        assert!(recording.encode().is_ok());
        // The fire button is held on 884 steps (30, 30, 20, 20, 30, 600, the dummy's 40, the walker's 90, and the 24 at the
        // dummy's boots and head), on 20 of them with Shift and on 20 with the aiming button; Shift alone is held too.
        let holds = |buttons: u32| {
            let all = steps.iter().filter(|step| step.held & buttons == buttons);
            all.count()
        };
        assert_eq!(
            [holds(FIRE), holds(FIRE | SHIFT), holds(FIRE | AIM)],
            [884, 20, 20]
        );
        assert!(steps.iter().any(|step| step.held == SHIFT));
        // The page's count of the button moves where the button goes down and where a stretch clicks, in the
        // route's order: one click; the held second; two, ten, 200 and the 56 that bring it back; the walk; the
        // hold and the click in a sprint; the sights (the jump's hold is the same hold: no new press); the three
        // clicks with a ray that is none; the long hold; the hold on the dummy; the hold across the walker's line; the
        // last, from its boots to its head.
        let count =
            |step: &Step| step.presses[sim::BUTTON_FIRE / 4].to_le_bytes()[sim::BUTTON_FIRE % 4];
        let moved: Vec<u8> = steps
            .windows(2)
            .map(|pair| count(&pair[1]).wrapping_sub(count(&pair[0])))
            .filter(|by| *by != 0)
            .collect();
        assert_eq!(
            moved,
            [1, 1, 2, 10, 200, 56, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
        );
        // And of the reload button: on the first step of its two stretches, one press each.
        let reloads = |step: &Step| step.presses[2].to_le_bytes()[0];
        assert_eq!((sim::BUTTON_RELOAD / 4, sim::BUTTON_RELOAD % 4), (2, 0));
        let pressed: Vec<usize> = (1..steps.len())
            .filter(|at| reloads(&steps[*at]) != reloads(&steps[at - 1]))
            .collect();
        assert_eq!((pressed, reloads(&steps[1_559])), (vec![141, 1_266], 2));
        // A view time in the 100 steps of the walker's line and in no other: half-way between two ticks the page can
        // hold, one and a half before its own (a post handed in again keeps the one it was made with).
        for (at, step) in steps.iter().enumerate() {
            let lag = at as u32 + 1 - step.view_tick;
            let viewed = (2..=3).contains(&lag) && step.view_fraction == 0x8000;
            let none = (step.view_tick, step.view_fraction) == (0, 0);
            let line = (1_396..1_496).contains(&at);
            assert!(if line { viewed } else { none }, "step {at}");
        }
        // He stands, or walks south, north or (to the dummy) east at full length; Space is pressed once.
        let moves: std::collections::BTreeSet<u32> =
            steps.iter().map(|step| step.movement).collect();
        let straight = [0, move_word(0, 127), move_word(0, -127), move_word(127, 0)];
        assert_eq!(moves, straight.into_iter().collect());
        assert_eq!(
            steps.last().map(|step| step.presses[1].to_le_bytes()[0]),
            Some(1)
        );
        // The rays that are none: a number that is no number, an infinity, and no direction.
        let rays = |found: fn([f32; 3], [f32; 3]) -> bool| {
            let found = |step: &&Step| {
                found(
                    step.ray_origin.map(f32::from_bits),
                    step.ray_direction.map(f32::from_bits),
                )
            };
            steps.iter().filter(found).count()
        };
        assert_eq!(rays(|origin, _| origin[0].is_nan()), 6);
        assert_eq!(rays(|_, direction| direction[1] == f32::NEG_INFINITY), 6);
        assert_eq!(
            rays(|origin, direction| origin[1] == 50.0 && direction == [0.0; 3]),
            6
        );
        // The ray onto the dummy's middle, a metre up, on the 170 steps of its three last stretches.
        assert_eq!(
            rays(|origin, direction| origin == [22.0, 51.0, 31.0] && direction == RAY_DOWN),
            170
        );
        // An uneven page, as the movement recording's: post numbers repeat and skip and never go back, and a
        // stretch's first step always brings a new post.
        let posts = || {
            steps
                .windows(2)
                .map(|pair| pair[1].post.wrapping_sub(pair[0].post))
        };
        assert!(posts().any(|gap| gap == 0) && posts().any(|gap| gap > 1));
        assert!(posts().all(|gap| gap <= 3));
        let mut first = 0;
        for stretch in SHOOT_ROUTE {
            assert!(
                first == 0 || steps[first].post != steps[first - 1].post,
                "step {first}"
            );
            first += stretch.steps as usize;
        }
        // The same script gives the same bytes every time.
        assert_eq!(shoot(&test_content()).encode(), recording.encode());
    }

    /// A roam is as long as asked, the same for the same salt and another for another, and holds moves, sprints,
    /// jumps and rays; every move is within the reach the room takes.
    #[test]
    fn a_roam_is_a_long_match_of_many_short_stretches() {
        let roamed = roam("roam", 3_000, 9, &test_content());
        let steps = &roamed.steps;
        assert_eq!(steps.len(), 3_000);
        assert!(roamed.encode().is_ok());
        assert_eq!(roam("roam", 3_000, 9, &test_content()).steps, *steps);
        assert_ne!(roam("roam", 3_000, 10, &test_content()).steps, *steps);
        let moves: std::collections::BTreeSet<u32> =
            steps.iter().map(|step| step.movement).collect();
        assert_eq!(moves.len(), 17, "sixteen directions and a stand");
        for (x, y) in COMPASS {
            assert!(sim::move_in_reach(x, y), "({x}, {y})");
            assert!(moves.contains(&move_word(x, y)), "({x}, {y})");
        }
        for button in [SHIFT, SPACE] {
            assert!(steps.iter().any(|step| step.held & button != 0));
        }
        assert!(
            steps
                .iter()
                .any(|step| step.ray_direction == RAY_DOWN.map(f32::to_bits))
        );
        assert!(steps.iter().any(|step| step.ray_direction == [0; 3]));
        assert!(
            steps
                .windows(2)
                .any(|pair| pair[1].presses != pair[0].presses)
        );
    }
}
