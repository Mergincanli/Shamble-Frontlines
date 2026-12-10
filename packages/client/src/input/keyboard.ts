/**
 * The keyboard, by physical key (`KeyboardEvent.code`): the key's place on the board, whatever the layout prints on
 * it. It keeps what the page posts once per drawn frame: one bit per button held, and a running count of presses per
 * button that wraps at 256. A count never goes back, so a tap shorter than a frame is still in the next post, and a
 * post that is skipped loses nothing. It listens to nothing itself: the app hands it the events.
 *
 * Since the sights (change-set 4d) the game's mouse buttons come through here too, by the same counting (the aim,
 * and since the trigger the fire): the name is the keyboard's, which gives it most of the buttons. Which key or
 * mouse button is which button is the actions' table's to say (actions.ts).
 */
import { ACTIONS, BINDINGS, mouseHeld } from "./actions.ts";

/** A row of the table that is one of the game's buttons: its key, or its mouse button as the bit in `buttons`. */
interface Row {
  readonly code: string;
  /** 0 for a key. */
  readonly mouse: number;
  readonly pressedAs: number;
  readonly button: number;
}

/** The table's rows that are a game button (the page's own actions are no button), and the button each one is. */
const ROWS: readonly Row[] = BINDINGS.flatMap((row) => {
  const button = (ACTIONS as readonly string[]).indexOf(row.action);
  if (button < 0) return [];
  return "key" in row ? [{ code: row.key, mouse: 0, pressedAs: -1, button }] : [{ code: "", mouse: mouseHeld(row.mouse), pressedAs: row.mouse, button }];
});

export class KeyboardInput {
  /** Which of `ROWS` are down, one bit per row. */
  #down = 0;
  /** The mouse rows that are down, as their bits in a pointer event's `buttons`. */
  #mouseHeld = 0;
  #held = 0;
  readonly #counts = new Uint8Array(16);
  readonly #words = new DataView(this.#counts.buffer);
  readonly #made = new Int32Array(16);
  #presses = 0;
  #releases = 0;
  #changedAt = 0;
  #changes = 0;

  /** One bit per button held. */
  get held(): number {
    return this.#held;
  }

  /** The running press counts of buttons `4 * index` to `4 * index + 3`, one per byte, the first in the lowest. */
  word(index: 0 | 1 | 2 | 3): number {
    return this.#words.getUint32(4 * index, true);
  }

  /** Presses and releases so far, over all buttons, for the readout's tally; and when the last of them was. */
  get presses(): number {
    return this.#presses;
  }

  get releases(): number {
    return this.#releases;
  }

  /** The presses of each button so far, not wrapped: the tally compares them with the echo's, button by button. */
  get pressesByButton(): Int32Array {
    return this.#made;
  }

  get changedAt(): number {
    return this.#changedAt;
  }

  /**
   * How many times the held buttons have changed so far. A whole number, so that the page's frame can see "no key
   * changed" without reading a time: a real number read every frame is a number on the heap every frame until the
   * browser has optimised that code.
   */
  get changes(): number {
    return this.#changes;
  }

  /**
   * A key went down or up at `atMs`. Returns whether the game took it, so the caller can keep the browser from also
   * scrolling on Space. A key held down repeats its key-down: a repeat counts as nothing.
   *
   * `typing` says the focus is in a text box. A key that goes down there is the text box's and counts as nothing.
   * A key that comes up counts wherever it lands: a key held when the focus moved into the text box is let go
   * there, and would stay held for good otherwise. The text box keeps the event either way.
   */
  key(code: string, down: boolean, repeat: boolean, atMs: number, typing = false): boolean {
    const key = code === "" ? -1 : ROWS.findIndex((row) => row.code === code);
    if (key < 0 || (typing && down)) return false;
    if (!repeat) this.#settle(down ? this.#down | (1 << key) : this.#down & ~(1 << key), atMs);
    return !typing;
  }

  /**
   * The game's mouse buttons that are down, as their bits in a pointer event's `buttons`. Every move of the pointer
   * compares its own `buttons` with this, two whole numbers, and reads a time only when one of them is let go.
   */
  get mouseHeld(): number {
    return this.#mouseHeld;
  }

  /**
   * A pointer event at `atMs`: `buttons` are the mouse buttons it says are held, and `pressed` is the one that went
   * down on the picture with it (its `button`), or -1 when the event is no press there. A button of the game's goes
   * down only by its own press on the picture, as the camera's turn starts: one that went down elsewhere and is
   * dragged over the picture is no press. It comes up with any event that no longer names it, wherever the pointer
   * is: a release, a move after a release the page never saw (a menu of the browser's took it), a cancelled pointer.
   */
  mouse(buttons: number, atMs: number, pressed = -1): void {
    let down = this.#down;
    for (let row = 0; row < ROWS.length; row += 1) {
      const bound = ROWS[row];
      if (bound === undefined || bound.mouse === 0) continue;
      if ((buttons & bound.mouse) === 0) down &= ~(1 << row);
      else if (bound.pressedAs === pressed) down |= 1 << row;
    }
    this.#settle(down, atMs);
  }

  /**
   * Nothing is held any more, no key and no mouse button: the window lost the focus or the tab was hidden, and no
   * key-up and no release will come.
   */
  clear(atMs: number): void {
    this.#settle(0, atMs);
  }

  #settle(down: number, atMs: number): void {
    this.#down = down;
    let held = 0;
    let mouse = 0;
    for (let row = 0; row < ROWS.length; row += 1) {
      if ((down & (1 << row)) === 0) continue;
      held |= 1 << (ROWS[row]?.button ?? 0);
      mouse |= ROWS[row]?.mouse ?? 0;
    }
    this.#mouseHeld = mouse;
    const changed = held ^ this.#held;
    if (changed === 0) return;
    for (let button = 0; button < 16; button += 1) {
      if ((changed & (1 << button)) === 0) continue;
      if ((held & (1 << button)) !== 0) {
        // A typed array's element wraps at 256 by itself.
        this.#counts[button] = (this.#counts[button] ?? 0) + 1;
        this.#made[button] = (this.#made[button] ?? 0) + 1;
        this.#presses += 1;
      } else {
        this.#releases += 1;
      }
    }
    this.#held = held;
    this.#changedAt = atMs;
    this.#changes += 1;
  }
}
