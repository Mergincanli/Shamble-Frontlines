//! The economy scene's test bench: what the main line will own and the rules do not hold (`economy.rs:90-92`), scripted
//! so the scene runs by itself. The harvesters: their station, their fixed routes to the points, their speed and their
//! load time. The buildings: their cores, their health, the damage that lowers it and the repair bots' work that brings
//! it back (his Advisor's ECON-HEALTH (a): the rules hold no building health, and their only part is a bot's pay). Every
//! number here is the bench's, not his: none is in the tuning table and none is a rule. The rules take the bench's
//! inputs as they would take the main line's, and refuse or ignore what they would refuse or ignore.

use sim::loop_rules::economy::{Event, Input, MAX_BOTS_PER_BUILDING, Stamped};
use sim::loop_rules::ids::{HarvesterId, PlayerId, PointId, RepairBotId};

/// A place on the bench's map, in whole centimetres: x to the east, y to the north.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Cm {
    pub x: i32,
    pub y: i32,
}

/// Where the viewer stands when he stands nowhere in particular. Test bench, not his number.
pub const YARD: Cm = Cm { x: 0, y: -2_500 };
/// The team's buy terminal. Test bench, not his number.
pub const TERMINAL: Cm = Cm { x: 0, y: -1_200 };
/// The station where the harvesters unload their runs. Test bench, not his number.
pub const STATION: Cm = Cm { x: 0, y: 1_000 };
/// The map's three points, in the scene's order (point 0 is the team's first spot). Test bench, not his numbers.
pub const POINTS_AT: [Cm; 3] = [
    Cm {
        x: -3_000,
        y: 5_000,
    },
    Cm { x: 0, y: 6_000 },
    Cm { x: 3_000, y: 5_000 },
];
/// Where every route turns toward its point: from the station north to this line, along it, then north to the point.
/// Each leg runs along one axis, so a harvester's place is whole centimetres with no square root. Test bench, not his
/// number.
pub const TURN_Y: i32 = 3_000;
/// A harvester's speed, in centimetres a tick. Test bench, not his number.
pub const SPEED: i32 = 40;
/// The ticks a harvester gathers at its point before it drives its run home. Test bench, not his number.
pub const LOAD_TICKS: u32 = 150;
/// The cores of the map's three buildings, in the scene's order. Test bench, not his numbers.
pub const CORES: [Cm; 3] = [
    Cm {
        x: -2_500,
        y: -1_000,
    },
    Cm {
        x: 2_500,
        y: -1_000,
    },
    Cm { x: 0, y: -4_000 },
];
/// A building's full health. Test bench, not his number.
pub const HEALTH: u32 = 1_000;
/// The health one repair bot restores in a tick. Test bench, not his number.
pub const BOT_HEAL: u32 = 4;
/// What a player repairing would earn in a tick (`RepairTick`'s `player_payout`), of which the rules pay a bot's buyer
/// the table's `bot_repair_percent`. Test bench, not his number: LOOP_V2 §14 leaves engineer repair values open.
pub const REPAIR_PAYOUT: u32 = 2;

/// The route from the station to a point: four corners, each leg along one axis. None for a point the map lacks.
#[must_use]
pub fn route(point: PointId) -> Option<[Cm; 4]> {
    let to = *POINTS_AT.get(usize::from(point.0))?;
    Some([
        STATION,
        Cm {
            x: STATION.x,
            y: TURN_Y,
        },
        Cm { x: to.x, y: TURN_Y },
        to,
    ])
}

/// A leg's length: it runs along one axis, so the sum of the two distances is its length.
fn span(from: Cm, to: Cm) -> i32 {
    (to.x - from.x).abs() + (to.y - from.y).abs()
}

/// A route's length in centimetres.
#[must_use]
pub fn length(route: &[Cm; 4]) -> i32 {
    route.windows(2).map(|leg| span(leg[0], leg[1])).sum()
}

/// Where a harvester stands `travelled` centimetres along a route, held to its two ends.
#[must_use]
pub fn along(route: &[Cm; 4], travelled: i32) -> Cm {
    let mut left = travelled.max(0);
    for leg in route.windows(2) {
        let (from, to) = (leg[0], leg[1]);
        let span = span(from, to);
        if left <= span {
            return Cm {
                x: from.x + (to.x - from.x).signum() * left,
                y: from.y + (to.y - from.y).signum() * left,
            };
        }
        left -= span;
    }
    route[3]
}

/// What a harvester on the bench is doing.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum Leg {
    /// Driving from the station to its point.
    Out,
    /// Gathering at its point: the ticks left.
    Loading(u32),
    /// Driving its run home to the station.
    Back,
}

/// A harvester on the bench: the rules' id, the point it works, and where it is on its route.
#[derive(Debug, Clone, Copy)]
struct Rig {
    id: HarvesterId,
    point: PointId,
    /// Its buyer, who drives it there (the main line's driver); none for the team's free harvester, which drives itself
    /// and only to its first spot (`economy.rs:948-953`).
    buyer: Option<PlayerId>,
    /// Whether the rules hold it on its point (`PointHeld`); until they do, it asks again at each arrival.
    placed: bool,
    leg: Leg,
    travelled: i32,
}

impl Rig {
    fn at_station(id: HarvesterId, point: PointId, buyer: Option<PlayerId>) -> Self {
        Self {
            id,
            point,
            buyer,
            placed: false,
            leg: Leg::Out,
            travelled: 0,
        }
    }
}

/// A building on the bench: its health, and the repair bots the rules built at its core, by their ids.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
struct Site {
    health: u32,
    bots: [Option<RepairBotId>; MAX_BOTS_PER_BUILDING],
}

/// The bench: the team's harvesters, the free one first, then each bought one in the order bought; and its buildings,
/// one a core.
#[derive(Debug, Clone)]
pub struct Bench {
    rigs: Vec<Rig>,
    sites: [Site; CORES.len()],
}

impl Bench {
    /// The bench with the team's free harvester at the station, bound for the team's first spot (point 0), and every
    /// building at full health with no repair bot.
    #[must_use]
    pub fn new(free: HarvesterId) -> Self {
        Self {
            rigs: vec![Rig::at_station(free, PointId(0), None)],
            sites: [Site {
                health: HEALTH,
                bots: [None; MAX_BOTS_PER_BUILDING],
            }; CORES.len()],
        }
    }

    /// The main line's inputs for one tick: each harvester's arrival at its point (`HarvesterPlaced`, until the rules
    /// hold it there), its gathered run (`HarvesterLoaded`) and its unloading at the station (`HarvesterDeposited`); and
    /// each repair bot's work at a building below full health: `BOT_HEAL` back, held to `HEALTH`, and its `RepairTick`
    /// (the last tick's pay is a full one, as a player's would be); a bot that finds its building whole that tick, the
    /// bots before it having healed it, heals nothing and is paid nothing.
    pub fn inputs(&mut self, out: &mut Vec<Input>) {
        for site in &mut self.sites {
            for bot in site.bots.into_iter().flatten() {
                if site.health >= HEALTH {
                    break;
                }
                site.health = site.health.saturating_add(BOT_HEAL).min(HEALTH);
                out.push(Input::RepairTick {
                    bot,
                    player_payout: REPAIR_PAYOUT,
                });
            }
        }
        for rig in &mut self.rigs {
            let Some(route) = route(rig.point) else {
                continue;
            };
            let whole = length(&route);
            match rig.leg {
                Leg::Out => {
                    rig.travelled = rig.travelled.saturating_add(SPEED).min(whole);
                    if rig.travelled == whole {
                        if !rig.placed {
                            out.push(Input::HarvesterPlaced {
                                harvester: rig.id,
                                point: rig.point,
                                driver: rig.buyer,
                            });
                        }
                        rig.leg = Leg::Loading(LOAD_TICKS);
                    }
                }
                Leg::Loading(left) if left > 1 => rig.leg = Leg::Loading(left - 1),
                Leg::Loading(_) => {
                    out.push(Input::HarvesterLoaded { harvester: rig.id });
                    rig.leg = Leg::Back;
                }
                Leg::Back => {
                    rig.travelled = rig.travelled.saturating_sub(SPEED).max(0);
                    if rig.travelled == 0 {
                        out.push(Input::HarvesterDeposited { harvester: rig.id });
                        rig.leg = Leg::Out;
                    }
                }
            }
        }
    }

    /// What the rules said in a tick: a bought harvester joins the bench, bound for the lowest point no harvester of the
    /// bench works; a harvester the rules now hold on its point stops asking; a repair bot built joins its building, and
    /// one gone leaves it.
    pub fn took(&mut self, events: &[Stamped]) {
        for stamped in events {
            match stamped.event {
                Event::HarvesterBought {
                    harvester, buyer, ..
                } => {
                    let free = (0..POINTS_AT.len())
                        .filter_map(|at| u8::try_from(at).ok())
                        .map(PointId)
                        .find(|point| self.rigs.iter().all(|rig| rig.point != *point));
                    if let Some(point) = free {
                        self.rigs
                            .push(Rig::at_station(harvester, point, Some(buyer)));
                    }
                }
                Event::PointHeld { harvester, .. } => {
                    for rig in &mut self.rigs {
                        if rig.id == harvester {
                            rig.placed = true;
                        }
                    }
                }
                Event::RepairBotBuilt { building, bot, .. } => {
                    let site = self.sites.get_mut(usize::from(building.0));
                    if let Some(slot) =
                        site.and_then(|site| site.bots.iter_mut().find(|slot| slot.is_none()))
                    {
                        *slot = Some(bot);
                    }
                }
                // Not through the scene, which never destroys a bot (`economy.rs:888-900`): the bench's own test.
                Event::RepairBotGone { building, bot, .. } => {
                    for slot in self
                        .sites
                        .get_mut(usize::from(building.0))
                        .into_iter()
                        .flat_map(|site| &mut site.bots)
                    {
                        if *slot == Some(bot) {
                            *slot = None;
                        }
                    }
                }
                _ => {}
            }
        }
    }

    /// The scripted stand-in for the main line's damage (his Advisor's ECON-HEALTH (a); no weapon, no armour): building
    /// `site`'s health falls by `amount`, held at 0. The rules hear nothing of it: they hold no building health, and a
    /// building at 0 stands (knock-outs are the match rules'). Nothing for a building the map lacks.
    pub fn damage(&mut self, site: usize, amount: u32) {
        if let Some(site) = self.sites.get_mut(site) {
            site.health = site.health.saturating_sub(amount);
        }
    }

    /// Building `site`'s health.
    #[must_use]
    pub fn health(&self, site: usize) -> Option<u32> {
        self.sites.get(site).map(|site| site.health)
    }

    /// How many repair bots work at building `site`'s core, by the rules' events (the tests hold it to `bots_at`).
    #[cfg(test)]
    #[must_use]
    pub fn bots(&self, site: usize) -> Option<usize> {
        self.sites
            .get(site)
            .map(|site| site.bots.iter().flatten().count())
    }

    /// How many harvesters the bench drives.
    #[must_use]
    pub fn count(&self) -> usize {
        self.rigs.len()
    }

    /// Where harvester `i` stands: on its route, or at its point while it gathers.
    #[must_use]
    pub fn at(&self, i: usize) -> Option<Cm> {
        let rig = self.rigs.get(i)?;
        Some(along(&route(rig.point)?, rig.travelled))
    }

    /// The rules' id of harvester `i`.
    #[must_use]
    pub fn id(&self, i: usize) -> Option<HarvesterId> {
        self.rigs.get(i).map(|rig| rig.id)
    }
}

/// Where a place the viewer can stand is (`PLACE_*` in the crate's root): None for a number that names none.
#[must_use]
pub fn place(place: u8) -> Option<Cm> {
    match place {
        crate::PLACE_YARD => Some(YARD),
        crate::PLACE_TERMINAL => Some(TERMINAL),
        crate::PLACE_STATION => Some(STATION),
        crate::PLACE_CORE_0 => Some(CORES[0]),
        crate::PLACE_CORE_1 => Some(CORES[1]),
        crate::PLACE_CORE_2 => Some(CORES[2]),
        _ => None,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_route_runs_from_the_station_to_its_point_along_one_axis_a_leg() {
        for (at, to) in POINTS_AT.iter().enumerate() {
            let route = route(PointId(u8::try_from(at).unwrap())).expect("a point of the map");
            assert_eq!((route[0], route[3]), (STATION, *to));
            for leg in route.windows(2) {
                assert!(
                    leg[0].x == leg[1].x || leg[0].y == leg[1].y,
                    "{leg:?} runs along one axis"
                );
            }
            let sum: i32 = route.windows(2).map(|leg| span(leg[0], leg[1])).sum();
            assert_eq!(length(&route), sum);
        }
        assert_eq!(route(PointId(3)), None);
    }

    #[test]
    fn along_walks_a_route_in_whole_centimetres_held_to_its_ends() {
        let route = route(PointId(0)).expect("the first point");
        let turn = span(route[0], route[1]);
        assert_eq!(along(&route, -5), STATION);
        assert_eq!(along(&route, 0), STATION);
        assert_eq!(
            along(&route, turn / 2),
            Cm {
                x: STATION.x,
                y: STATION.y + turn / 2
            }
        );
        assert_eq!(along(&route, turn), route[1]);
        assert_eq!(along(&route, turn + span(route[1], route[2])), route[2]);
        assert_eq!(along(&route, length(&route)), POINTS_AT[0]);
        assert_eq!(along(&route, length(&route) + 1_000), POINTS_AT[0]);
    }

    /// A harvester reaches its point after its route's length at its speed, gathers for the load time, and unloads after
    /// the same drive back: each input once, at its tick, by the bench's own numbers.
    #[test]
    fn a_harvester_arrives_gathers_and_unloads_at_the_ticks_its_numbers_give() {
        let free = HarvesterId {
            slot: 0,
            generation: 1,
        };
        let mut bench = Bench::new(free);
        let drive = u32::try_from(length(&route(PointId(0)).expect("a point")))
            .unwrap()
            .div_ceil(u32::try_from(SPEED).unwrap());
        let mut seen = Vec::new();
        for tick in 1..=2 * drive + LOAD_TICKS + 1 {
            let mut out = Vec::new();
            bench.inputs(&mut out);
            seen.extend(out.into_iter().map(|input| (tick, input)));
        }
        let placed = Input::HarvesterPlaced {
            harvester: free,
            point: PointId(0),
            driver: None,
        };
        // Not held by the rules here (no `took`), so it asks again on its next arrival, after the trip.
        assert_eq!(
            seen,
            [
                (drive, placed),
                (
                    drive + LOAD_TICKS,
                    Input::HarvesterLoaded { harvester: free }
                ),
                (
                    2 * drive + LOAD_TICKS,
                    Input::HarvesterDeposited { harvester: free }
                ),
            ]
        );
    }

    #[test]
    fn a_harvester_held_on_its_point_stops_asking_and_a_bought_one_takes_the_next_point() {
        let free = HarvesterId {
            slot: 0,
            generation: 1,
        };
        let mut bench = Bench::new(free);
        let stamped = |event: Event| Stamped {
            tick: 0,
            visibility: event.visibility(),
            event,
        };
        bench.took(&[stamped(Event::PointHeld {
            point: PointId(0),
            team: sim::loop_rules::ids::TeamId(0),
            harvester: free,
            free: true,
        })]);
        assert!(bench.rigs[0].placed);
        let drive = u32::try_from(length(&route(PointId(0)).expect("a point")))
            .unwrap()
            .div_ceil(u32::try_from(SPEED).unwrap());
        let mut asked = Vec::new();
        for _ in 0..2 * (2 * drive + LOAD_TICKS) {
            bench.inputs(&mut asked);
        }
        assert!(
            !asked
                .iter()
                .any(|input| matches!(input, Input::HarvesterPlaced { .. })),
            "held: no arrival of two trips asks again"
        );
        let bought = HarvesterId {
            slot: 1,
            generation: 1,
        };
        bench.took(&[stamped(Event::HarvesterBought {
            team: sim::loop_rules::ids::TeamId(0),
            harvester: bought,
            buyer: PlayerId(0),
            price: 1,
        })]);
        assert_eq!(bench.count(), 2);
        assert_eq!(
            (bench.rigs[1].point, bench.rigs[1].buyer),
            (PointId(1), Some(PlayerId(0)))
        );
        assert_eq!(bench.at(1), Some(STATION));
        assert_eq!(bench.id(1), Some(bought));
        assert_eq!((bench.at(2), bench.id(2)), (None, None));
    }

    #[test]
    fn each_place_has_its_spot_and_no_other_number_has_one() {
        let [core_0, core_1, core_2] = CORES.map(Some);
        assert_eq!(
            [0, 1, 2, 3, 4, 5, 6, 255].map(place),
            [
                Some(YARD),
                Some(TERMINAL),
                Some(STATION),
                core_0,
                core_1,
                core_2,
                None,
                None
            ]
        );
    }

    /// A building's health is the bench's: damage lowers it, held at 0; each bot the rules built there brings back
    /// `BOT_HEAL` a tick, held to `HEALTH`, with its own `RepairTick`, and none once it is whole, the tick it gets whole
    /// included (a bot that heals nothing is paid nothing); a bot gone stops.
    #[test]
    fn bots_heal_their_building_to_full_a_repair_tick_each_and_a_bot_gone_stops() {
        let mut bench = Bench::new(HarvesterId {
            slot: 0,
            generation: 1,
        });
        assert_eq!(
            CORES.map(|_| HEALTH),
            [0, 1, 2].map(|at| bench.health(at).unwrap())
        );
        let (team, building) = (
            sim::loop_rules::ids::TeamId(0),
            sim::loop_rules::ids::BuildingId(1),
        );
        let bot = |slot| RepairBotId {
            slot,
            generation: 1,
        };
        let tick = |slot| Input::RepairTick {
            bot: bot(slot),
            player_payout: REPAIR_PAYOUT,
        };
        let stamped = |event: Event| Stamped {
            tick: 0,
            visibility: event.visibility(),
            event,
        };
        let built = |slot| {
            stamped(Event::RepairBotBuilt {
                team,
                building,
                bot: bot(slot),
                price: 1,
                team_bought: false,
            })
        };
        let repairs = |bench: &mut Bench| {
            let mut out = Vec::new();
            bench.inputs(&mut out);
            out.retain(|input| matches!(input, Input::RepairTick { .. }));
            out
        };
        bench.took(&[built(4), built(5)]);
        assert_eq!((bench.bots(1), bench.bots(0)), (Some(2), Some(0)));
        assert_eq!(repairs(&mut bench), [], "a whole building needs no repair");
        bench.damage(1, 2 * BOT_HEAL + 1);
        assert_eq!(repairs(&mut bench), [tick(4), tick(5)]);
        assert_eq!(bench.health(1), Some(HEALTH - 1));
        assert_eq!(
            repairs(&mut bench),
            [tick(4)],
            "bot 4's tick held to full; bot 5 finds it whole: no heal, no pay"
        );
        assert_eq!(bench.health(1), Some(HEALTH));
        assert_eq!(repairs(&mut bench), []);
        bench.took(&[stamped(Event::RepairBotGone {
            team,
            building,
            bot: bot(4),
        })]);
        bench.damage(1, HEALTH + 1);
        assert_eq!(
            (bench.bots(1), bench.health(1)),
            (Some(1), Some(0)),
            "held at 0"
        );
        assert_eq!(repairs(&mut bench), [tick(5)]);
        assert_eq!(bench.health(1), Some(BOT_HEAL));
        // A building the map lacks: nothing.
        bench.damage(CORES.len(), 1);
        bench.took(&[stamped(Event::RepairBotBuilt {
            team,
            building: sim::loop_rules::ids::BuildingId(3),
            bot: bot(12),
            price: 1,
            team_bought: false,
        })]);
        assert_eq!(
            (bench.health(CORES.len()), bench.bots(CORES.len())),
            (None, None)
        );
        assert_eq!([0, 2].map(|at| bench.health(at)), [Some(HEALTH); 2]);
    }
}
