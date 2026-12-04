// The pointer (change-set 4c, step 4): where the cursor is on the canvas, which fills the window from its top left
// corner (the page sizes the picture to the window). The page reads it once per drawn frame, for the cursor's ray and
// for the camera's look-ahead. And the camera's turn (his TURN-NOW (a) of 2026-11-30): while the middle mouse button
// is held after a press on the picture, the cursor's sideways travel is summed, and the page takes the sum once per
// frame to turn the camera, as his Testlines sandbox does. The turn is the page's alone: nothing of it is posted to
// the Worker. The game's own mouse buttons (the aim, since the sights) are the keyboard's to count (keyboard.ts).
import { mouseHeld, mouseOf } from "./actions.ts";

/**
 * The mouse button that turns the camera, as a pointer event's `button` and in its `buttons`: the actions' table's
 * row, which is the middle button (his CAM-TURN; the actions' test holds the names true).
 */
export const MIDDLE_BUTTON = mouseOf("turn");
export const MIDDLE_HELD = mouseHeld(MIDDLE_BUTTON);

export class PointerInput {
  #x = 0;
  #y = 0;
  #seen = false;
  #turning = false;
  #turn = 0;

  /** Whether the pointer has moved over the page since it loaded. */
  get seen(): boolean {
    return this.#seen;
  }

  /** Whether a turn is being made: the middle button is held since a press of it on the picture. */
  get turning(): boolean {
    return this.#turning;
  }

  /**
   * A pointer event's place in the window, in CSS pixels, and the buttons it says are held; a place that is no number
   * is not taken. While a turn is being made the sideways travel since the last place is summed; a move that says the
   * middle button is no longer held ends the turn (a release can arrive as a move when another button is held too).
   */
  moved(clientX: number, clientY: number, buttons = 0): void {
    if ((buttons & MIDDLE_HELD) === 0) this.#turning = false;
    if (!Number.isFinite(clientX) || !Number.isFinite(clientY)) return;
    if (this.#turning && this.#seen) this.#turn += clientX - this.#x;
    this.#x = clientX;
    this.#y = clientY;
    this.#seen = true;
  }

  /**
   * A button pressed on the picture: `button` is the one that went down, `buttons` all that are held now. A press of
   * the middle button starts a turn from where the press was; any other press changes nothing.
   */
  pressed(button: number, buttons: number, clientX: number, clientY: number): void {
    if (button !== MIDDLE_BUTTON || (buttons & MIDDLE_HELD) === 0) return;
    if (!Number.isFinite(clientX) || !Number.isFinite(clientY)) return;
    this.#x = clientX;
    this.#y = clientY;
    this.#seen = true;
    this.#turning = true;
  }

  /** A button let go anywhere, with the buttons still held: the turn ends when the middle one is not among them. */
  released(buttons: number): void {
    if ((buttons & MIDDLE_HELD) === 0) this.#turning = false;
  }

  /** The window lost the focus, the tab was hidden or the pointer was cancelled: no turn is being made. */
  letGo(): void {
    this.#turning = false;
  }

  /** The sideways travel summed since the last call, in CSS pixels (to the right is positive); then it is 0 again. */
  takeTurn(): number {
    const turn = this.#turn;
    this.#turn = 0;
    return turn;
  }

  /** The cursor's place across a canvas `width` wide: where the pointer last was, or the middle until it has moved. */
  x(width: number): number {
    return this.#seen ? this.#x : width / 2;
  }

  /** The cursor's place down a canvas `height` high: where the pointer last was, or the middle until it has moved. */
  y(height: number): number {
    return this.#seen ? this.#y : height / 2;
  }
}
