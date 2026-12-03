import type { SliderName } from "./settings.ts";

// What each number of the camera table does, in plain words, for the development panel: held on a name for five
// seconds, the mouse brings these up (his wish of 2026-12-01: "in laymen terms", "a quick simple tooltip"). The
// kind's schema keeps the exact wording; these are for a reader who tunes by feel. "Top" and "bottom" are the
// screen's edges. Written from the follow camera's own arithmetic (camera/follow.ts), and loaded with the panel, so
// no production build holds them. The record's type refuses a build in which a number has no text.

export const PLAIN: Readonly<Record<SliderName, string>> = {
  height_m: "How high the camera hangs above the soldier. Higher looks down from further up.",
  distance_m: "How far behind the soldier the camera stands, measured along the ground. More is further away and a flatter view.",
  turn_deg: "Which side the camera looks from, as if it walked a circle around the soldier. Changing it takes back a turn made with the mouse.",
  lens_vertical_fov_deg: "The lens. A small number is a zoom lens: flat, like seen from far away. A big number is a wide lens.",
  angle_override_deg: "How steeply the camera looks down. On auto the game works the angle out from the height, the distance and the look-ahead.",
  look_height_m: "How high above his feet the spot the camera aims at lies. That spot is a little in front of him, not on him. 0 is the ground.",
  camera_follow_rate_per_s: "How quickly the camera keeps up when the soldier moves. Low trails behind and feels smooth; high sticks to him.",
  look_follow_rate_per_s: "How quickly the spot the camera looks at keeps up with the soldier and the mouse. Low feels floaty; high feels snappy.",
  dead_zone_x: "How far the mouse may move left or right from the screen's middle before the view starts to shift. 0.6 is 60% of the way to the edge.",
  dead_zone_y: "How far the mouse may move up or down from the screen's middle before the view starts to shift. 0.5 is half the way to the edge.",
  edge_push_rate_per_s: "How quickly the view slides over once the mouse is past the dead zone, and how quickly it slides back.",
  look_ahead_base_m: "How far in front of the soldier the camera looks while the mouse rests in the middle. The min and the max can overrule it.",
  look_ahead_gain: "How strongly the mouse at the top or bottom of the screen pushes the view forward or back. 0 switches that off.",
  look_forward_range_m: "How far the mouse at the top of the screen reaches forward. The gain scales it, it is added to the base, and the max caps the result.",
  look_back_range_m: "How far the mouse at the bottom of the screen reaches back. The gain scales it, it is taken off the base, and the min holds the result.",
  look_ahead_min_m: "The nearest to the soldier the camera may look. With the angle on auto, the view never comes closer than this, wherever the mouse is.",
  look_ahead_max_m: "The furthest ahead of the soldier the camera may look. With the angle on auto, the view never goes past this, wherever the mouse is.",
  look_side_max_m: "How far the view shifts left or right with the mouse at a side edge.",
  camera_shift_forward_m: "How far the camera itself, not only where it looks, moves forward with the mouse at the top of the screen.",
  camera_shift_back_m: "How far the camera itself, not only where it looks, moves back with the mouse at the bottom of the screen.",
  camera_shift_side_m: "How far the camera itself, not only where it looks, moves sideways with the mouse at a side edge.",
  turn_follow_rate_per_s: "How quickly the camera swings round when you turn it with the middle mouse button. Low is a slow, smooth swing; high follows the mouse at once.",
  camera_turn_rad_per_px: "The turn's sensitivity: how much the camera turns for each bit the mouse moves while the middle button is held.",
  ads_flatten_floor_deg: "While aiming with the view tipping (pitch): the flattest it may tip, in degrees below level. If the camera already looks flatter than this, aiming tips nothing.",
  ads_slide_reach_m: "While aiming with the camera sliding (pan): how far the camera slides toward the mouse when the mouse is at the screen's edge.",
  ads_dead_zone_scale: "While aiming: how much of the dead zone is left. 1 keeps it whole; 0.45 leaves a bit under half, so the mouse moves the view sooner.",
  ads_camera_ease_per_s: "How quickly the camera moves into its aiming view when you aim, and back when you let go. Higher is quicker.",
  ads_view_margin: "While aiming: the view tips or slides only as far as keeps the soldier's feet and head inside this share of the screen. 0.92 is nearly to the edge.",
};

/** The sights' word's plain words: the word is no number, so they stand beside `PLAIN` and not in it. */
export const PLAIN_WORD = "What aiming with the right mouse button does to the view: pitch tips it flatter toward the mouse, pan slides it toward the mouse, off leaves it still.";
