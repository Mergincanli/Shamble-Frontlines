// The slot table (slots.ts): ids in dense slots from 0; a removal from the middle moves the last entry into the hole,
// the last one moves nothing; a full table doubles. The sizing rule, the least of 64 doubled that holds the entries, is
// pinned here (the advisor agent's condition 1 on plan-e2: 1,024 entries take 1,024 slots, and the 1,025th doubles
// them). After 1,000 seeded random edits the table is still dense, each id in one slot and each slot below the size
// holding one id, and its slots are the least of 64 doubled that held the most entries it had.
import { describe, expect, test } from "vitest";
import { LEAST_SLOTS, SlotTable, slotsFor } from "./slots.ts";

/** Every slot below the size holds one id, which names that slot back; none at or past it. */
function dense(table: SlotTable): string[] {
  const ids = Array.from({ length: table.size }, (_, slot) => table.idAt(slot) ?? "");
  ids.forEach((id, slot) => expect(table.slotOf(id)).toBe(slot));
  expect(table.idAt(table.size)).toBeUndefined();
  expect(new Set(ids).size).toBe(table.size);
  return ids;
}

describe("the slot table", () => {
  test("the least of 64 doubled that holds the entries", () => {
    expect(LEAST_SLOTS).toBe(64);
    const sizes = [0, 1, 64, 65, 128, 129, 1_023, 1_024, 1_025, 2_048, 2_049].map(slotsFor);
    expect(sizes).toEqual([64, 64, 64, 128, 128, 256, 1_024, 1_024, 2_048, 2_048, 4_096]);
    expect(new SlotTable(1_024).capacity).toBe(1_024);
    expect(new SlotTable().capacity).toBe(64);
  });

  test("ids go in the next slot; a removal from the middle moves the last into the hole, the last moves nothing, an id it does not hold changes nothing", () => {
    const table = new SlotTable();
    expect(["a", "b", "c", "d"].map((id) => table.add(id))).toEqual([0, 1, 2, 3].map((slot) => ({ slot, grew: false })));
    expect(table.remove("b")).toEqual({ slot: 1, from: 3 });
    expect(dense(table)).toEqual(["a", "d", "c"]);
    expect(table.remove("c")).toEqual({ slot: 2, from: 2 });
    expect(dense(table)).toEqual(["a", "d"]);
    expect(table.remove("b")).toBeNull();
    expect(dense(table)).toEqual(["a", "d"]);
    expect(() => table.add("a")).toThrow();
    expect(table.add("e")).toEqual({ slot: 2, grew: false });
    expect(dense(table)).toEqual(["a", "d", "e"]);
  });

  test("a full table doubles: at 64, and at 1,024 the 1,025th entry", () => {
    const small = new SlotTable();
    for (let at = 0; at < 64; at += 1) expect(small.add(`s${at}`).grew).toBe(false);
    expect(small.add("s64")).toEqual({ slot: 64, grew: true });
    expect(small.capacity).toBe(128);
    const full = new SlotTable(1_024);
    for (let at = 0; at < 1_024; at += 1) full.add(`r${at}`);
    expect(full.capacity).toBe(1_024);
    expect(full.add("r1024")).toEqual({ slot: 1_024, grew: true });
    expect(full.capacity).toBe(2_048);
    // A removal never shrinks a batch: its size is fixed for its life (scene3d.ts).
    full.remove("r1024");
    expect(full.capacity).toBe(2_048);
    dense(full);
  });

  test("dense after 1,000 seeded random edits: adds, removes from anywhere and ids it does not hold", () => {
    let seed = 20_261_206;
    const next = (below: number): number => {
      seed = (Math.imul(seed, 1_664_525) + 1_013_904_223) >>> 0;
      return seed % below;
    };
    const table = new SlotTable();
    const held = new Set<string>();
    let most = 0;
    let made = 0;
    for (let edit = 0; edit < 1_000; edit += 1) {
      const ids = [...held];
      if (ids.length === 0 || next(3) > 0) {
        const id = `e${made++}`;
        table.add(id);
        held.add(id);
      } else if (next(5) === 0) {
        expect(table.remove(`gone${edit}`)).toBeNull();
      } else {
        const id = ids[next(ids.length)] ?? "";
        expect(table.remove(id)).not.toBeNull();
        held.delete(id);
      }
      most = Math.max(most, held.size);
      expect(dense(table).toSorted()).toEqual([...held].toSorted());
    }
    expect(most).toBeGreaterThan(128);
    expect(table.capacity).toBe(slotsFor(most));
  });
});
