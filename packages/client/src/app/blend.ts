/**
 * Which two blocks a frame is drawn between, and how far between them (ADR 0002 part 5; ADR 0001 part 7). The Worker
 * stamps every block with the time its tick was due, on the clock both sides share. The page draws a little in the
 * past, so that the block it blends toward has nearly always arrived: at the render time `now - P - d`, where `P`
 * is one tick and `d` is an allowance for late blocks.
 *
 * The allowance is the largest lateness (arrival minus due) of the last `LATE_WINDOW` blocks, held within 0 and
 * half a tick. It rises at once: a block that comes later than the allowance moves the render time back to exactly
 * the block the page was holding, so nothing jumps. It falls slowly (`FALL_PER_MS`): a fall at once, when the
 * window's largest ages out, would step the picture forward by milliseconds of motion in one frame.
 *
 * The pair is the first held block due after the render time and the one before it. The share is measured back from
 * the newer block's own due time, `1 - (due(newer) - r) / P`, held within 0 and 1: after a pause or a dropped gap
 * (two due times further apart than a tick) the picture stays on the older block until one tick before the newer is
 * due and then blends for one tick, never backwards and never as a slide across the time that was dropped. With no
 * held block due after the render time the newest is drawn whole: the page never draws ahead of what it holds.
 *
 * Pure numbers: no clock, no block, nothing made per call. What it keeps between calls (the window of lateness,
 * its largest, the allowance) it keeps as whole nanoseconds, which a browser holds as small integers: a block's
 * arrival then makes no number on the heap, also before the browser has optimised this code (the page's allocation
 * per block is a measured limit, `packages/e2e/tests/skeleton/allocation.spec.ts`).
 */

/** How many of the newest blocks' lateness the allowance looks at. */
export const LATE_WINDOW = 64;
/** How fast the allowance falls, in milliseconds per millisecond: one a second. */
export const FALL_PER_MS = 1 / 1000;
const NS_PER_MS = 1_000_000;

export class Blend {
  readonly #periodMs: number;
  /** Half a tick in whole nanoseconds, rounded down: the most the allowance is, and the most a lateness counts as. */
  readonly #mostNs: number;
  // The newest blocks' lateness in whole nanoseconds, each held to `#mostNs`: a ring, `#lateCount` places used.
  readonly #late = new Int32Array(LATE_WINDOW);
  #lateCount = 0;
  #lateAt = 0;
  /** The largest lateness in the window. */
  #topNs = 0;
  #allowanceNs = 0;
  // When the last pick was made (NaN: none yet), to pace the allowance's fall.
  #pickedAtMs = Number.NaN;
  #older = -1;
  #newer = -1;
  #share = 0;

  /** For a match that ticks `tickHz` times a second. */
  constructor(tickHz: number) {
    this.#periodMs = 1000 / tickHz;
    this.#mostNs = Math.floor((this.#periodMs / 2) * NS_PER_MS) | 0;
  }

  /** One tick, in milliseconds. */
  get periodMs(): number {
    return this.#periodMs;
  }

  /** The allowance for late blocks as it stands, in milliseconds: within 0 and half a tick. */
  get allowanceMs(): number {
    return this.#allowanceNs / NS_PER_MS;
  }

  /** The place of the older block of the pair among the held ones (0 is the oldest), or -1 when none is held. */
  get older(): number {
    return this.#older;
  }

  /** The place of the newer block of the pair; the older one's place when one block is drawn whole. */
  get newer(): number {
    return this.#newer;
  }

  /** How far from the older block to the newer the frame lies: 0 is the older one, 1 the newer. */
  get share(): number {
    return this.#share;
  }

  /**
   * A block arrived `lateMs` after its tick was due. A lateness that is no number, or below zero, counts as none;
   * one above half a tick counts as half a tick.
   */
  arrived(lateMs: number): void {
    const asked = Math.round(lateMs * NS_PER_MS);
    const late = asked > 0 ? (asked > this.#mostNs ? this.#mostNs : asked | 0) : 0;
    const full = this.#lateCount === LATE_WINDOW;
    const leaving = full ? (this.#late[this.#lateAt] ?? 0) : 0;
    this.#late[this.#lateAt] = late;
    this.#lateAt = (this.#lateAt + 1) % LATE_WINDOW;
    if (!full) this.#lateCount += 1;
    if (late >= this.#topNs) {
      this.#topNs = late;
    } else if (leaving === this.#topNs) {
      // The largest left the window: the largest of what is left, looked up anew (once per window at most).
      let top = 0;
      for (let at = 0; at < this.#lateCount; at += 1) {
        const held = this.#late[at] ?? 0;
        if (held > top) top = held;
      }
      this.#topNs = top;
    }
    if (this.#topNs > this.#allowanceNs) this.#allowanceNs = this.#topNs;
  }

  /**
   * Picks the pair and the share for a frame at `nowMs` on the shared clock, among the `count` held blocks. Their
   * ticks' due times lie in `dues`, a ring that starts at `first`: the oldest at `dues[first]`, the next at the
   * place after it, round the ring's end. The answer is in `older`, `newer` (0 is the oldest held) and `share`.
   */
  pick(nowMs: number, dues: ArrayLike<number>, first: number, count: number): void {
    if (this.#allowanceNs > this.#topNs) {
      // The window's largest is smaller now: the allowance follows it down slowly, by the time since the last pick.
      const since = nowMs - this.#pickedAtMs;
      const fall = since > 0 ? Math.round(since * NS_PER_MS * FALL_PER_MS) : 0;
      const fallen = fall < this.#allowanceNs - this.#topNs ? (this.#allowanceNs - fall) | 0 : this.#topNs;
      this.#allowanceNs = fallen;
    }
    this.#pickedAtMs = nowMs;
    if (count <= 0) {
      this.#older = -1;
      this.#newer = -1;
      this.#share = 0;
      return;
    }
    const ring = dues.length;
    const renderMs = nowMs - this.#periodMs - this.#allowanceNs / NS_PER_MS;
    // The first held block whose tick was due after the render time.
    let newer = 0;
    while (newer < count && (dues[(first + newer) % ring] ?? 0) <= renderMs) newer += 1;
    if (newer === count || newer === 0) {
      // None is due after the render time: the newest, whole (never ahead of what is held). Or every held block is:
      // the block before the oldest is no longer held, so the oldest, whole.
      const whole = newer === 0 ? 0 : count - 1;
      this.#older = whole;
      this.#newer = whole;
      this.#share = 1;
      return;
    }
    const share = 1 - ((dues[(first + newer) % ring] ?? 0) - renderMs) / this.#periodMs;
    this.#older = newer - 1;
    this.#newer = newer;
    this.#share = share < 0 ? 0 : share > 1 ? 1 : share;
  }
}
