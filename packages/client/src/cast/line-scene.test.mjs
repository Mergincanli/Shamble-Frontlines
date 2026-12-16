// The sights' line on the game's own test scene and movement table (content/maps/test-scene.json,
// content/movement/soldier.json), case by case as his Brave list for change-set 4d's aim line walks it: through the
// window's hole, the floor beyond it, a box's top and a roof, and where the shot stops short (the thin wall, the
// steep platform's side) against where it does not (over the cover wall). Each case is the line's own segments for
// a soldier standing where the list has him and a cursor's ray that lands where the list aims. Plain JavaScript, so
// that it reads the files with Node's own module: the page's packages have no Node types.
import { readFileSync } from "node:fs";
import { BLOCK_BYTES, BLOCK_LAYOUT } from "@shamble/types";
import { expect, test } from "vitest";
import { readMap, readMovement } from "../app/content.ts";
import { SOLDIER_ALIVE, SOLDIER_OCCUPIED, UP } from "../soldier/rows.ts";
import { gunTip } from "../soldier/stand-in.ts";
import { AimLine, DOT_M, PLAIN, RED } from "./line.ts";
import { buildCastWorld } from "./world.ts";

const content = (path) => JSON.parse(readFileSync(new URL(`../../../../content/${path}`, import.meta.url), "utf8"));
const map = readMap(content("maps/test-scene.json"));
const movement = readMovement(content("movement/soldier.json"));
if (!map.ok || !movement.ok) throw new Error("the page does not read the game's own content");
const world = buildCastWorld(map.value);
const { gun_height_m: GUN, aim_dead_zone_m: CLOSE, body_height_m: BODY } = movement.value;

const SOLDIERS = BLOCK_LAYOUT.soldiers;
const FIELD = SOLDIERS.fields;
const SLOT = 5;

/** A block with the page's own soldier standing at `feet`, facing +x, holding no aim, his gun up. */
function blockOf(feet) {
  const view = new DataView(new ArrayBuffer(BLOCK_BYTES));
  const start = SOLDIERS.offset + SLOT * SOLDIERS.stride;
  const id = ((SLOT << 16) | 1) >>> 0;
  view.setUint32(BLOCK_LAYOUT.own.offset + BLOCK_LAYOUT.own.fields.soldier.offset, id, true);
  view.setUint32(start + FIELD.id.offset, id, true);
  view.setFloat32(start + FIELD.pos_x.offset, feet[0], true);
  view.setFloat32(start + FIELD.pos_y.offset, feet[1], true);
  view.setFloat32(start + FIELD.pos_z.offset, feet[2], true);
  view.setFloat32(start + FIELD.facing_x.offset, 1, true);
  view.setFloat32(start + FIELD.facing_z.offset, 0, true);
  view.setUint8(start + FIELD.flags.offset, SOLDIER_OCCUPIED | SOLDIER_ALIVE);
  // His gun is up: the line keeps its plain colour.
  view.setUint8(start + FIELD.ready.offset, 1);
  return view;
}

/** A cursor's ray straight down onto (x, z). */
const down = (x, z) => Float32Array.of(x, 15, z, 0, -1, 0);

/** The line of a soldier at `feet` who aims along `ray`: its segments, their colours, and the gun's tip it must leave. */
function lineOf(feet, ray) {
  const line = new AimLine(world, GUN, CLOSE, BODY);
  line.update(null, blockOf(feet), 1, ray, true, true, 1);
  const tip = new Float32Array(3);
  expect(gunTip(Float32Array.of(feet[0], feet[1], feet[2], line.turn, UP), BODY, tip)).toBe(true);
  return {
    segments: Array.from({ length: line.count }, (_, at) => Array.from(line.points.subarray(at * 6, at * 6 + 6))),
    colours: Array.from(line.colours.subarray(0, line.count)),
    tip: Array.from(tip),
  };
}

/** One segment against the numbers it must be, to a tenth of a millimetre. */
function expectSegment(got, want, name) {
  expect(got, name).toHaveLength(6);
  for (let at = 0; at < 6; at += 1) expect(Math.abs(got[at] - want[at]), `${name}, number ${at}: ${got[at]} for ${want[at]}`).toBeLessThan(1e-4);
}

/** The seven segments of a shot that stops short at `stop` before the aimed point `aim`, with the mark from `floor`. */
function expectShort({ segments, colours, tip }, stop, aim, floor, name) {
  const [sx, sy, sz] = stop;
  const [ax, ay, az] = aim;
  expect(colours, name).toEqual([PLAIN, PLAIN, PLAIN, RED, RED, RED, PLAIN]);
  expectSegment(segments[0], [...tip, sx, sy, sz], `${name}: the line to the stop`);
  expectSegment(segments[1], [sx - DOT_M, sy, sz, sx + DOT_M, sy, sz], `${name}: the dot`);
  expectSegment(segments[2], [sx, sy, sz - DOT_M, sx, sy, sz + DOT_M], `${name}: the dot`);
  expectSegment(segments[3], [sx, sy, sz, ax, ay, az], `${name}: the red part`);
  expectSegment(segments[4], [ax - DOT_M, ay, az - DOT_M, ax + DOT_M, ay, az + DOT_M], `${name}: the red mark`);
  expectSegment(segments[5], [ax - DOT_M, ay, az + DOT_M, ax + DOT_M, ay, az - DOT_M], `${name}: the red mark`);
  expectSegment(segments[6], [sx, floor, sz, sx, sy, sz], `${name}: the upright mark under the stop`);
}

test("the game's own content is what these cases stand on: the scene's shapes, the gun at 1.36 m, the close aim at 0.3 m", () => {
  expect(world?.count).toBe(27);
  expect([GUN, CLOSE, BODY]).toEqual([1.36, 0.3, 1.8]);
  const corners = (id) => {
    const at = 3 * (world?.ids.indexOf(id) ?? -1);
    return [...(world?.min.subarray(at, at + 3) ?? []), ...(world?.max.subarray(at, at + 3) ?? [])].map((corner) => Math.round(corner * 100) / 100);
  };
  expect(corners("yard_thin_wall")).toEqual([30, 0, 4, 30.2, 2.5, 10]);
  expect(corners("yard_platform_steep")).toEqual([45, 0, 10, 49, 1.5, 14]);
  expect(corners("street_cover_wall")).toEqual([-6, 0, 3, -2.9, 1, 3.45]);
  expect([corners("yard_window_sill"), corners("yard_window_lintel")]).toEqual([[65.5, 0, 13, 66.5, 0.9, 13.2], [65.5, 2.1, 13, 66.5, 2.5, 13.2]]);
});

test("his step 2: a cursor through the middle of the window's hole: the line passes through it, level, with no red", () => {
  // From the wall's north side; the ray goes down through the hole's middle (66, 1.5, 13.1) and lands on the floor beyond.
  const through = lineOf([66, 0, 16], Float32Array.of(66, 3, 16.1, 0, -0.5, -1));
  expect(through.colours).toEqual([PLAIN, PLAIN]);
  expectSegment(through.segments[0], [...through.tip, 66, GUN, 10.1], "the line");
  expectSegment(through.segments[1], [66, 0, 10.1, 66, GUN, 10.1], "the upright mark");
  // The line's end lies beyond the wall (z 13 to 13.2), and its height is inside the hole (0.9 to 2.1 m).
  expect(through.segments[0][5]).toBeLessThan(13);
  expect(GUN > 0.9 && GUN < 2.1).toBe(true);
});

test("his step 3: the floor beyond the window: the line runs level at the gun's height and the upright mark joins it to the spot", () => {
  const beyond = lineOf([66, 0, 16], down(66, 9));
  expect(beyond.colours).toEqual([PLAIN, PLAIN]);
  expectSegment(beyond.segments[0], [...beyond.tip, 66, GUN, 9], "the line");
  expectSegment(beyond.segments[1], [66, 0, 9, 66, GUN, 9], "the upright mark");
});

test("his step 4: the top of the cover wall and a roof: the line goes to that very point, and no mark stands under it", () => {
  const top = lineOf([-4.5, 0, 0], down(-4.5, 3.2));
  expect(top.colours).toEqual([PLAIN]);
  expectSegment(top.segments[0], [...top.tip, -4.5, 1, 3.2], "the cover wall's top");
  // The south half of the first house's roof, which rises from 2.6 m at its eave (z -3.6) to 4.7 m at its ridge (z -5.8).
  const roof = lineOf([-9, 0, 0], down(-9, -4.5));
  expect(roof.colours).toEqual([PLAIN]);
  const slope = 2.6 + (2.1 * 0.9) / 2.2;
  expect(Math.abs(roof.segments[0][4] - slope)).toBeLessThan(0.01);
  expectSegment(roof.segments[0], [...roof.tip, -9, roof.segments[0][4], -4.5], "the roof");
});

test("his step 8: the shot that stops short: at the thin wall and at the steep platform's side the line ends at the stop with its dot, red runs on to the aimed point, and the mark stands under the stop", () => {
  // About 4 m west of the thin wall, aiming at the floor about 1 m east of it: the level shot meets the wall's west face.
  expectShort(lineOf([26, 0, 7], down(31.2, 7)), [30, GUN, 7], [31.2, GUN, 7], 0, "the thin wall");
  // Beside the steep platform's east side, aiming at its 1.5 m top: the shot, rising a little, meets the side first.
  const rise = (1.5 - GUN) * (1.5 / 3.5);
  expectShort(lineOf([50.5, 0, 12], down(47, 12)), [49, GUN + rise, 12], [47, 1.5, 12], 0, "the steep platform's side");
});

test("his step 8, the other way: the floor beyond the 1.0 m cover wall: the line passes over it, with no red", () => {
  const over = lineOf([-4.5, 0, 0], down(-4.5, 6));
  expect(over.colours).toEqual([PLAIN, PLAIN]);
  expectSegment(over.segments[0], [...over.tip, -4.5, GUN, 6], "the line");
  expectSegment(over.segments[1], [-4.5, 0, 6, -4.5, GUN, 6], "the upright mark");
});
