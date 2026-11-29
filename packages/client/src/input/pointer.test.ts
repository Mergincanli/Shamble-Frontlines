import { expect, test } from "vitest";
import { PointerInput } from "./pointer.ts";

test("the cursor rests at the canvas's middle until the pointer has moved, then is where the pointer last was", () => {
  const pointer = new PointerInput();
  expect([pointer.seen, pointer.x(1280), pointer.y(720)]).toEqual([false, 640, 360]);
  pointer.moved(100.5, 20);
  expect([pointer.seen, pointer.x(1280), pointer.y(720)]).toEqual([true, 100.5, 20]);
  // The canvas's size no longer matters, and a place outside the window is a place (the pointer was dragged out).
  pointer.moved(-5, 4000);
  expect([pointer.x(10), pointer.y(10)]).toEqual([-5, 4000]);
});

test("a place that is no number is not taken", () => {
  const pointer = new PointerInput();
  pointer.moved(Number.NaN, 5);
  pointer.moved(5, Number.POSITIVE_INFINITY);
  expect([pointer.seen, pointer.x(200), pointer.y(100)]).toEqual([false, 100, 50]);
  pointer.moved(7, 8);
  pointer.moved(Number.NaN, Number.NaN);
  expect([pointer.x(200), pointer.y(100)]).toEqual([7, 8]);
});
