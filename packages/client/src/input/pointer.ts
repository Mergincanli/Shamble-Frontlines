// The pointer (change-set 4c, step 4): where the cursor is on the canvas, which fills the window from its top left
// corner (the page sizes the picture to the window). The page reads it once per drawn frame, for the cursor's ray and
// for the camera's look-ahead. No mouse button is a game button yet: the first one comes with the sights.

export class PointerInput {
  #x = 0;
  #y = 0;
  #seen = false;

  /** Whether the pointer has moved over the page since it loaded. */
  get seen(): boolean {
    return this.#seen;
  }

  /** A pointer event's place in the window, in CSS pixels; a place that is no number is not taken. */
  moved(clientX: number, clientY: number): void {
    if (!Number.isFinite(clientX) || !Number.isFinite(clientY)) return;
    this.#x = clientX;
    this.#y = clientY;
    this.#seen = true;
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
