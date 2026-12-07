import { expect, test } from "vitest";
import { EVENT, PLACE, REFUSED } from "./codes.ts";
import { EVENTS_MAX, isPageToWorker, isWorkerToPage, type SceneMap, type SceneView, STARTING, words } from "./view.ts";

const MAP: SceneMap = {
  kind: "map",
  places: Object.values(PLACE).map((place) => ({ x: place * 100, y: -place })),
  points: [{ x: 5, y: 6 }],
  buildings: 3,
  buildingMax: 1000,
  repairBotPrice: 300,
  botsPerBuilding: 2,
};
const VIEW: SceneView = {
  kind: "view",
  tick: 1,
  wallet: 300,
  place: PLACE.YARD,
  holding: false,
  lastAsk: "none",
  holdProgress: 0,
  nextPrice: 1000,
  mapFull: false,
  refusal: REFUSED.NONE,
  harvesters: [{ x: 1, y: -2, free: true }],
  buildings: [{ health: 1000, bots: 0 }],
  events: [{ kind: EVENT.SILO, credits: 5 }],
};

/** `base` with field `key` set to `value`, or taken out when `value` is the string "(none)". */
function edited(base: object, key: string, value: unknown): object {
  const copy: Record<string, unknown> = { ...base };
  if (value === "(none)") delete copy[key];
  else copy[key] = value;
  return copy;
}

const label = (data: unknown) => JSON.stringify(data) ?? String(data);

test("the page reads the Worker's four shapes, exactly and in range, and nothing else", () => {
  const read = [
    MAP,
    VIEW,
    { kind: "failure", reason: "" },
    { kind: "stopped", reason: "the step threw" },
    edited(VIEW, "nextPrice", 2 ** 32 - 1),
    edited(VIEW, "holdProgress", 1000),
    edited(VIEW, "events", Array.from({ length: EVENTS_MAX }, () => ({ kind: EVENT.RUN, credits: 500 }))),
    edited(MAP, "points", [{ x: -(2 ** 31), y: 2 ** 31 - 1 }]),
  ];
  for (const data of read) expect(isWorkerToPage(data), label(data)).toBe(true);
  const refused = [
    null,
    undefined,
    1,
    "view",
    [],
    {},
    { kind: "other", reason: "x" },
    { kind: "failure", reason: 3 },
    { kind: "stopped", reason: "x", extra: 1 },
    edited(VIEW, "events", "(none)"),
    edited(VIEW, "extra", 1),
    edited(VIEW, "tick", "1"),
    edited(VIEW, "tick", 1.5),
    edited(VIEW, "wallet", Number.NaN),
    edited(VIEW, "wallet", -1),
    edited(VIEW, "wallet", 2 ** 32),
    edited(VIEW, "place", 6),
    edited(VIEW, "place", 1.5),
    edited(VIEW, "holding", "true"),
    edited(VIEW, "lastAsk", "stand"),
    edited(VIEW, "holdProgress", 1001),
    edited(VIEW, "nextPrice", 2 ** 32),
    edited(VIEW, "mapFull", 0),
    edited(VIEW, "refusal", 5),
    edited(VIEW, "harvesters", [{ x: 1, y: 2, free: true, extra: 0 }]),
    edited(VIEW, "harvesters", [{ x: 2 ** 31, y: 2, free: true }]),
    edited(VIEW, "harvesters", [{ x: 1, y: -(2 ** 31) - 1, free: true }]),
    edited(VIEW, "harvesters", [{ x: 1, y: 2, free: 1 }]),
    edited(VIEW, "buildings", [{ health: 1000, bots: 256 }]),
    edited(VIEW, "buildings", [{ health: -1, bots: 0 }]),
    edited(VIEW, "events", [{ kind: EVENT.OTHER, credits: 0 }]),
    edited(VIEW, "events", [{ kind: EVENT.RUN, credits: -1 }]),
    edited(VIEW, "events", Array.from({ length: EVENTS_MAX + 1 }, () => ({ kind: EVENT.RUN, credits: 500 }))),
    edited(MAP, "places", MAP.places.slice(1)),
    edited(MAP, "places", [...MAP.places, { x: 0, y: 0 }]),
    edited(MAP, "points", [{ x: 0 }]),
    edited(MAP, "buildings", 256),
    edited(MAP, "buildingMax", "1000"),
    edited(MAP, "repairBotPrice", -1),
    edited(MAP, "botsPerBuilding", 256),
  ];
  for (const data of refused) expect(isWorkerToPage(data), label(data)).toBe(false);
});

test("a command is read exactly and in range before it reaches the glue, which would narrow a raw number", () => {
  const read = [
    ...Object.values(PLACE).map((place) => ({ kind: "stand", place })),
    { kind: "buy" },
    { kind: "hold", on: true },
    { kind: "hold", on: false },
    // A building is any whole number below 2^31 here: the host holds it below the map's count (bridge-host.test.ts).
    ...[0, 2, 256, 257, 2 ** 31 - 1].map((building) => ({ kind: "damage", building })),
  ];
  for (const data of read) expect(isPageToWorker(data), label(data)).toBe(true);
  const wall = [256, 257, 2 ** 32 + 1, Number.NaN, -1, 1.5, "1", null];
  const refused = [
    null,
    "buy",
    {},
    { kind: "step" },
    { kind: "buy", extra: 1 },
    { kind: "stand" },
    { kind: "stand", place: 6 },
    ...wall.map((place) => ({ kind: "stand", place })),
    { kind: "hold", on: 1 },
    { kind: "hold" },
    ...[2 ** 31, ...wall.slice(2)].map((building) => ({ kind: "damage", building })),
    { kind: "damage", building: 0, amount: 1 },
  ];
  for (const data of refused) expect(isPageToWorker(data), label(data)).toBe(false);
});

test("the status line words each shape: the map is still the start, a view the clock and the wallet", () => {
  expect(words(MAP)).toBe(STARTING);
  expect(words({ ...VIEW, tick: 12, wallet: 303 })).toBe("Tick 12, wallet 303 credits");
  expect(words({ kind: "failure", reason: "the bridge did not load" })).toBe("The rules did not start: the bridge did not load");
  expect(words({ kind: "stopped", reason: "unreachable" })).toBe("The rules stopped: unreachable");
});
