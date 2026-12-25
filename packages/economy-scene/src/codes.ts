// The bridge's codes (crates/economy-bridge/src/lib.rs, its `pub const PLACE_*`, `EVENT_*` and `REFUSED_*` lines):
// the plain numbers its members take and give, by the names the page reads them by. The bridge spec
// (packages/e2e/tests/economy-scene/bridge.spec.ts) reads lib.rs as text and holds the two lists equal, name by name
// and value by value, both ways, so a code added, dropped or renumbered on one side fails there.

/** Where the viewer can stand (`Scene.stand`; `Scene.place_x` and `place_y` say where each is). */
export const PLACE = {
  /** Nowhere in particular: no zone. */
  YARD: 0,
  /** At the team's buy terminal, the zone a buy needs. */
  TERMINAL: 1,
  /** At the harvesters' station: no zone. */
  STATION: 2,
  /** At building 0's core, the zone a hold needs (`Scene.hold`). */
  CORE_0: 3,
  /** At building 1's core. */
  CORE_1: 4,
  /** At building 2's core. */
  CORE_2: 5,
} as const;

/** What one of the viewer's events of the last step is (`Scene.event_kind`; `Scene.event_credits` is its amount). */
export const EVENT = {
  /** One the scene does not show. */
  OTHER: 0,
  /** Money in: the silo's pay. */
  SILO: 1,
  /** Money in: a harvester's run. */
  RUN: 2,
  /** Money in: the buyer's share of his harvester's run. */
  BUYER_SHARE: 3,
  /** Money out: a harvester bought. */
  PAID_HARVESTER: 4,
  /** The team: a run paid, its amount each player's. */
  RUN_PAID: 5,
  /** The team: a harvester bought, its amount the price. */
  HARVESTER_BOUGHT: 6,
  /** The rules refused the viewer (`Scene.refusal` says why). */
  REFUSED: 7,
  /** Money in: his share of a repair bot's pay for its repairs. */
  REPAIR_SHARE: 8,
  /** Money out: a repair bot bought alone. */
  PAID_BOT: 9,
  /** The team: a repair bot built at a building's core, its amount the price. */
  BOT_BUILT: 10,
} as const;

/** Why the rules refused the viewer's last buy or hold (`Scene.refusal`). */
export const REFUSED = {
  /** They did not, or have not answered yet. */
  NONE: 0,
  /** His wallet holds less than the price. */
  NO_MONEY: 1,
  /** He is not where the action needs him (a buy: at the terminal). */
  WRONG_ZONE: 2,
  /** The map has no point left for a bought harvester. */
  NO_FREE_SPOT: 3,
  /** The building's core holds the table's most repair bots already. */
  BUILDING_FULL: 4,
  /** A refusal the scene does not name. */
  OTHER: 255,
} as const;
