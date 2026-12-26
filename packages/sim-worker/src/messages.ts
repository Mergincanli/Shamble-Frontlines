/**
 * The messages between the page and the Worker. They are structured-clone data, checked where they arrive. No
 * message carries the match seed: the Worker draws it and keeps it (ADR 0004 part 8).
 */
import { ERROR_TEXT_UNITS } from "./panic-message.ts";

// Written into the code by the build (the page's vite.config.mjs, `define`), for the Worker's bundle as for the page's:
// the literal `false` in a production build. It is read where a guard is asked, never when this module loads, so a
// test names it for itself and a tool that never asks about a replay needs none.
declare const __SHAMBLE_DEVTOOLS__: boolean;

/** The local match: the client endpoint and a local server in one Worker (ADR 0002 part 6), his soldier alone. */
export const MODE_LOCAL = 0;
/**
 * The local match with the map's targets (sim-wasm's `MODE_LOCAL_TARGETS`): a dummy at each spawn whose id begins
 * `target_` but his own. It refuses nothing `MODE_LOCAL` takes.
 */
export const MODE_LOCAL_TARGETS = 1;

/**
 * The most bytes a content bundle may hold: the game's loader's own cap (`MAX_BUNDLE_BYTES`,
 * crates/content/src/bundle.rs; the boundary test reads it from the players' Wasm). A bigger one is refused here,
 * before the glue copies it into the Wasm's memory.
 */
export const MAX_BUNDLE_BYTES = 8 * 1024 * 1024;

/**
 * The four numbers of one of the match's guns a development build's gun panel may change while the match runs (sim-wasm's
 * `Sim::tune_gun`), under his Export's meanings: seconds between two shots, radians of spread from the hip and at the
 * sights, seconds of wait after a sprint or a swap.
 */
export interface TunedGun {
  readonly fireIntervalS: number;
  readonly spreadRestRad: number;
  readonly spreadRestAdsRad: number;
  readonly sprintToFireDelayS: number;
}

/** From the page to the Worker. */
export type PageToWorker =
  /**
   * Start the match. `padBytes` pads the block for the hand-off readings; the game itself sends 0. `bundle` is the
   * content bundle's bytes as the page fetched them, transferred: the match is made on it once, and the game's
   * loader in the Wasm takes it whole or refuses it.
   */
  | { readonly type: "start"; readonly padBytes: number; readonly bundle: ArrayBuffer }
  /**
   * The newest input, once per drawn frame, as plain numbers: `post` counts the page's posts (it is never the
   * protocol's command sequence), `held` has one bit per button held (16 buttons), and `p0` to `p3` hold the
   * page's running count of presses per button, each wrapping at 256, four to a word (button `k` in byte `k % 4`
   * of word `k / 4`), so a post that is skipped loses no press. `move` is the wish across the map as one word: x in
   * bits 0 to 7 and y in bits 8 to 15, each a signed byte, together no longer than 127 (the simulation holds a
   * longer one to that); 0 is no move. `ox`, `oy`, `oz` and `dx`, `dy`, `dz` are the cursor's ray in metres, its
   * origin and its direction; six zeros are no ray. `viewTick` and `viewFraction` are the view time of the frame the
   * ray was made from, never the page's milliseconds: the tick of the older block it was drawn from, and how far to
   * the next in 65,536ths of a tick (0: that block whole; both 0: no view time). `returned` are the buffers the page
   * is done with, which ride this post back to the pool (they are in its transfer list).
   */
  | {
      readonly type: "input";
      readonly post: number;
      readonly held: number;
      readonly p0: number;
      readonly p1: number;
      readonly p2: number;
      readonly p3: number;
      readonly move: number;
      readonly ox: number;
      readonly oy: number;
      readonly oz: number;
      readonly dx: number;
      readonly dy: number;
      readonly dz: number;
      readonly viewTick: number;
      readonly viewFraction: number;
      readonly returned: ArrayBuffer[];
    }
  /** The tab was hidden or shown: a hidden tab pauses the local match. */
  | { readonly type: "visibility"; readonly hidden: boolean }
  /** Ask for the Worker's statistics. */
  | { readonly type: "report-request" }
  /**
   * Development builds only (a production build's guard refuses it): end the live match and replay a recorded one in
   * its place, at live pace. The three files' bytes are transferred: the recording, the frozen content it ran on and
   * its hashes file. `steps` is how many of its steps to replay, from the first; 0 is all of them.
   */
  | { readonly type: "replay"; readonly recording: ArrayBuffer; readonly bundle: ArrayBuffer; readonly hashes: ArrayBuffer; readonly steps: number }
  /**
   * Development builds only (a production build's guard refuses it): put these numbers into the running match's gun
   * of rank `gun` (0 the one he starts with, 1 the second) from its next tick on. Each is answered by one `gun-tuned`, in
   * the order they were asked.
   */
  | ({ readonly type: "tune-gun"; readonly gun: number } & TunedGun);

/** From the Worker to the page. */
export type WorkerToPage =
  /** The Wasm is loaded and the match runs; every block will be `blockBytes` long. */
  | { readonly type: "ready"; readonly blockBytes: number; readonly tickHz: number }
  /**
   * One tick's block, transferred. `dueAt` is when its tick was due, `startAt` when the Worker started the tick and
   * `doneAt` when it finished the step, all on the clock both sides share (`performance.timeOrigin +
   * performance.now()`) and in that order: a tick starts no earlier than it is due. The page blends between ticks
   * by `dueAt`, which travels here, on the message, and not as a field inside the block.
   */
  | { readonly type: "block"; readonly buffer: ArrayBuffer; readonly dueAt: number; readonly startAt: number; readonly doneAt: number }
  /** The Worker cannot go on: the Wasm trapped, or a message it got made no sense. */
  | { readonly type: "error"; readonly message: string }
  | { readonly type: "report"; readonly stats: WorkerStats }
  /**
   * Development builds only: a replay has run its last step. `steps` is how many it ran; `firstDifference` is the
   * first step (from 1) whose shared hash was not its hashes file's, or `null` when every one was; `ignoredPosts` is
   * how many of the page's input posts arrived meanwhile and were not used. No hash travels.
   */
  | { readonly type: "replay-done"; readonly steps: number; readonly firstDifference: number | null; readonly ignoredPosts: number }
  /** Development builds only: the answer to one `tune-gun`. No `refusal` ("") is a gun the match now plays; else why it keeps its own. */
  | { readonly type: "gun-tuned"; readonly refusal: string };

/** The Worker's own numbers, for the readout and the copy report. Times are in milliseconds. */
export interface WorkerStats {
  readonly ticks: number;
  readonly wakes: number;
  readonly maxTicksInOneWake: number;
  readonly drops: number;
  readonly droppedMs: number;
  readonly pauses: number;
  /** Posts that were not newer than the post the Worker held: ignored, so a late post rolls no count back. */
  readonly stalePosts: number;
  /** How late tick starts were against their due times: the median, the 99th percentile and the worst kept. */
  readonly latenessP50: number;
  readonly latenessP99: number;
  readonly latenessMax: number;
  /** What the one copy of the block cost. */
  readonly copyP50: number;
  readonly copyP99: number;
  readonly blockBytes: number;
  readonly poolMisses: number;
  readonly poolRefused: number;
  /** Blocks whose buffer was still attached after it was posted: the transfer list was missing (PM-0002-6). */
  readonly undetached: number;
  readonly hardwareConcurrency: number;
  readonly crossOriginIsolated: boolean;
}

/**
 * Every field of `WorkerStats` with its kind: a field that joins the interface does not compile until it is named
 * here, so the check below cannot fall behind it.
 */
const STATS_FIELDS: { readonly [Name in keyof WorkerStats]: WorkerStats[Name] extends boolean ? "boolean" : "number" } = {
  ticks: "number",
  wakes: "number",
  maxTicksInOneWake: "number",
  drops: "number",
  droppedMs: "number",
  pauses: "number",
  stalePosts: "number",
  latenessP50: "number",
  latenessP99: "number",
  latenessMax: "number",
  copyP50: "number",
  copyP99: "number",
  blockBytes: "number",
  poolMisses: "number",
  poolRefused: "number",
  undetached: "number",
  hardwareConcurrency: "number",
  crossOriginIsolated: "boolean",
};
/**
 * The same list as pairs, made once, so the check that runs on the page for every report (four times a second, in
 * development builds) builds no list of its own; reading a report's fractional numbers still costs a few bytes
 * each. Marked as free of side effects, so the Worker's chunk, which never runs this check, does not carry it.
 */
const STATS_KINDS: readonly (readonly [string, string])[] = /* @__PURE__ */ Object.entries(STATS_FIELDS);

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/** A time on the shared clock: a finite number. */
function isTime(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

/** The six numbers of an input post's cursor ray: the origin, then the direction. */
const RAY_FIELDS = ["ox", "oy", "oz", "dx", "dy", "dz"] as const;

/** The four numbers of a `tune-gun`: any finite number passes here; which ones make a gun is the simulation's to say, and which rank has one. */
const TUNED_FIELDS = ["fireIntervalS", "spreadRestRad", "spreadRestAdsRad", "sprintToFireDelayS"] as const;

/**
 * A number that is finite as an `f32`, which is how the simulation takes each of the ray's numbers: a double beyond
 * an `f32`'s range would arrive there as an infinity (`Math.fround` rounds as the bindings do).
 */
function isRayNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(Math.fround(value));
}

function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 0xffff_ffff;
}

/** A bundle the Worker may hand to the Wasm: a plain `ArrayBuffer` (never a shared one) of 1 to `MAX_BUNDLE_BYTES` bytes. */
function isBundle(value: unknown): value is ArrayBuffer {
  return value instanceof ArrayBuffer && value.byteLength >= 1 && value.byteLength <= MAX_BUNDLE_BYTES;
}

/**
 * Whether a message the Worker received is one the page may send. Anything else is answered with an `error`
 * message and never reaches the Wasm.
 */
export function isPageToWorker(value: unknown): value is PageToWorker {
  if (!isObject(value)) return false;
  switch (value["type"]) {
    case "start":
      return isCount(value["padBytes"]) && isBundle(value["bundle"]);
    case "input":
      return (
        isCount(value["post"]) &&
        isCount(value["held"]) &&
        value["held"] <= 0xffff &&
        isCount(value["p0"]) &&
        isCount(value["p1"]) &&
        isCount(value["p2"]) &&
        isCount(value["p3"]) &&
        // The move is a whole number of 16 bits (a fraction, a negative number or a wider one is no move word), and
        // each of the ray's six numbers is finite as the simulation holds it: from our own page anything else is a
        // bug, and it ends the match.
        isCount(value["move"]) &&
        value["move"] <= 0xffff &&
        RAY_FIELDS.every((field) => isRayNumber(value[field])) &&
        isCount(value["viewTick"]) &&
        isCount(value["viewFraction"]) &&
        value["viewFraction"] <= 0xffff &&
        Array.isArray(value["returned"]) &&
        value["returned"].every((buffer) => buffer instanceof ArrayBuffer)
      );
    case "visibility":
      return typeof value["hidden"] === "boolean";
    case "report-request":
      return true;
    case "replay":
      // A development build alone takes it (in a production build this line is `false`, and the Worker answers a
      // replay as it answers any message it does not know). Each file is a plain buffer of 1 byte to the bundle's
      // cap: the longest recording the reader takes is under it, and so is its hashes file.
      return __SHAMBLE_DEVTOOLS__ && isBundle(value["recording"]) && isBundle(value["bundle"]) && isBundle(value["hashes"]) && isCount(value["steps"]);
    case "tune-gun":
      // The rank is a whole number: the bindings would turn a NaN or a 0.5 into the first gun without a word.
      return __SHAMBLE_DEVTOOLS__ && isCount(value["gun"]) && TUNED_FIELDS.every((field) => Number.isFinite(value[field]));
    default:
      return false;
  }
}

/** Whether a value is the Worker's statistics: every field there, each of its kind. A reading may be `NaN`. */
export function isWorkerStats(value: unknown): value is WorkerStats {
  if (!isObject(value)) return false;
  for (let i = 0; i < STATS_KINDS.length; i += 1) {
    const field = STATS_KINDS[i];
    if (field === undefined || typeof value[field[0]] !== field[1]) return false;
  }
  return true;
}

/**
 * Whether a message the page received is one the Worker may send. Anything else ends the match on the page: the
 * two sides are then from different builds, or the Worker's script is not ours.
 */
export function isWorkerToPage(value: unknown): value is WorkerToPage {
  if (!isObject(value)) return false;
  switch (value["type"]) {
    case "ready":
      return isCount(value["blockBytes"]) && isCount(value["tickHz"]);
    case "block": {
      // One read of each time. A time is a finite number (anything else is refused, without converting it), and the
      // three come in the order a tick lives them: due, started, done.
      const { dueAt, startAt, doneAt } = value;
      return value["buffer"] instanceof ArrayBuffer && isTime(dueAt) && isTime(startAt) && isTime(doneAt) && dueAt <= startAt && startAt <= doneAt;
    }
    case "error":
      // No longer than the Worker's longest text (a whole panic buffer after its lead): a longer one is not this build's.
      return typeof value["message"] === "string" && value["message"].length <= ERROR_TEXT_UNITS;
    case "report":
      return isWorkerStats(value["stats"]);
    case "replay-done": {
      // A development build alone takes it, as it alone asks for a replay. The first difference is a step from 1, or none.
      const first = value["firstDifference"];
      return __SHAMBLE_DEVTOOLS__ && isCount(value["steps"]) && isCount(value["ignoredPosts"]) && (first === null || (isCount(first) && first >= 1));
    }
    case "gun-tuned":
      return __SHAMBLE_DEVTOOLS__ && typeof value["refusal"] === "string" && value["refusal"].length <= ERROR_TEXT_UNITS;
    default:
      return false;
  }
}
