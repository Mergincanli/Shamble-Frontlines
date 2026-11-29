//! The data the UI will need (Mustafa's item 6e of 2026-11-29): for every number a player can see, a plain structure,
//! and who may see it, in ADR 0001 part 9 (e)'s classes (owner, team, public). His answer of 2026-11-29 (TAGS), which
//! answers that draft's open R2-INT-OQ3 for money: a player sees his own money on the HUD; his own team sees it beside
//! his name on the leaderboard (Tab), refreshed on a cooldown (`EconomyTuning::board_period`, `Economy::board_due`);
//! hovering it shows what he earns each second and from what, in raw values (`income.rs`); "The enemy will not be able
//! to look into the income nor the money. (only allied data)". So no money and no income here is public. Online play
//! later sends each player only what he may see.

use super::economy::{
    Economy, Event, HarvesterState, MAX_HARVESTERS_PER_TEAM, harvester_place, run_pay,
};
use super::ids::{ChipInTarget, PlayerId, PointId, TeamId};
use super::income::{Income, IncomeMeter};
use super::tuning::CheckedTuning;

/// Who may see a value or an event.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Visibility {
    /// Only this player.
    Owner(PlayerId),
    /// This team's players.
    Team(TeamId),
    /// Everyone in the match.
    Public,
    /// No player: kept on the authority (the match record, telemetry). Not one of ADR 0001's classes: an addition of
    /// these rules, for an input that changed nothing.
    AuthorityOnly,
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
    /// The repair bots alive that he chipped in for ("because of x repair bots").
    pub repair_bots: u8,
}

/// Where the team's free harvester is.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum FreeHarvester {
    Waiting,
    Working(PointId),
    /// Destroyed: back in this many units.
    Returning(u32),
}

/// A team's harvesters and the price of its next one.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Harvesters {
    pub free: FreeHarvester,
    pub bought: u8,
    /// `None` when the team holds as many bought harvesters as it may.
    pub next_price: Option<u32>,
}

/// A chip-in target's pot, its price, and (for a repair bot) the building's bots.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ChipInView {
    pub target: ChipInTarget,
    pub pot: u32,
    pub price: u32,
    pub bots: u8,
    pub max_bots: u8,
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
            for bot in building.bots.iter().filter(|bot| bot.alive) {
                if bot
                    .contributors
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

    /// A team's harvesters and its next price: the team sees it.
    #[must_use]
    pub fn harvesters(&self, tuning: &CheckedTuning<'_>, team: TeamId) -> Option<Seen<Harvesters>> {
        let state = self.teams[..self.team_count].get(usize::from(team.0))?;
        let free = match state.harvesters[0].state {
            HarvesterState::Working { point, .. } => FreeHarvester::Working(point),
            HarvesterState::Returning { left } => FreeHarvester::Returning(left),
            HarvesterState::Waiting | HarvesterState::Unused => FreeHarvester::Waiting,
        };
        let held = state.harvesters[1..MAX_HARVESTERS_PER_TEAM]
            .iter()
            .filter(|harvester| harvester.state != HarvesterState::Unused)
            .count();
        let next_price = if held < usize::from(tuning.max_bought_harvesters) {
            tuning.harvester_price(held)
        } else {
            None
        };
        Some(Seen {
            visibility: Visibility::Team(team),
            value: Harvesters {
                free,
                bought: u8::try_from(held).unwrap_or(u8::MAX),
                next_price,
            },
        })
    }

    /// A chip-in target's pot: its team sees it.
    #[must_use]
    pub fn chip_in(
        &self,
        tuning: &CheckedTuning<'_>,
        target: ChipInTarget,
    ) -> Option<Seen<ChipInView>> {
        let ChipInTarget::RepairBot(building) = target;
        let state = self.buildings[..self.building_count].get(usize::from(building.0))?;
        let bots = state.bots.iter().filter(|bot| bot.alive).count();
        Some(Seen {
            visibility: Visibility::Team(state.team),
            value: ChipInView {
                target,
                pot: state.pot,
                price: tuning.repair_bot_price,
                bots: u8::try_from(bots).unwrap_or(u8::MAX),
                max_bots: tuning.bots_per_building,
            },
        })
    }

    /// Who holds a point: everyone sees it (the harvester stands on the map).
    #[must_use]
    pub fn point_holder(&self, point: PointId) -> Option<Seen<Option<TeamId>>> {
        let state = self.points[..self.point_count].get(usize::from(point.0))?;
        Some(Seen {
            visibility: Visibility::Public,
            value: state.holder.map(team_of),
        })
    }

    /// What a held point's next run would pay each player: only the team that holds it sees it (it is income).
    #[must_use]
    pub fn point_next_run(&self, tuning: &CheckedTuning<'_>, point: PointId) -> Option<Seen<u32>> {
        let state = self.points[..self.point_count].get(usize::from(point.0))?;
        let team = team_of(state.holder?);
        Some(Seen {
            visibility: Visibility::Team(team),
            value: run_pay(tuning, state.runs_taken, state.richness_percent),
        })
    }
}

fn team_of(id: super::ids::HarvesterId) -> TeamId {
    TeamId(u8::try_from(harvester_place(id).0).unwrap_or(u8::MAX))
}

impl Event {
    /// Who may see this event: money and refusals its player, the team's business its team, who holds a point
    /// everyone, an input that changed nothing no player.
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
            Self::PointHeld { .. } | Self::PointFreed { .. } => Visibility::Public,
            Self::Ignored { .. } => Visibility::AuthorityOnly,
        }
    }
}
