// The aim line's heap test (change-set 4d, the aim line): once the page is warm, `AimLine.update` leaves nothing
// on the heap, in any kind of frame the test scene gives (cast.ts's header says how the numbers travel so that
// this holds). The page draws his line every frame, so a few bytes a call are a collection every few seconds.
//
// How it is read. The loops run in a child process (line-heap.loops.mjs): plain Node, this run's own binary, with
// the engine's inlining off and no other flag. That is the strictest host found: with inlining on, whether a float
// handed across a call goes onto the heap depends on what the engine built into its caller, which changes with
// what ran before, and one fault of this kind passed unseen under the test runner. Each loop holds one kind of
// frame steady and checks every call's frame; it is read with V8's sampling heap profiler (every 64 bytes, what a
// collection freed kept), 9 windows of 20,000 calls after 2 unread ones. A window's reading is every byte its
// profile holds at or below the loops script's `run`, the function that makes the window's calls: what the calls
// left, their callees' bytes included, collected since or not. The profile's other bytes, the rest (some hundreds
// a window, left by starting and stopping the profiler), are printed beside it and are in no mark.
//
// The mark. A loop passes when the median of its 9 readings lies within the idle loop's median, plus or minus the
// idle loop's own range (the highest of its 9 readings less the lowest). The idle loop is the same harness around
// a call that does nothing, so its reading is the harness's own; no other number is in the mark. In most runs the
// idle reads 0 in all nine windows, and a loop then passes only when at least 5 of its 9 windows read exactly 0.
// In some runs one idle window holds a one-off the engine left on the idle's own step (840 bytes in 1 of the 20
// runs read before this text; 952 to 2,704 bytes in 6 of the 360 runs read on step h's bytes), and the band is
// then that wide for that run. Both are taken as they come, and the band is printed on every run. Two planted
// loops must fall outside it on every run: A, a 64-byte array a call, by 100 times the range or more and by no
// less than its arrays' own 64 bytes a call, and B, one number a call that must be boxed.
//
// How the mark came to be. The band's rule was written before any reading of the fix. The windows were first
// read by their whole totals, with the profiler's own bytes on both sides, and that mark failed falsely: of 121
// runs of the fix one failed (the 81st of the last 100), where the idle's nine windows drew a range of 240 bytes
// and five loops read 1.1 to 1.5 ranges below it, every byte of theirs the profiler's own. The reading was then
// changed to the bytes under `run`: after the fix had been read by the whole totals, and before it was read by
// this one. The rule, the counts and the loops stayed word for word.
//
// What it cannot see. Bytes the engine leaves while no frame of the page is on the stack are in the rest. A frame
// of the page outside `run` fails the test: every window's stray, the bytes outside `run` with a file of the page
// on their stack, must be none. And the engine hands a float that is a small whole number across a call without
// a new object, so a loop sees a float only where its numbers are not whole. The loops' rays and his feet are set
// off the whole numbers for this. A place that carries a ramp's length of 4 m, or the limit of exactly 400 along a
// kept facing, is seen only in the loops where the number it carries is not whole (the roofs are 2.2 m long; an
// aimed shot's limit is no whole number). fence.test.mjs holds the copy's imports from f32.ts whatever the numbers.
//
// A Node or V8 upgrade can move a reading (the engine decides what it boxes): every run prints each loop's nine
// readings and, for a window with a byte, the functions under `run` that left it. A failure is traced by those
// names to a function and the allocation removed. The band is never widened to pass, and no window is added or
// dropped. The readings in Node as it ships and in Chromium stand in the pull request's summary; this is the
// check of record.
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
  ...new Array(11).fill(["subject", "none"]),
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
  // His shots did kick the view (each call of their loop checks that they jolted his gun).
  expect(read.kicked).toBe(true);

  // Every call's frame was of its loop's kind, and every window's whole is its reading and its rest.
  const shorts = (loop) => (loop.short === 0 ? "none" : loop.short === loop.calls ? "all" : "some");
  expect(read.loops.map((loop) => [loop.role, shorts(loop)])).toEqual(KINDS);
  for (const loop of read.loops) {
    const sums = loop.whole.every((whole, at) => whole === loop.bytes[at] + loop.rest[at]);
    const lengths = [loop.bytes.length, loop.whole.length, loop.rest.length, loop.stray.length, loop.by.length];
    expect([loop.name, lengths, sums, loop.calls, loop.wrong]).toEqual([loop.name, new Array(5).fill(WINDOWS), true, WINDOWS * CALLS, 0]);
  }

  const idle = read.loops[0].bytes;
  const middle = median(idle);
  const half = Math.max(...idle) - Math.min(...idle);
  const off = (loop) => Math.abs(median(loop.bytes) - middle);
  // For a reader, never for the verdict: the functions under `run` that left a window's bytes.
  const left = (loop) =>
    loop.by.map((by, at) => (loop.bytes[at] === 0 ? "" : `\n      window ${at + 1}, ${loop.bytes[at]}: ${by.map(([place, bytes]) => `${bytes} ${place}`).join("; ")}`)).join("");
  const told = (loop) =>
    `${loop.name}\n    under its calls ${loop.bytes.join(" ")}: median ${median(loop.bytes)}, ${off(loop)} off the idle's` +
    (half > 0 ? `, ${(off(loop) / half).toFixed(2)} of the band's half-width` : "") +
    `; ${loop.bytes.filter((bytes) => bytes !== 0).length} of ${WINDOWS} windows hold a byte` +
    `\n    the rest ${loop.rest.join(" ")}: median ${median(loop.rest)}\n    the whole ${loop.whole.join(" ")}: median ${median(loop.whole)}` +
    (loop.role.startsWith("planted") ? "" : left(loop));
  // Written straight to the run's output: the test runner hides what a passing test logs, and every run's
  // readings belong in its log (CI's too), so that a drift is seen before it is a failure.
  process.stdout.write(
    `the aim line's heap, ${read.node} (V8 ${read.v8}), ${STRICT}, ${read.ms} ms: bytes a window of ${CALLS} calls.\n` +
      `  the band: the idle's median ${middle}, plus or minus its range ${half}\n  ${read.loops.map(told).join("\n  ")}\n`,
  );

  // No frame of the page outside the loop's calls: the readings stand on every byte of the page being under `run`.
  const strays = read.loops
    .filter((loop) => loop.stray.some((bytes) => bytes !== 0))
    .map((loop) => `${loop.name}\n    stray ${loop.stray.join(" ")}: ${loop.strays.map(([place, bytes]) => `${bytes} ${place}`).join("; ")}`);
  expect(strays, "bytes left outside the loop's calls with a file of the page on their stack: they are in no reading").toEqual([]);

  const outside = read.loops.filter((loop) => loop.role === "subject" && !(off(loop) <= half)).map(told);
  expect(outside, `outside the idle's band (median ${middle}, range ${half}) on ${read.node}: a Node or V8 upgrade can move a reading, the band is never widened`).toEqual([]);
  const [plantedA, plantedB] = read.loops.slice(-2);
  expect(off(plantedA), `planted A must lie 100 ranges or more outside: ${told(plantedA)}`).toBeGreaterThanOrEqual(100 * half);
  expect(median(plantedA.bytes), `planted A must read its arrays' own 64 bytes a call or more: ${told(plantedA)}`).toBeGreaterThanOrEqual(64 * CALLS);
  expect(off(plantedB), `planted B must lie outside the band: ${told(plantedB)}`).toBeGreaterThan(half);
});
