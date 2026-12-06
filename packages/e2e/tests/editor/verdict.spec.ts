// The level tool's verdict spec (EDITOR_V2.md section 8, E1). First, the door the level document reaches the game's map
// reading through (`@shamble/client/map`) resolves by its bare name, and the tool's rules take the game's own map file.
// Then the seeded run's 1,000 levels (random-run.ts, run A, the run the tool's own tests undo and redo), each made into
// a play copy of the built page's own bundle (play-copy.ts), are each taken by the players' own start: the WebAssembly
// players get, in a Worker made for this spec as tests/replay/determinism.spec.ts makes its own (no server hands it out,
// nothing a player gets holds it), started once a test, each match freed after its check, every refusal named with its
// level, the run's seed and the loader's own sentence. A level with a corner off the millimetre grid is refused in the
// loader's own words. Each test prints its time; the whole Chromium run must end before its 16-minute stop
// (toolchain.yml:205), and the four tests of run A together are meant to stay under about 3 minutes. E2: the Worker
// counts the matches it made, and each test of run A asserts that count (TE-E1-L1); and the door the tool page checks a
// level through (verdict.ts, by the page's development hook) takes the built bundle and refuses a play copy in the
// loader's own words, with no Worker and no start file before a check and no Worker after one (C2); refuses the map made
// of more of collision.rs's chain of cubes than its tree may be deep, in the depth sentence, and takes one cube fewer
// (EA-E1-F8); and takes a level at the aim's reach with entries 1 cm across on the reach's edges (TE-E1-L4). And the
// door in the build: its fixed sentences lie in the tool's own built files and in none of the player's (plan-e2 section 4).
import { lstatSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, type JSHandle, type Page, test } from "@playwright/test";
import { canonicalOf } from "@shamble/client/canonical-text";
import { MAP_FORMAT, MAP_VERSION, readBundle, readMap } from "@shamble/client/map";
import { type Level, type LevelView, openLevel } from "../../../editor/src/document/level.ts";
import { PLAY_PATH, playCopy } from "../../../editor/src/document/play-copy.ts";
import { RUN_A, randomRun, runAStart } from "../../../editor/src/document/random-run.ts";
import {
  AIM_HEIGHT_MAX_CM,
  AIM_REACH_CM,
  boundsProblem,
  metresOfMillimetres,
  regionProblem,
  shapeProblem,
  spawnProblem,
  THINNEST_MM,
} from "../../../editor/src/document/rules.ts";
import { needsBuild } from "../skeleton/report.ts";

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
/** Run A's levels go to the WebAssembly in tests of 250 (the last may hold fewer), each far under Playwright's 90 s a test, 25 a message. */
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

/** Every file under `folder`'s subfolder `within` ("" for the folder itself), named from `folder` with forward slashes. */
function filesUnder(folder: string, within: string): string[] {
  return readdirSync(within === "" ? folder : path.join(folder, within)).flatMap((name) => {
    const relative = within === "" ? name : `${within}/${name}`;
    return lstatSync(path.join(folder, relative)).isDirectory() ? filesUnder(folder, relative) : [relative];
  });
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
  const run = randomRun(runAStart(opened(files.get(PLAY_PATH) ?? "").level), RUN_A.seed, RUN_A.commands);
  expect(run.faults).toEqual([]);
  expect(run.levels).toHaveLength(RUN_A.commands);
  const copies = run.levels.map((level) => copyOf(bytes, level));
  const encoder = new TextEncoder();
  made = { copies, largest: Math.max(...copies.map((copy) => encoder.encode(copy).length)) };
  return made;
}

/**
 * The Worker: the bindings' own calls, as the live Worker makes them (worker.ts: a 32-byte seed, local mode, no
 * padding, the bundle's bytes), the module started at its first message and kept. Each copy is a match made and freed,
 * and counted as it is made (TE-E1-L1); what `new Sim` throws is caught and posted back with the copy's place, so one
 * message names every refusal of its batch; anything else that fails is posted back as data too, so the page's wait
 * never hangs on a thrown error.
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
    let judged = 0;
    data.forEach((text, at) => {
      try {
        judged += 1;
        new Sim(seed, 0, 0, encoder.encode(text)).free();
      } catch (error) {
        refused.push([at, error instanceof Error ? error.message : String(error)]);
      }
    });
    postMessage({ refused, judged, failure: null });
  } catch (error) {
    postMessage({ refused: [], judged: 0, failure: error instanceof Error ? error.message : String(error) });
  }
};`;

/** What the Worker posts back for a batch: each refused copy's place in it with the reason, how many matches it made, or why the batch failed. */
interface Reply {
  readonly refused: readonly (readonly [number, string])[];
  readonly judged: number;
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
        each.onerror = (event): void => resolve({ refused: [], judged: 0, failure: event.message === "" ? "the Worker could not start" : event.message });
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

test("the door in the build: its fixed sentences are in the tool's own files and in no file of the player's", () => {
  const folder = dist();
  // Read from the door's file when the test runs, never copied: a spec does not import the door, whose Worker Vite names.
  const door = readFileSync(new URL("../../../client/src/app/verdict.ts", import.meta.url), "utf8");
  const sentences = new Map([...door.matchAll(/^export const (NO_ANSWER|UNKNOWN_ANSWER|WORKER_FAILED|BUNDLE_SIZE|CANCELLED) = "([^"\\]+)";$/gm)].map(([, name, text]): [string, string] => [name ?? "", text ?? ""]));
  expect([...sentences.keys()].sort()).toEqual(["BUNDLE_SIZE", "CANCELLED", "NO_ANSWER", "UNKNOWN_ANSWER", "WORKER_FAILED"]);
  // Every file of the built folder, the tool's being its page and its folder of scripts; the rest is the player's. The
  // sentences are plain ASCII, so a file read as UTF-8 holds one exactly when its bytes do.
  const files = filesUnder(folder, "");
  const toolFiles = files.filter((name) => name === "editor.html" || name.startsWith("editor-assets/"));
  const playerFiles = files.filter((name) => !toolFiles.includes(name));
  expect(toolFiles.some((name) => name.endsWith(".js"))).toBe(true);
  expect(playerFiles).toContain("index.html");
  const textOf = (name: string): string => readFileSync(path.join(folder, name), "utf8");
  for (const [name, sentence] of sentences) {
    expect(toolFiles.filter((file) => textOf(file).includes(sentence)), name).not.toEqual([]);
    expect(playerFiles.filter((file) => textOf(file).includes(sentence)), name).toEqual([]);
  }
});

// Every level of run A, in tests of PART, whatever its count: the last test takes what is left (TE-E1-L1).
for (let first = 0; first < RUN_A.commands; first += PART) {
  const last = Math.min(first + PART, RUN_A.commands);
  test(`run A's levels ${first + 1} to ${last}, each a play copy of the built bundle, are each taken by the players' own start`, async ({ page }) => {
    const started = performance.now();
    const { copies, largest } = runA();
    const worker = await verdictWorker(page);
    const refused: string[] = [];
    let matches = 0;
    for (let at = first; at < last; at += BATCH) {
      const end = Math.min(at + BATCH, last);
      const reply = await judged(page, worker, copies.slice(at, end));
      if (reply.failure !== null) throw new Error(`the Worker failed on run A's levels ${at + 1} to ${end}: ${reply.failure}`);
      matches += reply.judged;
      for (const [place, message] of reply.refused) refused.push(`run A (seed 0x${RUN_A.seed.toString(16)}), level ${at + place + 1}: ${message}`);
    }
    const ms = performance.now() - started;
    times.push(ms);
    console.log(`run A's levels ${first + 1} to ${last}: ${matches - refused.length} taken of ${matches} judged in ${ms.toFixed(0)} ms; the largest copy of the run ${largest} bytes`);
    // Each level was judged: the Worker made a match of every copy it was sent, so no level passes unjudged.
    expect(matches).toBe(last - first);
    expect(refused).toEqual([]);
  });
}

/**
 * The door's answer as the tool page's hook gives it: verdict.ts's `Verdict`, written out here, so that this spec's
 * type check does not load the door, whose Worker import only a Vite build resolves.
 */
type Verdict = { readonly kind: "taken" } | { readonly kind: "refused" | "failed" | "cancelled"; readonly sentence: string };
type Hooked = { readonly __shambleJudge?: (bundle: ArrayBuffer) => Promise<Verdict> };

/** A file of the game's start: a Worker's chunk (the door's own and its stand-in's) or the players' WebAssembly. */
const isStartFile = (name: string): boolean => /\/worker-[\w-]{8}\.js$/.test(name) || name.endsWith(".wasm");

/** The tool's page of the built development page, its hook to the door in place; the address of each request its context makes, kept. */
async function toolPage(page: Page): Promise<string[]> {
  needsBuild();
  const asked: string[] = [];
  page.context().on("request", (request) => asked.push(new URL(request.url()).pathname));
  await page.goto("/editor.html");
  await page.waitForFunction(() => typeof (window as unknown as Hooked).__shambleJudge === "function");
  return asked;
}

/** The game's check of a bundle given as text, through the tool page's hook: encoded in the page, its buffer handed over. */
function checked(page: Page, text: string): Promise<Verdict> {
  return page.evaluate((bundle) => {
    const judge = (window as unknown as Hooked).__shambleJudge;
    if (judge === undefined) throw new Error("the tool's page has no hook to the door");
    return judge(new TextEncoder().encode(bundle).buffer);
  }, text);
}

/** That the check left no Worker running: the door ends its Worker before it answers (verdict.ts, `finish`). */
async function noWorker(page: Page): Promise<void> {
  await expect.poll(() => page.workers().length).toBe(0);
}

/** What the tool's rules refuse in a level: nothing, for a level the tool keeps. */
function problemsOf({ bounds, spawns, shapes, regions }: LevelView): string[] {
  const problems = [boundsProblem(bounds), ...spawns.map((spawn) => spawnProblem(spawn, bounds)), ...shapes.map((shape) => shapeProblem(shape, bounds)), ...regions.map((region) => regionProblem(region, bounds))];
  return problems.filter((problem): problem is string => problem !== null);
}

/** The game's map, as the built bundle holds it and the tool opens it. */
function builtMap(files: ReadonlyMap<string, string>): LevelView {
  return opened(files.get(PLAY_PATH) ?? "").level;
}

/** A level's tree in the map's form: the map's own id, spawns and regions unless given. */
function treeOf(map: LevelView, parts: { readonly bounds: unknown; readonly shapes: readonly unknown[]; readonly regions?: readonly unknown[] }): unknown {
  return { format: MAP_FORMAT, version: MAP_VERSION, id: map.id, bounds: parts.bounds, spawns: map.spawns, shapes: parts.shapes, regions: parts.regions ?? map.regions };
}

/**
 * collision.rs's deep chain, read when the test runs, never copied (EA-E1-F8): the low corners of its one-centimetre
 * cubes in millimetres, the most depth the world takes, and the sentence of a tree too deep with its two numbers to fill.
 */
function chainOfCollision(): { readonly corners: readonly (readonly [number, number, number])[]; readonly most: number; readonly words: string } {
  const text = readFileSync(new URL("../../../../crates/sim/src/collision.rs", import.meta.url), "utf8");
  const most = /^pub const MAX_TREE_DEPTH: u32 = (\d+);$/m.exec(text);
  const chain = /^ *const CHAIN: \[\[i32; 3\]; (\d+)\] = \[(.*)\];$/m.exec(text);
  const words = /Self::TooDeep\(depth\) => format!\(\s*"([^"]+)"/.exec(text);
  if (most === null || chain === null || words === null) throw new Error("crates/sim/src/collision.rs no longer holds MAX_TREE_DEPTH, CHAIN and TooDeep's sentence as this test reads them");
  const corners = [...(chain[2] ?? "").matchAll(/\[(-?\d+), (-?\d+), (-?\d+)\]/g)].map(([, x, y, z]) => [Number(x), Number(y), Number(z)] as const);
  expect(corners).toHaveLength(Number(chain[1]));
  return { corners, most: Number(most[1]), words: words[1] ?? "" };
}

test("the door through the tool page's hook: the built bundle taken, a copy off the grid refused in the loader's words; no start file and no Worker before a check, none left after one (C2)", async ({ page }) => {
  const started = performance.now();
  const { bytes, files } = builtBundle();
  const asked = await toolPage(page);
  // Before any check the page has made no Worker and asked for none of the game's start files.
  expect(asked.filter(isStartFile)).toEqual([]);
  expect(page.workers()).toHaveLength(0);
  expect(await checked(page, new TextDecoder().decode(bytes))).toEqual({ kind: "taken" });
  await noWorker(page);
  // The check ran in the tool's own copy of the game's start: its Worker's chunk and its WebAssembly, from editor-assets/.
  const startFiles = asked.filter(isStartFile);
  expect(startFiles.some((name) => /^\/editor-assets\/worker-[\w-]{8}\.js$/.test(name)), startFiles.join(", ")).toBe(true);
  expect(startFiles.some((name) => /^\/editor-assets\/sim_wasm_bg-[\w-]{8}\.wasm$/.test(name)), startFiles.join(", ")).toBe(true);
  expect(startFiles.filter((name) => !name.startsWith("/editor-assets/"))).toEqual([]);
  // One break: the first shape a box whose corner lies half a millimetre off the grid, the rest of the map as built.
  const map = JSON.parse(files.get(PLAY_PATH) ?? "") as { shapes: unknown[] };
  map.shapes[0] = { id: "off_grid_box", max: [6.0005, 1, 1], min: [0, 0, 0], type: "box" };
  const verdict = await checked(page, copyOf(bytes, opened(canonicalOf(map)).level));
  const sentence = verdict.kind === "refused" ? verdict.sentence : `not refused: ${JSON.stringify(verdict)}`;
  expect(sentence.startsWith("the content is refused: 6.0005 is not a whole number of 1/1000 m"), sentence).toBe(true);
  expect(sentence).toContain(`in ${PLAY_PATH}`);
  expect(sentence).toContain("at shapes[0].max[0]");
  await noWorker(page);
  times.push(performance.now() - started);
});

test("the collision tree's depth: the map of collision.rs's chain of cubes, one cube past the most depth, is refused in the depth sentence, one fewer taken (EA-E1-F8)", async ({ page }) => {
  const started = performance.now();
  const { bytes, files } = builtBundle();
  const map = builtMap(files);
  const { corners, most, words } = chainOfCollision();
  await toolPage(page);
  const mm = (metres: number): number => Math.round(metres * 1_000);
  for (const count of [most, most + 1]) {
    // The chain's first `count` cubes as the only shapes (the depth is theirs alone), in bounds on whole centimetres
    // that hold them and the map's spawns and regions: a level the tool's own rules take.
    const cubes = corners.slice(0, count).map((low, at) => ({ id: `cube_${String(at).padStart(2, "0")}`, min: low.map(metresOfMillimetres), max: low.map((value) => metresOfMillimetres(value + 10)), type: "box" }));
    const low = [0, 1, 2].map((axis) => Math.floor(Math.min(mm(map.bounds.min[axis] ?? 0), ...corners.slice(0, count).map((corner) => corner[axis] ?? 0)) / 10) * 10);
    const high = [0, 1, 2].map((axis) => Math.ceil(Math.max(mm(map.bounds.max[axis] ?? 0), ...corners.slice(0, count).map((corner) => (corner[axis] ?? 0) + 10)) / 10) * 10);
    const level = opened(canonicalOf(treeOf(map, { bounds: { min: low.map(metresOfMillimetres), max: high.map(metresOfMillimetres) }, shapes: cubes }))).level;
    expect([level.shapes.length, problemsOf(level)], `${count} cubes`).toEqual([count, []]);
    const verdict = await checked(page, copyOf(bytes, level));
    const deep = words.replace("{depth}", String(count)).replace("{MAX_TREE_DEPTH}", String(most));
    expect(verdict, `${count} cubes`).toEqual(count === most ? { kind: "taken" } : { kind: "refused", sentence: `the map "test-scene" makes no collision world: ${deep}` });
    await noWorker(page);
  }
  times.push(performance.now() - started);
});

test("a level at the aim's reach, its entries 1 cm across on the reach's edges, is taken: the tool's inclusive edges and least thickness are the loader's (TE-E1-L4)", async ({ page }) => {
  const started = performance.now();
  const { bytes, files } = builtBundle();
  const map = builtMap(files);
  // In whole millimetres: the reach on x and z, its height on y (rules.ts, read from map.rs), and the least thickness.
  const [reach, height, thin] = [AIM_REACH_CM * 10, AIM_HEIGHT_MAX_CM * 10, THINNEST_MM];
  const at = (x: number, y: number, z: number): number[] => [x, y, z].map(metresOfMillimetres);
  // Boxes and ramps exactly 1 cm on each axis, each on a face of the reach; one in its far top corner.
  const edges = [
    { id: "reach_min_x", min: at(-reach, 0, 0), max: at(-reach + thin, thin, thin), type: "box" },
    { id: "reach_max_x", min: at(reach - thin, 0, 0), max: at(reach, thin, thin), type: "box" },
    { id: "reach_max_y", min: at(0, height - thin, 0), max: at(thin, height, thin), type: "box" },
    { id: "reach_min_z", min: at(0, 0, -reach), max: at(thin, thin, -reach + thin), type: "ramp", rises_toward: "+x" },
    { id: "reach_max_z", min: at(0, 0, reach - thin), max: at(thin, thin, reach), type: "ramp", rises_toward: "-z" },
    { id: "reach_corner", min: at(reach - thin, height - thin, reach - thin), max: at(reach, height, reach), type: "box" },
  ];
  // Two regions 1 cm square, in the ground's lowest and highest corners.
  const ground = [
    { id: "reach_low", kind: "grass", min: [-reach, -reach].map(metresOfMillimetres), max: [-reach + thin, -reach + thin].map(metresOfMillimetres) },
    { id: "reach_high", kind: "grass", min: [reach - thin, reach - thin].map(metresOfMillimetres), max: [reach, reach].map(metresOfMillimetres) },
  ];
  const bounds = { min: at(-reach, 0, -reach), max: at(reach, height, reach) };
  // The map's first shapes, as many as leave the edges room within the tree's most depth, however many the scene holds.
  const most = chainOfCollision().most;
  const shapes = [...map.shapes.slice(0, Math.max(0, most - edges.length)), ...edges];
  const level = opened(canonicalOf(treeOf(map, { bounds, shapes, regions: [...map.regions, ...ground] }))).level;
  expect(problemsOf(level)).toEqual([]);
  // No more shapes than the tree's most depth, so the depth rule cannot refuse this level whatever their places.
  expect(level.shapes.length).toBeLessThanOrEqual(most);
  await toolPage(page);
  expect(await checked(page, copyOf(bytes, level))).toEqual({ kind: "taken" });
  await noWorker(page);
  times.push(performance.now() - started);
});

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
