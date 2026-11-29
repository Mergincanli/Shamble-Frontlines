import { expect, test } from "vitest";
import { STAMINA_FULL, StaminaBar } from "./stamina.ts";

/** A stand-in for the page's meter that counts every write. */
function meter() {
  const writes: string[] = [];
  const state = { value: 0, hidden: false, locked: false };
  const element = {
    get value(): number {
      return state.value;
    },
    set value(value: number) {
      state.value = value;
      writes.push(`value ${value}`);
    },
    get hidden(): boolean {
      return state.hidden;
    },
    set hidden(hidden: boolean) {
      if (hidden !== state.hidden) writes.push(hidden ? "hide" : "show");
      state.hidden = hidden;
    },
    classList: {
      toggle(name: string, on: boolean): void {
        if (name === "locked") state.locked = on;
        writes.push(`${name} ${on}`);
      },
    },
  };
  return { element, state, writes };
}

test("the bar is hidden with no soldier, and with a full bar that is not locked; it shows a bar that is not full, or a locked sprint", () => {
  const { element, state } = meter();
  const bar = new StaminaBar(element);
  expect(state.hidden).toBe(true);
  // No soldier yet: the block's stamina is 0, and nothing is shown.
  bar.show(0, false, false);
  expect(state.hidden).toBe(true);
  bar.show(STAMINA_FULL, false, true);
  expect(state.hidden).toBe(true);
  bar.show(200, false, true);
  expect([state.hidden, state.value, state.locked]).toEqual([false, 200, false]);
  // Run dry: the sprint is locked, and stays shown as locked while the bar comes back.
  bar.show(0, true, true);
  expect([state.hidden, state.value, state.locked]).toEqual([false, 0, true]);
  bar.show(120, true, true);
  expect([state.hidden, state.value, state.locked]).toEqual([false, 120, true]);
  // A full bar that is still locked is shown; the lock gone and the bar full, it hides.
  bar.show(STAMINA_FULL, true, true);
  expect(state.hidden).toBe(false);
  bar.show(STAMINA_FULL, false, true);
  expect([state.hidden, state.locked]).toEqual([true, false]);
  // The soldier gone: hidden, whatever the numbers say.
  bar.show(100, false, false);
  expect(state.hidden).toBe(true);
});

test("the element is touched only when something changed, and its value is a number", () => {
  const { element, writes } = meter();
  const bar = new StaminaBar(element);
  // Made hidden: there is no soldier yet.
  expect(writes).toEqual(["hide"]);
  writes.length = 0;
  bar.show(200, false, true);
  expect(writes).toEqual(["value 200", "show"]);
  writes.length = 0;
  for (let frame = 0; frame < 1000; frame += 1) bar.show(200, false, true);
  expect(writes).toEqual([]);
  bar.show(199, false, true);
  expect(writes).toEqual(["value 199"]);
  writes.length = 0;
  bar.show(199, true, true);
  expect(writes).toEqual(["locked true"]);
  expect(STAMINA_FULL).toBe(255);
});
