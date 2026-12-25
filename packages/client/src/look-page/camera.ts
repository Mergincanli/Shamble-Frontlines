// The game's follow camera at its default, the camera the look is judged in (LOOK_V2 §10). The look folder may name
// only itself, ../picture.ts, @shamble/types and three (sources.spec.ts), so the numbers are copied here from
// content/camera/follow.json; camera.test.ts reads that file and fails on any difference.
import type { Camera } from "@shamble/types";

/** The fields of the camera table the page frames by. */
export type GameCamera = Pick<Camera, "height_m" | "distance_m" | "lens_vertical_fov_deg" | "look_height_m" | "look_ahead_min_m">;

export const GAME_CAMERA: GameCamera = {
  height_m: 24.5,
  distance_m: 34.7,
  lens_vertical_fov_deg: 13,
  look_height_m: 1.2,
  look_ahead_min_m: 4.5,
};

/** The picture the look is judged at: 1080 pixels tall (LOOK_V2 §10), drawn 1920 wide as two halves side by side. */
export const PICTURE = { width: 1920, height: 1080 } as const;

export type Point = readonly [number, number, number];

/**
 * The camera at rest for a unit standing at the origin: it stands `distance_m` behind the unit along +z and
 * `height_m` up, and looks at the point `look_ahead_min_m` beyond the unit at `look_height_m` (follow.ts at rest,
 * the cursor inside the dead zones).
 */
export interface Framing {
  readonly eye: Point;
  readonly target: Point;
  readonly fovDeg: number;
}

export function framing(camera: GameCamera = GAME_CAMERA): Framing {
  return {
    eye: [0, camera.height_m, camera.distance_m],
    target: [0, camera.look_height_m, -camera.look_ahead_min_m],
    fovDeg: camera.lens_vertical_fov_deg,
  };
}

/**
 * The page's framing: the same eye and lens, aimed at the unit's `look_height_m` point instead of the point ahead of it,
 * so the whole unit is in view. The angle the unit is seen at and its pixels per metre stay the game's (camera.test.ts):
 * only where it sits on the picture changes.
 */
export function unitFraming(camera: GameCamera = GAME_CAMERA): Framing {
  return { eye: [0, camera.height_m, camera.distance_m], target: [0, camera.look_height_m, 0], fovDeg: camera.lens_vertical_fov_deg };
}

const sub = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Point, b: Point): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Point, b: Point): Point => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: Point): Point => {
  const length = Math.hypot(a[0], a[1], a[2]);
  return [a[0] / length, a[1] / length, a[2] / length];
};

/** Degrees below level from the eye toward a point. */
export function degreesBelow(eye: Point, point: Point): number {
  return (Math.atan2(eye[1] - point[1], Math.hypot(point[0] - eye[0], point[2] - eye[2])) * 180) / Math.PI;
}

/** The camera's focal length in pixels on a picture `heightPx` tall (the lens is a vertical field of view). */
export function focalPx(view: Framing, heightPx: number): number {
  return heightPx / 2 / Math.tan((view.fovDeg * Math.PI) / 360);
}

/** Where a point lands on a picture `heightPx` tall: pixels from its centre (right and up positive), and its depth. */
export function project(view: Framing, point: Point, heightPx: number): { x: number; y: number; depth: number } {
  const forward = unit(sub(view.target, view.eye));
  const right = unit(cross(forward, [0, 1, 0]));
  const up = cross(right, forward);
  const offset = sub(point, view.eye);
  const depth = dot(offset, forward);
  const focal = focalPx(view, heightPx);
  return { x: (focal * dot(offset, right)) / depth, y: (focal * dot(offset, up)) / depth, depth };
}

/** Pixels per metre across, at a point's depth, on a picture `heightPx` tall. */
export function pixelsPerMetre(view: Framing, point: Point, heightPx: number): number {
  return focalPx(view, heightPx) / project(view, point, heightPx).depth;
}

/** The unit direction from a point toward the eye. */
export function towardEye(view: Framing, point: Point): Point {
  return unit(sub(view.eye, point));
}
