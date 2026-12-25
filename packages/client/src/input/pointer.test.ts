import { expect, test } from "vitest";
import { MIDDLE_BUTTON, MIDDLE_HELD, PointerInput } from "./pointer.ts";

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

// The camera's turn (his TURN-NOW (a) of 2026-11-30): the middle button held after a press on the picture sums the
// cursor's sideways travel, as his Testlines sandbox does; the page takes the sum once a frame.
test("a middle press on the picture starts a turn: the sideways travel is summed until the button is let go, and taking it empties it", () => {
  const pointer = new PointerInput();
  pointer.moved(100, 50);
  expect([pointer.turning, pointer.takeTurn()]).toEqual([false, 0]);
  pointer.pressed(MIDDLE_BUTTON, MIDDLE_HELD, 100, 50);
  expect(pointer.turning).toBe(true);
  pointer.moved(130, 90, MIDDLE_HELD);
  pointer.moved(125.5, 10, MIDDLE_HELD);
  // 30 to the right, then 4.5 back: up and down count for nothing.
  expect(pointer.takeTurn()).toBe(25.5);
  expect(pointer.takeTurn()).toBe(0);
  // The cursor's place follows the pointer all the while: the aim and the look-ahead go on.
  expect([pointer.x(1280), pointer.y(720)]).toEqual([125.5, 10]);
  pointer.moved(100.5, 10, MIDDLE_HELD);
  pointer.released(0);
  expect([pointer.turning, pointer.takeTurn()]).toEqual([false, -25]);
  // After the release nothing is summed, whatever the pointer does.
  pointer.moved(500, 10);
  pointer.moved(900, 10, 0);
  expect(pointer.takeTurn()).toBe(0);
});

test("only a middle press on the picture turns: a middle button that went down elsewhere, and every other button, sum nothing", () => {
  const pointer = new PointerInput();
  pointer.moved(10, 10);
  // The middle button is held, and no press of it was seen on the picture (it went down over the panel).
  pointer.moved(300, 10, MIDDLE_HELD);
  expect([pointer.turning, pointer.takeTurn()]).toEqual([false, 0]);
  // The left and the right button, pressed on the picture and dragged.
  for (const [button, held] of [[0, 1], [2, 2]] as const) {
    pointer.pressed(button, held, 300, 10);
    pointer.moved(400, 10, held);
    expect([pointer.turning, pointer.takeTurn()], String(button)).toEqual([false, 0]);
  }
  // A press that names the middle button without it being held is no press of it.
  pointer.pressed(MIDDLE_BUTTON, 1, 400, 10);
  expect(pointer.turning).toBe(false);
});

test("a second button changes nothing; a release that arrives as a move, a lost focus and a cancelled pointer each end the turn", () => {
  const pointer = new PointerInput();
  pointer.pressed(MIDDLE_BUTTON, MIDDLE_HELD, 200, 100);
  // The left button goes down and up while the middle one stays held: both arrive as moves.
  pointer.moved(210, 100, MIDDLE_HELD | 1);
  pointer.released(MIDDLE_HELD);
  pointer.moved(220, 100, MIDDLE_HELD);
  expect([pointer.turning, pointer.takeTurn()]).toEqual([true, 20]);
  // The middle button let go while the left one is held: the move says so, and it counts as no travel.
  pointer.moved(260, 100, MIDDLE_HELD | 1);
  pointer.moved(300, 100, 1);
  expect([pointer.turning, pointer.takeTurn()]).toEqual([false, 40]);
  pointer.moved(340, 100, 1);
  expect(pointer.takeTurn()).toBe(0);
  for (const end of [() => pointer.letGo(), () => pointer.released(0)]) {
    pointer.pressed(MIDDLE_BUTTON, MIDDLE_HELD, 0, 0);
    pointer.moved(5, 0, MIDDLE_HELD);
    end();
    expect(pointer.turning).toBe(false);
    pointer.moved(50, 0, MIDDLE_HELD);
    expect(pointer.takeTurn()).toBe(5);
  }
});

test("a turn takes no place that is no number: neither as its start nor as travel", () => {
  const pointer = new PointerInput();
  pointer.pressed(MIDDLE_BUTTON, MIDDLE_HELD, Number.NaN, 5);
  expect([pointer.turning, pointer.seen]).toEqual([false, false]);
  pointer.pressed(MIDDLE_BUTTON, MIDDLE_HELD, 10, 5);
  pointer.moved(Number.POSITIVE_INFINITY, 5, MIDDLE_HELD);
  pointer.moved(Number.NaN, Number.NaN, MIDDLE_HELD);
  pointer.moved(14, 5, MIDDLE_HELD);
  expect([pointer.turning, pointer.takeTurn(), pointer.x(100)]).toEqual([true, 4, 14]);
});
