import { BLOCK_BYTES, BLOCK_LAYOUT } from "@shamble/types";
import { expect, test } from "vitest";
import messagesText from "../../../../crates/protocol/src/messages.rs?raw";
import { EVENT_AGE_TICKS, EVENTS_MOST, STOP_HEAD, STOP_LEGS, STOP_SOLDIER, ShotEvents, tickOf } from "./events.ts";

// The pool of the shots the blocks bring (events.ts): each block's shots taken once, in order; a frame's due shots
// against its newer block's tick; the stale ones dropped unplayed; a full pool dropping its oldest; and a block of
// another match starting the pool afresh. Every count is the pool's own.

const HEADER = BLOCK_LAYOUT.header;
const SHOTS = BLOCK_LAYOUT.shots;
const FIELD = SHOTS.fields;

/** A block of tick `tick` holding these shots: each a shooter's id, a number its six floats are made from, and its gun. */
function blockOf(tick: number, shots: readonly (readonly [number, number, number?])[], count = shots.length): DataView {
  const view = new DataView(new ArrayBuffer(BLOCK_BYTES));
  view.setUint32(HEADER.offset + HEADER.fields.tick.offset, tick, true);
  view.setUint32(HEADER.offset + HEADER.fields.shot_count.offset, count, true);
  shots.forEach(([shooter, made, gun = 0], at) => {
    const row = SHOTS.offset + at * SHOTS.stride;
    view.setUint32(row + FIELD.shooter.offset, shooter, true);
    view.setUint8(row + FIELD.gun.offset, gun);
    const floats = [FIELD.start_x, FIELD.start_y, FIELD.start_z, FIELD.end_x, FIELD.end_y, FIELD.end_z];
    floats.forEach((field, n) => view.setFloat32(row + field.offset, made + n / 4, true));
  });
  return view;
}

/** The pool's due shots against `tick`: each one's shooter and its six numbers. */
function dueOf(events: ShotEvents, tick: number): [number, number[]][] {
  const points = new Float32Array(6);
  return Array.from({ length: events.due(tick) }, (_, k): [number, number[]] => {
    events.points(k, points);
    return [events.shooter(k), Array.from(points)];
  });
}

test("each block's shots join the pool in order, and a frame plays those of its newer block's tick and before", () => {
  const events = new ShotEvents();
  events.take(blockOf(10, [[0x0002_0001, 1]]));
  events.take(blockOf(11, [[0x0000_0001, 2], [0x0003_0007, 3]]));
  expect([events.taken, events.waiting]).toEqual([3, 3]);
  // A frame whose newer block is tick 10 plays the first only; its six numbers are the block's, bit for bit.
  expect(dueOf(events, 10)).toEqual([[0x0002_0001, [1, 1.25, 1.5, 1.75, 2, 2.25]]]);
  events.played(1);
  // Nothing is due before its tick; then both of tick 11, in the block's order.
  expect(events.due(10)).toBe(0);
  expect(dueOf(events, 11).map(([shooter]) => shooter)).toEqual([0x0000_0001, 0x0003_0007]);
  events.played(2);
  expect([events.waiting, events.dropped, events.stale]).toEqual([0, 0, 0]);
  // A block that holds none adds none; a block whose header says more than its rows gives its rows only.
  events.take(blockOf(12, []));
  expect(events.waiting).toBe(0);
  events.take(blockOf(13, [[9, 9]], 1000));
  expect(events.waiting).toBe(SHOTS.rows);
  // No block, a short one and one sent back to the Worker have no tick: nothing is due against them.
  expect([tickOf(null), tickOf(new DataView(new ArrayBuffer(16))), tickOf(blockOf(13, []))]).toEqual([-1, -1, 13]);
  expect(events.due(-1)).toBe(0);
});

test("a shot more than the set age older than the frame's newer block is dropped unplayed, and counted", () => {
  expect(EVENT_AGE_TICKS).toBe(10);
  const events = new ShotEvents();
  events.take(blockOf(20, [[1, 1]]));
  events.take(blockOf(21, [[1, 2]]));
  events.take(blockOf(32, [[1, 3]]));
  // Against tick 31 the shot of tick 20 is eleven ticks old: dropped; the one of 21 is ten: still played.
  expect(dueOf(events, 31).map(([, points]) => points[0])).toEqual([2]);
  expect([events.stale, events.waiting]).toEqual([1, 2]);
  // A burst of held-back blocks: the frame's newer block jumps to tick 60, and nothing old is left to play.
  expect(events.due(60)).toBe(0);
  expect([events.stale, events.waiting]).toEqual([3, 0]);
});

test("a full pool drops its oldest shot, and counts it; a block of another match starts the pool afresh", () => {
  const events = new ShotEvents();
  const full = Array.from({ length: SHOTS.rows }, (_, at) => [at, at] as const);
  expect(EVENTS_MOST).toBe(4 * SHOTS.rows);
  for (let tick = 1; tick <= 5; tick += 1) events.take(blockOf(tick, full));
  expect([events.taken, events.waiting, events.dropped]).toEqual([5 * SHOTS.rows, EVENTS_MOST, SHOTS.rows]);
  // The oldest left is tick 2's first shot.
  const points = new Float32Array(6);
  expect(events.due(2)).toBe(SHOTS.rows);
  events.points(0, points);
  expect([events.shooter(0), points[0]]).toEqual([0, 0]);
  // A block whose tick is before the newest is another match's (a Worker that started again, a replay).
  events.take(blockOf(1, [[7, 7]]));
  expect([events.waiting, events.due(1), events.shooter(0)]).toEqual([1, 1, 7]);
  events.played(5);
  expect(events.waiting).toBe(0);
});

test("the shots due of one shooter's gun are counted, and stay in the pool: another's, his other gun's, and one not yet due, are not", () => {
  const events = new ShotEvents();
  events.take(blockOf(1, [[7, 1], [9, 2], [7, 3]]));
  events.take(blockOf(2, [[7, 4]]));
  expect([events.dueFrom(1, 7, 0), events.dueFrom(1, 9, 0), events.dueFrom(1, 5, 0), events.dueFrom(2, 7, 0), events.dueFrom(0, 7, 0)]).toEqual([2, 1, 0, 3, 0]);
  // The tick he swapped in and the one after: a shot of each gun.
  events.take(blockOf(3, [[7, 5, 1], [9, 6, 1]]));
  expect([events.dueFrom(3, 7, 0), events.dueFrom(3, 7, 1), events.dueFrom(2, 7, 1)]).toEqual([3, 1, 0]);
  expect([0, 1, 2, 3, 4, 5].map((k) => events.gun(k))).toEqual([0, 0, 0, 0, 1, 1]);
  expect(events.waiting).toBe(6);
  // One too old to be played is no kick either.
  expect(events.dueFrom(12, 7, 0)).toBe(1);
});

// The shot's review (NA-2, EA-1): a block that repeats the newest tick is the same match, whose tick brought no
// snapshot (the endpoint writes a block every step); it brings no shot, and the shots waiting stay.
test("a block that repeats the newest tick keeps the shots that wait", () => {
  const events = new ShotEvents();
  events.take(blockOf(100, [[1, 1], [2, 2]]));
  events.take(blockOf(100, []));
  expect([events.taken, events.waiting, events.dropped, events.stale]).toEqual([2, 2, 0, 0]);
  expect(events.due(100)).toBe(2);
});

// The dummy and the hit: the stop kind that marks a hit is the protocol's own number, read from its source, so a
// change of it there that the page did not follow fails here (the review's netcode Low).
test("a shot that hit a soldier carries the protocol's own stop kinds, his body's, his head's and his legs', and no other does", () => {
  expect(messagesText).toContain(`pub const SHOT_STOP_SOLDIER: u8 = ${STOP_SOLDIER};\npub const SHOT_STOP_HEAD: u8 = ${STOP_HEAD};\npub const SHOT_STOP_LEGS: u8 = ${STOP_LEGS};\n`);
  const block = blockOf(1, Array.from({ length: 9 }, () => [7, 1] as const));
  for (let stop = 0; stop < 9; stop += 1) block.setUint8(SHOTS.offset + stop * SHOTS.stride + FIELD.stop.offset, stop);
  const events = new ShotEvents();
  events.take(block);
  const kinds = (is: (k: number) => boolean): number[] => Array.from({ length: 9 }, (_, k) => k).filter(is);
  expect([kinds((k) => events.hitSoldier(k)), kinds((k) => events.hitHead(k))]).toEqual([[4, 5, 6], [5]]);
});
