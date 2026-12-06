// The readout (readout.ts): the ring keeps the newest 600 frame times and gives their percentiles by nearest rank, the
// time at rank ceil(p / 100 * n) counted from 1, with sim-worker's own test cases for its `percentile` (stats.test.ts:4-18);
// NaN with no time; taking a percentile leaves the ring's order alone. The corner's line holds p50, p95, the draw calls
// and the commit name, with a dash for the times until the ring holds 20 (LOOP-LOAD); it is written again at most every
// 250 ms, and a frame that comes too soon has its numbers written once the wait is over, so the line never stays behind.
import { describe, expect, test } from "vitest";
import { FrameRing, LEAST_TIMES, RING_SIZE, Readout } from "./readout.ts";

/** A ring holding `times`, pushed in that order. */
function ringOf(times: readonly number[]): FrameRing {
  const ring = new FrameRing();
  for (const time of times) ring.push(time);
  return ring;
}

describe("the frame ring", () => {
  test("nearest rank, as sim-worker takes it: the same cases give the same times, whatever order they came in", () => {
    const ten = ringOf([7, 3, 10, 1, 9, 2, 8, 4, 6, 5]);
    expect([50, 90, 91, 99, 100, 0].map((p) => ten.percentile(p))).toEqual([5, 9, 10, 10, 10, 1]);
    expect(ringOf([7]).percentile(99)).toBe(7);
    expect(new FrameRing().percentile(50)).toBeNaN();
    expect(new FrameRing().count).toBe(0);
    // 200 times: p99 is rank 198, the third from the top; p95 rank 190.
    const many = ringOf(Array.from({ length: 200 }, (_, at) => 200 - at));
    expect([many.percentile(99), many.percentile(95), many.count]).toEqual([198, 190, 200]);
  });

  test("it keeps the newest 600: the oldest go first, the count stays at 600", () => {
    expect(RING_SIZE).toBe(600);
    const ring = ringOf(Array.from({ length: 600 }, (_, at) => at + 1));
    expect([ring.count, ring.percentile(0), ring.percentile(50), ring.percentile(100)]).toEqual([600, 1, 300, 600]);
    for (let at = 601; at <= 700; at += 1) ring.push(at);
    // 1 to 100 are gone: 101 to 700 are held, and rank 300 of them is 400.
    expect([ring.count, ring.percentile(0), ring.percentile(50), ring.percentile(100)]).toEqual([600, 101, 400, 700]);
  });

  test("a percentile leaves the ring's order alone: the oldest time still goes first", () => {
    const ring = ringOf([5, 1, 9]);
    expect(ring.percentile(50)).toBe(5);
    // 598 more fill the ring to 601: the oldest, 5, goes; had the percentile sorted the ring itself, 1 would have gone.
    for (let at = 0; at < 598; at += 1) ring.push(100);
    expect([ring.count, ring.percentile(0), ring.percentile(0.2)]).toEqual([600, 1, 9]);
  });

  test("a clear starts the times afresh, the next going first: none of the old is read again (LOOP-LOAD, PA-E2B-2)", () => {
    // Kept in one ring, the page's start (its slow gap, 3 frames) and New's (its own slow gap, 21 frames) show p95 as the start's gap.
    expect(ringOf([166.6, 16.7, 16.7, 16.7, 183.4, ...Array.from({ length: 21 }, () => 16.7)]).percentile(95)).toBe(166.6);
    const ring = ringOf([166.6, ...Array.from({ length: 25 }, () => 16.7)]);
    ring.clear();
    expect([ring.count, ring.percentile(50)]).toEqual([0, Number.NaN]);
    for (const time of [183.4, ...Array.from({ length: 19 }, () => 16.7)]) ring.push(time);
    // 20 times, all the new level's: its slow gap is the slowest, and p95, rank 19, a frame's.
    expect([ring.count, ring.percentile(100), ring.percentile(95)]).toEqual([20, 183.4, 16.7]);
  });
});

describe("the corner's line", () => {
  /** A stand-in for the line's element: the readout sets its text alone. */
  const line = (): HTMLElement & { textContent: string } => ({ textContent: "" }) as HTMLElement & { textContent: string };

  test("p50, p95, the draw calls and the commit name; a dash for the times until the ring holds 20 (LOOP-LOAD)", () => {
    const element = line();
    new Readout(element, new FrameRing(), "1a2b3c4d5", () => {});
    expect(element.textContent).toBe("p50 - ms · p95 - ms · 0 draws · commit: 1a2b3c4d5");
    // A page's start as the built page showed it: a slow first gap and two frames 0.1 ms apart, then 17 frames.
    const ring = ringOf([183.3, 0.1, ...Array.from({ length: 17 }, () => 16.64)]);
    const shown = new Readout(element, ring, "1a2b3c4d5+changes", () => {});
    shown.show(12, 1_000);
    expect([LEAST_TIMES, ring.count, element.textContent]).toEqual([20, 19, "p50 - ms · p95 - ms · 12 draws · commit: 1a2b3c4d5+changes"]);
    // The 20th time: p50 is rank 10 and p95 rank 19, so neither the start's slow gap nor its 0.1 ms is shown.
    ring.push(33.36);
    shown.show(12, 2_000);
    expect(element.textContent).toBe("p50 16.6 ms · p95 33.4 ms · 12 draws · commit: 1a2b3c4d5+changes");
  });

  test("written at most every 250 ms, and never left behind: a frame too soon has its numbers written when the wait is over", () => {
    const element = line();
    const ring = ringOf(Array.from({ length: 20 }, () => 10));
    const waits: [() => void, number][] = [];
    const readout = new Readout(element, ring, "c0ffee", (write, ms) => void waits.push([write, ms]));
    readout.show(3, 5_000);
    expect(element.textContent).toBe("p50 10.0 ms · p95 10.0 ms · 3 draws · commit: c0ffee");
    ring.push(30);
    ring.push(30);
    readout.show(4, 5_100);
    readout.show(5, 5_200);
    // Too soon: nothing written yet, and one wait asked for, for the rest of the 250 ms.
    expect(element.textContent).toBe("p50 10.0 ms · p95 10.0 ms · 3 draws · commit: c0ffee");
    expect(waits.map(([, ms]) => ms)).toEqual([150]);
    // 22 times: p95, rank 21, is now one of the two 30s.
    waits[0]?.[0]();
    expect(element.textContent).toBe("p50 10.0 ms · p95 30.0 ms · 5 draws · commit: c0ffee");
    // The wait's write counts as one, at 5,250: a frame 50 ms after it waits again, for 200 ms; one 250 ms after the
    // second wait's write, at 5,500, is written at once, with no new wait.
    readout.show(6, 5_300);
    expect(element.textContent).toBe("p50 10.0 ms · p95 30.0 ms · 5 draws · commit: c0ffee");
    expect(waits.map(([, ms]) => ms)).toEqual([150, 200]);
    waits[1]?.[0]();
    expect(element.textContent).toBe("p50 10.0 ms · p95 30.0 ms · 6 draws · commit: c0ffee");
    readout.show(7, 5_750);
    expect(element.textContent).toBe("p50 10.0 ms · p95 30.0 ms · 7 draws · commit: c0ffee");
    expect(waits).toHaveLength(2);
  });
});
