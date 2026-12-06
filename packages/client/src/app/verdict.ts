// The level tool's one door to the game's judgement of a level (`@shamble/client/verdict` in packages/client/package.json;
// EDITOR_V2.md section 8, E2; his Advisor's VERDICT-DOOR (a)): the game's own start, the players' own Worker made as the
// player's page makes it (boot.ts), handed a bundle once, says whether the game takes it or refuses it, and in which of
// the loader's own words. The game's loader judges a level when the game starts on it (EDITOR_V2.md section 8): this is
// that start, in a Worker of its own that is ended at its first answer. The door knows no level, document or page, and
// copies no start-up code (PLAY-ROUTE). The player's page never imports this file: `main.ts` imports `boot.ts`. The
// Worker's module is imported only when a check runs, so a test of this file in Node loads none.
import { isWorkerToPage, MAX_BUNDLE_BYTES, type PageToWorker } from "@shamble/sim-worker";

/** What a check answers. Every answer but `taken` carries a sentence to show as text. */
export type Verdict =
  /** The game's start took the bundle: its Worker said `ready`. */
  | { readonly kind: "taken" }
  /** The game's start refused it: the Worker's own sentence, the loader's as the Worker cuts it. */
  | { readonly kind: "refused"; readonly sentence: string }
  /** The check could not run: one of the fixed sentences below. */
  | { readonly kind: "failed"; readonly sentence: string }
  /** The check was called off before its answer. */
  | { readonly kind: "cancelled"; readonly sentence: string };

/** No answer came before the wait ended. */
export const NO_ANSWER = "the game's start gave no answer in time";
/** The first answer was not one a start gives. */
export const UNKNOWN_ANSWER = "the game's start answered with a message this page does not know";
/** The Worker could not be made, or its script failed. */
export const WORKER_FAILED = "the game's start could not run in this tab";
/** The bundle was empty or past the game's cap, so no Worker was made. */
export const BUNDLE_SIZE = "the game takes a bundle of 1 byte to 8 MiB";
/** The check was called off. */
export const CANCELLED = "the check was called off";

/** What a check needs of its Worker: the game's own (a `Worker`), or a test's stand-in. */
export interface CheckWorker {
  postMessage(message: PageToWorker, transfer: Transferable[]): void;
  addEventListener(type: "message", listener: (event: MessageEvent<unknown>) => void): void;
  addEventListener(type: "error", listener: () => void): void;
  terminate(): void;
}

/** How long a check waits for the game's first answer: the Wasm loads before it, so the wait is long. */
const WAIT_MS = 10_000;

/** The verdict a Worker's first message gives: `ready` is taken, `error` refused with its sentence, anything else failed. */
function answerOf(data: unknown): Verdict {
  if (!isWorkerToPage(data)) return { kind: "failed", sentence: UNKNOWN_ANSWER };
  if (data.type === "ready") return { kind: "taken" };
  if (data.type === "error") return { kind: "refused", sentence: data.message };
  return { kind: "failed", sentence: UNKNOWN_ANSWER };
}

/**
 * One check of `bundle`, by the Worker `make` gives, which is always ended. The bundle is transferred, so the caller's
 * buffer is detached: the caller hands a copy it does not keep. A bundle outside 1 byte to the game's cap is refused
 * before any Worker is made. The first answer decides; the Worker's error event, a `make` that fails, a Worker that
 * throws while it is set up or handed the start, or no answer in `waitMs` fails with a fixed sentence; an abort calls
 * the check off.
 */
export function judgeWith(make: () => CheckWorker | Promise<CheckWorker>, bundle: ArrayBuffer, waitMs: number, signal?: AbortSignal): Promise<Verdict> {
  if (bundle.byteLength < 1 || bundle.byteLength > MAX_BUNDLE_BYTES) return Promise.resolve({ kind: "failed", sentence: BUNDLE_SIZE });
  if (signal?.aborted === true) return Promise.resolve({ kind: "cancelled", sentence: CANCELLED });
  return new Promise<Verdict>((resolve) => {
    let worker: CheckWorker | undefined;
    let done = false;
    const finish = (verdict: Verdict): void => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      signal?.removeEventListener("abort", abort);
      worker?.terminate();
      resolve(verdict);
    };
    const abort = (): void => finish({ kind: "cancelled", sentence: CANCELLED });
    const timer = setTimeout(() => finish({ kind: "failed", sentence: NO_ANSWER }), waitMs);
    signal?.addEventListener("abort", abort);
    Promise.resolve()
      .then(make)
      .then((made) => {
        // Called off, or out of time, while the Worker was being made: it is ended unused.
        if (done) {
          made.terminate();
          return;
        }
        worker = made;
        made.addEventListener("message", (event) => finish(answerOf(event.data)));
        made.addEventListener("error", () => finish({ kind: "failed", sentence: WORKER_FAILED }));
        made.postMessage({ type: "start", padBytes: 0, bundle }, [bundle]);
      })
      // A `make` that throws or refuses, or a Worker that throws while it is set up or handed the start: the check
      // could not run, and a Worker already made is ended (`finish`).
      .catch(() => finish({ kind: "failed", sentence: WORKER_FAILED }));
  });
}

/** One check of `bundle` by the game's own start in a Worker of its own (`judgeWith`), waiting 10 seconds at most. */
export function judgeBundle(bundle: ArrayBuffer, signal?: AbortSignal): Promise<Verdict> {
  return judgeWith(async () => new (await import("@shamble/sim-worker/worker?worker")).default(), bundle, WAIT_MS, signal);
}
