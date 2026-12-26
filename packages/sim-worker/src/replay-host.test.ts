import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { HostEnv } from "./host.ts";
import type { WorkerToPage } from "./messages.ts";
import { STEP_BYTES } from "./recording.ts";
import { prepareReplay, ReplayHost, type ReplaySim } from "./replay-host.ts";

// A message is judged by the guard a build would hold: here the tests name a development build's.
beforeEach(() => vi.stubGlobal("__SHAMBLE_DEVTOOLS__", true));
afterEach(() => vi.unstubAllGlobals());

const PERIOD = 1000 / 30;
const MAP_ID = "test-scene";
const HEADER_BYTES = 88 + MAP_ID.length;
const BUNDLE = new TextEncoder().encode('{"a made-up bundle": true}');
const hex = (bytes: Uint8Array): string => Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
const sha256 = async (bytes: Uint8Array): Promise<Uint8Array> => new Uint8Array(await crypto.subtle.digest("SHA-256", Uint8Array.from(bytes)));

/** The 15 numbers step `index` of the made-up recording holds: every one its own, the ray six `f32` with fractions. */
const numbersOf = (index: number): number[] => [
  1000 + index,
  0x8001 ^ index,
  0x0403_0201 + index,
  2 * index,
  3 * index,
  0xff00_0000 + index,
  0x259c + index,
  1.5 + index,
  12,
  -3.25,
  0.25 * (index + 1),
  -1,
  0.5,
  40 + index,
  0x1000 + index,
];
/** The host time the recording holds for step `index`: far from the test's clock, and not a multiple of a period. */
const hostMsOf = (index: number): number => 700_000 + 33.5 * index;

/** A replayable recording's bytes, written by hand from the format's text, on `BUNDLE` as its frozen content. */
async function recordingOf(steps: number, change: (view: DataView, bytes: Uint8Array) => void = () => {}): Promise<Uint8Array> {
  const bytes = new Uint8Array(HEADER_BYTES + steps * STEP_BYTES);
  const view = new DataView(bytes.buffer);
  bytes.set(new TextEncoder().encode("SHMBLREC"), 0);
  view.setUint16(8, 2, true);
  bytes.set(new TextEncoder().encode("TESTSEEDreplay"), 10);
  view.setUint16(48, 30, true);
  bytes.set(await sha256(BUNDLE), 50);
  // The mode (byte 82) stays 0, a match alone; the map id's length and text follow it.
  view.setUint8(83, MAP_ID.length);
  bytes.set(new TextEncoder().encode(MAP_ID), 84);
  view.setUint32(HEADER_BYTES - 4, steps, true);
  const ray = new Float32Array(6);
  const bits = new Uint32Array(ray.buffer);
  for (let index = 0; index < steps; index += 1) {
    const at = HEADER_BYTES + index * STEP_BYTES;
    const numbers = numbersOf(index);
    view.setFloat64(at, hostMsOf(index), true);
    for (let word = 0; word < 7; word += 1) view.setUint32(at + 8 + 4 * word, numbers[word] ?? 0, true);
    ray.set(numbers.slice(7, 13));
    for (let word = 0; word < 6; word += 1) view.setUint32(at + 8 + 4 * (7 + word), bits[word] ?? 0, true);
    for (let word = 13; word < 15; word += 1) view.setUint32(at + 8 + 4 * word, numbers[word] ?? 0, true);
  }
  change(view, bytes);
  return bytes;
}

/** The stand-in's hash after its input calls so far: every one of the 15 numbers counts, the ray by its `f32` bits. */
function mixed(state: bigint, numbers: readonly number[]): bigint {
  const ray = new Float32Array(numbers.slice(7, 13));
  const words = [...numbers.slice(0, 7), ...new Uint32Array(ray.buffer), ...numbers.slice(13)];
  let next = state;
  for (const word of words) next = BigInt.asUintN(64, (next ^ BigInt(word >>> 0)) * 0x100_0000_01b3n);
  return next;
}
const START = 0xcbf2_9ce4_8422_2325n;

/** The hashes file of the made-up recording: what the stand-in gives after each of its steps. */
async function hashesOf(recording: Uint8Array, steps: number, change: (shared: bigint, step: number) => bigint = (shared) => shared): Promise<Uint8Array> {
  let state = START;
  const lines: string[] = [];
  for (let index = 0; index < steps; index += 1) {
    state = mixed(state, numbersOf(index));
    lines.push(`${index + 1} ${change(state, index + 1).toString(16).padStart(16, "0")} ${"0".repeat(16)}`);
  }
  return new TextEncoder().encode(`shamble-hashes 1 ${hex(await sha256(recording))} ${steps}\n${lines.map((line) => `${line}\n`).join("")}`);
}

/** A replay of the made-up recording on a stand-in for the Wasm, with a made-up clock and one timer. */
async function setUp(options: { steps?: number; asked?: number; changeHash?: (shared: bigint, step: number) => bigint } = {}) {
  const steps = options.steps ?? 6;
  const recording = await recordingOf(steps);
  const prepared = await prepareReplay(recording, BUNDLE, await hashesOf(recording, steps, options.changeHash), options.asked ?? 0, 30);
  const bytes = new ArrayBuffer(1024);
  const clock = { now: 1000 };
  const calls = { inputs: [] as number[][], stepTimes: [] as number[], rebaseTimes: [] as number[] };
  let state = START;
  let tick = 0;
  const sim: ReplaySim & { trapNext: boolean } = {
    trapNext: false,
    input(...numbers) {
      calls.inputs.push(numbers);
      state = mixed(state, numbers);
    },
    step(nowMs) {
      if (this.trapNext) throw new Error("unreachable executed");
      calls.stepTimes.push(nowMs);
      tick += 1;
      new DataView(bytes).setUint32(64, tick, true);
      // The real step answers with a due time of its own schedule: the replay must not pace by it.
      return nowMs + PERIOD;
    },
    rebase(nowMs) {
      calls.rebaseTimes.push(nowMs);
      return nowMs + PERIOD;
    },
    shared_hash: () => state,
    block_ptr: () => 64,
    block_len: () => 8,
  };
  const posts: WorkerToPage[] = [];
  let timer: { run: () => void; at: number } | undefined;
  const delays: number[] = [];
  const env: HostEnv = {
    memory: { buffer: bytes },
    panicBuffer: 512,
    now: () => clock.now,
    timeOrigin: 5_000_000,
    post: (message, transfer) => void posts.push(structuredClone(message, { transfer })),
    setTimer(run, delayMs) {
      delays.push(delayMs);
      timer = { run, at: clock.now + delayMs };
      return 1;
    },
    clearTimer() {
      timer = undefined;
    },
    hardwareConcurrency: 8,
    crossOriginIsolated: false,
  };
  const host = new ReplayHost(sim, env, 30, prepared);
  const runTimer = (): boolean => {
    if (timer === undefined) return false;
    const due = timer;
    timer = undefined;
    clock.now = Math.max(clock.now, due.at);
    due.run();
    return true;
  };
  const blocks = () => posts.flatMap((post) => (post.type === "block" ? [post] : []));
  const verdicts = () => posts.flatMap((post) => (post.type === "replay-done" ? [post] : []));
  return { host, sim, calls, posts, clock, delays, runTimer, blocks, verdicts, prepared, hasTimer: () => timer !== undefined };
}

/** A page's input post with numbers no recording holds, and the buffers it gives back. */
const livePost = (post: number, returned: ArrayBuffer[] = []) =>
  ({ type: "input", post, held: 0xffff, p0: 9, p1: 9, p2: 9, p3: 9, move: 0x7f7f, ox: 99, oy: 98, oz: 97, dx: 0.6, dy: -0.8, dz: 0, viewTick: 5, viewFraction: 6, returned }) as const;

test("every tick takes the recording's 13 numbers and its host time, whatever the clock says and whatever the page posts", async () => {
  const { host, calls, posts, runTimer, blocks, verdicts, hasTimer, delays } = await setUp();
  host.start();
  expect(posts[0]).toEqual({ type: "ready", blockBytes: 8, tickHz: 30 });
  let posted = 0;
  const ticks: number[] = [];
  for (let tick = 0; tick < 6; tick += 1) {
    // The page posts a live ray and live keys before every tick, and gives the newest block's buffer back (the pool
    // uses it again, so a block's tick is read when the block arrives).
    host.onMessage(livePost(50 + tick, blocks().slice(-1).map((block) => block.buffer)));
    posted += 1;
    expect(runTimer()).toBe(true);
    ticks.push(new DataView(blocks().at(-1)?.buffer ?? new ArrayBuffer(4)).getUint32(0, true));
  }
  // The simulation got the recorded numbers, each ray number as the `f32` the recording holds, and no other.
  expect(calls.inputs).toEqual(Array.from({ length: 6 }, (_, index) => numbersOf(index).map((number, at) => (at >= 7 ? Math.fround(number) : number))));
  // Its step got the recorded host times, not the clock's (which stood at 1,034 at the first tick) ...
  expect(calls.stepTimes).toEqual(Array.from({ length: 6 }, (_, index) => hostMsOf(index)));
  // ... and its schedule was set once, at the recording's first host time.
  expect(calls.rebaseTimes).toEqual([hostMsOf(0)]);
  // The pace is the Worker's own: one tick per period on the live clock, each block with its live due time.
  expect(delays.slice(0, 6).every((delay) => Number.isInteger(delay) && delay >= 33 && delay <= 34)).toBe(true);
  blocks().forEach((block, at) => {
    expect(block.dueAt).toBeCloseTo(5_000_000 + 1000 + (at + 1) * PERIOD, 6);
    expect(block.dueAt).toBeLessThanOrEqual(block.startAt);
  });
  expect(ticks).toEqual([1, 2, 3, 4, 5, 6]);
  // The verdict, once, after the last block: every hash was the file's, and every post was ignored and counted.
  expect(verdicts()).toEqual([{ type: "replay-done", steps: 6, firstDifference: null, ignoredPosts: posted }]);
  expect(posts.at(-1)?.type).toBe("replay-done");
  expect(posts.at(-2)?.type).toBe("block");
  expect(hasTimer()).toBe(false);
});

test("the gun panel changes no gun of a replayed match, while it runs and after its last step: it is told so", async () => {
  const { host, posts, runTimer, verdicts } = await setUp({ steps: 3 });
  const tune = { type: "tune-gun", gun: 0, fireIntervalS: 0.2, spreadRestRad: 0, spreadRestAdsRad: 0, sprintToFireDelayS: 0.15 };
  const refused = { type: "gun-tuned", refusal: "a replayed match keeps the gun it was recorded with" };
  host.start();
  runTimer();
  // The replay's simulation has no such call here: one that reached it would throw and end the replay.
  host.onMessage(tune);
  expect(posts.at(-1)).toEqual(refused);
  while (runTimer());
  expect(verdicts()).toMatchObject([{ steps: 3, firstDifference: null }]);
  host.onMessage(tune);
  expect(posts.at(-1)).toEqual(refused);
  expect(posts.filter((post) => post.type === "error")).toEqual([]);
});

test("after the last step nothing runs again: no timer, no call, no second verdict, whatever the page sends", async () => {
  const { host, calls, posts, runTimer, verdicts, hasTimer } = await setUp({ steps: 3 });
  host.start();
  while (runTimer());
  expect(verdicts()).toHaveLength(1);
  const [inputs, sent] = [calls.inputs.length, posts.length];
  host.onMessage(livePost(7));
  host.onMessage({ type: "visibility", hidden: true });
  host.onMessage({ type: "visibility", hidden: false });
  host.onMessage({ type: "report-request" });
  expect(runTimer()).toBe(false);
  expect(hasTimer()).toBe(false);
  expect([calls.inputs.length, calls.stepTimes.length, calls.rebaseTimes.length]).toEqual([inputs, 3, 1]);
  // Nothing was told either: a post after the verdict is not counted into it, and a replay answers no report.
  expect(posts).toHaveLength(sent);
});

test("a hash that is not the file's is named by its step, and a step asked for stops the replay there", async () => {
  // Step 4's hash in the file is changed by one bit: the replay says 4.
  const differs = await setUp({ changeHash: (shared, step) => (step === 4 ? shared ^ 1n : shared) });
  differs.host.start();
  while (differs.runTimer());
  expect(differs.verdicts()).toEqual([{ type: "replay-done", steps: 6, firstDifference: 4, ignoredPosts: 0 }]);
  // The first 3 of 6: exactly three steps and blocks, held to the file's first three lines, so the bad fourth is not met.
  const slice = await setUp({ asked: 3, changeHash: (shared, step) => (step === 4 ? shared ^ 1n : shared) });
  slice.host.start();
  while (slice.runTimer());
  expect(slice.calls.stepTimes).toEqual([hostMsOf(0), hostMsOf(1), hostMsOf(2)]);
  expect(slice.blocks()).toHaveLength(3);
  expect(slice.verdicts()).toEqual([{ type: "replay-done", steps: 3, firstDifference: null, ignoredPosts: 0 }]);
});

test("a hidden tab and a dropped gap move the Worker's pace alone: the simulation's schedule is set once", async () => {
  const { host, calls, clock, runTimer, blocks, verdicts, hasTimer } = await setUp({ steps: 12 });
  host.start();
  for (let i = 0; i < 2; i += 1) runTimer();
  host.onMessage({ type: "visibility", hidden: true });
  expect(hasTimer()).toBe(false);
  clock.now += 60_000;
  host.onMessage({ type: "visibility", hidden: false });
  runTimer();
  // The first block after the return is due one period after it, on the live clock: no catching up.
  expect(blocks()[2]?.dueAt).toBeCloseTo(5_000_000 + clock.now, -1);
  // A stall of a second: one wake runs 7 ticks, drops the rest of the gap and goes on.
  clock.now += 1000;
  while (runTimer());
  expect(calls.stepTimes).toEqual(Array.from({ length: 12 }, (_, index) => hostMsOf(index)));
  expect(calls.rebaseTimes).toEqual([hostMsOf(0)]);
  expect(blocks()).toHaveLength(12);
  expect(verdicts()).toEqual([{ type: "replay-done", steps: 12, firstDifference: null, ignoredPosts: 0 }]);
});

test("several ticks due in the last wake: exactly the steps asked, each with its block, then the verdict", async () => {
  const { host, calls, posts, clock, runTimer, blocks, verdicts, hasTimer } = await setUp({ steps: 5 });
  host.start();
  runTimer();
  // The clock jumps: seven ticks are due at once, and four steps are left.
  clock.now += 7 * PERIOD;
  expect(runTimer()).toBe(true);
  expect(calls.stepTimes).toHaveLength(5);
  expect(blocks()).toHaveLength(5);
  expect(verdicts()).toEqual([{ type: "replay-done", steps: 5, firstDifference: null, ignoredPosts: 0 }]);
  expect(posts.filter((post) => post.type === "error")).toEqual([]);
  expect(hasTimer()).toBe(false);
  expect(runTimer()).toBe(false);
});

test("a trap ends the replay with its reason, once; a message that makes no sense gets an error", async () => {
  const { host, sim, posts, runTimer, verdicts, hasTimer } = await setUp();
  host.start();
  runTimer();
  for (const bad of [null, { type: "stop" }, { type: "start", padBytes: 0, bundle: new ArrayBuffer(8) }, { type: "replay", recording: new ArrayBuffer(8), bundle: new ArrayBuffer(8), hashes: new ArrayBuffer(8), steps: 0 }]) {
    host.onMessage(bad);
    expect(posts.at(-1)).toEqual({ type: "error", message: "the Worker got a message it does not know" });
  }
  sim.trapNext = true;
  runTimer();
  expect(posts.at(-1)).toEqual({ type: "error", message: "unreachable executed" });
  expect(hasTimer()).toBe(false);
  expect(runTimer()).toBe(false);
  host.onMessage({ type: "visibility", hidden: true });
  host.onMessage({ type: "visibility", hidden: false });
  expect(hasTimer()).toBe(false);
  expect(posts.filter((post) => post.type === "error" && post.message === "unreachable executed")).toHaveLength(1);
  expect(verdicts()).toEqual([]);
});

test("the three files are checked before any match is made, and each refusal is said in plain words", async () => {
  const recording = await recordingOf(6);
  const hashes = await hashesOf(recording, 6);
  const refused = async (run: Promise<unknown>): Promise<string> => run.then(() => "taken", (error: unknown) => (error instanceof Error ? error.message : String(error)));
  expect((await prepareReplay(recording, BUNDLE, hashes, 0, 30)).asked).toBe(6);
  expect((await prepareReplay(recording, BUNDLE, hashes, 6, 30)).asked).toBe(6);
  expect((await prepareReplay(recording, BUNDLE, hashes, 2, 30)).expected).toHaveLength(2);
  // More steps than the recording has; and a recording of no step, which would compare nothing and say "equal".
  expect(await refused(prepareReplay(recording, BUNDLE, hashes, 7, 30))).toBe("the replay asks for 7 steps and the recording has 6");
  const empty = await recordingOf(0);
  expect(await refused(prepareReplay(empty, BUNDLE, await hashesOf(empty, 0), 0, 30))).toBe("the recording has no step: a replay of nothing would compare nothing");
  // A hashes file of another recording (one byte of this one changed after the file was made), and one that is no text.
  const other = await recordingOf(6, (view) => view.setUint32(HEADER_BYTES + 8, 77, true));
  expect(await refused(prepareReplay(other, BUNDLE, hashes, 0, 30))).toBe("the hashes file is another recording's: the sha256 it names is not this recording's");
  expect(await refused(prepareReplay(recording, BUNDLE, Uint8Array.of(0xff, 0xfe), 0, 30))).toBe("the hashes file is not UTF-8 text");
  // Content that is not the frozen content the header names; a seed that is no public test seed; another tick rate.
  expect(await refused(prepareReplay(recording, new TextEncoder().encode("{}"), hashes, 0, 30))).toBe(
    "the content is not the recording's: its sha256 is not the content hash the header names",
  );
  const seeded = await recordingOf(6, (_, bytes) => bytes.set(new TextEncoder().encode("REALSEED"), 10));
  expect(await refused(prepareReplay(seeded, BUNDLE, await hashesOf(seeded, 6), 0, 30))).toBe(
    "the seed does not start with TESTSEED: a recording holds a public test seed and never a match's own",
  );
  expect(await refused(prepareReplay(recording, BUNDLE, hashes, 0, 60))).toBe("the recording was made at 30 ticks a second; this build runs at 60");
});
