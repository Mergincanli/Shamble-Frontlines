// The viewer's money as the page lists it: each move of the last steps, signed, by the bridge spec's own money set
// (bridge.spec.ts, `moved`): in the silo's pay, runs, the buyer's share and a repair bot's share; out a harvester or a
// bot bought. The team's notes and the events the scene does not show are not his money.
import { EVENT } from "./codes.ts";
import type { EventSeen } from "./view.ts";
import { moveWords } from "./words.ts";

/** How many moves the page lists, the newest last. */
export const MOVES_SHOWN = 8;

/** One move of the viewer's money: its event's code, and its credits signed (in above 0, out below). */
export interface Move {
  readonly kind: number;
  readonly credits: number;
}

const IN: readonly number[] = [EVENT.SILO, EVENT.RUN, EVENT.BUYER_SHARE, EVENT.REPAIR_SHARE];
const OUT: readonly number[] = [EVENT.PAID_HARVESTER, EVENT.PAID_BOT];

/** The moves of the viewer's money among a view's events, in their order. */
export function movesOf(events: readonly EventSeen[]): Move[] {
  return events.flatMap(({ kind, credits }) => (IN.includes(kind) ? [{ kind, credits }] : OUT.includes(kind) ? [{ kind, credits: -credits }] : []));
}

/** The list with the new moves after it, keeping the last `MOVES_SHOWN`. */
export function keepLast(log: readonly Move[], moves: readonly Move[]): Move[] {
  return [...log, ...moves].slice(-MOVES_SHOWN);
}

/** A move as one line of the list: "+500 credits, a harvester's run". */
export function moveLine(move: Move): string {
  return `${move.credits < 0 ? "-" : "+"}${Math.abs(move.credits)} credits, ${moveWords(move.kind)}`;
}
