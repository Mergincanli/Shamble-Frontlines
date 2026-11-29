//! The ids the rules of the loop speak in, in one file (Mustafa's item 6d of 2026-11-29): when the main line's own
//! player and team ids reach main (Builder V6's change-set 4c-2 holds `SoldierId` in `crates/sim/src/ids.rs` and a
//! soldier's team as a `u8`), the switch is an edit here. Money belongs to the player, never to a soldier, a seat or a
//! connection (his item 6f), so `PlayerId` is not a soldier's id.

/// A player of the match: the same id across a leave and a rejoin.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub struct PlayerId(pub u16);

/// A team of the match, counted from 0: the same width as the soldier row's `team` on the main line.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub struct TeamId(pub u8);

/// A resource point: its index in the map's list of points.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub struct PointId(pub u8);

/// A building with a repair station: its index in the map's list of them.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub struct BuildingId(pub u8);

/// A harvester: its slot in the economy's table and the slot's generation when it was made, so an id kept past the
/// harvester's end names a generation that is gone and resolves to nothing (as `SoldierId` does on the main line).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub struct HarvesterId {
    pub slot: u16,
    pub generation: u16,
}

/// A repair bot: its slot and the slot's generation, as a harvester's.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub struct RepairBotId {
    pub slot: u16,
    pub generation: u16,
}

/// A place where a player must stand for a purchase (his item 6a: "who stands in which zone").
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub enum ZoneId {
    /// A team's buy terminal, in its barracks.
    BuyTerminal(TeamId),
    /// The repair station of a building.
    RepairStation(BuildingId),
}

/// What a chip-in press pays towards (his item 8a: "the chip-in placeholder (50 a press) for repair bots and similar
/// things"). One kind so far; a "similar thing" is a new kind here, with its own pot.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub enum ChipInTarget {
    /// The next repair bot of a building.
    RepairBot(BuildingId),
}
