// The terminal's buy menu, from a view alone: open only where the viewer stands at the terminal, with the rules' next
// price, a note when the map is full, and the rules' refusal of his last buy in words. The menu never decides for the
// rules: its button asks whatever the wallet holds, and a short wallet is the rules' own refusal.
import { PLACE } from "./codes.ts";
import type { SceneView } from "./view.ts";
import { refusalWords } from "./words.ts";

/** What the buy menu shows. */
export interface Menu {
  readonly open: boolean;
  readonly price: string;
  /** The map-full note, or nothing. */
  readonly full: string;
  /** The rules' refusal of the viewer's last buy, in words, or nothing (a hold's refusal is the hold panel's). */
  readonly refusal: string;
}

/** The buy menu for a view. */
export function menuOf(view: SceneView): Menu {
  return {
    open: view.place === PLACE.TERMINAL,
    price: `Next harvester: ${view.nextPrice} credits`,
    full: view.mapFull ? "The map is full: no spot is left for a bought harvester." : "",
    refusal: view.lastAsk === "buy" ? refusalWords(view.refusal) : "",
  };
}
