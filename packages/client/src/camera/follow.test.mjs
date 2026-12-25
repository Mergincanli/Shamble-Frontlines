// The follow camera against the camera table (change-set 4c, step 4; the advisor agent's conditions of 29 November).
// Plain JavaScript, so that it reads the game's own camera file, the kind's test table and his Export with Node's own
// module: the page's packages have no Node types.
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { CAMERA_NUMBERS, readCamera } from "../app/content.ts";
import { FollowCamera, MOST_STEP_S, push, yawOf } from "./follow.ts";
import { SHARE_NONE } from "./sights.ts";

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
/** The picture's width over its height, and his body's height, as the page gives them to the sights. */
const ASPECT = 16 / 9;
const BODY = 1.8;
/** The scripted run's five places of the cursor, a second each: the middle, the top, the bottom, the right edge, near the top right corner. */
const SPOTS = [[0, 0], [0, 1], [0, -1], [1, 0], [0.9, 0.9]];
/** The scripted run's stretches, in frames: never aimed until the first, aimed under the table's word, aimed under "pan", let go. */
const AIMS = 300;
const PANS = 600;
const LETS_GO = 900;
const RUN_FRAMES = 1020;

/**
 * The scripted run: a soldier who walks along +x at 6 m/s and hops, under a cursor that rests in the middle for a
 * second, then lies at the screen's top, its bottom, its right edge, and near its top right corner, a second each.
 * During the third second the mouse turns the camera, 4 pixels a frame with its middle button held. Then he aims (the
 * sights, change-set 4d): five seconds over the same five places under the table's own word, five more under "pan",
 * and two seconds after he lets go. Its first five seconds never aim: they are the run of the camera before the sights.
 * Every frame's pose: where the camera stands, what it looks at, and its lens.
 */
function run(camera, frames = RUN_FRAMES) {
  const follow = new FollowCamera();
  const panned = { ...camera, ads_camera: "pan" };
  const poses = [];
  for (let frame = 0; frame < frames; frame += 1) {
    const [cursorX, cursorY] = SPOTS[Math.floor(frame / 60) % 5];
    const time = frame * FRAME;
    if (frame >= 120 && frame < 180) follow.turnBy(4, camera);
    if (frame >= AIMS) follow.sights(frame < LETS_GO, ASPECT, BODY);
    follow.update(FRAME, 6 * time, 0.8 * Math.max(0, Math.sin(4 * time)), -2, cursorX, cursorY, frame >= PANS && frame < LETS_GO ? panned : camera);
    poses.push([...follow.position, ...follow.look, follow.lensDeg]);
  }
  return poses;
}

/** A follow camera over his feet at (3, 0, -2) after `frames` frames of a still cursor, aiming or not. */
function settled(camera, cursorX, cursorY, aiming, frames = 900) {
  const follow = new FollowCamera();
  follow.sights(aiming, ASPECT, BODY);
  for (let frame = 0; frame < frames; frame += 1) follow.update(FRAME, 3, 0, -2, cursorX, cursorY, camera);
  return follow;
}
/** The view's angle below level from where the camera is going to where it looks, in degrees. */
const viewOf = (target) => degrees(target[1] - target[4], Math.hypot(target[3] - target[0], target[5] - target[2]));
/**
 * Where a point of the world lands on the screen, each axis from -1 to 1, for a camera at `place` looking at `look`
 * with the level horizon (three.js's `lookAt` with +y up) and a lens of `lensDeg` from bottom to top: written here
 * apart from sights.ts, so that the margin is checked another way.
 */
function onTheScreen(place, look, point, lensDeg) {
  const ahead = [look[0] - place[0], look[1] - place[1], look[2] - place[2]];
  const long = Math.hypot(...ahead);
  const forward = ahead.map((value) => value / long);
  const side = Math.hypot(forward[0], forward[2]);
  const right = [-forward[2] / side, 0, forward[0] / side];
  const up = [right[1] * forward[2] - right[2] * forward[1], right[2] * forward[0] - right[0] * forward[2], right[0] * forward[1] - right[1] * forward[0]];
  const to = [point[0] - place[0], point[1] - place[1], point[2] - place[2]];
  const dot = (one, other) => one[0] * other[0] + one[1] * other[1] + one[2] * other[2];
  const half = Math.tan((lensDeg * Math.PI) / 360) * dot(to, forward);
  return [dot(to, right) / (half * ASPECT), dot(to, up) / half];
}
/** The cursor's ray's angle below level through a view that looks `rest` degrees down, written apart from sights.ts. */
function rayDegrees(rest, cursorX, cursorY, lensDeg) {
  const tilt = (rest * Math.PI) / 180;
  const half = Math.tan((lensDeg * Math.PI) / 360);
  // In the camera's own frame (x right, y up, z ahead) the ray is (x, y, 1); tipped down by `tilt` about x.
  const [x, y] = [cursorX * half * ASPECT, cursorY * half];
  const down = Math.sin(tilt) - y * Math.cos(tilt);
  const level = Math.hypot(x, Math.cos(tilt) + y * Math.sin(tilt));
  return degrees(down, level);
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
    // The sights act while he aims, on the run's last stretches. The floor is set above the 25.3 degrees the margin
    // lets the top edge tip to, so that it is the floor that holds the tip there.
    ads_flatten_floor_deg: 26,
    ads_slide_reach_m: 3,
    ads_dead_zone_scale: 0.2,
    ads_camera_ease_per_s: 3,
    ads_view_margin: 0.5,
    ads_camera: "pan",
  };
  const fields = [...CAMERA_NUMBERS, "angle_override_deg", "ads_camera"];
  expect(Object.keys(CHANGED).sort()).toEqual([...fields].sort());
  expect(fields).toHaveLength(29);
  const base = run(TEST);
  expect(base).toHaveLength(RUN_FRAMES);
  expect(apart(base, run(TEST))).toBe(0);
  for (const field of fields) {
    expect(CHANGED[field], field).not.toBe(TEST[field]);
    expect(readCamera({ format: "shamble-camera", version: 3, ...TEST, [field]: CHANGED[field] }).ok, field).toBe(true);
    expect(apart(base, run({ ...TEST, [field]: CHANGED[field] })), field).toBeGreaterThan(1e-3);
  }
  // Before he aims the sights change nothing: the run's first five seconds are the same, bit for bit, whatever the
  // sights' five numbers and the word, each alone and all at once.
  const sights = ["ads_flatten_floor_deg", "ads_slide_reach_m", "ads_dead_zone_scale", "ads_camera_ease_per_s", "ads_view_margin", "ads_camera"];
  const unaimed = (camera) => run(camera, AIMS);
  for (const field of sights) expect(apart(unaimed(TEST), unaimed({ ...TEST, [field]: CHANGED[field] })), field).toBe(0);
  expect(apart(unaimed(TEST), unaimed({ ...TEST, ...Object.fromEntries(sights.map((field) => [field, CHANGED[field]])) }))).toBe(0);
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
// The sights at their corners too, both ways (the floor nearly level and nearly straight down, no margin and the whole
// screen, no reach and the longest): the sights move the camera and its look point along the ground only.
test("at the corners of the table's ranges the pose is finite, and over a standing soldier the camera is above what it looks at", () => {
  const SIGHT_CORNERS = [
    { ads_camera: "pitch", ads_flatten_floor_deg: 5, ads_view_margin: 1, ads_slide_reach_m: 40, ads_dead_zone_scale: 0, ads_camera_ease_per_s: 30 },
    { ads_camera: "off", ads_flatten_floor_deg: 89, ads_view_margin: 0, ads_slide_reach_m: 0, ads_dead_zone_scale: 1, ads_camera_ease_per_s: 1 },
  ];
  const corners = [];
  for (const distance_m of [0, 150]) {
    for (const angle_override_deg of ["auto", 10, 89]) {
      for (const lens_vertical_fov_deg of [5, 90]) {
        for (const sights of SIGHT_CORNERS) {
          corners.push({ ...TEST, height_m: 2, look_height_m: 1.9, distance_m, angle_override_deg, lens_vertical_fov_deg, ...sights });
          // The look-ahead's own corners with no shift: with no distance the look point lies right under the camera.
          corners.push({
            ...TEST, height_m: 2, look_height_m: 1.9, distance_m, angle_override_deg, lens_vertical_fov_deg,
            look_ahead_base_m: 0, look_ahead_min_m: -10, look_ahead_max_m: 0, camera_shift_forward_m: 0, camera_shift_back_m: 0, camera_shift_side_m: 0,
            ...sights,
          });
        }
      }
    }
  }
  expect(corners).toHaveLength(48);
  for (const corner of corners) {
    expect(readCamera({ format: "shamble-camera", version: 3, ...corner }).ok).toBe(true);
    const said = JSON.stringify([corner.distance_m, corner.angle_override_deg, corner.lens_vertical_fov_deg, corner.look_ahead_max_m, corner.ads_camera]);
    for (const pose of run(corner)) expect(pose.every(Number.isFinite), said).toBe(true);
    // Over a standing soldier: five seconds unaimed, five aimed under the corner's word, five aimed under "pan".
    const follow = new FollowCamera();
    const panned = { ...corner, ads_camera: "pan" };
    for (let frame = 0; frame < 900; frame += 1) {
      const [cursorX, cursorY] = SPOTS[Math.floor(frame / 60) % 5];
      follow.sights(frame >= AIMS, ASPECT, BODY);
      follow.update(FRAME, 6 * frame * FRAME, 0, -2, cursorX, cursorY, frame >= PANS ? panned : corner);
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

// The sights (change-set 4d): the arithmetic is sights.ts's, checked in sights.test.ts; here, what the follow camera
// does with it, on the kind's test table and on his own camera file.
test("the sights' share eases toward 1 while he aims and back once he lets go, at the table's rate, and is exactly 0 once under the share that counts as none", () => {
  const follow = new FollowCamera();
  follow.update(FRAME, 0, 0, 0, 0, 0, TEST);
  expect([follow.share, follow.aiming, follow.part, follow.floorHolds]).toEqual([0, false, 1, false]);
  follow.sights(true, ASPECT, BODY);
  follow.update(FRAME, 0, 0, 0, 0, 0, TEST);
  expect(follow.aiming).toBe(true);
  expect(follow.share).toBeCloseTo(1 - Math.exp(-TEST.ads_camera_ease_per_s * FRAME), 12);
  for (let frame = 1; frame < 30; frame += 1) follow.update(FRAME, 0, 0, 0, 0, 0, TEST);
  // Half a second at the test table's 8 a second: e^-4 of the way is left.
  expect(follow.share).toBeCloseTo(1 - Math.exp(-4), 12);
  for (let frame = 0; frame < 600; frame += 1) follow.update(FRAME, 0, 0, 0, 0, 0, TEST);
  expect(1 - follow.share).toBeLessThan(1e-12);
  // He lets go: the share falls every frame, and on the first frame it would be under the share that counts as none
  // it is 0: e^(-8 x frames / 60) passes under a ten-thousandth after 70 frames.
  follow.sights(false, ASPECT, BODY);
  let frames = 0;
  while (follow.share > 0 && frames < 1000) {
    const before = follow.share;
    follow.update(FRAME, 0, 0, 0, 0, 0, TEST);
    expect(follow.share).toBeLessThan(before);
    frames += 1;
  }
  expect([follow.share, follow.aiming]).toEqual([0, false]);
  expect(SHARE_NONE).toBe(1e-4);
  expect(frames).toBe(Math.ceil(Math.log(1 / SHARE_NONE) / (TEST.ads_camera_ease_per_s * FRAME)));
  expect(frames).toBe(70);
  // A long gap eases the share as the longest step does, a time that is no number eases nothing, and a reset makes
  // it none at once (whether he aims is the page's to say, every frame).
  follow.sights(true, ASPECT, BODY);
  follow.update(60, 0, 0, 0, 0, 0, TEST);
  expect(follow.share).toBeCloseTo(1 - Math.exp(-TEST.ads_camera_ease_per_s * MOST_STEP_S), 12);
  const stood = follow.share;
  follow.update(Number.NaN, 0, 0, 0, 0, 0, TEST);
  expect(follow.share).toBe(stood);
  follow.reset();
  expect([follow.share, follow.part, follow.floorHolds, follow.aiming]).toEqual([0, 1, false, true]);
});

test("the dead zones shrink with the share: their own when he does not aim, the table's scale of them once fully in", () => {
  // The test table's dead zones, 0.5 sideways and 0.4 up and down, to 0.6 of themselves: 0.3 and 0.24.
  expect([TEST.dead_zone_x, TEST.dead_zone_y, TEST.ads_dead_zone_scale]).toEqual([0.5, 0.4, 0.6]);
  const unaimed = settled(TEST, 0.4, 0.3, false);
  expect([unaimed.pushX, unaimed.pushY]).toEqual([0, 0]);
  const aimed = settled(TEST, 0.4, 0.3, true);
  expect(aimed.pushX).toBeCloseTo(push(0.4, 0.5 * 0.6), 12);
  expect(aimed.pushY).toBeCloseTo(push(0.3, 0.4 * 0.6), 12);
  expect(Math.min(aimed.pushX, aimed.pushY)).toBeGreaterThan(0.01);
});

test("pitch: the view tips toward the cursor's ray, as far as the floor and never steeper than at rest; the camera stays where it stands", () => {
  // The cursor a little above the middle, inside the shrunk dead zone, on the test table: the ray lies between the
  // floor (15 degrees) and the resting view, and the view tips to the ray's own angle.
  const never = settled(TEST, 0.05, 0.2, false);
  const aimed = settled(TEST, 0.05, 0.2, true);
  const rest = viewOf(never.target);
  expect(rest).toBeCloseTo(28.18, 2);
  const ray = rayDegrees(rest, 0.05, 0.2, TEST.lens_vertical_fov_deg);
  expect(ray).toBeLessThan(rest - 1);
  expect(ray).toBeGreaterThan(TEST.ads_flatten_floor_deg);
  expect([aimed.part, aimed.floorHolds]).toEqual([1, false]);
  expect(viewOf(aimed.target)).toBeCloseTo(ray, 9);
  // The camera stays where it stands; the look point moves along the ground at its own height.
  expect([...aimed.target].slice(0, 3)).toEqual([...never.target].slice(0, 3));
  expect(aimed.target[4]).toBe(never.target[4]);
  // A floor above the ray holds the tip, at the floor's own angle.
  const held = settled({ ...TEST, ads_flatten_floor_deg: 27 }, 0.05, 0.2, true);
  expect([held.part, held.floorHolds]).toEqual([1, true]);
  expect(viewOf(held.target)).toBeCloseTo(27, 9);
  // The cursor below the middle asks for a steeper view: nothing tips, and the targets are the unaimed camera's.
  const below = settled(TEST, 0, -1, true);
  expect([...below.target]).toEqual([...settled(TEST, 0, -1, false).target]);
  expect([below.part, below.floorHolds]).toEqual([1, false]);
  // His camera: its resting view (30.73 degrees with the cursor in the middle, 30.47 at the top) is flatter than his
  // table's floor of 36, so aiming tips nothing there, and it is the floor that holds the view.
  expect(HIS.ads_flatten_floor_deg).toBe(36);
  const his = settled(HIS, 0, 1, true);
  expect(viewOf(his.target)).toBeCloseTo(30.47, 2);
  expect([...his.target]).toEqual([...settled(HIS, 0, 1, false).target]);
  expect([his.part, his.floorHolds]).toEqual([1, true]);
  // His "classic" preset rests about 47.5 degrees down: with the cursor at the top its view tips to his floor of 36.
  const classic = { ...HIS, ...HIS.presets.find((preset) => preset.id === "classic"), id: HIS.id };
  expect(viewOf(settled(classic, 0, 1, false).target)).toBeCloseTo(47.49, 2);
  const tipped = settled(classic, 0, 1, true);
  expect([tipped.part, tipped.floorHolds]).toEqual([1, true]);
  expect(viewOf(tipped.target)).toBeCloseTo(36, 9);
});

test("pan: the camera and its look point slide together toward the cursor's push, as far as the table's reach; the view's angle stays", () => {
  // The cursor at the right edge pushes the whole way sideways: the slide is the reach, to the camera's right.
  const table = { ...TEST, ads_camera: "pan", ads_slide_reach_m: 3 };
  const never = settled(table, 1, 0, false);
  const aimed = settled(table, 1, 0, true);
  expect(aimed.pushX).toBeCloseTo(1, 12);
  expect(aimed.part).toBe(1);
  const yaw = yawOf(table);
  const right = [Math.cos(yaw), 0, -Math.sin(yaw)];
  for (let at = 0; at < 6; at += 1) expect(aimed.target[at] - never.target[at], `${at}`).toBeCloseTo(3 * (right[at % 3] ?? 0), 9);
  expect(viewOf(aimed.target)).toBeCloseTo(viewOf(never.target), 9);
  // No push, no slide: the cursor inside the shrunk dead zone leaves the targets the unaimed camera's.
  expect([...settled(table, 0.05, 0.2, true).target]).toEqual([...settled(table, 0.05, 0.2, false).target]);
});

test("off: aiming moves neither the camera nor its look point, and the dead zones shrink all the same", () => {
  const off = { ...TEST, ads_camera: "off" };
  const aimed = settled(off, 0, 1, true);
  expect(1 - aimed.share).toBeLessThan(1e-12);
  expect([...aimed.target]).toEqual([...settled(off, 0, 1, false).target]);
  expect([aimed.part, aimed.floorHolds]).toEqual([1, false]);
  // Inside the dead zone but past the shrunk one: a push while he aims.
  expect(settled(off, 0, 0.3, false).pushY).toBe(0);
  expect(settled(off, 0, 0.3, true).pushY).toBeCloseTo(push(0.3, 0.4 * 0.6), 12);
});

test("the margin: a tip or a slide goes only as far as keeps his feet and his head inside the table's share of the screen", () => {
  // His camera with the cursor at the top: "pan" slides toward it, and a floor of 20 degrees (under his resting view)
  // tips toward it; either whole would take his feet off the bottom of the screen, so his margin, 0.92, cuts it short.
  for (const table of [{ ...HIS, ads_camera: "pan" }, { ...HIS, ads_flatten_floor_deg: 20 }]) {
    const aimed = settled(table, 0, 1, true);
    const never = settled(table, 0, 1, false);
    expect(aimed.part, table.ads_camera).toBeGreaterThan(0);
    expect(aimed.part, table.ads_camera).toBeLessThan(1);
    expect(apart([[...aimed.target]], [[...never.target]]), table.ads_camera).toBeGreaterThan(0.1);
    const place = [...aimed.target].slice(0, 3);
    const look = [...aimed.target].slice(3);
    const feet = onTheScreen(place, look, [3, 0, -2], table.lens_vertical_fov_deg);
    const head = onTheScreen(place, look, [3, BODY, -2], table.lens_vertical_fov_deg);
    const most = Math.max(...feet.map(Math.abs), ...head.map(Math.abs));
    // Inside the margin, and at it to the search's precision (the part to one in 4,096).
    expect(most, table.ads_camera).toBeLessThanOrEqual(table.ads_view_margin + 1e-9);
    expect(most, table.ads_camera).toBeGreaterThan(table.ads_view_margin - 0.001);
  }
  // A resting view that has lost him from the margin already (the test table, the cursor at the top) takes no part.
  const lost = { ...TEST, ads_camera: "pan" };
  const none = settled(lost, 0, 1, true);
  expect(none.part).toBe(0);
  expect([...none.target]).toEqual([...settled(lost, 0, 1, false).target]);
});

// The advisor tool's point 13: once he has let go, the camera is the one that never aimed, bit for bit: its targets
// from the first frame the share reads 0 (the cursor inside the shrunk dead zone, so the pushes stay 0 all along),
// and its pose and targets once the easing lands. Here each easing goes more than half the way left in a step of a
// tenth of a second, so it lands on its target exactly; at under half a step, an eased number may stall a few ulps
// short of its target (each of the camera's eased numbers does), so the pose is then the same to those ulps only.
test("once he has let go the camera is the one that never aimed, bit for bit: its targets once the share reads 0, its pose once the easing lands", () => {
  const fast = { ...TEST, camera_follow_rate_per_s: 20, look_follow_rate_per_s: 20, edge_push_rate_per_s: 20, ads_camera_ease_per_s: 20 };
  for (const rate of [fast.camera_follow_rate_per_s, fast.look_follow_rate_per_s, fast.edge_push_rate_per_s, fast.ads_camera_ease_per_s]) {
    expect(1 - Math.exp(-rate * MOST_STEP_S)).toBeGreaterThan(0.5);
  }
  // "pitch" with the cursor a little off the middle, inside the shrunk dead zone: the view tips, the pushes stay 0.
  // "pan" with the cursor between the shrunk dead zone and the whole one: the push slides the camera while he aims.
  for (const [word, cursorX, cursorY] of [["pitch", 0.05, 0.2], ["pan", 0.35, 0.3]]) {
    const table = { ...fast, ads_camera: word };
    const aimed = new FollowCamera();
    const never = new FollowCamera();
    let moved = 0;
    let zero = -1;
    for (let frame = 0; frame < 120; frame += 1) {
      aimed.sights(frame >= 10 && frame < 40, ASPECT, BODY);
      aimed.update(MOST_STEP_S, 3, 0, -2, cursorX, cursorY, table);
      never.update(MOST_STEP_S, 3, 0, -2, cursorX, cursorY, table);
      moved = Math.max(moved, apart([[...aimed.target]], [[...never.target]]));
      if (zero < 0 && frame >= 40 && aimed.share === 0) {
        zero = frame;
        if (word === "pitch") {
          expect([aimed.pushX, aimed.pushY]).toEqual([0, 0]);
          expect([...aimed.target]).toEqual([...never.target]);
        }
      }
    }
    // The sights moved it while he aimed, and the share was none within half a second of his letting go.
    expect(moved, word).toBeGreaterThan(0.1);
    expect(zero, word).toBeGreaterThan(40);
    expect(zero, word).toBeLessThan(46);
    // Eight seconds on, where the camera stands, what it looks at and where both are going: the unaimed camera's.
    expect([...aimed.position, ...aimed.look, ...aimed.target], word).toEqual([...never.position, ...never.look, ...never.target]);
    expect([aimed.share, aimed.part, aimed.floorHolds], word).toEqual([0, 1, false]);
    // (Under "pan" the push is then a number too small to move anything, still easing toward 0.)
    expect(Math.abs(aimed.pushX) + Math.abs(aimed.pushY), word).toBeLessThan(1e-30);
  }
});
