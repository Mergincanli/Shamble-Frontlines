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
/** The row's flag bits the picture reads (block.rs writes them; the layout's `flags`). */
const OCCUPIED = 1;
const ALIVE = 2;
/** The owner's `soldier` before the server has given him one. */
const NO_SOLDIER = 0xffff_ffff;

/** A block the picture can read rows from: a view of at least a whole block. */
function whole(block: DataView | null): block is DataView {
  return block !== null && block.byteLength >= BLOCK_BYTES;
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
  const occupied = (block.getUint8(start + FIELD.flags.offset) & OCCUPIED) !== 0;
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
  for (let row = 0; row < ROWS; row += 1) {
    const out = row * POSE;
    poses[out + 4] = NONE;
    if (!whole(newer)) continue;
    const start = at(row);
    const flags = newer.getUint8(start + FIELD.flags.offset);
    if ((flags & OCCUPIED) === 0) continue;
    let x = newer.getFloat32(start + FIELD.pos_x.offset, true);
    let y = newer.getFloat32(start + FIELD.pos_y.offset, true);
    let z = newer.getFloat32(start + FIELD.pos_z.offset, true);
    let turn = turnOf(newer, start);
    const same =
      from !== null &&
      (from.getUint8(start + FIELD.flags.offset) & OCCUPIED) !== 0 &&
      from.getUint32(start + FIELD.id.offset, true) === newer.getUint32(start + FIELD.id.offset, true);
    if (same && share < 1) {
      const back = 1 - Math.max(share, 0);
      x += (from.getFloat32(start + FIELD.pos_x.offset, true) - x) * back;
      y += (from.getFloat32(start + FIELD.pos_y.offset, true) - y) * back;
      z += (from.getFloat32(start + FIELD.pos_z.offset, true) - z) * back;
      // The shorter way round from the newer turn back to the older one.
      let way = turnOf(from, start) - turn;
      if (way > Math.PI) way -= 2 * Math.PI;
      else if (way < -Math.PI) way += 2 * Math.PI;
      turn += way * back;
    }
    if (!(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z) && Number.isFinite(turn))) continue;
    poses[out] = x;
    poses[out + 1] = y;
    poses[out + 2] = z;
    poses[out + 3] = turn;
    poses[out + 4] = (flags & ALIVE) !== 0 ? UP : DOWN;
  }
}
