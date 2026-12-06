// The level tool's verdict spec (EDITOR_V2.md section 8, E1). First, the door the level document reaches the game's map
// reading through (`@shamble/client/map`) resolves by its bare name, and the tool's rules take the game's own map file.
// Then the seeded run's 1,000 levels (random-run.ts, run A, the run the tool's own tests undo and redo), each made into
// a play copy of the built page's own bundle (play-copy.ts), are each taken by the players' own start: the WebAssembly
// players get, in a Worker made for this spec as tests/replay/determinism.spec.ts makes its own (no server hands it out,
// nothing a player gets holds it), started once a test, each match freed after its check, every refusal named with its
// level, the run's seed and the loader's own sentence. A level with a corner off the millimetre grid is refused in the
// loader's own words. Each test prints its time; the whole Chromium run must end before its 16-minute stop
// (toolchain.yml:205), and the four tests of run A together are meant to stay under about 3 minutes.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, type JSHandle, type Page, test } from "@playwright/test";
import { canonicalOf } from "@shamble/client/canonical-text";
import { MAP_FORMAT, MAP_VERSION, readBundle, readMap } from "@shamble/client/map";
import { type Level, type LevelView, openLevel } from "../../../editor/src/document/level.ts";
import { PLAY_PATH, playCopy } from "../../../editor/src/document/play-copy.ts";
import { RUN_A, randomRun } from "../../../editor/src/document/random-run.ts";
import { boundsProblem, regionProblem, shapeProblem, spawnProblem } from "../../../editor/src/document/rules.ts";

test("the door resolves by its bare name, the game's own map file reads through it, and the tool's rules take it whole", () => {
  const tree: unknown = JSON.parse(readFileSync(new URL("../../../../content/maps/test-scene.json", import.meta.url), "utf8"));
  const { format, version } = tree as { readonly format?: unknown; readonly version?: unknown };
  expect(format).toBe(MAP_FORMAT);
  expect(version).toBe(MAP_VERSION);
  const level = readMap(tree);
  if (!level.ok) throw new Error(level.problem);
  const { bounds, spawns, shapes, regions } = level.value;
  const problems = [boundsProblem(bounds), ...spawns.map((spawn) => spawnProblem(spawn, bounds)), ...shapes.map((shape) => shapeProblem(shape, bounds)), ...regions.map((region) => regionProblem(region, bounds))];
  expect(problems.filter((problem) => problem !== null)).toEqual([]);
});

const root = fileURLToPath(new URL("../../../..", import.meta.url));
const pkg = path.join(root, "packages/sim-worker/pkg");
const ORIGIN = "http://verdict.invalid";
/** Run A's levels go to the WebAssembly in four tests of 250, each far under Playwright's 90 s a test, 25 a message. */
const PART = 250;
const BATCH = 25;
/** Each test's time, in milliseconds, printed with the sum by the last. */
const times: number[] = [];

/** The built page's folder (SHAMBLE_DIST), as determinism.spec.ts reads it. */
function dist(): string {
  const folder = process.env["SHAMBLE_DIST"];
  if (folder === undefined) throw new Error("SHAMBLE_DIST names no built page");
  return folder;
}

/** The built page's bundle: its bytes, and its files as the page's own readBundle reads them. */
function builtBundle(): { readonly bytes: Uint8Array; readonly files: ReadonlyMap<string, string> } {
  const bytes = readFileSync(path.join(dist(), "content.json"));
  const files = readBundle(bytes);
  if (!files.ok) throw new Error(files.problem);
  return { bytes, files: files.value };
}

/** A level the tool opens, or a failed test. */
function opened(text: string): { readonly level: Level; readonly rewritten: boolean } {
  const result = openLevel(text);
  if (!result.ok) throw new Error(result.problem);
  return result;
}

/** A play copy of the built bundle, or a failed test. */
function copyOf(bytes: Uint8Array, level: LevelView): string {
  const copy = playCopy(bytes, level);
  if (!copy.ok) throw new Error(copy.problem);
  return copy.value;
}

/** Run A's levels as play copies of the built bundle, with the largest copy's bytes: made once a worker process, for the four tests that share them. */
let made: { readonly copies: readonly string[]; readonly largest: number } | undefined;
function runA(): { readonly copies: readonly string[]; readonly largest: number } {
  if (made !== undefined) return made;
  const { bytes, files } = builtBundle();
  const run = randomRun(opened(files.get(PLAY_PATH) ?? "").level, RUN_A.seed, RUN_A.commands);
  expect(run.faults).toEqual([]);
  expect(run.levels).toHaveLength(RUN_A.commands);
  const copies = run.levels.map((level) => copyOf(bytes, level));
  const encoder = new TextEncoder();
  made = { copies, largest: Math.max(...copies.map((copy) => encoder.encode(copy).length)) };
  return made;
}

/**
 * The Worker: the bindings' own calls, as the live Worker makes them (worker.ts: a 32-byte seed, local mode, no
 * padding, the bundle's bytes), the module started at its first message and kept. Each copy is a match made and freed;
 * what `new Sim` throws is caught and posted back with the copy's place, so one message names every refusal of its
 * batch; anything else that fails is posted back as data too, so the page's wait never hangs on a thrown error.
 */
const WORKER = `import init, { Sim } from "/sim_wasm.js";
const seed = new Uint8Array(32);
const encoder = new TextEncoder();
let started;
onmessage = async ({ data }) => {
  try {
    started ??= init({ module_or_path: "/sim_wasm_bg.wasm" });
    await started;
    const refused = [];
    data.forEach((text, at) => {
      try {
        new Sim(seed, 0, 0, encoder.encode(text)).free();
      } catch (error) {
        refused.push([at, error instanceof Error ? error.message : String(error)]);
      }
    });
    postMessage({ refused, failure: null });
  } catch (error) {
    postMessage({ refused: [], failure: error instanceof Error ? error.message : String(error) });
  }
};`;

/** What the Worker posts back for a batch: each refused copy's place in it with the reason, or why the batch failed. */
interface Reply {
  readonly refused: readonly (readonly [number, string])[];
  readonly failure: string | null;
}

/** Serves the Worker, the bindings and the Wasm at a made-up address, opens it, and starts the one Worker of the test. */
async function verdictWorker(page: Page): Promise<JSHandle<Worker>> {
  await page.route(`${ORIGIN}/**`, (route) => {
    const name = new URL(route.request().url()).pathname.slice(1);
    if (name === "") return route.fulfill({ contentType: "text/html", body: "<!doctype html><title>verdict</title>" });
    if (name === "verdict-worker.js") return route.fulfill({ contentType: "text/javascript", body: WORKER });
    if (name === "sim_wasm.js") return route.fulfill({ contentType: "text/javascript", path: path.join(pkg, name) });
    if (name === "sim_wasm_bg.wasm") return route.fulfill({ contentType: "application/wasm", path: path.join(pkg, name) });
    return route.fulfill({ status: 404, body: "" });
  });
  await page.goto(`${ORIGIN}/`);
  return page.evaluateHandle(() => new Worker("/verdict-worker.js", { type: "module" }));
}

/** The Worker's answer for one batch of copies, sent as text. */
function judged(page: Page, worker: JSHandle<Worker>, texts: readonly string[]): Promise<Reply> {
  return page.evaluate(
    ({ each, batch }) =>
      new Promise<Reply>((resolve) => {
        each.onmessage = (event: MessageEvent<Reply>): void => resolve(event.data);
        each.onerror = (event): void => resolve({ refused: [], failure: event.message === "" ? "the Worker could not start" : event.message });
        each.postMessage(batch);
      }),
    { each: worker, batch: [...texts] },
  );
}

test("the built page's bundle holds the game's map, the seeded run's start, and the play copy of that map unchanged is the bundle byte for byte", () => {
  const folder = dist();
  // As determinism.spec.ts's first check: the Wasm under test is the one in the built page, byte for byte.
  const built = readdirSync(path.join(folder, "assets")).filter((name) => /^sim_wasm_bg-.*\.wasm$/.test(name));
  expect(built).toHaveLength(1);
  const [inPage, inPkg] = [readFileSync(path.join(folder, "assets", built[0] ?? "")), readFileSync(path.join(pkg, "sim_wasm_bg.wasm"))];
  expect(inPage.length === inPkg.length && inPage.every((byte, at) => byte === inPkg[at])).toBe(true);
  const { bytes, files } = builtBundle();
  const scene = files.get(PLAY_PATH) ?? "";
  expect(scene).toBe(readFileSync(new URL("../../../../content/maps/test-scene.json", import.meta.url), "utf8"));
  const { level, rewritten } = opened(scene);
  expect(rewritten).toBe(false);
  expect(copyOf(bytes, level)).toBe(new TextDecoder().decode(bytes));
});

for (let part = 0; part < RUN_A.commands / PART; part += 1) {
  const first = part * PART;
  test(`run A's levels ${first + 1} to ${first + PART}, each a play copy of the built bundle, are each taken by the players' own start`, async ({ page }) => {
    const started = performance.now();
    const { copies, largest } = runA();
    const worker = await verdictWorker(page);
    const refused: string[] = [];
    for (let at = first; at < first + PART; at += BATCH) {
      const reply = await judged(page, worker, copies.slice(at, at + BATCH));
      if (reply.failure !== null) throw new Error(`the Worker failed on run A's levels ${at + 1} to ${at + BATCH}: ${reply.failure}`);
      for (const [place, message] of reply.refused) refused.push(`run A (seed 0x${RUN_A.seed.toString(16)}), level ${at + place + 1}: ${message}`);
    }
    const ms = performance.now() - started;
    times.push(ms);
    console.log(`run A's levels ${first + 1} to ${first + PART}: ${PART - refused.length} taken of ${PART} in ${ms.toFixed(0)} ms; the largest copy of the run ${largest} bytes`);
    expect(refused).toEqual([]);
  });
}

test("a level with a corner off the millimetre grid is refused in the loader's own words", async ({ page }) => {
  const started = performance.now();
  const { bytes, files } = builtBundle();
  // One break only: the first shape a box whose corner lies half a millimetre off the grid, the rest of the map as built.
  const map = JSON.parse(files.get(PLAY_PATH) ?? "") as { shapes: unknown[] };
  map.shapes[0] = { id: "off_grid_box", max: [6.0005, 1, 1], min: [0, 0, 0], type: "box" };
  const { level } = opened(canonicalOf(map));
  const worker = await verdictWorker(page);
  const reply = await judged(page, worker, [copyOf(bytes, level)]);
  expect(reply.failure).toBeNull();
  expect(reply.refused).toHaveLength(1);
  const message = reply.refused[0]?.[1] ?? "";
  expect(message.startsWith("the content is refused: 6.0005 is not a whole number of 1/1000 m"), message).toBe(true);
  expect(message).toContain(`in ${PLAY_PATH}`);
  expect(message).toContain("at shapes[0].max[0]");
  times.push(performance.now() - started);
  const sum = times.reduce((total, each) => total + each, 0);
  console.log(`the verdict spec's browser tests: ${times.map((each) => each.toFixed(0)).join(" + ")} ms = ${(sum / 1000).toFixed(1)} s (the Chromium run stops at 16 minutes)`);
});
