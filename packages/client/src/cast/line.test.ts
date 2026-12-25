import { BLOCK_BYTES, BLOCK_LAYOUT, type Shape } from "@shamble/types";
import { expect, test } from "vitest";
import { PLAIN_LINES_MOST, PLAIN_LINE_DARK, PLAIN_LINE_PLAIN, PLAIN_LINE_RED } from "../picture.ts";
import { OWN_AIM_HELD, SOLDIER_ALIVE, SOLDIER_OCCUPIED, UP } from "../soldier/rows.ts";
import { gunTip } from "../soldier/stand-in.ts";
import { facingToward } from "./cast.ts";
import { add } from "./f32.ts";
import { AimLine, DARK, FLOOR_ABOVE_M, LINE_REACH_M, MARK_FROM_M, PLAIN, RED, SEGMENTS_MOST, floorUnder } from "./line.ts";
import { type CastWorld, buildCastWorld } from "./world.ts";

// The sights' line and the page's own turn (line.ts) on worlds and blocks built here: the seed, each keep, the
// turn, when nothing is turned or drawn, the floor under a point, and the segments of the plain cases. The line on
// the real test scene, case by case as his Brave list walks it, is line-scene.test.mjs's.

const SOLDIERS = BLOCK_LAYOUT.soldiers;
const FIELD = SOLDIERS.fields;
const OWN = BLOCK_LAYOUT.own;
/** The movement table's numbers these tests run on: the gun's height, the close aim, his body's height. */
const GUN = 1.36;
const CLOSE = 0.3;
const BODY = 1.8;
/** His row, and his id as `SoldierId::to_bits` gives it. */
const SLOT = 5;
const idOf = (generation: number): number => ((SLOT << 16) | generation) >>> 0;

interface Him {
  at: [number, number, number];
  facing?: [number, number];
  /** The aim the server holds for him, in centimetres; none when left out. */
  aim?: [number, number, number];
  generation?: number;
  flags?: number;
  /** The post the room ran last for the block's tick (`link.post_used`), around the 32-bit circle; 0 when left out. */
  used?: number;
  /** Whether his gun is up (his row's `ready`); it is when left out. */
  ready?: boolean;
}

/** A block with the page's own soldier in it, as the endpoint writes him. */
function blockOf({ at, facing = [0, 1], aim, generation = 1, flags = SOLDIER_OCCUPIED | SOLDIER_ALIVE, used = 0, ready = true }: Him): DataView {
  const view = new DataView(new ArrayBuffer(BLOCK_BYTES));
  const start = SOLDIERS.offset + SLOT * SOLDIERS.stride;
  view.setUint32(BLOCK_LAYOUT.link.offset + BLOCK_LAYOUT.link.fields.post_used.offset, used, true);
  view.setUint32(OWN.offset + OWN.fields.soldier.offset, idOf(generation), true);
  view.setUint32(start + FIELD.id.offset, idOf(generation), true);
  view.setFloat32(start + FIELD.pos_x.offset, at[0], true);
  view.setFloat32(start + FIELD.pos_y.offset, at[1], true);
  view.setFloat32(start + FIELD.pos_z.offset, at[2], true);
  view.setFloat32(start + FIELD.facing_x.offset, facing[0], true);
  view.setFloat32(start + FIELD.facing_z.offset, facing[1], true);
  view.setUint8(start + FIELD.flags.offset, flags);
  view.setUint8(start + FIELD.ready.offset, ready ? 1 : 0);
  if (aim !== undefined) {
    view.setUint8(OWN.offset + OWN.fields.own_flags.offset, OWN_AIM_HELD);
    view.setFloat32(OWN.offset + OWN.fields.aim_x.offset, Math.fround(aim[0] / 100), true);
    view.setFloat32(OWN.offset + OWN.fields.aim_y.offset, Math.fround(aim[1] / 100), true);
    view.setFloat32(OWN.offset + OWN.fields.aim_z.offset, Math.fround(aim[2] / 100), true);
  }
  return view;
}

const box = (id: string, min: [number, number, number], max: [number, number, number]): Shape => ({ id, type: "box", min, max });
const ramp = (id: string, rises_toward: "+x" | "-x" | "+z" | "-z", min: [number, number, number], max: [number, number, number]): Shape => ({ id, type: "ramp", rises_toward, min, max });

/** The copy's world of a made map. */
function worldOf(shapes: Shape[]): CastWorld {
  const world = buildCastWorld({ id: "made", bounds: { min: [-32, 0, -24], max: [80, 20, 24] }, spawns: [], shapes, regions: [] });
  if (world === null) throw new Error("the copy refused a made map");
  return world;
}

/** No ray, as the page posts before a frame of the match is drawn; and a cursor's ray straight down onto (x, z). */
const NO_RAY = new Float32Array(6);
const down = (x: number, z: number): Float32Array => Float32Array.of(x, 15, z, 0, -1, 0);
/** The turn a facing gives, as the picture draws it. */
const turnOf = (x: number, z: number): number => Math.atan2(x, z);
/** A frame's segments, six numbers each, and their colours. */
const segments = (line: AimLine): number[][] => Array.from({ length: line.count }, (_, at) => Array.from(line.points.subarray(at * 6, at * 6 + 6)));
const colours = (line: AimLine): number[] => Array.from(line.colours.subarray(0, line.count));
/** The gun's tip of a standing figure at `at`, turned to `turn`: the stand-in's own answer. */
function tipOf(at: [number, number, number], turn: number): number[] {
  const tip = new Float32Array(3);
  expect(gunTip(Float32Array.of(at[0], at[1], at[2], turn, UP), BODY, tip)).toBe(true);
  return Array.from(tip);
}

const EMPTY = worldOf([]);
const G = Math.fround(GUN);
/**
 * The height of the floor under the point (x, y, z), each number narrowed to f32 as a line's end holds it: what
 * `floorUnder` writes at y, after its x and z are seen to be the point's own.
 */
function floorAt(world: CastWorld, x: number, y: number, z: number): number {
  const point = Float32Array.of(x, y, z);
  const under = new Float32Array(3).fill(Number.NaN);
  floorUnder(world, point, under);
  expect([under[0], under[2]]).toEqual([point[0], point[2]]);
  return under[1] ?? Number.NaN;
}

test("the line's segments fit the picture's plain lines, its colours are the picture's two, and it is drawn as far as the aim reaches", () => {
  expect(SEGMENTS_MOST).toBeLessThanOrEqual(PLAIN_LINES_MOST);
  expect([PLAIN, RED, DARK]).toEqual([PLAIN_LINE_PLAIN, PLAIN_LINE_RED, PLAIN_LINE_DARK]);
  expect(LINE_REACH_M).toBe(400);
  const line = new AimLine(EMPTY, GUN, CLOSE, BODY);
  expect([line.points.length, line.colours.length, line.count, line.turn]).toEqual([SEGMENTS_MOST * 6, SEGMENTS_MOST, 0, Number.NaN]);
});

test("with a gun the line reaches its range as the simulation holds it, with none the aim's reach; while his gun is not up its plain parts are darker", () => {
  // Along a kept facing on open ground the shot runs to its reach: the gun's range, narrowed to 32 bits as
  // `Gun::take` holds it; with no gun, the aim's 400 m.
  const him = blockOf({ at: [0, 0, 0], facing: [1, 0] });
  const ends = (line: AimLine): number[][] => {
    line.update(null, him, 1, NO_RAY, true, true, 1);
    return segments(line).map((segment) => segment.slice(3));
  };
  expect(ends(new AimLine(EMPTY, GUN, CLOSE, BODY, Math.fround(55)))).toEqual([[55, G, 0], [55, G, 0]]);
  expect(ends(new AimLine(EMPTY, GUN, CLOSE, BODY, Math.fround(40.3)))).toEqual([[Math.fround(40.3), G, 0], [Math.fround(40.3), G, 0]]);
  expect(ends(new AimLine(EMPTY, GUN, CLOSE, BODY))).toEqual([[LINE_REACH_M, G, 0], [LINE_REACH_M, G, 0]]);
  // A swap: the same line then reaches as far as the gun he took up, and back.
  const swapped = new AimLine(EMPTY, GUN, CLOSE, BODY, Math.fround(55));
  for (const reach of [300, 55]) {
    swapped.reachM = reach;
    expect(ends(swapped)).toEqual([[reach, G, 0], [reach, G, 0]]);
  }
  // His gun down (the wait after a sprint or a swap): the same line, darker; a short shot's red stays red.
  const line = new AimLine(EMPTY, GUN, CLOSE, BODY);
  line.update(null, blockOf({ at: [0, 0, 0], ready: false }), 1, down(5, 0), true, true, 1);
  expect([segments(line), colours(line)]).toEqual([
    [
      [...tipOf([0, 0, 0], turnOf(1, 0)), 5, G, 0],
      [5, 0, 0, 5, G, 0],
    ],
    [DARK, DARK],
  ]);
  const short = new AimLine(worldOf([box("wall", [3, 0, -2], [3.2, 3, 2])]), GUN, CLOSE, BODY);
  short.update(null, blockOf({ at: [0, 0, 0], ready: false }), 1, down(6, 0), true, true, 1);
  expect(colours(short)).toEqual([DARK, DARK, DARK, RED, RED, RED, DARK]);
  short.update(null, blockOf({ at: [0, 0, 0] }), 1, down(6, 0), true, true, 1);
  expect(colours(short)).toEqual([PLAIN, PLAIN, PLAIN, RED, RED, RED, PLAIN]);
});

test("the floor under a point: the highest top at most 5 cm above it among the shapes it stands over, else the ground", () => {
  const lip = add(1, FLOOR_ABOVE_M);
  const world = worldOf([
    box("low", [10, 0, -1], [12, 1, 1]),
    box("lip", [0, 0, 10], [2, lip, 12]),
    box("stack_under", [20, 0, 0], [24, 1, 4]),
    box("stack_upper", [21, 1, 1], [23, 1.8, 3]),
    box("wall", [30, 0, 4], [30.2, 2.5, 10]),
    box("pile_a_upper", [61, 0, 1], [62, 1.8, 2]),
    box("pile_b_under", [60, 0, 0], [63, 1, 3]),
  ]);
  expect([floorAt(world, 0, G, 0), floorAt(world, 11, G, 0), floorAt(world, 11, 1, 0)]).toEqual([0, 1, 1]);
  // Of two tops under the point the higher one, whichever the world holds first; beside the upper box, the lower one's.
  expect([floorAt(world, 22, 3, 2), floorAt(world, 20.5, 3, 2)]).toEqual([Math.fround(1.8), 1]);
  expect([floorAt(world, 61.5, 3, 1.5), floorAt(world, 60.5, 3, 1.5)]).toEqual([Math.fround(1.8), 1]);
  // A top exactly 5 cm above the point counts (the sum is taken in f32, as the top is held); one a centimetre more does not.
  expect([floorAt(world, 1, 1, 11), floorAt(world, 1, Math.fround(0.99), 11)]).toEqual([lip, 0]);
  // A point on a wall's side has the ground under it: the wall's top is far above.
  expect(floorAt(world, 30, G, 7)).toBe(0);
  // On a low box's side, within 5 cm of its top, the point counts as over the box whichever way its last bit was
  // rounded, so the answer cannot flip from frame to frame; lower on that side it has the ground under it.
  const outside = 10 - 2 ** -20;
  const inside = 10 + 2 ** -20;
  expect([outside, inside].map((x) => Math.fround(x) !== 10)).toEqual([true, true]);
  expect([outside, 10, inside].map((x) => floorAt(world, x, 0.97, 0))).toEqual([1, 1, 1]);
  expect([outside, 10, inside].map((x) => floorAt(world, x, 0.94, 0))).toEqual([0, 0, 0]);
  // A point a hand's width beside the box (9.9 as f32 holds it) is over nothing.
  expect(floorAt(world, 9.9, 0.97, 0)).toBe(0);
  // The same on a side across z.
  const before = 1 - 2 ** -22;
  const beyond = 1 + 2 ** -22;
  expect([before, beyond].map((z) => Math.fround(z) !== 1)).toEqual([true, true]);
  expect([before, 1, beyond].map((z) => floorAt(world, 11, 0.97, z))).toEqual([1, 1, 1]);
  expect(floorAt(world, 11, 0.97, 1.1)).toBe(0);
});

test("a ramp's floor is its slope at the place, whichever of the four ways it rises", () => {
  const world = worldOf([
    ramp("a", "+x", [40, 0, 0], [44, 2, 2]),
    ramp("b", "-x", [40, 0, 4], [44, 2, 6]),
    ramp("c", "+z", [50, 0, 0], [52, 2, 4]),
    ramp("d", "-z", [54, 0, 0], [56, 2, 4]),
  ]);
  expect([floorAt(world, 41, 3, 1), floorAt(world, 41, 3, 5), floorAt(world, 51, 3, 1), floorAt(world, 55, 3, 1)]).toEqual([0.5, 1.5, 0.5, 1.5]);
  // The slope's own height at each end, and the ground where the slope is more than 5 cm above the point.
  expect([floorAt(world, 40, 3, 1), floorAt(world, 44, 3, 1), floorAt(world, 43, 0.5, 1)]).toEqual([0, 2, 0]);
});

test("a new soldier takes the server's facing and the aim it holds; with no aim on either side his facing stays the server's", () => {
  const line = new AimLine(EMPTY, GUN, CLOSE, BODY);
  // No aim held: he faces as his row says.
  line.update(null, blockOf({ at: [0, 0, 0], facing: [1, 0] }), 1, NO_RAY, false, true, 1);
  expect([line.turn, line.count]).toEqual([turnOf(1, 0), 0]);
  // The same soldier, still no aim on the page or the server: the page has turned him nowhere, so he faces as the
  // server has him.
  line.update(null, blockOf({ at: [0, 0, 0], facing: [0, -1] }), 1, NO_RAY, false, true, 2);
  expect(line.turn).toBe(turnOf(0, -1));
  // Another soldier (a respawn): the server's again, and with an aim held, the facing rule 2i gives from it.
  line.update(null, blockOf({ at: [0, 0, 0], facing: [1, 0], generation: 2 }), 1, NO_RAY, false, true, 3);
  expect(line.turn).toBe(turnOf(1, 0));
  line.update(null, blockOf({ at: [0, 0, 0], facing: [0, -1], generation: 3, aim: [300, 0, 400] }), 1, NO_RAY, false, true, 4);
  const way = new Float32Array(2);
  expect(facingToward(CLOSE, Float32Array.of(0, 0), 300, 0, 400, way)).toBe(true);
  expect(line.turn).toBe(turnOf(way[0] ?? 0, way[1] ?? 0));
});

test("a kept facing comes to the server's once the server has caught up: a turn the server never saw is dropped, and the line with it", () => {
  const line = new AimLine(EMPTY, GUN, CLOSE, BODY);
  // He stands at the origin; the server faces +x and holds an aim by his feet, inside the close aim.
  const server = (used: number): DataView => blockOf({ at: [0, 0, 0], facing: [1, 0], aim: [10, 0, 10], used });
  const feet = down(0.1, 0.1);
  line.update(null, server(4), 1, feet, true, true, 5);
  expect(line.turn).toBe(turnOf(1, 0));
  // One frame's ray out past the close aim, between two of the server's ticks: the page turns him (post 6).
  line.update(null, server(5), 1, down(0, 5), true, true, 6);
  expect(line.turn).toBe(turnOf(0, 1));
  // Back by his feet. The frame's block is one whose tick ran an older post than the turn's: it holds the page's
  // aim again, but its facing is from before the turn, and the page's own stays.
  line.update(null, server(5), 1, feet, true, true, 7);
  expect(line.turn).toBe(turnOf(0, 1));
  // The server ran post 7 (it never ran 6) and still faces +x: his facing is the server's, and stays so.
  line.update(null, server(7), 1, feet, true, true, 8);
  expect(line.turn).toBe(turnOf(1, 0));
  line.update(null, server(8), 1, feet, true, true, 9);
  expect(line.turn).toBe(turnOf(1, 0));
  // The line is the one a page that never turned him draws, to the bit.
  const twin = new AimLine(EMPTY, GUN, CLOSE, BODY);
  twin.update(null, server(8), 1, feet, true, true, 9);
  expect(line.count).toBeGreaterThan(0);
  expect([segments(line), colours(line)]).toEqual([segments(twin), colours(twin)]);
});

test("where the server ran the turning post itself, the kept facing and the server's are one", () => {
  const line = new AimLine(EMPTY, GUN, CLOSE, BODY);
  const feet = down(0.1, 0.1);
  line.update(null, blockOf({ at: [0, 0, 0], facing: [1, 0], aim: [10, 0, 10], used: 4 }), 1, feet, false, true, 5);
  line.update(null, blockOf({ at: [0, 0, 0], facing: [1, 0], aim: [10, 0, 10], used: 5 }), 1, down(0, 5), false, true, 6);
  // The block of the tick that ran post 6: the server turned as the page did, and holds the far aim.
  line.update(null, blockOf({ at: [0, 0, 0], facing: [0, 1], aim: [0, 0, 500], used: 6 }), 1, feet, false, true, 7);
  expect(line.turn).toBe(turnOf(0, 1));
  line.update(null, blockOf({ at: [0, 0, 0], facing: [0, 1], aim: [10, 0, 10], used: 7 }), 1, feet, false, true, 8);
  expect(line.turn).toBe(turnOf(0, 1));
});

test("while the server holds another aim than the page, a kept facing stays the page's own: the two meet when both hold one aim", () => {
  const line = new AimLine(EMPTY, GUN, CLOSE, BODY);
  const at: [number, number, number] = [0, 0, 0];
  // The server faces +x toward a far aim; the page turns him to +z from a ray the server never ran (post 2).
  line.update(null, blockOf({ at, facing: [1, 0], aim: [500, 0, 0], used: 1 }), 1, down(0, 5), false, true, 2);
  expect(line.turn).toBe(turnOf(0, 1));
  // The cursor comes inside the close aim. The server has run a later post, but its block still holds the far aim.
  line.update(null, blockOf({ at, facing: [1, 0], aim: [500, 0, 0], used: 3 }), 1, down(0.1, 0.1), false, true, 4);
  expect(line.turn).toBe(turnOf(0, 1));
  // The cursor moves inside the close aim: the server's aim is one move behind the page's.
  line.update(null, blockOf({ at, facing: [1, 0], aim: [10, 0, 10], used: 4 }), 1, down(-0.1, 0.1), false, true, 5);
  expect(line.turn).toBe(turnOf(0, 1));
  // The cursor rests: both hold one aim, and his facing is the server's.
  line.update(null, blockOf({ at, facing: [1, 0], aim: [-10, 0, 10], used: 5 }), 1, down(-0.1, 0.1), false, true, 6);
  expect(line.turn).toBe(turnOf(1, 0));
  // The server holds no aim while the page holds one: not one aim.
  const none = new AimLine(EMPTY, GUN, CLOSE, BODY);
  none.update(null, blockOf({ at, facing: [1, 0], used: 1 }), 1, down(0, 5), false, true, 2);
  none.update(null, blockOf({ at, facing: [1, 0], used: 3 }), 1, down(0.1, 0.1), false, true, 4);
  expect(none.turn).toBe(turnOf(0, 1));
  // An aim over the same spot at another height (a point on a shape, not on the floor) is another aim.
  const high = new AimLine(EMPTY, GUN, CLOSE, BODY);
  high.update(null, blockOf({ at, facing: [1, 0], used: 1 }), 1, down(0, 5), false, true, 2);
  high.update(null, blockOf({ at, facing: [1, 0], aim: [10, 5, 10], used: 3 }), 1, down(0.1, 0.1), false, true, 4);
  expect(high.turn).toBe(turnOf(0, 1));
});

test("an aim that turns him is the page's own turn from where he is drawn, whatever a caught-up block holds for a facing", () => {
  const line = new AimLine(EMPTY, GUN, CLOSE, BODY);
  // He walks along x: drawn halfway between the two blocks, while the server's facing is from the newer's place.
  const older = blockOf({ at: [0, 0, 0], facing: [0, 1], aim: [50, 0, 400], used: 8 });
  const newer = blockOf({ at: [1, 0, 0], facing: [-0.124, 0.992], aim: [50, 0, 400], used: 9 });
  line.update(older, newer, 0.5, down(0.5, 4), false, true, 9);
  expect(line.turn).toBe(turnOf(0, 1));
  // And leaving the close aim after the two met: rule 2i again, at once.
  const still = blockOf({ at: [0, 0, 0], facing: [1, 0], aim: [10, 0, 10], used: 12 });
  const met = new AimLine(EMPTY, GUN, CLOSE, BODY);
  met.update(null, still, 1, down(0.1, 0.1), false, true, 12);
  expect(met.turn).toBe(turnOf(1, 0));
  met.update(null, still, 1, down(0, 5), false, true, 13);
  expect(met.turn).toBe(turnOf(0, 1));
});

test("the two posts are compared around the 32-bit circle", () => {
  const feet = down(0.1, 0.1);
  const server = (used: number): DataView => blockOf({ at: [0, 0, 0], facing: [1, 0], aim: [10, 0, 10], used });
  for (const [turned, behind, ahead] of [
    [0xffff_fffe, 0xffff_fff0, 1],
    [0x7fff_fffe, 0x7fff_fff0, 0x8000_0001],
    [3, 0xffff_fffd, 3],
  ] as const) {
    const line = new AimLine(EMPTY, GUN, CLOSE, BODY);
    line.update(null, server(behind), 1, down(0, 5), false, true, turned | 0);
    expect(line.turn, `${turned}`).toBe(turnOf(0, 1));
    line.update(null, server(behind), 1, feet, false, true, (turned + 1) | 0);
    expect(line.turn, `${turned}: a block behind the turn`).toBe(turnOf(0, 1));
    line.update(null, server(ahead), 1, feet, false, true, (turned + 2) | 0);
    expect(line.turn, `${turned}: a block at the turn or past it`).toBe(turnOf(1, 0));
  }
});

test("the turn is the copy's facing toward this frame's aim, and a ray that aims at nothing leaves the aim he holds", () => {
  const line = new AimLine(EMPTY, GUN, CLOSE, BODY);
  const him = blockOf({ at: [2, 0, -3] });
  const way = new Float32Array(2);
  for (const [x, z] of [[7, -3], [2, 9], [-10, -3], [2, -20], [9.37, 4.11], [-3.05, -7.6], [2.31, -3]] as const) {
    line.update(him, him, 0.5, down(x, z), false, true, 1);
    expect(facingToward(CLOSE, Float32Array.of(2, -3), Math.round(x * 100), 0, Math.round(z * 100), way)).toBe(true);
    expect(line.turn, `${x} ${z}`).toBe(turnOf(way[0] ?? 0, way[1] ?? 0));
  }
  // No ray, and a ray up into the sky: the aim he holds stays, and so does his turn.
  const held = line.turn;
  line.update(him, him, 0.5, NO_RAY, false, true, 1);
  line.update(him, him, 0.5, Float32Array.of(0, 5, 0, 0, 1, 0), false, true, 1);
  expect(line.turn).toBe(held);
});

test("an aim nearer than the close aim keeps his facing, one at exactly that distance turns him, and so does the nearest aim of all past 2 cm", () => {
  const him = blockOf({ at: [0, 0, 0], facing: [1, 0] });
  const line = new AimLine(EMPTY, GUN, CLOSE, BODY);
  line.update(null, him, 1, down(0, 0.29), false, true, 1);
  expect(line.turn).toBe(turnOf(1, 0));
  line.update(null, him, 1, down(0, 0.3), false, true, 1);
  expect(line.turn).toBe(turnOf(0, 1));
  // With no close aim in the content, only an aim on top of him keeps it.
  const near = new AimLine(EMPTY, GUN, 0, BODY);
  near.update(null, him, 1, down(0, 0.02), false, true, 1);
  expect(near.turn).toBe(turnOf(1, 0));
  near.update(null, him, 1, down(0, 0.03), false, true, 1);
  expect(near.turn).toBe(turnOf(0, 1));
});

test("nothing is turned or drawn while he is down, has no row, the blocks are a replay's or there is no world; a line only while he aims", () => {
  const up = blockOf({ at: [0, 0, 0], facing: [1, 0], aim: [500, 0, 0] });
  const down_ = blockOf({ at: [0, 0, 0], facing: [1, 0], aim: [500, 0, 0], flags: SOLDIER_OCCUPIED });
  const line = new AimLine(EMPTY, GUN, CLOSE, BODY);
  line.update(null, up, 1, NO_RAY, true, true, 1);
  expect([line.turn, line.count]).toEqual([turnOf(1, 0), 2]);
  line.update(null, up, 1, NO_RAY, false, true, 1);
  expect([line.turn, line.count]).toEqual([turnOf(1, 0), 0]);
  for (const [newer, live] of [[down_, true], [null, true], [up, false]] as const) {
    line.update(null, newer, 1, NO_RAY, true, live, 1);
    expect([line.turn, line.count]).toEqual([Number.NaN, 0]);
  }
  // No world (a map the copy refuses): the server's facing stands, however the block's aim would turn him.
  const blind = new AimLine(null, GUN, CLOSE, BODY);
  blind.update(null, blockOf({ at: [0, 0, 0], facing: [1, 0], aim: [0, 0, 500] }), 1, down(0, 5), true, true, 1);
  expect([blind.turn, blind.count]).toEqual([Number.NaN, 0]);
  // What the page held is dropped with a replay: live again, the same soldier takes the server's once more.
  line.update(null, up, 1, down(0, 5), false, true, 1);
  expect(line.turn).toBe(turnOf(0, 1));
  line.update(null, up, 1, NO_RAY, false, false, 1);
  line.update(null, blockOf({ at: [0, 0, 0], facing: [1, 0] }), 1, NO_RAY, false, true, 1);
  expect(line.turn).toBe(turnOf(1, 0));
});

test("an aim on the floor: the line runs level from the gun's tip to the point over the spot, and the upright mark joins it to the floor", () => {
  const line = new AimLine(EMPTY, GUN, CLOSE, BODY);
  const him = blockOf({ at: [0, 0, 0] });
  line.update(null, him, 1, down(5, 0), true, true, 1);
  // The shot itself flies on past the aimed point to its reach; the line ends over the spot.
  expect(segments(line)).toEqual([
    [...tipOf([0, 0, 0], turnOf(1, 0)), 5, G, 0],
    [5, 0, 0, 5, G, 0],
  ]);
  expect(colours(line)).toEqual([PLAIN, PLAIN]);
  expect(tipOf([0, 0, 0], turnOf(1, 0)).map((part) => Math.round(part * 100) / 100)).toEqual([0.92, 1.36, -0.16]);
  // On a shot his drawn gun jolts back 6 cm: the line's start goes with it, and nothing else of the line or of his turn.
  const [first = [], ...others] = segments(line);
  const turn = line.turn;
  line.update(null, him, 1, down(5, 0), true, true, 1, Float32Array.of(0.06));
  const [jolted = [], ...rest] = segments(line);
  expect(jolted[0]).toBeCloseTo((first[0] ?? 0) - 0.06, 5);
  expect([jolted.slice(1), rest, line.turn]).toEqual([first.slice(1), others, turn]);
});

test("a kept facing: the line runs level along it to where the shot stops, with the mark under that end only where it stands clear of the floor", () => {
  const world = worldOf([box("wall", [30, 0, 4], [30.2, 2.5, 10]), box("shelf", [29, 0, 4], [30, 1.3, 10])]);
  const him = blockOf({ at: [20, 0, 7], facing: [1, 0] });
  const line = new AimLine(world, GUN, CLOSE, BODY);
  line.update(null, him, 1, NO_RAY, true, true, 1);
  // Over the shelf (its top 6 cm under the line) to the wall: the end stands 6 cm over the shelf, so no mark.
  expect(segments(line)).toEqual([[...tipOf([20, 0, 7], turnOf(1, 0)), 30, G, 7]]);
  // An aim 20 cm from his centre, inside the close aim: the shot keeps his facing as his figure does, by the table's
  // number, so the line is the same one and does not run back to the spot at his feet.
  line.update(null, him, 1, down(20.2, 7), true, true, 1);
  expect([line.turn, segments(line)]).toEqual([turnOf(1, 0), [[...tipOf([20, 0, 7], turnOf(1, 0)), 30, G, 7]]]);
  // A gun exactly 0.15 m over the floor at the stop draws no mark; a centimetre higher draws it.
  const bare = worldOf([box("wall", [30, 0, 4], [30.2, 2.5, 10])]);
  const low = new AimLine(bare, MARK_FROM_M, CLOSE, BODY);
  low.update(null, him, 1, NO_RAY, true, true, 1);
  expect(low.count).toBe(1);
  const higher = new AimLine(bare, 0.16, CLOSE, BODY);
  higher.update(null, him, 1, NO_RAY, true, true, 1);
  expect([higher.count, segments(higher)[1]]).toEqual([2, [30, 0, 7, 30, Math.fround(0.16), 7]]);
  expect(colours(higher)).toEqual([PLAIN, PLAIN]);
});

/** His block with another soldier (slot 1) at `at`, standing or down, and the line that meets bodies. */
function among(at: [number, number, number], standing = true): DataView {
  const view = blockOf({ at: [0, 0, 0] });
  const start = SOLDIERS.offset + SOLDIERS.stride;
  view.setUint32(start + FIELD.id.offset, ((1 << 16) | 1) >>> 0, true);
  view.setFloat32(start + FIELD.pos_x.offset, at[0], true);
  view.setFloat32(start + FIELD.pos_y.offset, at[1], true);
  view.setFloat32(start + FIELD.pos_z.offset, at[2], true);
  view.setUint8(start + FIELD.flags.offset, standing ? SOLDIER_OCCUPIED | SOLDIER_ALIVE : SOLDIER_OCCUPIED);
  return view;
}
const meeting = (): AimLine => new AimLine(EMPTY, GUN, CLOSE, BODY, LINE_REACH_M, [0.3, 1.8, 0.6]);

// MOVING-AIM (a), the picture's half (it takes the place of the dummy plan's condition 18): the bodies the line meets
// are the ones this frame draws, between its two blocks, so the line ends on what he sees.
test("the line ends on another soldier where the frame draws him, not where a block has him", () => {
  const ends = (older: DataView | null, newer: DataView, share: number, ray: Float32Array): number[] => {
    const line = meeting();
    line.update(older, newer, share, ray, true, true, 1);
    return segments(line)[0]?.slice(3) ?? [];
  };
  // He walks across the view, 0.8 m between the two blocks: half-way he is drawn at z 0.4, and the ray down onto him
  // there meets his top, so the line rises to it and ends where it enters his near side, 0.3 m before his middle. The
  // same ray over either block alone meets the floor: there the line runs level to the spot, at the gun's height.
  const [from, to] = [among([5, 0, 0]), among([5, 0, 0.8])];
  const [x = 0, y = 0, z = 0] = ends(from, to, 0.5, down(5, 0.4));
  expect(y).toBeGreaterThan(1.7);
  expect(Math.hypot(x - 5, z - 0.4)).toBeCloseTo(0.3, 2);
  const onFloor = [5, Math.fround(GUN), Math.fround(0.4)];
  for (const block of [from, to]) expect(ends(null, block, 1, down(5, 0.4))).toEqual(onFloor);
  // Where he stands in the newer block is the floor in this frame's picture.
  expect(ends(from, to, 0.5, down(5, 0.9))[1]).toBe(onFloor[1]);
  // Down in the newer block, he is drawn down: no body.
  expect(ends(from, among([5, 0, 0.8], false), 0.5, down(5, 0.4))).toEqual(onFloor);
});

test("beside a walker that brushes past him he turns to where it is drawn, and the server's turn parts from his only while it passes", () => {
  // Bodies are pushed apart to 0.8 m, so a hit cylinder's near side is 0.5 m away at the closest: outside the 0.3 m
  // within which an aim turns nobody. Drawn that close he turns to it; a body drawn closer still, he keeps his facing.
  const turned = (z: number, x = 0): number => {
    const line = meeting();
    // The ray comes in level, 1.1 m up, from his side: it meets the near side of the body.
    line.update(null, among([x, 0, z]), 1, Float32Array.of(x, 1.1, 0, 0, 0, 1), false, true, 1);
    return line.turn;
  };
  expect(turned(0.8, 0.2)).toBeCloseTo(turnOf(0.2, 0.5), 2);
  expect(turned(0.6, 0.1)).toBeCloseTo(turnOf(0.1, 0.3), 2);
  expect(turned(0.55, 0.1)).toBe(turnOf(0, 1));
  // The server's aim lies on the same spot of the walker two ticks and a half further on (0.21 m a tick, the most a
  // page of 60 frames a second lags): how far the two turns part, at the closest it passes him and 3 m off.
  const parts = (z: number): number => {
    let most = 0;
    for (let x = -2; x <= 2; x += 0.05) most = Math.max(most, Math.abs(turned(z, x) - turned(z, x + 0.525)) * (180 / Math.PI));
    return most;
  };
  const [close, far] = [parts(0.8), parts(3)];
  console.log(`his drawn turn and the server's part by up to ${close.toFixed(0)} degrees at 0.8 m from a walker and ${far.toFixed(0)} at 3 m`);
  expect(close).toBeLessThan(60);
  expect(far).toBeLessThan(12);
});
