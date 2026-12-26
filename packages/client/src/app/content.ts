import { LOCAL_MAP, MAX_BUNDLE_BYTES } from "@shamble/sim-worker";
import type { Camera, MapDocument, Movement, Preset, Region, Shape, Spawn, Weapon } from "@shamble/types";
import type { PictureContent } from "../picture.ts";

// The page's content (change-set 4b-2, step 9; the map's reading, change-set 4c): one fetch of the bundle the build put
// beside the page, a copy kept before its bytes go to the Worker, and the page's own reading of that copy only after the
// Worker said `ready`, which means the game's loader in the Wasm took the bundle whole: so `JSON.parse` never sees a
// bundle the loader refused. The page then reads the local match's map, its own camera table and the match's one
// movement table field by field into the generated `MapDocument`, `Camera` and `Movement` and hands the picture what
// it draws by; it checks the shape the generated type
// names, never the loader's ranges, which a second copy here would let drift. Every sentence said here is fixed text, with at most a status number:
// never what the server sent, a content key or value, or a caught error's text (a parse error can quote its input).

/** Where the bundle lies: beside the page, on its own origin. Never taken from the address, a flag, storage or a message. */
export const CONTENT_URL = "./content.json";

/**
 * The bundle as taken (fetched, or in hand): `bundle` goes to the Worker, transferred; `kept` is the page's own copy
 * of its bytes.
 */
export interface FetchedContent {
  readonly bundle: ArrayBuffer;
  readonly kept: Uint8Array;
}

/** A value, or a problem in fixed words. */
export type Outcome<T> = { readonly ok: true; readonly value: T } | { readonly ok: false; readonly problem: string };

/**
 * Where the game's start takes its content from, once: the player's page fetches the bundle beside it (`fetchContent`,
 * `CONTENT_URL`); the level tool's play tab takes the bundle the tool handed it (`contentInHand`).
 */
export type ContentSource = () => Promise<Outcome<FetchedContent>>;

/**
 * A bundle's `format` and newest `version`, as the loader writes and reads them (crates/content/src/bundle.rs, tied
 * by `content-ties.test.mjs`).
 */
export const BUNDLE_FORMAT = "shamble-content-bundle";
export const BUNDLE_VERSION = 1;

/** What the page says when the bundle the loader took does not read as one on the page: the two are not one build. */
export const NOT_A_BUNDLE = "the content the game's loader took does not read as a bundle on the page: the page and the Wasm are from different builds";

/** What the page says when the local match's map does not read as a map on the page: the two are not one build. */
export const NOT_THE_MAP = "the map the game's loader took does not read as a map on the page: the page and the Wasm are from different builds";

/** What the page says when its camera table does not read as one on the page: the two are not one build. */
export const NOT_THE_CAMERA = "the camera the game's loader took does not read as a camera on the page: the page and the Wasm are from different builds";

/**
 * What the page says of a camera file of an older version than this build reads (a text copied from an earlier
 * build's panel): the loader refuses such a file before the page meets it, and the Testlines tool brings it up to
 * date with every value in it kept (`write-camera-fields`; the advisor agent's CAMERA-VERSION, 2026-11-30).
 */
export const OLD_CAMERA = "the camera file is of an older version than this build reads: paste its text into the builder's chat and it is brought up to date, every value in it kept";

/** What the page says when the match's movement table does not read as one on the page: the two are not one build. */
export const NOT_THE_MOVEMENT = "the movement table the game's loader took does not read as one on the page: the page and the Wasm are from different builds";

/** What the page says when a weapon table does not read as one on the page, or the tables are no soldier's guns: the two are not one build. */
export const NOT_THE_WEAPON = "the weapon table the game's loader took does not read as one on the page: the page and the Wasm are from different builds";

/** What the page says of a bundle that holds no camera table for it: the simulation needs none, the picture does. */
export const NO_CAMERA = "the content holds no camera for the page (camera/follow.json): the picture cannot be drawn without it";

/**
 * Each content kind's `format` and newest `version`, as the loader writes and reads them (crates/content/src/camera.rs,
 * map.rs, movement.rs, weapon.rs; tied by `content-ties.test.mjs`), and the bundle's folder for each (bundle.rs, `FOLDERS`). The loader's
 * typed read takes the newest version only (an older file is migrated first, ADR 0005's CD-4), and so does the page.
 * Of a weapon table the page uses its range, which the sights' line reaches to, its view kick (shot/kick.ts), and its
 * magazine and reload (hud/ammo.ts).
 */
export const CAMERA_FORMAT = "shamble-camera";
export const CAMERA_VERSION = 3;
export const MAP_FORMAT = "shamble-map";
export const MAP_VERSION = 1;
export const MOVEMENT_FORMAT = "shamble-movement";
export const MOVEMENT_VERSION = 7;
export const WEAPON_FORMAT = "shamble-weapon";
export const WEAPON_VERSION = 4;
export const CONTENT_KINDS: ReadonlyMap<string, { readonly format: string; readonly newest: number }> = new Map([
  ["camera", { format: CAMERA_FORMAT, newest: CAMERA_VERSION }],
  ["maps", { format: MAP_FORMAT, newest: MAP_VERSION }],
  ["movement", { format: MOVEMENT_FORMAT, newest: MOVEMENT_VERSION }],
  ["weapons", { format: WEAPON_FORMAT, newest: WEAPON_VERSION }],
]);
/**
 * The map's fixed words, as the loader reads them (crates/content/src/map.rs, `FORMS`, `TOWARDS`, `GROUNDS`; tied by
 * `content-ties.test.mjs`, step S's review EA-3): a word the loader gains and the page lacks is caught there, not by a
 * page that refuses every map with it.
 */
export const MAP_FORMS = ["box", "ramp"] as const;
export const MAP_TOWARDS = ["+x", "-x", "+z", "-z"] as const;
export const MAP_GROUNDS = ["street", "grass"] as const;

/** The camera table the page draws by, by its id: `camera/<id>.json` in the bundle (the game's content holds it). */
export const LOCAL_CAMERA = "follow";
/** The word a camera's angle override holds when nothing overrides the angle (camera.rs, `AUTO`; tied as above). */
export const CAMERA_AUTO = "auto";
/** The camera's number fields, by the loader's own names in its order (camera.rs, `FIELDS`; tied as above). */
export const CAMERA_NUMBERS = [
  "height_m",
  "distance_m",
  "turn_deg",
  "lens_vertical_fov_deg",
  "camera_follow_rate_per_s",
  "look_follow_rate_per_s",
  "dead_zone_x",
  "dead_zone_y",
  "edge_push_rate_per_s",
  "look_ahead_base_m",
  "look_ahead_min_m",
  "look_ahead_max_m",
  "look_ahead_gain",
  "look_forward_range_m",
  "look_back_range_m",
  "look_side_max_m",
  "camera_shift_forward_m",
  "camera_shift_back_m",
  "camera_shift_side_m",
  "turn_follow_rate_per_s",
  "camera_turn_rad_per_px",
  "look_height_m",
  "ads_flatten_floor_deg",
  "ads_slide_reach_m",
  "ads_dead_zone_scale",
  "ads_camera_ease_per_s",
  "ads_view_margin",
] as const satisfies readonly (keyof Camera)[];
/** The numbers a camera preset sets, by the table's own names (camera.rs, `PRESET_FIELDS`; tied as above). */
export const PRESET_NUMBERS = ["height_m", "distance_m", "turn_deg", "lens_vertical_fov_deg", "ads_slide_reach_m"] as const satisfies readonly (keyof Preset)[];
/** The three words of what the camera does while he aims, in the table and in a preset (camera.rs, `ADS_CAMERAS`; tied as above). */
export const ADS_CAMERAS = ["pitch", "pan", "off"] as const satisfies readonly Camera["ads_camera"][];
/** A value that is one of the three words, as that word, or null: nothing cast. */
const sightsWord = (value: unknown): Camera["ads_camera"] | null => ADS_CAMERAS.find((word) => word === value) ?? null;

/** The movement table's number fields, by the loader's own names in its order (movement.rs, `FIELDS`; tied as above). */
export const MOVEMENT_NUMBERS = [
  "walk_speed_m_per_s",
  "sprint_multiplier",
  "speed_up_time_to_90pct_s",
  "stop_time_to_10pct_s",
  "air_control_pct",
  "body_radius_m",
  "jump_reach_m",
  "gravity_m_per_s2",
  "step_up_m",
  "sprint_time_from_full_s",
  "stamina_refill_time_s",
  "sprint_returns_at_pct",
  "push_strength_per_s",
  "push_radius_m",
  "ads_speed_multiplier",
  "body_height_m",
  "foot_radius_m",
  "pull_share_per_step",
  "pull_done_under_m",
  "pull_to_foot_pct",
  "step_allowance_m",
  "snap_down_m",
  "push_height_gap_m",
  "push_sideways_share",
  "push_keep_going_share",
  "push_most_m_per_step",
  "push_head_on_gate_m_per_s",
  "push_keep_going_gate_m_per_s",
  "gun_height_m",
  "aim_dead_zone_m",
  "dummy_health",
  "dummy_down_time_s",
  "hit_cylinder_radius_m",
  "hit_cylinder_height_m",
  "level_shot_height_grace_m",
  "slope_limit_deg",
  "hit_head_from_m",
  "hit_legs_to_m",
  "head_damage_multiplier",
  "body_damage_multiplier",
  "legs_damage_multiplier",
] as const satisfies readonly (keyof Movement)[];
/** The weapon table's number fields, by the loader's own names in its order (weapon.rs, `FIELDS`; tied as above). */
export const WEAPON_NUMBERS = [
  "fire_interval_s",
  "spread_rest_rad",
  "spread_rest_ads_rad",
  "range_m",
  "sprint_to_fire_delay_s",
  "click_kept_within_s",
  "damage",
  "falloff_start_m",
  "falloff_end_m",
  "falloff_min_share",
  "recoil_view_kick",
  "magazine",
  "reload_time_s",
  "active_reload_window_start_pct",
  "active_reload_window_width_pct",
] as const satisfies readonly (keyof Weapon)[];

/** The gun his soldier starts with when the content holds two, by its id (sim-wasm's `START_GUN`; tied as above). */
export const START_GUN = "smg";

/** A file of the bundle as the readout names it: its path, its kind's format and its version. */
export interface ContentFile {
  readonly path: string;
  readonly format: string;
  readonly version: number;
}

/**
 * What the sights' line takes from the match's movement table (cast/line.ts): the height his shots start at above
 * his feet and the close aim's distance, both in metres, as the table's own numbers; and from the weapon tables each
 * gun's range by its rank, in metres, as the simulation holds it (`Math.fround(range_m)`, `Gun::take`'s `as f32`):
 * none for a bundle with no weapon table (the Wasm makes no match on one; the line then keeps the aim's reach).
 */
export interface SightsContent {
  readonly gunHeightM: number;
  readonly closeAimM: number;
  readonly rangesM: readonly number[];
  /**
   * The movement table's hit cylinder: its radius, its height and a level shot's grace above its head and below its
   * feet, in metres, as the table holds them (the dummy and the hit). The sights meet the other soldiers' bodies by
   * it, as the simulation's rules do.
   */
  readonly hitSizeM: readonly [number, number, number];
}

/** What the page's reading gives: the picture's content, the sights' numbers, his guns, and the bundle's files for the readout. */
export interface ReadContent {
  readonly picture: PictureContent;
  readonly sights: SightsContent;
  /** His soldier's guns by rank (`ranked`): the one he starts with, then the other; none for a bundle with none. */
  readonly guns: readonly Weapon[];
  readonly files: readonly ContentFile[];
}

/** One fetch of the bundle. A failure is a fixed sentence, and the page then starts no Worker. */
export async function fetchContent(fetchOnce: (url: string) => Promise<Response>): Promise<Outcome<FetchedContent>> {
  let bundle: ArrayBuffer;
  try {
    const response = await fetchOnce(CONTENT_URL);
    if (!response.ok) return { ok: false, problem: `the content could not be fetched: the server answered ${response.status}` };
    bundle = await response.arrayBuffer();
  } catch {
    return { ok: false, problem: "the content could not be fetched" };
  }
  return contentInHand(bundle);
}

/**
 * A bundle in hand, judged by the one size rule a fetched bundle meets: empty, or past the bound the game's loader
 * takes, is refused in fixed words; else the page's own copy is kept beside the bytes that go to the Worker.
 */
export function contentInHand(bundle: ArrayBuffer): Outcome<FetchedContent> {
  if (bundle.byteLength === 0 || bundle.byteLength > MAX_BUNDLE_BYTES) {
    return { ok: false, problem: `the content is empty or more than the ${MAX_BUNDLE_BYTES} bytes the game's loader takes` };
  }
  // The copy first: the transfer to the Worker leaves the page's buffer empty.
  return { ok: true, value: { bundle, kept: new Uint8Array(bundle.slice(0)) } };
}

function isObject(value: unknown): value is object {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** An own property's value, or undefined: nothing a prototype holds is ever read. */
function own(object: object, key: string): unknown {
  return Object.hasOwn(object, key) ? (object as Readonly<Record<string, unknown>>)[key] : undefined;
}

/**
 * The page's reading of its copy, once the Worker said `ready`: the bundle's files, path to text, read field by field
 * from own properties and put into nothing else. A bundle the loader took always reads; one that does not is a fault
 * of the build, said in fixed words, and nothing of it is kept.
 */
export function readBundle(kept: Uint8Array): Outcome<ReadonlyMap<string, string>> {
  const fault = { ok: false, problem: NOT_A_BUNDLE } as const;
  let tree: unknown;
  try {
    tree = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(kept));
  } catch {
    return fault;
  }
  if (!isObject(tree) || own(tree, "format") !== BUNDLE_FORMAT || own(tree, "version") !== BUNDLE_VERSION) return fault;
  const files = own(tree, "files");
  if (!Array.isArray(files)) return fault;
  const byPath = new Map<string, string>();
  for (const entry of files) {
    if (!isObject(entry)) return fault;
    const path = own(entry, "path");
    const text = own(entry, "text");
    if (typeof path !== "string" || typeof text !== "string" || byPath.has(path)) return fault;
    byPath.set(path, text);
  }
  return { ok: true, value: byPath };
}

/** Whether `object`'s own keys are exactly `keys`: no key missing, none more (a `__proto__` key is an own key too). */
function closed(object: object, keys: readonly string[]): boolean {
  return Object.keys(object).length === keys.length && keys.every((key) => Object.hasOwn(object, key));
}

/** An array of exactly `n` finite numbers, copied (`JSON.parse` turns 1e400 into Infinity), or null. */
function corner(value: unknown, n: 2): [number, number] | null;
function corner(value: unknown, n: 3): [number, number, number] | null;
function corner(value: unknown, n: 2 | 3): number[] | null {
  if (!Array.isArray(value) || value.length !== n) return null;
  const numbers: number[] = [];
  for (const part of value as unknown[]) {
    if (typeof part !== "number" || !Number.isFinite(part)) return null;
    numbers.push(part);
  }
  return numbers;
}

/** One of `words`, or null. */
function word<W extends string>(value: unknown, words: readonly W[]): W | null {
  return typeof value === "string" && (words as readonly string[]).includes(value) ? (value as W) : null;
}

/** A string, or null (an id's grammar is the loader's). */
function text(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

/** The objects of an array, or null when it is no array or holds anything but objects. */
function objects(value: unknown): object[] | null {
  return Array.isArray(value) && (value as unknown[]).every(isObject) ? (value as object[]) : null;
}

/**
 * The local match's map, read field by field from the parsed tree of its file into the generated `MapDocument`: each
 * object by its exact key set, each member by its kind, from own properties only, nothing cast and nothing spread.
 * A tree the loader took always reads; one that does not is a fault of the build, said in fixed words.
 */
export function readMap(tree: unknown): Outcome<MapDocument> {
  const fault = { ok: false, problem: NOT_THE_MAP } as const;
  if (!isObject(tree) || !closed(tree, ["format", "version", "id", "bounds", "spawns", "shapes", "regions"])) return fault;
  if (own(tree, "format") !== MAP_FORMAT || own(tree, "version") !== MAP_VERSION) return fault;
  const id = text(own(tree, "id"));
  const boundsTree = own(tree, "bounds");
  if (id === null || !isObject(boundsTree) || !closed(boundsTree, ["min", "max"])) return fault;
  const boundsMin = corner(own(boundsTree, "min"), 3);
  const boundsMax = corner(own(boundsTree, "max"), 3);
  const spawnTrees = objects(own(tree, "spawns"));
  const shapeTrees = objects(own(tree, "shapes"));
  const regionTrees = objects(own(tree, "regions"));
  if (boundsMin === null || boundsMax === null || spawnTrees === null || shapeTrees === null || regionTrees === null) return fault;
  const spawns: Spawn[] = [];
  for (const entry of spawnTrees) {
    const spawnId = text(own(entry, "id"));
    const at = corner(own(entry, "at"), 3);
    const facing = own(entry, "facing_deg");
    if (!closed(entry, ["id", "at", "facing_deg"]) || spawnId === null || at === null) return fault;
    if (typeof facing !== "number" || !Number.isFinite(facing)) return fault;
    spawns.push({ id: spawnId, at, facing_deg: facing });
  }
  const shapes: Shape[] = [];
  for (const entry of shapeTrees) {
    const shapeId = text(own(entry, "id"));
    const min = corner(own(entry, "min"), 3);
    const max = corner(own(entry, "max"), 3);
    const type = word(own(entry, "type"), MAP_FORMS);
    if (shapeId === null || min === null || max === null || type === null) return fault;
    if (type === "box") {
      if (!closed(entry, ["id", "min", "max", "type"])) return fault;
      shapes.push({ id: shapeId, min, max, type: "box" });
    } else {
      const toward = word(own(entry, "rises_toward"), MAP_TOWARDS);
      if (!closed(entry, ["id", "min", "max", "type", "rises_toward"]) || toward === null) return fault;
      shapes.push({ id: shapeId, min, max, type: "ramp", rises_toward: toward });
    }
  }
  const regions: Region[] = [];
  for (const entry of regionTrees) {
    const regionId = text(own(entry, "id"));
    const kind = word(own(entry, "kind"), MAP_GROUNDS);
    const min = corner(own(entry, "min"), 2);
    const max = corner(own(entry, "max"), 2);
    if (!closed(entry, ["id", "kind", "min", "max"]) || regionId === null || kind === null || min === null || max === null) return fault;
    regions.push({ id: regionId, kind, min, max });
  }
  return { ok: true, value: { id, bounds: { min: boundsMin, max: boundsMax }, spawns, shapes, regions } };
}

/**
 * The page's camera table, read field by field from the parsed tree of its file into the generated `Camera`: its
 * exact key set, every number a finite number, the angle override a finite number or the one word, each preset its
 * own exact key set, from own properties only, nothing cast and nothing spread. A tree the loader took always reads; one that does not is a
 * fault of the build, said in fixed words.
 */
export function readCamera(tree: unknown): Outcome<Camera> {
  const fault = { ok: false, problem: NOT_THE_CAMERA } as const;
  if (!isObject(tree)) return fault;
  // A camera file of an older version is named as that, whatever else it holds: its own words say what to do.
  const version = own(tree, "version");
  if (own(tree, "format") === CAMERA_FORMAT && typeof version === "number" && Number.isInteger(version) && version >= 1 && version < CAMERA_VERSION) {
    return { ok: false, problem: OLD_CAMERA };
  }
  if (!closed(tree, ["format", "version", "id", "angle_override_deg", ...CAMERA_NUMBERS, "ads_camera", "presets"])) return fault;
  if (own(tree, "format") !== CAMERA_FORMAT || version !== CAMERA_VERSION) return fault;
  const id = text(own(tree, "id"));
  const angle = own(tree, "angle_override_deg");
  if (id === null || !(angle === CAMERA_AUTO || (typeof angle === "number" && Number.isFinite(angle)))) return fault;
  const sights = sightsWord(own(tree, "ads_camera"));
  if (sights === null) return fault;
  // The presets: each its exact key set, its id a string, its five numbers finite numbers and its word one of three.
  const presetTrees = objects(own(tree, "presets"));
  if (presetTrees === null) return fault;
  const presets: Preset[] = [];
  for (const entry of presetTrees) {
    const presetId = text(own(entry, "id"));
    const part = (key: (typeof PRESET_NUMBERS)[number]): number => {
      const value = own(entry, key);
      return typeof value === "number" && Number.isFinite(value) ? value : Number.NaN;
    };
    const presetSights = sightsWord(own(entry, "ads_camera"));
    const preset: Preset = {
      id: presetId ?? "",
      height_m: part("height_m"),
      distance_m: part("distance_m"),
      turn_deg: part("turn_deg"),
      lens_vertical_fov_deg: part("lens_vertical_fov_deg"),
      ads_slide_reach_m: part("ads_slide_reach_m"),
      ads_camera: presetSights ?? "off",
    };
    if (!closed(entry, ["id", ...PRESET_NUMBERS, "ads_camera"]) || presetId === null || presetSights === null || PRESET_NUMBERS.some((key) => Number.isNaN(preset[key]))) return fault;
    presets.push(preset);
  }
  /** A field's finite number, or NaN: every field is looked at again below, so no NaN leaves this function. */
  const number = (key: (typeof CAMERA_NUMBERS)[number]): number => {
    const value = own(tree, key);
    return typeof value === "number" && Number.isFinite(value) ? value : Number.NaN;
  };
  const camera: Camera = {
    id,
    height_m: number("height_m"),
    distance_m: number("distance_m"),
    angle_override_deg: angle,
    turn_deg: number("turn_deg"),
    lens_vertical_fov_deg: number("lens_vertical_fov_deg"),
    camera_follow_rate_per_s: number("camera_follow_rate_per_s"),
    look_follow_rate_per_s: number("look_follow_rate_per_s"),
    dead_zone_x: number("dead_zone_x"),
    dead_zone_y: number("dead_zone_y"),
    edge_push_rate_per_s: number("edge_push_rate_per_s"),
    look_ahead_base_m: number("look_ahead_base_m"),
    look_ahead_min_m: number("look_ahead_min_m"),
    look_ahead_max_m: number("look_ahead_max_m"),
    look_ahead_gain: number("look_ahead_gain"),
    look_forward_range_m: number("look_forward_range_m"),
    look_back_range_m: number("look_back_range_m"),
    look_side_max_m: number("look_side_max_m"),
    camera_shift_forward_m: number("camera_shift_forward_m"),
    camera_shift_back_m: number("camera_shift_back_m"),
    camera_shift_side_m: number("camera_shift_side_m"),
    turn_follow_rate_per_s: number("turn_follow_rate_per_s"),
    camera_turn_rad_per_px: number("camera_turn_rad_per_px"),
    look_height_m: number("look_height_m"),
    ads_flatten_floor_deg: number("ads_flatten_floor_deg"),
    ads_slide_reach_m: number("ads_slide_reach_m"),
    ads_dead_zone_scale: number("ads_dead_zone_scale"),
    ads_camera_ease_per_s: number("ads_camera_ease_per_s"),
    ads_view_margin: number("ads_view_margin"),
    ads_camera: sights,
    presets,
  };
  return CAMERA_NUMBERS.some((key) => Number.isNaN(camera[key])) ? fault : { ok: true, value: camera };
}

/**
 * The match's movement table, read field by field from the parsed tree of its file into the generated `Movement`: its
 * exact key set, every number a finite number, from own properties only, nothing cast and nothing spread. The page
 * draws the soldier at this table's height, so the stand-in and the body the simulation moves are one size.
 */
export function readMovement(tree: unknown): Outcome<Movement> {
  const fault = { ok: false, problem: NOT_THE_MOVEMENT } as const;
  if (!isObject(tree) || !closed(tree, ["format", "version", "id", ...MOVEMENT_NUMBERS])) return fault;
  if (own(tree, "format") !== MOVEMENT_FORMAT || own(tree, "version") !== MOVEMENT_VERSION) return fault;
  const id = text(own(tree, "id"));
  if (id === null) return fault;
  /** A field's finite number, or NaN: every field is looked at again below, so no NaN leaves this function. */
  const number = (key: (typeof MOVEMENT_NUMBERS)[number]): number => {
    const value = own(tree, key);
    return typeof value === "number" && Number.isFinite(value) ? value : Number.NaN;
  };
  const movement: Movement = {
    id,
    walk_speed_m_per_s: number("walk_speed_m_per_s"),
    sprint_multiplier: number("sprint_multiplier"),
    speed_up_time_to_90pct_s: number("speed_up_time_to_90pct_s"),
    stop_time_to_10pct_s: number("stop_time_to_10pct_s"),
    air_control_pct: number("air_control_pct"),
    body_radius_m: number("body_radius_m"),
    jump_reach_m: number("jump_reach_m"),
    gravity_m_per_s2: number("gravity_m_per_s2"),
    step_up_m: number("step_up_m"),
    sprint_time_from_full_s: number("sprint_time_from_full_s"),
    stamina_refill_time_s: number("stamina_refill_time_s"),
    sprint_returns_at_pct: number("sprint_returns_at_pct"),
    push_strength_per_s: number("push_strength_per_s"),
    push_radius_m: number("push_radius_m"),
    ads_speed_multiplier: number("ads_speed_multiplier"),
    body_height_m: number("body_height_m"),
    foot_radius_m: number("foot_radius_m"),
    pull_share_per_step: number("pull_share_per_step"),
    pull_done_under_m: number("pull_done_under_m"),
    pull_to_foot_pct: number("pull_to_foot_pct"),
    step_allowance_m: number("step_allowance_m"),
    snap_down_m: number("snap_down_m"),
    push_height_gap_m: number("push_height_gap_m"),
    push_sideways_share: number("push_sideways_share"),
    push_keep_going_share: number("push_keep_going_share"),
    push_most_m_per_step: number("push_most_m_per_step"),
    push_head_on_gate_m_per_s: number("push_head_on_gate_m_per_s"),
    push_keep_going_gate_m_per_s: number("push_keep_going_gate_m_per_s"),
    gun_height_m: number("gun_height_m"),
    aim_dead_zone_m: number("aim_dead_zone_m"),
    dummy_health: number("dummy_health"),
    dummy_down_time_s: number("dummy_down_time_s"),
    hit_cylinder_radius_m: number("hit_cylinder_radius_m"),
    hit_cylinder_height_m: number("hit_cylinder_height_m"),
    level_shot_height_grace_m: number("level_shot_height_grace_m"),
    slope_limit_deg: number("slope_limit_deg"),
    hit_head_from_m: number("hit_head_from_m"),
    hit_legs_to_m: number("hit_legs_to_m"),
    head_damage_multiplier: number("head_damage_multiplier"),
    body_damage_multiplier: number("body_damage_multiplier"),
    legs_damage_multiplier: number("legs_damage_multiplier"),
  };
  return MOVEMENT_NUMBERS.some((key) => Number.isNaN(movement[key])) ? fault : { ok: true, value: movement };
}

/**
 * A weapon table, read field by field from the parsed tree of its file into the generated `Weapon`, as the
 * movement table is: its exact key set, every number a finite number, from own properties only.
 */
export function readWeapon(tree: unknown): Outcome<Weapon> {
  const fault = { ok: false, problem: NOT_THE_WEAPON } as const;
  if (!isObject(tree) || !closed(tree, ["format", "version", "id", ...WEAPON_NUMBERS])) return fault;
  if (own(tree, "format") !== WEAPON_FORMAT || own(tree, "version") !== WEAPON_VERSION) return fault;
  const id = text(own(tree, "id"));
  if (id === null) return fault;
  /** A field's finite number, or NaN: every field is looked at again below, so no NaN leaves this function. */
  const number = (key: (typeof WEAPON_NUMBERS)[number]): number => {
    const value = own(tree, key);
    return typeof value === "number" && Number.isFinite(value) ? value : Number.NaN;
  };
  const weapon: Weapon = {
    id,
    fire_interval_s: number("fire_interval_s"),
    spread_rest_rad: number("spread_rest_rad"),
    spread_rest_ads_rad: number("spread_rest_ads_rad"),
    range_m: number("range_m"),
    sprint_to_fire_delay_s: number("sprint_to_fire_delay_s"),
    click_kept_within_s: number("click_kept_within_s"),
    damage: number("damage"),
    falloff_start_m: number("falloff_start_m"),
    falloff_end_m: number("falloff_end_m"),
    falloff_min_share: number("falloff_min_share"),
    recoil_view_kick: number("recoil_view_kick"),
    magazine: number("magazine"),
    reload_time_s: number("reload_time_s"),
    active_reload_window_start_pct: number("active_reload_window_start_pct"),
    active_reload_window_width_pct: number("active_reload_window_width_pct"),
  };
  return WEAPON_NUMBERS.some((key) => Number.isNaN(weapon[key])) ? fault : { ok: true, value: weapon };
}

/**
 * His soldier's guns by rank, as sim-wasm's `guns` ranks the same tables: the one gun, whatever its name, or two, the
 * one he starts with (`START_GUN`) first, never by the files' order. `null` for any other: the Wasm makes no match on it.
 */
export function ranked(weapons: readonly Weapon[]): readonly Weapon[] | null {
  const [first, second, third] = weapons;
  if (first === undefined || second === undefined) return weapons;
  if (third !== undefined) return null;
  if (first.id === START_GUN) return [first, second];
  return second.id === START_GUN ? [second, first] : null;
}

/**
 * The page's reading of its copy of the bundle: its files by path (`readBundle`), each file's own `format` and
 * `version` against its folder's kind, and the local match's map, the page's camera table, the match's one movement
 * table and its weapon tables read field by field (`readMap`, `readCamera`, `readMovement`, `readWeapon`), for
 * the picture, the sights' line and the counter. Each file is parsed once. The match plays the bundle's one movement table
 * and its one or two weapon tables (sim-wasm's `local_constants`), and so does the page: a bundle with other counts does
 * not reach here, because the Wasm made no match on it. The page still refuses guns it cannot rank (`ranked`), and takes
 * a bundle with none as a match with no gun.
 */
export function readContent(kept: Uint8Array): Outcome<ReadContent> {
  const bundle = readBundle(kept);
  if (!bundle.ok) return bundle;
  const fault = { ok: false, problem: NOT_A_BUNDLE } as const;
  const files: ContentFile[] = [];
  let map: MapDocument | null = null;
  let camera: Camera | null = null;
  let movement: Movement | null = null;
  let movements = 0;
  const weapons: Weapon[] = [];
  for (const [path, fileText] of bundle.value) {
    const slash = path.indexOf("/");
    const kind = slash > 0 ? CONTENT_KINDS.get(path.slice(0, slash)) : undefined;
    if (kind === undefined) return fault;
    let tree: unknown;
    try {
      tree = JSON.parse(fileText);
    } catch {
      return fault;
    }
    const format = isObject(tree) ? own(tree, "format") : undefined;
    const version = isObject(tree) ? own(tree, "version") : undefined;
    if (format !== kind.format || version !== kind.newest) return fault;
    files.push({ path, format: kind.format, version });
    if (path === `maps/${LOCAL_MAP}.json`) {
      const read = readMap(tree);
      if (!read.ok) return read;
      map = read.value;
    }
    if (path === `camera/${LOCAL_CAMERA}.json`) {
      const read = readCamera(tree);
      if (!read.ok) return read;
      camera = read.value;
    }
    if (kind === CONTENT_KINDS.get("movement")) {
      const read = readMovement(tree);
      if (!read.ok) return read;
      movement = read.value;
      movements += 1;
    }
    if (kind === CONTENT_KINDS.get("weapons")) {
      const read = readWeapon(tree);
      if (!read.ok) return read;
      weapons.push(read.value);
    }
  }
  if (map === null) return { ok: false, problem: NOT_THE_MAP };
  if (camera === null) return { ok: false, problem: NO_CAMERA };
  if (movement === null || movements !== 1) return { ok: false, problem: NOT_THE_MOVEMENT };
  const guns = ranked(weapons);
  if (guns === null) return { ok: false, problem: NOT_THE_WEAPON };
  // Each gun's range as the simulation holds it: `Gun::take` narrows the table's number to 32 bits (`as f32`).
  const rangesM = guns.map((gun) => Math.fround(gun.range_m));
  const hitSizeM = [movement.hit_cylinder_radius_m, movement.hit_cylinder_height_m, movement.level_shot_height_grace_m] as const;
  const sights = { gunHeightM: movement.gun_height_m, closeAimM: movement.aim_dead_zone_m, rangesM, hitSizeM };
  return { ok: true, value: { picture: { map, camera, bodyHeightM: movement.body_height_m, dummyHealth: movement.dummy_health }, sights, guns, files } };
}

/** What the content needs of the link: `WorkerLink`, or a stand-in in tests. */
export interface ContentLink {
  start(padBytes: number, bundle: ArrayBuffer): void;
  readonly ready: boolean;
  readonly failure: string;
}

/** What the page's handling of the Worker needs of the link: `WorkerLink`, or a stand-in in tests. */
export interface MessageLink extends ContentLink {
  receive(event: { readonly data: unknown }): string;
  workerError(message: string | undefined): string;
  end(reason: string): boolean;
}

/**
 * One message of the Worker, as the page takes it: the link first, then the content, which reads its copy on the
 * Worker's `ready` and lets it go as soon as the match has ended, however it ended. Returns the problem that ended
 * the match (the page says it), or "".
 */
export function takeWorkerMessage(link: MessageLink, content: PageContent, event: { readonly data: unknown }): string {
  const problem = link.receive(event);
  const read = content.afterMessage(link);
  if (problem !== "") return problem;
  return read !== "" && link.end(read) ? read : "";
}

/** The Worker's own error event, as the page takes it: the link ends the match, and the content lets its copy go. */
export function takeWorkerError(link: MessageLink, content: PageContent, message: string | undefined): string {
  const problem = link.workerError(message);
  content.afterMessage(link);
  return problem;
}

/**
 * The page's copy of the bundle from the Worker's start to its `ready`: read once, the first time the link is ready,
 * and let go then, or as soon as the match ends without it (a Worker that answered `error`). What the reading gives
 * is handed on once, to `deliver` (the page gives it to the picture), and nothing of it is kept here.
 */
export class PageContent {
  #kept: Uint8Array | null = null;
  #refused = false;
  readonly #deliver: (read: ReadContent) => void;
  readonly #read: (kept: Uint8Array) => Outcome<ReadContent>;

  /** `deliver` takes what the reading gives, once; `read` is the page's reading (`readContent`), a test's may count. */
  constructor(deliver: (read: ReadContent) => void, read: (kept: Uint8Array) => Outcome<ReadContent> = readContent) {
    this.#deliver = deliver;
    this.#read = read;
  }

  /** Whether the page still holds its copy of the bundle: from the start to the Worker's first answer. */
  get holding(): boolean {
    return this.#kept !== null;
  }

  /**
   * Whether the page read the bundle and refused it itself (the loader took it, the page's reading did not): the
   * readout then says so, as the notice does, and not that nothing was read (step S's review, EA-5).
   */
  get refused(): boolean {
    return this.#refused;
  }

  /** Starts the Worker on the fetched bundle: its bytes are transferred, and the page's copy stays here. */
  start(fetched: FetchedContent, link: ContentLink, padBytes: number): void {
    this.#kept = fetched.kept;
    link.start(padBytes, fetched.bundle);
  }

  /** After each message of the Worker: the problem the reading found (the page then ends the match), or "". */
  afterMessage(link: ContentLink): string {
    if (this.#kept === null) return "";
    if (link.failure !== "") {
      this.#kept = null;
      return "";
    }
    if (!link.ready) return "";
    const kept = this.#kept;
    this.#kept = null;
    const read = this.#read(kept);
    if (!read.ok) {
      this.#refused = true;
      return read.problem;
    }
    this.#deliver(read.value);
    return "";
  }
}
