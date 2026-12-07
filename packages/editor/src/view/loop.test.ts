// The page's one frame loop (loop.ts), driven by a stand-in for the browser's frames: it asks for a frame only when
// woken, once however often it is woken before the frame; in a frame each view draws if it has something to show, or
// always, when measuring; a time goes to the ring only between two frames in a row that each drew, and a frame that
// drew asks for the next, so a quiet spell, in which no frame runs, adds no long gap; a frame that drew tells the
// readout when; the count of frames that every view drew in rises by one for each; and while measuring it asks for the
// next frame itself.
import { describe, expect, test } from "vitest";
import { type Draw, FrameLoop } from "./loop.ts";
import { FrameRing } from "./readout.ts";

/** A stand-in window: it keeps the frames asked for, and `run` calls them at a time, as the browser does. */
function frames(): { readonly window: Window; readonly asked: () => number; readonly run: (now: number) => void } {
  let queued: FrameRequestCallback[] = [];
  const window = { requestAnimationFrame: (call: FrameRequestCallback): number => queued.push(call) } as unknown as Window;
  return {
    window,
    asked: () => queued.length,
    run: (now) => {
      const calls = queued;
      queued = [];
      for (const call of calls) call(now);
    },
  };
}

/** A view that draws when it has something to show, or always, and counts its draws and how it was asked. */
function view(): { draw: Draw; changed: boolean; drawn: number; asked: boolean[] } {
  const made = {
    changed: false,
    drawn: 0,
    asked: [] as boolean[],
    draw: (always: boolean): boolean => {
      made.asked.push(always);
      if (!made.changed && !always) return false;
      made.changed = false;
      made.drawn += 1;
      return true;
    },
  };
  return made;
}

/** The ring's times, smallest first, read through its percentiles: rank at + 1 is ceil(at + 0.5). */
const timesOf = (ring: FrameRing): number[] => Array.from({ length: ring.count }, (_, at) => ring.percentile(((at + 0.5) / ring.count) * 100));

describe("the frame loop", () => {
  test("it asks for a frame only when woken, and once however often it is woken before the frame comes", () => {
    const page = frames();
    const [plan, scene] = [view(), view()];
    const loop = new FrameLoop(page.window, [plan.draw, scene.draw], new FrameRing(), () => {});
    expect(page.asked()).toBe(0);
    loop.wake();
    loop.wake();
    loop.wake();
    expect(page.asked()).toBe(1);
    page.run(0);
    expect(page.asked()).toBe(0);
    // Each view was asked once, not always; neither had anything to show.
    expect([plan.asked, scene.asked]).toEqual([[false], [false]]);
    loop.wake();
    expect(page.asked()).toBe(1);
  });

  test("a time between two frames that each drew; none across a frame that drew nothing, nor across a restart; the readout told of each frame that drew", () => {
    const page = frames();
    const [plan, scene] = [view(), view()];
    const ring = new FrameRing();
    const told: number[] = [];
    const loop = new FrameLoop(page.window, [plan.draw, scene.draw], ring, (now) => told.push(now));
    const frame = (now: number, ...views: { changed: boolean }[]): void => {
      for (const changed of views) changed.changed = true;
      loop.wake();
      page.run(now);
    };
    frame(1_000, plan);
    frame(1_016, scene);
    frame(1_033, plan, scene);
    // Nothing changed: no view drew, so the next time starts afresh rather than spanning the idle gap.
    frame(1_050);
    frame(5_000, plan);
    frame(5_017, scene);
    expect(timesOf(ring)).toEqual([16, 17, 17]);
    expect(told).toEqual([1_000, 1_016, 1_033, 5_000, 5_017]);
    expect([plan.drawn, scene.drawn]).toEqual([3, 3]);
    // A new level after a slow frame (LOOP-LOAD; perf-auditor's look at d23b56b6): the times held go, and none spans its start.
    loop.restart();
    frame(5_300, plan);
    frame(5_316, plan);
    expect(timesOf(ring)).toEqual([16]);
  });

  test("a frame that drew asks for the next, which draws nothing and asks for none: a quiet spell adds no time", () => {
    const page = frames();
    const [plan, scene] = [view(), view()];
    const ring = new FrameRing();
    const loop = new FrameLoop(page.window, [plan.draw, scene.draw], ring, () => {});
    plan.changed = true;
    loop.wake();
    page.run(1_000);
    expect(page.asked()).toBe(1);
    page.run(1_016);
    expect([page.asked(), plan.drawn, scene.drawn]).toEqual([0, 1, 0]);
    // A quiet spell runs no frame at all, as on the page; four seconds later one change, and its frame starts afresh.
    scene.changed = true;
    loop.wake();
    page.run(5_000);
    page.run(5_016);
    expect([ring.count, page.asked(), scene.drawn]).toEqual([0, 0, 1]);
  });

  test("the count of frames every view drew in: only the frames where both drew", () => {
    const page = frames();
    const [plan, scene] = [view(), view()];
    const loop = new FrameLoop(page.window, [plan.draw, scene.draw], new FrameRing(), () => {});
    expect(loop.everyDrew).toBe(0);
    [[plan], [scene], [plan, scene], [], [plan, scene]].forEach((views, at) => {
      for (const changed of views) changed.changed = true;
      loop.wake();
      page.run(at * 16);
    });
    expect(loop.everyDrew).toBe(2);
  });

  test("while measuring, each view draws in every frame, and the loop asks for the next frame itself", () => {
    const page = frames();
    const [plan, scene] = [view(), view()];
    const ring = new FrameRing();
    const loop = new FrameLoop(page.window, [plan.draw, scene.draw], ring, () => {});
    loop.always();
    loop.wake();
    expect(page.asked()).toBe(1);
    for (let at = 0; at < 5; at += 1) {
      page.run(at * 20);
      expect(page.asked()).toBe(1);
    }
    expect([plan.drawn, scene.drawn, loop.everyDrew]).toEqual([5, 5, 5]);
    expect(plan.asked).toEqual([true, true, true, true, true]);
    expect(timesOf(ring)).toEqual([20, 20, 20, 20]);
  });
});
