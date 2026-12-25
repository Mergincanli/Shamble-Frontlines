// The readout in the 3D view's corner (EDITOR_V2.md section 8, E2b; plan-e2 section 2, "One loop, and what the readout
// measures"; E1's plan section 6, the target unchanged): the times between two frames of the page's one loop that each
// drew, the newest 600 kept (`FrameRing`), their p50 and p95 by nearest rank as sim-worker's stats.ts takes them once
// it holds 20, the 3D view's draw calls from three's renderer info, and the build's commit name, so that a screenshot
// says which build it is. Its line is written a few times a second at most, and never left behind: a frame that comes
// too soon after the last write has its numbers written once the wait is over. Text is set as text.

/** How many frame times the ring keeps. */
export const RING_SIZE = 600;
/**
 * The fewest frame times the line gives percentiles of; with fewer it shows a dash. Below 20, p95 is the slowest time
 * alone, and the first times after the page starts are its start-up, not its frames (LOOP-LOAD).
 */
export const LEAST_TIMES = 20;
/** The least time between two writes of the line, in milliseconds. */
const WRITE_EVERY_MS = 250;

/** The newest RING_SIZE frame times, in milliseconds; its buffers are made once, so a push makes nothing. */
export class FrameRing {
  readonly #times = new Float64Array(RING_SIZE);
  readonly #sorted = new Float64Array(RING_SIZE);
  #next = 0;
  #count = 0;
  /** Whether `#sorted` holds the times held, sorted: a push or a clear makes it stale, the next percentile sorts again. */
  #fresh = false;

  /** How many times it holds: at most RING_SIZE. */
  get count(): number {
    return this.#count;
  }

  /** Adds a time; once the ring is full, the oldest goes. */
  push(ms: number): void {
    this.#times[this.#next] = ms;
    this.#next = (this.#next + 1) % RING_SIZE;
    this.#count = Math.min(RING_SIZE, this.#count + 1);
    this.#fresh = false;
  }

  /** Drops every time held, the next going first again: a new level's times start afresh (LOOP-LOAD, the loop's `restart`). */
  clear(): void {
    [this.#next, this.#count, this.#fresh] = [0, 0, false];
  }

  /**
   * The nearest-rank percentile of the times held, the time at rank ceil(p / 100 * n) counted from 1; NaN with none.
   * The times are copied and sorted once for all the percentiles taken until the next push or clear.
   */
  percentile(p: number): number {
    const held = this.#sorted.subarray(0, this.#count);
    if (!this.#fresh) {
      held.set(this.#times.subarray(0, this.#count));
      held.sort();
      this.#fresh = true;
    }
    return held[Math.min(this.#count, Math.max(1, Math.ceil((p / 100) * this.#count))) - 1] ?? Number.NaN;
  }
}

/** Calls `write` once, `ms` milliseconds from now (the page's timer), with the time it runs on the frames' clock (`performance.now()`). */
export type Later = (write: (now: number) => void, ms: number) => void;

/** The corner's line: p50, p95, the draw calls and the commit name. */
export class Readout {
  readonly #line: HTMLElement;
  readonly #ring: FrameRing;
  readonly #commit: string;
  readonly #later: Later;
  #written = -Infinity;
  #draws = 0;
  #waiting = false;

  constructor(line: HTMLElement, ring: FrameRing, commit: string, later: Later) {
    [this.#line, this.#ring, this.#commit, this.#later] = [line, ring, commit, later];
    this.#write();
  }

  /**
   * After a frame at `now` that drew, `draws` the 3D view's draw calls: the line written again now, or, when it was
   * written less than 250 ms before, once those 250 ms are over, with the numbers as they stand then; that write counts
   * from the time its timer ran, so a late timer never brings the next write sooner.
   */
  show(draws: number, now: number): void {
    this.#draws = draws;
    const wait = this.#written + WRITE_EVERY_MS - now;
    if (wait <= 0) {
      this.#written = now;
      this.#write();
    } else if (!this.#waiting) {
      this.#waiting = true;
      this.#later((ran) => {
        this.#waiting = false;
        this.#written = ran;
        this.#write();
      }, wait);
    }
  }

  #write(): void {
    const ms = (p: number): string => {
      const time = this.#ring.count < LEAST_TIMES ? Number.NaN : this.#ring.percentile(p);
      return Number.isNaN(time) ? "-" : time.toFixed(1);
    };
    this.#line.textContent = `p50 ${ms(50)} ms · p95 ${ms(95)} ms · ${this.#draws} draws · commit: ${this.#commit}`;
  }
}
