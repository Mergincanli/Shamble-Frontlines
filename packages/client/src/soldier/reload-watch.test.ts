import { expect, test } from "vitest";
import { RELOAD_BEGAN, RELOAD_ENDED, RELOAD_HIT, RELOAD_SAME, ReloadWatch } from "./reload-watch.ts";
import { NO_SOLDIER } from "./rows.ts";

/** A watch at 30 ticks a second, handed blocks as [tick, rounds, rest] of one soldier; what each one changed. */
function watched(blocks: readonly (readonly [number, number, number])[], soldier = 7, watch = new ReloadWatch()) {
  const changes = blocks.map(([tick, rounds, rest]) => (watch.take(tick, 30, soldier, rounds, rest), watch.takeChange()));
  return { watch, changes };
}

test("a reload begins, runs out by itself or is hit: each is one change, told apart by what was left", () => {
  // The last shot starts one; its last tick's 100 units run out by themselves.
  const own = watched([[1, 1, 0], [2, 0, 5_700], [3, 0, 5_600], [57, 0, 100], [58, 36, 0], [59, 35, 0]]);
  expect(own.changes).toEqual([RELOAD_SAME, RELOAD_BEGAN, RELOAD_SAME, RELOAD_SAME, RELOAD_ENDED, RELOAD_SAME]);
  // One ended with the band's lowest rest still left, 2,280 units, is a hit; so is one with a unit more than a tick.
  expect(watched([[1, 9, 0], [2, 9, 2_380], [3, 36, 0]]).changes).toEqual([RELOAD_SAME, RELOAD_BEGAN, RELOAD_HIT]);
  const { watch } = watched([[1, 9, 0], [2, 9, 101], [3, 36, 0]]);
  expect(watch.rows()).toEqual({ rounds: 36, rest: 0, began: 1, ended: 0, hits: 1, hitWith: 101 });
});

test("a block that never came shortens no reload into a hit: the ticks between the two blocks count", () => {
  expect(watched([[1, 9, 0], [2, 9, 400], [6, 36, 0]]).changes.at(-1)).toBe(RELOAD_ENDED);
  expect(watched([[1, 9, 0], [2, 9, 500], [6, 36, 0]]).changes.at(-1)).toBe(RELOAD_HIT);
});

test("his first block, another soldier's, a soldier who stands again and another match change nothing", () => {
  const { watch } = watched([[1, 0, 0], [2, 0, 0]], NO_SOLDIER);
  // His first block brings a reload under way: it began in no block the page saw.
  watch.take(3, 30, 7, 5, 3_000);
  expect(watch.takeChange()).toBe(RELOAD_SAME);
  // He falls in it and stands again, another generation, with a full gun: no hit.
  watch.take(4, 30, 8, 36, 0);
  expect(watch.takeChange()).toBe(RELOAD_SAME);
  // Another match, from its first tick on.
  watch.take(1, 30, 8, 36, 5_000);
  expect(watch.takeChange()).toBe(RELOAD_SAME);
  expect(watch.rows()).toMatchObject({ began: 0, ended: 0, hits: 0 });
});

test("a frame that comes late hears the newest change, once", () => {
  const watch = new ReloadWatch();
  for (const [tick, rest] of [[1, 0], [2, 3_000], [3, 0]] as const) watch.take(tick, 30, 7, 9, rest);
  expect([watch.takeChange(), watch.takeChange()]).toEqual([RELOAD_HIT, RELOAD_SAME]);
});
