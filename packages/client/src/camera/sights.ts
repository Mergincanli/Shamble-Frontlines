// The sights camera's arithmetic (change-set 4d, "the sights"): what holding the aim does to the follow camera, as
// plain numbers. Written fresh to behave as his Testlines sandbox's camera does (engine-architect's read of
// 2026-11-30: behaviour only, nothing copied), on the shape the old game gave it (legacy/shamble-game.js, "ADS camera
// reaction"). A share eases in while he aims and out when he lets go, and the cursor's dead zone shrinks with it.
// Then one of two reactions, by the camera table's word. "pitch": the camera stays where it stands and the view tips
// flatter, toward the cursor's ray, never flatter than a floor. "pan": the camera and the point it looks at slide
// together toward the cursor's push. Either goes only as far as keeps his feet and his head inside a margin of the
// screen. Angles are in radians, below level. Nothing here knows the renderer or the camera table, nothing
// allocates, and no function closes over its caller's numbers: the follow camera calls these every frame.

/**
 * How many times the search for the largest part that keeps him on screen halves its span: his sandbox's twelve
 * (its `src/camera.ts`, line 132), which finds the part to one in 4,096. A search's precision, never a tuning.
 */
export const HALVINGS = 12;

/**
 * A share under this, once he no longer aims, is none: the share then is exactly 0 and the camera rests exactly as
 * it does without the sights, instead of easing toward 0 for ever.
 */
export const SHARE_NONE = 1e-4;

/**
 * The sights' share after `seconds`: toward 1 while he aims and toward 0 once he does not, at `rate` per second
 * (as far as 1 - e^(-rate x seconds) of the way left).
 */
export function easedShare(share: number, aiming: boolean, rate: number, seconds: number): number {
  const next = share + ((aiming ? 1 : 0) - share) * (1 - Math.exp(-rate * seconds));
  return !aiming && next < SHARE_NONE ? 0 : next;
}

/**
 * The dead zone's size under the sights, as a share of its own: whole at share 0 and `scale` of itself at share 1,
 * each exactly, on a straight line between.
 */
export function deadZoneShare(scale: number, share: number): number {
  return 1 - share + scale * share;
}

/**
 * The angle below level of the cursor's ray through the resting view: `sin` and `cos` are of the resting view's own
 * angle, `cursorX` and `cursorY` the cursor's place from -1 to 1 (to the right, to the top), `tanHalf` the tangent of
 * half the lens's angle and `aspect` the picture's width over its height. The middle of the screen gives the resting
 * angle itself; a ray at or above level gives 0 or less. His sandbox meets this ray with a level plane at his gun's
 * height and flattens toward that point: seen from the camera, the angle to that point is the ray's own whatever the
 * plane's height (sights.test.ts shows it at the ground and at 1.36 m), so no plane is built and no height read.
 */
export function rayPitch(sin: number, cos: number, cursorX: number, cursorY: number, tanHalf: number, aspect: number): number {
  const up = cursorY * tanHalf;
  return Math.atan2(sin - up * cos, Math.hypot(cos + up * sin, cursorX * tanHalf * aspect));
}

/**
 * "pitch": the view's angle with the sights at `share`. From the resting angle `rest` toward the cursor's ray
 * (`toAim`), never steeper than rest, and never flatter than `floor` unless rest is flatter already.
 */
export function flattened(rest: number, toAim: number, floor: number, share: number): number {
  return rest + (Math.min(rest, Math.max(toAim, floor)) - rest) * share;
}

/**
 * Whether a point lies in front of the camera and inside `margin` of the screen's half, both ways. The point is
 * given from the camera's place (`dx`, `dy`, `dz`); the camera looks along the ground's direction (`headX`, `headZ`),
 * of length 1, tipped below level by the angle whose sine and cosine are `sin` and `cos`.
 */
export function onScreen(dx: number, dy: number, dz: number, headX: number, headZ: number, sin: number, cos: number, tanHalf: number, aspect: number, margin: number): boolean {
  const along = dx * headX + dz * headZ;
  const depth = along * cos - dy * sin;
  if (!(depth > 0)) return false;
  const half = margin * depth * tanHalf;
  return Math.abs(dz * headX - dx * headZ) <= half * aspect && Math.abs(along * sin + dy * cos) <= half;
}

/** Whether his feet and his head are both on screen once `part` of the tip and of the slide is taken. */
function keeps(part: number, dx: number, dy: number, dz: number, bodyHeight: number, headX: number, headZ: number, rest: number, tipped: number, slideX: number, slideZ: number, tanHalf: number, aspect: number, margin: number): boolean {
  const angle = rest + (tipped - rest) * part;
  const sin = Math.sin(angle);
  const cos = Math.cos(angle);
  const x = dx - slideX * part;
  const z = dz - slideZ * part;
  return onScreen(x, dy, z, headX, headZ, sin, cos, tanHalf, aspect, margin) && onScreen(x, dy + bodyHeight, z, headX, headZ, sin, cos, tanHalf, aspect, margin);
}

/**
 * The largest part, from 0 to 1, of a tip from the angle `rest` to `tipped` and of a slide of the camera by
 * (`slideX`, `slideZ`) along the ground that keeps his feet and his head inside `margin` of the screen's half. His
 * feet are given from the camera's resting place (`dx`, `dy`, `dz`), his head `bodyHeight` above them. The whole
 * when the whole keeps him; else the search halves its span `HALVINGS` times between none and the whole, and gives
 * the largest part it saw keep him: 0 when no part it tried does (a resting view that has lost him already).
 */
export function partKept(dx: number, dy: number, dz: number, bodyHeight: number, headX: number, headZ: number, rest: number, tipped: number, slideX: number, slideZ: number, tanHalf: number, aspect: number, margin: number): number {
  if (keeps(1, dx, dy, dz, bodyHeight, headX, headZ, rest, tipped, slideX, slideZ, tanHalf, aspect, margin)) return 1;
  let kept = 0;
  let lost = 1;
  for (let round = 0; round < HALVINGS; round += 1) {
    const middle = (kept + lost) / 2;
    if (keeps(middle, dx, dy, dz, bodyHeight, headX, headZ, rest, tipped, slideX, slideZ, tanHalf, aspect, margin)) kept = middle;
    else lost = middle;
  }
  return kept;
}
