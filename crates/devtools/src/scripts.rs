//! The scripts the recordings are made from (ADR 0002 part 8). A recording is never captured from play: it is made
//! by a function here, with whole numbers and no clock (a step's host time is one exact division of a whole number
//! of microseconds), so making it again is one exact command and gives the same bytes on any machine. The committed
//! files are these functions' output (`files`), checked on every test run.

use sim::{SEED_BYTES, TICK_HZ};

use crate::recording::{Header, Recording, Step, TEST_SEED_MARK};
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

/// The page's buttons, as `packages/client/src/input/keyboard.ts` numbers them.
const W: u32 = 1 << 0;
const A: u32 = 1 << 1;
const S: u32 = 1 << 2;
const D: u32 = 1 << 3;
const SPACE_BUTTON: usize = 4;
const SPACE: u32 = 1 << SPACE_BUTTON;
const SHIFT: u32 = 1 << 5;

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

/// One stretch of a scripted route: a move held for a number of steps, and the point on the map the cursor's ray
/// aims at meanwhile (`None`: the page posts no ray, six zeros, and the soldier keeps the aim he holds).
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Stretch {
    pub steps: u32,
    pub move_x: i8,
    pub move_y: i8,
    pub aim: Option<[f32; 3]>,
}

/// Standing still for `steps`, aiming nowhere new.
const fn stand(steps: u32) -> Stretch {
    Stretch {
        steps,
        move_x: 0,
        move_y: 0,
        aim: None,
    }
}

/// Walking straight along one of the map's axes for `steps`, aiming at `aim`.
const fn walk_to(steps: u32, move_x: i8, move_y: i8, aim: [f32; 3]) -> Stretch {
    Stretch {
        steps,
        move_x,
        move_y,
        aim: Some(aim),
    }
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

/// A match that walks `route`, as a page would drive it: one new post a tick, the move and the ray of the stretch
/// in every post, nothing held and nothing pressed; host times a tick apart with up to 6 ms of jitter, never
/// running backwards. Its header names `content`, the content the match runs on.
#[must_use]
pub fn routed(name: &str, route: &[Stretch], content: &Content) -> Recording {
    let mut jitter = Jitter(0x5348_4D42_4C52_4543 ^ u64::from(sha256(name.as_bytes())[0]));
    let mut made = Vec::new();
    let mut step = 0u32;
    for stretch in route {
        let (ray_origin, ray_direction) = stretch.aim.map_or(([0; 3], [0; 3]), ray_at);
        for _ in 0..stretch.steps {
            step += 1;
            let micros =
                u64::from(step) * 1_000_000 / u64::from(TICK_HZ) + u64::from(jitter.next() % 6_001);
            made.push(Step {
                post: step,
                movement: move_word(stretch.move_x, stretch.move_y),
                ray_origin,
                ray_direction,
                ..Step::at(micros as f64 / 1000.0)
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
            map_id: content.map_id.clone(),
        },
        steps: made,
    }
}

/// The lane recording: 40 seconds of walking at constant speed, for the smoothness readings of the paced replay.
#[must_use]
pub fn lane_walk(content: &Content) -> Recording {
    routed("lane-walk", &LANE_ROUTE, content)
}

/// A script: it makes one recording on the content it is given, the same every time.
pub type Script = fn(&Content) -> Recording;

/// Every committed recording: its name, the map of its frozen content its match is played on, and the script that
/// makes it.
pub const RECORDINGS: [(&str, &str, Script); 2] = [
    ("first-loop", "test-scene", first_loop),
    ("lane-walk", "test-scene", lane_walk),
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
}
