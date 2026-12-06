//! The data the UI will need (Mustafa's item 6e of 2026-11-29): for every number a player can see, a plain structure,
//! and who may see it, in ADR 0001 part 9 (e)'s classes (owner, team, public, spatial) and three of these rules' own
//! (authority only, squad, squad leaders). His answer of 2026-11-29 (TAGS), which
//! answers that draft's open R2-INT-OQ3 for money: a player sees his own money on the HUD; his own team sees it beside
//! his name on the leaderboard (Tab), refreshed on a cooldown (`EconomyTuning::board_period`, `Economy::board_due`);
//! hovering it shows what he earns each second and from what, in raw values (`income.rs`); "The enemy will not be able
//! to look into the income nor the money. (only allied data)". So no money and no income here is public. Who holds a
//! point is public (the level marks the spots). That a team hologram stands is spatial, by his HOLOGRAM-SEEN (a) of
//! 2026-12-01, relayed: "You see it once you're near or inside its building, with its progress, like '100 of 300'".
//! Its pot and price stay its team's, which keeps TAGS: the UI shows the numbers to teammates near it. Enemies near
//! it do not see the numbers: the rules builder's default, R5. Online play later sends each player only what he may
//! see.

use super::economy::{
    Economy, Event, HarvesterState, MAX_BOTS_PER_BUILDING, SlotState, building_id, harvester_place,
    placeholder_id, run_pay,
};
use super::ids::{BuildingId, HarvesterId, PlaceholderId, PlayerId, PointId, SquadId, TeamId};
use super::income::{Income, IncomeMeter};
use super::tuning::CheckedTuning;

/// The place a spatial value is anchored to; the wiring turns it into a position on the map.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Anchor {
    Building(BuildingId),
    Point(PointId),
}

/// Who may see a value or an event.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Visibility {
    /// Only this player.
    Owner(PlayerId),
    /// This team's players: for an event, as they stand in the tick it is emitted, resolved once; for a value, when it
    /// is read.
    Team(TeamId),
    /// Everyone in the match.
    Public,
    /// Those near this place: ADR 0001 part 9 (e)'s spatial class.
    Spatial(Anchor),
    /// No player: kept on the authority (the match record, telemetry). Not one of ADR 0001's classes: an addition of
    /// these rules, for an input that changed nothing.
    AuthorityOnly,
    /// This squad's members: for an event, as they stand in the tick it is emitted, resolved once (a later member reads
    /// the squad's view); for a value, when it is read. His Advisor's default 2l of 2026-11-30 ("add "squad" and
    /// "squad leaders" to your tags"; "not my decisions"). Not one of ADR 0001's classes: an addition of these rules,
    /// as `AuthorityOnly` is.
    Squad(SquadId),
    /// The leaders of this team's squads, present humans all (8b-1d), as they stand when a value is read; no event
    /// carries it. The split's pop-up (8b-1f), read by the leaders of the knocked-out team's squads still on it: 2l's
    /// "squad leaders" tag. Not one of ADR 0001's classes: an addition of these rules, as `Squad` is.
    SquadLeaders(TeamId),
}

/// A value and who may see it.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Seen<T> {
    pub visibility: Visibility,
    pub value: T,
}

/// A player's own HUD: his money, always current.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Hud {
    pub wallet: u32,
}

/// One line of the team's leaderboard: a player's money and, on hover, his income and the repair bots he shares in.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct BoardRow {
    pub player: PlayerId,
    pub wallet: u32,
    pub income: Income,
    /// The repair bots at work that he paid into ("because of x repair bots").
    pub repair_bots: u8,
}

/// Where the team's free harvester is.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum FreeHarvester {
    Waiting,
    Working(PointId),
    /// Destroyed: its timer has this many units left (0: it waits for its spot to be free).
    Returning(u32),
}

/// A team's harvesters and the price of its next one.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Harvesters {
    pub free: FreeHarvester,
    pub bought: u8,
    pub next_price: u32,
    /// No buy now: the map holds as many harvesters as it has points or more (parked ones count, though they hold no
    /// point), or the team fills its bought slots.
    pub map_full: bool,
}

/// One harvester: whether it is the free one or bought, and by whom (his 2026-11-30: "The game must tell a free spawn
/// from a bought harvester").
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct HarvesterView {
    pub id: HarvesterId,
    pub free: bool,
    pub buyer: Option<PlayerId>,
    pub point: Option<PointId>,
    pub loaded: bool,
}

/// Who holds a point, and whether with the free harvester or a bought one.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PointHolder {
    pub team: TeamId,
    pub free: bool,
}

/// A team's first spot and whether it is still kept from the other teams.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct FirstSpot {
    pub point: PointId,
    pub protected: bool,
}

/// What a player in front of a building's core may do there (his prompt of 2026-11-30, relayed: "Hold E: build repair
/// bot (300)" and "Hold T: team buy").
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct CorePrompt {
    pub building: BuildingId,
    pub bot_price: u32,
    /// Bot slots neither holding a bot nor a hologram.
    pub free_slots: u8,
    pub can_build_alone: bool,
    pub can_team_buy: bool,
}

/// A hold in progress: what it does, how long it has been held and how long it needs, in units.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct HoldProgress {
    pub action: super::economy::HoldAction,
    pub held: u32,
    pub needed: u32,
    /// Done: it waits for the key to be let go.
    pub done: bool,
}

/// A team hologram's pot and its price: what the "Chip in" prompt shows (his walk of 2026-11-29: "When a player looks
/// at a placed placeholder, the UI says 'Chip in'"). Who chipped in is not shown: his "Idea, not decided".
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PlaceholderView {
    pub placeholder: PlaceholderId,
    pub building: BuildingId,
    pub pot: u32,
    pub price: u32,
}

impl Economy {
    /// A player's HUD: only he sees it.
    #[must_use]
    pub fn hud(&self, player: PlayerId) -> Option<Seen<Hud>> {
        let record = self.players[self.record_index(player)?];
        Some(Seen {
            visibility: Visibility::Owner(player),
            value: Hud {
                wallet: record.wallet,
            },
        })
    }

    /// A player's line on his team's leaderboard: his team sees it, sent when `board_due` says so.
    #[must_use]
    pub fn board_row(
        &self,
        tuning: &CheckedTuning<'_>,
        meter: &IncomeMeter,
        player: PlayerId,
    ) -> Option<Seen<BoardRow>> {
        let record = self.players[self.record_index(player)?];
        let mut repair_bots = 0_u8;
        for building in &self.buildings[..self.building_count] {
            for slot in &building.slots {
                if let SlotState::Bot { contributors, .. } = &slot.state
                    && contributors
                        .as_slice()
                        .iter()
                        .any(|entry| entry.player == player)
                {
                    repair_bots = repair_bots.saturating_add(1);
                }
            }
        }
        Some(Seen {
            visibility: Visibility::Team(record.team),
            value: BoardRow {
                player,
                wallet: record.wallet,
                income: meter.income(tuning, player, self.tick),
                repair_bots,
            },
        })
    }

    /// The players of a team, in the order of their ids, present or away: the leaderboard's lines.
    pub fn team_players(&self, team: TeamId) -> impl Iterator<Item = PlayerId> + '_ {
        self.players[..self.player_count]
            .iter()
            .filter(move |record| record.team == team)
            .map(|record| record.player)
    }

    /// A team's harvesters and its next price: the team sees it. None for a team knocked out: it has none and buys
    /// none.
    #[must_use]
    pub fn harvesters(&self, tuning: &CheckedTuning<'_>, team: TeamId) -> Option<Seen<Harvesters>> {
        let state = self.teams[..self.team_count]
            .get(usize::from(team.0))
            .filter(|state| !state.out)?;
        let free = match state.harvesters[0].state {
            HarvesterState::Working { point, .. } => FreeHarvester::Working(point),
            HarvesterState::Returning { left } => FreeHarvester::Returning(left),
            HarvesterState::Waiting { .. } | HarvesterState::Unused => FreeHarvester::Waiting,
        };
        let held = state.harvesters[1..]
            .iter()
            .filter(|harvester| harvester.state != HarvesterState::Unused)
            .count();
        Some(Seen {
            visibility: Visibility::Team(team),
            value: Harvesters {
                free,
                bought: u8::try_from(held).unwrap_or(u8::MAX),
                next_price: tuning.harvester_price(held).unwrap_or(u32::MAX),
                map_full: !self.room_to_buy(usize::from(team.0)),
            },
        })
    }

    /// One harvester, free or bought: its team sees it.
    #[must_use]
    pub fn harvester(&self, id: HarvesterId) -> Option<Seen<HarvesterView>> {
        let (team, index) = harvester_place(id);
        let harvester = self.teams[..self.team_count].get(team)?.harvesters[index];
        let (point, loaded) = match harvester.state {
            HarvesterState::Working { point, load } => (Some(point), load.is_some()),
            // Not yet placed, or parked: on no point, with any run it carries.
            HarvesterState::Waiting { load } => (None, load.is_some()),
            HarvesterState::Unused | HarvesterState::Returning { .. } => return None,
        };
        if harvester.generation != id.generation {
            return None;
        }
        Some(Seen {
            visibility: Visibility::Team(team_of(id)),
            value: HarvesterView {
                id,
                free: index == 0,
                buyer: harvester.buyer,
                point,
                loaded,
            },
        })
    }

    /// A team's first spot and whether it is still protected: everyone sees it (the level marks it).
    #[must_use]
    pub fn first_spot(&self, team: TeamId) -> Option<Seen<FirstSpot>> {
        let state = self.teams[..self.team_count].get(usize::from(team.0))?;
        let point = state.first_spot;
        Some(Seen {
            visibility: Visibility::Public,
            value: FirstSpot {
                point,
                protected: self.points[usize::from(point.0)].protected_for.is_some(),
            },
        })
    }

    /// What `player` may do at `building`'s core: only he sees it (the prompt shows to the player in front of it).
    #[must_use]
    pub fn core_prompt(
        &self,
        tuning: &CheckedTuning<'_>,
        player: PlayerId,
        building: BuildingId,
    ) -> Option<Seen<CorePrompt>> {
        let record = self.players[self.present_index(player)?];
        let state = self.buildings[..self.building_count].get(usize::from(building.0))?;
        let own = state.team == record.team;
        let slots = &state.slots[..usize::from(tuning.bots_per_building)];
        let free_slots = slots
            .iter()
            .filter(|slot| slot.state == SlotState::Empty)
            .count();
        // A knocked-out team's players build nothing (`Refusal::TeamIsOut`).
        let room = own && free_slots > 0 && !self.teams[usize::from(record.team.0)].out;
        Some(Seen {
            visibility: Visibility::Owner(player),
            value: CorePrompt {
                building,
                bot_price: tuning.repair_bot_price,
                free_slots: u8::try_from(free_slots).unwrap_or(u8::MAX),
                can_build_alone: room && record.wallet >= tuning.repair_bot_price,
                can_team_buy: room
                    && record.wallet >= u32::min(tuning.chip_in_press, tuning.repair_bot_price),
            },
        })
    }

    /// A player's hold in progress: only he sees it.
    #[must_use]
    pub fn hold_progress(
        &self,
        tuning: &CheckedTuning<'_>,
        player: PlayerId,
    ) -> Option<Seen<HoldProgress>> {
        let record = self.players[self.record_index(player)?];
        let hold = record.hold?;
        let needed = match hold.action {
            super::economy::HoldAction::BuildBot(_) => tuning.hold_build_bot,
            super::economy::HoldAction::TeamBuy(_) => tuning.hold_team_buy,
            super::economy::HoldAction::ChipIn(_) => tuning.hold_chip_in,
        };
        Some(Seen {
            visibility: Visibility::Owner(player),
            value: HoldProgress {
                action: hold.action,
                held: hold.held,
                needed,
                done: hold.done,
            },
        })
    }

    /// The team holograms standing at a building's core: those near the building see that they are there.
    pub fn placeholders(
        &self,
        building: BuildingId,
    ) -> impl Iterator<Item = Seen<PlaceholderId>> + '_ {
        let place = usize::from(building.0);
        let slots = self.buildings[..self.building_count]
            .get(place)
            .map_or(&[][..], |state| &state.slots[..]);
        slots
            .iter()
            .enumerate()
            .filter(|(_, slot)| matches!(slot.state, SlotState::Placeholder { .. }))
            .map(move |(index, slot)| Seen {
                visibility: Visibility::Spatial(Anchor::Building(building)),
                value: placeholder_id(place, index, slot.generation),
            })
    }

    /// A team hologram's pot and price: its team sees it (the UI shows "100 of 300" to teammates near the hologram, his
    /// HOLOGRAM-SEEN (a); enemies near it do not: the default R5).
    #[must_use]
    pub fn placeholder(
        &self,
        tuning: &CheckedTuning<'_>,
        id: PlaceholderId,
    ) -> Option<Seen<PlaceholderView>> {
        let (place, index) = self.live_placeholder(id)?;
        let state = &self.buildings[place];
        let SlotState::Placeholder { pot, .. } = state.slots[index].state else {
            return None;
        };
        Some(Seen {
            visibility: Visibility::Team(state.team),
            value: PlaceholderView {
                placeholder: id,
                building: building_id(place),
                pot,
                price: tuning.repair_bot_price,
            },
        })
    }

    /// Repair bots at work at a building's core: its team sees how many.
    #[must_use]
    pub fn bots_at(&self, building: BuildingId) -> Option<Seen<u8>> {
        let state = self.buildings[..self.building_count].get(usize::from(building.0))?;
        let bots = state.slots[..MAX_BOTS_PER_BUILDING]
            .iter()
            .filter(|slot| matches!(slot.state, SlotState::Bot { .. }))
            .count();
        Some(Seen {
            visibility: Visibility::Team(state.team),
            value: u8::try_from(bots).unwrap_or(u8::MAX),
        })
    }

    /// Who holds a point, with which harvester: everyone sees it (the level marks the spots).
    #[must_use]
    pub fn point_holder(&self, point: PointId) -> Option<Seen<Option<PointHolder>>> {
        let state = self.points[..self.point_count].get(usize::from(point.0))?;
        Some(Seen {
            visibility: Visibility::Public,
            value: state.holder.map(|id| PointHolder {
                team: team_of(id),
                free: harvester_place(id).1 == 0,
            }),
        })
    }

    /// What a held point's next run would pay each player: only the team that holds it sees it (it is income).
    #[must_use]
    pub fn point_next_run(&self, tuning: &CheckedTuning<'_>, point: PointId) -> Option<Seen<u32>> {
        let state = self.points[..self.point_count].get(usize::from(point.0))?;
        let team = team_of(state.holder?);
        Some(Seen {
            visibility: Visibility::Team(team),
            value: run_pay(tuning, state.runs_paid, state.richness_percent),
        })
    }
}

fn team_of(id: HarvesterId) -> TeamId {
    TeamId(u8::try_from(harvester_place(id).0).unwrap_or(u8::MAX))
}

impl Event {
    /// Who may see this event: money and refusals its player; the team's business its team; who holds a point, a
    /// first spot opening, a team knocked out and a player moved everyone; a hologram placed or gone those near its
    /// building; an input that changed nothing no player.
    #[must_use]
    pub fn visibility(&self) -> Visibility {
        match *self {
            Self::MoneyMoved { player, .. } | Self::Refused { player, .. } => {
                Visibility::Owner(player)
            }
            Self::HarvesterBought { team, .. }
            | Self::HarvesterLost { team, .. }
            | Self::HarvesterReturned { team, .. }
            | Self::RunPaid { team, .. }
            | Self::ChipInProgress { team, .. }
            | Self::RepairBotBuilt { team, .. }
            | Self::RepairBotGone { team, .. } => Visibility::Team(team),
            Self::PointHeld { .. }
            | Self::PointFreed { .. }
            | Self::FirstSpotOpened { .. }
            | Self::TeamOut { .. }
            | Self::PlayerMoved { .. } => Visibility::Public,
            Self::PlaceholderPlaced { building, .. } | Self::PlaceholderGone { building, .. } => {
                Visibility::Spatial(Anchor::Building(building))
            }
            Self::Ignored { .. } => Visibility::AuthorityOnly,
        }
    }
}
