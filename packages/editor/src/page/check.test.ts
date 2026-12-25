// The door the level tool's game check runs through (`@shamble/client/verdict`, packages/client/src/app/verdict.ts; E2
// step 1; his Advisor's VERDICT-DOOR (a), with its Node test in the tool's package as E1's amendment 1 put the map
// door's): exactly its seven values; one check, by a stand-in Worker, decided by the first answer: taken on `ready`,
// refused in the Worker's own words on `error`, failed in the door's fixed words on an answer it does not know, on the
// Worker's error event, on a Worker that cannot be made or that throws when handed the start, or on no answer in time;
// a bundle outside 1 byte to the game's cap refused before any Worker is made; called off by an abort, whenever it
// comes; and the Worker ended exactly once whenever one was made. This file runs in Node, so importing the door loads
// no Worker module. Then the page's game check (check.ts, `GameCheck`), with a judge of its own: each line it gives; a
// fresh buffer for each check; a newer check calling off the older, whose answer never shows; a verdict shown only
// while the history it judged is in the state it judged, and again back in that state; and a check called off when
// New or Open replaces the history, never shown on the new one though that reaches the same state number.
import { readFileSync } from "node:fs";
import * as Door from "@shamble/client/verdict";
import { BUNDLE_SIZE, CANCELLED, type CheckWorker, judgeWith, NO_ANSWER, UNKNOWN_ANSWER, type Verdict, WORKER_FAILED } from "@shamble/client/verdict";
import { describe, expect, test } from "vitest";
import { MAX_BUNDLE_BYTES, type PageToWorker } from "../../../sim-worker/src/messages.ts";
import { CHANGED_SINCE, CHECKING, GameCheck, type Judge, NOT_CHECKED, REFUSED, TAKEN } from "./check.ts";

/** A stand-in for the game's Worker: it writes down what the check does to it, and answers as its test says. */
class StandIn implements CheckWorker {
  readonly posted: { readonly message: PageToWorker; readonly transfer: Transferable[] }[] = [];
  terminated = 0;
  readonly #listeners: { readonly type: "message" | "error"; readonly listener: (event: MessageEvent<unknown>) => void }[] = [];
  /** What the stand-in does once the start is posted, a turn later, as a Worker answers. */
  readonly #onStart: (worker: StandIn) => void;

  constructor(onStart: (worker: StandIn) => void = () => undefined) {
    this.#onStart = onStart;
  }

  postMessage(message: PageToWorker, transfer: Transferable[]): void {
    this.posted.push({ message, transfer });
    queueMicrotask(() => this.#onStart(this));
  }

  addEventListener(type: "message", listener: (event: MessageEvent<unknown>) => void): void;
  addEventListener(type: "error", listener: () => void): void;
  addEventListener(type: "message" | "error", listener: (event: MessageEvent<unknown>) => void): void {
    this.#listeners.push({ type, listener });
  }

  terminate(): void {
    this.terminated += 1;
  }

  /** A message from the Worker. */
  answer(data: unknown): void {
    for (const { type, listener } of this.#listeners) if (type === "message") listener(new MessageEvent("message", { data }));
  }

  /** The Worker's error event: its script failed. */
  fail(): void {
    for (const { type, listener } of this.#listeners) if (type === "error") listener(new MessageEvent("error"));
  }
}

/** A stand-in that throws when it is handed the start, as a `postMessage` that cannot clone its message does. */
class Throwing extends StandIn {
  override postMessage(): void {
    throw new Error("the start could not be posted");
  }
}

/** A bundle of `bytes` bytes. */
const bundleOf = (bytes = 16): ArrayBuffer => new ArrayBuffer(bytes);
/** Lets every turn queued so far run. */
const turns = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));
/** The game's `ready`, as the Worker sends it. */
const READY = { type: "ready", blockBytes: 64, tickHz: 30 };

/** One check by a stand-in that answers as `onStart` says, with what it was told. */
async function checked(onStart: (worker: StandIn) => void, bytes = 16): Promise<{ verdict: Verdict; worker: StandIn; bundle: ArrayBuffer }> {
  const worker = new StandIn(onStart);
  const bundle = bundleOf(bytes);
  const verdict = await judgeWith(() => worker, bundle, 1_000);
  return { verdict, worker, bundle };
}

describe("the door the tool's game check runs through", () => {
  // Its values, pinned by the type check (tsconfig.test.json, in CI's toolchain run): a value the door adds or drops
  // fails it here, and the test below holds the module to the same list when it runs.
  const NAMES: Record<keyof typeof Door, true> = {
    BUNDLE_SIZE: true,
    CANCELLED: true,
    judgeBundle: true,
    judgeWith: true,
    NO_ANSWER: true,
    UNKNOWN_ANSWER: true,
    WORKER_FAILED: true,
  };

  test("holds exactly its seven values, as the module holds them when it runs; its sentences are fixed text that never names WebAssembly", () => {
    expect(Object.keys(NAMES)).toHaveLength(7);
    expect(Object.keys(Door).sort()).toEqual(Object.keys(NAMES).sort());
    const sentences = [NO_ANSWER, UNKNOWN_ANSWER, WORKER_FAILED, BUNDLE_SIZE, CANCELLED];
    expect(new Set(sentences).size).toBe(sentences.length);
    for (const sentence of sentences) expect(sentence).toMatch(/^[a-z][^\n]*[A-Za-z0-9]$/);
    for (const sentence of sentences) expect(sentence).not.toContain("WebAssembly");
  });

  test("the Worker's module is imported only inside a check, by its quoted address: once, and never at the top of the file", () => {
    const text = readFileSync(new URL("../../../client/src/app/verdict.ts", import.meta.url), "utf8");
    expect(text.match(/@shamble\/sim-worker\/worker\?worker/g)).toHaveLength(1);
    expect(text).toContain('await import("@shamble/sim-worker/worker?worker")');
    expect(text).not.toMatch(/^import[^\n]*worker\?worker/m);
    expect(typeof Door.judgeBundle).toBe("function");
  });

  test("taken: the start posted once with the bundle transferred and no padding, the first answer `ready`, the Worker ended once", async () => {
    const { verdict, worker, bundle } = await checked((each) => each.answer(READY));
    expect(verdict).toEqual({ kind: "taken" });
    expect(worker.posted).toHaveLength(1);
    const start = worker.posted[0]?.message;
    expect(start).toEqual({ type: "start", padBytes: 0, bundle });
    // The very buffer, not an equal one: the caller's is the one transferred.
    expect(start?.type === "start" ? start.bundle : null).toBe(bundle);
    expect(worker.posted[0]?.transfer).toHaveLength(1);
    expect(worker.posted[0]?.transfer[0]).toBe(bundle);
    expect(worker.terminated).toBe(1);
  });

  test("refused: the Worker's `error` sentence is the verdict's, word for word, and the Worker is ended once", async () => {
    const sentence = "the content is refused: 6.0005 is not a whole number of 1/1000 m in maps/test-scene.json at shapes[0].max[0]";
    const { verdict, worker } = await checked((each) => each.answer({ type: "error", message: sentence }));
    expect(verdict).toEqual({ kind: "refused", sentence });
    expect(worker.terminated).toBe(1);
  });

  test("only the first answer counts: a refusal after `ready`, or a second refusal, changes nothing", async () => {
    const first = await checked((each) => {
      each.answer(READY);
      each.answer({ type: "error", message: "late" });
    });
    expect(first.verdict).toEqual({ kind: "taken" });
    expect(first.worker.terminated).toBe(1);
    const second = await checked((each) => {
      each.answer({ type: "error", message: "first" });
      each.answer({ type: "error", message: "second" });
      each.fail();
    });
    expect(second.verdict).toEqual({ kind: "refused", sentence: "first" });
    expect(second.worker.terminated).toBe(1);
  });

  test("an answer it does not know fails in its fixed words: another type, a malformed `ready` or `error`, a block before `ready`, no object", async () => {
    const answers: unknown[] = [
      { type: "nope" },
      { type: "ready" },
      { type: "ready", blockBytes: -1, tickHz: 30 },
      { type: "error", message: 7 },
      { type: "block", buffer: new ArrayBuffer(8), dueAt: 1, startAt: 1, doneAt: 1 },
      "ready",
      null,
    ];
    for (const data of answers) {
      const { verdict, worker } = await checked((each) => each.answer(data));
      expect(verdict, JSON.stringify(data)).toEqual({ kind: "failed", sentence: UNKNOWN_ANSWER });
      expect(worker.terminated, JSON.stringify(data)).toBe(1);
    }
  });

  test("the Worker's error event fails in its fixed words, and the Worker is ended once", async () => {
    const { verdict, worker } = await checked((each) => each.fail());
    expect(verdict).toEqual({ kind: "failed", sentence: WORKER_FAILED });
    expect(worker.terminated).toBe(1);
  });

  test("a Worker that cannot be made fails in the same words, a throw or a refusal alike, with nothing to end", async () => {
    const thrown = await judgeWith(() => {
      throw new Error("no Worker here");
    }, bundleOf(), 1_000);
    expect(thrown).toEqual({ kind: "failed", sentence: WORKER_FAILED });
    const refused = await judgeWith(() => Promise.reject(new Error("the module did not load")), bundleOf(), 1_000);
    expect(refused).toEqual({ kind: "failed", sentence: WORKER_FAILED });
  });

  test("a Worker that throws when handed the start fails in the same words at once, and is ended once", async () => {
    const worker = new Throwing();
    // Its wait is far past the test's own time limit, so only the throw can end the check in time.
    const verdict = await judgeWith(() => worker, bundleOf(), 60_000);
    expect(verdict).toEqual({ kind: "failed", sentence: WORKER_FAILED });
    expect(worker.terminated).toBe(1);
  });

  test("no answer in time fails in its fixed words, and the Worker is ended once", async () => {
    const worker = new StandIn();
    const verdict = await judgeWith(() => worker, bundleOf(), 5);
    expect(verdict).toEqual({ kind: "failed", sentence: NO_ANSWER });
    expect(worker.posted).toHaveLength(1);
    expect(worker.terminated).toBe(1);
  });

  test("a bundle outside 1 byte to the game's cap is refused before any Worker is made; the cap itself is posted", async () => {
    for (const bytes of [0, MAX_BUNDLE_BYTES + 1]) {
      let made = 0;
      const verdict = await judgeWith(
        () => {
          made += 1;
          return new StandIn();
        },
        bundleOf(bytes),
        1_000,
      );
      expect([verdict, made], String(bytes)).toEqual([{ kind: "failed", sentence: BUNDLE_SIZE }, 0]);
    }
    for (const bytes of [1, MAX_BUNDLE_BYTES]) {
      const { verdict, worker } = await checked((each) => each.answer(READY), bytes);
      expect([verdict, worker.posted.length, worker.terminated], String(bytes)).toEqual([{ kind: "taken" }, 1, 1]);
    }
  });

  test("an abort calls the check off: before it starts (no Worker made), while the Worker is made (ended unused), and while it waits (ended once)", async () => {
    const before = new AbortController();
    before.abort();
    let made = 0;
    const early = await judgeWith(
      () => {
        made += 1;
        return new StandIn();
      },
      bundleOf(),
      1_000,
      before.signal,
    );
    expect([early, made]).toEqual([{ kind: "cancelled", sentence: CANCELLED }, 0]);

    const making = new AbortController();
    const unused = new StandIn();
    let hand: (worker: StandIn) => void = () => undefined;
    const pending = judgeWith(() => new Promise<StandIn>((resolve) => (hand = resolve)), bundleOf(), 1_000, making.signal);
    await turns();
    making.abort();
    hand(unused);
    expect(await pending).toEqual({ kind: "cancelled", sentence: CANCELLED });
    await turns();
    expect([unused.posted.length, unused.terminated]).toEqual([0, 1]);

    const waiting = new AbortController();
    const worker = new StandIn();
    const later = judgeWith(() => worker, bundleOf(), 1_000, waiting.signal);
    await turns();
    expect(worker.posted).toHaveLength(1);
    waiting.abort();
    expect(await later).toEqual({ kind: "cancelled", sentence: CANCELLED });
    worker.answer(READY);
    expect(worker.terminated).toBe(1);
  });
});

/** A judge that holds each check until its test answers it, and writes down what each check was handed. */
class Held {
  readonly calls: { readonly bytes: Uint8Array; readonly buffer: ArrayBuffer; readonly signal: AbortSignal; readonly answer: (verdict: Verdict) => void }[] = [];
  readonly judge: Judge = (buffer, signal) => new Promise((answer) => this.calls.push({ bytes: new Uint8Array(buffer), buffer, signal, answer }));

  /** The `at`th check, or a failed test. */
  call(at: number): Held["calls"][number] {
    const call = this.calls[at];
    if (call === undefined) throw new Error(`no check ${at}`);
    return call;
  }
}

/** A history as the check knows it: its identity and its state. */
const historyAt = (state: number): { state: number } => ({ state });

describe("the page's game check: one at a time, each verdict with the history and the state it judged", () => {
  test("each line: checking, taken, refused in the loader's words, not checked in the door's; a fresh buffer each time", async () => {
    const held = new Held();
    let answered = 0;
    const check = new GameCheck(held.judge, () => (answered += 1));
    const history = historyAt(0);
    expect(check.sentence(history)).toBe("");
    check.run(history, "copy <one>");
    expect(check.sentence(history)).toBe(CHECKING);
    expect(new TextDecoder().decode(held.call(0).bytes)).toBe("copy <one>");
    held.call(0).answer({ kind: "taken" });
    await turns();
    expect([check.sentence(history), answered, held.call(0).signal.aborted]).toEqual([TAKEN, 1, false]);
    const lines: [Verdict, string][] = [
      [{ kind: "refused", sentence: 'the content is refused: "<b>x</b>" is not an id' }, `${REFUSED}the content is refused: "<b>x</b>" is not an id`],
      [{ kind: "failed", sentence: NO_ANSWER }, `${NOT_CHECKED}${NO_ANSWER}`],
    ];
    for (const [verdict, line] of lines) {
      check.run(history, "copy");
      held.call(held.calls.length - 1).answer(verdict);
      await turns();
      expect(check.sentence(history)).toBe(line);
    }
    // Each check is handed a buffer of its own.
    expect(new Set(held.calls.map(({ buffer }) => buffer)).size).toBe(held.calls.length);
    // A judge that throws gives the door's way of saying so, never a hang.
    const throwing = new GameCheck(() => Promise.reject(new Error("no door")), () => undefined);
    throwing.run(history, "copy");
    await turns();
    expect(throwing.sentence(history)).toBe(`${NOT_CHECKED}no door`);
  });

  test("a newer check calls off the older, whose answer never shows, even when it comes last", async () => {
    const held = new Held();
    let answered = 0;
    const check = new GameCheck(held.judge, () => (answered += 1));
    const history = historyAt(0);
    check.run(history, "first");
    check.run(history, "second");
    expect([held.call(0).signal.aborted, held.call(1).signal.aborted]).toEqual([true, false]);
    held.call(1).answer({ kind: "refused", sentence: "the second" });
    await turns();
    held.call(0).answer({ kind: "taken" });
    await turns();
    expect([check.sentence(history), answered]).toEqual([`${REFUSED}the second`, 1]);
  });

  test("a verdict shows only while its history is in the state it judged, and again back in that state", async () => {
    const held = new Held();
    const check = new GameCheck(held.judge, () => undefined);
    const history = historyAt(4);
    check.run(history, "copy");
    // The level changes while the check runs: its answer is for the state before.
    history.state = 5;
    expect(check.sentence(history)).toBe(CHANGED_SINCE);
    held.call(0).answer({ kind: "taken" });
    await turns();
    expect(check.sentence(history)).toBe(CHANGED_SINCE);
    // An undo back to the state judged: the verdict holds again, as that state's number names the same level.
    history.state = 4;
    expect(check.sentence(history)).toBe(TAKEN);
  });

  test("New and Open call off the check running; its answer never shows, on the old history or the new, at the same state", async () => {
    const held = new Held();
    let answered = 0;
    const check = new GameCheck(held.judge, () => (answered += 1));
    const [old, replaced] = [historyAt(0), historyAt(0)];
    check.run(old, "copy");
    check.cancel();
    expect(held.call(0).signal.aborted).toBe(true);
    held.call(0).answer({ kind: "taken" });
    await turns();
    expect([check.sentence(old), check.sentence(replaced), answered]).toEqual(["", "", 0]);
    // A verdict of one history never shows on another, whatever their states.
    check.run(old, "copy");
    held.call(1).answer({ kind: "taken" });
    await turns();
    expect([check.sentence(old), check.sentence(replaced)]).toEqual([TAKEN, ""]);
    // An answer of cancelled, as the door gives on an abort, shows nothing.
    check.run(replaced, "copy");
    held.call(2).answer({ kind: "cancelled", sentence: CANCELLED });
    await turns();
    expect([check.sentence(replaced), answered]).toEqual(["", 1]);
  });
});
