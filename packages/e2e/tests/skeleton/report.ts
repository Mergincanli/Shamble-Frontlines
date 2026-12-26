// What the browser tests read from the development page: the same numbers its readout shows.
import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, type Page } from "@playwright/test";
import { ADDRESS } from "../../playwright.config.ts";

export interface Report {
  header: { crossOriginIsolated: boolean };
  picture: { backend: string };
  counters: Record<string, number>;
  tick: number;
  tickHz: number;
  blocks: number;
  posts: number;
  messages: { sent: number; received: number; refused: number };
  postUsed: number;
  olderPosts: number;
  wrongKeys: number;
  presses: { made: number; echoed: number; lost: number | null; doubled: number | null };
  releases: { made: number; echoed: number; doubled: number };
  keyToTickP50: number;
  keyToTickP95: number;
  keyToTickCount: number;
  frames: number;
  errors: number;
  pauses: number;
  lastPause: { ticksWhileHidden: number } | null;
  worker: {
    ticks: number;
    wakes: number;
    drops: number;
    pauses: number;
    stalePosts: number;
    undetached: number;
    maxTicksInOneWake: number;
    crossOriginIsolated: boolean;
  } | null;
  content: "holding" | "none" | "refused" | { path: string; format: string; version: number }[];
  scene: { map: string; boxes: number; ramps: number; regions: number } | null;
  soldier: { x: number; y: number; z: number; facing: number; speed: number; grounded: boolean; sprinting: boolean; aiming: boolean; stamina: number; sprintLocked: boolean; aim: [number, number, number] | null } | null;
  /** His gun as every block so far showed it: its state now, the waits after a sprint or a swap that ended, the last one's ticks. */
  gun: { state: "none" | "ready" | "sprinting" | "waiting"; waits: number; lastWaitTicks: number };
  /** The gun in his hand, by its id in the content. */
  gunName: string;
  /** The ids of the guns the match plays other numbers for than their content's (the live gun panel); "" for none. */
  gunTuned: string;
  /** His rounds and what is left of his reload, the reloads begun, ended and hit, what the last hit left, and the clicks heard. */
  reload: { rounds: number; rest: number; began: number; ended: number; hits: number; hitWith: number; clicks: number };
  /**
   * The shots as the page took and drew them (shot/), the hit crosses and those of them on a head, and the click-to-flash
   * time in milliseconds: the newest, the median of the last twenty, and how many are held (no number before the first).
   */
  shots: { taken: number; drawn: number; unplayed: number; cut: number; crosses: number; headCrosses: number; heard: number; unheard: number; clickToFlash: number; clickToFlashMedian: number; clickToFlashCount: number };
  /**
   * The other soldiers, the dummies, as every block so far showed them: how many the newest block holds and how many
   * of them are down, the first one's health (`null` with none), and how many falls and returns the blocks showed.
   */
  dummies: { count: number; down: number; firstHealth: number | null; falls: number; returns: number };
  soldiers: number;
  blend: number;
  fps: number;
  /** The drawn camera's turn about the soldier, in radians. */
  cameraYaw: number;
  /** The turn the page's own soldier's figure is drawn at, read back from the figure, in radians; `null` while he has none. */
  drawnOwnTurn: number | null;
  /** How many segments of the sights' line are drawn, read back from the drawn object. */
  drawnSegments: number | null;
  /** The angle from top to bottom the last frame was drawn at, in degrees, his gun's kick in it. */
  drawnLensDeg: number | null;
  /** The paced replay: not asked for, running, or the Worker's verdict. */
  replay: "none" | "running" | { steps: number; firstDifference: number | null; ignoredPosts: number };
}

/** One drawn object, as the page's development inventory reads it back from what is drawn (picture.ts, `SceneObject`). */
export interface SceneObject {
  id: string;
  kind: "ground" | "box" | "ramp" | "region";
  points: [number, number, number][];
  grey: number;
}
type Hooked = { __shambleReport?(): Report; __shambleScene?(): SceneObject[] | null };

/** The page's own soldier at one tick, as the page read him from that tick's block. */
export interface TickSample {
  tick: number;
  x: number;
  y: number;
  z: number;
  speed: number;
  grounded: boolean;
  /** Whether his row says he sprints, and his gun as that tick's block has it (the report's `gun.state`). */
  sprinting: boolean;
  gun: Report["gun"]["state"];
  /** The other soldiers, the dummies, as the page's tally held them once it took that tick's block. */
  dummies: Report["dummies"];
  /** How many shots the blocks had brought once that tick's was taken, and the gun in his hand, by its id. */
  taken: number;
  gunName: string;
  /** The angle from top to bottom of the last frame drawn by then, in degrees. */
  lens: number;
}
/** The cursor's ray of the page's newest input post: its origin, then its direction, in metres. */
export type Ray = [number, number, number, number, number, number];
type Watched = { __ticks: TickSample[]; __ray: Ray | null; __sentRay: Ray | null; __holdRay: boolean };

/**
 * Before the page opens: from then on the page's own soldier is kept once for every tick, and the newest posted ray
 * is kept. The soldier is read through the page's own report, right after the page's own listener took a block (the
 * listener added here follows the page's first one on its Worker), so no tick is missed however slowly the page
 * draws, and a message that is no block (it brings no new tick) adds nothing. The ray is read off the page's input
 * post as it goes to the Worker, which then goes on unchanged. Nothing of the page is changed.
 *
 * But while a test holds the ray (`holdRay`; off unless a test turns it on): then every input post still goes to the
 * Worker, with its number, its keys, its move and its buffers as the page made them, and only its six ray numbers
 * are those of the last post that went on unheld. The server then hears a cursor that stands still, while the page
 * itself sees its own. The ray kept for `postedRay` stays the page's own.
 */
export async function watch(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const kept = window as unknown as Watched & Hooked;
    kept.__ticks = [];
    kept.__ray = null;
    kept.__sentRay = null;
    kept.__holdRay = false;
    const sample = (): void => {
      const data = kept.__shambleReport?.();
      const own = data?.soldier ?? null;
      if (data === undefined || own === null || kept.__ticks.at(-1)?.tick === data.tick) return;
      // Ten minutes of ticks at the most: a longer test reads them in parts.
      if (kept.__ticks.length >= 18_000) kept.__ticks.shift();
      kept.__ticks.push({ tick: data.tick, x: own.x, y: own.y, z: own.z, speed: own.speed, grounded: own.grounded, sprinting: own.sprinting, gun: data.gun.state, dummies: data.dummies, taken: data.shots.taken, gunName: data.gunName, lens: data.drawnLensDeg ?? Number.NaN });
    };
    const add = EventTarget.prototype.addEventListener;
    let added = false;
    Worker.prototype.addEventListener = function (this: Worker, ...given: Parameters<typeof add>): void {
      add.apply(this, given);
      if (given[0] !== "message" || added) return;
      added = true;
      add.call(this, "message", sample);
    };
    const send = Worker.prototype.postMessage as (this: Worker, message: unknown, transfer: Transferable[]) => void;
    Worker.prototype.postMessage = function (this: Worker, message: unknown, transfer?: unknown): void {
      const input = message as { type?: unknown; ox: number; oy: number; oz: number; dx: number; dy: number; dz: number };
      let sent = message;
      if (input.type === "input") {
        kept.__ray = [input.ox, input.oy, input.oz, input.dx, input.dy, input.dz];
        const held = kept.__holdRay ? kept.__sentRay : null;
        if (held === null) kept.__sentRay = kept.__ray;
        else sent = { ...input, ox: held[0], oy: held[1], oz: held[2], dx: held[3], dy: held[4], dz: held[5] };
      }
      send.call(this, sent, Array.isArray(transfer) ? (transfer as Transferable[]) : []);
    };
  });
}

/**
 * Holds the ray the server hears at the last one that reached it (`true`), or lets the page's own ray through again
 * (`false`): `watch` says what that changes and what it leaves. For a test that must tell the page's own turn of its
 * soldier from the server's.
 */
export const holdRay = (page: Page, hold: boolean): Promise<void> =>
  page.evaluate((on) => {
    (window as unknown as Watched).__holdRay = on;
  }, hold);

/** The ticks kept since `watch`, from tick `from` on (the newest tick's number: `ticks(page).at(-1)`). */
export const ticks = (page: Page, from = 0): Promise<TickSample[]> =>
  page.evaluate((first) => (window as unknown as Watched).__ticks.filter((sample) => sample.tick >= first), from);

/** The cursor's ray of the page's newest input post, or `null` before the first. */
export const postedRay = (page: Page): Promise<Ray | null> => page.evaluate(() => (window as unknown as Watched).__ray);

export const report = (page: Page): Promise<Report> =>
  page.evaluate(() => (window as unknown as Required<Hooked>).__shambleReport());

/** The drawn scene, read back from what is drawn; never `null` on the development page. */
export async function scene(page: Page): Promise<SceneObject[]> {
  const objects = await page.evaluate(() => (window as unknown as Required<Hooked>).__shambleScene());
  if (objects === null) throw new Error("the development page gave no inventory");
  return objects;
}

/** Waits until the page has blocks and the Worker's own report. */
export async function running(page: Page, blocks = 90): Promise<void> {
  await page.waitForFunction(
    (wanted) => {
      const data = (window as unknown as Hooked).__shambleReport?.();
      return data !== undefined && data.worker !== null && data.blocks >= wanted;
    },
    blocks,
    { timeout: 60_000 },
  );
}

/**
 * Waits until the page has drawn its frame number `frames`. The Worker's numbers reach the page from its frame loop
 * (a request at most four times a second, the answer between two frames), so on a slow page a read right after a
 * change can still be the old report.
 */
export async function drawn(page: Page, frames: number): Promise<void> {
  await page.waitForFunction((wanted) => ((window as unknown as Hooked).__shambleReport?.().frames ?? 0) >= wanted, frames);
}

/**
 * Opens the page with every WebAssembly entry point on the page replaced by one that counts and throws, and waits
 * until the match runs. Returns the list that fills with every request to another address than the small server's.
 */
export async function open(page: Page, query: string): Promise<string[]> {
  const outside: string[] = [];
  page.on("request", (request) => {
    if (!request.url().startsWith(`${ADDRESS}/`)) outside.push(request.url());
  });
  // Init scripts run in the page and not in its Worker, so the Worker still loads the Wasm.
  await page.addInitScript(() => {
    const count = window as unknown as { __wasmCalls: number };
    count.__wasmCalls = 0;
    const wasm = WebAssembly as unknown as Record<string, unknown>;
    // Every function and constructor the name holds: the first five run code or check it, the rest make its parts.
    const names = ["instantiate", "instantiateStreaming", "compile", "compileStreaming", "validate", "Module", "Instance", "Memory"];
    for (const name of [...names, "Table", "Global", "Tag", "Exception", "Suspending", "promising"]) {
      wasm[name] = function () {
        count.__wasmCalls += 1;
        throw new Error(`the page used WebAssembly.${name}`);
      };
    }
  });
  await page.goto(`/${query}`);
  await running(page);
  return outside;
}

/** How often the page itself used WebAssembly since `open`: 0, always (PM-0002-2). */
export const wasmCalls = (page: Page): Promise<number> =>
  page.evaluate(() => (window as unknown as { __wasmCalls: number }).__wasmCalls);

export type Soldier = NonNullable<Report["soldier"]>;
export type Point = [number, number, number];

/** A content file's text, from the bundle the page was built with. */
export function builtText(name: string): string {
  const bundle = JSON.parse(readFileSync(path.join(needsBuild(), "content.json"), "utf8")) as { files: { path: string; text: string }[] };
  const file = bundle.files.find((entry) => entry.path === name);
  if (file === undefined) throw new Error(`the built bundle holds no ${name}`);
  return file.text;
}

/** The page's soldier once a block holds him and `ready` says so; it looks again every fifth of a second. */
export async function soldier(page: Page, ready: (own: Soldier) => boolean, what: string): Promise<Soldier> {
  let last: Soldier | null = null;
  await expect
    .poll(async () => ((last = (await report(page)).soldier), last !== null && ready(last)), { message: what, timeout: 20_000, intervals: [100, 200] })
    .toBe(true);
  if (last === null) throw new Error(what);
  return last;
}

/**
 * Where the follow camera's middle ray meets the floor while the camera rests: the soldier `own` stands still, the
 * cursor is inside the dead zone, and the table's angle is the word auto. The camera stands `distance_m` behind him
 * and `height_m` above his feet, and looks at the point `look_height_m` above the ground the look-ahead ahead of him.
 */
export function middleMeets(camera: Record<string, number>, own: { x: number; y: number; z: number }, floor: number): Point {
  const yaw = ((camera["turn_deg"] ?? 0) * Math.PI) / 180;
  const forward: [number, number] = [-Math.sin(yaw), -Math.cos(yaw)];
  const ahead = Math.min(camera["look_ahead_max_m"] ?? 0, Math.max(camera["look_ahead_min_m"] ?? 0, camera["look_ahead_base_m"] ?? 0));
  const eye: Point = [own.x - forward[0] * (camera["distance_m"] ?? 0), own.y + (camera["height_m"] ?? 0), own.z - forward[1] * (camera["distance_m"] ?? 0)];
  const look: Point = [own.x + forward[0] * ahead, own.y + (camera["look_height_m"] ?? 0), own.z + forward[1] * ahead];
  const along = (eye[1] - floor) / (eye[1] - look[1]);
  return [eye[0] + (look[0] - eye[0]) * along, floor, eye[2] + (look[2] - eye[2]) * along];
}

/** Every browser spec needs the built development page. */
export function needsBuild(): string {
  const dist = process.env["SHAMBLE_DIST"];
  if (dist === undefined) throw new Error("set SHAMBLE_DIST to the built page's folder (playwright.config.ts says how)");
  return dist;
}
