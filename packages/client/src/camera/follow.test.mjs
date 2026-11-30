// The follow camera against the camera table (change-set 4c, step 4; the advisor agent's conditions of 29 November).
// Plain JavaScript, so that it reads the game's own camera file, the kind's test table and his Export with Node's own
// module: the page's packages have no Node types.
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { CAMERA_NUMBERS, readCamera } from "../app/content.ts";
import { FollowCamera, MOST_STEP_S, push, yawOf } from "./follow.ts";

const file = (name) => readFileSync(new URL(`../../../../${name}`, import.meta.url), "utf8");
const table = (text) => {
  const read = readCamera(JSON.parse(text));
  if (!read.ok) throw new Error(read.problem);
  return read.value;
};
/** The kind's test table (made-up values at which every field acts), and the game's own: his values. */
const TEST = table(JSON.parse(file("crates/content/src/camera_cases.json")).base);
const HIS = table(file("content/camera/follow.json"));
const DERIVED = JSON.parse(file("content/source/testlines-export.json")).derived;
const FRAME = 1 / 60;
const degrees = (rise, run) => (Math.atan2(rise, run) * 180) / Math.PI;

/**
 * The scripted run: a soldier who walks along +x at 6 m/s and hops, under a cursor that rests in the middle for a
 * second, then lies at the screen's top, its bottom, its right edge, and near its top right corner, a second each.
 * During the third second the mouse turns the camera, 4 pixels a frame with its middle button held.
 * Every frame's pose: where the camera stands, what it looks at, and its lens.
 */
function run(camera, frames = 300) {
  const follow = new FollowCamera();
  const poses = [];
  for (let frame = 0; frame < frames; frame += 1) {
    const [cursorX, cursorY] = [[0, 0], [0, 1], [0, -1], [1, 0], [0.9, 0.9]][Math.floor(frame / 60) % 5];
    const time = frame * FRAME;
    if (frame >= 120 && frame < 180) follow.turnBy(4, camera);
    follow.update(FRAME, 6 * time, 0.8 * Math.max(0, Math.sin(4 * time)), -2, cursorX, cursorY, camera);
    poses.push([...follow.position, ...follow.look, follow.lensDeg]);
  }
  return poses;
}
/** The largest difference between two runs' poses, over every frame and every number. */
const apart = (one, other) => Math.max(...one.flatMap((pose, at) => pose.map((value, part) => Math.abs(value - other[at][part]))));

test("the cursor's push: nothing inside the dead zone, a smooth rise past it, the whole at the screen's edge, with the cursor's sign", () => {
  expect([push(0, 0.5), push(0.3, 0.5), push(0.5, 0.5), push(-0.5, 0.5)]).toEqual([0, 0, 0, 0]);
  expect([push(1, 0.5), push(-1, 0.5), push(1.7, 0.5), push(1, 0), push(1, 0.95)]).toEqual([1, -1, 1, 1, 1]);
  expect(push(0.75, 0.5)).toBe(0.5);
  expect(push(-0.75, 0.5)).toBe(-0.5);
  // Smooth at both ends and never falling: a step of the cursor never lowers the push.
  let before = 0;
  for (let at = 0; at <= 1000; at += 1) {
    const now = push(at / 1000, 0.6);
    expect(now).toBeGreaterThanOrEqual(before);
    before = now;
  }
  expect(push(0.6001, 0.6)).toBeLessThan(1e-6);
  expect(1 - push(0.9999, 0.6)).toBeLessThan(1e-6);
  // A dead zone of the whole half screen leaves no way to divide by: nothing pushes, nothing is not a number.
  expect([push(0.99, 1), push(1, 1)]).toEqual([0, 0]);
});

test("the turn's sense: at 0 the camera stands on the soldier's +z side and looks toward -z; a growing turn swings the view toward -x", () => {
  const at = (turn) => {
    const follow = new FollowCamera();
    follow.update(FRAME, 0, 0, 0, 0, 0, { ...TEST, turn_deg: turn });
    // To nine decimals, and a zero without a sign.
    const rounded = (values) => [...values].map((value) => Number(value.toFixed(9)) || 0);
    return { place: rounded(follow.position), look: rounded(follow.look) };
  };
  // The test table: 30 m behind, 20 m up, looking 5 m ahead at 1.25 m.
  expect(at(0)).toEqual({ place: [0, 20, 30], look: [0, 1.25, -5] });
  expect(at(90)).toEqual({ place: [30, 20, 0], look: [-5, 1.25, 0] });
  expect(at(180)).toEqual({ place: [0, 20, -30], look: [0, 1.25, 5] });
  expect(yawOf({ ...TEST, turn_deg: 90 })).toBe(Math.PI / 2);
});

// The advisor agent's P2, condition 1: every field of the kind has a reader here. Each is changed alone on the
// kind's test table, and the scripted run's pose must change; a field with no value below fails the test by name.
test("every field of the camera table changes the pose on the scripted run", () => {
  const CHANGED = {
    height_m: 26,
    distance_m: 22,
    angle_override_deg: 40,
    turn_deg: -50,
    lens_vertical_fov_deg: 35,
    camera_follow_rate_per_s: 2,
    look_follow_rate_per_s: 3,
    dead_zone_x: 0.8,
    dead_zone_y: 0.7,
    edge_push_rate_per_s: 12,
    look_ahead_base_m: 7,
    look_ahead_min_m: 4.5,
    look_ahead_max_m: 8,
    look_ahead_gain: 0.9,
    look_forward_range_m: 4,
    look_back_range_m: 2,
    look_side_max_m: 6,
    camera_shift_forward_m: 5,
    camera_shift_back_m: 4,
    camera_shift_side_m: 3,
    turn_follow_rate_per_s: 20,
    camera_turn_rad_per_px: 0.01,
    look_height_m: 0.4,
  };
  const fields = [...CAMERA_NUMBERS, "angle_override_deg"];
  expect(Object.keys(CHANGED).sort()).toEqual([...fields].sort());
  expect(fields).toHaveLength(23);
  const base = run(TEST);
  expect(apart(base, run(TEST))).toBe(0);
  for (const field of fields) {
    expect(CHANGED[field], field).not.toBe(TEST[field]);
    expect(readCamera({ format: "shamble-camera", version: 2, ...TEST, [field]: CHANGED[field] }).ok, field).toBe(true);
    expect(apart(base, run({ ...TEST, [field]: CHANGED[field] })), field).toBeGreaterThan(1e-3);
  }
  // The angle held by the table is the view's angle below level, on every frame once the camera is placed.
  const held = new FollowCamera();
  held.update(FRAME, 3, 0, -2, 0.9, 0.9, { ...TEST, angle_override_deg: 40 });
  expect(degrees(held.position[1] - held.look[1], Math.hypot(held.look[0] - held.position[0], held.look[2] - held.position[2]))).toBeCloseTo(40, 9);
});

// His own values (content/camera/follow.json, from his Export): the camera at rest is the one his Export describes
// with its three derived numbers, to its two decimals. The view's angle needs the look height, his sandbox's 1.2 m.
test("at his values the camera at rest stands and looks as his Export's derived numbers say", () => {
  const follow = new FollowCamera();
  follow.update(FRAME, 0, 0, 0, 0, 0, HIS);
  const [x, y, z] = follow.position;
  const [lookX, lookY, lookZ] = follow.look;
  expect(Number(Math.hypot(x, y, z).toFixed(2))).toBe(DERIVED.camera_straight_distance_m);
  expect(Number(degrees(y, Math.hypot(x, z)).toFixed(2))).toBe(DERIVED.camera_angle_to_the_feet_deg);
  expect(Number(degrees(y - lookY, Math.hypot(lookX - x, lookZ - z)).toFixed(2))).toBe(DERIVED.camera_view_angle_at_rest_deg);
  expect([DERIVED.camera_straight_distance_m, DERIVED.camera_angle_to_the_feet_deg, DERIVED.camera_view_angle_at_rest_deg]).toEqual([42.48, 35.22, 30.73]);
  // It stays there while he stands and the cursor rests, and follows him at the same framing when he has walked.
  for (let frame = 0; frame < 600; frame += 1) follow.update(FRAME, 0, 0, 0, 0, 0, HIS);
  expect([...follow.position]).toEqual([x, y, z]);
  for (let frame = 0; frame < 600; frame += 1) follow.update(FRAME, 40, 0, -7, 0, 0, HIS);
  expect(follow.position[0] - 40).toBeCloseTo(x, 9);
  expect(follow.position[2] + 7).toBeCloseTo(z, 9);
});

// Written down, not hidden (the advisor agent's Q3): at his values the look-ahead is held between its two ends, 4.5
// and 4.9 m, because his base of 3.4 m lies under the near end. So the back range never acts, and the base, the gain
// and the forward range act only while the cursor's push lies in a narrow band, about 0.126 to 0.172.
test("at his values the look-ahead is held between 4.5 and 4.9 m: which fields then do not act", () => {
  expect([HIS.look_ahead_base_m, HIS.look_ahead_min_m, HIS.look_ahead_max_m]).toEqual([3.4, 4.5, 4.9]);
  const perPush = HIS.look_forward_range_m * HIS.look_ahead_gain;
  const band = [(HIS.look_ahead_min_m - HIS.look_ahead_base_m) / perPush, (HIS.look_ahead_max_m - HIS.look_ahead_base_m) / perPush];
  expect(band.map((edge) => Number(edge.toFixed(3)))).toEqual([0.126, 0.172]);
  // The back range: any value gives the same poses, on the whole scripted run.
  expect(apart(run(HIS), run({ ...HIS, look_back_range_m: 30 }))).toBe(0);
  expect(apart(run(HIS), run({ ...HIS, look_back_range_m: 0 }))).toBe(0);
  /** The cursor's height on the screen whose push, once eased in, is `wanted`. */
  const cursorFor = (wanted) => {
    let [low, high] = [HIS.dead_zone_y, 1];
    for (let step = 0; step < 60; step += 1) {
      const middle = (low + high) / 2;
      if (push(middle, HIS.dead_zone_y) < wanted) low = middle;
      else high = middle;
    }
    return high;
  };
  /** How far ahead of the soldier the camera looks once everything has eased in, with the cursor at that push. */
  const aheadAt = (camera, wanted) => {
    const follow = new FollowCamera();
    const cursorY = cursorFor(wanted);
    for (let frame = 0; frame < 1800; frame += 1) follow.update(FRAME, 0, 0, 0, 0, cursorY, camera);
    const yaw = yawOf(camera);
    return -(follow.look[0] * Math.sin(yaw) + follow.look[2] * Math.cos(yaw));
  };
  for (const [field, value] of [["look_ahead_base_m", 3.6], ["look_ahead_gain", 0.6], ["look_forward_range_m", 17]]) {
    const changed = { ...HIS, [field]: value };
    // Under the band the near end holds it, over the band the far end: the field changes nothing there.
    expect(aheadAt(HIS, 0.05), field).toBeCloseTo(4.5, 9);
    expect(aheadAt(changed, 0.05), field).toBeCloseTo(4.5, 9);
    expect(aheadAt(HIS, 0.6), field).toBeCloseTo(4.9, 9);
    expect(aheadAt(changed, 0.6), field).toBeCloseTo(4.9, 9);
    // Inside the band it acts.
    expect(Math.abs(aheadAt(changed, 0.15) - aheadAt(HIS, 0.15)), field).toBeGreaterThan(0.05);
  }
});

// The advisor agent's Q5, condition 2: at the ranges' corners the camera still has a pose, every number finite. While
// the soldier stands, the camera is above its look point by what the ranges leave between them (a tenth of a metre
// at the corner), so the view has a direction. (In a jump the look point follows faster than the camera: at that
// corner it can pass the camera's height for a moment, and the view then tips above level; every number stays one.)
test("at the corners of the table's ranges the pose is finite, and over a standing soldier the camera is above what it looks at", () => {
  const corners = [];
  for (const distance_m of [0, 150]) {
    for (const angle_override_deg of ["auto", 10, 89]) {
      for (const lens_vertical_fov_deg of [5, 90]) {
        corners.push({ ...TEST, height_m: 2, look_height_m: 1.9, distance_m, angle_override_deg, lens_vertical_fov_deg });
        // The look-ahead's own corners with no shift: with no distance the look point lies right under the camera.
        corners.push({
          ...TEST, height_m: 2, look_height_m: 1.9, distance_m, angle_override_deg, lens_vertical_fov_deg,
          look_ahead_base_m: 0, look_ahead_min_m: -10, look_ahead_max_m: 0, camera_shift_forward_m: 0, camera_shift_back_m: 0, camera_shift_side_m: 0,
        });
      }
    }
  }
  expect(corners).toHaveLength(24);
  for (const corner of corners) {
    expect(readCamera({ format: "shamble-camera", version: 2, ...corner }).ok).toBe(true);
    const said = JSON.stringify([corner.distance_m, corner.angle_override_deg, corner.lens_vertical_fov_deg, corner.look_ahead_max_m]);
    for (const pose of run(corner, 300)) expect(pose.every(Number.isFinite), said).toBe(true);
    const follow = new FollowCamera();
    for (let frame = 0; frame < 300; frame += 1) {
      const [cursorX, cursorY] = [[0, 0], [0, 1], [0, -1], [1, 0], [0.9, 0.9]][Math.floor(frame / 60) % 5];
      follow.update(FRAME, 6 * frame * FRAME, 0, -2, cursorX, cursorY, corner);
      expect(follow.position[1] - follow.look[1], said).toBeGreaterThan(0.099);
      expect(Math.hypot(follow.position[0] - follow.look[0], follow.position[1] - follow.look[1], follow.position[2] - follow.look[2]), said).toBeGreaterThan(0.099);
    }
  }
});

test("the first update places the camera at once, a reset places it again, and a long gap eases as one long frame", () => {
  const follow = new FollowCamera();
  expect(follow.placed).toBe(false);
  follow.update(FRAME, 0, 0, 0, 0, 0, TEST);
  expect([follow.placed, [...follow.position], [...follow.look]]).toEqual([true, [0 + 30 * Math.sin((30 * Math.PI) / 180), 20, 30 * Math.cos((30 * Math.PI) / 180)], [-5 * Math.sin((30 * Math.PI) / 180), 1.25, -5 * Math.cos((30 * Math.PI) / 180)]]);
  // The soldier is 10 m on: one frame later the camera has gone a share of the way, not all of it.
  follow.update(FRAME, 10, 0, 0, 0, 0, TEST);
  const moved = follow.position[0] - 30 * Math.sin((30 * Math.PI) / 180);
  expect(moved).toBeGreaterThan(0.5);
  expect(moved).toBeLessThan(2);
  follow.reset();
  expect(follow.placed).toBe(false);
  follow.update(FRAME, 10, 0, 0, 0, 0, TEST);
  expect(follow.position[0]).toBeCloseTo(10 + 30 * Math.sin((30 * Math.PI) / 180), 12);
  // A frame a minute after the last one eases as the longest step does, and a frame of no time or less moves nothing.
  const after = (seconds) => {
    const one = new FollowCamera();
    one.update(FRAME, 0, 0, 0, 0, 0, TEST);
    one.update(seconds, 10, 0, 0, 1, 1, TEST);
    return [...one.position, ...one.look];
  };
  expect(after(60)).toEqual(after(MOST_STEP_S));
  expect(after(60)).not.toEqual(after(MOST_STEP_S / 2));
  expect(after(0)).toEqual(after(-5));
  expect(after(0)[0]).toBe(30 * Math.sin((30 * Math.PI) / 180));
  expect(after(Number.NaN).every(Number.isFinite)).toBe(true);
});

// The turn by the mouse (his TURN-NOW (a) of 2026-11-30), as his Testlines sandbox does it: the cursor's sideways
// travel while the middle button is held turns a target by minus pixels times the table's number, the live turn
// eases to it, and the camera's turn about the soldier is the table's own plus the live turn.
test("the mouse's turn: the target moves by minus pixels times the table's number, and the live turn eases to it at the table's rate", () => {
  const follow = new FollowCamera();
  follow.update(FRAME, 0, 0, 0, 0, 0, TEST);
  expect(follow.turn).toBe(0);
  // 100 pixels to the right at the test table's 0.004 a pixel: the target is 0.4 radians the other way.
  follow.turnBy(100, TEST);
  expect(follow.turn).toBe(0);
  follow.update(FRAME, 0, 0, 0, 0, 0, TEST);
  expect(follow.turn).toBeCloseTo(-0.4 * (1 - Math.exp(-TEST.turn_follow_rate_per_s * FRAME)), 12);
  let before = follow.turn;
  for (let frame = 0; frame < 59; frame += 1) {
    follow.update(FRAME, 0, 0, 0, 0, 0, TEST);
    // It only ever goes toward the target, never past it.
    expect(follow.turn).toBeLessThan(before);
    expect(follow.turn).toBeGreaterThan(-0.4);
    before = follow.turn;
  }
  // After a second at 9 a second, e^-9 of the way is left.
  expect(follow.turn).toBeCloseTo(-0.4 * (1 - Math.exp(-9)), 9);
  // Once everything has eased in, the camera stands turned about the soldier by the table's turn plus the mouse's,
  // at its own distance and height, and looks ahead along the same turn: so "away from the camera" is that turn.
  for (let frame = 0; frame < 1800; frame += 1) follow.update(FRAME, 0, 0, 0, 0, 0, TEST);
  const yaw = yawOf(TEST) - 0.4;
  expect(follow.turn).toBeCloseTo(-0.4, 12);
  const near = (values, wanted) => values.forEach((value, at) => expect(value).toBeCloseTo(wanted[at], 9));
  near([...follow.position], [30 * Math.sin(yaw), 20, 30 * Math.cos(yaw)]);
  near([...follow.look], [-5 * Math.sin(yaw), 1.25, -5 * Math.cos(yaw)]);
  // Two moves add up, a move to the left turns the other way, and the count goes on past a full turn.
  follow.turnBy(-150, TEST);
  follow.turnBy(-1950, TEST);
  for (let frame = 0; frame < 1800; frame += 1) follow.update(FRAME, 0, 0, 0, 0, 0, TEST);
  expect(follow.turn).toBeCloseTo(-0.4 + 2100 * 0.004, 9);
  expect(follow.turn).toBeGreaterThan(2 * Math.PI);
});

test("the mouse's turn stays when another soldier is followed, and a reset of the turn or a new number for the table's turn takes it back", () => {
  const settle = (follow, camera) => {
    for (let frame = 0; frame < 1800; frame += 1) follow.update(FRAME, 0, 0, 0, 0, 0, camera);
  };
  const follow = new FollowCamera();
  follow.turnBy(100, TEST);
  settle(follow, TEST);
  // `reset` forgets where the camera stood, not how the player turned his view: the next update places the camera
  // at once, at the turned place.
  follow.reset();
  follow.update(FRAME, 7, 0, 3, 0, 0, TEST);
  expect(follow.turn).toBeCloseTo(-0.4, 12);
  const yaw = yawOf(TEST) + follow.turn;
  expect(follow.position[0]).toBeCloseTo(7 + 30 * Math.sin(yaw), 9);
  expect(follow.position[2]).toBeCloseTo(3 + 30 * Math.cos(yaw), 9);
  // `resetTurn` takes it back at once (a preset, the panel's reset).
  follow.resetTurn();
  expect(follow.turn).toBe(0);
  settle(follow, TEST);
  expect(follow.turn).toBe(0);
  expect(follow.position[0]).toBeCloseTo(30 * Math.sin(yawOf(TEST)), 9);
  // A new number for the table's own turn takes the mouse's turn back too, target and all; the same number again
  // leaves it alone.
  follow.turnBy(100, TEST);
  settle(follow, TEST);
  expect(follow.turn).toBeCloseTo(-0.4, 12);
  const turned = { ...TEST, turn_deg: 31 };
  follow.update(FRAME, 0, 0, 0, 0, 0, turned);
  expect(follow.turn).toBe(0);
  settle(follow, turned);
  expect(follow.turn).toBe(0);
  follow.turnBy(-50, turned);
  settle(follow, turned);
  expect(follow.turn).toBeCloseTo(0.2, 12);
  settle(follow, { ...turned });
  expect(follow.turn).toBeCloseTo(0.2, 12);
});

test("a count of pixels that is no number turns nothing, and a long gap eases the turn as one long frame", () => {
  const follow = new FollowCamera();
  follow.update(FRAME, 0, 0, 0, 0, 0, TEST);
  for (const pixels of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) follow.turnBy(pixels, TEST);
  for (let frame = 0; frame < 60; frame += 1) follow.update(FRAME, 0, 0, 0, 0, 0, TEST);
  expect(follow.turn).toBe(0);
  expect([...follow.position, ...follow.look].every(Number.isFinite)).toBe(true);
  // Ten seconds after the last frame the turn goes the share of the longest step, not all the way.
  follow.turnBy(100, TEST);
  follow.update(10, 0, 0, 0, 0, 0, TEST);
  expect(follow.turn).toBeCloseTo(-0.4 * (1 - Math.exp(-TEST.turn_follow_rate_per_s * MOST_STEP_S)), 12);
  // A time that is no number is no time: the turn stands.
  const stood = follow.turn;
  follow.update(Number.NaN, 0, 0, 0, 0, 0, TEST);
  expect(follow.turn).toBe(stood);
});

// His own two numbers (his Export's `mouse.camera_turn_rad_per_px` and `camera_framing.turn_follow_rate_per_s`,
// through the Testlines tool into the game's camera file): what a drag of his does.
test("at his values a drag of 100 pixels turns the camera 0.6 radians, nine tenths of it within a sixth of a second", () => {
  expect([HIS.camera_turn_rad_per_px, HIS.turn_follow_rate_per_s]).toEqual([0.006, 14]);
  const follow = new FollowCamera();
  follow.update(FRAME, 0, 0, 0, 0, 0, HIS);
  follow.turnBy(100, HIS);
  for (let frame = 0; frame < 10; frame += 1) follow.update(FRAME, 0, 0, 0, 0, 0, HIS);
  expect(follow.turn / -0.6).toBeCloseTo(1 - Math.exp(-14 / 6), 9);
  expect(follow.turn / -0.6).toBeGreaterThan(0.9);
  for (let frame = 0; frame < 600; frame += 1) follow.update(FRAME, 0, 0, 0, 0, 0, HIS);
  expect(follow.turn).toBeCloseTo(-0.6, 12);
});
