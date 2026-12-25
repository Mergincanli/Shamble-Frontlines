import { expect, test } from "vitest";
import { EVENT } from "./codes.ts";
import { keepLast, type Move, moveLine, movesOf, MOVES_SHOWN } from "./money.ts";

test("the viewer's money moves, signed, by the bridge spec's money set: the team's notes and the refusal are not money", () => {
  const events = [
    { kind: EVENT.SILO, credits: 5 },
    { kind: EVENT.RUN_PAID, credits: 500 },
    { kind: EVENT.RUN, credits: 500 },
    { kind: EVENT.BUYER_SHARE, credits: 50 },
    { kind: EVENT.PAID_HARVESTER, credits: 1000 },
    { kind: EVENT.HARVESTER_BOUGHT, credits: 1000 },
    { kind: EVENT.REPAIR_SHARE, credits: 3 },
    { kind: EVENT.PAID_BOT, credits: 300 },
    { kind: EVENT.BOT_BUILT, credits: 300 },
    { kind: EVENT.REFUSED, credits: 0 },
  ];
  const moves = movesOf(events);
  expect(moves).toEqual([
    { kind: EVENT.SILO, credits: 5, times: 1 },
    { kind: EVENT.RUN, credits: 500, times: 1 },
    { kind: EVENT.BUYER_SHARE, credits: 50, times: 1 },
    { kind: EVENT.PAID_HARVESTER, credits: -1000, times: 1 },
    { kind: EVENT.REPAIR_SHARE, credits: 3, times: 1 },
    { kind: EVENT.PAID_BOT, credits: -300, times: 1 },
  ]);
  // Their sum is what the bridge spec's `moved` adds up: the wallet's change.
  expect(moves.reduce((sum, move) => sum + move.credits, 0)).toBe(5 + 500 + 50 - 1000 + 3 - 300);
});

/** One move of `kind` and `credits`, as `movesOf` makes it. */
const one = (kind: number, credits: number): Move => ({ kind, credits, times: 1 });

test("the list keeps the last eight lines, the newest last, and words each as one line, with no count for a single move", () => {
  // Runs and the silo's pay by turns, so no two neighbours are of one kind.
  const turn = (credits: number) => one(credits % 2 === 0 ? EVENT.SILO : EVENT.RUN, credits);
  const log = keepLast(keepLast([], [1, 2, 3, 4, 5].map(turn)), [6, 7, 8, 9, 10].map(turn));
  expect(MOVES_SHOWN).toBe(8);
  expect(log.map(({ credits }) => credits)).toEqual([3, 4, 5, 6, 7, 8, 9, 10]);
  expect(keepLast(log, [])).toEqual(log);
  expect(moveLine(one(EVENT.RUN, 500))).toBe("+500 credits, a harvester's run");
  expect(moveLine(one(EVENT.PAID_BOT, -300))).toBe("-300 credits, a repair bot bought");
});

test("a move of the list's last line's kind joins it, its credits added and counted; only neighbours join; one credit is one credit", () => {
  const share = one(EVENT.REPAIR_SHARE, 1);
  let log = keepLast([], [one(EVENT.PAID_BOT, -300), share, share]);
  // A later view's first move joins the line the last view left.
  log = keepLast(log, [share, one(EVENT.SILO, 3), share]);
  expect(log).toEqual([one(EVENT.PAID_BOT, -300), { kind: EVENT.REPAIR_SHARE, credits: 3, times: 3 }, one(EVENT.SILO, 3), share]);
  expect(log.map(moveLine)).toEqual(["-300 credits, a repair bot bought", "+3 credits in all, a repair bot's share 3 times", "+3 credits, the silo's pay", "+1 credit, a repair bot's share"]);
  // Eight lines of runs hold more than eight moves: the bot's own line outlasts a long repair.
  log = keepLast(log, Array.from({ length: 60 }, () => share));
  expect(log.map(moveLine)).toEqual(["-300 credits, a repair bot bought", "+3 credits in all, a repair bot's share 3 times", "+3 credits, the silo's pay", "+61 credits in all, a repair bot's share 61 times"]);
  expect(moveLine({ kind: EVENT.PAID_HARVESTER, credits: -2000, times: 2 })).toBe("-2000 credits in all, a harvester bought 2 times");
});
