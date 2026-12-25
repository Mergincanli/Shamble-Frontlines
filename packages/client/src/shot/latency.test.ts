import { expect, test } from "vitest";
import { ClickToFlash, STILL_MS, TIMES_MOST, WAIT_MOST_MS } from "./latency.ts";

// The click-to-flash time (latency.ts): a press of fire made while his gun was still, to the first frame that drew his
// next own flash; a burst's later shots never timed; the newest time and the median of the last twenty.

test("a press made while the gun was still is timed to his next flash; a burst's later shots are not", () => {
  const clock = new ClickToFlash();
  expect([clock.count, clock.newest, clock.median()]).toEqual([0, Number.NaN, Number.NaN]);
  // A flash with no press before it is no time.
  clock.flash(500, 1);
  expect(clock.count).toBe(0);
  // A press within the still time of that flash is no start either.
  clock.press(500 + STILL_MS - 1);
  clock.flash(900, 1);
  expect(clock.count).toBe(0);
  // Still again: a press, then a frame with none of his flashes, then the frame that draws one.
  clock.press(2_000);
  clock.flash(2_030, 0);
  clock.flash(2_062.5, 1);
  expect([clock.count, clock.newest, clock.median()]).toEqual([1, 62.5, 62.5]);
  // Held: the burst's next flashes come with no new press, and a press in the middle of it is no start.
  clock.flash(2_134.5, 1);
  clock.press(2_150);
  clock.flash(2_206.5, 1);
  expect(clock.count).toBe(1);
});

test("the median is of the last twenty; a press whose flash never came is let go after its wait", () => {
  const clock = new ClickToFlash();
  expect(TIMES_MOST).toBe(20);
  // Twenty-five presses a second apart, each answered: 40 ms for the first five, then 50, 60, ... 240 ms.
  for (let n = 0; n < 25; n += 1) {
    const at = 10_000 + n * 1_000;
    clock.press(at);
    clock.flash(at + (n < 5 ? 40 : 50 + (n - 5) * 10), 1);
  }
  expect([clock.count, clock.newest]).toEqual([20, 240]);
  // The last twenty are 50 to 240 ms: their median is the mean of the middle two, 140 and 150.
  expect(clock.median()).toBe(145);
  // A press whose shot never came: the next press after its wait is timed instead.
  clock.press(50_000);
  clock.press(50_000 + WAIT_MOST_MS + 1);
  clock.flash(50_000 + WAIT_MOST_MS + 31, 1);
  expect(clock.newest).toBe(30);
  // A flash that comes after the wait is no time at all.
  clock.press(60_000);
  clock.flash(60_000 + WAIT_MOST_MS + 5, 1);
  expect([clock.newest, clock.count]).toEqual([30, 20]);
});
