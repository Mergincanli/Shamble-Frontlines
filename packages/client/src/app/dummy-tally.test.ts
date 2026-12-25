import { BLOCK_BYTES, BLOCK_LAYOUT } from "@shamble/types";
import { expect, test } from "vitest";
import { SOLDIER_ALIVE as ALIVE, SOLDIER_OCCUPIED as OCCUPIED } from "../soldier/rows.ts";
import { DummyTally } from "./dummy-tally.ts";

const SOLDIERS = BLOCK_LAYOUT.soldiers;
const FIELD = SOLDIERS.fields;
const OWN = BLOCK_LAYOUT.own;

/** A soldier's id as `SoldierId::to_bits` gives it: his slot in the high 16 bits, his generation in the low 16. */
const idOf = (slot: number, generation: number): number => ((slot << 16) | generation) >>> 0;

/** One row of a crafted block: its slot, the generation, whether he stands (else he is down), his health in hundredths. */
type Row = readonly [slot: number, generation: number, stands: boolean, health: number];

/** The page's own soldier when a test names none: slot 0, standing, with health a dummy never shows here. */
const HIM: Row = [0, 1, true, 5_000];

/** A crafted block: his own soldier and these rows, every other row free. */
function block(rows: readonly Row[], own: Row = HIM): DataView {
  const view = new DataView(new ArrayBuffer(BLOCK_BYTES));
  view.setUint32(OWN.offset + OWN.fields.soldier.offset, idOf(own[0], own[1]), true);
  for (const [slot, generation, stands, health] of [own, ...rows]) {
    const start = SOLDIERS.offset + slot * SOLDIERS.stride;
    view.setUint32(start + FIELD.id.offset, idOf(slot, generation), true);
    view.setUint8(start + FIELD.flags.offset, stands ? OCCUPIED | ALIVE : OCCUPIED);
    view.setUint32(start + FIELD.health.offset, health, true);
  }
  return view;
}

/** A tally fed these blocks, one a tick from `first` on. */
function fed(blocks: readonly DataView[], first = 1, tally = new DummyTally()): DummyTally {
  blocks.forEach((view, at) => tally.take(first + at, view));
  return tally;
}

test("the newest block's other soldiers: how many, how many down and the first one's health in points; his own row is none of them", () => {
  expect(new DummyTally().rows()).toEqual({ count: 0, down: 0, firstHealth: null, falls: 0, returns: 0 });
  // His own row alone: no other soldier, and his health is not the first one's.
  expect(fed([block([])]).rows()).toEqual({ count: 0, down: 0, firstHealth: null, falls: 0, returns: 0 });
  const two = fed([block([[3, 1, true, 6_400], [7, 1, false, 0]])]);
  expect(two.rows()).toEqual({ count: 2, down: 1, firstHealth: 64, falls: 0, returns: 0 });
  // The first one is the first row in the rows' order, down or not.
  expect(fed([block([[2, 4, false, 0], [9, 1, true, 10_000]])]).rows()).toEqual({ count: 2, down: 1, firstHealth: 0, falls: 0, returns: 0 });
  // His own row in another slot: still none of them.
  expect(fed([block([[0, 1, true, 10_000]], [5, 2, false, 0])]).rows()).toEqual({ count: 1, down: 0, firstHealth: 100, falls: 0, returns: 0 });
});

test("a fall is the same soldier down after he stood; a return is another soldier standing in the row; each is counted once", () => {
  const standing: Row = [3, 1, true, 800];
  const felled: Row = [3, 1, false, 0];
  const back: Row = [3, 2, true, 10_000];
  const tally = fed([block([standing]), block([felled])]);
  expect(tally.rows()).toEqual({ count: 1, down: 1, firstHealth: 0, falls: 1, returns: 0 });
  // Lying there, tick after tick, is no new fall.
  fed([block([felled]), block([felled])], 3, tally);
  expect(tally.rows()).toEqual({ count: 1, down: 1, firstHealth: 0, falls: 1, returns: 0 });
  // Another generation stands in the row: a return, once.
  fed([block([back]), block([back])], 5, tally);
  expect(tally.rows()).toEqual({ count: 1, down: 0, firstHealth: 100, falls: 1, returns: 1 });
  // He falls again and comes back again: the counts go on.
  fed([block([[3, 2, false, 0]]), block([[3, 3, true, 10_000]])], 7, tally);
  expect(tally.rows()).toEqual({ count: 1, down: 0, firstHealth: 100, falls: 2, returns: 2 });
});

test("none of these is a fall or a return: a soldier who comes to a free row, one first seen down, his own fall and return", () => {
  // A newcomer standing in a row that was free is no return; one who is down when first seen is no fall.
  expect(fed([block([]), block([[4, 1, true, 10_000]])]).rows()).toMatchObject({ falls: 0, returns: 0 });
  expect(fed([block([[4, 1, false, 0]])]).rows()).toMatchObject({ count: 1, down: 1, falls: 0, returns: 0 });
  // His own row falls and comes back under a new generation: the tally never counts him.
  const own = fed([block([], [0, 1, true, 10_000]), block([], [0, 1, false, 0]), block([], [0, 2, true, 10_000])]);
  expect(own.rows()).toEqual({ count: 0, down: 0, firstHealth: null, falls: 0, returns: 0 });
});

test("a tick that is not after the last one is another match's first block: what changed across it is no fall or return, and the counts go on", () => {
  const tally = fed([block([[3, 1, true, 10_000]]), block([[3, 1, false, 0]])], 40);
  expect(tally.rows()).toMatchObject({ falls: 1, returns: 0 });
  // A Worker that started again, or a replay: its first block, at a tick before the last, shows the row standing
  // under another id, and then down under it. Only the second change is one the tally saw happen.
  tally.take(1, block([[3, 5, true, 10_000]]));
  expect(tally.rows()).toEqual({ count: 1, down: 0, firstHealth: 100, falls: 1, returns: 0 });
  tally.take(2, block([[3, 5, false, 0]]));
  expect(tally.rows()).toEqual({ count: 1, down: 1, firstHealth: 0, falls: 2, returns: 0 });
  // The same tick again is no tick after the last either.
  tally.take(2, block([[3, 6, true, 10_000]]));
  expect(tally.rows()).toMatchObject({ falls: 2, returns: 0 });
});
