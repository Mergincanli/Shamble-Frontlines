// What the economy scene's Worker and its page tell each other, the page's words for it, and the one shape of the
// bridge's `Scene` that the host needs (crates/economy-bridge: every member a plain number). The host (bridge-host.ts)
// is written against `SceneLike`, so the package's own type checks and tests read it before any build, with a fake;
// the glue the build writes meets the same shape where the Worker (worker.ts) and the e2e bridge spec (bridge.spec.ts)
// hand it over. Both ways a message is read strictly before anything acts on it: the page shows nothing else, and the
// host hands the glue nothing else: the glue reads a raw number modulo 2^32 (2^32 + 1 is building 1 to `damage`).
import { EVENT, PLACE, REFUSED } from "./codes.ts";

/** A spot on the map, east and north of its origin, in centimetres. */
export interface At {
  readonly x: number;
  readonly y: number;
}

/** The map, posted once before the first view: each place by its `PLACE` code, the points, and the buildings. */
export interface SceneMap {
  readonly kind: "map";
  readonly places: readonly At[];
  readonly points: readonly At[];
  readonly buildings: number;
  /** A building's full health (the bench's number). */
  readonly buildingMax: number;
  readonly repairBotPrice: number;
  readonly botsPerBuilding: number;
}

/** A harvester where it is now; `free` for the team's free one. */
export interface HarvesterSeen {
  readonly x: number;
  readonly y: number;
  readonly free: boolean;
}

/** A building's health on the bench, and the repair bots at its core. */
export interface BuildingSeen {
  readonly health: number;
  readonly bots: number;
}

/** One of the viewer's events of the last step: its `EVENT` code and its credits. */
export interface EventSeen {
  readonly kind: number;
  readonly credits: number;
}

/** The ask whose refusal still shows, "none" once its words' time has passed (the host's REFUSAL_MS): the buy menu
 * shows a buy's refusal only, the hold panel a hold's. */
export type Ask = "buy" | "hold" | "none";

/** The scene after a step, as the page shows it. `place`, `holding` and `lastAsk` (the ask whose refusal still shows)
 * are the host's own record. */
export interface SceneView {
  readonly kind: "view";
  readonly tick: number;
  readonly wallet: number;
  readonly place: number;
  readonly holding: boolean;
  readonly lastAsk: Ask;
  /** How far the viewer's hold has come, in thousandths of the table's time (`hold_progress`). */
  readonly holdProgress: number;
  readonly nextPrice: number;
  readonly mapFull: boolean;
  /** Why the rules refused the viewer's last buy or hold (`REFUSED`). */
  readonly refusal: number;
  readonly harvesters: readonly HarvesterSeen[];
  readonly buildings: readonly BuildingSeen[];
  /** The step's events but `EVENT.OTHER`, at most `EVENTS_MAX`. */
  readonly events: readonly EventSeen[];
}

/** The rules did not start: the reason, in plain words. */
export interface SceneFailure {
  readonly kind: "failure";
  readonly reason: string;
}

/** The rules stopped while running (a step or a command threw): the reason, in plain words. */
export interface SceneStopped {
  readonly kind: "stopped";
  readonly reason: string;
}

export type WorkerToPage = SceneMap | SceneView | SceneFailure | SceneStopped;

/** What the page asks of the scene: where the viewer stands, a buy, the action key down or up, the damage lever. */
export type PageToWorker =
  | { readonly kind: "stand"; readonly place: number }
  | { readonly kind: "buy" }
  | { readonly kind: "hold"; readonly on: boolean }
  | { readonly kind: "damage"; readonly building: number };

/** The most events one view carries. */
export const EVENTS_MAX = 64;

/** The members of the bridge's `Scene` that the host calls, as crates/economy-bridge/src/lib.rs has them. */
export interface SceneLike {
  step(ticks: number): number;
  tick(): number;
  wallet(): number;
  tick_hz(): number;
  stand(place: number): void;
  buy_harvester(): void;
  hold(on: boolean): void;
  damage(building: number, amount: number): void;
  next_price(): number;
  map_full(): boolean;
  refusal(): number;
  hold_progress(): number;
  repair_bot_price(): number;
  bots_per_building(): number;
  building_count(): number;
  building_max(): number;
  building_health(i: number): number;
  building_bots(i: number): number;
  harvester_count(): number;
  harvester_x(i: number): number;
  harvester_y(i: number): number;
  harvester_free(i: number): boolean;
  event_count(): number;
  event_kind(i: number): number;
  event_credits(i: number): number;
  place_x(place: number): number;
  place_y(place: number): number;
  point_count(): number;
  point_x(i: number): number;
  point_y(i: number): number;
}

/** The status line before the rules' first view. */
export const STARTING = "Starting the rules...";
/** The status line once the Worker has failed. */
export const STOPPED = "The scene's Worker stopped.";
/** The status line for a message of no shape above. */
export const UNREAD = "The scene's Worker sent something this page does not read.";

const U8 = 0xff;
const U32 = 0xffff_ffff;
const I32 = 2 ** 31;
const PLACES: readonly unknown[] = Object.values(PLACE);
const REFUSALS: readonly unknown[] = Object.values(REFUSED);
const SHOWN: readonly unknown[] = Object.values(EVENT).filter((kind) => kind !== EVENT.OTHER);
const ASKS: readonly unknown[] = ["buy", "hold", "none"] satisfies Ask[];
const VIEW_KEYS = ["kind", "tick", "wallet", "place", "holding", "lastAsk", "holdProgress", "nextPrice", "mapFull", "refusal", "harvesters", "buildings", "events"];
const MAP_KEYS = ["kind", "places", "points", "buildings", "buildingMax", "repairBotPrice", "botsPerBuilding"];

type Fields = Record<string, unknown>;

/** `data` when it is a plain object whose own keys are exactly `keys`. */
function exactly(data: unknown, keys: readonly string[]): Fields | undefined {
  if (typeof data !== "object" || data === null || Array.isArray(data)) return undefined;
  const own = Object.keys(data);
  return own.length === keys.length && keys.every((key) => own.includes(key)) ? (data as Fields) : undefined;
}

/** A safe whole number from `min` to `max`. */
function whole(value: unknown, min: number, max: number): boolean {
  return Number.isSafeInteger(value) && (value as number) >= min && (value as number) <= max;
}

/** An array of at most `max` items, each of the shape `each` reads. */
function listOf(value: unknown, max: number, each: (item: unknown) => boolean): boolean {
  return Array.isArray(value) && value.length <= max && value.every(each);
}

function isAt(item: unknown): boolean {
  const at = exactly(item, ["x", "y"]);
  return at !== undefined && whole(at["x"], -I32, I32 - 1) && whole(at["y"], -I32, I32 - 1);
}

function isHarvester(item: unknown): boolean {
  const seen = exactly(item, ["x", "y", "free"]);
  return seen !== undefined && whole(seen["x"], -I32, I32 - 1) && whole(seen["y"], -I32, I32 - 1) && typeof seen["free"] === "boolean";
}

function isBuilding(item: unknown): boolean {
  const seen = exactly(item, ["health", "bots"]);
  return seen !== undefined && whole(seen["health"], 0, U32) && whole(seen["bots"], 0, U8);
}

function isEvent(item: unknown): boolean {
  const seen = exactly(item, ["kind", "credits"]);
  return seen !== undefined && SHOWN.includes(seen["kind"]) && whole(seen["credits"], 0, U32);
}

function kindOf(data: unknown): unknown {
  return typeof data === "object" && data !== null ? (data as Fields)["kind"] : undefined;
}

/** Whether a message from the scene's Worker has one of the four shapes above, exactly: the page shows nothing else. */
export function isWorkerToPage(data: unknown): data is WorkerToPage {
  switch (kindOf(data)) {
    case "map": {
      const map = exactly(data, MAP_KEYS);
      return (
        map !== undefined &&
        Array.isArray(map["places"]) &&
        map["places"].length === PLACES.length &&
        listOf(map["places"], PLACES.length, isAt) &&
        listOf(map["points"], U8, isAt) &&
        whole(map["buildings"], 0, U8) &&
        whole(map["buildingMax"], 0, U32) &&
        whole(map["repairBotPrice"], 0, U32) &&
        whole(map["botsPerBuilding"], 0, U8)
      );
    }
    case "view": {
      const view = exactly(data, VIEW_KEYS);
      return (
        view !== undefined &&
        whole(view["tick"], 0, U32) &&
        whole(view["wallet"], 0, U32) &&
        PLACES.includes(view["place"]) &&
        typeof view["holding"] === "boolean" &&
        ASKS.includes(view["lastAsk"]) &&
        whole(view["holdProgress"], 0, 1000) &&
        whole(view["nextPrice"], 0, U32) &&
        typeof view["mapFull"] === "boolean" &&
        REFUSALS.includes(view["refusal"]) &&
        listOf(view["harvesters"], U8, isHarvester) &&
        listOf(view["buildings"], U8, isBuilding) &&
        listOf(view["events"], EVENTS_MAX, isEvent)
      );
    }
    case "failure":
    case "stopped": {
      const message = exactly(data, ["kind", "reason"]);
      return message !== undefined && typeof message["reason"] === "string";
    }
    default:
      return false;
  }
}

/**
 * Whether a message from the page is one of the scene's commands, exactly and in range, before any of it reaches the
 * glue: a place among `PLACE`'s codes, a building a whole number from 0 below 2^31 (the host then holds it below the
 * map's count), the key a boolean.
 */
export function isPageToWorker(data: unknown): data is PageToWorker {
  switch (kindOf(data)) {
    case "stand":
      return PLACES.includes(exactly(data, ["kind", "place"])?.["place"]);
    case "buy":
      return exactly(data, ["kind"]) !== undefined;
    case "hold":
      return typeof exactly(data, ["kind", "on"])?.["on"] === "boolean";
    case "damage":
      return whole(exactly(data, ["kind", "building"])?.["building"], 0, I32 - 1);
    default:
      return false;
  }
}

/** The status line's words for a message of the Worker. */
export function words(message: WorkerToPage): string {
  switch (message.kind) {
    case "map":
      return STARTING;
    case "view":
      return `Tick ${message.tick}, wallet ${message.wallet} credits`;
    case "failure":
      return `The rules did not start: ${message.reason}`;
    case "stopped":
      return `The rules stopped: ${message.reason}`;
  }
}
