import { expect, test } from "vitest";
import followText from "../../../../content/camera/follow.json?raw";
import { degreesBelow, framing, GAME_CAMERA, PICTURE, pixelsPerMetre, project, unitFraming } from "./camera.ts";

// The look page's camera: the game's follow camera, copied, and the framing LOOK_V2 §10 counts on it.

test("the page's camera is the game's follow camera at its default, field for field (content/camera/follow.json)", () => {
  const follow = JSON.parse(followText) as Record<string, unknown>;
  const fields = Object.entries(GAME_CAMERA);
  expect(fields.length).toBe(5);
  for (const [field, value] of fields) expect(value, field).toBe(follow[field]);
});

test("it frames as LOOK_V2 §10 counts: 30.7° at rest, 33.9° to the 1.2 m point, 113.6 px a metre and 168.7 px for 1.80 m", () => {
  const view = framing();
  expect(degreesBelow(view.eye, view.target)).toBeCloseTo(30.7, 1);
  expect(degreesBelow(view.eye, [0, 1.2, 0])).toBeCloseTo(33.9, 1);
  expect(pixelsPerMetre(view, [0, 1.2, 0], PICTURE.height)).toBeCloseTo(113.6, 1);
  const feet = project(view, [0, 0, 0], PICTURE.height);
  const head = project(view, [0, 1.8, 0], PICTURE.height);
  expect(head.y - feet.y).toBeCloseTo(168.7, 1);
  expect(feet.x).toBe(0);
});

test("the page aims the same camera at the unit: the unit's angle and scale stay the game's, it only sits mid-picture", () => {
  const game = framing();
  const page = unitFraming();
  expect(page.eye).toEqual(game.eye);
  expect(page.fovDeg).toBe(game.fovDeg);
  expect(degreesBelow(page.eye, [0, 1.2, 0])).toBeCloseTo(degreesBelow(game.eye, [0, 1.2, 0]), 6);
  expect(Math.abs(pixelsPerMetre(page, [0, 1.2, 0], PICTURE.height) - 113.6)).toBeLessThan(0.5);
  const height = project(page, [0, 1.8, 0], PICTURE.height).y - project(page, [0, 0, 0], PICTURE.height).y;
  expect(Math.abs(height - 168.7)).toBeLessThan(1);
  expect(Math.abs(project(page, [0, 1.2, 0], PICTURE.height).y)).toBeLessThan(0.001);
});
