//! Splitting credits between players by weight, by Mustafa's SPLIT (a) of 2026-11-29: "each player gets their
//! rounded-down share and the odd credits rotate from player to player" (the option as the rules builder's report
//! worded it; he answered "A"). No credit is lost or made (his item 9e): the shares always sum to the total.

use super::ids::PlayerId;

/// A player and his weight in a split (what he put in, or 1 for an equal split).
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Weighted {
    pub player: PlayerId,
    pub weight: u32,
}

/// Why a split could not be made; the caller decides what happens to the credits then, so none is lost silently.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum SplitError {
    /// `weights` and `out` differ in length.
    Lengths,
    /// The players are not in the strictly rising order of their ids.
    NotInOrder,
    /// No weight above zero: nobody to pay.
    NoWeight,
}

/// Splits `total` credits by `weights` (in the rising order of the players' ids) into `out`. Each player first gets
/// the rounded-down share, `total * weight / sum`. The credits left over (fewer than the players with a weight) go one
/// each to the next players with a weight, starting with the first whose id is at or after `next` and going round in
/// the order of the ids. Returns where the next split starts: just past the last player given an odd credit, or `next`
/// unchanged when there was none. Nothing is allocated.
pub fn split_by_weight(
    total: u32,
    weights: &[Weighted],
    next: PlayerId,
    out: &mut [u32],
) -> Result<PlayerId, SplitError> {
    if weights.len() != out.len() {
        return Err(SplitError::Lengths);
    }
    if weights
        .windows(2)
        .any(|pair| pair[1].player <= pair[0].player)
    {
        return Err(SplitError::NotInOrder);
    }
    let sum: u64 = weights.iter().map(|entry| u64::from(entry.weight)).sum();
    if sum == 0 {
        return Err(SplitError::NoWeight);
    }
    let total_wide = u64::from(total);
    let mut given = 0_u64;
    for (share, entry) in out.iter_mut().zip(weights) {
        // Both factors are below 2^32, so the product fits in 64 bits, and the share is at most the total.
        let floor = total_wide * u64::from(entry.weight) / sum;
        *share = u32::try_from(floor).unwrap_or(total);
        given += floor;
    }
    // Each player with a weight loses less than one credit to rounding down, so fewer credits are left than such
    // players: one round gives them all out.
    let mut left = total_wide - given;
    let start = weights
        .iter()
        .position(|entry| entry.player >= next)
        .unwrap_or(0);
    let mut cursor = next;
    for step in 0..weights.len() {
        if left == 0 {
            break;
        }
        let index = (start + step) % weights.len();
        if weights[index].weight == 0 {
            continue;
        }
        out[index] += 1;
        left -= 1;
        cursor = PlayerId(weights[index].player.0.wrapping_add(1));
    }
    Ok(cursor)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn weighted(list: &[(u16, u32)]) -> Vec<Weighted> {
        list.iter()
            .map(|(player, weight)| Weighted {
                player: PlayerId(*player),
                weight: *weight,
            })
            .collect()
    }

    #[test]
    fn the_odd_credit_rotates_from_player_to_player() {
        let equal = weighted(&[(1, 1), (2, 1), (3, 1)]);
        let mut out = [0; 3];
        let mut next = PlayerId(0);
        let mut seen = Vec::new();
        for _ in 0..4 {
            next = split_by_weight(10, &equal, next, &mut out).expect("a split");
            seen.push(out);
        }
        assert_eq!(seen, [[4, 3, 3], [3, 4, 3], [3, 3, 4], [4, 3, 3]]);
    }

    #[test]
    fn shares_by_what_each_put_in_round_down_and_the_odd_credit_still_rotates() {
        // 150, 100 and 50 put in; 3 credits paid: 1.5, 1 and 0.5, rounded down to 1, 1, 0, and one odd credit.
        let weights = weighted(&[(1, 150), (2, 100), (3, 50)]);
        let mut out = [0; 3];
        let mut next = PlayerId(0);
        let mut seen = Vec::new();
        for _ in 0..3 {
            next = split_by_weight(3, &weights, next, &mut out).expect("a split");
            seen.push(out);
        }
        assert_eq!(seen, [[2, 1, 0], [1, 2, 0], [1, 1, 1]]);
        // With nothing left over the turn stays where it is.
        assert_eq!(
            split_by_weight(6, &weights, PlayerId(2), &mut out),
            Ok(PlayerId(2))
        );
        assert_eq!(out, [3, 2, 1]);
    }

    #[test]
    fn a_player_with_no_weight_never_gets_an_odd_credit() {
        let weights = weighted(&[(1, 1), (2, 0), (3, 1)]);
        let mut out = [0; 3];
        assert_eq!(
            split_by_weight(3, &weights, PlayerId(2), &mut out),
            Ok(PlayerId(4))
        );
        assert_eq!(out, [1, 0, 2]);
    }

    #[test]
    fn the_turn_goes_round_past_the_highest_id() {
        let weights = weighted(&[(5, 1), (u16::MAX, 1)]);
        let mut out = [0; 2];
        assert_eq!(
            split_by_weight(1, &weights, PlayerId(6), &mut out),
            Ok(PlayerId(0))
        );
        assert_eq!(out, [0, 1]);
        assert_eq!(
            split_by_weight(1, &weights, PlayerId(0), &mut out),
            Ok(PlayerId(6))
        );
        assert_eq!(out, [1, 0]);
    }

    #[test]
    fn every_split_keeps_every_credit() {
        let mut out = [0; 5];
        for total in 0..2_000_u32 {
            for next in 0..8_u16 {
                let weights = weighted(&[
                    (1, total % 7),
                    (2, 50),
                    (3, 0),
                    (4, total % 13 + 1),
                    (6, 300),
                ]);
                split_by_weight(total, &weights, PlayerId(next), &mut out).expect("a split");
                assert_eq!(out.iter().sum::<u32>(), total);
                assert_eq!(out[2], 0);
            }
        }
        let wide = weighted(&[(1, u32::MAX), (2, u32::MAX), (3, 1)]);
        split_by_weight(u32::MAX, &wide, PlayerId(0), &mut out[..3]).expect("a split");
        assert_eq!(
            out[..3].iter().map(|share| u64::from(*share)).sum::<u64>(),
            u64::from(u32::MAX)
        );
    }

    #[test]
    fn refusals_are_named() {
        let mut out = [0; 2];
        assert_eq!(
            split_by_weight(5, &weighted(&[(1, 1)]), PlayerId(0), &mut out),
            Err(SplitError::Lengths)
        );
        assert_eq!(
            split_by_weight(5, &weighted(&[(2, 1), (1, 1)]), PlayerId(0), &mut out),
            Err(SplitError::NotInOrder)
        );
        assert_eq!(
            split_by_weight(5, &weighted(&[(1, 0), (2, 0)]), PlayerId(0), &mut out),
            Err(SplitError::NoWeight)
        );
    }
}
