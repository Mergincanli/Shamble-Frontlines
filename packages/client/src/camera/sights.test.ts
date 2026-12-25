// The sights camera's arithmetic on made-up numbers (change-set 4d, "the sights"): each function against a closed
// form worked out here by other means, so a slip of a sign or an axis in sights.ts does not check itself.
import { expect, test } from "vitest";
import { deadZoneShare, easedShare, flattened, HALVINGS, onScreen, partKept, rayPitch, SHARE_NONE } from "./sights.ts";

const FRAME = 1 / 60;
/** A lens of 26 degrees from bottom to top, in a picture 16 wide and 9 high. */
const TAN_HALF = Math.tan((13 * Math.PI) / 180);
const ASPECT = 16 / 9;
/** The search's step: it finds the largest part to one in 2 to the `HALVINGS`. */
const STEP = 2 ** -HALVINGS;

/**
 * A point given by its place in a view: `depth` along the view, `side` to its right and `up` toward its top, for a
 * camera that looks along (`headX`, `headZ`) on the ground, tipped below level by `angle`. The view's three axes,
 * each written out: forward, right (forward x the world's up) and up (right x forward).
 */
function placed(depth: number, side: number, up: number, headX: number, headZ: number, angle: number): [number, number, number] {
  const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
  const forward = [headX * cos, -sin, headZ * cos];
  const right = [-headZ, 0, headX];
  const top = [headX * sin, cos, headZ * sin];
  const at = (axis: number): number => depth * (forward[axis] ?? 0) + side * (right[axis] ?? 0) + up * (top[axis] ?? 0);
  return [at(0), at(1), at(2)];
}
/** `onScreen` for a point and a view given as above. */
function seen(point: readonly [number, number, number], headX: number, headZ: number, angle: number, margin: number): boolean {
  return onScreen(point[0], point[1], point[2], headX, headZ, Math.sin(angle), Math.cos(angle), TAN_HALF, ASPECT, margin);
}

test("the share eases toward 1 while he aims and toward 0 after, at its rate, and is exactly 0 once it is small and he no longer aims", () => {
  // One step of a tenth of a second at 7 a second: 1 - e^-0.7 of the way.
  expect(easedShare(0, true, 7, 0.1)).toBeCloseTo(1 - Math.exp(-0.7), 15);
  expect(easedShare(1, false, 7, 0.1)).toBeCloseTo(Math.exp(-0.7), 15);
  // Many frames come to the same place as one step of their sum.
  let share = 0;
  for (let frame = 0; frame < 30; frame += 1) share = easedShare(share, true, 7, FRAME);
  expect(share).toBeCloseTo(1 - Math.exp(-3.5), 12);
  // It never passes either end, and no time moves nothing.
  for (let frame = 0; frame < 2000; frame += 1) share = easedShare(share, true, 7, FRAME);
  expect(share).toBeLessThanOrEqual(1);
  expect(share).toBeGreaterThan(0.999999);
  expect(easedShare(0.4, true, 7, 0)).toBe(0.4);
  expect(easedShare(0.4, false, 7, 0)).toBe(0.4);
  // Let go: it falls, and under the bound it is none, exactly, and stays none.
  let frames = 0;
  while (share > 0 && frames < 2000) {
    const before = share;
    share = easedShare(share, false, 7, FRAME);
    expect(share).toBeLessThan(before);
    frames += 1;
  }
  expect(share).toBe(0);
  // From 1 down to the bound takes ln(1 / bound) / 7 seconds: about 1.3, so about 79 frames.
  expect(frames).toBe(Math.ceil(Math.log(1 / SHARE_NONE) / 7 / FRAME));
  expect(easedShare(0, false, 7, FRAME)).toBe(0);
  // While he aims a small share is kept: it is on its way up.
  expect(easedShare(SHARE_NONE / 10, true, 7, 0)).toBe(SHARE_NONE / 10);
});

test("the dead zone under the sights: whole at no share, the table's scale of itself at the whole share, a straight line between", () => {
  expect(deadZoneShare(0.45, 0)).toBe(1);
  expect(deadZoneShare(0.45, 1)).toBe(0.45);
  expect(deadZoneShare(0.45, 0.5)).toBeCloseTo(0.725, 15);
  expect(deadZoneShare(1, 0.7)).toBe(1);
  expect(deadZoneShare(0, 1)).toBe(0);
});

test("the cursor's ray: the resting angle at the screen's middle, half the lens flatter at its top and steeper at its bottom, flatter to the sides", () => {
  const rest = 0.6;
  const [sin, cos] = [Math.sin(rest), Math.cos(rest)];
  const half = Math.atan(TAN_HALF);
  expect(rayPitch(sin, cos, 0, 0, TAN_HALF, ASPECT)).toBeCloseTo(rest, 15);
  expect(rayPitch(sin, cos, 0, 1, TAN_HALF, ASPECT)).toBeCloseTo(rest - half, 14);
  expect(rayPitch(sin, cos, 0, -1, TAN_HALF, ASPECT)).toBeCloseTo(rest + half, 14);
  expect(rayPitch(sin, cos, 0, 0.5, TAN_HALF, ASPECT)).toBeCloseTo(rest - Math.atan(TAN_HALF / 2), 14);
  // To a side the ray leans away from the view's middle line, so it meets the ground further off: flatter, and the
  // same to the left as to the right.
  const side = rayPitch(sin, cos, 1, 0, TAN_HALF, ASPECT);
  expect(side).toBeCloseTo(Math.atan2(sin, Math.hypot(cos, TAN_HALF * ASPECT)), 15);
  expect(side).toBeLessThan(rest);
  expect(rayPitch(sin, cos, -1, 0, TAN_HALF, ASPECT)).toBe(side);
  // A view nearly level with a wide lens: the ray through its top points above level, and the angle is under 0.
  const wide = Math.tan(0.6);
  expect(rayPitch(Math.sin(0.2), Math.cos(0.2), 0, 1, wide, ASPECT)).toBeCloseTo(0.2 - 0.6, 14);
  // The ray is the one through that place of the screen: the point it gives is seen there by the same view.
  for (const [x, y] of [[0.3, 0.8], [-0.9, -0.4], [1, 1]] as const) {
    const point = placed(10, x * 10 * TAN_HALF * ASPECT, y * 10 * TAN_HALF, 0, -1, rest);
    expect(rayPitch(sin, cos, x, y, TAN_HALF, ASPECT)).toBeCloseTo(Math.atan2(-point[1], Math.hypot(point[0], point[2])), 14);
  }
});

// Why the sights camera reads no height of his gun (the advisor agent's ruling of 2026-12-02, P1). His sandbox meets
// the cursor's ray with a level plane at his gun's height and flattens toward that point. Seen from the camera, a
// point on a ray lies along the ray whatever the plane it was met on: the angle below level to the point is the
// ray's own, at the ground and at 1.36 m alike. So the angle is taken from the ray, and no plane is built.
test("the angle to the point where the cursor's ray meets a level plane is the ray's own angle, whatever the plane's height", () => {
  const rest = 0.6;
  const [sin, cos] = [Math.sin(rest), Math.cos(rest)];
  // The camera 24.5 m above his feet, somewhere over the map, looking askew.
  const camera = [-7, 24.5, 12] as const;
  const [headX, headZ] = [Math.SQRT1_2, -Math.SQRT1_2];
  for (const [x, y] of [[0, 0], [0.3, 0.8], [-0.9, -0.4], [1, 1], [-1, 0.2]] as const) {
    const ray = placed(1, x * TAN_HALF * ASPECT, y * TAN_HALF, headX, headZ, rest);
    const wanted = rayPitch(sin, cos, x, y, TAN_HALF, ASPECT);
    const angles = [0, 1.36].map((height) => {
      // Where the ray comes down to that height, and the angle below level from the camera to that point.
      const along = (height - camera[1]) / ray[1];
      const point = [camera[0] + ray[0] * along, height, camera[2] + ray[2] * along] as const;
      expect(along).toBeGreaterThan(0);
      return Math.atan2(camera[1] - point[1], Math.hypot(point[0] - camera[0], point[2] - camera[2]));
    });
    for (const angle of angles) expect(Math.abs(angle - wanted)).toBeLessThan(1e-12);
  }
});

test("the flatten: toward the cursor's ray by the share, never steeper than rest, never flatter than the floor unless rest is", () => {
  const [rest, floor] = [0.9, 0.6];
  // No share: the resting angle, exactly, whatever the ray.
  expect(flattened(rest, 0.1, floor, 0)).toBe(rest);
  // A ray between the floor and rest: all the way at the whole share, half way at half.
  expect(flattened(rest, 0.7, floor, 1)).toBeCloseTo(0.7, 15);
  expect(flattened(rest, 0.7, floor, 0.5)).toBeCloseTo(0.8, 15);
  // A ray flatter than the floor, or above level: the floor holds.
  expect(flattened(rest, 0.2, floor, 1)).toBeCloseTo(floor, 15);
  expect(flattened(rest, -0.4, floor, 1)).toBeCloseTo(floor, 15);
  // A ray steeper than rest (the cursor in the screen's lower half): nothing steepens.
  expect(flattened(rest, 1.2, floor, 1)).toBe(rest);
  // A resting view flatter than the floor already stays as it is.
  expect(flattened(0.4, 0.1, floor, 1)).toBe(0.4);
  expect(flattened(floor, 0.1, floor, 1)).toBe(floor);
});

test("a point is on screen when it lies in front of the camera and inside the margin of the half screen, each way by its own measure", () => {
  // Three views: toward -z, toward +x, and askew; each tipped 0.6 below level.
  for (const [headX, headZ] of [[0, -1], [1, 0], [Math.SQRT1_2, -Math.SQRT1_2]] as const) {
    const edgeSide = 20 * TAN_HALF * ASPECT;
    const edgeUp = 20 * TAN_HALF;
    const at = (side: number, up: number, margin: number): boolean => seen(placed(20, side, up, headX, headZ, 0.6), headX, headZ, 0.6, margin);
    // The middle is inside the smallest margin, the screen's four edges are inside the whole screen and a hair past
    // is not.
    expect(at(0, 0, 1e-9)).toBe(true);
    for (const sign of [1, -1]) {
      expect(at(sign * edgeSide * 0.999, 0, 1)).toBe(true);
      expect(at(sign * edgeSide * 1.001, 0, 1)).toBe(false);
      expect(at(0, sign * edgeUp * 0.999, 1)).toBe(true);
      expect(at(0, sign * edgeUp * 1.001, 1)).toBe(false);
      // The margin is a share of each half: 0.92 of the width one way, 0.92 of the height the other.
      expect(at(sign * edgeSide * 0.919, 0, 0.92)).toBe(true);
      expect(at(sign * edgeSide * 0.921, 0, 0.92)).toBe(false);
      expect(at(0, sign * edgeUp * 0.919, 0.92)).toBe(true);
      expect(at(0, sign * edgeUp * 0.921, 0.92)).toBe(false);
      // The width's measure is not the height's: a point as far to the side as the screen is high is still inside.
      expect(at(sign * edgeUp * 1.5, 0, 1)).toBe(true);
      expect(at(0, sign * edgeUp * 1.5, 1)).toBe(false);
    }
    // A margin of nothing keeps nothing that is off the very middle.
    expect(at(edgeSide * 0.001, 0, 0)).toBe(false);
    expect(at(0, edgeUp * 0.001, 0)).toBe(false);
    // Behind the camera, or level with it: never on screen, though its place would project inside.
    expect(seen(placed(-20, 0, 0, headX, headZ, 0.6), headX, headZ, 0.6, 1)).toBe(false);
    expect(seen(placed(0, 0, 0, headX, headZ, 0.6), headX, headZ, 0.6, 1)).toBe(false);
  }
});

// A soldier 1.8 m tall whose feet lie 24 m under the camera and 30 m ahead of it along the ground, in a view toward
// -z. From the camera his feet lie atan2(24, 30) below level and his head atan2(22.2, 30).
const FEET: readonly [number, number, number] = [0, -24, -30];
const BODY = 1.8;
const TO_FEET = Math.atan2(24, 30);
const TO_HEAD = Math.atan2(22.2, 30);
const part = (rest: number, tipped: number, slideX: number, slideZ: number, margin: number, feet = FEET): number =>
  partKept(feet[0], feet[1], feet[2], BODY, 0, -1, rest, tipped, slideX, slideZ, TAN_HALF, ASPECT, margin);

test("the tip goes as far as his feet stay inside the margin: the whole when they do, else the largest part, to the search's step", () => {
  const rest = TO_FEET - 0.01;
  // A point leaves the screen's bottom when the view is flatter than the point by the margin's angle.
  const held = (margin: number): number => TO_FEET - Math.atan(margin * TAN_HALF);
  // A small tip keeps him whole.
  expect(part(rest, held(0.92) + 0.001, 0, 0, 0.92)).toBe(1);
  // A tip to twice as far as the margin allows: half of it, found from below and within one step of the search.
  for (const margin of [0.92, 1, 0.5]) {
    const tipped = rest - 2 * (rest - held(margin));
    const found = part(rest, tipped, 0, 0, margin);
    expect(found).toBeLessThanOrEqual(0.5);
    expect(found).toBeGreaterThan(0.5 - STEP);
    // What the search gives is one of its own steps.
    expect(Number.isInteger(found / STEP)).toBe(true);
  }
  // No tip at all is the whole of it.
  expect(part(rest, rest, 0, 0, 0.92)).toBe(1);
});

test("the slide goes as far as he stays inside the margin: his head, the nearer of the two, at a side and at the top", () => {
  // The view looks straight at his feet. A slide to the right moves him left on the screen, each point of him by the
  // slide over the half screen's width at that point's depth. His head is nearer the camera than his feet, so the
  // screen is narrower there and his head reaches the margin first.
  const depth = Math.hypot(24, 30);
  const headDepth = 30 * Math.cos(TO_FEET) + 22.2 * Math.sin(TO_FEET);
  expect(headDepth).toBeLessThan(depth);
  const halfWidth = depth * TAN_HALF * ASPECT;
  expect(part(TO_FEET, TO_FEET, 0.5 * halfWidth, 0, 0.92)).toBe(1);
  for (const sign of [1, -1]) {
    // A slide of twice what his feet could take: half of it for his feet, and less by the two depths for his head.
    const found = part(TO_FEET, TO_FEET, sign * 2 * 0.92 * halfWidth, 0, 0.92);
    const wanted = (0.5 * headDepth) / depth;
    expect(found).toBeLessThanOrEqual(wanted);
    expect(found).toBeGreaterThan(wanted - STEP);
  }
  // A slide back, toward the viewer, lifts him up the screen, and his head leaves first: at the part found his head
  // is inside and his feet too; one step of the search further his head is out while his feet are still in.
  const back = 40;
  const found = part(TO_FEET, TO_FEET, 0, back, 0.92);
  expect(found).toBeGreaterThan(0);
  expect(found).toBeLessThan(1);
  const feetAt = (share: number): boolean => seen([0, -24, -30 - back * share], 0, -1, TO_FEET, 0.92);
  const headAt = (share: number): boolean => seen([0, -24 + BODY, -30 - back * share], 0, -1, TO_FEET, 0.92);
  expect([feetAt(found), headAt(found)]).toEqual([true, true]);
  expect([feetAt(found + STEP), headAt(found + STEP)]).toEqual([true, false]);
});

test("at the margin's two ends, and from a resting view that has lost him already, the part is none or the whole and every number is a number", () => {
  const rest = TO_FEET - 0.01;
  const tipped = rest - 0.3;
  // A margin of nothing keeps only a point at the very middle, and he is two points: no part of anything.
  expect(part(rest, tipped, 0, 0, 0)).toBe(0);
  expect(part(rest, rest, 3, 0, 0)).toBe(0);
  // The whole screen: further than 0.92 of it, and still from below.
  const edge = (rest - (TO_FEET - Math.atan(TAN_HALF))) / (rest - tipped);
  const whole = part(rest, tipped, 0, 0, 1);
  expect(whole).toBeLessThanOrEqual(edge);
  expect(whole).toBeGreaterThan(edge - STEP);
  expect(whole).toBeGreaterThan(part(rest, tipped, 0, 0, 0.92));
  // A resting view that has him outside the margin already (the camera's own push may put him there): no tip and
  // no slide away from him is taken, and a view that looks past his head has lost him whatever comes.
  const lostAtRest = TO_HEAD - Math.atan(0.92 * TAN_HALF) - 0.02;
  expect(seen([0, -24, -30], 0, -1, lostAtRest, 0.92)).toBe(false);
  expect(part(lostAtRest, lostAtRest - 0.2, 0, 0, 0.92)).toBe(0);
  expect(part(lostAtRest, lostAtRest, 0, -5, 0.92)).toBe(0);
  // A soldier behind the camera, and one at its very place: none, and a number.
  for (const feet of [[0, -24, 30], [0, 0, 0]] as const) {
    const found = part(rest, tipped, 2, 2, 0.92, feet);
    expect(found).toBe(0);
  }
  // Numbers that are none give no part, never a part that is no number.
  expect(part(Number.NaN, tipped, 0, 0, 0.92)).toBe(0);
  expect(part(rest, tipped, Number.NaN, 0, 0.92)).toBe(0);
});
