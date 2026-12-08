//! Respawn (8b-2 of his queue; his start block of 2026-11-29, 8b: "The main line builds health and death with
//! shooting; you own only when and where a soldier comes back"): when a dead soldier comes back, where, and his spawn
//! protection. The main line tells a death here and asks these rules where a soldier appears, where his team's
//! terminal stands and whether he is protected. Plain data in fixed tables, as in the economy and the match rules:
//! nothing reads a clock, a hashed map or a random source, and it runs on the authority only.
//!
//! - When: "a fixed 10 s, tunable" (his RESPAWN-TIME (a) of 2026-11-30, evening, relayed): `respawn_wait`, counted from
//!   his death. A wait or a protection ends in the first step that starts at or after its start plus its duration, a
//!   step's start being `units_at`'s, in u64, as for the match's timers (`match_rules.rs`'s header).
//! - Where: his team's barracks, the first building of its order (`TeamOrder`), while it stands. His RESPAWN-WHERE
//!   of 2026-11-30, evening, relayed: "barracks fallen, team still in: players can still spawn in its ruins, or at the
//!   next standing building (order set per map)", by his pick (`SpawnPick`), the ruins or the first standing building
//!   after the barracks in his team's order. "In the ruins the terminal is dead, so no buying there" (the same
//!   answer): a team's terminal is at the first standing building of its order (`terminal`), never in the ruins.
//! - A player the split moves (8b-1e, 8b-1f): his soldier leaves the team that fell at his move, and he comes back on
//!   his new team after `respawn_wait` counted from the move, at its place.
//! - Protection: "3 s, blocks every enemy effect; firing or any ability ends it" (his PROTECTION of 2026-11-30,
//!   evening, relayed; the 3 s are LOOP_V2 §2's of 2026-11-04): from his respawn for `spawn_protection`, and from
//!   his first spawn alike, a reading (below); held as a range of units, `[start, end)` (`Protection`), so a hit the
//!   authority judges at the shooter's rewound time (ADR 0001: a shot is judged against what its shooter saw) asks
//!   `protected_at` for that time. His firing or an ability (`Acted`, which the main line sends for a protected player
//!   only) moves the range's end to its tick. Its effect, named for the netcode review (the advisor agent's condition
//!   4 of 2026-12-04): a protected player who fires stays immune, up to the rewind cap, to shots aimed before he fired.
//!   One range per player holds while `respawn_wait` is longer than the rewind cap, a first spawn's range too (a death
//!   or a move and a full wait come before the next). The outline that shows who is protected is his "Idea for later":
//!   not built.
//! - The camera (LEVEL-C2 of 2026-12-02, his decision in his Advisor's wording: "The camera faces the centre at the
//!   start and after each respawn; a setting turns the reset off (C2)"): `Respawned` is the player's own event, which
//!   his client turns the camera on; the soldier's appearance is the world's.
//! - A step: its inputs sorted into one order (`RespawnInput`'s kinds), so the order they arrive in changes nothing;
//!   then the timers: each wait that ends brings its player back, or blocks him while his team is out. In a tick,
//!   respawn steps after the match rules and before the economy. Its `TeamOut`, `Moved` and `Joined` are the wiring's
//!   copies of the match rules' hand-ons to the economy (`EconomyFeed`), its `Fell` the main line's
//!   `BuildingDestroyed`, which the match rules take too and which it judges as they do, and its `Ended` theirs; so it
//!   never disagrees with them on a player's team, a building or a team out. Who is in the match and on which team
//!   stays theirs: a first soldier, at the match's start or a later join, is the world's spawn, which the main line
//!   tells here (`FirstSpawn`, so his range opens: a reading, below), and once his barracks has fallen the world asks
//!   `place` with no pick for it, as for a respawn.
//! - The queries `place`, `terminal` and `protected_at` are the authority's reads for the main line, not client views.
//!   Who may see an event: a respawn, a protection ended and a spawn blocked the player's own (a default); an input
//!   that changed nothing no player.
//! - Defaults, not his decisions (his BOARD-LOOP of 2026-12-04, point 3): no pick by the respawn takes the next
//!   standing building (the ruins have no terminal); a team's terminal stands at its barracks while it stands, then
//!   at the first standing building after it in its order; a moved player comes back after the wait from his move, at
//!   his new team's place, whether his soldier was alive, his wait running or blocked; a pick holds until he changes it
//!   or the split moves him (a move resets it: it was made for another base); a wait that ends while his team is out
//!   ends blocked (`SpawnBlocked`) until his move, a death after the knock-out alike; a death or a move ends his
//!   protection in its tick (his soldier is gone), with no event; the tuning refuses a zero wait or protection (a
//!   choice: a zero is likelier a mistake than a wish); BARRACKS-OPEN (a), the barracks open to enemies as every
//!   building and the 3 s the spawn's safety, in place of LOOP_V2 §2's `[DEFAULT]` spawn safety (as the docs PR, #102,
//!   records), needs no code here.
//! - Readings, defaults for his veto too: a record follows its player, present or away, as the economy and the match
//!   rules keep an away record (AWAY-PAY, AWAY-SPLIT), so a leave changes nothing here and a bot that plays his id dies
//!   and comes back as he would; a death of a player with no record, or already dead (waiting or blocked), changes
//!   nothing; a first spawn is protected for `spawn_protection` as a respawn is (LOOP_V2 §2's decided spawn protection
//!   of 2026-11-04 read as every spawn), from the step the main line tells it in (`FirstSpawn`), taken while his record
//!   plays with no range on record; the inputs come before the timers, so a wait that ends in a knock-out's step ends
//!   blocked, one that ends in the end's step brings nobody back, a pick in a respawn's step counts and an act there
//!   finds him not yet protected, while an act in a first spawn's own step ends its range (`FirstSpawn` comes before
//!   `Acted`); a pick sent in his move's own step stands for his new team (`Picked` comes after `Moved`, and a pick
//!   names the ruins or the next building, not a base); after the end every input is ignored; of two picks of one
//!   player in a step the later in `SpawnPick`'s order stands, and of two acts the first ends the protection.

use super::economy::{MAX_BUILDINGS, MAX_PLAYER_RECORDS, MAX_TEAMS, units_at};
use super::ids::{BuildingId, PlayerId, TeamId};
use super::match_rules::{MatchRules, MatchSetup, MatchSetupError};
use super::tuning::CheckedRespawnTuning;
use super::view::Visibility;

/// A team's spawn order, as the map gives it (his RESPAWN-WHERE: "order set per map"): its barracks first, then the
/// buildings its soldiers come back at once the barracks has fallen, in the map's order.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct TeamOrder<'s> {
    pub team: TeamId,
    pub buildings: &'s [BuildingId],
}

/// What respawn starts from, beside the setup the match rules are made from: one order for each team of the match.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct RespawnSetup<'s> {
    pub orders: &'s [TeamOrder<'s>],
}

/// A setup respawn cannot start from, by name.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum RespawnSetupError {
    /// A match setup the match rules refuse, by their name.
    Match(MatchSetupError),
    /// Not one order for each team of the match: one missing or given twice, or one for a team the match does not have.
    Teams,
    /// An order names a building the match does not have.
    UnknownBuilding,
    /// An order names another team's building.
    BuildingTeam,
    /// A building named twice in its team's order.
    Repeated,
    /// A building that counts toward a knock-out missing from its team's order: while the team is in, a soldier with no
    /// pick could find no place.
    Uncounted,
}

/// Where a soldier comes back once his barracks has fallen (his RESPAWN-WHERE): its ruins, or the next standing
/// building of his team's order.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub enum SpawnPick {
    Ruins,
    NextBuilding,
}

/// What a protected player did that ends his protection (his PROTECTION: "firing or any ability ends it").
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub enum ActKind {
    Fired,
    Ability,
}

/// Something that happens to respawn in a tick. The order of the kinds below is the order a tick applies them in (the
/// derived `Ord`); within a kind, the order of their fields (a lower player id first). The first three are the
/// wiring's copies of the match rules' hand-ons to the economy, in the economy's order; all come before the timers.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub enum RespawnInput {
    /// The match rules' `TeamOut`, in the knock-out's tick: a wait of its players that ends from then on ends blocked,
    /// until their move; its living soldiers are the world's until they die or move. A second one for a team is
    /// ignored.
    TeamOut { team: TeamId },
    /// The match rules' `PlayerMoved`, one for each member of a squad the split moves, present or away: his team is
    /// `team`, his pick is reset, his protection ends, and he comes back after `respawn_wait` from this tick at its
    /// place, whether his soldier was alive, his wait running or blocked. Before `Joined`, so a rejoin handed on in the
    /// move's tick names his new team.
    Moved { player: PlayerId, team: TeamId },
    /// The match rules' `Joined`, a join they took: a new player's record (his first soldier is the world's spawn); a
    /// known player's own team changes nothing (his wait or his soldier stands); another team is ignored.
    Joined { player: PlayerId, team: TeamId },
    /// The main line: the world spawned his first soldier, at the match's start or after his join. Protected from this
    /// step's start for `spawn_protection`, as after a respawn (a reading: the header's), with no event, since the
    /// world spawned him. Taken while his record plays with no range on record (no soldier of his back from respawn,
    /// no first spawn told before), so the world sends it once, in the spawn's own tick; else `NotFirst`. After `Moved`
    /// and `Joined`, so a join and its first spawn in one step find the record and a move in it leaves him waiting;
    /// before `Died` and `Acted`, so a death or an act in the spawn's step ends the range in it.
    FirstSpawn { player: PlayerId },
    /// The main line's `BuildingDestroyed`, which the match rules take too, judged as they judge it: a building unknown
    /// or already down is ignored.
    Fell { building: BuildingId },
    /// The main line: his soldier died. His wait starts and his protection ends; with no record, or dead already
    /// (waiting or blocked), ignored: the first death's wait stands.
    Died { player: PlayerId },
    /// His pick of where he comes back once his barracks has fallen; it holds until he changes it or the split moves
    /// him. Of two in a tick, the later in `SpawnPick`'s order stands.
    Picked { player: PlayerId, pick: SpawnPick },
    /// The main line, sent for a protected player who fires or uses an ability: his protection ends at this tick
    /// (`ProtectionEnded`). Not protected now: ignored, so of two in a tick the first ends it.
    Acted { player: PlayerId, kind: ActKind },
    /// The match rules' `Ended`. Last, so the end's own tick applies its falls first, as the match rules apply theirs
    /// before their end check; then no wait brings anyone back, and every input of a later tick is ignored.
    Ended,
}

/// Why an input changed nothing.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum RespawnRefusal {
    /// A move, a first spawn, a death, a pick or an act of a player respawn holds no record of.
    NoRecord,
    /// A team the match does not have.
    UnknownTeam,
    /// A known player's join naming another team than his: only a move changes a player's team.
    OtherTeam,
    /// A second knock-out of a team, or a new player's join to a team that is out (the match rules refuse it too).
    TeamIsOut,
    /// A new player when respawn holds as many records as the match (`MAX_PLAYER_RECORDS`).
    TableFull,
    UnknownBuilding,
    /// A building that fell before.
    AlreadyDown,
    /// A death of a player who is dead already: his wait running, or blocked until his move.
    AlreadyDead,
    /// A first spawn of a player with a range on record (from a first spawn or a respawn), or whose next soldier is
    /// respawn's: his wait running, or blocked until his move.
    NotFirst,
    /// An act of a player who is not protected now.
    NotProtected,
    /// The match has ended.
    Ended,
}

/// Where a soldier comes back.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum SpawnPlace {
    /// A standing building of his team: its barracks, or the next standing one in its order.
    Standing(BuildingId),
    /// The ruins of his team's barracks, his pick: no terminal there.
    Ruins(BuildingId),
}

/// A spawn protection: the units `[start, end)`, from the step of his respawn, or of his first spawn (a reading), to
/// `spawn_protection` later, its end moved to the tick of his firing, his ability, his death or his move.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Protection {
    pub start: u64,
    pub end: u64,
}

impl Protection {
    /// Whether the time `units` (`units_at`'s) is inside it.
    #[must_use]
    pub const fn contains(&self, units: u64) -> bool {
        self.start <= units && units < self.end
    }

    /// A protection from the step that starts at `units`, for the table's `spawn_protection`.
    fn opened(units: u64, tuning: &CheckedRespawnTuning) -> Self {
        Self {
            start: units,
            end: units + u64::from(tuning.spawn_protection),
        }
    }

    /// The protection with its end moved to `units`, if it runs past them.
    fn ended_at(self, units: u64) -> Self {
        Self {
            end: u64::min(self.end, units),
            ..self
        }
    }
}

/// What respawn tells the rest of the game.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum RespawnEvent {
    /// A soldier came back on `team` at `place`, protected for `protection`: the world spawns him there, and his
    /// client turns his camera to the centre (LEVEL-C2's respawn half).
    Respawned {
        player: PlayerId,
        team: TeamId,
        place: SpawnPlace,
        protection: Protection,
    },
    /// His firing or his ability ended his protection at this tick.
    ProtectionEnded { player: PlayerId, kind: ActKind },
    /// His wait ended while his team was out: no place until the split moves him.
    SpawnBlocked { player: PlayerId },
    /// An input that changed nothing.
    Ignored {
        input: RespawnInput,
        why: RespawnRefusal,
    },
}

impl RespawnEvent {
    /// Who may see this event: a respawn, a protection ended and a spawn blocked the player's own (a default); an
    /// input that changed nothing no player.
    #[must_use]
    pub fn visibility(&self) -> Visibility {
        match *self {
            Self::Respawned { player, .. }
            | Self::ProtectionEnded { player, .. }
            | Self::SpawnBlocked { player } => Visibility::Owner(player),
            Self::Ignored { .. } => Visibility::AuthorityOnly,
        }
    }
}

/// An event with the tick it happened in and who may see it, as the economy's `Stamped`.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct RespawnStamped {
    /// Respawn's tick: the steps taken before the one that made the event.
    pub tick: u32,
    pub visibility: Visibility,
    pub event: RespawnEvent,
}

/// Where respawn's events go: the wiring's own list, a test's `Vec`.
pub trait RespawnSink {
    fn push(&mut self, stamped: RespawnStamped);
}

impl RespawnSink for Vec<RespawnStamped> {
    fn push(&mut self, stamped: RespawnStamped) {
        Vec::push(self, stamped);
    }
}

/// Where a player stands in respawn.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) enum Life {
    /// His soldier is the world's: alive, or his first spawn still to come (then no range on record).
    Playing,
    /// Dead or moved in tick `since` (never units): he comes back in the first step that starts at or after its start
    /// plus `respawn_wait`.
    Waiting { since: u32 },
    /// His wait ended while his team was out: back after his move.
    Blocked,
}

/// A player as respawn knows him.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) struct SpawnRecord {
    pub(super) player: PlayerId,
    pub(super) team: TeamId,
    pub(super) life: Life,
    pub(super) pick: Option<SpawnPick>,
    /// His last protection, from his first spawn or a respawn: a range in the past once it has ended; none before.
    pub(super) protection: Option<Protection>,
}

/// A team's order and whether it is out.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) struct TeamSpawns {
    /// Its order, the first `order_len`: its barracks first.
    pub(super) order: [BuildingId; MAX_BUILDINGS],
    pub(super) order_len: usize,
    pub(super) out: bool,
}

const NO_RECORD: SpawnRecord = SpawnRecord {
    player: PlayerId(0),
    team: TeamId(0),
    life: Life::Playing,
    pick: None,
    protection: None,
};

const NO_TEAM: TeamSpawns = TeamSpawns {
    order: [BuildingId(0); MAX_BUILDINGS],
    order_len: 0,
    out: false,
};

/// Respawn's state: each player's record, each team's order and whether it is out, each building's fall, and the end.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Respawns {
    /// The records in use are the first `record_count`, in the order of their ids (as the match rules').
    pub(super) records: [SpawnRecord; MAX_PLAYER_RECORDS],
    pub(super) record_count: usize,
    pub(super) teams: [TeamSpawns; MAX_TEAMS],
    pub(super) team_count: usize,
    /// Whether each building of the match is down, the first `building_count`, by id.
    pub(super) down: [bool; MAX_BUILDINGS],
    pub(super) building_count: usize,
    pub(super) ended: bool,
    /// Steps taken since the match started: equal to the match rules' when both step each tick, after the end too.
    pub(super) tick: u32,
}

impl Respawns {
    /// Respawn at the match's start, every building standing and no player yet: `setup` checked against `match_setup`,
    /// the setup the match rules are made from (a setup they refuse is refused with their error).
    pub fn new(
        setup: &RespawnSetup<'_>,
        match_setup: &MatchSetup<'_>,
    ) -> Result<Self, RespawnSetupError> {
        MatchRules::new(match_setup).map_err(RespawnSetupError::Match)?;
        let buildings = match_setup.economy.buildings;
        let mut respawns = Self {
            records: [NO_RECORD; MAX_PLAYER_RECORDS],
            record_count: 0,
            teams: [NO_TEAM; MAX_TEAMS],
            team_count: usize::from(match_setup.economy.teams),
            down: [false; MAX_BUILDINGS],
            building_count: buildings.len(),
            ended: false,
            tick: 0,
        };
        if setup.orders.len() != respawns.team_count {
            return Err(RespawnSetupError::Teams);
        }
        let (mut given, mut named) = ([false; MAX_TEAMS], [false; MAX_BUILDINGS]);
        for order in setup.orders {
            let team = usize::from(order.team.0);
            if team >= respawns.team_count || given[team] {
                return Err(RespawnSetupError::Teams);
            }
            given[team] = true;
            let spawns = &mut respawns.teams[team];
            for building in order.buildings {
                let at = usize::from(building.0);
                let Some(given) = buildings.get(at) else {
                    return Err(RespawnSetupError::UnknownBuilding);
                };
                if given.team != order.team {
                    return Err(RespawnSetupError::BuildingTeam);
                }
                if named[at] {
                    return Err(RespawnSetupError::Repeated);
                }
                named[at] = true;
                spawns.order[spawns.order_len] = *building;
                spawns.order_len += 1;
            }
        }
        if match_setup
            .counts
            .iter()
            .zip(named)
            .any(|(counts, named)| *counts && !named)
        {
            return Err(RespawnSetupError::Uncounted);
        }
        Ok(respawns)
    }

    /// One tick passed: the inputs are sorted into one order and applied; then, while the match has not ended, each
    /// wait that ends brings its player back at his place, protected, or blocks him while his team is out.
    pub fn step(
        &mut self,
        tuning: &CheckedRespawnTuning,
        inputs: &mut [RespawnInput],
        events: &mut impl RespawnSink,
    ) {
        inputs.sort_unstable();
        for input in inputs.iter() {
            self.apply(tuning, *input, events);
        }
        if !self.ended {
            self.timers(tuning, events);
        }
        self.tick = self.tick.saturating_add(1);
    }

    /// The steps taken since the match started.
    #[must_use]
    pub const fn tick(&self) -> u32 {
        self.tick
    }

    // ---- the authority's reads --------------------------------------------------------------------------------------

    /// Where a soldier of `team` comes back now with `pick` (None: no pick, the next standing building, a default): its
    /// barracks while it stands; once it has fallen, its ruins for `Ruins`, else the first standing building after it
    /// in the team's order. The world asks it with no pick for a first spawn once the barracks has fallen. None: a team
    /// the match does not have, or out.
    #[must_use]
    pub fn place(&self, team: TeamId, pick: Option<SpawnPick>) -> Option<SpawnPlace> {
        let (&barracks, after) = self.order(team)?.split_first()?;
        if !self.is_down(barracks) {
            return Some(SpawnPlace::Standing(barracks));
        }
        match pick {
            Some(SpawnPick::Ruins) => Some(SpawnPlace::Ruins(barracks)),
            Some(SpawnPick::NextBuilding) | None => {
                self.first_standing(after).map(SpawnPlace::Standing)
            }
        }
    }

    /// The building that carries `team`'s terminal now (a default): its barracks while it stands, then the first
    /// standing building after it in its order, never the ruins ("In the ruins the terminal is dead"). The world
    /// reports `ZoneId::BuyTerminal(team)` only there. None: a team the match does not have, or out.
    #[must_use]
    pub fn terminal(&self, team: TeamId) -> Option<BuildingId> {
        self.first_standing(self.order(team)?)
    }

    /// Whether `player`'s soldier was protected at the time `units` (`units_at`'s): asked by the main line for every
    /// enemy effect on him, at the shooter's rewound time for a shot. False for a player respawn holds no record of.
    #[must_use]
    pub fn protected_at(&self, player: PlayerId, units: u64) -> bool {
        self.record_index(player)
            .and_then(|at| self.records[at].protection)
            .is_some_and(|protection| protection.contains(units))
    }

    /// Whether a building of the match stands (None: no such building), for the tests' check that the copies agree.
    #[cfg(test)]
    pub(super) fn standing(&self, building: BuildingId) -> Option<bool> {
        self.down[..self.building_count]
            .get(usize::from(building.0))
            .map(|down| !down)
    }

    /// A player's team (None: no record), for the tests' check that the copies agree.
    #[cfg(test)]
    pub(super) fn team_of(&self, player: PlayerId) -> Option<TeamId> {
        self.record_index(player).map(|at| self.records[at].team)
    }

    /// A team's order while it is in the match and not out.
    fn order(&self, team: TeamId) -> Option<&[BuildingId]> {
        let spawns = self.teams[..self.team_count].get(usize::from(team.0))?;
        if spawns.out {
            None
        } else {
            Some(&spawns.order[..spawns.order_len])
        }
    }

    fn first_standing(&self, buildings: &[BuildingId]) -> Option<BuildingId> {
        buildings
            .iter()
            .copied()
            .find(|building| !self.is_down(*building))
    }

    /// A building of an order: the setup checked it is one of the match's.
    fn is_down(&self, building: BuildingId) -> bool {
        self.down[usize::from(building.0)]
    }

    fn record_index(&self, player: PlayerId) -> Option<usize> {
        self.records[..self.record_count]
            .binary_search_by_key(&player, |record| record.player)
            .ok()
    }

    // ---- inputs -----------------------------------------------------------------------------------------------------

    fn apply(
        &mut self,
        tuning: &CheckedRespawnTuning,
        input: RespawnInput,
        events: &mut impl RespawnSink,
    ) {
        let taken = if self.ended {
            Err(RespawnRefusal::Ended)
        } else {
            match input {
                RespawnInput::TeamOut { team } => self.team_out(team),
                RespawnInput::Moved { player, team } => self.moved(player, team),
                RespawnInput::Joined { player, team } => self.join(player, team),
                RespawnInput::FirstSpawn { player } => self.first_spawn(tuning, player),
                RespawnInput::Fell { building } => self.fall(building),
                RespawnInput::Died { player } => self.died(player),
                RespawnInput::Picked { player, pick } => self.picked(player, pick),
                RespawnInput::Acted { player, kind } => self.acted(player, kind, events),
                RespawnInput::Ended => {
                    self.ended = true;
                    Ok(())
                }
            }
        };
        if let Err(why) = taken {
            self.emit(events, RespawnEvent::Ignored { input, why });
        }
    }

    fn team_out(&mut self, team: TeamId) -> Result<(), RespawnRefusal> {
        let spawns = self.teams[..self.team_count]
            .get_mut(usize::from(team.0))
            .ok_or(RespawnRefusal::UnknownTeam)?;
        if spawns.out {
            return Err(RespawnRefusal::TeamIsOut);
        }
        spawns.out = true;
        Ok(())
    }

    /// A move, judged in the economy's order: no record, then an unknown team.
    fn moved(&mut self, player: PlayerId, team: TeamId) -> Result<(), RespawnRefusal> {
        let at = self.record_index(player).ok_or(RespawnRefusal::NoRecord)?;
        if usize::from(team.0) >= self.team_count {
            return Err(RespawnRefusal::UnknownTeam);
        }
        let (tick, now) = (self.tick, units_at(self.tick));
        let record = &mut self.records[at];
        record.team = team;
        record.life = Life::Waiting { since: tick };
        record.pick = None;
        record.protection = record.protection.map(|protection| protection.ended_at(now));
        Ok(())
    }

    /// A join, judged as the economy and the match rules judge it, in their order: an unknown team; a known player on
    /// his own team (taken, nothing changes) or naming another; a new player to a team that is out; a full table.
    fn join(&mut self, player: PlayerId, team: TeamId) -> Result<(), RespawnRefusal> {
        let index = usize::from(team.0);
        if index >= self.team_count {
            return Err(RespawnRefusal::UnknownTeam);
        }
        match self.records[..self.record_count]
            .binary_search_by_key(&player, |record| record.player)
        {
            Ok(at) if self.records[at].team == team => Ok(()),
            Ok(_) => Err(RespawnRefusal::OtherTeam),
            Err(_) if self.teams[index].out => Err(RespawnRefusal::TeamIsOut),
            Err(_) if self.record_count == MAX_PLAYER_RECORDS => Err(RespawnRefusal::TableFull),
            Err(at) => {
                self.records.copy_within(at..self.record_count, at + 1);
                self.records[at] = SpawnRecord {
                    player,
                    team,
                    ..NO_RECORD
                };
                self.record_count += 1;
                Ok(())
            }
        }
    }

    /// A first spawn the main line tells: his range opens from this step's start, while his record plays with no range
    /// on record; a range on record, or a wait running or blocked, is `NotFirst`.
    fn first_spawn(
        &mut self,
        tuning: &CheckedRespawnTuning,
        player: PlayerId,
    ) -> Result<(), RespawnRefusal> {
        let at = self.record_index(player).ok_or(RespawnRefusal::NoRecord)?;
        let now = units_at(self.tick);
        let record = &mut self.records[at];
        if record.life != Life::Playing || record.protection.is_some() {
            return Err(RespawnRefusal::NotFirst);
        }
        record.protection = Some(Protection::opened(now, tuning));
        Ok(())
    }

    /// A fall, judged as the match rules' `fall` judges it: an unknown building, then one already down.
    fn fall(&mut self, building: BuildingId) -> Result<(), RespawnRefusal> {
        let down = self.down[..self.building_count]
            .get_mut(usize::from(building.0))
            .ok_or(RespawnRefusal::UnknownBuilding)?;
        if *down {
            return Err(RespawnRefusal::AlreadyDown);
        }
        *down = true;
        Ok(())
    }

    fn died(&mut self, player: PlayerId) -> Result<(), RespawnRefusal> {
        let at = self.record_index(player).ok_or(RespawnRefusal::NoRecord)?;
        let (tick, now) = (self.tick, units_at(self.tick));
        let record = &mut self.records[at];
        if record.life != Life::Playing {
            return Err(RespawnRefusal::AlreadyDead);
        }
        record.life = Life::Waiting { since: tick };
        record.protection = record.protection.map(|protection| protection.ended_at(now));
        Ok(())
    }

    fn picked(&mut self, player: PlayerId, pick: SpawnPick) -> Result<(), RespawnRefusal> {
        let at = self.record_index(player).ok_or(RespawnRefusal::NoRecord)?;
        self.records[at].pick = Some(pick);
        Ok(())
    }

    fn acted(
        &mut self,
        player: PlayerId,
        kind: ActKind,
        events: &mut impl RespawnSink,
    ) -> Result<(), RespawnRefusal> {
        let at = self.record_index(player).ok_or(RespawnRefusal::NoRecord)?;
        let now = units_at(self.tick);
        let record = &mut self.records[at];
        let protection = record
            .protection
            .filter(|protection| protection.contains(now))
            .ok_or(RespawnRefusal::NotProtected)?;
        record.protection = Some(protection.ended_at(now));
        self.emit(events, RespawnEvent::ProtectionEnded { player, kind });
        Ok(())
    }

    // ---- timers -----------------------------------------------------------------------------------------------------

    /// Each wait that ends in this step, in the order of the players' ids: back at his place, protected from this
    /// step's start for `spawn_protection`; or, where `place` gives none (a team out: the setup's check leaves a team
    /// still in a place), blocked until his move.
    fn timers(&mut self, tuning: &CheckedRespawnTuning, events: &mut impl RespawnSink) {
        let now = units_at(self.tick);
        for at in 0..self.record_count {
            let SpawnRecord {
                player,
                team,
                life,
                pick,
                ..
            } = self.records[at];
            let Life::Waiting { since } = life else {
                continue;
            };
            if now < units_at(since) + u64::from(tuning.respawn_wait) {
                continue;
            }
            let event = match self.place(team, pick) {
                Some(place) => {
                    let protection = Protection::opened(now, tuning);
                    self.records[at].life = Life::Playing;
                    self.records[at].protection = Some(protection);
                    RespawnEvent::Respawned {
                        player,
                        team,
                        place,
                        protection,
                    }
                }
                None => {
                    self.records[at].life = Life::Blocked;
                    RespawnEvent::SpawnBlocked { player }
                }
            };
            self.emit(events, event);
        }
    }

    fn emit(&self, events: &mut impl RespawnSink, event: RespawnEvent) {
        events.push(RespawnStamped {
            tick: self.tick,
            visibility: event.visibility(),
            event,
        });
    }
}
