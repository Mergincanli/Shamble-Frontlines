// The slot table of one batch of the 3D view (EDITOR_V2.md section 8, E2b; plan-e2 section 2, "The 3D view"): which
// slot of its batch each entry's id holds. The slots stay dense, from 0 up to the number of entries, so a batch draws
// its first `size` slots and nothing else: a removal moves the last slot's entry into the hole. A batch's slots are the
// least of 64 doubled that holds its entries, and a full table doubles; the batch is then made again at its new size,
// never resized in place (scene3d.ts).

/** The fewest slots a batch has. */
export const LEAST_SLOTS = 64;

/** The slots a batch of `entries` entries takes: the least of 64 doubled that holds them (1,024 entries take 1,024). */
export function slotsFor(entries: number): number {
  let slots = LEAST_SLOTS;
  while (slots < entries) slots *= 2;
  return slots;
}

/** Ids to slots, dense from 0. */
export class SlotTable {
  readonly #ids: string[] = [];
  readonly #slots = new Map<string, number>();
  #capacity: number;

  /** A table with room for `entries` entries. */
  constructor(entries = 0) {
    this.#capacity = slotsFor(entries);
  }

  /** How many slots hold an entry: the first `size`. */
  get size(): number {
    return this.#ids.length;
  }

  /** How many slots the batch has. */
  get capacity(): number {
    return this.#capacity;
  }

  slotOf(id: string): number | undefined {
    return this.#slots.get(id);
  }

  idAt(slot: number): string | undefined {
    return this.#ids[slot];
  }

  /** Puts an id in the next slot, the table doubled first when it is full (`grew`). An id holds one slot. */
  add(id: string): { readonly slot: number; readonly grew: boolean } {
    if (this.#slots.has(id)) throw new Error("An id holds one slot of a batch.");
    const slot = this.#ids.length;
    const grew = slot === this.#capacity;
    if (grew) this.#capacity *= 2;
    this.#ids.push(id);
    this.#slots.set(id, slot);
    return { slot, grew };
  }

  /** Takes an id out: the entry of the last slot (`from`) moves into its slot, unless that slot was the last. Null when the table does not hold it. */
  remove(id: string): { readonly slot: number; readonly from: number } | null {
    const slot = this.#slots.get(id);
    if (slot === undefined) return null;
    this.#slots.delete(id);
    // The table holds `id`, so it holds a last entry.
    const last = this.#ids.pop() ?? id;
    const from = this.#ids.length;
    if (slot !== from) {
      this.#ids[slot] = last;
      this.#slots.set(last, slot);
    }
    return { slot, from };
  }
}
