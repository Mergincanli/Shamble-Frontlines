import { expect, test } from "vitest";
import { damageOf, POST_MS, REFUSAL_MS, runHost, startState, ticksPerPost, viewOf } from "./bridge-host.ts";
import { EVENT, PLACE, REFUSED } from "./codes.ts";
import { EVENTS_MAX, type PageToWorker, type SceneLike, type SceneView, type WorkerToPage } from "./view.ts";

/**
 * A scene of plain numbers that logs what the host asked of it: each tick adds one credit; three buildings of 1,000
 * health, one harvester, two points; its events are what `events` holds (code, credits).
 */
function fakeScene(tickHz = 30) {
  let tick = 1;
  let wallet = 42;
  const log: string[] = [];
  const health = [1000, 1000, 1000];
  const events: [number, number][] = [
    [EVENT.OTHER, 9],
    [EVENT.SILO, 5],
  ];
  return {
    log,
    events,
    step(ticks: number) {
      log.push(`step ${ticks}`);
      tick += ticks;
      wallet += ticks;
      return ticks;
    },
    tick: () => tick,
    wallet: () => wallet,
    tick_hz: () => tickHz,
    stand: (place: number) => void log.push(`stand ${place}`),
    buy_harvester: () => void log.push("buy"),
    hold: (on: boolean) => void log.push(`hold ${on}`),
    damage(building: number, amount: number) {
      log.push(`damage ${building} ${amount}`);
      health[building] = Math.max(0, (health[building] ?? 0) - amount);
    },
    next_price: () => 1000,
    map_full: () => false,
    refusal: () => REFUSED.NONE,
    hold_progress: () => 0,
    repair_bot_price: () => 300,
    bots_per_building: () => 2,
    building_count: () => health.length,
    building_max: () => 1000,
    building_health: (i: number) => health[i] ?? 0,
    building_bots: () => 0,
    harvester_count: () => 1,
    harvester_x: () => 10,
    harvester_y: () => -20,
    harvester_free: () => true,
    event_count: () => events.length,
    event_kind: (i: number) => events[i]?.[0] ?? EVENT.OTHER,
    event_credits: (i: number) => events[i]?.[1] ?? 0,
    place_x: (place: number) => place * 100,
    place_y: (place: number) => -place,
    point_count: () => 2,
    point_x: (i: number) => 500 + i,
    point_y: (i: number) => 600 + i,
  } satisfies SceneLike & { log: string[]; events: [number, number][] };
}

/** The host run on a scene: what it posted, its timers, each stop of a timer, the page's handler, one timer run. */
function hosted(make: () => SceneLike) {
  const posted: WorkerToPage[] = [];
  const timers: { ms: number; run: () => void }[] = [];
  const stops: number[] = [];
  const handle = runHost(
    make,
    (message) => posted.push(message),
    (ms, run) => {
      timers.push({ ms, run });
      return () => stops.push(ms);
    },
  );
  const views = () => posted.filter((message): message is SceneView => message.kind === "view");
  return { posted, timers, stops, handle, run: () => timers[0]?.run(), last: () => views().at(-1) };
}

const WHOLE = { health: 1000, bots: 0 };

test("one post takes the ticks of a tenth of a second at the rules' rate, and never none", () => {
  expect(POST_MS).toBe(100);
  expect([30, 60, 25, 1, 0].map(ticksPerPost)).toEqual([3, 6, 3, 1, 1]);
});

test("the host posts the map, then the first view at once; each timer call steps one post's ticks and posts a view", () => {
  const scene = fakeScene();
  const { posted, timers, run } = hosted(() => scene);
  expect(posted).toEqual([
    {
      kind: "map",
      places: [0, 1, 2, 3, 4, 5].map((place) => ({ x: place * 100, y: -place })),
      points: [
        { x: 500, y: 600 },
        { x: 501, y: 601 },
      ],
      buildings: 3,
      buildingMax: 1000,
      repairBotPrice: 300,
      botsPerBuilding: 2,
    },
    {
      kind: "view",
      tick: 1,
      wallet: 42,
      place: PLACE.YARD,
      holding: false,
      lastAsk: "none",
      holdProgress: 0,
      nextPrice: 1000,
      mapFull: false,
      refusal: REFUSED.NONE,
      harvesters: [{ x: 10, y: -20, free: true }],
      buildings: [WHOLE, WHOLE, WHOLE],
      events: [{ kind: EVENT.SILO, credits: 5 }],
    },
  ]);
  expect(timers.map(({ ms }) => ms)).toEqual([POST_MS]);
  run();
  run();
  expect(scene.log).toEqual(["step 3", "step 3"]);
  expect(posted.slice(2).map((message) => message.kind === "view" && [message.tick, message.wallet])).toEqual([
    [4, 45],
    [7, 48],
  ]);
  // At another rate, another number of ticks per post.
  const fast = fakeScene(60);
  hosted(() => fast).run();
  expect(fast.log).toEqual(["step 6"]);
});

test("a view carries the step's events but the ones the scene does not show, at most EVENTS_MAX", () => {
  const scene = fakeScene();
  const runs = Array.from({ length: EVENTS_MAX + 8 }, (_, i): [number, number] => [EVENT.RUN, i + 2]);
  scene.events.splice(0, scene.events.length, [EVENT.OTHER, 0], [EVENT.OTHER, 1], ...runs);
  expect(viewOf(scene, startState()).events).toEqual(runs.slice(0, EVENTS_MAX).map(([kind, credits]) => ({ kind, credits })));
});

test("each command reaches its member and the host's record, a building past the count does nothing, and no command posts a view", () => {
  const scene = fakeScene();
  const { posted, handle, run, last } = hosted(() => scene);
  handle({ kind: "buy" });
  // The key down away from a core: no hold the rules could refuse.
  handle({ kind: "hold", on: true });
  expect(posted).toHaveLength(2);
  run();
  expect(last()).toMatchObject({ place: PLACE.YARD, holding: true, lastAsk: "buy" });
  // A stand at a core with the key down is a hold there.
  handle({ kind: "stand", place: PLACE.CORE_1 });
  run();
  expect(last()).toMatchObject({ place: PLACE.CORE_1, holding: true, lastAsk: "hold" });
  handle({ kind: "hold", on: false });
  handle({ kind: "buy" });
  handle({ kind: "stand", place: PLACE.CORE_2 });
  run();
  expect(last()).toMatchObject({ place: PLACE.CORE_2, holding: false, lastAsk: "buy" });
  handle({ kind: "hold", on: true });
  handle({ kind: "damage", building: 2 });
  for (const building of [3, 256, 257]) handle({ kind: "damage", building });
  expect(posted).toHaveLength(5);
  run();
  expect(last()).toMatchObject({ holding: true, lastAsk: "hold", buildings: [WHOLE, WHOLE, { health: 750, bots: 0 }] });
  expect(scene.log).toEqual(["buy", "hold true", "step 3", "stand 4", "step 3", "hold false", "buy", "stand 5", "step 3", "hold true", "damage 2 250", "step 3"]);
});

/** The host on a fake scene at `tickHz`, and `runs(n, ask)`: n timer calls, each view's `lastAsk` then `ask`. */
function expiring(tickHz = 30) {
  const host = hosted(() => fakeScene(tickHz));
  const runs = (count: number, ask: string, why: string) => {
    for (let i = 1; i <= count; i++) {
      host.run();
      expect(host.last()?.lastAsk, `${why}: run ${i} of ${count}`).toBe(ask);
    }
  };
  return { ...host, runs };
}

test("a buy's words stay REFUSAL_MS of the rules' own ticks and go at the step that reaches it; a new buy starts them again", () => {
  expect(REFUSAL_MS).toBe(3000);
  // At 30 ticks a second a post steps 3 ticks, so the 90 ticks of 3 s take 30 posts; at 25, 3 ticks a post too (2.5
  // rounded), so the 75 ticks take 25: the words count the rules' ticks, not the posts.
  for (const [tickHz, posts] of [
    [30, 30],
    [25, 25],
  ] as const) {
    const { handle, runs } = expiring(tickHz);
    handle({ kind: "buy" });
    runs(posts - 1, "buy", `${tickHz} ticks a second`);
    runs(1, "none", `${tickHz} ticks a second, the step that reaches REFUSAL_MS`);
    handle({ kind: "buy" });
    runs(10, "buy", "a second buy");
    handle({ kind: "buy" });
    runs(posts - 1, "buy", "a third buy, ten posts on: its own time");
    runs(1, "none", "the third buy's time out");
  }
});

test("a buy's words go with E down where no hold runs, and a press or a release there starts no time", () => {
  const { handle, runs } = expiring();
  handle({ kind: "stand", place: PLACE.TERMINAL });
  handle({ kind: "hold", on: true });
  handle({ kind: "buy" });
  runs(29, "buy", "E down at the terminal");
  runs(1, "none", "E down at the terminal, 3 s on");
  handle({ kind: "stand", place: PLACE.YARD });
  handle({ kind: "buy" });
  runs(10, "buy", "E down in the yard");
  handle({ kind: "hold", on: false });
  runs(10, "buy", "E let go in the yard");
  handle({ kind: "hold", on: true });
  runs(9, "buy", "E down again in the yard");
  runs(1, "none", "3 s after the buy, the presses counting nothing");
});

test("a hold's words stand while that hold runs and go REFUSAL_MS after it ends, by a release or by a stand off its core", () => {
  const { handle, runs } = expiring();
  handle({ kind: "stand", place: PLACE.CORE_0 });
  handle({ kind: "hold", on: true });
  runs(100, "hold", "E held at building 1's core");
  // Off the core with E still down: the hold ends at the rules on the first tick without it.
  handle({ kind: "stand", place: PLACE.YARD });
  runs(29, "hold", "E down in the yard after the hold");
  runs(1, "none", "3 s after the stand off the core");
  // At another core with E still down: a new hold, a new ask.
  handle({ kind: "stand", place: PLACE.CORE_1 });
  runs(50, "hold", "E held at building 2's core");
  handle({ kind: "hold", on: false });
  runs(29, "hold", "E let go at building 2's core");
  runs(1, "none", "3 s after the release");
});

test("a hold is the viewer's ask only from the step that sends it: E pressed and let go at a core between two steps leaves a buy's words", () => {
  const { handle, runs, last } = expiring();
  handle({ kind: "buy" });
  runs(1, "buy", "a buy");
  handle({ kind: "stand", place: PLACE.CORE_0 });
  runs(1, "buy", "a stand at a core without E");
  handle({ kind: "hold", on: true });
  handle({ kind: "hold", on: false });
  runs(1, "buy", "a tap of E between two steps, which the rules never hear");
  expect(last()).toMatchObject({ place: PLACE.CORE_0, holding: false });
  // Let go and pressed again between two steps, a running hold is the same hold: its words keep standing.
  handle({ kind: "hold", on: true });
  runs(5, "hold", "E held at the core");
  handle({ kind: "hold", on: false });
  handle({ kind: "hold", on: true });
  runs(40, "hold", "the same hold, E let go and pressed again between two steps");
});

test("anything but a command is ignored, a raw number the glue would narrow above all", () => {
  const scene = fakeScene();
  const { posted, handle } = hosted(() => scene);
  for (const data of [null, "buy", { kind: "stand", place: 257 }, { kind: "damage", building: 2 ** 32 + 1 }, { kind: "damage", building: -1 }, { kind: "buy", extra: 1 }]) {
    handle(data);
  }
  expect([scene.log, posted.length]).toEqual([[], 2]);
});

test("the damage lever takes a quarter of a building's full health, rounded up", () => {
  expect([1000, 1001, 4, 3, 1, 0].map(damageOf)).toEqual([250, 251, 1, 1, 1, 0]);
});

test("a scene that does not start is one failure with its reason, no timer, and its commands ignored", () => {
  const refused = hosted(() => {
    throw new Error("the rules refuse the scene's map: FirstSpots");
  });
  refused.handle({ kind: "buy" });
  expect(refused.posted).toEqual([{ kind: "failure", reason: "the rules refuse the scene's map: FirstSpots" }]);
  expect(refused.timers).toEqual([]);
  // A thrown value that is no Error is still one line of words.
  const odd = hosted(() => {
    throw "no";
  });
  expect(odd.posted).toEqual([{ kind: "failure", reason: "no" }]);
});

test("a throw from any member of the scene: the host never throws; at the start one failure and no timer, later one stopped, the timer stopped, every later message ignored", () => {
  const commands: PageToWorker[] = [{ kind: "stand", place: PLACE.CORE_0 }, { kind: "hold", on: true }, { kind: "buy" }, { kind: "damage", building: 0 }];
  // What the scene logs before the member throws: nothing for one called at the start or at the step, and for one
  // called by a command, the step and the commands before it. Nothing after.
  const logged: Record<string, string[]> = {
    stand: ["step 3"],
    hold: ["step 3", "stand 3"],
    buy_harvester: ["step 3", "stand 3", "hold true"],
    damage: ["step 3", "stand 3", "hold true", "buy"],
  };
  const members = Object.keys(fakeScene()).filter((name) => name !== "log" && name !== "events");
  expect(members).toHaveLength(30);
  for (const name of members) {
    const scene = Object.assign(fakeScene(), {
      [name]: () => {
        throw new Error(`${name} threw`);
      },
    });
    const host = hosted(() => scene);
    // The timer's stops after each round: it is stopped at the first failure, before it can fire again.
    const stopsByRound: number[] = [];
    for (let round = 0; round < 2; round++) {
      host.run();
      for (const message of commands) host.handle(message);
      stopsByRound.push(host.stops.length);
    }
    const start = host.timers.length === 0;
    const told = host.posted.filter((message) => message.kind === "failure" || message.kind === "stopped");
    expect(told, name).toEqual([{ kind: start ? "failure" : "stopped", reason: `${name} threw` }]);
    expect(host.posted.at(-1), name).toEqual(told[0]);
    expect([start, ...stopsByRound], name).toEqual(name === "step" || name in logged ? [false, 1, 1] : [true, 0, 0]);
    expect(scene.log, name).toEqual(logged[name] ?? []);
  }
});
