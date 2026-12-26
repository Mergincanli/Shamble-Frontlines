import { BLOCK_BYTES, BLOCK_LAYOUT } from "@shamble/types";
import { NO_SOLDIER, POSE, standingPose } from "../soldier/rows.ts";

// The shots the blocks bring (the shot, Shoot's first half). Each block's shots are copied once, when the block
// arrives (the link's `#takeBlock`), into a fixed pool, so the frame's pick of two blocks never loses a shot that came
// in a block no frame drew. A frame then plays every shot of a tick up to its newer block's, oldest first, and drops
// unplayed the ones too old to be worth a tracer or a sound: a burst of held-back blocks brings no pile of them.
// Numbers only: nothing is made per block or per frame. In local play no block is dropped (the Worker posts every
// tick's block), and a hidden tab runs no tick.

const HEADER = BLOCK_LAYOUT.header;
const SHOTS = BLOCK_LAYOUT.shots;
const FIELD = SHOTS.fields;
const TICK = HEADER.offset + HEADER.fields.tick.offset;
const COUNT = HEADER.offset + HEADER.fields.shot_count.offset;

/** How many shots the pool holds: the shots of four full blocks. Past it the oldest is dropped, and counted. */
export const EVENTS_MOST = 4 * SHOTS.rows;
/**
 * A shot more than this many ticks older than the frame's newer block is dropped unplayed, and counted: a third of a
 * second at 30 ticks a second. A slow page that draws a frame every five ticks (the browser tests' machines draw six
 * to nine frames a second) still plays every shot; a burst of blocks held back longer than that plays none of its old
 * ones.
 */
export const EVENT_AGE_TICKS = 10;

/** A block's tick (its header's), or -1 without a whole block: no shot is due against it. */
export function tickOf(block: DataView | null): number {
  return block !== null && block.buffer.byteLength > 0 && block.byteLength >= BLOCK_BYTES ? block.getUint32(TICK, true) : -1;
}

/** A shot's `stop` when a soldier stopped it, by the part of him it hit: his body, his head, his legs (the block's layout). */
export const STOP_SOLDIER = 4;
export const STOP_HEAD = 5;
export const STOP_LEGS = 6;
/** Whether a stop kind is a soldier's, whatever part of him the shot hit. */
const isSoldier = (stop: number | undefined): boolean => stop === STOP_SOLDIER || stop === STOP_HEAD || stop === STOP_LEGS;

/**
 * The pool: a ring of the shots taken and not yet played, oldest first, each with its block's tick, its shooter (as
 * a soldiers' row's `id`) and its gun's rank, its start and end, x, y, z each in metres, the bits the block brought, and what stopped it.
 * A shot that hit a soldier who still stands in that block has his `id` too, and its end as seen from his feet there.
 */
export class ShotEvents {
  readonly #shooter = new Uint32Array(EVENTS_MOST);
  readonly #gun = new Uint8Array(EVENTS_MOST);
  readonly #stop = new Uint8Array(EVENTS_MOST);
  readonly #tick = new Uint32Array(EVENTS_MOST);
  readonly #body = new Uint32Array(EVENTS_MOST);
  readonly #points = new Float32Array(EVENTS_MOST * 9);
  // Scratch: the soldier a shot hit, as its block has him.
  readonly #pose = new Float32Array(POSE);
  /** The oldest shot's place in the ring, and how many shots it holds. */
  #first = 0;
  #count = 0;
  /** The newest block's tick: a block of an earlier tick is another match's. -1 before the first. */
  #newestTick = -1;
  #taken = 0;
  #dropped = 0;
  #stale = 0;

  /** Shots taken from blocks so far. */
  get taken(): number {
    return this.#taken;
  }

  /** Shots pushed out of a full pool, unplayed. */
  get dropped(): number {
    return this.#dropped;
  }

  /** Shots more than `EVENT_AGE_TICKS` older than their frame's newer block, dropped unplayed. */
  get stale(): number {
    return this.#stale;
  }

  /** How many shots wait to be played. */
  get waiting(): number {
    return this.#count;
  }

  /**
   * One block, as it arrives: its shots (the header's count, at most the section's rows) join the pool after those
   * already there. A block whose tick is before the newest taken is another match's (a Worker that started again, a
   * replay): no shot of the one before carries over into it. A block that repeats the newest tick (no snapshot came
   * for its tick) brings no shot and keeps the pool.
   */
  take(block: DataView): void {
    const tick = tickOf(block);
    if (tick < 0) return;
    if (tick < this.#newestTick) {
      this.#first = 0;
      this.#count = 0;
    }
    this.#newestTick = tick;
    const count = Math.min(block.getUint32(COUNT, true), SHOTS.rows);
    for (let shot = 0; shot < count; shot += 1) {
      if (this.#count === EVENTS_MOST) {
        this.#first = (this.#first + 1) % EVENTS_MOST;
        this.#count -= 1;
        this.#dropped += 1;
      }
      const place = (this.#first + this.#count) % EVENTS_MOST;
      const row = SHOTS.offset + shot * SHOTS.stride;
      const at = place * 9;
      this.#shooter[place] = block.getUint32(row + FIELD.shooter.offset, true);
      this.#gun[place] = block.getUint8(row + FIELD.gun.offset);
      this.#stop[place] = block.getUint8(row + FIELD.stop.offset);
      this.#tick[place] = tick;
      this.#points[at] = block.getFloat32(row + FIELD.start_x.offset, true);
      this.#points[at + 1] = block.getFloat32(row + FIELD.start_y.offset, true);
      this.#points[at + 2] = block.getFloat32(row + FIELD.start_z.offset, true);
      this.#points[at + 3] = block.getFloat32(row + FIELD.end_x.offset, true);
      this.#points[at + 4] = block.getFloat32(row + FIELD.end_y.offset, true);
      this.#points[at + 5] = block.getFloat32(row + FIELD.end_z.offset, true);
      const hit = isSoldier(this.#stop[place]) ? block.getUint32(row + FIELD.hit.offset, true) : NO_SOLDIER;
      this.#body[place] = standingPose(null, block, 1, hit, this.#pose) ? hit : NO_SOLDIER;
      for (let n = 0; n < 3; n += 1) this.#points[at + 6 + n] = (this.#points[at + 3 + n] ?? 0) - (this.#pose[n] ?? 0);
      this.#count += 1;
      this.#taken += 1;
    }
  }

  /**
   * The frame's turn, against `tick`, its newer block's (`tickOf`): drops unplayed the shots more than
   * `EVENT_AGE_TICKS` older, and returns how many of the oldest are due, of that tick or before. They stay in the
   * pool until `played`.
   */
  due(tick: number): number {
    while (this.#count > 0 && tick - (this.#tick[this.#first] ?? 0) > EVENT_AGE_TICKS) {
      this.#first = (this.#first + 1) % EVENTS_MOST;
      this.#count -= 1;
      this.#stale += 1;
    }
    let due = 0;
    while (due < this.#count && (this.#tick[(this.#first + due) % EVENTS_MOST] ?? 0) <= tick) due += 1;
    return due;
  }

  /** How many of the shots due against `tick` (`due`) are `shooter`'s and left his gun of rank `gun`. */
  dueFrom(tick: number, shooter: number, gun: number): number {
    const due = this.due(tick);
    let his = 0;
    for (let k = 0; k < due; k += 1) if (this.shooter(k) === shooter && this.gun(k) === gun) his += 1;
    return his;
  }

  /** The shooter of the `k`th oldest shot, as a soldiers' row's `id`. */
  shooter(k: number): number {
    return this.#shooter[(this.#first + k) % EVENTS_MOST] ?? 0;
  }

  /** The rank of the gun the `k`th oldest shot left: 0 for its shooter's first, 1 for his second. */
  gun(k: number): number {
    return this.#gun[(this.#first + k) % EVENTS_MOST] ?? 0;
  }

  /** Whether the `k`th oldest shot hit a soldier, whatever part of him. */
  hitSoldier(k: number): boolean {
    return isSoldier(this.#stop[(this.#first + k) % EVENTS_MOST]);
  }

  /** Whether the `k`th oldest shot hit a soldier's head. */
  hitHead(k: number): boolean {
    return this.#stop[(this.#first + k) % EVENTS_MOST] === STOP_HEAD;
  }

  /** The id of the soldier the `k`th oldest shot hit and left standing, or `NO_SOLDIER`. */
  body(k: number): number {
    return this.#body[(this.#first + k) % EVENTS_MOST] ?? NO_SOLDIER;
  }

  /**
   * The `k`th oldest shot's start, then its end, x, y, z each, then its end as seen from the feet of the soldier it hit
   * (no meaning without a `body`), into `out`, as many of the nine numbers as it holds.
   */
  points(k: number, out: Float32Array): void {
    const at = ((this.#first + k) % EVENTS_MOST) * 9;
    const most = Math.min(out.length, 9);
    for (let n = 0; n < most; n += 1) out[n] = this.#points[at + n] ?? 0;
  }

  /** The oldest `count` shots were played: they leave the pool. */
  played(count: number): void {
    const gone = Math.max(0, Math.min(count, this.#count));
    this.#first = (this.#first + gone) % EVENTS_MOST;
    this.#count -= gone;
  }
}
