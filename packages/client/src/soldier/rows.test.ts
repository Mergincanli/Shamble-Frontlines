import { BLOCK_BYTES, BLOCK_LAYOUT } from "@shamble/types";
import { expect, test } from "vitest";
import { blendRows, DOWN, drawnOthers, GUN_NONE, GUN_READY, GUN_SPRINTING, GUN_WAITING, NO_SOLDIER, NONE, OWN_AIM_HELD, ownAim, ownAimCm, ownFacing, ownGun, ownId, ownPose, ownSlot, POSE, postUsed, readHealth, readOwn, ROWS, SOLDIER_AIMING, SOLDIER_ALIVE as ALIVE, SOLDIER_GROUNDED, SOLDIER_OCCUPIED as OCCUPIED, SOLDIER_SPRINTING, soldierCount, turnOwn, UP } from "./rows.ts";

const SOLDIERS = BLOCK_LAYOUT.soldiers;
const FIELD = SOLDIERS.fields;
const OWN = BLOCK_LAYOUT.own;

/** A soldier's id as `SoldierId::to_bits` gives it: his slot in the high 16 bits, his generation in the low 16. */
const idOf = (slot: number, generation: number): number => ((slot << 16) | generation) >>> 0;

interface Row {
  slot: number;
  generation?: number;
  at: [number, number, number];
  facing?: [number, number];
  flags?: number;
}

/** The facing a row gets when a test names none: toward +z. */
const AHEAD: [number, number] = [0, 1];

/** A crafted block: these rows, every other row free, the owner's soldier as given, and the header's count as given. */
function block(rows: readonly Row[], own = 0xffff_ffff, count = rows.length): DataView {
  const view = new DataView(new ArrayBuffer(BLOCK_BYTES));
  view.setUint32(BLOCK_LAYOUT.header.fields.soldier_count.offset, count, true);
  view.setUint32(OWN.offset + OWN.fields.soldier.offset, own, true);
  for (const { slot, generation = 1, at, facing = AHEAD, flags = OCCUPIED | ALIVE } of rows) {
    const start = SOLDIERS.offset + slot * SOLDIERS.stride;
    view.setUint32(start + FIELD.id.offset, idOf(slot, generation), true);
    view.setFloat32(start + FIELD.pos_x.offset, at[0], true);
    view.setFloat32(start + FIELD.pos_y.offset, at[1], true);
    view.setFloat32(start + FIELD.pos_z.offset, at[2], true);
    view.setFloat32(start + FIELD.facing_x.offset, facing[0], true);
    view.setFloat32(start + FIELD.facing_z.offset, facing[1], true);
    view.setUint8(start + FIELD.flags.offset, flags);
  }
  return view;
}

/** The poses of a frame, and one row's as numbers. */
function poses(older: DataView | null, newer: DataView | null, share: number): Float32Array {
  const out = new Float32Array(ROWS * POSE).fill(77);
  blendRows(older, newer, share, out);
  return out;
}
const pose = (all: Float32Array, row: number): number[] => [...all.subarray(row * POSE, row * POSE + POSE)];
const states = (all: Float32Array): number[] => Array.from({ length: ROWS }, (_, row) => all[row * POSE + 4] ?? -1);

test("the rows are the block's: 48 of 44 bytes, and a pose is five numbers", () => {
  expect([ROWS, SOLDIERS.stride, POSE, NONE, UP, DOWN]).toEqual([48, 44, 5, 0, 1, 2]);
});

test("a view whose buffer was given away is no block: nothing is read from it, and nothing throws", () => {
  const view = block([{ slot: 5, generation: 2, at: [1, 0, 1] }], idOf(5, 2));
  expect(ownSlot(view)).toBe(5);
  structuredClone(view.buffer, { transfer: [view.buffer as ArrayBuffer] });
  expect(view.buffer.byteLength).toBe(0);
  expect([ownSlot(view), readOwn(view), soldierCount(view), ownAim(view, new Float32Array(3)), ownPose(view, view, 0.5, new Float32Array(POSE))]).toEqual([-1, null, 0, false, false]);
  expect(states(poses(view, view, 0.5))).toEqual(Array(ROWS).fill(NONE));
});

test("no block, or a view too short to be one, draws no soldier", () => {
  expect(states(poses(null, null, 0.5))).toEqual(Array(ROWS).fill(NONE));
  const short = new DataView(new ArrayBuffer(BLOCK_BYTES - 1));
  expect(states(poses(null, short, 1))).toEqual(Array(ROWS).fill(NONE));
  // A short older block is no older block: the soldier is placed where the newer one has him.
  const newer = block([{ slot: 0, at: [4, 0, 2] }]);
  expect(pose(poses(short, newer, 0.25), 0)).toEqual([4, 0, 2, 0, UP]);
});

test("a soldier both blocks hold stands between his two places by the share, and turns the shorter way round", () => {
  const older = block([{ slot: 3, at: [0, 0, 0], facing: [0, 1] }]);
  const newer = block([{ slot: 3, at: [2, 1, -4], facing: [1, 0] }]);
  expect(pose(poses(older, newer, 0), 3)).toEqual([0, 0, 0, 0, UP]);
  expect(pose(poses(older, newer, 1), 3)).toEqual([2, 1, -4, Math.fround(Math.PI / 2), UP]);
  const quarter = pose(poses(older, newer, 0.25), 3);
  expect(quarter.slice(0, 3)).toEqual([0.5, 0.25, -1]);
  expect(quarter[3]).toBeCloseTo(Math.PI / 8, 6);
  // A share outside 0 to 1 is held to it: never before the older place, never past the newer.
  expect(pose(poses(older, newer, -3), 3).slice(0, 3)).toEqual([0, 0, 0]);
  expect(pose(poses(older, newer, 7), 3).slice(0, 3)).toEqual([2, 1, -4]);
  // Across the back: from 170 degrees to -170 is 20 degrees through 180, not 340 the other way.
  const radians = (degrees: number): [number, number] => [Math.sin((degrees * Math.PI) / 180), Math.cos((degrees * Math.PI) / 180)];
  const from = block([{ slot: 0, at: [0, 0, 0], facing: radians(170) }]);
  const to = block([{ slot: 0, at: [0, 0, 0], facing: radians(-170) }]);
  const half = pose(poses(from, to, 0.5), 0)[3] ?? 0;
  expect(Math.abs(Math.abs(half) - Math.PI)).toBeLessThan(1e-5);
  // A quarter of the way is 175 degrees, as a turn (a whole turn more or less is the same turn).
  const near = pose(poses(from, to, 0.25), 0)[3] ?? 0;
  expect(Math.sin(near)).toBeCloseTo(Math.sin((175 * Math.PI) / 180), 5);
  expect(Math.cos(near)).toBeCloseTo(Math.cos((175 * Math.PI) / 180), 5);
});

// The advisor agent's C1 (29 November): the row carries the facing as a direction, and the page makes the turn from
// it with `Math.atan2`: a soldier who faces +z is not turned, one who faces +x is turned a quarter to the left of
// the clock, as three turns an object about y.
test("the turn is atan2 of the facing: +z is 0, +x a quarter turn, -x a quarter the other way", () => {
  const turn = (facing: [number, number]): number => pose(poses(null, block([{ slot: 0, at: [0, 0, 0], facing }]), 1), 0)[3] ?? Number.NaN;
  expect(turn([0, 1])).toBe(0);
  expect(turn([1, 0])).toBe(Math.fround(Math.PI / 2));
  expect(turn([-1, 0])).toBe(Math.fround(-Math.PI / 2));
  expect(Math.abs(turn([0, -1]))).toBe(Math.fround(Math.PI));
  // A facing of no length is no turn, and still a soldier.
  expect(pose(poses(null, block([{ slot: 0, at: [1, 2, 3], facing: [0, 0] }]), 1), 0)).toEqual([1, 2, 3, 0, UP]);
});

// The advisor agent's P6, condition 3: a row that changes hands is placed, never slid from the old soldier's place.
test("a new soldier in a row is placed where the newer block has him: another generation, or a row that was free", () => {
  const older = block([{ slot: 5, generation: 1, at: [-30, 0, -30] }]);
  const newer = block([{ slot: 5, generation: 2, at: [10, 0, 10], facing: [1, 0] }]);
  for (const share of [0, 0.5, 1]) expect(pose(poses(older, newer, share), 5), `share ${share}`).toEqual([10, 0, 10, Math.fround(Math.PI / 2), UP]);
  const free = block([]);
  for (const share of [0, 0.5]) expect(pose(poses(free, newer, share), 5).slice(0, 3)).toEqual([10, 0, 10]);
  // The same soldier, for comparison, is between the two places.
  const same = block([{ slot: 5, generation: 2, at: [-30, 0, -30] }]);
  expect(pose(poses(same, newer, 0.5), 5).slice(0, 3)).toEqual([-10, 0, -10]);
  // A soldier who left: the newer block's row is free, and he is not drawn at any share.
  expect(states(poses(newer, free, 0.5))).toEqual(Array(ROWS).fill(NONE));
});

// The advisor agent's P6, condition 1: every row is looked at, by its occupied bit, whatever the header's count says.
test("all 48 rows are walked by the occupied bit, not by the header's count", () => {
  const rows: Row[] = [
    { slot: 0, at: [1, 0, 0] },
    { slot: 17, at: [2, 0, 0] },
    { slot: 47, at: [3, 0, 0] },
  ];
  for (const count of [0, 1, 3, 48, 4000]) {
    const drawn = states(poses(null, block(rows, 0xffff_ffff, count), 1));
    expect(drawn.flatMap((state, row) => (state === NONE ? [] : [row])), `count ${count}`).toEqual([0, 17, 47]);
  }
  // A row with a place and an id but no occupied bit is no soldier.
  const ghost = block([{ slot: 9, at: [5, 5, 5], flags: ALIVE }]);
  expect(states(poses(null, ghost, 1))).toEqual(Array(ROWS).fill(NONE));
});

test("a soldier whose alive bit is clear is down, and a row of numbers that are none is no soldier", () => {
  const fallen = block([{ slot: 2, at: [1, 0, 1], flags: OCCUPIED }]);
  expect(pose(poses(null, fallen, 1), 2)).toEqual([1, 0, 1, 0, DOWN]);
  for (const bad of [Number.NaN, Number.POSITIVE_INFINITY]) {
    // A place that is no number; a facing that is none across z, and one across x; and a whole soldier beside them.
    const broken = block([{ slot: 1, at: [0, 0, 0], facing: [1, bad] }, { slot: 2, at: [bad, 0, 1] }, { slot: 3, at: [0, 0, 0], facing: [bad, 1] }, { slot: 4, at: [7, 0, 7] }]);
    expect(states(poses(null, broken, 1)).slice(0, 5)).toEqual([NONE, NONE, NONE, NONE, UP]);
    // The older block's facing is read only on the way between the two blocks. Broken there, across x or across z,
    // he is no soldier at a share below 1; at a share of 1, where the older block is not read, he stands as the
    // newer block has him.
    const was = block([{ slot: 3, at: [0, 0, 0], facing: [bad, 1] }, { slot: 4, at: [7, 0, 7], facing: [1, bad] }]);
    const now = block([{ slot: 3, at: [2, 0, 2], facing: [1, 0] }, { slot: 4, at: [7, 0, 7] }]);
    for (const share of [0, 0.5]) expect(states(poses(was, now, share)).slice(3, 5), `share ${share}`).toEqual([NONE, NONE]);
    expect(pose(poses(was, now, 1), 3)).toEqual([2, 0, 2, Math.fround(Math.PI / 2), UP]);
    expect(pose(poses(was, now, 1), 4)).toEqual([7, 0, 7, 0, UP]);
  }
});

// The advisor agent's C5: an id is `SoldierId::to_bits`, the slot in its high 16 bits; the page reads it `id >>> 16`.
test("the page's own soldier: his slot from the block's own part, or none", () => {
  const rows: Row[] = [{ slot: 5, generation: 2, at: [0, 0, 0] }];
  expect(ownSlot(block(rows, idOf(5, 2)))).toBe(5);
  expect(idOf(5, 2)).toBe(0x0005_0002);
  // Before the server gave him one; another generation in his row; a free row; a slot past the rows; no block.
  expect(ownSlot(block(rows))).toBe(-1);
  expect(ownSlot(block(rows, idOf(5, 3)))).toBe(-1);
  expect(ownSlot(block(rows, idOf(6, 2)))).toBe(-1);
  expect(ownSlot(block(rows, idOf(48, 1)))).toBe(-1);
  expect(ownSlot(block(rows, idOf(0xffff, 0)))).toBe(-1);
  expect(ownSlot(null)).toBe(-1);
  expect(ownSlot(new DataView(new ArrayBuffer(BLOCK_BYTES - 1)))).toBe(-1);
  // The last row is a row.
  expect(ownSlot(block([{ slot: 47, generation: 9, at: [0, 0, 0] }], idOf(47, 9)))).toBe(47);
});

/** A block with the page's own soldier in slot 5 at these places, and his own part as given. */
function ownBlock(at: [number, number, number], own: { flags?: number; aim?: [number, number, number]; stamina?: number; velocity?: [number, number, number]; row?: number; facing?: [number, number] } = {}): DataView {
  const view = block([{ slot: 5, generation: 2, at, flags: own.row ?? OCCUPIED | ALIVE | 4, facing: own.facing ?? AHEAD }], idOf(5, 2));
  const start = SOLDIERS.offset + 5 * SOLDIERS.stride;
  const [vx, vy, vz] = own.velocity ?? [0, 0, 0];
  view.setFloat32(start + FIELD.vel_x.offset, vx, true);
  view.setFloat32(start + FIELD.vel_y.offset, vy, true);
  view.setFloat32(start + FIELD.vel_z.offset, vz, true);
  view.setUint8(OWN.offset + OWN.fields.own_flags.offset, own.flags ?? 0);
  view.setUint8(OWN.offset + OWN.fields.stamina.offset, own.stamina ?? 255);
  const [ax, ay, az] = own.aim ?? [0, 0, 0];
  view.setFloat32(OWN.offset + OWN.fields.aim_x.offset, ax, true);
  view.setFloat32(OWN.offset + OWN.fields.aim_y.offset, ay, true);
  view.setFloat32(OWN.offset + OWN.fields.aim_z.offset, az, true);
  return view;
}

test("the page's own soldier as the frame draws him is his row's pose: the sights' aim line starts where the stand-in stands", () => {
  const older = ownBlock([0, 0, 0]);
  const newer = ownBlock([4, 1, -2]);
  const own = new Float32Array(POSE).fill(77);
  for (const share of [0, 0.25, 1]) {
    expect(ownPose(older, newer, share, own)).toBe(true);
    expect([...own]).toEqual(pose(poses(older, newer, share), 5));
  }
  // No soldier of his: nothing to draw from, and the state says so.
  expect(ownPose(older, block([{ slot: 5, generation: 2, at: [4, 1, -2] }]), 0.5, own)).toBe(false);
  expect(own[4]).toBe(NONE);
  expect(ownPose(null, null, 0.5, own)).toBe(false);
});

test("the aim the server holds for him is read only while he holds one", () => {
  const out = new Float32Array(3).fill(7);
  expect(ownAim(ownBlock([0, 0, 0], { aim: [10.25, 0.5, -3] }), out)).toBe(false);
  expect([...out]).toEqual([7, 7, 7]);
  expect(ownAim(ownBlock([0, 0, 0], { flags: 2, aim: [10.25, 0.5, -3] }), out)).toBe(true);
  expect([...out]).toEqual([10.25, 0.5, -3]);
  // The sprint lock's bit is not the aim's.
  expect(ownAim(ownBlock([0, 0, 0], { flags: 1, aim: [1, 1, 1] }), out)).toBe(false);
  expect(ownAim(null, out)).toBe(false);
});

test("what the readout shows of him: his place, the way he faces, his speed over the ground, his flags, his stamina and his aim", () => {
  const moving = ownBlock([12.5, 0.25, -5], { velocity: [3, 9, -4], stamina: 51, flags: 3, aim: [1, 2, 3], row: OCCUPIED | ALIVE | 8, facing: [1, 0] });
  expect(readOwn(moving)).toEqual({ x: 12.5, y: 0.25, z: -5, facing: Math.PI / 2, speed: 5, grounded: false, sprinting: true, aiming: false, stamina: 0.2, sprintLocked: true, aim: [1, 2, 3] });
  expect(readOwn(ownBlock([1, 0, 1]))).toEqual({ x: 1, y: 0, z: 1, facing: 0, speed: 0, grounded: true, sprinting: false, aiming: false, stamina: 1, sprintLocked: false, aim: null });
  // He aims down the sights by his row's bit 5 (32) alone. The row's bit 4 (16, which the wire uses for his sprint's
  // lock and block.rs never sets in a row) is no aiming; and the owner's "holds an aim point" is another thing: he
  // can hold a point without aiming, and aim before he holds one.
  const sights = (row: number, flags = 0): boolean | undefined => readOwn(ownBlock([0, 0, 0], { row: OCCUPIED | ALIVE | row, flags }))?.aiming;
  expect([sights(SOLDIER_AIMING), sights(16), sights(0, OWN_AIM_HELD), sights(SOLDIER_AIMING | SOLDIER_GROUNDED | 8)]).toEqual([true, false, false, true]);
  expect(readOwn(ownBlock([0, 0, 0], { row: OCCUPIED | ALIVE | SOLDIER_AIMING }))?.aim).toBeNull();
  expect([SOLDIER_AIMING, SOLDIER_GROUNDED, OWN_AIM_HELD]).toEqual([32, 4, 2]);
  // The way he faces is the turn his stand-in is drawn at: toward -x a quarter turn the other way, toward -z a half
  // turn; a facing whose numbers are none reads as no number, never as a way.
  const facing = (way: [number, number]): number | undefined => readOwn(ownBlock([0, 0, 0], { facing: way }))?.facing;
  expect([facing([-1, 0]), facing([0, -1]), facing([Number.NaN, 1])]).toEqual([-Math.PI / 2, Math.PI, Number.NaN]);
  const drawn = new Float32Array(POSE);
  expect(ownPose(null, moving, 1, drawn) && drawn[3]).toBe(Math.fround(Math.PI / 2));
  expect(readOwn(block([{ slot: 5, at: [0, 0, 0] }]))).toBeNull();
  expect(readOwn(null)).toBeNull();
  // The header's count is the match's own number, whatever the rows hold.
  expect([soldierCount(block([], 0xffff_ffff, 12)), soldierCount(null), soldierCount(new DataView(new ArrayBuffer(8)))]).toEqual([12, 0, 0]);
});

// The trigger: the endpoint writes his row's `ready` byte from the simulation's own answer (block.rs); the page reads
// it, and tells the two ways a gun is down apart by his row's sprint flag.
test("his gun is read from his row: up by the `ready` byte, else down in a sprint or in the wait after one; none without a row of his", () => {
  const gun = (ready: number, row = 0): number => {
    const view = ownBlock([0, 0, 0], { row: OCCUPIED | ALIVE | row });
    view.setUint8(SOLDIERS.offset + 5 * SOLDIERS.stride + FIELD.ready.offset, ready);
    return ownGun(view);
  };
  expect([GUN_NONE, GUN_READY, GUN_SPRINTING, GUN_WAITING]).toEqual([0, 1, 2, 3]);
  expect([FIELD.ready.offset, SOLDIER_SPRINTING]).toEqual([38, 8]);
  expect([gun(1), gun(0, SOLDIER_SPRINTING), gun(0), gun(0, SOLDIER_AIMING | SOLDIER_GROUNDED)]).toEqual([GUN_READY, GUN_SPRINTING, GUN_WAITING, GUN_WAITING]);
  // The byte alone says "up": the endpoint never sets it with the sprint flag, and the page does not second-guess it.
  expect(gun(1, SOLDIER_SPRINTING)).toBe(GUN_READY);
  // Another soldier's row with the byte set is not his: no row of his, no block, a view too short.
  const other = block([{ slot: 5, generation: 3, at: [0, 0, 0] }], idOf(5, 2));
  other.setUint8(SOLDIERS.offset + 5 * SOLDIERS.stride + FIELD.ready.offset, 1);
  expect([ownGun(other), ownGun(null), ownGun(new DataView(new ArrayBuffer(BLOCK_BYTES - 1)))]).toEqual([GUN_NONE, GUN_NONE, GUN_NONE]);
});

test("the aim he holds comes back in whole centimetres: every centimetre a command can carry, through the block's own numbers", () => {
  // The block's own encoding (client-endpoint's block.rs): the centimetres as f32, divided by 100 in f32. One
  // division in doubles narrowed once is that f32 division, so the block's bits are written here as the endpoint
  // writes them. Across the map a command carries -32,767 to 32,767 (-32,768 is "no aim yet", which never crosses
  // as a number), and up from the origin's level 0 to 65,535.
  const view = ownBlock([0, 0, 0], { flags: OWN_AIM_HELD });
  const out = new Int32Array(3);
  let wrong = 0;
  for (let cm = -32_767; cm <= 65_535; cm += 1) {
    const across = Math.max(-32_767, Math.min(32_767, cm));
    const up = Math.max(0, cm);
    view.setFloat32(OWN.offset + OWN.fields.aim_x.offset, Math.fround(across / 100), true);
    view.setFloat32(OWN.offset + OWN.fields.aim_y.offset, Math.fround(up / 100), true);
    view.setFloat32(OWN.offset + OWN.fields.aim_z.offset, Math.fround(-across / 100), true);
    if (!ownAimCm(view, out) || out[0] !== across || out[1] !== up || out[2] !== -across) wrong += 1;
  }
  expect(wrong).toBe(0);
  // Only while he holds one: nothing is written otherwise, and the sprint lock's bit is not the aim's.
  out.fill(7);
  expect([ownAimCm(ownBlock([0, 0, 0], { aim: [1, 2, 3] }), out), ownAimCm(ownBlock([0, 0, 0], { flags: 1, aim: [1, 2, 3] }), out), ownAimCm(null, out)]).toEqual([false, false, false]);
  expect([...out]).toEqual([7, 7, 7]);
});

test("his id and the way the server has him face are read for the page's own turn: none without a row of his", () => {
  const mine = ownBlock([1, 0, 1], { facing: [0.6, -0.8] });
  const way = new Float32Array(2).fill(7);
  expect([ownId(mine), ownId(block([{ slot: 5, at: [0, 0, 0] }])), ownId(null)]).toEqual([idOf(5, 2), NO_SOLDIER, NO_SOLDIER]);
  expect(ownFacing(mine, way)).toBe(true);
  expect([...way]).toEqual([Math.fround(0.6), Math.fround(-0.8)]);
  // No row of his, no block, or a facing whose numbers are none: nothing is written.
  way.fill(7);
  const noRow = block([{ slot: 5, generation: 3, at: [0, 0, 0] }], idOf(5, 2));
  expect([ownFacing(noRow, way), ownFacing(null, way), ownFacing(ownBlock([0, 0, 0], { facing: [Number.NaN, 1] }), way)]).toEqual([false, false, false]);
  expect([...way]).toEqual([7, 7]);
});

test("the post the room ran last for a block's tick is read as a whole 32-bit number, to compare around the circle; 0 without a block", () => {
  const used = (post: number): number => {
    const view = ownBlock([0, 0, 0]);
    view.setUint32(BLOCK_LAYOUT.link.offset + BLOCK_LAYOUT.link.fields.post_used.offset, post, true);
    return postUsed(view);
  };
  expect([used(0), used(7), used(0x7fff_ffff), used(0x8000_0000), used(0xffff_ffff)]).toEqual([0, 7, 2_147_483_647, -2_147_483_648, -1]);
  // Around the circle: a post just past a wrap is ahead of one just before it, and that one is behind it.
  expect([(used(1) - used(0xffff_fffe)) | 0, (used(0xffff_fffe) - used(1)) | 0, (used(0x8000_0001) - used(0x7fff_fffe)) | 0]).toEqual([3, -3, 3]);
  // No block, and a view too short to be one.
  expect([postUsed(null), postUsed(new DataView(new ArrayBuffer(8)))]).toEqual([0, 0]);
});

test("the page's own turn is written over the server's for his row alone, and only while he is on his feet", () => {
  const frame = poses(null, block([{ slot: 4, at: [0, 0, 0] }, { slot: 5, generation: 2, at: [1, 0, 1] }, { slot: 6, at: [2, 0, 2], flags: OCCUPIED }], idOf(5, 2)), 1);
  const before = [...frame];
  turnOwn(frame, 5, 1.25);
  expect(frame[5 * POSE + 3]).toBe(1.25);
  expect([...frame].filter((value, at) => value !== before[at])).toEqual([1.25]);
  // A turn that is no number is the server's; a soldier who is down keeps his; no row of his, none.
  const kept = [...frame];
  turnOwn(frame, 5, Number.NaN);
  turnOwn(frame, 5, Number.POSITIVE_INFINITY);
  turnOwn(frame, 6, 2);
  turnOwn(frame, 7, 2);
  turnOwn(frame, -1, 2);
  turnOwn(frame, ROWS, 2);
  expect([...frame]).toEqual(kept);
  expect([frame[6 * POSE + 4], frame[7 * POSE + 4]]).toEqual([DOWN, NONE]);
});

// The dummy and the hit: the bodies the sights' copy casts among (the advisor agent's condition 18).
test("every row's health comes from its own row in hundredths, and is 0 without a block", () => {
  const view = block([{ slot: 2, at: [0, 0, 0] }, { slot: 47, at: [1, 0, 1] }]);
  view.setUint32(SOLDIERS.offset + 2 * SOLDIERS.stride + FIELD.health.offset, 10_000, true);
  view.setUint32(SOLDIERS.offset + 47 * SOLDIERS.stride + FIELD.health.offset, 4_321, true);
  const health = new Uint32Array(ROWS).fill(7);
  readHealth(view, health);
  expect([health[2], health[47], health.reduce((sum, one) => sum + one, 0)]).toEqual([10_000, 4_321, 14_321]);
  readHealth(null, health);
  expect(health.every((one) => one === 0)).toBe(true);
});

test("the others who stand, for the sights' bodies: every occupied, living row but his own, in the rows' order, as many as the lists hold", () => {
  const slots = new Int32Array(ROWS - 1).fill(-1);
  const feet = new Float32Array(3 * (ROWS - 1)).fill(-1);
  const view = block(
    [
      { slot: 2, at: [1.5, 0, -2.25] },
      { slot: 5, at: [3, 0, 4], flags: OCCUPIED },
      { slot: 7, generation: 3, at: [5, 0, 6] },
      { slot: 9, at: [7.1, 0.55, -8.3] },
    ],
    idOf(7, 3),
  );
  const scratch = new Float32Array(POSE);
  const drawn = (newer: DataView | null, into = slots, places = feet, older: DataView | null = null, share = 1): number => drawnOthers(older, newer, share, scratch, into, places);
  // His row (7) and the one who is down (5) are left out; of one block alone the feet are its own bits.
  expect(drawn(view)).toBe(2);
  expect([...slots.slice(0, 3)]).toEqual([2, 9, -1]);
  expect([...feet.slice(0, 7)]).toEqual([1.5, 0, -2.25, Math.fround(7.1), Math.fround(0.55), Math.fround(-8.3), -1]);
  // Lists that hold one: the first only, and nothing written past them.
  const one = new Int32Array(1);
  const oneFeet = new Float32Array(3);
  expect(drawn(view, one, oneFeet)).toBe(1);
  expect([one[0], ...oneFeet]).toEqual([2, 1.5, 0, -2.25]);
  // Between two blocks each stands where `blendRows` draws him: half-way here, and whole at his own place when new.
  const before = block([{ slot: 2, at: [0.5, 0, -4.25] }, { slot: 9, generation: 8, at: [0, 0, 0] }]);
  expect(drawn(view, slots, feet, before, 0.5)).toBe(2);
  expect([...feet.slice(0, 4)]).toEqual([1, 0, -3.25, Math.fround(7.1)]);
  // With no soldier of his own, every standing row is another's; with no block, or one too short, none.
  expect(drawn(block([{ slot: 2, at: [0, 0, 0] }, { slot: 7, at: [1, 0, 1] }]))).toBe(2);
  expect([drawn(null), drawn(new DataView(new ArrayBuffer(8)))]).toEqual([0, 0]);
});
