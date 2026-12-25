// Which numbers of the camera table are in use (change-set 4c-2; his wish of 2026-11-30 and his YELLOW (c): yellow
// whenever a number's situation is on, even when it changes nothing). On the game's own camera file, his values,
// and on the kind's test table. Plain JavaScript, so that it reads the files with Node's own module.
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { CAMERA_NUMBERS, readCamera } from "../app/content.ts";
import { FollowCamera } from "./follow.ts";
import { IN_USE, inUse, NEAR_M, NEAR_PUSH, NEAR_SHARE, NEAR_TURN, wordInUse } from "./in-use.ts";
import { panelSchema } from "./settings.ts";
import { SHARE_NONE } from "./sights.ts";

const file = (name) => readFileSync(new URL(`../../../../${name}`, import.meta.url), "utf8");
const table = (text) => {
  const read = readCamera(JSON.parse(text));
  if (!read.ok) throw new Error(read.problem);
  return read.value;
};
const HIS = table(file("content/camera/follow.json"));
const TEST = table(JSON.parse(file("crates/content/src/camera_cases.json")).base);
const SLIDERS = panelSchema(file("packages/types/src/generated/content/schema/camera.schema.json"), HIS).sliders;
const FRAME = 1 / 60;

/** The names in use, in the panel's order, for a follow camera as its last update left it. */
function names(camera, follow, turned = false) {
  const out = new Uint8Array(SLIDERS.length);
  inUse(SLIDERS, camera, follow, turned, out);
  return SLIDERS.filter((_slider, at) => out[at] === 1).map((slider) => slider.name);
}
/** A follow camera over a standing soldier after `frames` frames with the cursor at one place of the screen. */
function held(camera, cursorX, cursorY, frames, follow = new FollowCamera()) {
  for (let frame = 0; frame < frames; frame += 1) follow.update(FRAME, 0, 0, 0, cursorX, cursorY, camera);
  return follow;
}
const sorted = (list) => [...list].sort();
/** What is in use whatever happens: the five that place the camera and its lens, and the look-ahead's base. */
const ALWAYS = ["height_m", "distance_m", "turn_deg", "lens_vertical_fov_deg", "look_ahead_base_m", "look_height_m"];
const LONG = 1800;
/** The picture's width over its height and his body's height, as the page gives them to the sights. */
const ASPECT = 16 / 9;
const BODY = 1.8;
/** The follow camera, aiming from now on or letting go. */
function aiming(follow, aims) {
  follow.sights(aims, ASPECT, BODY);
  return follow;
}
/** The names in use after `frames` frames of aiming at one place of the cursor, from a camera that never aimed. */
const aimedAt = (camera, cursorX, cursorY, frames = LONG) => held(camera, cursorX, cursorY, frames, aiming(new FollowCamera(), true));
const SIGHTS = ["ads_camera_ease_per_s", "ads_dead_zone_scale", "ads_flatten_floor_deg", "ads_slide_reach_m", "ads_view_margin"];

test("every number of the panel has a rule, by its name: a number the camera's kind gains fails here until it has one", () => {
  const sliders = SLIDERS.map((slider) => slider.name);
  expect(sorted(Object.keys(IN_USE))).toEqual(sorted(sliders));
  expect(sorted(Object.keys(IN_USE))).toEqual(sorted([...CAMERA_NUMBERS, "angle_override_deg"]));
  expect(sliders).toHaveLength(28);
  for (const name of sliders) expect(typeof IN_USE[name], name).toBe("function");
  // The thresholds are small against what they measure: a millimetre, a thousandth of a push, a hundredth of a
  // degree, and a ten-thousandth of the sights' share: the share the camera itself counts as none.
  expect([NEAR_M, NEAR_PUSH, NEAR_TURN, NEAR_SHARE]).toEqual([0.001, 0.001, 0.0001, 0.0001]);
  expect(NEAR_SHARE).toBe(SHARE_NONE);
});

test("at his values, at rest: the five that place the camera, the look-ahead's base, and its near end, which holds it", () => {
  const follow = held(HIS, 0, 0, LONG);
  expect(sorted(names(HIS, follow))).toEqual(sorted([...ALWAYS, "look_ahead_min_m"]));
  // The cursor anywhere inside the dead zone changes nothing of it.
  expect(sorted(names(HIS, held(HIS, 0.5, -0.4, LONG)))).toEqual(sorted([...ALWAYS, "look_ahead_min_m"]));
});

test("his own example, the cursor at the screen's top edge: what the push forward sets is in use, the forward range too though the far end holds the look-ahead", () => {
  // While the push still eases: the dead zone is passed, the push's rate is at work, and the look point is still
  // on its way. The camera's own place is not: his shift forward is 0 m, so the camera stands where it stood and
  // its follow rate rests (the shift's name is in use all the same, by his (c): the push forward is on).
  const easing = held(HIS, 0, 1, 12);
  const during = names(HIS, easing);
  for (const name of ["dead_zone_y", "edge_push_rate_per_s", "look_ahead_gain", "look_forward_range_m", "camera_shift_forward_m", "look_follow_rate_per_s"]) {
    expect(during, name).toContain(name);
  }
  expect(HIS.camera_shift_forward_m).toBe(0);
  expect(during).not.toContain("camera_follow_rate_per_s");
  // With a shift forward the camera's place moves too, and its rate is in use while it does.
  const shifting = { ...HIS, camera_shift_forward_m: 2 };
  expect(names(shifting, held(shifting, 0, 1, 12))).toContain("camera_follow_rate_per_s");
  // Once everything has eased in: the rates rest; the far end holds the look-ahead (4.9 m), and by his YELLOW (c)
  // the gain and the forward range stay in use although they change nothing there.
  const settled = names(HIS, held(HIS, 0, 1, LONG));
  expect(sorted(settled)).toEqual(sorted([...ALWAYS, "dead_zone_y", "look_ahead_gain", "look_forward_range_m", "look_ahead_max_m", "camera_shift_forward_m"]));
  // Neither the back range nor anything sideways.
  for (const name of ["look_back_range_m", "camera_shift_back_m", "dead_zone_x", "look_side_max_m", "camera_shift_side_m", "look_ahead_min_m"]) {
    expect(settled, name).not.toContain(name);
  }
});

test("the bottom edge and a side edge light their own numbers and not each other's", () => {
  const bottom = names(HIS, held(HIS, 0, -1, LONG));
  expect(sorted(bottom)).toEqual(sorted([...ALWAYS, "dead_zone_y", "look_ahead_gain", "look_back_range_m", "look_ahead_min_m", "camera_shift_back_m"]));
  const side = names(HIS, held(HIS, 1, 0, LONG));
  expect(sorted(side)).toEqual(sorted([...ALWAYS, "dead_zone_x", "look_side_max_m", "camera_shift_side_m", "look_ahead_min_m"]));
  const left = names(HIS, held(HIS, -1, 0, LONG));
  expect(sorted(left)).toEqual(sorted(side));
  // A corner: both.
  const corner = names(HIS, held(HIS, 1, 1, LONG));
  for (const name of ["dead_zone_x", "dead_zone_y", "look_side_max_m", "camera_shift_side_m", "camera_shift_forward_m", "look_forward_range_m"]) expect(corner, name).toContain(name);
});

test("the push's rate is in use only while a push is on its way, in and out", () => {
  const follow = held(HIS, 0, 0, LONG);
  expect(names(HIS, follow)).not.toContain("edge_push_rate_per_s");
  held(HIS, 0, 1, 6, follow);
  expect(names(HIS, follow)).toContain("edge_push_rate_per_s");
  held(HIS, 0, 1, LONG, follow);
  expect(names(HIS, follow)).not.toContain("edge_push_rate_per_s");
  // The cursor back in the middle: the dead zone is no longer passed, and the push eases out.
  held(HIS, 0, 0, 6, follow);
  const out = names(HIS, follow);
  expect(out).toContain("edge_push_rate_per_s");
  expect(out).not.toContain("dead_zone_y");
  // The forward range stays in use while the push is still there.
  expect(out).toContain("look_forward_range_m");
});

test("the two follow rates are in use while he walks and rest once the camera has caught up", () => {
  const follow = held(HIS, 0, 0, LONG);
  for (let frame = 0; frame < 60; frame += 1) follow.update(FRAME, 6.3 * frame * FRAME, 0, 0, 0, 0, HIS);
  const walking = names(HIS, follow);
  expect(walking).toContain("camera_follow_rate_per_s");
  expect(walking).toContain("look_follow_rate_per_s");
  for (let frame = 0; frame < LONG; frame += 1) follow.update(FRAME, 6.3, 0, 0, 0, 0, HIS);
  const stopped = names(HIS, follow);
  expect(stopped).not.toContain("camera_follow_rate_per_s");
  expect(stopped).not.toContain("look_follow_rate_per_s");
});

test("the mouse's turn: the number per pixel while the mouse turns the view, the follow rate while the turn eases", () => {
  const follow = held(HIS, 0, 0, LONG);
  expect(names(HIS, follow)).not.toContain("turn_follow_rate_per_s");
  follow.turnBy(100, HIS);
  follow.update(FRAME, 0, 0, 0, 0, 0, HIS);
  // The panel says the mouse turned the view when the turn's target moved since its last look.
  const turning = names(HIS, follow, true);
  expect(turning).toContain("camera_turn_rad_per_px");
  expect(turning).toContain("turn_follow_rate_per_s");
  const after = names(HIS, follow, false);
  expect(after).not.toContain("camera_turn_rad_per_px");
  expect(after).toContain("turn_follow_rate_per_s");
  held(HIS, 0, 0, LONG, follow);
  expect(names(HIS, follow)).not.toContain("turn_follow_rate_per_s");
});

test("the angle is in use when it is a number; the look-ahead between its ends lights neither end; crossed ends leave the far one", () => {
  expect(names(HIS, held(HIS, 0, 0, LONG))).not.toContain("angle_override_deg");
  const angled = { ...HIS, angle_override_deg: 40 };
  expect(names(angled, held(angled, 0, 0, LONG))).toContain("angle_override_deg");
  // The kind's test table: its base (5) lies between its ends (1 and 12), so neither end holds it at rest.
  expect([TEST.look_ahead_min_m, TEST.look_ahead_base_m, TEST.look_ahead_max_m]).toEqual([1, 5, 12]);
  const between = names(TEST, held(TEST, 0, 0, LONG));
  expect(between).not.toContain("look_ahead_min_m");
  expect(between).not.toContain("look_ahead_max_m");
  // At its top edge the push's reach (10 m at a gain of 0.5) leaves it between them still.
  const pushed = names(TEST, held(TEST, 0, 1, LONG));
  expect(pushed).toContain("look_forward_range_m");
  expect(pushed).not.toContain("look_ahead_max_m");
  // The near end above the far one: the far end wins, as in the follow camera.
  const crossed = { ...TEST, look_ahead_min_m: 15 };
  const won = names(crossed, held(crossed, 0, 0, LONG));
  expect(won).toContain("look_ahead_max_m");
  expect(won).not.toContain("look_ahead_min_m");
});

test("the numbers the rules read are the follow camera's own: the cursor it was given, where it is going, its pushes and its turn's target", () => {
  const follow = new FollowCamera();
  follow.update(FRAME, 3, 0.5, -2, 0.25, -0.75, TEST);
  expect([follow.cursorX, follow.cursorY]).toEqual([0.25, -0.75]);
  // The first update places the camera at once: where it is going is where it stands.
  expect([...follow.target]).toEqual([...follow.position, ...follow.look]);
  // The soldier moves on: the camera goes a share of the way to where it is now going, and gets there in the end.
  follow.update(FRAME, 9, 0.5, -2, 0.25, -0.75, TEST);
  const going = [...follow.target];
  expect(going).not.toEqual([...follow.position, ...follow.look]);
  held(TEST, 0.25, -0.75, 0, follow);
  for (let frame = 0; frame < LONG; frame += 1) follow.update(FRAME, 9, 0.5, -2, 0.25, -0.75, TEST);
  [...follow.position, ...follow.look].forEach((value, at) => expect(value).toBeCloseTo(follow.target[at], 9));
  // The pushes are the eased ones, and the turn's target is the mouse's own.
  expect(follow.pushX).toBe(0);
  expect(follow.pushY).toBeLessThan(0);
  expect(follow.turnTarget).toBe(0);
  follow.turnBy(50, TEST);
  expect(follow.turnTarget).toBeCloseTo(-50 * TEST.camera_turn_rad_per_px, 12);
});

// The sights (change-set 4d): their five numbers by the same rule, in use whenever their situation is on.
test("the sights' word is in use while any share of the sights is in: on its way in, held, on its way out, and under every word", () => {
  for (const word of ["pitch", "pan", "off"]) {
    const camera = { ...HIS, ads_camera: word };
    const follow = held(camera, 0.4, 0.3, LONG);
    expect([word, wordInUse(follow)]).toEqual([word, false]);
    held(camera, 0.4, 0.3, 1, aiming(follow, true));
    expect([word, follow.share > 0, wordInUse(follow)]).toEqual([word, true, true]);
    held(camera, 0.4, 0.3, LONG, follow);
    expect([word, wordInUse(follow)]).toEqual([word, true]);
    held(camera, 0.4, 0.3, 6, aiming(follow, false));
    expect([word, follow.share > 0, wordInUse(follow)]).toEqual([word, true, true]);
    // Once the share is none, the word is not in use: what it would do is nothing.
    held(camera, 0.4, 0.3, LONG, follow);
    expect([word, follow.share, wordInUse(follow)]).toEqual([word, 0, false]);
    // A reset takes the share back at once, and the word with it.
    held(camera, 0.4, 0.3, 30, aiming(follow, true));
    expect(wordInUse(follow)).toBe(true);
    follow.reset();
    expect([word, wordInUse(follow)]).toEqual([word, false]);
  }
});

test("the sights' ease is in use while the share is on its way, in and out; the dead zones' scale while any share is in", () => {
  const follow = held(HIS, 0, 0, LONG);
  for (const name of SIGHTS) expect(names(HIS, follow), name).not.toContain(name);
  held(HIS, 0, 0, 6, aiming(follow, true));
  expect(names(HIS, follow)).toEqual(expect.arrayContaining(["ads_camera_ease_per_s", "ads_dead_zone_scale"]));
  // Fully in: the ease rests (the share is within a ten-thousandth of 1), the scale stays in use.
  held(HIS, 0, 0, LONG, follow);
  expect(names(HIS, follow)).not.toContain("ads_camera_ease_per_s");
  expect(names(HIS, follow)).toContain("ads_dead_zone_scale");
  // He lets go: both while the share eases out; once it is none, what is in use is what was before he aimed.
  held(HIS, 0, 0, 6, aiming(follow, false));
  expect(names(HIS, follow)).toEqual(expect.arrayContaining(["ads_camera_ease_per_s", "ads_dead_zone_scale"]));
  held(HIS, 0, 0, LONG, follow);
  expect(follow.share).toBe(0);
  expect(sorted(names(HIS, follow))).toEqual(sorted([...ALWAYS, "look_ahead_min_m"]));
});

test("under the sights the dead zones are the shrunk ones: the cursor between the two is past the dead zone while he aims", () => {
  // His dead zones, 0.6 sideways and 0.52 up and down, to 0.45 of themselves: 0.27 and 0.234.
  expect([HIS.dead_zone_x, HIS.dead_zone_y, HIS.ads_dead_zone_scale]).toEqual([0.6, 0.52, 0.45]);
  expect(names(HIS, held(HIS, 0, 0.3, LONG))).not.toContain("dead_zone_y");
  const aimed = aimedAt(HIS, 0, 0.3);
  expect(names(HIS, aimed)).toContain("dead_zone_y");
  expect(names(HIS, aimed)).not.toContain("edge_push_rate_per_s");
  // While the push eases toward the shrunk dead zone's own, its rate is in use.
  const easing = held(HIS, 0, 0.3, 30, aiming(held(HIS, 0, 0.3, LONG), true));
  expect(names(HIS, easing)).toContain("edge_push_rate_per_s");
  // Sideways the same.
  expect(names(HIS, held(HIS, 0.4, 0, LONG))).not.toContain("dead_zone_x");
  expect(names(HIS, aimedAt(HIS, 0.4, 0))).toContain("dead_zone_x");
});

test("the floor is in use while it holds the tip, under pitch only: at his values the cursor at the top asks for a view flatter than his floor", () => {
  const top = aimedAt(HIS, 0, 1);
  expect(top.floorHolds).toBe(true);
  expect(names(HIS, top)).toContain("ads_flatten_floor_deg");
  // The cursor in the middle asks for the resting view itself, and at the bottom for a steeper one: nothing to hold.
  for (const cursorY of [0, -1]) expect(names(HIS, aimedAt(HIS, 0, cursorY)), `${cursorY}`).not.toContain("ads_flatten_floor_deg");
  // Under "pan" or "off" there is no tip for it to hold, and none before he aims.
  for (const word of ["pan", "off"]) {
    const table = { ...HIS, ads_camera: word };
    expect(names(table, aimedAt(table, 0, 1)), word).not.toContain("ads_flatten_floor_deg");
  }
  expect(names(HIS, held(HIS, 0, 1, LONG))).not.toContain("ads_flatten_floor_deg");
});

test("the slide's reach is in use while a push slides the camera, under pan only", () => {
  const pan = { ...HIS, ads_camera: "pan" };
  for (const [cursorX, cursorY] of [[0, 1], [0, -1], [1, 0]]) expect(names(pan, aimedAt(pan, cursorX, cursorY)), `${cursorX},${cursorY}`).toContain("ads_slide_reach_m");
  // No push, no slide; under "pitch" no slide; and none before he aims.
  expect(names(pan, aimedAt(pan, 0, 0))).not.toContain("ads_slide_reach_m");
  expect(names(HIS, aimedAt(HIS, 0, 1))).not.toContain("ads_slide_reach_m");
  expect(names(pan, held(pan, 0, 1, LONG))).not.toContain("ads_slide_reach_m");
});

test("the margin is in use while it cuts the tip or the slide short", () => {
  // His camera with the cursor at the top: under "pan", and under "pitch" with a floor of 20 degrees (under his
  // resting view), the whole move would take his feet off the screen, and the margin takes only a part of it.
  for (const table of [{ ...HIS, ads_camera: "pan" }, { ...HIS, ads_flatten_floor_deg: 20 }]) {
    const cut = aimedAt(table, 0, 1);
    expect(cut.part, table.ads_camera).toBeLessThan(1);
    expect(names(table, cut), table.ads_camera).toContain("ads_view_margin");
    expect(names(table, held(table, 0, 1, LONG)), table.ads_camera).not.toContain("ads_view_margin");
  }
  // His own: nothing tips, so nothing is cut; under "off" nothing moves.
  const his = aimedAt(HIS, 0, 1);
  expect(his.part).toBe(1);
  expect(names(HIS, his)).not.toContain("ads_view_margin");
  const off = { ...HIS, ads_camera: "off" };
  expect(names(off, aimedAt(off, 0, 1))).not.toContain("ads_view_margin");
});
