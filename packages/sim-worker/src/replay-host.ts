// The paced replay, development builds only (ADR 0004's mark PM-0004-28: nothing of the picture reaches the
// simulation). A recorded match runs in the real Worker at live pace: every tick takes the recording's 13 numbers and
// the recording's own host time, never the page's posts and never the live clock, while every block still goes to the
// page, so the picture, the camera and the frame rate are live. The shared hash after each step is held to the
// recording's hashes file, and the page is told the first step that differs, or that none does.
//
// The Worker's entry imports this file only in a development build, and only when a replay is asked for (worker.ts).
// It names no binding of the Wasm itself: the entry makes the match and hands it over.
import { BlockPool } from "./block-pool.ts";
import type { HostEnv } from "./host.ts";
import { isPageToWorker } from "./messages.ts";
import { Pacer } from "./pacing.ts";
import { trapMessage } from "./panic-message.ts";
import { copyBlock } from "./read-block.ts";
import { checkContent, checkReplayable, firstDifference, readHashes, readRecording, replayStep, type Recorded, type Replayable, type TickHashes } from "./recording.ts";

/** The calls a replay makes on the simulation: the recording's (`Replayable`) and the block's place. */
export interface ReplaySim extends Replayable {
  block_ptr(): number;
  block_len(): number;
}

/** A replay that may run: the recording, the hashes its steps are held to, and how many steps were asked for. */
export interface PreparedReplay {
  readonly recording: Recorded;
  readonly expected: readonly TickHashes[];
  readonly asked: number;
}

/** As many buffers as the live host's pool holds (host.ts, `POOL_SIZE`): the page's side is the same. */
const POOL_SIZE = 16;

/** The answer to the gun panel while a recording is replayed in the match's place. */
const REPLAY_KEEPS_ITS_GUN = "a replayed match keeps the gun it was recorded with";

const hex = (bytes: Uint8Array): string => Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");

/**
 * Reads and checks the three files before any match is made on them; each refusal is thrown in plain words. The
 * recording is this build's and holds a public test seed (`readRecording`, `checkReplayable`: a match's own seed is
 * never replayed, ADR 0004 part 8); the hashes file is this recording's, by the sha256 it names; the content is the
 * frozen content the recording's header names (`checkContent`). `steps` is how many steps to replay, from the first; 0
 * is all of them. A replay of no step is refused: it would compare nothing and say "equal".
 */
export async function prepareReplay(recording: Uint8Array, bundle: Uint8Array, hashes: Uint8Array, steps: number, tickHz: number): Promise<PreparedReplay> {
  const recorded = readRecording(recording, tickHz);
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(hashes);
  } catch {
    throw new Error("the hashes file is not UTF-8 text");
  }
  const file = readHashes(text);
  const digest = hex(new Uint8Array(await crypto.subtle.digest("SHA-256", Uint8Array.from(recording))));
  if (file.recordingSha256 !== digest) throw new Error("the hashes file is another recording's: the sha256 it names is not this recording's");
  checkReplayable(recorded);
  await checkContent(recorded, bundle);
  const count = recorded.steps.length;
  if (steps > count) throw new Error(`the replay asks for ${steps} steps and the recording has ${count}`);
  const asked = steps === 0 ? count : steps;
  if (asked === 0) throw new Error("the recording has no step: a replay of nothing would compare nothing");
  return { recording: recorded, expected: file.lines.slice(0, asked), asked };
}

/**
 * The Worker's host while a recording is replayed. It takes the live host's place (one match per Worker) and keeps
 * its outside: a `ready`, then one block per tick at the Worker's own pace, through the real `Pacer`. What differs is
 * where a tick's input and time come from: the recording. The page's input posts give their buffers back to the pool
 * and are counted, and their numbers are never read. After the last step it tells `replay-done`, once, and sleeps for
 * good: no timer, no tick, whatever the tab does.
 */
export class ReplayHost {
  readonly #sim: ReplaySim;
  readonly #env: HostEnv;
  readonly #pacer: Pacer;
  readonly #pool: BlockPool;
  readonly #blockPtr: number;
  readonly #blockBytes: number;
  readonly #tickHz: number;
  readonly #steps: Recorded["steps"];
  readonly #expected: readonly TickHashes[];
  readonly #asked: number;
  readonly #got: bigint[] = [];
  /** When the next tick is due on the Worker's own clock: the pace is live, the simulation's times are recorded. */
  #liveDue = 0;
  #rebased = false;
  #ignoredPosts = 0;
  #timer: number | undefined;
  #failed = false;
  #told = false;

  /** `sim` is a match just made from the recording's seed on its frozen content; `prepared` is `prepareReplay`'s. */
  constructor(sim: ReplaySim, env: HostEnv, tickHz: number, prepared: PreparedReplay) {
    this.#sim = sim;
    this.#env = env;
    this.#tickHz = tickHz;
    this.#steps = prepared.recording.steps;
    this.#expected = prepared.expected;
    this.#asked = prepared.asked;
    this.#blockPtr = sim.block_ptr();
    this.#blockBytes = sim.block_len();
    this.#pool = new BlockPool(this.#blockBytes, POOL_SIZE);
    const period = 1000 / tickHz;
    this.#pacer = new Pacer(
      {
        step: () => {
          const step = this.#steps[this.#got.length];
          if (step === undefined) throw new Error("the replay was asked for a step past its last");
          // The recorded numbers and the recorded host time, whatever the page posted and whatever the clock says.
          this.#got.push(replayStep(sim, step));
          // After the last step no tick is ever due again: the largest finite time (the pacer refuses one that is not).
          if (this.#got.length >= this.#asked) return Number.MAX_VALUE;
          this.#liveDue += period;
          return this.#liveDue;
        },
        rebase: (nowMs) => {
          // The simulation's own schedule starts once, at the recording's first host time, as a whole replay does
          // (`replayOn`); a pause or a dropped gap moves the Worker's pace alone.
          if (!this.#rebased) {
            this.#rebased = true;
            const first = this.#steps[0];
            if (first !== undefined) sim.rebase(first.hostMs);
          }
          this.#liveDue = nowMs + period;
          return this.#liveDue;
        },
      },
      () => env.now(),
    );
  }

  /** Tells the page the replayed match runs, as a match's start does, and sets the first timer. */
  start(): void {
    this.#env.post({ type: "ready", blockBytes: this.#blockBytes, tickHz: this.#tickHz }, []);
    this.#wake();
  }

  /** A message from the page. A post's numbers are never used; one that makes no sense is answered with an error. */
  onMessage(data: unknown): void {
    if (!isPageToWorker(data) || data.type === "start" || data.type === "replay") {
      this.#env.post({ type: "error", message: "the Worker got a message it does not know" }, []);
      return;
    }
    switch (data.type) {
      case "input":
        if (!this.#told) this.#ignoredPosts += 1;
        for (const buffer of data.returned) this.#pool.give(buffer);
        return;
      case "visibility":
        if (this.#done) return;
        if (data.hidden) {
          this.#pacer.pause();
          this.#clearTimer();
        } else if (this.#pacer.paused && this.#call(this.#resume) !== undefined) {
          this.#wake();
        }
        return;
      case "report-request":
        // The Worker's numbers are the live match's last: a replay keeps none of its own.
        return;
      case "tune-gun":
        // While it replays and after its last step: the match stays the recording's.
        this.#env.post({ type: "gun-tuned", refusal: REPLAY_KEEPS_ITS_GUN }, []);
        return;
    }
  }

  get #done(): boolean {
    return this.#failed || this.#got.length >= this.#asked;
  }

  /** Every call that reaches the Wasm goes through here, as in the live host: a throw ends the replay, said once. */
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

  readonly #runTicks = (): number | null => this.#pacer.wake(this.#afterTick);
  readonly #resume = (): number => this.#pacer.resume();

  readonly #wake = (): void => {
    this.#timer = undefined;
    if (this.#done) return;
    const sleep = this.#call(this.#runTicks);
    if (this.#failed) return;
    if (this.#got.length >= this.#asked) {
      // The last step has run and its block is on its way: the verdict, once, and no timer ever again.
      this.#told = true;
      this.#env.post({ type: "replay-done", steps: this.#got.length, firstDifference: firstDifference(this.#expected, this.#got), ignoredPosts: this.#ignoredPosts }, []);
      return;
    }
    if (sleep !== undefined && sleep !== null) this.#timer = this.#env.setTimer(this.#wake, Math.ceil(sleep));
  };

  readonly #afterTick = (startedAtMs: number, dueMs: number): void => {
    const buffer = this.#pool.take();
    const before = this.#env.now();
    copyBlock(this.#env.memory, this.#blockPtr, this.#blockBytes, buffer);
    const origin = this.#env.timeOrigin;
    this.#env.post({ type: "block", buffer, dueAt: origin + dueMs, startAt: origin + startedAtMs, doneAt: origin + before }, [buffer]);
  };

  #clearTimer(): void {
    if (this.#timer !== undefined) {
      this.#env.clearTimer(this.#timer);
      this.#timer = undefined;
    }
  }
}
