import { BLOCK_BYTES, BLOCK_LAYOUT } from "@shamble/types";

// The soldiers to draw, read from the two blocks a frame lies between (change-set 4c, step 4): numbers only, so a
// test runs it without a renderer, and nothing is allocated per frame. Every row of a block is looked at, by its
// occupied bit: a soldier is drawn where his row stands, never by the header's count. The stand-ins that take these
// numbers are `stand-in.ts`'s.

const SOLDIERS = BLOCK_LAYOUT.soldiers;
const FIELD = SOLDIERS.fields;
const OWN = BLOCK_LAYOUT.own;

/** How many soldiers a block has rows for. */
export const ROWS = SOLDIERS.rows;
/** The numbers one soldier's pose takes in the array `blendRows` fills: x, y, z in metres, the turn in radians, his state. */
export const POSE = 5;
/** A pose's state: no soldier in the row, a soldier on his feet, a soldier who is down. */
export const NONE = 0;
export const UP = 1;
export const DOWN = 2;
/**
 * The row's flag bits (the layout's `flags`), by the wire's names: block.rs hands the wire's bits through its
 * `ROW_FLAG_BITS`. The layout's hash does not cover what a bit means, so `flags.test.mjs` reads Rust's constants
 * from their source and holds these to them.
 */
export const SOLDIER_OCCUPIED = 1;
export const SOLDIER_ALIVE = 2;
export const SOLDIER_GROUNDED = 4;
export const SOLDIER_SPRINTING = 8;
/** He aims down the sights (the wire's bit 5; bit 4, the wire's lock of his sprint, is never set in a row). */
export const SOLDIER_AIMING = 32;
/**
 * The owner's flag bits (the layout's `own_flags`), by block.rs's names: his sprint is locked; he holds an aim; the one
 * try of the reload under way is used up.
 */
export const OWN_SPRINT_LOCKED = 1;
export const OWN_AIM_HELD = 2;
export const OWN_RELOAD_TRIED = 4;
/** The owner's `soldier` before the server has given him one. */
export const NO_SOLDIER = 0xffff_ffff;
/**
 * His gun, as `ownGun` reads it from his row: no row of his; up (the row's `ready` byte, which the endpoint writes
 * from the simulation's own answer, and which stays 1 in the gap between two shots); down while he sprints; and down
 * in the wait after a sprint or a swap of his guns.
 */
export const GUN_NONE = 0;
export const GUN_READY = 1;
export const GUN_SPRINTING = 2;
export const GUN_WAITING = 3;

/**
 * A block rows can be read from: a view of at least a whole block. A view whose buffer has gone back to the Worker
 * is no block: its buffer is empty, which is asked first, because the view's own length then throws.
 */
function whole(block: DataView | null): block is DataView {
  return block !== null && block.buffer.byteLength > 0 && block.byteLength >= BLOCK_BYTES;
}

/** Where row `row` starts in a block. */
function at(row: number): number {
  return SOLDIERS.offset + row * SOLDIERS.stride;
}

/**
 * The turn a facing gives, in radians: 0 faces +z, a quarter turn faces +x (the turn three gives an object about y).
 * A facing whose numbers are no numbers gives none.
 */
function turnOf(block: DataView, start: number): number {
  const x = block.getFloat32(start + FIELD.facing_x.offset, true);
  const z = block.getFloat32(start + FIELD.facing_z.offset, true);
  return Number.isFinite(x) && Number.isFinite(z) ? Math.atan2(x, z) : Number.NaN;
}

/**
 * The slot of the soldier this page plays, from a block's own part, or -1 while he has none: before the server
 * answered, or when the row his id names does not hold that soldier. A soldier's id carries his slot in its high
 * 16 bits (`SoldierId::to_bits`).
 */
export function ownSlot(block: DataView | null): number {
  if (!whole(block)) return -1;
  const id = block.getUint32(OWN.offset + OWN.fields.soldier.offset, true);
  const slot = id >>> 16;
  if (id === NO_SOLDIER || slot >= ROWS) return -1;
  const start = at(slot);
  const occupied = (block.getUint8(start + FIELD.flags.offset) & SOLDIER_OCCUPIED) !== 0;
  return occupied && block.getUint32(start + FIELD.id.offset, true) === id ? slot : -1;
}

/**
 * Every row's pose for this frame into `poses` (`ROWS` times `POSE` numbers): a soldier stands where the newer block
 * has him, blended from where the older one had him by `share` (0 is the older block, 1 the newer), his turn by the
 * shorter way round. A soldier the older block does not have under the same id (he just came, or another soldier
 * took the row) is placed where the newer block has him, never slid there. A row whose numbers are no numbers is no
 * soldier.
 */
export function blendRows(older: DataView | null, newer: DataView | null, share: number, poses: Float32Array): void {
  const from = whole(older) ? older : null;
  const to = whole(newer) ? newer : null;
  for (let row = 0; row < ROWS; row += 1) blendRow(from, to, share, row, poses, row * POSE);
}

/**
 * The page's own soldier as this frame draws him, his pose's `POSE` numbers into `out` from its start: the same
 * numbers `blendRows` gives his row. `false`, with his state written as none, while he has no row.
 */
export function ownPose(older: DataView | null, newer: DataView | null, share: number, out: Float32Array): boolean {
  const slot = ownSlot(newer);
  if (slot < 0 || !whole(newer)) {
    out[4] = NONE;
    return false;
  }
  blendRow(whole(older) ? older : null, newer, share, slot, out, 0);
  return out[4] !== NONE;
}

/**
 * The point the page's own soldier aims at, as the server holds it, x, y, z in metres into `out`: the point the
 * endpoint cast from the cursor's ray. `false`, with nothing written, while he holds no aim.
 */
export function ownAim(block: DataView | null, out: Float32Array): boolean {
  if (!whole(block) || (block.getUint8(OWN.offset + OWN.fields.own_flags.offset) & OWN_AIM_HELD) === 0) return false;
  out[0] = block.getFloat32(OWN.offset + OWN.fields.aim_x.offset, true);
  out[1] = block.getFloat32(OWN.offset + OWN.fields.aim_y.offset, true);
  out[2] = block.getFloat32(OWN.offset + OWN.fields.aim_z.offset, true);
  return true;
}

/**
 * That point as a command carries it, in whole centimetres into `out`. The block holds each of the three as its
 * centimetres divided by 100 in 32 bits (client-endpoint's block.rs); times 100 and rounded, that gives the
 * centimetres back, every one a command can hold (rows.test.ts runs them all). `false`, with nothing written, while
 * he holds no aim.
 */
export function ownAimCm(block: DataView | null, out: Int32Array): boolean {
  if (!whole(block) || (block.getUint8(OWN.offset + OWN.fields.own_flags.offset) & OWN_AIM_HELD) === 0) return false;
  out[0] = Math.round(block.getFloat32(OWN.offset + OWN.fields.aim_x.offset, true) * 100);
  out[1] = Math.round(block.getFloat32(OWN.offset + OWN.fields.aim_y.offset, true) * 100);
  out[2] = Math.round(block.getFloat32(OWN.offset + OWN.fields.aim_z.offset, true) * 100);
  return true;
}

/** The id of the soldier this page plays, from a block's own part: `NO_SOLDIER` before the server gave him one, and without a block. */
export function ownId(block: DataView | null): number {
  return whole(block) ? block.getUint32(OWN.offset + OWN.fields.soldier.offset, true) : NO_SOLDIER;
}

/**
 * The post the room ran last for a block's tick (the layout's `link.post_used`), as a whole 32-bit number, to be
 * compared around the circle; 0 without a block. His row, the aim the server holds and this number are written from
 * one snapshot, with one exception: a snapshot that leaves his soldier out keeps his row as it was while this number
 * moves on (client-endpoint's endpoint.rs). The room leaves him out only while his slot is empty, which no match
 * does today; once a slot can empty (a death, a respawn), whoever reads this beside his row reads that again.
 */
export function postUsed(block: DataView | null): number {
  return whole(block) ? block.getInt32(BLOCK_LAYOUT.link.offset + BLOCK_LAYOUT.link.fields.post_used.offset, true) : 0;
}

/**
 * The way the page's own soldier faces as the server holds it, the vector across the map (x, z) into `out`. `false`,
 * with nothing written, while he has no row or his facing's numbers are no numbers.
 */
export function ownFacing(block: DataView | null, out: Float32Array): boolean {
  const slot = ownSlot(block);
  if (slot < 0 || !whole(block)) return false;
  const x = block.getFloat32(at(slot) + FIELD.facing_x.offset, true);
  const z = block.getFloat32(at(slot) + FIELD.facing_z.offset, true);
  if (!(Number.isFinite(x) && Number.isFinite(z))) return false;
  out[0] = x;
  out[1] = z;
  return true;
}

/**
 * The gun of the page's own soldier, from one block, as one of the four numbers above: his row's `ready` byte and,
 * while that is 0, his row's sprint flag, which tells the sprint from the wait after it. Nothing is made.
 */
export function ownGun(block: DataView | null): number {
  const slot = ownSlot(block);
  if (slot < 0 || !whole(block)) return GUN_NONE;
  const start = at(slot);
  if (block.getUint8(start + FIELD.ready.offset) !== 0) return GUN_READY;
  return (block.getUint8(start + FIELD.flags.offset) & SOLDIER_SPRINTING) !== 0 ? GUN_SPRINTING : GUN_WAITING;
}

/**
 * The page's own turn for its own soldier, written over the server's in a frame's poses (`blendRows`): `turn` in
 * radians at row `slot`, only while he is on his feet. A turn that is no number, or no row of his (a slot the
 * poses do not hold reads no pose), leaves the server's; every other row is never touched.
 */
export function turnOwn(poses: Float32Array, slot: number, turn: number): void {
  if (!Number.isFinite(turn) || poses[slot * POSE + 4] !== UP) return;
  poses[slot * POSE + 3] = turn;
}

/**
 * The other soldiers who stand in this frame's picture, for the sights' cast among their bodies (cast.ts's
 * `CastBodies`; MOVING-AIM (a)): every row that `blendRows` draws on his feet from the same two blocks but the page's
 * own (`ownSlot`), in the rows' order, each one's slot into `slots` and his feet as drawn, x, y, z in metres, into
 * `feet`. The endpoint casts the posted ray among the same bodies (`seen_cases.txt`). The count, at most as many as
 * `slots` holds; 0 without a block. `pose` is room for one pose's `POSE` numbers; nothing is made.
 */
export function drawnOthers(older: DataView | null, newer: DataView | null, share: number, pose: Float32Array, slots: Int32Array, feet: Float32Array): number {
  if (!whole(newer)) return 0;
  const from = whole(older) ? older : null;
  const own = ownSlot(newer);
  let count = 0;
  for (let row = 0; row < ROWS && count < slots.length && 3 * count + 2 < feet.length; row += 1) {
    if (row === own) continue;
    blendRow(from, newer, share, row, pose, 0);
    if (pose[4] !== UP) continue;
    slots[count] = row;
    feet[3 * count] = pose[0] ?? 0;
    feet[3 * count + 1] = pose[1] ?? 0;
    feet[3 * count + 2] = pose[2] ?? 0;
    count += 1;
  }
  return count;
}

/**
 * The soldier `id` as this frame draws him, his pose's `POSE` numbers into `out`: the numbers `blendRows` gives his row.
 * `false` while the newer block has nobody on his feet under that id, generation and all, and for `NO_SOLDIER`.
 */
export function standingPose(older: DataView | null, newer: DataView | null, share: number, id: number, out: Float32Array): boolean {
  const slot = id >>> 16;
  if (!whole(newer) || slot >= ROWS || newer.getUint32(at(slot) + FIELD.id.offset, true) !== id) return false;
  blendRow(whole(older) ? older : null, newer, share, slot, out, 0);
  return out[4] === UP;
}

/** Every row's health in a block, in hundredths of a point, into `out` (`ROWS` numbers); 0 in each without a block. */
export function readHealth(block: DataView | null, out: Uint32Array): void {
  const from = whole(block) ? block : null;
  for (let row = 0; row < ROWS; row += 1) out[row] = from === null ? 0 : from.getUint32(at(row) + FIELD.health.offset, true);
}

/** How many soldiers a block says the match holds (its header's count), or 0 without a block. */
export function soldierCount(block: DataView | null): number {
  return whole(block) ? block.getUint32(BLOCK_LAYOUT.header.fields.soldier_count.offset, true) : 0;
}

/** What the tools show of the page's own soldier, from one block (the readout and the report; never read per frame). */
export interface OwnSoldier {
  /** His feet, in metres. */
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** The way he faces, as the turn his stand-in is drawn at, in radians: 0 faces +z, a quarter turn +x. */
  readonly facing: number;
  /** His speed over the ground, in metres a second. */
  readonly speed: number;
  readonly grounded: boolean;
  readonly sprinting: boolean;
  /** Whether the server has him aiming down the sights: his aiming button was held in the tick's command. */
  readonly aiming: boolean;
  /** His stamina as a share of a full bar, 0 to 1, and whether his sprint is locked until it has come back. */
  readonly stamina: number;
  readonly sprintLocked: boolean;
  /** The point he aims at, or `null` while he holds no aim. */
  readonly aim: readonly [number, number, number] | null;
}

/** The page's own soldier as a block holds him, or `null` while he has no row. */
export function readOwn(block: DataView | null): OwnSoldier | null {
  const slot = ownSlot(block);
  if (slot < 0 || !whole(block)) return null;
  const start = at(slot);
  const flags = block.getUint8(start + FIELD.flags.offset);
  const aim = new Float32Array(3);
  const float = (field: { readonly offset: number }): number => block.getFloat32(start + field.offset, true);
  return {
    x: float(FIELD.pos_x),
    y: float(FIELD.pos_y),
    z: float(FIELD.pos_z),
    facing: turnOf(block, start),
    speed: Math.hypot(float(FIELD.vel_x), float(FIELD.vel_z)),
    grounded: (flags & SOLDIER_GROUNDED) !== 0,
    sprinting: (flags & SOLDIER_SPRINTING) !== 0,
    aiming: (flags & SOLDIER_AIMING) !== 0,
    stamina: block.getUint8(OWN.offset + OWN.fields.stamina.offset) / 255,
    sprintLocked: (block.getUint8(OWN.offset + OWN.fields.own_flags.offset) & OWN_SPRINT_LOCKED) !== 0,
    aim: ownAim(block, aim) ? [aim[0] ?? 0, aim[1] ?? 0, aim[2] ?? 0] : null,
  };
}

/** One row's pose into `poses` from `out`: see `blendRows`. Both blocks are whole or `null`. */
function blendRow(from: DataView | null, newer: DataView | null, share: number, row: number, poses: Float32Array, out: number): void {
  poses[out + 4] = NONE;
  if (newer === null) return;
  const start = at(row);
  const flags = newer.getUint8(start + FIELD.flags.offset);
  if ((flags & SOLDIER_OCCUPIED) === 0) return;
  let x = newer.getFloat32(start + FIELD.pos_x.offset, true);
  let y = newer.getFloat32(start + FIELD.pos_y.offset, true);
  let z = newer.getFloat32(start + FIELD.pos_z.offset, true);
  // Each facing is read here and not through `turnOf`: a turn that comes back from a function is a new object
  // each time, in every row of every frame, wherever the engine has not built that function into this one. A
  // facing whose numbers are no numbers is no soldier, as a turn that is no number was.
  const faceX = newer.getFloat32(start + FIELD.facing_x.offset, true);
  const faceZ = newer.getFloat32(start + FIELD.facing_z.offset, true);
  if (!(Number.isFinite(faceX) && Number.isFinite(faceZ))) return;
  let turn = Math.atan2(faceX, faceZ);
  const same =
    from !== null &&
    (from.getUint8(start + FIELD.flags.offset) & SOLDIER_OCCUPIED) !== 0 &&
    from.getUint32(start + FIELD.id.offset, true) === newer.getUint32(start + FIELD.id.offset, true);
  if (same && share < 1) {
    const back = 1 - Math.max(share, 0);
    x += (from.getFloat32(start + FIELD.pos_x.offset, true) - x) * back;
    y += (from.getFloat32(start + FIELD.pos_y.offset, true) - y) * back;
    z += (from.getFloat32(start + FIELD.pos_z.offset, true) - z) * back;
    // The shorter way round from the newer turn back to the older one.
    const wasX = from.getFloat32(start + FIELD.facing_x.offset, true);
    const wasZ = from.getFloat32(start + FIELD.facing_z.offset, true);
    if (!(Number.isFinite(wasX) && Number.isFinite(wasZ))) return;
    let way = Math.atan2(wasX, wasZ) - turn;
    if (way > Math.PI) way -= 2 * Math.PI;
    else if (way < -Math.PI) way += 2 * Math.PI;
    turn += way * back;
  }
  if (!(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z) && Number.isFinite(turn))) return;
  poses[out] = x;
  poses[out + 1] = y;
  poses[out + 2] = z;
  poses[out + 3] = turn;
  poses[out + 4] = (flags & SOLDIER_ALIVE) !== 0 ? UP : DOWN;
}
