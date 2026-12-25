// The page's copies of the game's loader's own words, read from the Rust source (engine-architect's round of
// 2026-11-27): the bundle's format and version the page checks after the Worker's `ready`, each kind's format and
// newest version, and the kinds' folders (content.ts). Plain JavaScript, so that it reads the source with Node's own
// module: the page's packages have no Node types.
import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import {
  ADS_CAMERAS,
  BUNDLE_FORMAT,
  BUNDLE_VERSION,
  CAMERA_AUTO,
  CAMERA_FORMAT,
  CAMERA_NUMBERS,
  CAMERA_VERSION,
  CONTENT_KINDS,
  LOCAL_CAMERA,
  MAP_FORMAT,
  MAP_FORMS,
  MAP_GROUNDS,
  MAP_TOWARDS,
  MAP_VERSION,
  MOVEMENT_FORMAT,
  MOVEMENT_NUMBERS,
  MOVEMENT_VERSION,
  PRESET_NUMBERS,
  START_GUN,
  WEAPON_FORMAT,
  WEAPON_NUMBERS,
  WEAPON_VERSION,
  readCamera,
  readMovement,
  readWeapon,
} from "./content.ts";

/** A Rust file of the content crate. */
const rust = (file) => readFileSync(new URL(`../../../../crates/content/src/${file}`, import.meta.url), "utf8");

/** The `FORMAT` and `VERSION` constants of one Rust file, as the loader holds them. */
function formatOf(file) {
  const source = rust(file);
  const format = /^pub const FORMAT: &str = "([a-z-]+)";$/m.exec(source);
  const version = /^pub const VERSION: u32 = (\d+);$/m.exec(source);
  expect(format, `FORMAT in crates/content/src/${file}`).not.toBeNull();
  expect(version, `VERSION in crates/content/src/${file}`).not.toBeNull();
  return [format?.[1], Number(version?.[1])];
}

/** One of the map's word lists in map.rs (`pub(crate) const NAME: [&str; n] = [...];`), as the loader reads it. */
function wordsOf(name) {
  const found = new RegExp(`^pub\\(crate\\) const ${name}: \\[&str; \\d+\\] = \\[([^\\]]*)\\];$`, "m").exec(rust("map.rs"));
  expect(found, `${name} in crates/content/src/map.rs`).not.toBeNull();
  return [...(found?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((match) => match[1]);
}

test("the map's fixed words the page reads are the loader's own, in its order (step S's review, EA-3)", () => {
  expect([...MAP_FORMS]).toEqual(wordsOf("FORMS"));
  expect([...MAP_TOWARDS]).toEqual(wordsOf("TOWARDS"));
  expect([...MAP_GROUNDS]).toEqual(wordsOf("GROUNDS"));
});

test("the bundle's format and version the page reads are the loader's own", () => {
  expect(formatOf("bundle.rs")).toEqual([BUNDLE_FORMAT, BUNDLE_VERSION]);
});

test("each kind's format and newest version, and the kinds' folders, are the loader's own", () => {
  expect(formatOf("camera.rs")).toEqual([CAMERA_FORMAT, CAMERA_VERSION]);
  expect(formatOf("map.rs")).toEqual([MAP_FORMAT, MAP_VERSION]);
  expect(formatOf("movement.rs")).toEqual([MOVEMENT_FORMAT, MOVEMENT_VERSION]);
  expect(formatOf("weapon.rs")).toEqual([WEAPON_FORMAT, WEAPON_VERSION]);
  const folders = /^pub const FOLDERS: \[&str; \d+\] = \[([^\]]*)\];$/m.exec(rust("bundle.rs"));
  expect(folders, "FOLDERS in crates/content/src/bundle.rs").not.toBeNull();
  const named = [...(folders?.[1] ?? "").matchAll(/"([a-z]+)"/g)].map((match) => match[1]);
  expect([...CONTENT_KINDS.keys()]).toEqual(named);
  expect([...CONTENT_KINDS.values()]).toEqual([
    { format: CAMERA_FORMAT, newest: CAMERA_VERSION },
    { format: MAP_FORMAT, newest: MAP_VERSION },
    { format: MOVEMENT_FORMAT, newest: MOVEMENT_VERSION },
    { format: WEAPON_FORMAT, newest: WEAPON_VERSION },
  ]);
});

test("the camera's number fields, its word and its file are the loader's and the content's own", () => {
  const source = rust("camera.rs");
  const fields = /^pub const FIELDS: \[Field; (\d+)\] = \[\n((?: {4}Field \{[^\n]*\n)+)\];$/m.exec(source);
  expect(fields, "FIELDS in crates/content/src/camera.rs").not.toBeNull();
  const named = [...(fields?.[2] ?? "").matchAll(/name: "([a-z0-9_]+)"/g)].map((match) => match[1]);
  expect(named).toHaveLength(Number(fields?.[1]));
  expect([...CAMERA_NUMBERS]).toEqual(named);
  expect(/^pub const AUTO: &str = "([a-z]+)";$/m.exec(source)?.[1]).toBe(CAMERA_AUTO);
  // A preset sets the table's fields at the loader's rows: the first four, and the sights' slide reach.
  const rows = /^pub const PRESET_FIELDS: \[usize; (\d+)\] = \[([0-9, ]+)\];$/m.exec(source);
  expect(rows, "PRESET_FIELDS in crates/content/src/camera.rs").not.toBeNull();
  const presetRows = (rows?.[2] ?? "").split(", ").map(Number);
  expect(presetRows).toHaveLength(Number(rows?.[1]));
  expect(presetRows).toEqual([0, 1, 2, 3, 23]);
  expect([...PRESET_NUMBERS]).toEqual(presetRows.map((row) => named[row]));
  // The sights' word: its name and its three words, in their order, are the loader's.
  expect(/^pub const ADS_CAMERA: &str = "([a-z_]+)";$/m.exec(source)?.[1]).toBe("ads_camera");
  const words = /^pub const ADS_CAMERAS: \[&str; 3\] = \[([^\]\n]*)\];$/m.exec(source)?.[1];
  expect([...(words ?? "").matchAll(/"([a-z]+)"/g)].map((match) => match[1])).toEqual([...ADS_CAMERAS]);
  expect([...ADS_CAMERAS]).toEqual(["pitch", "pan", "off"]);
  // The page asks the bundle for the one camera file the game's content holds, which carries that id.
  const file = JSON.parse(readFileSync(new URL(`../../../../content/camera/${LOCAL_CAMERA}.json`, import.meta.url), "utf8"));
  expect([file.format, file.id, file.version]).toEqual([CAMERA_FORMAT, LOCAL_CAMERA, CAMERA_VERSION]);
  expect(readCamera(file).ok).toBe(true);
});

test("the movement table's number fields are the loader's own, and the page reads the game's own table", () => {
  const fields = /^pub const FIELDS: \[Field; (\d+)\] = \[\n((?: {4}Field \{[^\n]*\n)+)\];$/m.exec(rust("movement.rs"));
  expect(fields, "FIELDS in crates/content/src/movement.rs").not.toBeNull();
  const named = [...(fields?.[2] ?? "").matchAll(/name: "([a-z0-9_]+)"/g)].map((match) => match[1]);
  expect(named).toHaveLength(Number(fields?.[1]));
  expect([...MOVEMENT_NUMBERS]).toEqual(named);
  const read = readMovement(JSON.parse(readFileSync(new URL("../../../../content/movement/soldier.json", import.meta.url), "utf8")));
  // His soldier's height, the figure's on the page: his Export's measured 1.8 m. And his gun's height above his
  // feet, the height his shots will leave from: his Export's 1.36 m, the soldier's and not the Hornet's 1.25 m. And
  // the close aim, inside which an aim turns neither him nor his shot: his Export's 0.3 m.
  expect(read.ok && read.value.body_height_m).toBe(1.8);
  expect(read.ok && read.value.gun_height_m).toBe(1.36);
  expect(read.ok && read.value.aim_dead_zone_m).toBe(0.3);
  // A dummy's five, his Export's: 100 points, 4 s down, hit in a cylinder 0.3 m wide and 1.8 m tall, and a level
  // shot's grace of 0.6 m above its head and below its feet.
  const dummy = read.ok && [read.value.dummy_health, read.value.dummy_down_time_s, read.value.hit_cylinder_radius_m, read.value.hit_cylinder_height_m, read.value.level_shot_height_grace_m];
  expect(dummy).toEqual([100, 4, 0.3, 1.8, 0.6]);
});

test("the weapon table's number fields are the loader's own, and the line's reach is its range as the simulation's gun holds it", () => {
  const fields = /^pub const FIELDS: \[Field; (\d+)\] = \[\n((?: {4}Field \{[^\n]*\n)+)\];$/m.exec(rust("weapon.rs"));
  expect(fields, "FIELDS in crates/content/src/weapon.rs").not.toBeNull();
  const named = [...(fields?.[2] ?? "").matchAll(/name: "([a-z0-9_]+)"/g)].map((match) => match[1]);
  expect(named).toHaveLength(Number(fields?.[1]));
  expect([...WEAPON_NUMBERS]).toEqual(named);
  // The simulation's gun takes the range once, narrowed to 32 bits (crates/sim/src/weapon.rs, `Gun::take`): `as f32`
  // rounds to the nearest, ties to even, as the page's `Math.fround` (content.ts) does.
  const gun = readFileSync(new URL("../../../../crates/sim/src/weapon.rs", import.meta.url), "utf8");
  expect(gun.match(/^ {12}range_m: table\.range_m as f32,$/gm)).toHaveLength(1);
  // The game's own table reads on the page: his SMG's 55 m, which 32 bits hold exactly.
  const read = readWeapon(JSON.parse(readFileSync(new URL("../../../../content/weapons/smg.json", import.meta.url), "utf8")));
  expect(read.ok && read.value.range_m).toBe(55);
  expect(Math.fround(55)).toBe(55);
  // His damage and falloff: 8 points a hit, full to 15 m, down to a fifth at 35 m; and his kick, 0: none shows.
  expect(read.ok && [read.value.damage, read.value.falloff_start_m, read.value.falloff_end_m, read.value.falloff_min_share]).toEqual([8, 15, 35, 0.2]);
  expect(read.ok && read.value.recoil_view_kick).toBe(0);
  // His magazine and reload: 36 rounds, 1.9 s, and a band from 40 % of the reload on, 20 % wide.
  expect(read.ok && [read.value.magazine, read.value.reload_time_s, read.value.active_reload_window_start_pct, read.value.active_reload_window_width_pct]).toEqual([36, 1.9, 40, 20]);
});

test("the gun he starts with is the simulation's, by its name, and the game's content holds it and one more", () => {
  const wasm = readFileSync(new URL("../../../../crates/sim-wasm/src/lib.rs", import.meta.url), "utf8");
  expect(/^pub const START_GUN: &str = "([a-z0-9_]+)";$/m.exec(wasm)?.[1]).toBe(START_GUN);
  const ids = readdirSync(new URL("../../../../content/weapons/", import.meta.url)).map((name) => name.replace(".json", ""));
  expect(ids.sort()).toEqual(["rifle", START_GUN]);
});

// One list of cases for the loader's read and the page's (crates/content/src/camera_cases.json; the Rust half is
// camera.rs's `the_shared_cases_are_taken_and_refused_as_the_list_says`): a text found once in the base and what is
// put there, and whether each reader takes the file. The page reads only what the loader took, so it never refuses
// a file the loader takes; what it takes and the loader refuses are the loader's ranges and the id's grammar.
test("the page's camera reader takes and refuses the shared cases as the list says, and never refuses what the loader takes", () => {
  const list = JSON.parse(rust("camera_cases.json"));
  expect(list.cases.length).toBeGreaterThanOrEqual(20);
  const seen = { both: 0, neither: 0, pageOnly: 0 };
  for (const { name, find, put, loader, page } of list.cases) {
    if (find !== "") expect(list.base.split(find), name).toHaveLength(2);
    const text = find === "" ? list.base : list.base.replace(find, () => put);
    let taken = false;
    try {
      taken = readCamera(JSON.parse(text)).ok;
    } catch {
      taken = false;
    }
    expect(taken ? "takes" : "refuses", name).toBe(page);
    expect([loader, page], name).not.toEqual(["takes", "refuses"]);
    seen[loader === "takes" ? "both" : page === "takes" ? "pageOnly" : "neither"] += 1;
  }
  expect(seen.both).toBeGreaterThanOrEqual(4);
  expect(seen.neither).toBeGreaterThanOrEqual(16);
  expect(seen.pageOnly).toBeGreaterThanOrEqual(8);
});
