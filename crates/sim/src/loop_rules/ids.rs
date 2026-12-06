//! The ids the rules of the loop speak in, in one file (Mustafa's item 6d of 2026-11-29): when the main line's own
//! player and team ids reach main (Builder V6's change-set 4c-2 holds `SoldierId` in `crates/sim/src/ids.rs` and a
//! soldier's team as a `u8`), the switch is an edit here. Money belongs to the player, never to a soldier, a seat or a
//! connection (his item 6f), so `PlayerId` is not a soldier's id. A swapped-in id must still order (`Ord`): the economy
//! sorts its inputs.

/// A player of the match: the same id across a leave and a rejoin.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub struct PlayerId(pub u16);

/// A team of the match, counted from 0: the same width as the soldier row's `team` on the main line.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub struct TeamId(pub u8);

/// A squad of the match (his Advisor's default 2b of 2026-11-30: "up to 4 players, one leader, named Alpha, Bravo,
/// Charlie and so on per team"): unique across the match's teams, and the same id across the split's move, which gives
/// the squad its new team's next free name (8b-1e). Its name is a view, never its id.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub struct SquadId(pub u8);

/// A resource point (a harvester spot): its index in the map's list of points.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub struct PointId(pub u8);

/// A building with a core: its index in the map's list of them.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub struct BuildingId(pub u8);

/// A harvester: its slot in the economy's table and the slot's generation when it was made, so an id kept past the
/// harvester's end names a generation that is gone and resolves to nothing (as `SoldierId` does on the main line).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub struct HarvesterId {
    pub slot: u16,
    pub generation: u16,
}

/// A team hologram waiting for its chip-ins (his "placeholder", 2026-11-29 and 30): a bot slot of a building and the
/// slot's generation when it was placed.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub struct PlaceholderId {
    pub slot: u16,
    pub generation: u16,
}

/// A repair bot: a bot slot of a building and the slot's generation when the bot was made.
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
    /// A building's core (working name, his answers of 2026-11-30: "The repair station is now the building core"),
    /// where repair bots attach. Its C4 damage waits for shooting on the main line.
    BuildingCore(BuildingId),
}
