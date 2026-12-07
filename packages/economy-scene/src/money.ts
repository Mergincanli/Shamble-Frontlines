// The viewer's money as the page lists it: each move of the last steps, signed, by the bridge spec's own money set
// (bridge.spec.ts, `moved`): in the silo's pay, runs, the buyer's share and a repair bot's share; out a harvester or a
// bot bought. A move of one kind after another of that kind joins its line, so a repair's many small shares are one
// line and the list keeps the bot's purchase in sight. The team's notes and the events the scene does not show are not
// his money.
import { EVENT } from "./codes.ts";
import type { EventSeen } from "./view.ts";
import { moveWords } from "./words.ts";

/** How many lines the page lists, the newest last. */
export const MOVES_SHOWN = 8;

/** One line of the viewer's money: its event's code, its credits signed (in above 0, out below), the moves it counts. */
export interface Move {
  readonly kind: number;
  readonly credits: number;
  readonly times: number;
}

const IN: readonly number[] = [EVENT.SILO, EVENT.RUN, EVENT.BUYER_SHARE, EVENT.REPAIR_SHARE];
const OUT: readonly number[] = [EVENT.PAID_HARVESTER, EVENT.PAID_BOT];

/** The moves of the viewer's money among a view's events, in their order, one move each. */
export function movesOf(events: readonly EventSeen[]): Move[] {
  return events.flatMap(({ kind, credits }) => (IN.includes(kind) ? [{ kind, credits, times: 1 }] : OUT.includes(kind) ? [{ kind, credits: -credits, times: 1 }] : []));
}

/** The list with the new moves after it, each joining the last line when of its kind, keeping the last `MOVES_SHOWN`. */
export function keepLast(log: readonly Move[], moves: readonly Move[]): Move[] {
  const lines = [...log];
  for (const move of moves) {
    const last = lines.at(-1);
    if (last?.kind === move.kind) lines[lines.length - 1] = { kind: move.kind, credits: last.credits + move.credits, times: last.times + move.times };
    else lines.push(move);
  }
  return lines.slice(-MOVES_SHOWN);
}

/** A line of the list: "+500 credits, a harvester's run", "+1 credit, a repair bot's share", and for a run of moves
 * their total and count, "+27 credits in all, a repair bot's share 27 times". */
export function moveLine(move: Move): string {
  const credits = Math.abs(move.credits);
  const run = move.times > 1;
  return `${move.credits < 0 ? "-" : "+"}${credits} ${credits === 1 ? "credit" : "credits"}${run ? " in all" : ""}, ${moveWords(move.kind)}${run ? ` ${move.times} times` : ""}`;
}
