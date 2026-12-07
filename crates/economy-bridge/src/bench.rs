//! The economy scene's test bench: what the main line will own and the rules do not hold (`economy.rs:90-92`), scripted
//! so the scene runs by itself. So far the harvesters: their station, their fixed routes to the points, their speed and
//! their load time. Every number here is the bench's, not his: none is in the tuning table and none is a rule. The rules
//! take the bench's inputs as they would take the main line's, and refuse or ignore what they would refuse or ignore.

use sim::loop_rules::economy::{Event, Input, Stamped};
use sim::loop_rules::ids::{HarvesterId, PlayerId, PointId};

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

/// The bench: the team's harvesters, the free one first, then each bought one in the order bought.
#[derive(Debug, Clone)]
pub struct Bench {
    rigs: Vec<Rig>,
}

impl Bench {
    /// The bench with the team's free harvester at the station, bound for the team's first spot (point 0).
    #[must_use]
    pub fn new(free: HarvesterId) -> Self {
        Self {
            rigs: vec![Rig::at_station(free, PointId(0), None)],
        }
    }

    /// The main line's inputs for one tick: each harvester's arrival at its point (`HarvesterPlaced`, until the rules
    /// hold it there), its gathered run (`HarvesterLoaded`) and its unloading at the station (`HarvesterDeposited`).
    pub fn inputs(&mut self, out: &mut Vec<Input>) {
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
    /// bench works; a harvester the rules now hold on its point stops asking.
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
                _ => {}
            }
        }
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
        0 => Some(YARD),
        1 => Some(TERMINAL),
        2 => Some(STATION),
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
        assert_eq!(
            [place(0), place(1), place(2), place(3), place(255)],
            [Some(YARD), Some(TERMINAL), Some(STATION), None, None]
        );
    }
}
