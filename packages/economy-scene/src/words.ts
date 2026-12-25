// The economy scene's words for the rules' codes: where the viewer stands, why the rules refused him, and what moved
// his money. Plain words only; the page sets them as text.
import { EVENT, PLACE, REFUSED } from "./codes.ts";

const PLACE_NAMES: Readonly<Record<number, string>> = {
  [PLACE.YARD]: "the yard",
  [PLACE.TERMINAL]: "the buy terminal",
  [PLACE.STATION]: "the harvesters' station",
  [PLACE.CORE_0]: "building 1's core",
  [PLACE.CORE_1]: "building 2's core",
  [PLACE.CORE_2]: "building 3's core",
};

const REFUSAL_WORDS: Readonly<Record<number, string>> = {
  [REFUSED.NONE]: "",
  [REFUSED.NO_MONEY]: "Refused: not enough credits.",
  [REFUSED.WRONG_ZONE]: "Refused: a buy needs the buy terminal.",
  [REFUSED.NO_FREE_SPOT]: "Refused: the map has no spot left for a harvester.",
  [REFUSED.BUILDING_FULL]: "Refused: this core holds the most repair bots already.",
};

const MOVE_WORDS: Readonly<Record<number, string>> = {
  [EVENT.SILO]: "the silo's pay",
  [EVENT.RUN]: "a harvester's run",
  [EVENT.BUYER_SHARE]: "the buyer's share of a run",
  [EVENT.REPAIR_SHARE]: "a repair bot's share",
  [EVENT.PAID_HARVESTER]: "a harvester bought",
  [EVENT.PAID_BOT]: "a repair bot bought",
};

/** Where the viewer stands, in words, by its `PLACE` code. */
export function placeName(place: number): string {
  return PLACE_NAMES[place] ?? "nowhere the scene names";
}

/** Why the rules refused the viewer, in words, by its `REFUSED` code: nothing when they did not. */
export function refusalWords(code: number): string {
  return REFUSAL_WORDS[code] ?? "Refused by the rules.";
}

/** What moved the viewer's money, in words, by its `EVENT` code: nothing for an event that is not his money. */
export function moveWords(kind: number): string {
  return MOVE_WORDS[kind] ?? "";
}
