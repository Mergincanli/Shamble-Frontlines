import { BLOCK_BYTES } from "@shamble/types";
import { expect, test } from "vitest";
import {
  ADS_CAMERAS,
  CAMERA_NUMBERS,
  CAMERA_VERSION,
  CONTENT_URL,
  type ContentLink,
  contentInHand,
  fetchContent,
  LOCAL_CAMERA,
  MAP_VERSION,
  type MessageLink,
  MOVEMENT_NUMBERS,
  MOVEMENT_VERSION,
  NO_CAMERA,
  NOT_A_BUNDLE,
  NOT_THE_CAMERA,
  NOT_THE_MAP,
  NOT_THE_MOVEMENT,
  NOT_THE_WEAPON,
  OLD_CAMERA,
  type Outcome,
  PageContent,
  type ReadContent,
  readBundle,
  readCamera,
  readContent,
  readMap,
  readMovement,
  readWeapon,
  takeWorkerError,
  takeWorkerMessage,
  WEAPON_FORMAT,
  WEAPON_NUMBERS,
  WEAPON_VERSION,
} from "./content.ts";
import { WorkerLink } from "./worker-link.ts";

/** A bundle's text as the loader writes one: its files in path order, each file's own text inside as a string. */
const BUNDLE_TEXT = `${JSON.stringify(
  {
    files: [
      { path: "maps/test-scene.json", text: '{\n  "format": "shamble-map",\n  "id": "test-scene"\n}\n' },
      { path: "movement/soldier.json", text: '{\n  "format": "shamble-movement",\n  "id": "soldier"\n}\n' },
    ],
    format: "shamble-content-bundle",
    version: 1,
  },
  null,
  2,
)}\n`;
const encode = (text: string): Uint8Array<ArrayBuffer> => new TextEncoder().encode(text);

/** A fetch that answers every call with `answer` and counts the addresses it was asked for. */
function fetcher(answer: () => Promise<Response>) {
  const asked: string[] = [];
  return { asked, fetchOnce: (url: string): Promise<Response> => (asked.push(url), answer()) };
}

test("one fetch of the bundle beside the page; the copy kept is the bytes fetched, still whole after the transfer", async () => {
  const { asked, fetchOnce } = fetcher(() => Promise.resolve(new Response(encode(BUNDLE_TEXT))));
  const fetched = await fetchContent(fetchOnce);
  expect(asked).toEqual([CONTENT_URL]);
  expect(CONTENT_URL).toBe("./content.json");
  if (!fetched.ok) throw new Error(fetched.problem);
  const sent = new Uint8Array(fetched.value.bundle.slice(0));
  expect(sent).toEqual(encode(BUNDLE_TEXT));
  // The transfer to the Worker empties the page's buffer; the kept copy is its own.
  structuredClone(fetched.value.bundle, { transfer: [fetched.value.bundle] });
  expect(fetched.value.bundle.byteLength).toBe(0);
  expect(fetched.value.kept).toEqual(sent);
});

test("what the page says of a failed fetch is fixed text, with at most the status number: never what the server or an error said", async () => {
  const marked = '<img src=x onerror="alert(1)">';
  const cases: [() => Promise<Response>, string][] = [
    [() => Promise.resolve(new Response(marked, { status: 404, statusText: marked })), "the content could not be fetched: the server answered 404"],
    [() => Promise.resolve(new Response(marked, { status: 500 })), "the content could not be fetched: the server answered 500"],
    [() => Promise.reject(new TypeError(marked)), "the content could not be fetched"],
    [() => Promise.resolve(new Response(new Uint8Array(0))), "the content is empty or more than the 8388608 bytes the game's loader takes"],
    [() => Promise.resolve(new Response(new Uint8Array(8 * 1024 * 1024 + 1))), "the content is empty or more than the 8388608 bytes the game's loader takes"],
  ];
  for (const [answer, said] of cases) {
    const { asked, fetchOnce } = fetcher(answer);
    const fetched = await fetchContent(fetchOnce);
    expect(fetched).toEqual({ ok: false, problem: said });
    expect(asked).toHaveLength(1);
  }
  // A bundle at the loader's cap is fetched (what it holds is the loader's to judge).
  expect((await fetchContent(fetcher(() => Promise.resolve(new Response(new Uint8Array(8 * 1024 * 1024)))).fetchOnce)).ok).toBe(true);
});

test("a bundle in hand meets the fetch's one size rule, in the same words, and its kept copy outlives the transfer (L2)", () => {
  const said = "the content is empty or more than the 8388608 bytes the game's loader takes";
  expect(contentInHand(new ArrayBuffer(0))).toEqual({ ok: false, problem: said });
  expect(contentInHand(new ArrayBuffer(8 * 1024 * 1024 + 1))).toEqual({ ok: false, problem: said });
  // At the loader's cap it is taken, as a fetched bundle is (what it holds is the loader's to judge).
  expect(contentInHand(new ArrayBuffer(8 * 1024 * 1024)).ok).toBe(true);
  const bundle = encode(BUNDLE_TEXT).buffer;
  const inHand = contentInHand(bundle);
  if (!inHand.ok) throw new Error(inHand.problem);
  // The very buffer goes on to the Worker; the copy is the page's own, still whole once the buffer is transferred.
  expect(inHand.value.bundle).toBe(bundle);
  structuredClone(inHand.value.bundle, { transfer: [inHand.value.bundle] });
  expect(inHand.value.bundle.byteLength).toBe(0);
  expect(inHand.value.kept).toEqual(encode(BUNDLE_TEXT));
});

test("the page reads a bundle the loader took as its files by path, from own fields only", () => {
  const read = readBundle(encode(BUNDLE_TEXT));
  if (!read.ok) throw new Error(read.problem);
  expect([...read.value]).toEqual([
    ["maps/test-scene.json", '{\n  "format": "shamble-map",\n  "id": "test-scene"\n}\n'],
    ["movement/soldier.json", '{\n  "format": "shamble-movement",\n  "id": "soldier"\n}\n'],
  ]);
  // A key named `__proto__` is an own field like any other after JSON.parse: it reaches no prototype and is not read.
  const withProto = BUNDLE_TEXT.replace('"files": [', '"__proto__": { "files": 7 },\n  "files": [');
  expect(readBundle(encode(withProto)).ok).toBe(true);
  expect(({} as Record<string, unknown>)["files"]).toBeUndefined();
});

test("what the page cannot read as a bundle is said in fixed words, and nothing of it is kept", () => {
  const faults = [
    "not json at all: <img src=x>",
    '"a bundle"',
    "[]",
    BUNDLE_TEXT.replace('"shamble-content-bundle"', '"shamble-map"'),
    BUNDLE_TEXT.replace('"version": 1', '"version": 2'),
    BUNDLE_TEXT.replace('"version": 1', '"version": "1"'),
    '{"files": {}, "format": "shamble-content-bundle", "version": 1}',
    '{"files": ["maps/test-scene.json"], "format": "shamble-content-bundle", "version": 1}',
    BUNDLE_TEXT.replace('"path": "movement/soldier.json"', '"path": "maps/test-scene.json"'),
    BUNDLE_TEXT.replace('"text": "{\\n  \\"format\\": \\"shamble-map\\"', '"text": 7, "x": "{\\n  \\"format\\": \\"shamble-map\\"'),
  ];
  for (const text of faults) expect(readBundle(encode(text)), text).toEqual({ ok: false, problem: NOT_A_BUNDLE });
  // Bytes that are no UTF-8 at all.
  expect(readBundle(new Uint8Array([0xff, 0xfe]))).toEqual({ ok: false, problem: NOT_A_BUNDLE });
  // The fixed sentence quotes nothing it read.
  expect(NOT_A_BUNDLE).not.toMatch(/[<>"{}]/);
});

/** A whole map document, as a map file holds one: every object kind, a ramp, a patch of ground. */
const MAP = {
  bounds: { max: [10, 5, 10], min: [-10, 0, -10] },
  format: "shamble-map",
  id: "test-scene",
  regions: [{ id: "lot", kind: "street", max: [10, 10], min: [-10, -10] }],
  shapes: [
    { id: "crate", max: [1, 1, 1], min: [0, 0, 0], type: "box" },
    { id: "slope", max: [4, 1, 2], min: [2, 0, 0], rises_toward: "+x", type: "ramp" },
  ],
  spawns: [{ at: [0, 0, -5], facing_deg: 90, id: "one" }],
  version: 1,
};
/** What `readMap` gives for `MAP`: the document less its `format` and `version`. */
const READ_MAP = { id: MAP.id, bounds: MAP.bounds, spawns: MAP.spawns, shapes: MAP.shapes, regions: MAP.regions };
/** A copy of `MAP`'s tree, to change one thing in. */
const tree = (): Record<string, unknown> => JSON.parse(JSON.stringify(MAP)) as Record<string, unknown>;
/** A whole movement table with made-up values (no value of the game rests on these): each field its own number. */
const MOVEMENT: Record<string, unknown> = {
  format: "shamble-movement",
  id: "soldier",
  version: 7,
  ...Object.fromEntries(MOVEMENT_NUMBERS.map((key, at) => [key, 1 + at / 8])),
};
const MOVEMENT_TEXT = `${JSON.stringify(MOVEMENT, null, 2)}\n`;
const MOVEMENT_FILE = { path: "movement/soldier.json", text: MOVEMENT_TEXT };
/** The soldier's height in `MOVEMENT`: what the picture is handed. */
const BODY_HEIGHT_M = 1 + MOVEMENT_NUMBERS.indexOf("body_height_m") / 8;
const DUMMY_HEALTH = 1 + MOVEMENT_NUMBERS.indexOf("dummy_health") / 8;
/** A whole weapon table with made-up values; its range is no number 32 bits hold exactly. */
const WEAPON = {
  format: "shamble-weapon",
  id: "smg",
  version: 4,
  fire_interval_s: 0.09,
  spread_rest_rad: 0.05,
  spread_rest_ads_rad: 0.02,
  range_m: 40.3,
  sprint_to_fire_delay_s: 0.2,
  click_kept_within_s: 0.1,
  damage: 12,
  falloff_start_m: 10,
  falloff_end_m: 30,
  falloff_min_share: 0.3,
  recoil_view_kick: 2.5,
  magazine: 60,
  reload_time_s: 1.5,
  active_reload_window_start_pct: 50,
  active_reload_window_width_pct: 15,
};
/**
 * The gun's height, the close aim and the hit cylinder (its radius, height and a level shot's grace) in `MOVEMENT`,
 * and no gun (no weapon table): what the sights' line is handed.
 */
const made = (name: (typeof MOVEMENT_NUMBERS)[number]): number => 1 + MOVEMENT_NUMBERS.indexOf(name) / 8;
const SIGHTS = {
  gunHeightM: made("gun_height_m"),
  closeAimM: made("aim_dead_zone_m"),
  rangesM: [],
  hitSizeM: [made("hit_cylinder_radius_m"), made("hit_cylinder_height_m"), made("level_shot_height_grace_m")],
};
/** A whole bundle the loader would take, from its files in path order. */
const bundleOf = (files: readonly { path: string; text: string }[]): string =>
  `${JSON.stringify({ files, format: "shamble-content-bundle", version: 1 }, null, 2)}\n`;
/** A whole camera table with made-up values, as a camera file holds one (no value of the game rests on these). */
const CAMERA = {
  ads_camera: "pitch",
  ads_camera_ease_per_s: 8,
  ads_dead_zone_scale: 0.6,
  ads_flatten_floor_deg: 15,
  ads_slide_reach_m: 7.5,
  ads_view_margin: 0.85,
  angle_override_deg: "auto",
  camera_follow_rate_per_s: 6,
  camera_shift_back_m: 1.5,
  camera_shift_forward_m: 2,
  camera_shift_side_m: 1,
  camera_turn_rad_per_px: 0.004,
  dead_zone_x: 0.5,
  dead_zone_y: 0.4,
  distance_m: 30,
  edge_push_rate_per_s: 4,
  format: "shamble-camera",
  height_m: 20,
  id: "follow",
  lens_vertical_fov_deg: 20,
  look_ahead_base_m: 5,
  look_ahead_gain: 0.5,
  look_ahead_max_m: 12,
  look_ahead_min_m: 1,
  look_back_range_m: 6,
  look_follow_rate_per_s: 12,
  look_forward_range_m: 10,
  look_height_m: 1.25,
  look_side_max_m: 3,
  presets: [
    { ads_camera: "pan", ads_slide_reach_m: 16, distance_m: 16, height_m: 24, id: "near", lens_vertical_fov_deg: 52, turn_deg: 0 },
    { ads_camera: "off", ads_slide_reach_m: 11.5, distance_m: 65.5, height_m: 41.5, id: "far-off", lens_vertical_fov_deg: 12, turn_deg: 45 },
  ],
  turn_deg: 30,
  turn_follow_rate_per_s: 9,
  version: 3,
};
/** What `readCamera` gives for `CAMERA`: the table less its `format` and `version`. */
const { format: _format, version: _version, ...READ_CAMERA } = CAMERA;
const CAMERA_FILE = { path: "camera/follow.json", text: `${JSON.stringify(CAMERA, null, 2)}\n` };
const FULL_BUNDLE = bundleOf([
  CAMERA_FILE,
  { path: "maps/test-scene.json", text: `${JSON.stringify(MAP, null, 2)}\n` },
  MOVEMENT_FILE,
]);

/** The link with a stand-in Worker, a count of the page's readings of its copy, and what the content delivered. */
function started(answer: () => Promise<Response> = () => Promise.resolve(new Response(encode(FULL_BUNDLE)))) {
  const sent: unknown[] = [];
  const link = new WorkerLink({ postMessage: (message) => sent.push(message), terminate: () => undefined }, () => 0);
  const readings: Outcome<ReadContent>[] = [];
  const delivered: ReadContent[] = [];
  const content = new PageContent(
    (read) => delivered.push(read),
    (kept) => {
      const read = readContent(kept);
      readings.push(read);
      return read;
    },
  );
  const { asked, fetchOnce } = fetcher(answer);
  return { link, sent, readings, delivered, content, asked, fetchOnce };
}

test("a Worker that answers error: the copy is never read, and the bundle was fetched once", async () => {
  const { link, sent, readings, delivered, content, asked, fetchOnce } = started();
  const fetched = await fetchContent(fetchOnce);
  if (!fetched.ok) throw new Error(fetched.problem);
  content.start(fetched.value, link, 0);
  expect(sent).toHaveLength(1);
  expect(link.onMessage({ type: "error", message: "the content is refused: a key that is not a field of this kind" })).not.toBe("");
  expect(content.afterMessage(link)).toBe("");
  // A ready that comes after the end is ignored by the link, and the copy is gone.
  link.onMessage({ type: "ready", blockBytes: BLOCK_BYTES, tickHz: 30 });
  expect(content.afterMessage(link)).toBe("");
  expect([readings, delivered, asked]).toEqual([[], [], [CONTENT_URL]]);
});

// The advisor agent's condition of 29 November: the page copies none of the loader's ranges, so a camera table
// outside them must never reach the picture. It cannot: the page reads its copy only after the Worker's `ready`,
// which the loader gives for a bundle it took whole, and the copy is the bytes the Worker was sent.
test("a camera table the loader refuses never reaches the picture: the page reads only the bytes the loader took", async () => {
  const mapFile = { path: "maps/test-scene.json", text: `${JSON.stringify(MAP, null, 2)}\n` };
  const low = { path: "camera/follow.json", text: `${JSON.stringify({ ...CAMERA, height_m: 1 }, null, 2)}\n` };
  const bundle = bundleOf([low, mapFile, MOVEMENT_FILE]);
  // The page's own reader would take this table (a height of 1 m is a number): the loader's range is what refuses it.
  expect(readContent(encode(bundle)).ok).toBe(true);
  const { link, sent, readings, delivered, content, fetchOnce } = started(() => Promise.resolve(new Response(encode(bundle))));
  const fetched = await fetchContent(fetchOnce);
  if (!fetched.ok) throw new Error(fetched.problem);
  const kept = fetched.value.kept;
  content.start(fetched.value, link, 0);
  // The Worker was sent the fetched bytes, and the page's copy is those bytes.
  const posted = sent[0] as { bundle: ArrayBuffer };
  expect(new Uint8Array(posted.bundle)).toEqual(kept);
  expect(kept).toEqual(encode(bundle));
  // The loader refuses (its own sentence for the range): the Worker answers `error`, never `ready`.
  expect(link.onMessage({ type: "error", message: "the content is refused: the number 1 is outside its range, in camera/follow.json, line 19 column 15, at height_m" })).not.toBe("");
  expect(content.afterMessage(link)).toBe("");
  expect([readings, delivered, content.holding]).toEqual([[], [], false]);
});

test("a Worker that answers ready: the copy is read once and delivered once, the map field by field and the files by path", async () => {
  const { link, readings, delivered, content, fetchOnce } = started();
  const fetched = await fetchContent(fetchOnce);
  if (!fetched.ok) throw new Error(fetched.problem);
  content.start(fetched.value, link, 0);
  // Before the answer, nothing is read.
  expect(content.afterMessage(link)).toBe("");
  expect(readings).toHaveLength(0);
  expect(link.onMessage({ type: "ready", blockBytes: BLOCK_BYTES, tickHz: 30 })).toBe("");
  expect(content.afterMessage(link)).toBe("");
  expect(content.afterMessage(link)).toBe("");
  expect([readings.length, delivered.length]).toEqual([1, 1]);
  expect(delivered[0]).toStrictEqual({
    picture: { map: READ_MAP, camera: READ_CAMERA, bodyHeightM: BODY_HEIGHT_M, dummyHealth: DUMMY_HEALTH },
    sights: SIGHTS,
    guns: [],
    files: [
      { path: "camera/follow.json", format: "shamble-camera", version: 3 },
      { path: "maps/test-scene.json", format: "shamble-map", version: 1 },
      { path: "movement/soldier.json", format: "shamble-movement", version: 7 },
    ],
  });
});

test("a bundle the page cannot read after the loader took it ends the match in fixed words", async () => {
  const { link, content, fetchOnce } = started(() => Promise.resolve(new Response(encode('{"files": [], "format": "x", "version": 1}'))));
  const fetched = await fetchContent(fetchOnce);
  if (!fetched.ok) throw new Error(fetched.problem);
  content.start(fetched.value, link, 0);
  link.onMessage({ type: "ready", blockBytes: BLOCK_BYTES, tickHz: 30 });
  expect(content.afterMessage(link)).toBe(NOT_A_BUNDLE);
});

/** The page's own handling of the Worker (boot.ts calls the same two functions), on a link and its copy. */
async function wired() {
  const { link, readings, delivered, content, fetchOnce } = started();
  const fetched = await fetchContent(fetchOnce);
  if (!fetched.ok) throw new Error(fetched.problem);
  content.start(fetched.value, link, 0);
  return { link, readings, delivered, content };
}

test("however the match ends before the Worker's ready, the page lets its copy of the bundle go (engine-architect's round of 2026-11-27)", async () => {
  // The loader refused: the Worker's error message ends the match, and the copy goes with it, never read.
  const refused = await wired();
  expect(refused.content.holding).toBe(true);
  const said = "the content is refused: a key that is not a field of this kind";
  expect(takeWorkerMessage(refused.link, refused.content, { data: { type: "error", message: said } })).toBe(said);
  // Never read, so not refused by the page: the readout says nothing was read (step S's review, EA-5).
  expect([refused.content.holding, refused.readings.length, refused.delivered.length, refused.content.refused]).toEqual([false, 0, 0, false]);
  // The Worker's own error event (a script that did not load): the same.
  const failed = await wired();
  expect(takeWorkerError(failed.link, failed.content, undefined)).toBe("the Worker failed");
  expect([failed.content.holding, failed.readings.length, failed.delivered.length, failed.content.refused]).toEqual([false, 0, 0, false]);
  // A message the page does not know.
  const unknown = await wired();
  expect(takeWorkerMessage(unknown.link, unknown.content, { data: { type: "surprise" } })).toBe("the Worker sent a message the page does not know");
  expect([unknown.content.holding, unknown.delivered.length, unknown.content.refused]).toEqual([false, 0, false]);
});

test("on the Worker's ready the page reads its copy once and lets it go; a copy that reads as no bundle ends the match", async () => {
  const ready = await wired();
  expect(takeWorkerMessage(ready.link, ready.content, { data: { type: "ready", blockBytes: BLOCK_BYTES, tickHz: 30 } })).toBe("");
  expect([ready.content.holding, ready.readings.length, ready.delivered.length, ready.link.failure]).toEqual([false, 1, 1, ""]);
  // Read and delivered: not refused (step S's review, EA-5: the readout tells the page's own refusal apart).
  expect(ready.content.refused).toBe(false);
  // Later messages read and deliver nothing again.
  takeWorkerMessage(ready.link, ready.content, { data: { type: "ready", blockBytes: BLOCK_BYTES, tickHz: 30 } });
  expect([ready.readings.length, ready.delivered.length]).toEqual([1, 1]);
  // The loader took it, the page cannot read it as a bundle: the page says so, and the match ends.
  const { link, content, fetchOnce } = started(() => Promise.resolve(new Response(encode('{"files": [], "format": "x", "version": 1}'))));
  const fetched = await fetchContent(fetchOnce);
  if (!fetched.ok) throw new Error(fetched.problem);
  content.start(fetched.value, link, 0);
  expect(takeWorkerMessage(link, content, { data: { type: "ready", blockBytes: BLOCK_BYTES, tickHz: 30 } })).toBe(NOT_A_BUNDLE);
  expect([content.holding, link.failure, content.refused]).toEqual([false, NOT_A_BUNDLE, true]);
  // A bundle whose map does not read: the match ends in the map's fixed words, and nothing is delivered.
  const noMap = started(() => Promise.resolve(new Response(encode(bundleOf([{ path: "movement/soldier.json", text: MOVEMENT_TEXT }])))));
  const noMapFetched = await fetchContent(noMap.fetchOnce);
  if (!noMapFetched.ok) throw new Error(noMapFetched.problem);
  noMap.content.start(noMapFetched.value, noMap.link, 0);
  expect(takeWorkerMessage(noMap.link, noMap.content, { data: { type: "ready", blockBytes: BLOCK_BYTES, tickHz: 30 } })).toBe(NOT_THE_MAP);
  expect([noMap.content.holding, noMap.delivered.length, noMap.link.failure, noMap.content.refused]).toEqual([false, 0, NOT_THE_MAP, true]);
});

test("the map reads field by field from own properties into the generated type, every object kind", () => {
  expect(readMap(tree())).toStrictEqual({ ok: true, value: READ_MAP });
  // A tree that `JSON.parse` made: the same.
  expect(readMap(JSON.parse(JSON.stringify(MAP)))).toStrictEqual({ ok: true, value: READ_MAP });
});

test("one key more in any object of the map gives the map's fixed sentence", () => {
  const extra: ((map: Record<string, unknown>) => void)[] = [
    (map) => (map["extra"] = 1),
    (map) => ((map["bounds"] as Record<string, unknown>)["extra"] = 1),
    (map) => ((map["spawns"] as Record<string, unknown>[])[0]!["extra"] = 1),
    (map) => ((map["shapes"] as Record<string, unknown>[])[0]!["extra"] = 1),
    (map) => ((map["shapes"] as Record<string, unknown>[])[1]!["extra"] = 1),
    (map) => ((map["regions"] as Record<string, unknown>[])[0]!["extra"] = 1),
  ];
  for (const add of extra) {
    const map = tree();
    add(map);
    expect(readMap(map)).toEqual({ ok: false, problem: NOT_THE_MAP });
  }
  // And one key less.
  const less = tree();
  delete less["regions"];
  expect(readMap(less)).toEqual({ ok: false, problem: NOT_THE_MAP });
});

test("an own key named __proto__, as JSON.parse makes one, is one key more in any object of the map (step S's review, S-2)", () => {
  // An own field named `__proto__` sets no prototype: a copy through Object.assign would drop it unseen, the key check
  // must not.
  const ownProto = (target: Record<string, unknown>): void => {
    Object.defineProperty(target, "__proto__", { value: { extra: 1 }, enumerable: true, configurable: true, writable: true });
  };
  const at: ((map: Record<string, unknown>) => Record<string, unknown>)[] = [
    (map) => map,
    (map) => map["bounds"] as Record<string, unknown>,
    (map) => (map["spawns"] as Record<string, unknown>[])[0]!,
    (map) => (map["shapes"] as Record<string, unknown>[])[0]!,
    (map) => (map["shapes"] as Record<string, unknown>[])[1]!,
    (map) => (map["regions"] as Record<string, unknown>[])[0]!,
  ];
  for (const pick of at) {
    const map = tree();
    ownProto(pick(map));
    expect(readMap(map)).toEqual({ ok: false, problem: NOT_THE_MAP });
  }
  // From the text, as JSON.parse makes it: the same.
  const parsed: unknown = JSON.parse(`{"__proto__": {"extra": 1}, ${JSON.stringify(MAP).slice(1)}`);
  expect(Object.hasOwn(parsed as object, "__proto__")).toBe(true);
  expect(readMap(parsed)).toEqual({ ok: false, problem: NOT_THE_MAP });
});

test("a member of the wrong kind gives the map's fixed sentence", () => {
  const wrong: ((map: Record<string, unknown>) => void)[] = [
    (map) => (map["id"] = 7),
    (map) => (map["format"] = "shamble-maps"),
    (map) => (map["version"] = 2),
    (map) => ((map["bounds"] as Record<string, unknown>)["min"] = [-10, 0]),
    (map) => ((map["bounds"] as Record<string, unknown>)["max"] = [10, "5", 10]),
    (map) => ((map["bounds"] as Record<string, unknown>)["max"] = [10, Number.POSITIVE_INFINITY, 10]),
    (map) => ((map["spawns"] as Record<string, unknown>[])[0]!["facing_deg"] = "90"),
    (map) => ((map["spawns"] as Record<string, unknown>[])[0]!["id"] = 1),
    (map) => ((map["shapes"] as Record<string, unknown>[])[0]!["type"] = "wedge"),
    (map) => ((map["shapes"] as Record<string, unknown>[])[1]!["rises_toward"] = "up"),
    (map) => ((map["regions"] as Record<string, unknown>[])[0]!["kind"] = "water"),
    (map) => ((map["regions"] as Record<string, unknown>[])[0]!["min"] = [-10, -10, 0]),
    (map) => (map["shapes"] = {}),
    (map) => (map["spawns"] = [7]),
  ];
  for (const change of wrong) {
    const map = tree();
    change(map);
    expect(readMap(map)).toEqual({ ok: false, problem: NOT_THE_MAP });
  }
  // A number out of every range reaches the page as Infinity from `JSON.parse`: refused too.
  const parsed: unknown = JSON.parse(JSON.stringify(MAP).replace('"facing_deg":90', '"facing_deg":1e400'));
  expect(readMap(parsed)).toEqual({ ok: false, problem: NOT_THE_MAP });
  // Not an object at all.
  for (const value of [null, [], "map", 7]) expect(readMap(value)).toEqual({ ok: false, problem: NOT_THE_MAP });
});

test("rises_toward belongs to a ramp alone: a box with it, and a ramp without it, are refused", () => {
  const box = tree();
  (box["shapes"] as Record<string, unknown>[])[0]!["rises_toward"] = "+x";
  expect(readMap(box)).toEqual({ ok: false, problem: NOT_THE_MAP });
  const ramp = tree();
  delete (ramp["shapes"] as Record<string, unknown>[])[1]!["rises_toward"];
  expect(readMap(ramp)).toEqual({ ok: false, problem: NOT_THE_MAP });
});

test("nothing is read through a prototype: a map without its own regions is refused while Object.prototype has some", () => {
  const map = tree();
  delete map["regions"];
  const proto = Object.prototype as Record<string, unknown>;
  try {
    proto["regions"] = [];
    expect(readMap(map)).toEqual({ ok: false, problem: NOT_THE_MAP });
  } finally {
    delete proto["regions"];
  }
});

test("every refusal is one of the two fixed sentences, which quote nothing they read", () => {
  const marked = "<img src=x onerror=alert(1)>";
  const inputs: unknown[] = [{ ...tree(), [marked]: marked }, { ...tree(), id: [marked] }, marked];
  for (const input of inputs) {
    const read = readMap(input);
    expect(read).toEqual({ ok: false, problem: NOT_THE_MAP });
  }
  const bundle = readContent(encode(bundleOf([{ path: `maps/${marked}.json`, text: marked }])));
  expect(bundle).toEqual({ ok: false, problem: NOT_A_BUNDLE });
  for (const sentence of [NOT_A_BUNDLE, NOT_THE_MAP]) expect(sentence).not.toMatch(/[<>"{}]/);
});

test("the bundle's files: each folder's kind, format and version, and the local match's map by its path", () => {
  const mapText = `${JSON.stringify(MAP, null, 2)}\n`;
  // The local map is taken by its path, whatever stands before it.
  const other = `${JSON.stringify({ ...MAP, id: "aaa", bounds: { max: [1, 1, 1], min: [0, 0, 0] } }, null, 2)}\n`;
  const two = readContent(encode(bundleOf([CAMERA_FILE, { path: "maps/aaa.json", text: other }, { path: "maps/test-scene.json", text: mapText }, MOVEMENT_FILE])));
  if (!two.ok) throw new Error(two.problem);
  expect(two.value.picture.map).toStrictEqual(READ_MAP);
  expect(two.value.files.map((file) => file.path)).toEqual(["camera/follow.json", "maps/aaa.json", "maps/test-scene.json", "movement/soldier.json"]);
  // No local map; a folder no kind has; a file whose format is not its folder's; a version newer than the page reads.
  expect(readContent(encode(bundleOf([{ path: "maps/aaa.json", text: other }])))).toEqual({ ok: false, problem: NOT_THE_MAP });
  expect(readContent(encode(bundleOf([{ path: "sounds/test-scene.json", text: mapText }])))).toEqual({ ok: false, problem: NOT_A_BUNDLE });
  expect(readContent(encode(bundleOf([{ path: "movement/test-scene.json", text: mapText }])))).toEqual({ ok: false, problem: NOT_A_BUNDLE });
  const newer = mapText.replace('"version": 1', '"version": 2');
  expect(readContent(encode(bundleOf([{ path: "maps/test-scene.json", text: newer }])))).toEqual({ ok: false, problem: NOT_A_BUNDLE });
  expect(readContent(encode(bundleOf([{ path: "maps/test-scene.json", text: "not json" }])))).toEqual({ ok: false, problem: NOT_A_BUNDLE });
  // A weapon table: the page names it among the files, by its kind and its version, and hands the sights' line its
  // range as the simulation holds it; one of another version, and a file of another kind in the weapons' folder, are
  // refused as every file is.
  const weaponText = `${JSON.stringify(WEAPON, null, 2)}\n`;
  const armed = (text: string) =>
    readContent(encode(bundleOf([CAMERA_FILE, { path: "maps/test-scene.json", text: mapText }, MOVEMENT_FILE, { path: "weapons/smg.json", text }])));
  const withGun = armed(weaponText);
  if (!withGun.ok) throw new Error(withGun.problem);
  expect(withGun.value.files.at(-1)).toEqual({ path: "weapons/smg.json", format: "shamble-weapon", version: 4 });
  expect(withGun.value.sights.rangesM).toEqual([Math.fround(WEAPON.range_m)]);
  expect(withGun.value.sights.rangesM).not.toEqual([WEAPON.range_m]);
  // And the whole table, as read, for the counter, the view's kick and the development gun panel.
  expect(withGun.value.guns.map((value) => ({ ok: true, value }))).toEqual([readWeapon(WEAPON)]);
  expect(armed(weaponText.replace('"version": 4', '"version": 3'))).toEqual({ ok: false, problem: NOT_A_BUNDLE });
  expect(armed(weaponText.replace('"version": 4', '"version": 5'))).toEqual({ ok: false, problem: NOT_A_BUNDLE });
  expect(armed(MOVEMENT_TEXT)).toEqual({ ok: false, problem: NOT_A_BUNDLE });
});

test("the match's weapon table is read field by field, as the movement table is; his guns are ranked by name, and what no match plays is refused", () => {
  expect(readWeapon(WEAPON)).toEqual({ ok: true, value: { id: "smg", ...Object.fromEntries(WEAPON_NUMBERS.map((key) => [key, WEAPON[key]])) } });
  expect(WEAPON_NUMBERS).toHaveLength(15);
  const { range_m: _gone, ...short } = WEAPON;
  // A table of version 3 as it was: without the magazine's four, under its own version.
  const { magazine: _m, reload_time_s: _t, active_reload_window_start_pct: _s, active_reload_window_width_pct: _w, ...third } = WEAPON;
  const faults: unknown[] = [short, third, { ...third, version: 3 }, { ...WEAPON, kick: 2 }, { ...WEAPON, range_m: "55" }, { ...WEAPON, damage: Number.NaN }, { ...WEAPON, id: 7 }, { ...WEAPON, version: 3 }, { ...WEAPON, version: 5 }, [WEAPON], null];
  for (const fault of faults) expect(readWeapon(fault), JSON.stringify(fault)).toEqual({ ok: false, problem: NOT_THE_WEAPON });
  const mapFile = { path: "maps/test-scene.json", text: `${JSON.stringify(MAP, null, 2)}\n` };
  const gun = (id: string, range: number) => ({ path: `weapons/${id}.json`, text: `${JSON.stringify({ ...WEAPON, id, range_m: range }, null, 2)}\n` });
  // Two tables: the SMG is the first whatever the files' order. Two without it, or three: the Wasm makes no match on
  // them, and the page refuses them in fixed words; one that does not read, too.
  const armed = (...guns: { path: string; text: string }[]) => readContent(encode(bundleOf([CAMERA_FILE, mapFile, MOVEMENT_FILE, ...guns])));
  for (const other of ["aaa", "zzz"]) {
    const both = armed(...[gun(other, 30), gun("smg", 55)].sort((a, b) => (a.path < b.path ? -1 : 1)));
    expect(both.ok && [both.value.guns.map(({ id }) => id), both.value.sights.rangesM], other).toEqual([["smg", other], [55, 30]]);
  }
  for (const guns of [[gun("aaa", 30), gun("zzz", 55)], [gun("aaa", 30), gun("smg", 55), gun("zzz", 9)]]) expect(armed(...guns)).toEqual({ ok: false, problem: NOT_THE_WEAPON });
  const broken = { path: "weapons/smg.json", text: `${JSON.stringify({ ...WEAPON, range_m: "<b>far</b>" }, null, 2)}\n` };
  expect(readContent(encode(bundleOf([CAMERA_FILE, mapFile, MOVEMENT_FILE, broken])))).toEqual({ ok: false, problem: NOT_THE_WEAPON });
  expect(NOT_THE_WEAPON).not.toMatch(/[<>"{}]/);
  // One, whatever its name: its range, narrowed to 32 bits; none: no gun, and the line keeps the aim's reach.
  const one = armed(gun("aaa", 55));
  expect(one.ok && [one.value.guns.map(({ id }) => id), one.value.sights.rangesM]).toEqual([["aaa"], [55]]);
  const none = armed();
  expect(none.ok && [none.value.guns, none.value.sights.rangesM]).toEqual([[], []]);
});

test("each kind is read at its newest version only: a movement file at version 1, 2, 3, 4, 5, 6 or 8 is refused", () => {
  // The loader's typed read takes the newest version only (VERSION-RULE: no older file is migrated), and so does the
  // page: version 6 of the movement kind lacks version 7's five for head, body and legs, version 5 the slope limit as
  // well, version 4 the dummy numbers too, version 3 the close aim, version 2 the gun's height, and version 1 thirteen
  // fields more.
  const mapText = `${JSON.stringify(MAP, null, 2)}\n`;
  const withMovement = (text: string) =>
    readContent(encode(bundleOf([CAMERA_FILE, { path: "maps/test-scene.json", text: mapText }, { path: "movement/soldier.json", text }])));
  const read = withMovement(MOVEMENT_TEXT);
  if (!read.ok) throw new Error(read.problem);
  expect(read.value.files.map((file) => file.version)).toEqual([CAMERA_VERSION, MAP_VERSION, MOVEMENT_VERSION]);
  expect(MOVEMENT_VERSION).toBe(7);
  for (const version of ['"version": 1', '"version": 2', '"version": 3', '"version": 4', '"version": 5', '"version": 6', '"version": 8', '"version": 0', '"version": 1.5', '"version": "7"']) {
    expect(MOVEMENT_TEXT.replace('"version": 7', version), version).not.toBe(MOVEMENT_TEXT);
    expect(withMovement(MOVEMENT_TEXT.replace('"version": 7', version)), version).toEqual({ ok: false, problem: NOT_A_BUNDLE });
  }
});

test("the page's camera table is read field by field: each number into its own member, the angle override a word or a number", () => {
  expect(readCamera(JSON.parse(JSON.stringify(CAMERA)))).toStrictEqual({ ok: true, value: READ_CAMERA });
  // Twenty-seven numbers, each its own: a value changed in one field reads back in that member alone.
  expect(CAMERA_NUMBERS).toHaveLength(27);
  for (const [at, key] of CAMERA_NUMBERS.entries()) {
    const read = readCamera({ ...CAMERA, [key]: 0.125 + at });
    if (!read.ok) throw new Error(`${key}: ${read.problem}`);
    expect(read.value, key).toStrictEqual({ ...READ_CAMERA, [key]: 0.125 + at });
  }
  const held = readCamera({ ...CAMERA, angle_override_deg: 37.5 });
  expect(held.ok && held.value.angle_override_deg).toBe(37.5);
  // The presets, each its own five numbers and its word under its id, in the file's order; a table may hold none.
  expect(
    READ_CAMERA.presets.map((preset) => [preset.id, preset.height_m, preset.distance_m, preset.turn_deg, preset.lens_vertical_fov_deg, preset.ads_slide_reach_m, preset.ads_camera]),
  ).toEqual([
    ["near", 24, 16, 0, 52, 16, "pan"],
    ["far-off", 41.5, 65.5, 45, 12, 11.5, "off"],
  ]);
  // The sights' word, in the table and in a preset: each of its three read as it stands.
  for (const word of ADS_CAMERAS) {
    const read = readCamera({ ...CAMERA, ads_camera: word, presets: [{ ...CAMERA.presets[0], ads_camera: word }] });
    expect(read.ok && [read.value.ads_camera, read.value.presets[0]?.ads_camera], word).toEqual([word, word]);
  }
  const none = readCamera({ ...CAMERA, presets: [] });
  expect(none.ok && none.value.presets).toEqual([]);
  // What is no camera: a key missing or more, a number that is none or not finite, another word, another kind.
  const { look_height_m: _gone, ...short } = CAMERA;
  const faults: unknown[] = [
    short,
    { ...CAMERA, ads_speed_multiplier: 0.55 },
    { ...CAMERA, height_m: "20" },
    { ...CAMERA, distance_m: Number.POSITIVE_INFINITY },
    { ...CAMERA, dead_zone_x: Number.NaN },
    { ...CAMERA, angle_override_deg: "Auto" },
    { ...CAMERA, angle_override_deg: Number.NaN },
    { ...CAMERA, angle_override_deg: null },
    { ...CAMERA, id: 7 },
    { ...CAMERA, ads_camera: "Pitch" },
    { ...CAMERA, ads_camera: "slide" },
    { ...CAMERA, ads_camera: "" },
    { ...CAMERA, ads_camera: 1 },
    { ...CAMERA, ads_camera: null },
    { ...CAMERA, ads_camera: undefined },
    { ...CAMERA, format: "shamble-movement" },
    { ...CAMERA, version: 4 },
    { ...CAMERA, version: 0 },
    { ...CAMERA, version: 1.5 },
    { ...CAMERA, version: "1" },
    { ...CAMERA, presets: undefined },
    { ...CAMERA, presets: { id: "near" } },
    { ...CAMERA, presets: [{ ...CAMERA.presets[0], look_height_m: 1 }] },
    { ...CAMERA, presets: [{ id: "near", height_m: 24, distance_m: 16, turn_deg: 0 }] },
    { ...CAMERA, presets: [{ ...CAMERA.presets[0], height_m: "24" }] },
    { ...CAMERA, presets: [{ ...CAMERA.presets[0], id: 7 }] },
    { ...CAMERA, presets: [{ ...CAMERA.presets[0], ads_camera: "auto" }] },
    { ...CAMERA, presets: [{ ...CAMERA.presets[0], ads_camera: undefined }] },
    { ...CAMERA, presets: [{ ...CAMERA.presets[0], ads_slide_reach_m: "16" }] },
    { ...CAMERA, presets: [{ ...CAMERA.presets[0], ads_slide_reach_m: undefined }] },
    { ...CAMERA, presets: [{ ...CAMERA.presets[0], ads_slide_reach_m: Number.NaN }] },
    { ...CAMERA, presets: [7] },
    [CAMERA],
    null,
    "auto",
  ];
  for (const fault of faults) expect(readCamera(fault), JSON.stringify(fault)).toEqual({ ok: false, problem: NOT_THE_CAMERA });
  // A camera file of the version before this one (a text copied from an earlier build's panel) is named as that, in
  // fixed words that say what to do with it, whatever else it holds: as it was then, and with today's fields too.
  // Version 2 had no sights: neither the table's five numbers and word nor a preset's reach and word.
  const { ads_camera: _word, ads_camera_ease_per_s: _ease, ads_dead_zone_scale: _scale, ads_flatten_floor_deg: _floor, ads_slide_reach_m: _reach, ads_view_margin: _margin, ...second } = CAMERA;
  const unsighted = { ...second, presets: second.presets.map(({ ads_camera: _presetWord, ads_slide_reach_m: _presetReach, ...preset }) => preset) };
  const { turn_follow_rate_per_s: _rate, camera_turn_rad_per_px: _perPixel, ...first } = unsighted;
  const olders = [
    { ...first, version: 1 },
    { ...CAMERA, version: 1 },
    { format: "shamble-camera", version: 1 },
    { ...unsighted, version: 2 },
    { ...CAMERA, version: 2 },
    { format: "shamble-camera", version: 2 },
  ];
  for (const older of olders) expect(readCamera(older), JSON.stringify(older)).toEqual({ ok: false, problem: OLD_CAMERA });
  expect(OLD_CAMERA).toContain("paste its text into the builder's chat");
  // Another kind's file at version 1 is not a camera at all.
  expect(readCamera({ ...CAMERA, format: "shamble-movement", version: 1 })).toEqual({ ok: false, problem: NOT_THE_CAMERA });
  // Nothing is read through a prototype.
  const proto = Object.prototype as Record<string, unknown>;
  try {
    proto["look_height_m"] = 1.25;
    expect(readCamera(short)).toEqual({ ok: false, problem: NOT_THE_CAMERA });
  } finally {
    delete proto["look_height_m"];
  }
});

test("the page needs its own camera table in the bundle, by its path, and says so in fixed words when there is none", () => {
  const mapFile = { path: "maps/test-scene.json", text: `${JSON.stringify(MAP, null, 2)}\n` };
  expect(LOCAL_CAMERA).toBe("follow");
  const read = readContent(encode(bundleOf([CAMERA_FILE, mapFile, MOVEMENT_FILE])));
  if (!read.ok) throw new Error(read.problem);
  expect(read.value.picture).toStrictEqual({ map: READ_MAP, camera: READ_CAMERA, bodyHeightM: BODY_HEIGHT_M, dummyHealth: DUMMY_HEALTH });
  // No camera at all (the simulation needs none, so the loader takes such a bundle), and one under another id only.
  expect(readContent(encode(bundleOf([mapFile])))).toEqual({ ok: false, problem: NO_CAMERA });
  const other = { path: "camera/aaa.json", text: `${JSON.stringify({ ...CAMERA, id: "aaa" }, null, 2)}\n` };
  expect(readContent(encode(bundleOf([other, mapFile])))).toEqual({ ok: false, problem: NO_CAMERA });
  const both = readContent(encode(bundleOf([other, CAMERA_FILE, mapFile, MOVEMENT_FILE])));
  expect(both.ok && both.value.picture.camera.id).toBe("follow");
  // The page's camera that does not read as one, with a marked value: the fixed sentence, which quotes nothing.
  const marked = "<img src=x onerror=alert(1)>";
  const broken = { path: "camera/follow.json", text: `${JSON.stringify({ ...CAMERA, angle_override_deg: marked }, null, 2)}\n` };
  expect(readContent(encode(bundleOf([broken, mapFile])))).toEqual({ ok: false, problem: NOT_THE_CAMERA });
  for (const sentence of [NO_CAMERA, NOT_THE_CAMERA, OLD_CAMERA]) expect(sentence).not.toMatch(/[<>"{}]/);
});

test("the match's one movement table is read field by field, and its height is the soldier's the picture draws", () => {
  const read = readMovement(JSON.parse(MOVEMENT_TEXT));
  if (!read.ok) throw new Error(read.problem);
  const { format: _format, version: _version, ...table } = MOVEMENT;
  expect(read.value).toStrictEqual(table);
  // Forty-one numbers, each its own: a value changed in one field reads back in that member alone.
  expect(MOVEMENT_NUMBERS).toHaveLength(41);
  for (const key of MOVEMENT_NUMBERS) {
    const changed = readMovement({ ...MOVEMENT, [key]: 99.5 });
    expect(changed.ok && changed.value, key).toStrictEqual({ ...table, [key]: 99.5 });
  }
  const { body_height_m: _gone, ...short } = MOVEMENT;
  // A table of version 6 as it was: without the five for head, body and legs, under its own version; one of version 5,
  // without the slope limit as well; one of version 4, without a dummy's five too; and one of version 3, without the
  // close aim.
  const { hit_head_from_m: _from, hit_legs_to_m: _to, head_damage_multiplier: _head, body_damage_multiplier: _body, legs_damage_multiplier: _legs, ...sixth } = MOVEMENT;
  const { slope_limit_deg: _limit, ...fifth } = sixth;
  const { dummy_health: _health, dummy_down_time_s: _down, hit_cylinder_radius_m: _radius, hit_cylinder_height_m: _tall, level_shot_height_grace_m: _grace, ...fourth } = fifth;
  const { aim_dead_zone_m: _zone, ...older } = fourth;
  const faults: unknown[] = [short, sixth, { ...sixth, version: 6 }, fifth, { ...fifth, version: 5 }, fourth, { ...fourth, version: 4 }, older, { ...older, version: 3 }, { ...MOVEMENT, vigour: 2 }, { ...MOVEMENT, body_height_m: "1.8" }, { ...MOVEMENT, walk_speed_m_per_s: Number.NaN }, { ...MOVEMENT, dummy_health: Number.NaN }, { ...MOVEMENT, id: 7 }, { ...MOVEMENT, version: 6 }, { ...MOVEMENT, version: 8 }, [MOVEMENT], null];
  for (const fault of faults) expect(readMovement(fault), JSON.stringify(fault)).toEqual({ ok: false, problem: NOT_THE_MOVEMENT });
  // In a bundle: the match plays its one movement table, and the picture is handed that table's height.
  const mapFile = { path: "maps/test-scene.json", text: `${JSON.stringify(MAP, null, 2)}\n` };
  const taller = { path: "movement/soldier.json", text: `${JSON.stringify({ ...MOVEMENT, body_height_m: 2.25 }, null, 2)}\n` };
  const whole = readContent(encode(bundleOf([CAMERA_FILE, mapFile, taller])));
  expect(whole.ok && whole.value.picture.bodyHeightM).toBe(2.25);
  // And the sights' line that table's gun height and close aim, each its own field's number.
  expect(whole.ok && whole.value.sights).toStrictEqual(SIGHTS);
  expect(SIGHTS.gunHeightM).not.toBe(SIGHTS.closeAimM);
  const raised = { path: "movement/soldier.json", text: `${JSON.stringify({ ...MOVEMENT, gun_height_m: 1.5, aim_dead_zone_m: 0.25 }, null, 2)}\n` };
  const sights = readContent(encode(bundleOf([CAMERA_FILE, mapFile, raised])));
  expect(sights.ok && sights.value.sights).toStrictEqual({ gunHeightM: 1.5, closeAimM: 0.25, rangesM: [], hitSizeM: SIGHTS.hitSizeM });
  expect(new Set(SIGHTS.hitSizeM).size).toBe(3);
  // None, two, or one that does not read: the Wasm makes no match on the first two; the page refuses each in fixed words.
  const second = { path: "movement/zzz.json", text: `${JSON.stringify({ ...MOVEMENT, id: "zzz" }, null, 2)}\n` };
  const broken = { path: "movement/soldier.json", text: `${JSON.stringify({ ...MOVEMENT, body_height_m: "<b>tall</b>" }, null, 2)}\n` };
  for (const files of [[CAMERA_FILE, mapFile], [CAMERA_FILE, mapFile, MOVEMENT_FILE, second], [CAMERA_FILE, mapFile, broken]]) {
    expect(readContent(encode(bundleOf(files)))).toEqual({ ok: false, problem: NOT_THE_MOVEMENT });
  }
  expect(NOT_THE_MOVEMENT).not.toMatch(/[<>"{}]/);
});

test("the link the content starts is the page's own link type", () => {
  // `WorkerLink` gives what `PageContent` and the page's handling need of a link: this does not compile if they drift.
  const link: ContentLink = new WorkerLink({ postMessage: () => undefined, terminate: () => undefined }, () => 0);
  const handled: MessageLink = new WorkerLink({ postMessage: () => undefined, terminate: () => undefined }, () => 0);
  expect([link.ready, link.failure, handled.failure]).toEqual([false, "", ""]);
});
