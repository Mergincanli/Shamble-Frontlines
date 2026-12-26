// What his own shot does to the page's picture for a moment (the gun tuning panel): the view's kick and the drawn gun's
// jolt. Drawn only: no ray, no aim and no shot reads either. The view widens by the `recoil_view_kick` of the gun that shot (his
// Export's number; 0 is no kick) as the old game's did on each shot (`fireOnce`, legacy/shamble-game.js:1481, its fall
// at :2839), without that game's fixed part, so his 0 shows none, and without its shake. It is counted at the old
// game's 52-degree lens and handed on as a share of the lens in use, its fall with it, so a kick keeps its shape on
// every camera. The gun jolts back along its bar on every shot, whatever the kick. The numbers but his are stand-ins
// in feel.json. Two plain numbers a frame: nothing is allocated.

/** The kick's and the jolt's numbers (feel.json): stand-ins his Brave check decides. */
export interface KickFeel {
  /** How far one shot widens the view for each unit of the gun's kick, and the most it widens in all, in degrees. */
  readonly kick_per_unit_deg: number;
  readonly kick_most_deg: number;
  /** How fast the view comes back, in degrees a second. */
  readonly kick_fall_deg_per_s: number;
  /** The lens the three numbers above are for, in degrees from top to bottom. */
  readonly kick_at_lens_deg: number;
  /** How far the drawn gun goes back on a shot, in metres at the figure's drawn height, and how long until it is back. */
  readonly jolt_back_m: number;
  readonly jolt_time_s: number;
}

/** The view's kick and the gun's jolt, frame by frame. Made once a page. */
export class ViewKick {
  /** Each gun's own kick, `recoil_view_kick`, by its rank: the match's content sets both, a development build's gun panel the first. */
  readonly strengths = [0, 0];
  /**
   * How far back his drawn gun stands this frame, in metres at the figure's drawn height: 0 at rest. One number in one
   * array, which everything that draws the gun or starts at its tip reads: the figure, the aim line, his tracers.
   */
  readonly jolt = new Float32Array(1);
  readonly #feel: KickFeel;
  /** How far the view is widened now, in degrees at the feel's own lens. */
  #wide = 0;
  #frameMs = Number.NaN;
  #shotMs = Number.NEGATIVE_INFINITY;

  constructor(feel: KickFeel) {
    this.#feel = feel;
  }

  /**
   * One frame at `timeMs` that begins this many shots of his own, `first` of his first gun and `second` of the other: what
   * is left of the kick first comes back, then they add to it.
   * Not called `frame`: the browser's allocation test (allocation.spec.ts) adds up the link's own `frame` by that name.
   */
  advance(timeMs: number, first: number, second: number): void {
    const feel = this.#feel;
    const seconds = timeMs > this.#frameMs ? (timeMs - this.#frameMs) / 1000 : 0;
    this.#frameMs = timeMs;
    this.#wide = Math.max(0, this.#wide - feel.kick_fall_deg_per_s * seconds);
    if (first + second > 0) {
      const units = (this.strengths[0] ?? 0) * first + (this.strengths[1] ?? 0) * second;
      this.#wide = Math.min(feel.kick_most_deg, this.#wide + feel.kick_per_unit_deg * units);
      this.#shotMs = timeMs;
    }
    const since = (timeMs - this.#shotMs) / 1000;
    this.jolt[0] = since < feel.jolt_time_s ? feel.jolt_back_m * (1 - since / feel.jolt_time_s) : 0;
  }

  /** How much wider than its lens the view is drawn this frame, as a share of the lens' angle: 0 at rest. */
  get widen(): number {
    return this.#wide / this.#feel.kick_at_lens_deg;
  }
}

/**
 * A projection widened by `widen` of its own angle from top to bottom, in place, about one point of the picture that
 * stays where it is: `atX`, `atY`, from -1 to 1 (right and up). `elements` is a perspective projection's 16 numbers by
 * columns, as three keeps them. About the cursor, the spot he aims at does not move under it as the view kicks.
 */
export function widenProjection(elements: number[], widen: number, atX: number, atY: number): void {
  const half = Math.atan(1 / (elements[5] ?? 1));
  const share = Math.tan(half) / Math.tan(half * (1 + widen));
  elements[0] = (elements[0] ?? 0) * share;
  elements[5] = (elements[5] ?? 0) * share;
  elements[8] = (elements[8] ?? 0) * share - (1 - share) * atX;
  elements[9] = (elements[9] ?? 0) * share - (1 - share) * atY;
}
