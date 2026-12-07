import { expect, test } from "vitest";
import { HOLD_CODE, holdKey } from "./controls.ts";

const key = (type: string, code: string, repeat = false) => Object.assign(new Event(type), { code, repeat });

test("E down sends the hold on once, its repeats nothing, E up sends it off; other keys send nothing", () => {
  const target = new EventTarget();
  const sent: boolean[] = [];
  holdKey(target, (on) => sent.push(on));
  target.dispatchEvent(key("keydown", "KeyQ"));
  target.dispatchEvent(key("keydown", HOLD_CODE));
  target.dispatchEvent(key("keydown", HOLD_CODE, true));
  target.dispatchEvent(key("keydown", HOLD_CODE));
  target.dispatchEvent(key("keyup", "KeyQ"));
  expect(sent).toEqual([true]);
  target.dispatchEvent(key("keyup", HOLD_CODE));
  target.dispatchEvent(key("keyup", HOLD_CODE));
  expect(sent).toEqual([true, false]);
});

test("the window losing focus lets the key go, once; after the detach nothing is sent", () => {
  const target = new EventTarget();
  const sent: boolean[] = [];
  const detach = holdKey(target, (on) => sent.push(on));
  target.dispatchEvent(new Event("blur"));
  target.dispatchEvent(key("keydown", HOLD_CODE));
  target.dispatchEvent(new Event("blur"));
  expect(sent).toEqual([true, false]);
  // The key's own release afterwards sends nothing more: it was let go already.
  target.dispatchEvent(key("keyup", HOLD_CODE));
  expect(sent).toEqual([true, false]);
  detach();
  target.dispatchEvent(key("keydown", HOLD_CODE));
  target.dispatchEvent(new Event("blur"));
  expect(sent).toEqual([true, false]);
});
