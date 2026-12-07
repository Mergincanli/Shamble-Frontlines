// The page's one frame loop (EDITOR_V2.md section 8, E2b; plan-e2 section 2, "One loop, and what the readout
// measures"): a view that changed asks for a frame (`wake`), and in that frame each view draws only if something it
// shows changed since it last drew, and says whether it drew; on the measure routes every view draws every frame, so
// that the times measure the drawing and not the mouse. The time between two frames in a row that each drew goes to
// the ring the readout reads: a frame that drew asks for the next, and one with nothing to draw asks for none, so a
// quiet page runs no frame at all and adds no time (the 3D view stops three's own loop in the call that draws,
// scene3d.ts; only an open play tab's watch asks for frames, play/open.ts). A count of the frames in which every view
// drew is kept for the development hook (main.ts). Nothing is made per frame.
import type { FrameRing } from "./readout.ts";

/** A view the loop draws: it draws if something it shows changed, or in any case when `always`, and says whether it drew. */
export type Draw = (always: boolean) => boolean;

export class FrameLoop {
  readonly #window: Window;
  readonly #draws: readonly Draw[];
  readonly #ring: FrameRing;
  /** Called after each frame that drew, with that frame's time. */
  readonly #drew: (now: number) => void;
  readonly #frame = (now: number): void => this.#run(now);
  #queued = false;
  #always = false;
  #last: number | null = null;
  #everyDrew = 0;

  constructor(window: Window, draws: readonly Draw[], ring: FrameRing, drew: (now: number) => void) {
    [this.#window, this.#draws, this.#ring, this.#drew] = [window, draws, ring, drew];
  }

  /** How many frames drew every view. */
  get everyDrew(): number {
    return this.#everyDrew;
  }

  /** Asks for one frame, however often it is asked before the frame comes. */
  wake(): void {
    if (this.#queued) return;
    this.#queued = true;
    this.#window.requestAnimationFrame(this.#frame);
  }

  /** Every view drawn in every frame from now on (the measure routes). */
  always(): void {
    this.#always = true;
    this.wake();
  }

  /** A new level: the times held go, and none spans its start, whose first frames make its objects (LOOP-LOAD). */
  restart(): void {
    this.#last = null;
    this.#ring.clear();
  }

  #run(now: number): void {
    this.#queued = false;
    let drew = 0;
    for (const draw of this.#draws) if (draw(this.#always)) drew += 1;
    if (drew === 0) this.#last = null;
    else {
      if (this.#last !== null) this.#ring.push(now - this.#last);
      this.#last = now;
      this.#drew(now);
    }
    if (drew === this.#draws.length) this.#everyDrew += 1;
    // A frame that drew asks for the next: with nothing new by then, it draws nothing and the next time starts afresh.
    if (this.#always || drew > 0) this.wake();
  }
}
