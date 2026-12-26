import { afterEach, expect, test, vi } from "vitest";
import { isPageToWorker, isWorkerStats, isWorkerToPage, MAX_BUNDLE_BYTES, MODE_LOCAL, MODE_LOCAL_TARGETS, type PageToWorker, type WorkerStats, type WorkerToPage } from "./messages.ts";
import { ERROR_TEXT_UNITS } from "./panic-message.ts";

// The build writes `__SHAMBLE_DEVTOOLS__` into the code as a literal; here no build has, so a test that asks about a
// replay names it for itself, and it is gone again after every test.
afterEach(() => vi.unstubAllGlobals());

test("local play is mode 0, and with the map's targets mode 1", () => {
  expect([MODE_LOCAL, MODE_LOCAL_TARGETS]).toEqual([0, 1]);
});

/** The largest `f32`, as a double. */
const F32_MAX = Math.fround(3.4028234663852886e38);
/** No move and no cursor ray: seven zeros. */
const NO_WISH = { move: 0, ox: 0, oy: 0, oz: 0, dx: 0, dy: 0, dz: 0, viewTick: 0, viewFraction: 0 };
/** An input post with nothing held, no press, no move and no ray; a test changes what it is about. */
const INPUT: PageToWorker = { type: "input", post: 1, held: 0, p0: 0, p1: 0, p2: 0, p3: 0, ...NO_WISH, returned: [] };
/** A start with a bundle of `bytes` bytes (what they hold is the Wasm's loader's to judge, not this check's). */
const start = (bytes: number, padBytes = 0): unknown => ({ type: "start", padBytes, bundle: new ArrayBuffer(bytes) });

test("every message the page may send is accepted", () => {
  const full = 0xffff_ffff;
  const good: PageToWorker[] = [
    { type: "start", padBytes: 0, bundle: new ArrayBuffer(1) },
    { type: "start", padBytes: 65536, bundle: new ArrayBuffer(MAX_BUNDLE_BYTES) },
    { ...INPUT, post: 0 },
    { type: "input", post: full, held: 0xffff, p0: full, p1: full, p2: full, p3: full, ...NO_WISH, returned: [new ArrayBuffer(8), new ArrayBuffer(8)] },
    // A move's word up to 16 bits, and a ray of numbers that are finite as an `f32`: fractions, negatives, a minus
    // zero, the smallest doubles (an `f32` holds them as 0), the largest `f32` either way, and the last double that
    // still rounds to it.
    { ...INPUT, move: 0x259c },
    { ...INPUT, move: 0xffff, ox: 1.5, oy: 12, oz: -3.25, dx: 0.25, dy: -1, dz: -0, viewTick: 0xffff_ffff, viewFraction: 0xffff },
    { ...INPUT, ox: F32_MAX, oy: -F32_MAX, oz: Number.MIN_VALUE, dx: 1e-300, dy: 3.4028235677973362e38, dz: 2 ** 53 },
    { type: "visibility", hidden: true },
    { type: "visibility", hidden: false },
    { type: "report-request" },
  ];
  for (const message of good) expect(isPageToWorker(message), JSON.stringify(message)).toBe(true);
});

test("anything else is refused", () => {
  // A buffer the page has already given away: it is still an ArrayBuffer, and holds no byte.
  const detached = new ArrayBuffer(8);
  structuredClone(detached, { transfer: [detached] });
  const bad: unknown[] = [
    { type: "start", padBytes: 0, bundle: detached },
    null,
    undefined,
    "start",
    42,
    [],
    {},
    { type: "stop" },
    { type: "start" },
    start(8, -1),
    start(8, 1.5),
    start(8, 0x1_0000_0000),
    { type: "start", padBytes: "8", bundle: new ArrayBuffer(8) },
    // The bundle: missing, empty, one byte over the loader's cap, a view instead of its buffer, a shared buffer, text.
    { type: "start", padBytes: 0 },
    start(0),
    start(MAX_BUNDLE_BYTES + 1),
    { type: "start", padBytes: 0, bundle: new Uint8Array(8) },
    { type: "start", padBytes: 0, bundle: new SharedArrayBuffer(8) },
    { type: "start", padBytes: 0, bundle: "{}" },
    // The old shape, a post without one of its numbers, and each number outside its range.
    { type: "input", sequence: 1, returned: [] },
    { ...INPUT, returned: undefined },
    ...["post", "held", "p0", "p1", "p2", "p3", "viewTick", "viewFraction"].flatMap((name) => [
      { ...INPUT, [name]: undefined },
      { ...INPUT, [name]: -1 },
      { ...INPUT, [name]: 1.5 },
      { ...INPUT, [name]: 0x1_0000_0000 },
      { ...INPUT, [name]: "1" },
    ]),
    { ...INPUT, held: 0x1_0000 },
    { ...INPUT, viewFraction: 0x1_0000 },
    // The move: missing, wider than its 16 bits, negative, a fraction, a number that is none, text.
    ...[undefined, 0x1_0000, 0xffff_ffff, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, "1", null].map((move) => ({ ...INPUT, move })),
    // Each of the ray's six numbers: missing, a number that is none, an infinity either way, text, a big integer,
    // and a double an `f32` cannot hold: the first one that rounds to an infinity (half-way past the largest `f32`),
    // and the largest doubles either way.
    ...["ox", "oy", "oz", "dx", "dy", "dz"].flatMap((name) =>
      [undefined, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, "0", null, 0n, 3.4028235677973366e38, Number.MAX_VALUE, -1e300].map(
        (value) => ({ ...INPUT, [name]: value }),
      ),
    ),
    // The post of before the move and the ray: six numbers alone.
    { type: "input", post: 1, held: 0, p0: 0, p1: 0, p2: 0, p3: 0, returned: [] },
    { ...INPUT, returned: [new Uint8Array(8)] },
    { ...INPUT, returned: "none" },
    { type: "visibility" },
    { type: "visibility", hidden: "yes" },
  ];
  // A big integer has no JSON text, so a refused message is named by its place in the list.
  bad.forEach((message, at) => expect(isPageToWorker(message), `bad[${at}]`).toBe(false));
});

const STATS: WorkerStats = {
  ticks: 90,
  wakes: 91,
  maxTicksInOneWake: 1,
  drops: 0,
  droppedMs: 0,
  pauses: 0,
  stalePosts: 0,
  // No tick has started yet, or no block was copied: a reading without samples is NaN, and that is a valid report.
  latenessP50: Number.NaN,
  latenessP99: 1.5,
  latenessMax: 2,
  copyP50: 0.01,
  copyP99: 0.02,
  blockBytes: 8,
  poolMisses: 0,
  poolRefused: 0,
  undetached: 0,
  hardwareConcurrency: 8,
  crossOriginIsolated: false,
};

test("every message the Worker may send is accepted", () => {
  const good: WorkerToPage[] = [
    { type: "ready", blockBytes: 8, tickHz: 30 },
    { type: "block", buffer: new ArrayBuffer(8), dueAt: 4_999_998.5, startAt: 5_000_000, doneAt: 5_000_000.25 },
    // A tick may start the moment it is due and end the moment it started.
    { type: "block", buffer: new ArrayBuffer(8), dueAt: 7, startAt: 7, doneAt: 7 },
    { type: "error", message: "" },
    { type: "error", message: "panicked at crates/sim/src/world.rs:42:14:\nattempt to add with overflow" },
    // The longest text the Worker tells: a whole panic buffer after its lead.
    { type: "error", message: "e".repeat(ERROR_TEXT_UNITS) },
    { type: "report", stats: STATS },
  ];
  for (const message of good) expect(isWorkerToPage(message), message.type).toBe(true);
  expect(isWorkerStats(STATS)).toBe(true);
});

test("anything else from the Worker is refused", () => {
  const bad: unknown[] = [
    null,
    undefined,
    "ready",
    7,
    [],
    {},
    { type: "surprise" },
    { type: "ready" },
    { type: "ready", blockBytes: 8 },
    { type: "ready", blockBytes: "8", tickHz: 30 },
    { type: "ready", blockBytes: 8, tickHz: 29.97 },
    { type: "ready", blockBytes: -8, tickHz: 30 },
    { type: "block", buffer: new Uint8Array(8), dueAt: 0, startAt: 0, doneAt: 0 },
    // The due time (netcode-architect's B4): missing, a number that is none, an infinity, text; and the three times
    // out of their order: due after the start, and the start after the end.
    { type: "block", buffer: new ArrayBuffer(8), startAt: 0, doneAt: 0 },
    { type: "block", buffer: new ArrayBuffer(8), dueAt: Number.NaN, startAt: 0, doneAt: 0 },
    { type: "block", buffer: new ArrayBuffer(8), dueAt: Number.NEGATIVE_INFINITY, startAt: 0, doneAt: 0 },
    { type: "block", buffer: new ArrayBuffer(8), dueAt: "0", startAt: 0, doneAt: 0 },
    { type: "block", buffer: new ArrayBuffer(8), dueAt: 0.001, startAt: 0, doneAt: 1 },
    { type: "block", buffer: new ArrayBuffer(8), dueAt: 0, startAt: 2, doneAt: 1 },
    { type: "block", buffer: new ArrayBuffer(8) },
    { type: "block", buffer: new ArrayBuffer(8), dueAt: 0, doneAt: 0 },
    { type: "block", buffer: new ArrayBuffer(8), dueAt: 0, startAt: 0 },
    { type: "block", buffer: new ArrayBuffer(8), dueAt: 0, startAt: 0, doneAt: Number.NaN },
    { type: "block", buffer: new ArrayBuffer(8), dueAt: 0, startAt: Number.POSITIVE_INFINITY, doneAt: 0 },
    { type: "block", buffer: new ArrayBuffer(8), dueAt: 0, startAt: "0", doneAt: 0 },
    { type: "error" },
    { type: "error", message: 42 },
    // One code unit longer than any text this build's Worker tells.
    { type: "error", message: "e".repeat(ERROR_TEXT_UNITS + 1) },
    { type: "report" },
    { type: "report", stats: null },
    { type: "report", stats: { ticks: 5 } },
  ];
  for (const message of bad) expect(isWorkerToPage(message), JSON.stringify(message)).toBe(false);
});

/** A replay's three files, each one byte long, and how many steps. */
const replay = (steps: unknown = 0): Record<string, unknown> => ({ type: "replay", recording: new ArrayBuffer(1), bundle: new ArrayBuffer(1), hashes: new ArrayBuffer(1), steps });

test("a replay is taken by a development build alone, with three plain buffers and a count of steps", () => {
  vi.stubGlobal("__SHAMBLE_DEVTOOLS__", true);
  const good: PageToWorker[] = [
    { type: "replay", recording: new ArrayBuffer(1), bundle: new ArrayBuffer(1), hashes: new ArrayBuffer(1), steps: 0 },
    { type: "replay", recording: new ArrayBuffer(MAX_BUNDLE_BYTES), bundle: new ArrayBuffer(64), hashes: new ArrayBuffer(MAX_BUNDLE_BYTES), steps: 300 },
  ];
  for (const message of good) expect(isPageToWorker(message)).toBe(true);
  const detached = new ArrayBuffer(8);
  structuredClone(detached, { transfer: [detached] });
  const bad: unknown[] = [
    // Each file: missing, empty, one byte over the cap, a view instead of its buffer, a shared buffer, given away, text.
    ...["recording", "bundle", "hashes"].flatMap((name) =>
      [undefined, new ArrayBuffer(0), new ArrayBuffer(MAX_BUNDLE_BYTES + 1), new Uint8Array(8), new SharedArrayBuffer(8), detached, "SHMBLREC"].map((value) => ({
        ...replay(),
        [name]: value,
      })),
    ),
    // The steps: missing, negative, a fraction, wider than 32 bits, a number that is none, text.
    { type: "replay", recording: new ArrayBuffer(1), bundle: new ArrayBuffer(1), hashes: new ArrayBuffer(1) },
    ...[-1, 1.5, 0x1_0000_0000, Number.NaN, "300", null].map((steps) => replay(steps)),
  ];
  bad.forEach((message, at) => expect(isPageToWorker(message), `bad[${at}]`).toBe(false));
  // A production build's guard is the literal `false` there: the same well-formed replay is no message it knows.
  vi.stubGlobal("__SHAMBLE_DEVTOOLS__", false);
  for (const message of good) expect(isPageToWorker(message)).toBe(false);
});

test("a replay's verdict is taken by a development build alone: counts, and a first difference from 1 or none", () => {
  vi.stubGlobal("__SHAMBLE_DEVTOOLS__", true);
  const good: WorkerToPage[] = [
    { type: "replay-done", steps: 300, firstDifference: null, ignoredPosts: 12 },
    { type: "replay-done", steps: 1200, firstDifference: 1, ignoredPosts: 0 },
    { type: "replay-done", steps: 1200, firstDifference: 1200, ignoredPosts: 0xffff_ffff },
  ];
  for (const message of good) expect(isWorkerToPage(message), JSON.stringify(message)).toBe(true);
  const done = { type: "replay-done", steps: 300, firstDifference: null, ignoredPosts: 12 };
  const bad: unknown[] = [
    { type: "replay-done" },
    ...[undefined, -1, 1.5, "300"].flatMap((value) => [
      { ...done, steps: value },
      { ...done, ignoredPosts: value },
    ]),
    // The first difference: missing, step 0 (steps count from 1), negative, a fraction, text, and a hash where a step belongs.
    ...[undefined, 0, -1, 1.5, "46", 0x1234_5678_9abcn].map((firstDifference) => ({ ...done, firstDifference })),
  ];
  bad.forEach((message, at) => expect(isWorkerToPage(message), `bad[${at}]`).toBe(false));
  vi.stubGlobal("__SHAMBLE_DEVTOOLS__", false);
  for (const message of good) expect(isWorkerToPage(message), JSON.stringify(message)).toBe(false);
});

test("the gun panel's four numbers, the gun they are for and their answer are taken by a development build alone", () => {
  vi.stubGlobal("__SHAMBLE_DEVTOOLS__", true);
  const tune = { type: "tune-gun", gun: 1, fireIntervalS: 0.2, spreadRestRad: 0, spreadRestAdsRad: 0.02, sprintToFireDelayS: 0.15 } as const;
  // Whether four numbers make a gun, and which rank has one, is the simulation's to say: any finite number passes, and any
  // whole one for the rank.
  const asks: PageToWorker[] = [tune, { ...tune, gun: 0 }, { ...tune, gun: 7 }, { ...tune, fireIntervalS: -1 }, { ...tune, spreadRestRad: Number.MAX_VALUE }];
  for (const message of asks) expect(isPageToWorker(message), JSON.stringify(message)).toBe(true);
  const names = ["fireIntervalS", "spreadRestRad", "spreadRestAdsRad", "sprintToFireDelayS"];
  const wrong: Record<string, unknown>[] = names.flatMap((name) => [undefined, Number.NaN, Number.POSITIVE_INFINITY, "0.2", null, 2n].map((value) => ({ ...tune, [name]: value })));
  for (const gun of [undefined, Number.NaN, 0.5, 1.5, -1, 2 ** 32, "1", null, true]) wrong.push({ ...tune, gun });
  wrong.forEach((message, at) => expect(isPageToWorker(message), `wrong[${at}]`).toBe(false));
  const answers: WorkerToPage[] = [{ type: "gun-tuned", refusal: "" }, { type: "gun-tuned", refusal: "it keeps its own" }];
  for (const message of answers) expect(isWorkerToPage(message)).toBe(true);
  for (const refusal of [undefined, true, 0, "x".repeat(100_000)]) expect(isWorkerToPage({ type: "gun-tuned", refusal })).toBe(false);
  vi.stubGlobal("__SHAMBLE_DEVTOOLS__", false);
  for (const message of asks) expect(isPageToWorker(message)).toBe(false);
  for (const message of answers) expect(isWorkerToPage(message)).toBe(false);
});

test("the statistics are refused when one field is missing or of another kind, whichever field it is", () => {
  const names = Object.keys(STATS) as (keyof WorkerStats)[];
  expect(names).toHaveLength(18);
  for (const name of names) {
    const without: Record<string, unknown> = { ...STATS };
    delete without[name];
    expect(isWorkerStats(without), `without ${name}`).toBe(false);
    expect(isWorkerStats({ ...STATS, [name]: "1" }), `${name} as text`).toBe(false);
    expect(isWorkerStats({ ...STATS, [name]: typeof STATS[name] === "boolean" ? 1 : true }), `${name} as the other kind`).toBe(false);
  }
  // A field more than the page knows does not make a report invalid: the Worker may be one build ahead in what it counts.
  expect(isWorkerStats({ ...STATS, extra: 1 })).toBe(true);
});
