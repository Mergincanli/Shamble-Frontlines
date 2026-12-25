//! The page's newest input, as the Worker's host hands it over once per tick. The page posts one per drawn frame
//! and the host keeps the newest by its number, so a post that comes late cannot roll the counts back; the
//! endpoint takes what the host hands it. `number` counts the page's posts and is never the protocol's command
//! sequence.
#![cfg_attr(
    not(test),
    deny(
        clippy::unwrap_used,
        clippy::expect_used,
        clippy::indexing_slicing,
        clippy::arithmetic_side_effects
    )
)]

use sim::vec::V3;
use sim::{BUTTONS, move_in_reach};

/// The cursor's ray as the page posts it: where it starts and which way it goes, in metres. The direction need not
/// have length 1.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Ray {
    pub origin: V3,
    pub direction: V3,
}

/// What a post says of the cursor's ray.
#[derive(Debug, Clone, Copy, PartialEq)]
pub enum PostRay {
    /// No ray in this post: the page made none.
    None,
    /// Six numbers that are no ray, because one of them is not finite. The endpoint counts it.
    Refused,
    Ray(Ray),
}

impl PostRay {
    /// From the six plain numbers that cross the bindings (the origin's x, y, z, then the direction's), in this
    /// order: six zeros are no ray (by value, so a minus zero is a zero, and a number that is none is not); else a
    /// number that is not finite makes the six refused; else they are the ray. Any six numbers are taken.
    #[must_use]
    pub fn from_numbers(ray: [f32; 6]) -> Self {
        let [ox, oy, oz, dx, dy, dz] = ray;
        if ray.iter().all(|part| *part == 0.0) {
            Self::None
        } else if ray.iter().all(|part| part.is_finite()) {
            Self::Ray(Ray {
                origin: V3::new(ox, oy, oz),
                direction: V3::new(dx, dy, dz),
            })
        } else {
            Self::Refused
        }
    }
}

/// A move held to the wire's reach (`sim::MOVE_REACH`, a length of 127), in whole numbers: while it is longer, its
/// longer part steps one toward 0, and both step when they are as long as each other, so the direction stays as near
/// as whole numbers allow. A move within the reach comes back as it is, the eight directions of a keyboard among
/// them ((127, 0), (89, 89) and their mirrors); a page that rounds a diagonal up to (90, 90) gets (89, 89), and the
/// one whole number the reach cannot hold, -128, becomes -127. Whatever it changes is still a full-length move to the
/// simulation (`sim::world::FULL_MOVE_SQ`).
#[must_use]
pub fn clamp_move(x: i8, y: i8) -> (i8, i8) {
    let (mut x, mut y) = (x, y);
    while !move_in_reach(x, y) {
        let (long_x, long_y) = (x.unsigned_abs(), y.unsigned_abs());
        if long_x >= long_y {
            x = x.saturating_sub(x.signum());
        }
        if long_y >= long_x {
            y = y.saturating_sub(y.signum());
        }
    }
    (x, y)
}

/// One post: which buttons are held, the page's running count of presses per button, each wrapping at 256, the move
/// (x and y of the wish, each a whole number, together no longer than 127) and the cursor's ray. A post that is
/// skipped loses no press, because the next one's counts still hold it.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Post {
    pub number: u32,
    pub buttons: u16,
    pub presses: [u8; BUTTONS],
    pub move_x: i8,
    pub move_y: i8,
    pub ray: PostRay,
    /// The view time of the frame the ray was made from (ADR 0001 part 5): the tick of the older block it was drawn
    /// from, and how far toward the next tick, in parts of [`VIEW_PARTS`]. `[0, 0]` is no view time.
    pub view: [u32; 2],
}

/// The parts of a tick a view time's fraction counts: a fraction is below this.
pub const VIEW_PARTS: u32 = 65_536;

impl Post {
    /// Before the page's first post: nothing held, no press, no move, no ray, no view time.
    pub const NONE: Self = Self {
        number: 0,
        buttons: 0,
        presses: [0; BUTTONS],
        move_x: 0,
        move_y: 0,
        ray: PostRay::None,
        view: [0; 2],
    };

    /// From the 15 plain numbers that cross the bindings: the post number; the held buttons in the low 16 bits (the
    /// rest is ignored); the 16 counts packed four to a word, button `k` in byte `k % 4` of word `k / 4`; the move in
    /// the low 16 bits of one word, x in bits 0 to 7 and y in bits 8 to 15, each a signed byte (the rest is ignored:
    /// a recording packs it the same way), held to the reach here, where it enters (`clamp_move`); the cursor
    /// ray's six numbers (`PostRay::from_numbers`); and the view time's tick and fraction, which the endpoint judges
    /// (`Endpoint::cast_aim`). Any 15 numbers are taken.
    #[must_use]
    pub fn from_numbers(
        number: u32,
        held: u32,
        counts: [u32; 4],
        movement: u32,
        ray: [f32; 6],
        view: [u32; 2],
    ) -> Self {
        let mut presses = [0; BUTTONS];
        for (four, word) in presses.as_chunks_mut().0.iter_mut().zip(counts) {
            *four = word.to_le_bytes();
        }
        let [low, high, ..] = held.to_le_bytes();
        let [x, y, ..] = movement.to_le_bytes();
        let (move_x, move_y) = clamp_move(i8::from_le_bytes([x]), i8::from_le_bytes([y]));
        Self {
            number,
            buttons: u16::from_le_bytes([low, high]),
            presses,
            move_x,
            move_y,
            ray: PostRay::from_numbers(ray),
            view,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use sim::world::FULL_MOVE_SQ;

    /// The move (-100, 37) as one word: x's byte 0x9C below y's 0x25. The Worker's tests pack the same pair to the
    /// same number (`packages/sim-worker/src/host.test.ts`), so a swap of the two parts or a lost sign on either side
    /// of the bindings shows.
    const MOVE_WORD: u32 = 0x259C;

    #[test]
    fn the_numbers_unpack_to_each_button_s_count_the_held_bits_the_move_and_the_ray() {
        let counts = [0x0403_0201, 0x0807_0605, 0, 0xFF00_0000];
        let ray = [1.0, 2.5, -3.0, 0.0, -1.0, 0.25];
        // The spare bits above the held buttons and above the move are ignored.
        let movement = 0xFFFF_0000 | MOVE_WORD;
        let post = Post::from_numbers(7, 0xFFFF_8001, counts, movement, ray, [90, 0x8000]);
        assert_eq!((post.number, post.view), (7, [90, 0x8000]));
        assert_eq!(post.buttons, 0x8001);
        assert_eq!(
            post.presses,
            [1, 2, 3, 4, 5, 6, 7, 8, 0, 0, 0, 0, 0, 0, 0, 255]
        );
        assert_eq!((post.move_x, post.move_y), (-100, 37));
        assert_eq!(post.ray, PostRay::from_numbers(ray));
        assert!(matches!(post.ray, PostRay::Ray(_)));
        let none = Post::from_numbers(0, 0, [0; 4], 0, [0.0; 6], [0; 2]);
        assert_eq!(none, Post::NONE);
        // A move past the reach is held to it where it enters: (-128, -128), (-127, 1) and (90, 90) as words.
        for (word, held) in [
            (0x8080, (-89, -89)),
            (0x0181, (-126, 1)),
            (0x5A5A, (89, 89)),
            (0x007F, (127, 0)),
            (0x8100, (0, -127)),
        ] {
            let post = Post::from_numbers(1, 0, [0; 4], word, [0.0; 6], [0; 2]);
            assert_eq!((post.move_x, post.move_y), held, "{word:#06x}");
        }
        // Any 15 numbers are taken (netcode-architect's T2-2): the largest words, and a ray of numbers that are none.
        let most = u32::MAX;
        let any = Post::from_numbers(most, most, [most; 4], most, [f32::NAN; 6], [most; 2]);
        assert_eq!((any.buttons, any.presses), (0xFFFF, [255; BUTTONS]));
        assert_eq!(
            (any.move_x, any.move_y, any.ray),
            (-1, -1, PostRay::Refused)
        );
    }

    /// Netcode-architect's T2-1, over every pair of whole numbers a move can hold.
    #[test]
    fn a_move_is_held_to_the_reach_toward_zero_and_one_inside_it_is_left_alone() {
        let (mut inside, mut changed) = (0_u32, 0_u32);
        for x in i8::MIN..=i8::MAX {
            for y in i8::MIN..=i8::MAX {
                let (held_x, held_y) = clamp_move(x, y);
                assert!(move_in_reach(held_x, held_y), "{x} {y}");
                if move_in_reach(x, y) {
                    assert_eq!((held_x, held_y), (x, y));
                    inside += 1;
                    continue;
                }
                changed += 1;
                // Each part only toward 0, its sign kept, and never past 0.
                for (was, is) in [(x, held_x), (y, held_y)] {
                    assert!(is.unsigned_abs() <= was.unsigned_abs(), "{x} {y}");
                    assert!(is == 0 || is.signum() == was.signum(), "{x} {y}");
                }
                // What was past the reach is still a full-length move, and has lost less than the reach's rim.
                let length_sq = i32::from(held_x).pow(2) + i32::from(held_y).pow(2);
                assert!(length_sq >= FULL_MOVE_SQ, "{x} {y}: {length_sq}");
                // The direction's mirror is the clamp's mirror.
                assert_eq!(clamp_move(y, x), (held_y, held_x), "{x} {y}");
                if x != i8::MIN && y != i8::MIN {
                    assert_eq!(clamp_move(-x, y), (-held_x, held_y), "{x} {y}");
                    assert_eq!(clamp_move(x, -y), (held_x, -held_y), "{x} {y}");
                }
            }
        }
        assert_eq!(inside + changed, 65_536);
        // The pairs within 127 of the origin: counted by the rule itself.
        let within = (-128_i32..=127)
            .flat_map(|x| (-128_i32..=127).map(move |y| (x, y)))
            .filter(|(x, y)| x * x + y * y <= 127 * 127)
            .count();
        assert_eq!(inside as usize, within);
        // The eight directions of a keyboard stay as they are.
        for (x, y) in [(127, 0), (0, 127), (89, 89)] {
            for (sx, sy) in [(1, 1), (1, -1), (-1, 1), (-1, -1)] {
                assert_eq!(clamp_move(x * sx, y * sy), (x * sx, y * sy));
            }
        }
        // A diagonal rounded up steps both parts; the one number the reach cannot hold steps once; the rest by hand.
        for (from, to) in [
            ((90, 90), (89, 89)),
            ((-90, 90), (-89, 89)),
            ((90, -90), (89, -89)),
            ((127, 127), (89, 89)),
            ((-128, -128), (-89, -89)),
            ((-128, 0), (-127, 0)),
            ((0, -128), (0, -127)),
            ((-127, 1), (-126, 1)),
            ((127, 20), (125, 20)),
            ((91, 90), (89, 89)),
            ((-128, 127), (-89, 89)),
        ] {
            assert_eq!(clamp_move(from.0, from.1), to, "{from:?}");
        }
    }

    /// The three readings of six numbers (netcode-architect's 7.4; T2-2 and Z2's half here): zeros by value are no
    /// ray, a number that is not finite refuses the six, and anything else is the ray.
    /// One list for both sides of the page's keys (the advisor agent's P7, 29 November): `clamp_move_cases.txt`, which
    /// the page's twin reads too (`packages/client/src/input/move.test.mjs`). A change to either clamp fails its own
    /// test on the same lines.
    #[test]
    fn the_clamp_is_the_page_s_twin_pair_for_pair_on_the_shared_list() {
        let list = include_str!("clamp_move_cases.txt");
        let (mut read, mut changed) = (0, 0);
        for line in list.lines().filter(|line| !line.starts_with('#')) {
            let numbers: Vec<i8> = line
                .split_whitespace()
                .filter(|word| *word != "->")
                .map(|word| {
                    word.parse()
                        .unwrap_or_else(|_| panic!("{line}: {word} is no signed byte"))
                })
                .collect();
            let [x, y, held_x, held_y] = numbers[..] else {
                panic!("{line}: four numbers");
            };
            assert_eq!(clamp_move(x, y), (held_x, held_y), "{line}");
            read += 1;
            changed += u32::from((x, y) != (held_x, held_y));
        }
        assert!(
            read >= 200 && changed >= 40,
            "{read} lines, {changed} changed"
        );
    }

    #[test]
    fn six_numbers_are_no_ray_a_refused_one_or_the_ray() {
        let ray = [1.0, 2.5, -3.0, 0.0, -1.0, 0.25];
        assert_eq!(
            PostRay::from_numbers(ray),
            PostRay::Ray(Ray {
                origin: V3::new(1.0, 2.5, -3.0),
                direction: V3::new(0.0, -1.0, 0.25),
            })
        );
        // Zeros, with a minus zero in each place in turn: no ray.
        assert_eq!(PostRay::from_numbers([0.0; 6]), PostRay::None);
        for place in 0..6 {
            let mut zeros = [0.0_f32; 6];
            zeros[place] = -0.0;
            assert_eq!(PostRay::from_numbers(zeros), PostRay::None, "{place}");
        }
        // One number that is not finite, in each place, among numbers that are and among zeros: refused. A NaN among
        // five zeros is not six zeros.
        let signalling = f32::from_bits(0x7FA0_0000);
        assert!(signalling.is_nan());
        for place in 0..6 {
            for bad in [f32::NAN, signalling, f32::INFINITY, f32::NEG_INFINITY] {
                for rest in [ray, [0.0; 6]] {
                    let mut six = rest;
                    six[place] = bad;
                    assert_eq!(
                        PostRay::from_numbers(six),
                        PostRay::Refused,
                        "{place} {bad}"
                    );
                }
            }
            // One number in one place, the rest zero, is a ray (it has an origin or a direction).
            let mut one = [0.0_f32; 6];
            one[place] = f32::MIN_POSITIVE;
            assert!(matches!(PostRay::from_numbers(one), PostRay::Ray(_)));
        }
        // The largest numbers are finite: a ray, which the cast then judges.
        assert!(matches!(
            PostRay::from_numbers([f32::MAX; 6]),
            PostRay::Ray(_)
        ));
    }
}
