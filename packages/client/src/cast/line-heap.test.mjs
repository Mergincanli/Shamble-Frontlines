// The aim line's heap test (change-set 4d, the aim line): once the page is warm, `AimLine.update` leaves nothing
// on the heap, in any kind of frame the test scene gives (cast.ts's header says how the numbers travel so that
// this holds). The page draws his line every frame, so a few bytes a call are a collection every few seconds.
//
// How it is read. The loops run in a child process (line-heap.loops.mjs): plain Node, this run's own binary, with
// the engine's inlining off and no other flag. That is the strictest host found: with inlining on, whether a float
// handed across a call goes onto the heap depends on what the engine built into its caller, which changes with
// what ran before, and one fault of this kind passed unseen under the test runner. Each loop holds one kind of
// frame steady and checks every call's frame; it is read with V8's sampling heap profiler (every 64 bytes, what a
// collection freed kept), 9 windows of 20,000 calls after 2 unread ones, each window's whole total.
//
// The mark, written before the fix was read by it. A loop passes when the median of its 9 windows lies within the
// idle loop's median, plus or minus the idle loop's own range (the highest of its 9 windows less the lowest). The
// idle loop is the same harness around a call that does nothing, so what it reads is the profiler's own; no other
// number is in the mark. Two planted loops must fall outside it on every run: A, a 64-byte array a call, by 100
// times the range or more, and B, one number a call that must be boxed.
//
// What it cannot see. The engine hands a float that is a small whole number across a call without a new object,
// so a loop sees a float only where its numbers are not whole. The loops' rays and his feet are set off the whole
// numbers for this. A place that carries a ramp's length of 4 m, or the limit of exactly 400 along a kept facing,
// is seen only in the loops where the number it carries is not whole (the roofs are 2.2 m long; an aimed shot's
// limit is no whole number). fence.test.mjs holds the copy's imports from f32.ts whatever the numbers.
//
// A Node or V8 upgrade can move a reading (the engine decides what it boxes): a failure names the loop, its nine
// windows and the functions that left the most, for whoever reads it. The band is never widened to pass. The
// readings in Node as it ships and in Chromium stand in the pull request's summary; this is the check of record.
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";

const LOOPS = fileURLToPath(new URL("./line-heap.loops.mjs", import.meta.url));
const STRICT = "--no-turbo-inlining";
const CALLS = 20_000;
const WINDOWS = 9;
/** The loops in their order: each one's role, and whether all, some or none of its frames stop short. */
const KINDS = [
  ["idle", "none"],
  ["subject", "some"],
  ["subject", "all"],
  ["subject", "all"],
  ...new Array(8).fill(["subject", "none"]),
  ["planted-a", "some"],
  ["planted-b", "some"],
];

const median = (values) => [...values].sort((a, b) => a - b)[(values.length - 1) / 2];

test("warm, the aim line's update leaves nothing on the heap, in every kind of frame", { timeout: 240_000 }, () => {
  // Never skipped: a child that cannot start, stops with an error, runs out of time or prints no readings fails.
  // A build that leaves much on the heap is read slowly and runs out of time: step g's, which this test was
  // written against, took 8 minutes.
  const child = spawnSync(process.execPath, [STRICT, LOOPS], { encoding: "utf8", timeout: 180_000, env: { ...process.env, NODE_OPTIONS: "" } });
  expect(child.error, `the loops did not run to their end (the heap fills, or the child cannot start): ${child.stderr}`).toBeUndefined();
  expect(child.status, `the loops stopped: ${child.stderr}`).toBe(0);
  const read = JSON.parse(child.stdout.trim().split("\n").at(-1) ?? "null");
  expect(read.flags).toEqual([STRICT]);
  expect([read.calls, read.windows]).toEqual([CALLS, WINDOWS]);
  // The two stops no segment shows are read from the shot's own path, and both plants did plant.
  expect(read.stops).toEqual({ reach: true, floor: true });
  expect(read.planted).toEqual({ a: 64, b: true });

  // Every call's frame was of its loop's kind.
  const shorts = (loop) => (loop.short === 0 ? "none" : loop.short === loop.calls ? "all" : "some");
  expect(read.loops.map((loop) => [loop.role, shorts(loop)])).toEqual(KINDS);
  for (const loop of read.loops) {
    expect([loop.name, loop.bytes.length, loop.calls, loop.wrong]).toEqual([loop.name, WINDOWS, WINDOWS * CALLS, 0]);
  }

  const idle = read.loops[0].bytes;
  const middle = median(idle);
  const half = Math.max(...idle) - Math.min(...idle);
  const off = (loop) => Math.abs(median(loop.bytes) - middle);
  const told = (loop) =>
    `${loop.name}\n    windows ${loop.bytes.join(" ")}: median ${median(loop.bytes)}, ${off(loop)} bytes off the idle's` +
    (half > 0 ? `, ${(off(loop) / half).toFixed(2)} of the band's half-width` : "");
  // Written straight to the run's output: the test runner hides what a passing test logs, and every run's
  // readings belong in its log (CI's too), so that a drift is seen before it is a failure.
  process.stdout.write(
    `the aim line's heap, ${read.node} (V8 ${read.v8}), ${STRICT}, ${read.ms} ms: bytes a window of ${CALLS} calls.\n` +
      `  the band: the idle's median ${middle}, plus or minus its range ${half}\n  ${read.loops.map(told).join("\n  ")}\n`,
  );

  const outside = read.loops.filter((loop) => loop.role === "subject" && !(off(loop) <= half));
  const why = outside.map((loop) => `${told(loop)}\n    left by: ${loop.by.map(([name, bytes]) => `${bytes} ${name}`).join("; ")}`);
  expect(why, `outside the idle's band (median ${middle}, range ${half}) on ${read.node}: a Node or V8 upgrade can move a reading, the band is never widened`).toEqual([]);
  const [plantedA, plantedB] = read.loops.slice(-2);
  expect(off(plantedA), `planted A must lie 100 ranges or more outside: ${told(plantedA)}`).toBeGreaterThanOrEqual(100 * half);
  expect(off(plantedB), `planted B must lie outside the band: ${told(plantedB)}`).toBeGreaterThan(half);
});
