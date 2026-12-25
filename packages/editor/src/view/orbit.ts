// The 3D view's camera (EDITOR_V2.md section 8, E2b; plan-e2 section 2, "The 3D view"): it looks at a point of the
// level from a distance, turned about the vertical (`yaw`: 0 looks from +z toward -z, as the client's empty scene's
// camera does, so x runs to the right as in the plan view) and raised above the horizon (`pitch`). A left drag orbits
// (the level turns with the mouse), a middle drag pans along the ground (the ground follows the mouse), the wheel zooms
// toward the point. Pure numbers, tested in Node; scene3d.ts places three's camera from them.

/** How far a pixel of drag turns the view, in radians. */
export const TURN_PER_PIXEL = 0.005;
/** The lowest and highest the view looks from, above the horizon: never under the ground, never straight down. */
export const LOWEST_PITCH = (5 * Math.PI) / 180;
export const HIGHEST_PITCH = (89 * Math.PI) / 180;
/** The wheel's zoom: a factor of e for every 1 / ZOOM_PER_PIXEL pixels, as the plan view's wheel (plan.ts). */
export const ZOOM_PER_PIXEL = 0.0015;
/** The nearest and farthest the view stands from its point, in metres. */
export const NEAREST = 1;
export const FARTHEST = 4_000;

/** Where the client's empty scene's camera stands, looking at the origin (scene.ts, `buildEmptyScene`). */
const START: readonly [number, number, number] = [0, 14, 16];

const clamp = (value: number, low: number, high: number): number => Math.min(high, Math.max(low, value));

/** A box's corners, as a level's bounds give them. */
export interface Corners {
  readonly min: readonly [number, number, number];
  readonly max: readonly [number, number, number];
}

/** The view's point, turn, height and distance. */
export class Orbit {
  target: [number, number, number] = [0, 0, 0];
  yaw = 0;
  pitch = Math.atan2(START[1], START[2]);
  distance = Math.hypot(START[1], START[2]);

  /** Where the camera stands. */
  position(): [number, number, number] {
    const across = this.distance * Math.cos(this.pitch);
    return [this.target[0] + across * Math.sin(this.yaw), this.target[1] + this.distance * Math.sin(this.pitch), this.target[2] + across * Math.cos(this.yaw)];
  }

  /** A left drag of (dx, dy) pixels: right turns the level right, down raises the view. */
  orbit(dx: number, dy: number): void {
    this.yaw -= dx * TURN_PER_PIXEL;
    this.pitch = clamp(this.pitch + dy * TURN_PER_PIXEL, LOWEST_PITCH, HIGHEST_PITCH);
  }

  /** A middle drag of (dx, dy) pixels on a view `high` pixels tall that sees `fovDeg` degrees from top to bottom: the ground at the point follows the mouse. */
  pan(dx: number, dy: number, high: number, fovDeg: number): void {
    const perPixel = (2 * this.distance * Math.tan((fovDeg * Math.PI) / 360)) / Math.max(1, high);
    // Right on the screen is (cos, 0, -sin) on the ground; away from the camera, (-sin, 0, -cos), foreshortened by the pitch.
    const [sin, cos] = [Math.sin(this.yaw), Math.cos(this.yaw)];
    const [right, ahead] = [-dx * perPixel, (dy * perPixel) / Math.sin(this.pitch)];
    this.target = [this.target[0] + right * cos - ahead * sin, this.target[1], this.target[2] - right * sin - ahead * cos];
  }

  /** The wheel turned by `pixels` (down is positive): out from the point, or toward it. */
  zoom(pixels: number): void {
    this.distance = clamp(this.distance * Math.exp(pixels * ZOOM_PER_PIXEL), NEAREST, FARTHEST);
  }

  /** The turn and height the view starts from. */
  turnHome(): void {
    this.yaw = 0;
    this.pitch = Math.atan2(START[1], START[2]);
  }

  /** The point at the middle of the bounds' floor, and the distance at which their footprint fits a view of `aspect` that sees `fovDeg` degrees from top to bottom; the turn kept. */
  frame(bounds: Corners, aspect: number, fovDeg: number): void {
    const [width, depth] = [bounds.max[0] - bounds.min[0], bounds.max[2] - bounds.min[2]];
    this.target = [bounds.min[0] + width / 2, bounds.min[1], bounds.min[2] + depth / 2];
    const half = Math.atan(Math.tan((fovDeg * Math.PI) / 360) * Math.min(1, Math.max(aspect, 1e-3)));
    this.distance = clamp((Math.hypot(width, depth) / 2 / Math.sin(half)) * 1.05, NEAREST, FARTHEST);
  }
}
