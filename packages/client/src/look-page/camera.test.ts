import { expect, test } from "vitest";
import followText from "../../../../content/camera/follow.json?raw";
import { degreesBelow, framing, GAME_CAMERA, PICTURE, pixelsPerMetre, project } from "./camera.ts";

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
