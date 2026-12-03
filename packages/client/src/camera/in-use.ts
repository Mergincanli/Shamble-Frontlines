import type { Camera } from "@shamble/types";
import { type FollowCamera, push } from "./follow.ts";
import type { Slider, SliderName } from "./settings.ts";
import { deadZoneShare, SHARE_NONE } from "./sights.ts";

// Which numbers of the camera table are in use this moment, for the development panel, which shows their names in
// yellow (his wish of 2026-11-30, and his YELLOW (c): "yellow whenever its situation is on, even when it changes
// nothing"). A number is in use when the thing it sets is happening now: the cursor is past a dead zone, a push is
// still easing, the camera is still catching up, the mouse is turning the view. It is in use also when another
// number cuts its result off: at his values the look-ahead is held at its far end with the cursor at the top edge,
// and the forward range is in use there all the same. Numbers only, read from the follow camera after its update;
// loaded with the panel, so no production build holds it. With the angle held by a number the look-ahead's rules
// stay as they are: it then steers the view's direction and not its length.

/** How far the camera or its look point must be from where it is going, in metres, to count as still moving. */
export const NEAR_M = 0.001;
/** How large a push must be, and how far from the cursor's own, to count: a thousandth of the full push. */
export const NEAR_PUSH = 0.001;
/** How far the mouse's turn must be from its target, in radians, to count as still easing. */
export const NEAR_TURN = 0.0001;
/** How far the sights' share must be from where it is going to count as still easing: the share the camera itself counts as none. */
export const NEAR_SHARE = SHARE_NONE;

/** The dead zones' size under the sights as a share of their own, as the last update had it (follow.ts, `update`). */
function shrunk(table: Camera, follow: FollowCamera): number {
  return deadZoneShare(table.ads_dead_zone_scale, follow.share);
}

/** How far one point of the follow camera is from where it is going: `from` is 0 for its place, 3 for its look point. */
function gap(follow: FollowCamera, from: number): number {
  const now = from === 0 ? follow.position : follow.look;
  return Math.hypot((follow.target[from] ?? 0) - (now[0] ?? 0), (follow.target[from + 1] ?? 0) - (now[1] ?? 0), (follow.target[from + 2] ?? 0) - (now[2] ?? 0));
}

/** The look-ahead before its two ends hold it: the base and the push's reach times the gain (follow.ts, `update`). */
function ahead(table: Camera, follow: FollowCamera): number {
  const reach = follow.pushY * (follow.pushY >= 0 ? table.look_forward_range_m : table.look_back_range_m);
  return table.look_ahead_base_m + reach * table.look_ahead_gain;
}

/** Whether the far end holds the look-ahead: the far end wins where the two cross, as in `update`. */
function farHolds(table: Camera, follow: FollowCamera): boolean {
  return ahead(table, follow) >= table.look_ahead_max_m || table.look_ahead_min_m >= table.look_ahead_max_m;
}

const forward = (follow: FollowCamera): boolean => follow.pushY > NEAR_PUSH;
const back = (follow: FollowCamera): boolean => follow.pushY < -NEAR_PUSH;
const aside = (follow: FollowCamera): boolean => Math.abs(follow.pushX) > NEAR_PUSH;
const always = (): boolean => true;

/** One rule a number: the table, the follow camera after its update, and whether the mouse turned the view since the last look. */
type Rule = (table: Camera, follow: FollowCamera, turned: boolean) => boolean;

/**
 * The rule of every number of the table, by its name. A number the camera kind gains has no rule until one is
 * written here: the type refuses the build, and `in-use.test.mjs` names it.
 */
export const IN_USE: Readonly<Record<SliderName, Rule>> = {
  // The five that place the camera and its lens: always at work.
  height_m: always,
  distance_m: always,
  turn_deg: always,
  lens_vertical_fov_deg: always,
  look_height_m: always,
  angle_override_deg: (table) => table.angle_override_deg !== "auto",
  camera_follow_rate_per_s: (_table, follow) => gap(follow, 0) > NEAR_M,
  look_follow_rate_per_s: (_table, follow) => gap(follow, 3) > NEAR_M,
  // The dead zones as the sights leave them.
  dead_zone_x: (table, follow) => Math.abs(follow.cursorX) > table.dead_zone_x * shrunk(table, follow),
  dead_zone_y: (table, follow) => Math.abs(follow.cursorY) > table.dead_zone_y * shrunk(table, follow),
  edge_push_rate_per_s: (table, follow) =>
    Math.abs(push(follow.cursorX, table.dead_zone_x * shrunk(table, follow)) - follow.pushX) > NEAR_PUSH ||
    Math.abs(push(follow.cursorY, table.dead_zone_y * shrunk(table, follow)) - follow.pushY) > NEAR_PUSH,
  // The base is part of every look-ahead; the gain and the two ranges act with a push forward or back.
  look_ahead_base_m: always,
  look_ahead_gain: (_table, follow) => forward(follow) || back(follow),
  look_forward_range_m: (_table, follow) => forward(follow),
  look_back_range_m: (_table, follow) => back(follow),
  // An end is in use while it holds the look-ahead.
  look_ahead_min_m: (table, follow) => !farHolds(table, follow) && ahead(table, follow) <= table.look_ahead_min_m,
  look_ahead_max_m: farHolds,
  look_side_max_m: (_table, follow) => aside(follow),
  camera_shift_forward_m: (_table, follow) => forward(follow),
  camera_shift_back_m: (_table, follow) => back(follow),
  camera_shift_side_m: (_table, follow) => aside(follow),
  turn_follow_rate_per_s: (_table, follow) => Math.abs(follow.turnTarget - follow.turn) > NEAR_TURN,
  camera_turn_rad_per_px: (_table, _follow, turned) => turned,
  // The sights: the ease while the share is on its way, the dead zone's scale while any share is in, the floor while
  // it holds the tip, the reach while a push slides the camera, and the margin while it cuts the tip or slide short.
  ads_camera_ease_per_s: (_table, follow) => Math.abs((follow.aiming ? 1 : 0) - follow.share) > NEAR_SHARE,
  ads_dead_zone_scale: (_table, follow) => follow.share > 0,
  ads_flatten_floor_deg: (table, follow) => table.ads_camera === "pitch" && follow.share > 0 && follow.floorHolds,
  ads_slide_reach_m: (table, follow) => table.ads_camera === "pan" && follow.share > 0 && (forward(follow) || back(follow) || aside(follow)),
  ads_view_margin: (table, follow) => table.ads_camera !== "off" && follow.share > 0 && follow.part < 1,
};

/**
 * Writes into `out`, one place a slider in the panel's order, 1 for a number in use and 0 for one that is not.
 * `turned` says the mouse turned the view since the last call (its target moved). Allocates nothing.
 */
export function inUse(sliders: readonly Slider[], table: Camera, follow: FollowCamera, turned: boolean, out: Uint8Array): void {
  for (let at = 0; at < sliders.length; at += 1) {
    const slider = sliders[at];
    if (slider !== undefined) out[at] = IN_USE[slider.name](table, follow, turned) ? 1 : 0;
  }
}

/**
 * Whether the sights' word is in use: while any share of the sights is in, on its way in, held or on its way out,
 * since the word says what that share does to the camera; "off" too, which is what keeps the view still then.
 */
export function wordInUse(follow: FollowCamera): boolean {
  return follow.share > 0;
}
