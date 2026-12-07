// The test bench's map as the bridge reports it (crates/economy-bridge/src/bench.rs, with the tuning table's bot
// numbers), copied for the plan view's layout test (plan.test.ts). The bridge spec's host case holds this copy equal to
// the map the built glue posts (bridge.spec.ts), so a change to the bench's map fails there instead of leaving the
// layout test on a stale copy. The page never imports it: it draws the map its Worker posts.
import type { SceneMap } from "./view.ts";

/** The bench's map: its places by `PLACE` code, its points, its buildings and the table's numbers the page shows. */
export const BENCH_MAP: SceneMap = {
  kind: "map",
  places: [
    { x: 0, y: -2500 },
    { x: 0, y: -1200 },
    { x: 0, y: 1000 },
    { x: -2500, y: -1000 },
    { x: 2500, y: -1000 },
    { x: 0, y: -4000 },
  ],
  points: [
    { x: -3000, y: 5000 },
    { x: 0, y: 6000 },
    { x: 3000, y: 5000 },
  ],
  buildings: 3,
  buildingMax: 1000,
  repairBotPrice: 300,
  botsPerBuilding: 4,
};
