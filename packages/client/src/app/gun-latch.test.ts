import { expect, test } from "vitest";
import { GUN_NONE, GUN_READY, GUN_SPRINTING, GUN_WAITING } from "../soldier/rows.ts";
import { GunLatch } from "./gun-latch.ts";

/** A latch fed one block a tick from `first` on, each with the next of `guns`. */
function fed(guns: readonly number[], first = 1, latch = new GunLatch()): GunLatch {
  guns.forEach((gun, at) => latch.take(first + at, gun));
  return latch;
}
const wait = (ticks: number): number[] => Array<number>(ticks).fill(GUN_WAITING);

test("the state is the newest block's, in the readout's words, by the rows' four numbers", () => {
  const latch = new GunLatch();
  expect(latch.rows()).toEqual({ state: "none", waits: 0, lastWaitTicks: 0 });
  const words = [GUN_NONE, GUN_READY, GUN_SPRINTING, GUN_WAITING].map((gun, at) => fed([gun], 1 + at, latch).rows().state);
  expect(words).toEqual(["none", "ready", "sprinting", "waiting"]);
  // A number the rows never give reads as no gun.
  expect(fed([9], 10, latch).rows().state).toBe("none");
});

test("a wait is counted when the gun comes up, with its length in ticks: his SMG's five ticks down, up on the sixth", () => {
  const latch = fed([GUN_READY, GUN_SPRINTING, GUN_SPRINTING, ...wait(5)]);
  // Still in the wait: nothing is counted yet.
  expect(latch.rows()).toEqual({ state: "waiting", waits: 0, lastWaitTicks: 0 });
  latch.take(9, GUN_READY);
  expect(latch.rows()).toEqual({ state: "ready", waits: 1, lastWaitTicks: 5 });
  // Ready on, tick after tick: no new wait. A second sprint and a shorter wait: the last one's length is shown.
  fed([GUN_READY, GUN_READY, GUN_SPRINTING, ...wait(2), GUN_READY], 10, latch);
  expect(latch.rows()).toEqual({ state: "ready", waits: 2, lastWaitTicks: 2 });
});

test("a wait a new sprint cut short is none, and the wait after that sprint is counted from its own start", () => {
  const latch = fed([GUN_SPRINTING, ...wait(3), GUN_SPRINTING, GUN_SPRINTING]);
  expect(latch.rows()).toEqual({ state: "sprinting", waits: 0, lastWaitTicks: 0 });
  fed([...wait(5), GUN_READY], 7, latch);
  expect(latch.rows()).toEqual({ state: "ready", waits: 1, lastWaitTicks: 5 });
});

test("a block that never arrived does not shorten a wait: the length is the ticks from its first block to the gun up", () => {
  const latch = new GunLatch();
  latch.take(100, GUN_SPRINTING);
  latch.take(101, GUN_WAITING);
  // Ticks 102 to 104 never arrived.
  latch.take(105, GUN_WAITING);
  latch.take(106, GUN_READY);
  expect(latch.rows()).toEqual({ state: "ready", waits: 1, lastWaitTicks: 5 });
});

test("no wait carries over: not past a soldier who is gone, and not into another match, whose ticks start again", () => {
  // His row is gone in the wait and he is back with his gun up: no wait was seen to end.
  expect(fed([GUN_SPRINTING, GUN_WAITING, GUN_NONE, GUN_READY]).rows()).toEqual({ state: "ready", waits: 0, lastWaitTicks: 0 });
  // A match ends in a wait at tick 500; the next one (a replay, a Worker that started again) starts at tick 1 with
  // his gun up, or at the very tick the old one ended on: no wait, and no length of a negative count of ticks.
  for (const again of [1, 500]) {
    const latch = fed([GUN_SPRINTING, GUN_WAITING], 499);
    latch.take(again, GUN_READY);
    expect(latch.rows(), `the new match starts at tick ${again}`).toEqual({ state: "ready", waits: 0, lastWaitTicks: 0 });
    // The new match's own wait is counted by its own ticks.
    fed([GUN_SPRINTING, ...wait(5), GUN_READY], again + 1, latch);
    expect(latch.rows()).toEqual({ state: "ready", waits: 1, lastWaitTicks: 5 });
  }
});
