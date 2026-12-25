import { expect, test } from "vitest";
import { menuOf } from "./buy-menu.ts";
import { PLACE, REFUSED } from "./codes.ts";
import type { SceneView } from "./view.ts";
import { refusalWords } from "./words.ts";

const AT_TERMINAL: SceneView = {
  kind: "view",
  tick: 40,
  wallet: 300,
  place: PLACE.TERMINAL,
  holding: false,
  lastAsk: "none",
  holdProgress: 0,
  nextPrice: 1000,
  mapFull: false,
  refusal: REFUSED.NONE,
  harvesters: [],
  buildings: [],
  events: [],
};

test("the menu is open only at the terminal, with the rules' next price and a note when the map is full", () => {
  expect(menuOf(AT_TERMINAL)).toEqual({ open: true, price: "Next harvester: 1000 credits", full: "", refusal: "" });
  for (const place of Object.values(PLACE).filter((place) => place !== PLACE.TERMINAL)) expect(menuOf({ ...AT_TERMINAL, place }).open).toBe(false);
  expect(menuOf({ ...AT_TERMINAL, nextPrice: 1500, mapFull: true })).toMatchObject({
    price: "Next harvester: 1500 credits",
    full: "The map is full: no spot is left for a bought harvester.",
  });
});

test("the menu never decides for the rules: the wallet changes nothing in it, and a short one is the rules' refusal", () => {
  expect(menuOf({ ...AT_TERMINAL, wallet: 0 })).toEqual(menuOf({ ...AT_TERMINAL, wallet: 1_000_000 }));
  expect(menuOf({ ...AT_TERMINAL, lastAsk: "buy", refusal: REFUSED.NO_MONEY }).refusal).toBe(refusalWords(REFUSED.NO_MONEY));
  expect(menuOf({ ...AT_TERMINAL, lastAsk: "buy", refusal: REFUSED.NONE }).refusal).toBe("");
});

test("the menu shows a buy's refusal only: after a hold's refusal at a core, the terminal shows no refusal words", () => {
  const held = { ...AT_TERMINAL, place: PLACE.CORE_0, lastAsk: "hold" as const, refusal: REFUSED.NO_MONEY };
  expect(menuOf(held)).toMatchObject({ open: false, refusal: "" });
  expect(menuOf({ ...held, place: PLACE.TERMINAL })).toMatchObject({ open: true, refusal: "" });
});
