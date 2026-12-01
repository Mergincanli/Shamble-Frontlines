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
  soldier: { x: number; y: number; z: number; speed: number; grounded: boolean; sprinting: boolean; stamina: number; sprintLocked: boolean; aim: [number, number, number] | null } | null;
  soldiers: number;
  blend: number;
  fps: number;
  /** The drawn camera's turn about the soldier, in radians. */
  cameraYaw: number;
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
