import { expect, test } from "vitest";
import { EVENT, PLACE, REFUSED } from "./codes.ts";
import { moveWords, placeName, refusalWords } from "./words.ts";

test("each place, refusal and money move the bridge names has words of its own; anything else says so plainly", () => {
  const places = Object.values(PLACE).map(placeName);
  expect(new Set([...places, placeName(200)]).size).toBe(places.length + 1);
  expect(placeName(PLACE.TERMINAL)).toBe("the buy terminal");
  expect(placeName(200)).toBe("nowhere the scene names");
  expect(refusalWords(REFUSED.NONE)).toBe("");
  const refusals = [REFUSED.NO_MONEY, REFUSED.WRONG_ZONE, REFUSED.NO_FREE_SPOT, REFUSED.BUILDING_FULL].map(refusalWords);
  expect(new Set(refusals).size).toBe(4);
  expect(refusals.every((words) => words.startsWith("Refused: "))).toBe(true);
  expect([refusalWords(REFUSED.OTHER), refusalWords(9)]).toEqual(["Refused by the rules.", "Refused by the rules."]);
  const money = [EVENT.SILO, EVENT.RUN, EVENT.BUYER_SHARE, EVENT.REPAIR_SHARE, EVENT.PAID_HARVESTER, EVENT.PAID_BOT].map(moveWords);
  expect(new Set(money).size).toBe(6);
  expect(money).not.toContain("");
  for (const kind of [EVENT.OTHER, EVENT.RUN_PAID, EVENT.HARVESTER_BOUGHT, EVENT.REFUSED, EVENT.BOT_BUILT]) expect(moveWords(kind)).toBe("");
});
