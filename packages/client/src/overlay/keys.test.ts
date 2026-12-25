import { expect, test } from "vitest";
import { DarkGate, FLASH_MS, KeyLights } from "./keys.ts";

test("a box is lit while the echo holds its button, and for a moment after an echoed press", () => {
  const lights = new KeyLights();
  expect(lights.lit(0, 0)).toBe(0);
  // Held in the echo: lit as long as it is held, and dark at once when it is not.
  expect(lights.lit(0b101, 1000)).toBe(0b101);
  expect(lights.lit(0, 1001)).toBe(0);
  // A tap: the echo shows a press of buttons 1 and 15, and nothing held.
  lights.pressed(0x8002, 2000);
  expect(lights.lit(0, 2000)).toBe(0x8002);
  expect(lights.lit(0, 2000 + FLASH_MS - 1)).toBe(0x8002);
  expect(lights.lit(0, 2000 + FLASH_MS)).toBe(0);
  // A second press before the light ends keeps it lit from then; other buttons are not touched.
  lights.pressed(0b10, 3000);
  lights.pressed(0b10, 3100);
  lights.pressed(0, 3200);
  expect(lights.lit(0b1, 3100 + FLASH_MS - 1)).toBe(0b11);
  expect(lights.lit(0b1, 3100 + FLASH_MS)).toBe(0b1);
});

// His RESUME-FLASH (b), in netcode-architect's form (the advisor agent's P4): dark from the hide until the first block
// of a tick after the return. A block that was on its way when the tab hid is the newest one at the return, and it
// still echoes the keys as held: it must not light the diagram again.
test("the diagram is dark from the hide until a tick after the return, and a block on its way at the hide lights nothing", () => {
  const gate = new DarkGate();
  expect([gate.dark(0), gate.dark(500)]).toEqual([false, false]);
  // Shown and never hidden: a return that follows no hide darkens nothing.
  gate.show(500);
  expect(gate.dark(500)).toBe(false);
  gate.hide();
  // While hidden, whatever arrives: dark. The block on its way arrives as tick 501.
  expect([gate.dark(500), gate.dark(501), gate.dark(9000)]).toEqual([true, true, true]);
  gate.hide();
  // The return, with that late block the newest: still dark for it, and lit again from the next tick.
  gate.show(501);
  expect([gate.dark(501), gate.dark(501)]).toEqual([true, true]);
  expect(gate.dark(502)).toBe(false);
  expect([gate.dark(501), gate.dark(502), gate.dark(600)]).toEqual([false, false, false]);
  // A second pause is its own.
  gate.hide();
  gate.show(700);
  expect([gate.dark(700), gate.dark(701)]).toEqual([true, false]);
});

test("a cleared set of lights holds no flash: only the keys the echo holds stay lit", () => {
  const lights = new KeyLights();
  lights.pressed(0b0101, 1000);
  expect(lights.lit(0b1000, 1000 + FLASH_MS - 1)).toBe(0b1101);
  lights.clear();
  expect(lights.lit(0b1000, 1001)).toBe(0b1000);
  expect(lights.lit(0, 1001)).toBe(0);
});
