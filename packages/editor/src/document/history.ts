// The level document's history (EDITOR_V2.md section 8, E1): the one writer of a level. It runs a command (commands.ts,
// judged first) and keeps the step that undoes it; undo replays that step and keeps the one it gives back for redo, and
// so on, each step built from the level's own frozen entries, never from what a caller holds. It holds data per
// command, never a copy of the level, and at most 1,000 steps back: past that the oldest is dropped, the level keeping
// everything. A new command clears redo; a refused one changes nothing, redo and the saved mark included. The saved
// mark names the state the level was in when last saved (or opened), so it holds after undo and redo and is lost for
// good when that state can no longer be reached.
import { apply, type ChangeRecord, type Command, replay, type Step } from "./commands.ts";
import type { Level, LevelView } from "./level.ts";

/** The most steps undo goes back (a default for his veto). */
export const HISTORY_LIMIT = 1_000;

/** What running a command gave: what it changed, entry by entry, or why it was refused (then nothing changed). */
export type Ran = { readonly ok: true; readonly changes: readonly ChangeRecord[] } | { readonly ok: false; readonly problem: string };

/** A step to replay, and the state it leads to (each state of the level is numbered once, the opened one 0). */
type Move = { readonly step: Step; readonly state: number };

export class History {
  readonly #level: Level;
  readonly #back: Move[] = [];
  readonly #forth: Move[] = [];
  #state = 0;
  #lastState = 0;
  #savedState = 0;

  /** A history over a level just opened (openLevel), which it then owns: the level's state then is the saved one. */
  constructor(level: Level) {
    this.#level = level;
  }

  /** The level, to draw and to save: read only; the history changes it. */
  get level(): LevelView {
    return this.#level;
  }

  /** How many steps undo, and redo, can take now. */
  get undoCount(): number {
    return this.#back.length;
  }

  get redoCount(): number {
    return this.#forth.length;
  }

  /** A command, judged and done; a new state of the level, which clears redo. */
  run(command: Command): Ran {
    const done = apply(this.#level, command);
    if (!done.ok) return done;
    this.#back.push({ step: done.inverse, state: this.#state });
    if (this.#back.length > HISTORY_LIMIT) this.#back.shift();
    this.#forth.length = 0;
    this.#lastState += 1;
    this.#state = this.#lastState;
    return { ok: true, changes: done.changes };
  }

  /** The last step undone: what it changed, or null when there is nothing to undo (then nothing changed). */
  undo(): readonly ChangeRecord[] | null {
    const move = this.#back.pop();
    if (move === undefined) return null;
    const done = replay(this.#level, move.step);
    this.#forth.push({ step: done.inverse, state: this.#state });
    this.#state = move.state;
    return done.changes;
  }

  /** The last step undone, done again: what it changed, or null when there is nothing to redo (then nothing changed). */
  redo(): readonly ChangeRecord[] | null {
    const move = this.#forth.pop();
    if (move === undefined) return null;
    const done = replay(this.#level, move.step);
    this.#back.push({ step: done.inverse, state: this.#state });
    this.#state = move.state;
    return done.changes;
  }

  /** The level's state now is the saved one (after a save). */
  markSaved(): void {
    this.#savedState = this.#state;
  }

  /** Whether the level is in the state it was last saved (or opened) in. */
  isSaved(): boolean {
    return this.#state === this.#savedState;
  }
}
