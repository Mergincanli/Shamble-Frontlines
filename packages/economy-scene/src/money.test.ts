import { expect, test } from "vitest";
import { EVENT } from "./codes.ts";
import { keepLast, moveLine, movesOf, MOVES_SHOWN } from "./money.ts";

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
    { kind: EVENT.SILO, credits: 5 },
    { kind: EVENT.RUN, credits: 500 },
    { kind: EVENT.BUYER_SHARE, credits: 50 },
    { kind: EVENT.PAID_HARVESTER, credits: -1000 },
    { kind: EVENT.REPAIR_SHARE, credits: 3 },
    { kind: EVENT.PAID_BOT, credits: -300 },
  ]);
  // Their sum is what the bridge spec's `moved` adds up: the wallet's change.
  expect(moves.reduce((sum, move) => sum + move.credits, 0)).toBe(5 + 500 + 50 - 1000 + 3 - 300);
});

test("the list keeps the last eight moves, the newest last, and words each as one line", () => {
  const run = (credits: number) => ({ kind: EVENT.RUN, credits });
  const log = keepLast(keepLast([], [1, 2, 3, 4, 5].map(run)), [6, 7, 8, 9, 10].map(run));
  expect(MOVES_SHOWN).toBe(8);
  expect(log.map(({ credits }) => credits)).toEqual([3, 4, 5, 6, 7, 8, 9, 10]);
  expect(keepLast(log, [])).toEqual(log);
  expect(moveLine({ kind: EVENT.RUN, credits: 500 })).toBe("+500 credits, a harvester's run");
  expect(moveLine({ kind: EVENT.PAID_BOT, credits: -300 })).toBe("-300 credits, a repair bot bought");
});
