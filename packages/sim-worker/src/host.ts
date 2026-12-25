import { BlockPool } from "./block-pool.ts";
import { isPageToWorker, type WorkerStats, type WorkerToPage } from "./messages.ts";
import { Pacer } from "./pacing.ts";
import { trapMessage } from "./panic-message.ts";
import { copyBlock, type LinearMemory } from "./read-block.ts";
import { Ring } from "./stats.ts";

// Written into the code by the build, as in messages.ts: the literal `false` in a production build, which cuts the one
// branch that reads it out of the players' Worker.
declare const __SHAMBLE_DEVTOOLS__: boolean;

/** The control calls the host makes on the simulation: the Wasm's `Sim`, or a stand-in in tests. */
export interface HostSim {
  input(
    post: number,
    held: number,
    p0: number,
    p1: number,
    p2: number,
    p3: number,
    move: number,
    ox: number,
    oy: number,
    oz: number,
    dx: number,
    dy: number,
    dz: number,
    viewTick: number,
    viewFraction: number,
  ): void;
  step(nowMs: number): number;
  rebase(nowMs: number): number;
  block_ptr(): number;
  block_len(): number;
  /** Development builds only: four numbers into the match's gun of rank `gun`, from the next step on; `false` when it keeps its own. */
  tune_gun(gun: number, fireIntervalS: number, spreadRestRad: number, spreadRestAdsRad: number, sprintToFireDelayS: number): boolean;
}

/** Everything the host needs from the Worker around it, passed in so that a test can stand in for each part. */
export interface HostEnv {
  readonly memory: LinearMemory;
  /** Where the Wasm's panic hook keeps a trap's message (`panic_buffer()`, asked once at the start). */
  readonly panicBuffer: number;
  /** The Worker's clock, `performance.now()`. */
  now(): number;
  /** `performance.timeOrigin`: with `now()` it gives the clock the page shares. */
  readonly timeOrigin: number;
  post(message: WorkerToPage, transfer: ArrayBuffer[]): void;
  setTimer(run: () => void, delayMs: number): number;
  clearTimer(id: number): void;
  readonly hardwareConcurrency: number;
  readonly crossOriginIsolated: boolean;
}

/**
 * Buffers in the pool: the page keeps the three newest blocks, one is on its way and one is being filled, and the
 * page's returns come in lumps (a page that draws about six frames a second under key input sends back 12 at a
 * time). 16 hold that; a slower page or a longer catch-up takes more, and each miss is counted.
 */
const POOL_SIZE = 16;
const COPY_SAMPLES = 600;

/**
 * The Worker's host (ADR 0002 part 5): it paces the tick, makes the two calls per tick (`input` with the page's
 * newest post, then `step`), copies the block once into a pooled buffer and transfers it to the page.
 *
 * Of the page's posts it keeps the newest by its number, never the last to arrive: an older or repeated one is
 * ignored and counted, so a post that comes late cannot roll the running press counts back. When the tab is hidden
 * no key is held any more (the page gets no key-up there) and the move is let go with the keys, or he would walk
 * on from the first tick after the return; the press counts, the cursor's ray and its view time stay.
 */
export class SimHost {
  readonly #sim: HostSim;
  readonly #env: HostEnv;
  readonly #pacer: Pacer;
  readonly #pool: BlockPool;
  readonly #copyMs = new Ring(COPY_SAMPLES);
  readonly #blockPtr: number;
  readonly #blockBytes: number;
  readonly #tickHz: number;
  // The newest post, as the 13 plain numbers the simulation takes; `#posted` once there is one.
  #posted = false;
  #post = 0;
  #held = 0;
  #p0 = 0;
  #p1 = 0;
  #p2 = 0;
  #p3 = 0;
  #move = 0;
  #ox = 0;
  #oy = 0;
  #oz = 0;
  #dx = 0;
  #dy = 0;
  #dz = 0;
  #viewTick = 0;
  #viewFraction = 0;
  #stalePosts = 0;
  #timer: number | undefined;
  #undetached = 0;
  #failed = false;

  constructor(sim: HostSim, env: HostEnv, tickHz: number) {
    this.#sim = sim;
    this.#env = env;
    this.#tickHz = tickHz;
    // Read once: the block's buffer never moves and never changes its length.
    this.#blockPtr = sim.block_ptr();
    this.#blockBytes = sim.block_len();
    this.#pool = new BlockPool(this.#blockBytes, POOL_SIZE);
    this.#pacer = new Pacer(
      {
        step: (nowMs) => {
          sim.input(
            this.#post,
            this.#held,
            this.#p0,
            this.#p1,
            this.#p2,
            this.#p3,
            this.#move,
            this.#ox,
            this.#oy,
            this.#oz,
            this.#dx,
            this.#dy,
            this.#dz,
            this.#viewTick,
            this.#viewFraction,
          );
          return sim.step(nowMs);
        },
        rebase: (nowMs) => sim.rebase(nowMs),
      },
      () => env.now(),
    );
  }

  /** Tells the page the match runs and sets the first timer. */
  start(): void {
    this.#env.post({ type: "ready", blockBytes: this.#blockBytes, tickHz: this.#tickHz }, []);
    this.#wake();
  }

  /**
   * Ends the match for good: no tick runs and no call into the Wasm is made again (a development build's replay takes
   * the Worker over: one match per Worker). Returns whether the match was still running. A match that had trapped
   * returns false: nothing more may be built on its instance, which may hold half-written state and whose panic
   * buffer still holds the old panic's text.
   */
  end(): boolean {
    const ran = !this.#failed;
    this.#failed = true;
    this.#clearTimer();
    return ran;
  }

  /** A message from the page; one that makes no sense is answered with an error and changes nothing. */
  onMessage(data: unknown): void {
    // A replay is the Worker's to take, before any host sees it (worker.ts): one that reaches a host is not known here.
    if (!isPageToWorker(data) || data.type === "start" || data.type === "replay") {
      this.#env.post({ type: "error", message: "the Worker got a message it does not know" }, []);
      return;
    }
    switch (data.type) {
      case "input": {
        // How far this post's number lies ahead of the held one, around the 32-bit circle: 1 to 2^31 - 1 is newer.
        const ahead = (data.post - this.#post) >>> 0;
        if (!this.#posted || (ahead !== 0 && ahead < 0x8000_0000)) {
          this.#posted = true;
          this.#post = data.post;
          this.#held = data.held;
          this.#p0 = data.p0;
          this.#p1 = data.p1;
          this.#p2 = data.p2;
          this.#p3 = data.p3;
          this.#move = data.move;
          this.#ox = data.ox;
          this.#oy = data.oy;
          this.#oz = data.oz;
          this.#dx = data.dx;
          this.#dy = data.dy;
          this.#dz = data.dz;
          this.#viewTick = data.viewTick;
          this.#viewFraction = data.viewFraction;
        } else {
          this.#stalePosts += 1;
        }
        for (const buffer of data.returned) this.#pool.give(buffer);
        return;
      }
      case "visibility":
        if (data.hidden) {
          this.#held = 0;
          this.#move = 0;
          this.#pacer.pause();
          this.#clearTimer();
        } else if (this.#pacer.paused && this.#call(this.#resume) !== undefined) {
          this.#wake();
        }
        return;
      case "report-request":
        this.#env.post({ type: "report", stats: this.stats() }, []);
        return;
      case "tune-gun":
        // The Worker takes one message at a time, so this lands between two ticks. A match that has stopped answers
        // nothing: the page was told why it stopped.
        if (__SHAMBLE_DEVTOOLS__) {
          const taken = this.#call(() => this.#sim.tune_gun(data.gun, data.fireIntervalS, data.spreadRestRad, data.spreadRestAdsRad, data.sprintToFireDelayS));
          // What the panel lets through is inside every range of the content and for a gun the match has, so a gun is
          // refused for one thing: an interval under a tick (`Gun::take`).
          if (taken !== undefined) this.#env.post({ type: "gun-tuned", refusal: taken ? "" : `no gun the match can play has these numbers: it fires at most ${this.#tickHz} times a second` }, []);
        }
        return;
    }
  }

  stats(): WorkerStats {
    const lateness = this.#pacer.lateness;
    return {
      ...this.#pacer.counters,
      stalePosts: this.#stalePosts,
      latenessP50: lateness.percentile(50),
      latenessP99: lateness.percentile(99),
      latenessMax: lateness.max(),
      copyP50: this.#copyMs.percentile(50),
      copyP99: this.#copyMs.percentile(99),
      blockBytes: this.#blockBytes,
      poolMisses: this.#pool.misses,
      poolRefused: this.#pool.refused,
      undetached: this.#undetached,
      hardwareConcurrency: this.#env.hardwareConcurrency,
      crossOriginIsolated: this.#env.crossOriginIsolated,
    };
  }

  /**
   * The one way into the Wasm after the start: every call the host makes goes through here. A throw is a trap in
   * the Wasm, or a block that does not fit: the match cannot go on. The page is told why, once, with the panic's
   * own text when the hook kept one; the timer is cleared, and no call into the Wasm is made again (a trapped
   * instance may hold half-written state). Returns what `run` returned, or `undefined` when the match is over.
   */
  #call<T>(run: () => T): T | undefined {
    if (this.#failed) return undefined;
    try {
      return run();
    } catch (error) {
      this.#failed = true;
      this.#clearTimer();
      this.#env.post({ type: "error", message: trapMessage(this.#env.memory, this.#env.panicBuffer, error) }, []);
      return undefined;
    }
  }

  // The two calls that reach the Wasm, made once: a wake allocates no function of its own.
  readonly #runTicks = (): number | null => this.#pacer.wake(this.#afterTick);
  readonly #resume = (): number => this.#pacer.resume();

  readonly #wake = (): void => {
    this.#timer = undefined;
    const sleep = this.#call(this.#runTicks);
    // A whole number of milliseconds, rounded up: a timer cuts a fraction off, fires before the tick is due, and
    // the short second sleep that follows is stretched to about 4 ms by the browser, so the tick starts late.
    if (sleep !== undefined && sleep !== null) this.#timer = this.#env.setTimer(this.#wake, Math.ceil(sleep));
  };

  readonly #afterTick = (startedAtMs: number, dueMs: number): void => {
    const buffer = this.#pool.take();
    const before = this.#env.now();
    copyBlock(this.#env.memory, this.#blockPtr, this.#blockBytes, buffer);
    this.#copyMs.push(this.#env.now() - before);
    // The hand-off's clock starts when the step returned, before the copy. The tick's due time rides with the
    // block: the page blends between ticks by it.
    const origin = this.#env.timeOrigin;
    this.#env.post({ type: "block", buffer, dueAt: origin + dueMs, startAt: origin + startedAtMs, doneAt: origin + before }, [buffer]);
    // A transferred buffer is detached, so its length is 0 here; anything else means it was copied (PM-0002-6).
    if (buffer.byteLength !== 0) this.#undetached += 1;
  };

  #clearTimer(): void {
    if (this.#timer !== undefined) {
      this.#env.clearTimer(this.#timer);
      this.#timer = undefined;
    }
  }
}
