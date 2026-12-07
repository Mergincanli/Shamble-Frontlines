import { expect, test } from "vitest";
import { POST_MS, runHost, ticksPerPost, viewOf } from "./bridge-host.ts";
import { isWorkerToPage, type SceneLike, words, type WorkerToPage } from "./view.ts";

/** A scene of plain numbers that keeps what the host asked of it: each tick adds one credit. */
function fakeScene(tickHz = 30): SceneLike & { steps: number[] } {
  let tick = 1;
  let wallet = 42;
  const steps: number[] = [];
  return {
    steps,
    step(ticks) {
      steps.push(ticks);
      tick += ticks;
      wallet += ticks;
      return ticks;
    },
    tick: () => tick,
    wallet: () => wallet,
    tick_hz: () => tickHz,
  };
}

/** The host run on a scene: what it posted, and the timers it asked for. */
function hosted(make: () => SceneLike): { posted: WorkerToPage[]; timers: { ms: number; run: () => void }[] } {
  const posted: WorkerToPage[] = [];
  const timers: { ms: number; run: () => void }[] = [];
  runHost(make, (message) => posted.push(message), (ms, run) => timers.push({ ms, run }));
  return { posted, timers };
}

test("one post takes the ticks of a tenth of a second at the rules' rate, and never none", () => {
  expect(POST_MS).toBe(100);
  expect([30, 60, 25, 1, 0].map(ticksPerPost)).toEqual([3, 6, 3, 1, 1]);
});

test("the host posts the first view at once, then steps one post's ticks and posts on each timer call", () => {
  const scene = fakeScene();
  const { posted, timers } = hosted(() => scene);
  expect(posted).toEqual([{ kind: "view", tick: 1, wallet: 42 }]);
  expect(timers.map(({ ms }) => ms)).toEqual([POST_MS]);
  timers[0]?.run();
  timers[0]?.run();
  expect(scene.steps).toEqual([3, 3]);
  expect(posted.slice(1)).toEqual([
    { kind: "view", tick: 4, wallet: 45 },
    { kind: "view", tick: 7, wallet: 48 },
  ]);
  // At another rate, another number of ticks per post.
  const fast = fakeScene(60);
  hosted(() => fast).timers[0]?.run();
  expect(fast.steps).toEqual([6]);
  expect(viewOf(fast)).toEqual({ kind: "view", tick: 7, wallet: 48 });
});

test("a scene that does not start is one failure with its reason, and no timer", () => {
  const refused = hosted(() => {
    throw new Error("the rules refuse the scene's map: FirstSpots");
  });
  expect(refused.posted).toEqual([{ kind: "failure", reason: "the rules refuse the scene's map: FirstSpots" }]);
  expect(refused.timers).toEqual([]);
  // A thrown value that is no Error is still one line of words.
  const odd = hosted(() => {
    throw "no";
  });
  expect(odd.posted).toEqual([{ kind: "failure", reason: "no" }]);
});

test("the page reads the Worker's two shapes and nothing else, and words each", () => {
  expect(isWorkerToPage({ kind: "view", tick: 1, wallet: 0 })).toBe(true);
  expect(isWorkerToPage({ kind: "failure", reason: "" })).toBe(true);
  const refused = [
    null,
    undefined,
    1,
    "view",
    [],
    {},
    { kind: "view", tick: "1", wallet: 0 },
    { kind: "view", tick: 1.5, wallet: 0 },
    { kind: "view", tick: 1, wallet: Number.NaN },
    { kind: "view", tick: 1 },
    { kind: "failure", reason: 3 },
    { kind: "other", reason: "x" },
  ];
  for (const data of refused) expect(isWorkerToPage(data), JSON.stringify(data) ?? String(data)).toBe(false);
  expect(words({ kind: "view", tick: 12, wallet: 303 })).toBe("Tick 12, wallet 303 credits");
  expect(words({ kind: "failure", reason: "the bridge did not load" })).toBe("The rules did not start: the bridge did not load");
});
