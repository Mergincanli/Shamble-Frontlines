// The click-to-flash time, for a development build's readout (his item 9 of 29 November): from a press of fire made
// while the gun was still to the first frame that draws his next own flash. Only a press that starts the gun from
// still is timed, so a burst's later shots never are. The readout shows the newest time and the median of the last
// `TIMES_MOST`, in milliseconds. Every time is on the clock both sides share (`performance.timeOrigin` plus a
// `performance.now()` or an event's own time).

/** How many of the newest times the median is taken over. */
export const TIMES_MOST = 20;
/** The gun counts as still when none of his own flashes began for this long before the press, in milliseconds. */
export const STILL_MS = 250;
/** A timed press whose flash has not come after this long is let go, in milliseconds: a later press is timed instead. */
export const WAIT_MOST_MS = 1000;

/** The times from a press of fire to his flash. */
export class ClickToFlash {
  readonly #times = new Float64Array(TIMES_MOST);
  #count = 0;
  #next = 0;
  #newest = Number.NaN;
  /** The press being timed, or no number for none. */
  #pressedAt = Number.NaN;
  #lastFlashAt = Number.NEGATIVE_INFINITY;

  /** How many times are held, at most `TIMES_MOST`. */
  get count(): number {
    return this.#count;
  }

  /** The newest time, in milliseconds; no number before the first. */
  get newest(): number {
    return this.#newest;
  }

  /** The median of the times held, in milliseconds (of an even count, the mean of the middle two); no number before the first. */
  median(): number {
    if (this.#count === 0) return Number.NaN;
    const sorted = Array.from(this.#times.subarray(0, this.#count)).sort((a, b) => a - b);
    const middle = this.#count >> 1;
    return this.#count % 2 === 1 ? (sorted[middle] ?? Number.NaN) : ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2;
  }

  /**
   * A press of fire at `atMs`. It is timed when his gun was still (no own flash began in the `STILL_MS` before it)
   * and no press is being timed, or the one that is has waited past `WAIT_MOST_MS`.
   */
  press(atMs: number): void {
    if (!Number.isNaN(this.#pressedAt) && atMs - this.#pressedAt <= WAIT_MOST_MS) return;
    this.#pressedAt = atMs - this.#lastFlashAt >= STILL_MS ? atMs : Number.NaN;
  }

  /** A frame at `atMs` began `count` of his own flashes: the first after a timed press ends its time. */
  flash(atMs: number, count: number): void {
    if (count <= 0) return;
    this.#lastFlashAt = atMs;
    if (Number.isNaN(this.#pressedAt)) return;
    const time = atMs - this.#pressedAt;
    this.#pressedAt = Number.NaN;
    if (time > WAIT_MOST_MS) return;
    this.#newest = time;
    this.#times[this.#next] = time;
    this.#next = (this.#next + 1) % TIMES_MOST;
    this.#count = Math.min(this.#count + 1, TIMES_MOST);
  }
}
