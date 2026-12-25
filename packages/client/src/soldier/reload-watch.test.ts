import { expect, test } from "vitest";
import { RELOAD_BEGAN, RELOAD_ENDED, RELOAD_HIT, RELOAD_SAME, ReloadWatch } from "./reload-watch.ts";
import { NO_SOLDIER } from "./rows.ts";

/** A watch at 30 ticks a second, handed blocks as [tick, rounds, rest, his gun's rank] of one soldier; what each one changed. */
function watched(blocks: readonly (readonly [number, number, number, number?])[], soldier = 7, watch = new ReloadWatch()) {
  const changes = blocks.map(([tick, rounds, rest, gun = 0]) => (watch.take(tick, 30, soldier, gun, rounds, rest), watch.takeChange()));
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
  watch.take(3, 30, 7, 0, 5, 3_000);
  expect(watch.takeChange()).toBe(RELOAD_SAME);
  // He falls in it and stands again, another generation, with a full gun: no hit.
  watch.take(4, 30, 8, 0, 36, 0);
  expect(watch.takeChange()).toBe(RELOAD_SAME);
  // Another match, from its first tick on.
  watch.take(1, 30, 8, 0, 36, 5_000);
  expect(watch.takeChange()).toBe(RELOAD_SAME);
  expect(watch.rows()).toMatchObject({ began: 0, ended: 0, hits: 0 });
});

test("a frame that comes late hears the newest change, once", () => {
  const watch = new ReloadWatch();
  for (const [tick, rest] of [[1, 0], [2, 3_000], [3, 0]] as const) watch.take(tick, 30, 7, 0, 9, rest);
  expect([watch.takeChange(), watch.takeChange()]).toEqual([RELOAD_HIT, RELOAD_SAME]);
});

test("a gun of one round that fires in the tick its reload ends: the hit or the end is heard, and the next reload is counted", () => {
  const { changes, watch } = watched([[1, 1, 0], [2, 0, 10_500], [3, 0, 5_600], [4, 0, 10_500], [5, 0, 100], [6, 0, 10_500]]);
  expect(changes).toEqual([RELOAD_SAME, RELOAD_BEGAN, RELOAD_SAME, RELOAD_HIT, RELOAD_SAME, RELOAD_ENDED]);
  expect(watch.rows()).toMatchObject({ rest: 10_500, began: 3, ended: 1, hits: 1, hitWith: 5_600 });
});

test("a swap ends the old gun's reload in silence, and what the new gun has left of one is a reload that began, also over a block that never came", () => {
  for (const lost of [0, 3]) {
    // Q in the SMG's reload to a full rifle: no click, no hit.
    const full = watched([[1, 9, 0], [2, 9, 5_600], [3 + lost, 1, 0, 1]]);
    expect(full.changes).toEqual([RELOAD_SAME, RELOAD_BEGAN, RELOAD_SAME]);
    expect(full.watch.rows()).toMatchObject({ rounds: 1, rest: 0, began: 1, ended: 0, hits: 0 });
    // Q in the SMG's reload to an empty rifle: its own reload begins, whether more or less of it is left than of the other.
    for (const rest of [10_500, 300]) {
      const empty = watched([[1, 9, 0], [2, 9, 5_600], [3 + lost, 0, rest, 1], [4 + lost, 0, rest - 100, 1]]);
      expect(empty.changes).toEqual([RELOAD_SAME, RELOAD_BEGAN, RELOAD_BEGAN, RELOAD_SAME]);
      expect([empty.watch.gun, empty.watch.rest]).toEqual([1, rest - 100]);
      expect(empty.watch.rows()).toMatchObject({ began: 2, ended: 0, hits: 0 });
    }
  }
  // Q between two guns at rest is no change; and a hit no frame has heard yet is still heard after the swap.
  expect(watched([[1, 36, 0], [2, 1, 0, 1], [3, 36, 0]]).changes).toEqual([RELOAD_SAME, RELOAD_SAME, RELOAD_SAME]);
  const watch = new ReloadWatch();
  for (const [tick, gun, rest] of [[1, 0, 3_000], [2, 0, 0], [3, 1, 0]] as const) watch.take(tick, 30, 7, gun, 9, rest);
  expect(watch.takeChange()).toBe(RELOAD_HIT);
});
