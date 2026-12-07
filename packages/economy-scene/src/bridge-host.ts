// The economy scene's host, which its Worker runs (worker.ts): it starts the bridge's `Scene`, posts the map, steps the
// rules in whole ticks at their own rate ten times a second, posts what the page shows, and hands the page's commands
// to the scene. It imports nothing from pkg/ and names no global of the Worker: the Worker hands it the maker of the
// `Scene`, its post and its timer, so the package's type checks and tests read it before any build, and the browser
// spec runs it on the built glue (packages/e2e/tests/economy-scene/bridge.spec.ts).
import { EVENT, PLACE } from "./codes.ts";
import { EVENTS_MAX, isPageToWorker, type Ask, type EventSeen, type PageToWorker, type SceneLike, type SceneMap, type SceneView, type WorkerToPage } from "./view.ts";

/** How often the host steps the rules and posts a view, in milliseconds: ten times a second. */
export const POST_MS = 100;

/** The ticks one post takes at the rules' rate: never none, so the clock always moves. */
export function ticksPerPost(tickHz: number): number {
  return Math.max(1, Math.round((tickHz * POST_MS) / 1000));
}

/** The host's own record of the viewer: where he stands, whether he holds the key, and his last refusable ask. */
export interface ViewerState {
  place: number;
  holding: boolean;
  lastAsk: Ask;
}

/** The viewer as `Scene::create` starts him: in the yard, not holding, having asked nothing. */
export function startState(): ViewerState {
  return { place: PLACE.YARD, holding: false, lastAsk: "none" };
}

const CORES: readonly number[] = [PLACE.CORE_0, PLACE.CORE_1, PLACE.CORE_2];

/** The scene's map, read once. */
export function mapOf(scene: SceneLike): SceneMap {
  return {
    kind: "map",
    places: Object.values(PLACE).map((place) => ({ x: scene.place_x(place), y: scene.place_y(place) })),
    points: Array.from({ length: scene.point_count() }, (_, i) => ({ x: scene.point_x(i), y: scene.point_y(i) })),
    buildings: scene.building_count(),
    buildingMax: scene.building_max(),
    repairBotPrice: scene.repair_bot_price(),
    botsPerBuilding: scene.bots_per_building(),
  };
}

/** What the page shows of the scene now, after its last step. */
export function viewOf(scene: SceneLike, state: ViewerState): SceneView {
  const events: EventSeen[] = [];
  for (let i = 0; i < scene.event_count() && events.length < EVENTS_MAX; i++) {
    const kind = scene.event_kind(i);
    if (kind !== EVENT.OTHER) events.push({ kind, credits: scene.event_credits(i) });
  }
  return {
    kind: "view",
    tick: scene.tick(),
    wallet: scene.wallet(),
    place: state.place,
    holding: state.holding,
    lastAsk: state.lastAsk,
    holdProgress: scene.hold_progress(),
    nextPrice: scene.next_price(),
    mapFull: scene.map_full(),
    refusal: scene.refusal(),
    harvesters: Array.from({ length: scene.harvester_count() }, (_, i) => ({ x: scene.harvester_x(i), y: scene.harvester_y(i), free: scene.harvester_free(i) })),
    buildings: Array.from({ length: scene.building_count() }, (_, i) => ({ health: scene.building_health(i), bots: scene.building_bots(i) })),
    events,
  };
}

/** The damage lever's blow: a quarter of a building's full health, rounded up (a test bench's number, not a rule). */
export function damageOf(max: number): number {
  return Math.ceil(max / 4);
}

/**
 * Hands one page command to the scene and keeps the host's record of it. A building at or past the map's count does
 * nothing; a buy, or a hold at a core (the key down there, or a stand at a core with the key down), is the viewer's
 * last refusable ask.
 */
export function command(scene: SceneLike, message: PageToWorker, state: ViewerState): void {
  switch (message.kind) {
    case "stand":
      scene.stand(message.place);
      state.place = message.place;
      if (state.holding && CORES.includes(message.place)) state.lastAsk = "hold";
      return;
    case "buy":
      scene.buy_harvester();
      state.lastAsk = "buy";
      return;
    case "hold":
      scene.hold(message.on);
      state.holding = message.on;
      if (message.on && CORES.includes(state.place)) state.lastAsk = "hold";
      return;
    case "damage":
      if (message.building < scene.building_count()) scene.damage(message.building, damageOf(scene.building_max()));
      return;
  }
}

function reasonOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/**
 * Starts the scene with `make`; then posts its map and its first view and starts the timer, all inside one guard. Each
 * time `every` runs its callback, the host steps the rules by one post's ticks and posts a view: views come only after
 * a step, never after a command. Returns the handler of the page's messages: a command read by `isPageToWorker` goes
 * to the scene (`command`), anything else is ignored. A scene that does not start, or a throw before the timer runs,
 * is one failure posted with its reason and no timer; a step or a command that throws later stops the timer and posts
 * one `stopped` with its reason, and every later message is ignored. The host itself never throws.
 */
export function runHost(
  make: () => SceneLike,
  post: (message: WorkerToPage) => void,
  every: (ms: number, run: () => void) => () => void,
): (data: unknown) => void {
  const state = startState();
  let scene: SceneLike | undefined;
  let stop: (() => void) | undefined;
  const halt = (error: unknown): void => {
    scene = undefined;
    try {
      stop?.();
      post({ kind: "stopped", reason: reasonOf(error) });
    } catch {
      // Nothing more can be told: the page is gone or the timer with it.
    }
  };
  try {
    const started = make();
    const ticks = ticksPerPost(started.tick_hz());
    post(mapOf(started));
    post(viewOf(started, state));
    scene = started;
    stop = every(POST_MS, () => {
      if (scene === undefined) return;
      try {
        scene.step(ticks);
        post(viewOf(scene, state));
      } catch (error) {
        halt(error);
      }
    });
  } catch (error) {
    scene = undefined;
    try {
      post({ kind: "failure", reason: reasonOf(error) });
    } catch {
      // Nothing more can be told: the page is gone.
    }
  }
  return (data) => {
    if (scene === undefined || !isPageToWorker(data)) return;
    try {
      command(scene, data, state);
    } catch (error) {
      halt(error);
    }
  };
}
