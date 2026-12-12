//! The press pacer: from the page's running press counts to the counters a command carries (ADR 0001 part 5). The
//! room takes at most one press per button per tick, so a button's counter moves by at most one per command and
//! the rest waits its turn: a second tap inside one tick is applied one tick later (Mustafa's answer PRESS-PACE
//! (a), 2026-11-23). A tap shorter than a frame is not lost, because the page counted it, and a command that is
//! sent twice does not double it, because it carries counters and not edges.
//!
//! The wait has a bound per button (`backlog`): a press beyond it is dropped and counted, and the page shows such a
//! press as lost. For every button but fire it is `MAX_BACKLOG`, where only a machine gets (more than 30 presses a
//! second on one key for over 8 seconds). For the fire button it is `FIRE_BACKLOG`, 2: the click of this command
//! and one behind it. With the wide bound a burst of clicks would keep a gun firing for 8.5 seconds with no button
//! held; with 2 a double click inside one tick still fires twice, a tick apart.
#![cfg_attr(
    not(test),
    deny(
        clippy::unwrap_used,
        clippy::expect_used,
        clippy::indexing_slicing,
        clippy::arithmetic_side_effects
    )
)]

use protocol::wrap::press_edges;
use sim::{BUTTON_FIRE, BUTTONS};

/// The most presses of one button that are held at once: the one the next command carries and those behind it.
pub const MAX_BACKLOG: u16 = 255;

/// The same for the fire button.
pub const FIRE_BACKLOG: u16 = 2;

/// The bound of this button.
#[must_use]
pub const fn backlog(button: usize) -> u16 {
    if button == BUTTON_FIRE {
        FIRE_BACKLOG
    } else {
        MAX_BACKLOG
    }
}

/// One button: the page's count as of the last call, the presses the page counted that no command has carried
/// yet, and the counter of the last command.
#[derive(Clone, Copy, Default)]
struct Button {
    seen: u8,
    waiting: u16,
    counter: u8,
}

/// Paces one player's presses, button by button.
#[derive(Default)]
pub struct PressPacer {
    buttons: [Button; BUTTONS],
    flooded: u32,
    backwards: u32,
}

impl PressPacer {
    /// The counters of the next command, given the page's counts now: each button with a press waiting moves by
    /// one. A count that went backwards is ignored and counted (it reads as 128 or more presses ahead, which no
    /// honest page sends between two ticks); presses above the button's bound (`backlog`) are dropped and counted.
    #[must_use]
    pub fn next(&mut self, page: &[u8; BUTTONS]) -> [u8; BUTTONS] {
        for (at, (button, page)) in self.buttons.iter_mut().zip(page).enumerate() {
            let new = press_edges(button.seen, *page);
            if new >= 0x80 {
                self.backwards = self.backwards.wrapping_add(1);
            } else {
                button.seen = *page;
                let bound = backlog(at);
                let total = button.waiting.saturating_add(u16::from(new));
                let over = total.saturating_sub(bound);
                self.flooded = self.flooded.wrapping_add(u32::from(over));
                button.waiting = total.min(bound);
            }
            if let Some(left) = button.waiting.checked_sub(1) {
                button.waiting = left;
                button.counter = button.counter.wrapping_add(1);
            }
        }
        self.buttons.map(|button| button.counter)
    }

    /// How many presses wait their turn, over all buttons.
    #[must_use]
    pub fn waiting(&self) -> u32 {
        let waiting = self.buttons.iter().map(|button| u32::from(button.waiting));
        waiting.fold(0, u32::wrapping_add)
    }

    /// Presses dropped above their button's bound, and counts that went backwards; each wraps.
    #[must_use]
    pub const fn refused(&self) -> (u32, u32) {
        (self.flooded, self.backwards)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// The page's counts with button 0 at `first` and button 15 at `last`.
    fn page(first: u8, last: u8) -> [u8; BUTTONS] {
        let mut counts = [0; BUTTONS];
        (counts[0], counts[BUTTONS - 1]) = (first, last);
        counts
    }

    #[test]
    fn each_button_moves_by_at_most_one_per_command_and_the_rest_waits() {
        let mut pacer = PressPacer::default();
        assert_eq!(pacer.next(&page(0, 0)), page(0, 0));
        // Three taps of button 0 and one of button 15 inside one tick: one each now, the other two in turn.
        assert_eq!(pacer.next(&page(3, 1)), page(1, 1));
        assert_eq!(pacer.waiting(), 2);
        assert_eq!(pacer.next(&page(3, 1)), page(2, 1));
        // A new tap joins the queue behind the ones waiting.
        assert_eq!(pacer.next(&page(4, 1)), page(3, 1));
        assert_eq!(pacer.next(&page(4, 1)), page(4, 1));
        assert_eq!(pacer.next(&page(4, 1)), page(4, 1));
        assert_eq!((pacer.waiting(), pacer.refused()), (0, (0, 0)));
    }

    #[test]
    fn the_counters_wrap_at_256_with_the_page_s() {
        let mut pacer = PressPacer::default();
        let mut made = 0u8;
        for tap in 1..=1000u32 {
            made = made.wrapping_add(1);
            let sent = pacer.next(&page(made, 0));
            assert_eq!(u32::from(sent[0]), tap % 256);
        }
        assert_eq!((pacer.waiting(), pacer.refused()), (0, (0, 0)));
    }

    #[test]
    fn a_count_that_goes_back_is_ignored_and_a_flood_is_cut() {
        let mut pacer = PressPacer::default();
        assert_eq!(pacer.next(&page(10, 0)), page(1, 0));
        assert_eq!(pacer.waiting(), 9);
        // An older post's count: nothing is added, nothing is taken back, and the queue goes on.
        assert_eq!(pacer.next(&page(9, 0)), page(2, 0));
        assert_eq!((pacer.waiting(), pacer.refused()), (8, (0, 1)));
        // 127 more per call is the most that counts; the queue stops at 255 and the rest is dropped and counted.
        let mut made = 10u8;
        for _ in 0..3 {
            made = made.wrapping_add(127);
            let _ = pacer.next(&page(made, 0));
        }
        assert_eq!(pacer.waiting(), 254);
        assert_eq!(pacer.refused(), (8 + 3 * 127 - 255 - 2, 1));
    }

    /// The fire button's bound (netcode-architect's NA-4): a burst of ten clicks inside one tick fires on two
    /// commands, this one and the next, and eight are dropped and counted; no click is left to fire later with no
    /// button touched. A double click inside one tick is two clicks, a tick apart. Every other button keeps the
    /// wide bound, the one beside fire among them.
    #[test]
    fn the_fire_button_holds_two_presses_and_drops_the_rest_of_a_burst() {
        let fire = |count: u8, other: u8| {
            let mut counts = [0; BUTTONS];
            (counts[BUTTON_FIRE], counts[BUTTON_FIRE - 1]) = (count, other);
            counts
        };
        assert_eq!((BUTTON_FIRE, FIRE_BACKLOG, backlog(BUTTON_FIRE)), (7, 2, 2));
        let wide = (0..BUTTONS).filter(|button| backlog(*button) == MAX_BACKLOG);
        assert_eq!(wide.count(), BUTTONS - 1);
        let mut pacer = PressPacer::default();
        // Ten clicks of fire and ten presses of the button beside it, in one tick.
        assert_eq!(pacer.next(&fire(10, 10)), fire(1, 1));
        assert_eq!((pacer.waiting(), pacer.refused()), (1 + 9, (8, 0)));
        assert_eq!(pacer.next(&fire(10, 10)), fire(2, 2));
        // The burst is spent: fire's counter stands while the other button's nine go on, one a command.
        for sent in 3..=10 {
            assert_eq!(pacer.next(&fire(10, 10)), fire(2, sent));
        }
        assert_eq!(pacer.next(&fire(10, 10)), fire(2, 10));
        assert_eq!((pacer.waiting(), pacer.refused()), (0, (8, 0)));
        // A double click inside one tick: both fire, a tick apart, and nothing is dropped.
        assert_eq!(pacer.next(&fire(12, 10)), fire(3, 10));
        assert_eq!(pacer.next(&fire(12, 10)), fire(4, 10));
        // Two clicks in one tick and a third in the next: each is taken in its turn, none dropped.
        assert_eq!(pacer.next(&fire(14, 10)), fire(5, 10));
        assert_eq!(pacer.next(&fire(15, 10)), fire(6, 10));
        assert_eq!(pacer.next(&fire(15, 10)), fire(7, 10));
        assert_eq!((pacer.waiting(), pacer.refused()), (0, (8, 0)));
    }
}
