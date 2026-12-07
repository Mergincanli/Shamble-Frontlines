// Where his menu stands (menu.ts, `menuPlace`), in Node: the editor's tests have no DOM, so the menu's events are the
// browser specs' (tool.spec.ts). Its corner is at the pointer, on the side of the pointer it fits, as the system's
// menus open; at each edge and corner of the window it opens back across the pointer, and it never leaves the window by
// less than 4 pixels while the window can hold it.
import { describe, expect, test } from "vitest";
import { menuPlace } from "./menu.ts";

const [WIDE, HIGH, BOX_W, BOX_H] = [1000, 800, 220, 60];

describe("his menu's place: at the pointer, opened back across it at an edge, inside the window", () => {
  test("in the open its corner is the pointer; at each edge and corner it opens back across the pointer", () => {
    for (const [x, y, place] of [
      [300, 200, [300, 200]],
      [900, 200, [680, 200]],
      [300, 780, [300, 720]],
      [900, 780, [680, 720]],
      [0, 0, [4, 4]],
      [1000, 800, [776, 736]],
      // Exactly room for it, its margin kept: it opens at the pointer; a pixel less, back across it.
      [776, 736, [776, 736]],
      [777, 737, [557, 677]],
    ] as const) {
      expect(menuPlace(x, y, BOX_W, BOX_H, WIDE, HIGH), `${x}, ${y}`).toEqual(place);
    }
  });

  test("anywhere the pointer is, on the window or past it, the box stays inside, 4 pixels from each edge; a window smaller than it holds it at 4, 4", () => {
    for (let x = -50; x <= WIDE + 50; x += 7) {
      for (let y = -50; y <= HIGH + 50; y += 7) {
        const [left, top] = menuPlace(x, y, BOX_W, BOX_H, WIDE, HIGH);
        expect(left >= 4 && left + BOX_W <= WIDE - 4 && top >= 4 && top + BOX_H <= HIGH - 4, `${x}, ${y}: ${left}, ${top}`).toBe(true);
      }
    }
    expect(menuPlace(50, 50, BOX_W, BOX_H, 150, 40)).toEqual([4, 4]);
  });
});
