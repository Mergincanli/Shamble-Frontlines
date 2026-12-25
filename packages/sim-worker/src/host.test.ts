import { expect, test, vi } from "vitest";
import { type HostEnv, type HostSim, SimHost } from "./host.ts";
import type { WorkerToPage } from "./messages.ts";

const PERIOD = 1000 / 30;

/** A stand-in for the Wasm: a "linear memory" whose block holds the tick, and the schedule `LocalSchedule` keeps. */
function setUp(options: { transfer?: boolean; blockBytes?: number; copyMs?: number } = {}) {
  const blockBytes = options.blockBytes ?? 8;
  const bytes = new ArrayBuffer(1024);
  const clock = { now: 1000 };
  // The host reads the memory's buffer when it copies the block: a test can let that copy take time on the clock.
  const memory = {
    get buffer(): ArrayBuffer {
      clock.now += options.copyMs ?? 0;
      return bytes;
    },
  };
  const calls = { input: 0, step: 0, rebase: 0, block_ptr: 0, block_len: 0 };
  let tick = 0;
  let anchor = 0;
  let since = 0;
  let newest: number[] = [];
  const sim: HostSim & { trapNext: boolean; trapRebase: boolean; badDue: boolean; newest(): number[] } = {
    trapNext: false,
    trapRebase: false,
    badDue: false,
    /** The 13 numbers of the newest `input` call. */
    newest: () => newest,
    input(...numbers) {
      calls.input += 1;
      newest = numbers;
    },
    step(nowMs) {
      calls.step += 1;
      if (this.trapNext) throw new Error("unreachable executed");
      if (nowMs !== clock.now) throw new Error("the step was not told the host's time");
      tick += 1;
      since += 1;
      new DataView(bytes).setUint32(64, tick, true);
      return this.badDue ? Number.NaN : anchor + (since + 1) * PERIOD;
    },
    rebase(nowMs) {
      calls.rebase += 1;
      if (this.trapRebase) throw new Error("unreachable executed");
      anchor = nowMs;
      since = 0;
      return nowMs + PERIOD;
    },
    block_ptr: () => ((calls.block_ptr += 1), 64),
    block_len: () => ((calls.block_len += 1), blockBytes),
    // A gun of more than one shot a tick is none the simulation takes; every call is kept, with the ticks run by then.
    tune_gun(...numbers) {
      tunes.push([tick, ...numbers]);
      if (this.trapNext) throw new Error("unreachable executed");
      return (numbers[1] ?? 0) >= PERIOD / 1000;
    },
  };
  const tunes: number[][] = [];
  const posts: WorkerToPage[] = [];
  let timer: { run: () => void; at: number } | undefined;
  const delays: number[] = [];
  /** What the Wasm's panic hook would have written before a trap: the text into the buffer at 512. */
  const panicked = (text: string): void => {
    const encoded = new TextEncoder().encode(text);
    new DataView(bytes).setUint32(512, encoded.length, true);
    new DataView(bytes).setUint32(516, 1016, true);
    new Uint8Array(bytes).set(encoded, 520);
  };
  const env: HostEnv = {
    memory,
    panicBuffer: 512,
    now: () => clock.now,
    timeOrigin: 5_000_000,
    post(message, transfer) {
      posts.push(options.transfer === false ? message : structuredClone(message, { transfer }));
    },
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
  const host = new SimHost(sim, env, 30);
  /** Lets the clock run to the pending timer and fires it; false when no timer is set. */
  const runTimer = (): boolean => {
    if (timer === undefined) return false;
    const due = timer;
    timer = undefined;
    clock.now = Math.max(clock.now, due.at);
    due.run();
    return true;
  };
  const blocks = () => posts.flatMap((post) => (post.type === "block" ? [post] : []));
  const tickOf = (buffer: ArrayBuffer) => new DataView(buffer).getUint32(0, true);
  return { host, sim, calls, tunes, posts, clock, delays, runTimer, blocks, tickOf, panicked, hasTimer: () => timer !== undefined };
}

/** No move, no cursor ray and no view time: nine zeros, as a post holds them and as the simulation is handed them. */
const NO_WISH = { move: 0, ox: 0, oy: 0, oz: 0, dx: 0, dy: 0, dz: 0, viewTick: 0, viewFraction: 0 };
const NONE = [0, 0, 0, 0, 0, 0, 0, 0, 0];
/**
 * The move (-100, 37) as its word, x's byte 0x9c below y's 0x25: the number the simulation's own test unpacks
 * (crates/client-endpoint/src/post.rs, MOVE_WORD), so a swap of the two parts or a lost sign on either side shows.
 */
const MOVE_WORD = 0x259c;
/** A move, a cursor ray and its view time, each of the nine numbers its own. */
const WISH = { move: MOVE_WORD, ox: 1.5, oy: 12, oz: -3.25, dx: 0.25, dy: -1, dz: 0.5, viewTick: 88, viewFraction: 0x4000 };
const RAY = [1.5, 12, -3.25, 0.25, -1, 0.5, 88, 0x4000];

/** An input post with these numbers: the post's number, the held buttons, one press count in each word, and a wish. */
function input(post: number, held = 0, count = 0, returned: ArrayBuffer[] = [], wish = NO_WISH) {
  return { type: "input", post, held, p0: count, p1: count + 1, p2: count + 2, p3: count + 3, ...wish, returned } as const;
}

test("it says ready, then posts one transferred block per tick with two calls per tick", () => {
  const { host, calls, posts, delays, runTimer, blocks, tickOf } = setUp();
  host.start();
  expect(posts[0]).toEqual({ type: "ready", blockBytes: 8, tickHz: 30 });
  for (let i = 0; i < 90; i += 1) expect(runTimer()).toBe(true);
  // Every sleep is a whole number of milliseconds, so no timer fires before its tick is due: one wake, one tick.
  expect(delays.every((delay) => Number.isInteger(delay) && delay >= 33)).toBe(true);
  expect(host.stats().wakes).toBe(91);
  expect(blocks().map((block) => tickOf(block.buffer))).toEqual(Array.from({ length: 90 }, (_, i) => i + 1));
  // Exactly one input call and one step call per tick; the block's place and length were asked once, and the
  // schedule was set once, at the start (no pause, no drop).
  expect(calls).toEqual({ input: 90, step: 90, rebase: 1, block_ptr: 1, block_len: 1 });
  expect(host.stats()).toMatchObject({ ticks: 90, maxTicksInOneWake: 1, drops: 0, undetached: 0, blockBytes: 8 });
  // The times are on the clock the page shares: the first wake came 34 ms after the start (33.33 rounded up),
  // and the tick started and ended then.
  expect(blocks()[0]).toMatchObject({ startAt: 5_000_000 + 1034, doneAt: 5_000_000 + 1034 });
  // Each block carries the time its own tick was due, on the same clock (netcode-architect's B3): one period
  // after the start for the first, a period further for each one after it, and never after the tick's start.
  blocks().forEach((block, at) => {
    expect(block.dueAt).toBeCloseTo(5_000_000 + 1000 + (at + 1) * PERIOD, 6);
    expect(block.dueAt).toBeLessThanOrEqual(block.startAt);
    expect(block.startAt).toBeLessThanOrEqual(block.doneAt);
  });
});

test("the pool holds a page that keeps three blocks and sends the rest back in lumps of 12", () => {
  // Netcode-architect's B6: a page that draws seldom returns its buffers in lumps. It keeps the three newest
  // blocks and, every twelfth tick, sends back the twelve before them with one post. Just before a lump comes back
  // 15 buffers are out, which a pool of 16 holds: no block had to be allocated (the pool of 4 it replaces missed).
  const { host, runTimer, blocks } = setUp();
  host.start();
  let returned = 0;
  for (let tick = 1; tick <= 600; tick += 1) {
    runTimer();
    if (tick % 12 === 0) {
      const lump = blocks().slice(returned, tick - 3).map((block) => block.buffer);
      returned += lump.length;
      host.onMessage(input(tick, 0, 0, lump));
    }
  }
  expect(returned).toBe(597);
  expect(host.stats()).toMatchObject({ ticks: 600, poolMisses: 0, poolRefused: 0 });
});

test("the hand-off's time is read when the step returned, before the copy", () => {
  const { host, runTimer, blocks } = setUp({ copyMs: 3 });
  host.start();
  runTimer();
  // The wake came 34 ms after the start; the copy then took 3 ms, and the block's time holds none of them
  // (PM-0002-8's method starts the hand-off "when its step returns, before the copy").
  expect(blocks()[0]?.doneAt).toBe(5_000_000 + 1000 + Math.ceil(PERIOD));
  expect(host.stats().copyP50).toBe(3);
});

test("the newest input reaches the simulation, and returned buffers are used again", () => {
  const { host, sim, runTimer, blocks } = setUp();
  host.start();
  for (let i = 0; i < 16; i += 1) runTimer();
  expect(host.stats().poolMisses).toBe(0);
  runTimer();
  // Seventeen blocks out and none returned: the seventeenth had to be allocated.
  expect(host.stats().poolMisses).toBe(1);
  host.onMessage(input(41, 0x8001, 7, blocks().slice(0, 3).map((block) => block.buffer)));
  host.onMessage(input(42, 0x21, 9, [], WISH));
  for (let i = 0; i < 3; i += 1) runTimer();
  // All 15 numbers, in the call's order: the move's word after the counts, the ray's origin and direction, its view time.
  expect(sim.newest()).toEqual([42, 0x21, 9, 10, 11, 12, MOVE_WORD, ...RAY]);
  expect((MOVE_WORD << 24) >> 24).toBe(-100);
  expect(MOVE_WORD >> 8).toBe(37);
  expect(host.stats()).toMatchObject({ poolMisses: 1, poolRefused: 0, stalePosts: 0 });
});

test("the newest post by its number is kept, never the last to arrive", () => {
  const { host, sim, runTimer, blocks } = setUp();
  host.start();
  // Seventeen ticks with nothing returned: the pool's sixteen buffers are out and one more was made.
  for (let i = 0; i < 17; i += 1) runTimer();
  // Before the page's first post the simulation gets nothing held and no press, under post number 0.
  expect(sim.newest()).toEqual([0, 0, 0, 0, 0, 0, ...NONE]);
  host.onMessage(input(0xffff_fffe, 1, 100, [], WISH));
  // An older post and the same post again arrive late: both are ignored and counted, and the buffers they
  // carry still go back to the pool. Neither rolls the move or the ray back: the stale ones hold none.
  host.onMessage(input(0xffff_fffd, 2, 50, [blocks()[0]!.buffer]));
  host.onMessage(input(0xffff_fffe, 2, 50, [blocks()[1]!.buffer]));
  runTimer();
  expect(sim.newest()).toEqual([0xffff_fffe, 1, 100, 101, 102, 103, MOVE_WORD, ...RAY]);
  // The number wraps: 0 is newer than 2^32 - 2, and half the circle further is not newer. The newer post's
  // move and ray are taken with it, whole: here none.
  host.onMessage(input(0, 3, 101));
  host.onMessage(input(0x8000_0000, 4, 0, [], WISH));
  runTimer();
  expect(sim.newest()).toEqual([0, 3, 101, 102, 103, 104, ...NONE]);
  // The two buffers the stale posts carried were taken back: the two ticks since then used them, and made none.
  expect(host.stats()).toMatchObject({ stalePosts: 3, poolMisses: 1 });
});

test("a block that was posted without its transfer list is counted", () => {
  const { host, runTimer } = setUp({ transfer: false });
  host.start();
  for (let i = 0; i < 3; i += 1) runTimer();
  expect(host.stats().undetached).toBe(3);
});

test("a hidden tab runs no tick and sets no timer; shown again, the match goes on from its tick", () => {
  const { host, sim, clock, runTimer, blocks, tickOf, hasTimer } = setUp();
  host.start();
  for (let i = 0; i < 10; i += 1) runTimer();
  host.onMessage(input(7, 0x8001, 5, [], WISH));
  host.onMessage({ type: "visibility", hidden: true });
  expect(hasTimer()).toBe(false);
  clock.now += 360_000;
  expect(runTimer()).toBe(false);
  host.onMessage({ type: "visibility", hidden: false });
  host.onMessage({ type: "visibility", hidden: false });
  for (let i = 0; i < 5; i += 1) runTimer();
  // No key is held after a hidden tab (the page gets no key-up there), and the move is let go with the keys: the
  // first tick after the return carries none. The press counts, the cursor's ray and its view time stay.
  expect(sim.newest()).toEqual([7, 0, 5, 6, 7, 8, 0, ...RAY]);
  expect(blocks().map((block) => tickOf(block.buffer))).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
  expect(host.stats()).toMatchObject({ ticks: 15, pauses: 1, drops: 0, maxTicksInOneWake: 1 });
});

test("a report is sent when asked, and a message that makes no sense gets an error", () => {
  const { host, posts } = setUp();
  host.start();
  host.onMessage({ type: "report-request" });
  expect(posts.at(-1)).toMatchObject({ type: "report", stats: { hardwareConcurrency: 8, crossOriginIsolated: false } });
  // A second start, well formed, is refused as much as a message of no known shape.
  for (const bad of [null, { type: "stop" }, { type: "start", padBytes: 0, bundle: new ArrayBuffer(8) }, { type: "input", sequence: -1 }]) {
    host.onMessage(bad);
    expect(posts.at(-1)).toEqual({ type: "error", message: "the Worker got a message it does not know" });
  }
});

test("a trap stops the match and tells the page once", () => {
  const { host, sim, posts, runTimer, hasTimer } = setUp();
  host.start();
  runTimer();
  sim.trapNext = true;
  runTimer();
  expect(posts.at(-1)).toEqual({ type: "error", message: "unreachable executed" });
  expect(hasTimer()).toBe(false);
  expect(posts.filter((post) => post.type === "error")).toHaveLength(1);
});

test("a trap's own message reaches the page, and the Wasm is never called again", () => {
  const { host, sim, calls, posts, runTimer, hasTimer, panicked } = setUp();
  host.start();
  runTimer();
  sim.trapNext = true;
  panicked("panicked at crates/sim/src/world.rs:43:14:\nthe tick counter is at u32::MAX and cannot advance");
  runTimer();
  expect(posts.at(-1)).toEqual({
    type: "error",
    message: "the simulation stopped: panicked at crates/sim/src/world.rs:43:14:\nthe tick counter is at u32::MAX and cannot advance",
  });
  // Whatever the page still sends, a trapped instance gets no call: not a tick, not a resume.
  const after = { ...calls };
  sim.trapNext = false;
  host.onMessage(input(5));
  host.onMessage({ type: "visibility", hidden: true });
  host.onMessage({ type: "visibility", hidden: false });
  expect(runTimer()).toBe(false);
  expect(hasTimer()).toBe(false);
  expect(calls).toEqual(after);
  expect(posts.filter((post) => post.type === "error")).toHaveLength(1);
});

test("a due time that is no number stops the match as a trap does, with its reason", () => {
  const { host, sim, posts, runTimer, hasTimer } = setUp();
  host.start();
  runTimer();
  sim.badDue = true;
  runTimer();
  expect(posts.at(-1)).toEqual({ type: "error", message: "the simulation returned a due time that is not a finite number" });
  expect(hasTimer()).toBe(false);
  expect(runTimer()).toBe(false);
});

test("a trap on the resume after a hidden tab is caught as one in a tick is", () => {
  const { host, sim, posts, runTimer, hasTimer, panicked } = setUp();
  host.start();
  runTimer();
  host.onMessage({ type: "visibility", hidden: true });
  sim.trapRebase = true;
  panicked("panicked at crates/client-endpoint/src/schedule.rs:1:1:\nplanted");
  // Nothing is thrown out of the message handler, where the Worker would only see an error event with no text.
  expect(() => host.onMessage({ type: "visibility", hidden: false })).not.toThrow();
  expect(posts.at(-1)).toEqual({ type: "error", message: "the simulation stopped: panicked at crates/client-endpoint/src/schedule.rs:1:1:\nplanted" });
  expect(hasTimer()).toBe(false);
  expect(runTimer()).toBe(false);
  expect(posts.filter((post) => post.type === "error")).toHaveLength(1);
});

test("the end is for good: it says the match ran, and nothing the page sends later reaches the Wasm or sets a timer", () => {
  const { host, calls, posts, runTimer, hasTimer } = setUp();
  host.start();
  for (let i = 0; i < 3; i += 1) runTimer();
  expect(hasTimer()).toBe(true);
  expect(host.end()).toBe(true);
  expect(hasTimer()).toBe(false);
  const after = { ...calls };
  const sent = posts.length;
  host.onMessage(input(9, 1, 2, [], WISH));
  host.onMessage({ type: "visibility", hidden: true });
  host.onMessage({ type: "visibility", hidden: false });
  expect(runTimer()).toBe(false);
  expect(hasTimer()).toBe(false);
  expect(calls).toEqual(after);
  // Ending is no error: the page was told nothing. A second end says the match no longer ran.
  expect(posts).toHaveLength(sent);
  expect(host.end()).toBe(false);
});

test("the end of a match that had trapped says so: nothing more is built on its instance", () => {
  const { host, sim, runTimer } = setUp();
  host.start();
  runTimer();
  sim.trapNext = true;
  runTimer();
  expect(host.end()).toBe(false);
});

/** The gun panel's four numbers for his second gun, as the page posts them. */
const TUNE = { type: "tune-gun", gun: 1, fireIntervalS: 0.2, spreadRestRad: 0.05, spreadRestAdsRad: 0.02, sprintToFireDelayS: 0.5 };

test("a development build's gun panel reaches the simulation between two ticks, and each ask is answered in turn", () => {
  vi.stubGlobal("__SHAMBLE_DEVTOOLS__", true);
  const { host, sim, calls, tunes, posts, runTimer, hasTimer } = setUp();
  host.start();
  runTimer();
  const answers = () => posts.flatMap((post) => (post.type === "gun-tuned" ? [post.refusal] : []));
  host.onMessage(TUNE);
  host.onMessage({ ...TUNE, gun: 0, fireIntervalS: 0.01 });
  // The gun's rank and each number in its own place, after the first tick and before the second; the refusal is said in plain words.
  expect(tunes).toEqual([[1, 1, 0.2, 0.05, 0.02, 0.5], [1, 0, 0.01, 0.05, 0.02, 0.5]]);
  expect(answers()).toEqual(["", "no gun the match can play has these numbers: it fires at most 30 times a second"]);
  // It is no tick and moves no timer: the next tick comes as it would have.
  expect(calls.step).toBe(1);
  expect(runTimer()).toBe(true);
  expect(calls.step).toBe(2);
  // A trap in the call stops the match as a trap in a tick does; after it nothing is asked and nothing answered.
  sim.trapNext = true;
  host.onMessage(TUNE);
  expect(posts.at(-1)).toEqual({ type: "error", message: "unreachable executed" });
  expect(hasTimer()).toBe(false);
  host.onMessage(TUNE);
  expect([tunes.length, answers().length]).toEqual([3, 2]);
  vi.unstubAllGlobals();
});

test("a production build's host knows no gun panel: the ask never reaches the simulation", () => {
  vi.stubGlobal("__SHAMBLE_DEVTOOLS__", false);
  const { host, tunes, posts } = setUp();
  host.start();
  host.onMessage(TUNE);
  expect(tunes).toEqual([]);
  expect(posts.at(-1)).toEqual({ type: "error", message: "the Worker got a message it does not know" });
  vi.unstubAllGlobals();
});

test("a replay that reaches a host is a message it does not know, in a development build too", () => {
  for (const devtools of [true, false]) {
    vi.stubGlobal("__SHAMBLE_DEVTOOLS__", devtools);
    const { host, calls, posts, runTimer } = setUp();
    host.start();
    runTimer();
    const after = { ...calls };
    host.onMessage({ type: "replay", recording: new ArrayBuffer(8), bundle: new ArrayBuffer(8), hashes: new ArrayBuffer(8), steps: 0 });
    expect(posts.at(-1), `devtools ${devtools}`).toEqual({ type: "error", message: "the Worker got a message it does not know" });
    expect(calls).toEqual(after);
  }
  vi.unstubAllGlobals();
});
