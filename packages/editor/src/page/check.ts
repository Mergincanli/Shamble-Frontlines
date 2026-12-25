// The game check on the tool's page (EDITOR_V2.md section 8, E2; plan-e2 section 2, "The game check on the page"; his
// Advisor's VERDICT-DOOR (a)): the game's own loader judges a level when the game starts on it, never at save or open
// (EDITOR_V2.md:289-290), so the check is the game's own start, through the door, on the level's play copy, and runs
// by its button alone. Its sentence is shown, never a gate. Each check names the history it judged, by identity, and
// that history's state then (every history numbers its states from 0, so a state alone could match a new level's). A
// new check calls off the one still running, and so do New and Open (`cancel`), which replace the history; only the
// newest verdict shows, and only while the same history is in the state it judged: in another, the line says the level
// changed since, and back in that state (an undo), the verdict holds again, as a state's number always names the same
// level (history.ts, `state`). The door is handed a fresh encoding of the play copy each time, whole, and the page keeps
// no buffer it hands over (security-auditor's C3 on E2's step 1). The page passes the door's `judgeBundle`; a test
// passes its own judge.

/**
 * The door's answer (`Verdict`, @shamble/client/verdict), named here by its shape: the browser specs import this
 * file's sentences and are type-checked without Vite's types (toolchain.yml), which the door's own file needs for its
 * Worker. tool.ts hands the door's `judgeBundle` to `GameCheck`, so a door answer this type does not hold fails the
 * editor's own type check there.
 */
type Verdict = { readonly kind: "taken" } | { readonly kind: "refused" | "failed" | "cancelled"; readonly sentence: string };

/** The game took the level. */
export const TAKEN = "The game takes this level.";
/** The start of the line when the game refused the level: the loader's own sentence follows. */
export const REFUSED = "The game refuses this level: ";
/** The start of the line when the check could not run: the door's own sentence follows. */
export const NOT_CHECKED = "The game could not check this level: ";
/** A check is running on the level as it stands. */
export const CHECKING = "The game is checking this level.";
/** The level has changed since its last check. */
export const CHANGED_SINCE = "The level has changed since the game checked it: Check in game checks it again.";

/** How a check reaches the game: the door's `judgeBundle`, or a test's stand-in. */
export type Judge = (bundle: ArrayBuffer, signal: AbortSignal) => Promise<Verdict>;

/** A history as the check knows it: told apart by identity, and the number of the state it is in. */
export interface Checked {
  readonly state: number;
}

/** The line a verdict gives. */
function sentenceOf(verdict: Verdict): string {
  if (verdict.kind === "taken") return TAKEN;
  return `${verdict.kind === "refused" ? REFUSED : NOT_CHECKED}${verdict.sentence}`;
}

/** The game check of the page: one check at a time, its verdict kept with the history and the state it judged. */
export class GameCheck {
  readonly #judge: Judge;
  readonly #answered: () => void;
  #running: { readonly of: Checked; readonly state: number; readonly controller: AbortController } | null = null;
  #verdict: { readonly of: Checked; readonly state: number; readonly sentence: string } | null = null;

  /** `answered` is told when a verdict comes in, so that the page shows its line again. */
  constructor(judge: Judge, answered: () => void) {
    this.#judge = judge;
    this.#answered = answered;
  }

  /** Checks `copy`, the play copy of `history` as it stands; a check still running is called off first. */
  run(history: Checked, copy: string): void {
    this.cancel();
    const running = { of: history, state: history.state, controller: new AbortController() };
    this.#running = running;
    const settle = (verdict: Verdict): void => {
      // A newer check, or New or Open, came first: this answer is no one's.
      if (this.#running !== running) return;
      this.#running = null;
      if (verdict.kind === "cancelled") return;
      this.#verdict = { of: running.of, state: running.state, sentence: sentenceOf(verdict) };
      this.#answered();
    };
    this.#judge(new TextEncoder().encode(copy).buffer, running.controller.signal).then(settle, (error: unknown) =>
      settle({ kind: "failed", sentence: error instanceof Error ? error.message : String(error) }),
    );
  }

  /** Calls off the check still running, whose verdict then never shows. */
  cancel(): void {
    this.#running?.controller.abort();
    this.#running = null;
  }

  /** What the status line says of the game check for `history` as it stands: "" when it was never checked. */
  sentence(history: Checked): string {
    const running = this.#running?.of === history ? this.#running : null;
    if (running !== null && running.state === history.state) return CHECKING;
    const verdict = this.#verdict?.of === history ? this.#verdict : null;
    if (verdict !== null && verdict.state === history.state) return verdict.sentence;
    return running !== null || verdict !== null ? CHANGED_SINCE : "";
  }
}
