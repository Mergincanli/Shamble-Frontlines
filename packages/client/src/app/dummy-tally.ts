import { BLOCK_LAYOUT } from "@shamble/types";
import { ROWS, SOLDIER_ALIVE, SOLDIER_OCCUPIED, ownSlot } from "../soldier/rows.ts";
import type { DummyRows } from "../overlay/report.ts";

// The readout's memory of the other soldiers, the dummies (development builds; the dummy and the hit). A fall lasts a
// few seconds, a hit a tick: read from the newest block alone, a fall and a return between two of the readout's
// refreshes would be missed. So the link hands every block here, once, and the readout shows what is held: how many
// other soldiers the newest block holds and how many of them are down, the first one's health, and how many falls and
// returns the blocks showed. Whole numbers only; a block makes nothing.

const SOLDIERS = BLOCK_LAYOUT.soldiers;
const FIELD = SOLDIERS.fields;
const STANDING = SOLDIER_OCCUPIED | SOLDIER_ALIVE;

export class DummyTally {
  #tick = -1;
  /** Each row's soldier as the block before showed him: his id, and whether he stood. */
  readonly #ids = new Uint32Array(ROWS);
  readonly #stood = new Uint8Array(ROWS);
  #count = 0;
  #down = 0;
  #firstHealth = -1;
  #falls = 0;
  #returns = 0;

  /**
   * One block, as it arrives, with its tick. A fall is a row whose soldier stood in the block before and is down in
   * this one, under the same id; a return is a row whose soldier stands under another id than before (a new generation:
   * he was placed there). His own row is none of them. A tick that is not after the last one taken is another match's
   * (a Worker that started again, a replay): its first block is taken as the first of a match, and the counts go on.
   */
  take(tick: number, block: DataView): void {
    const first = tick <= this.#tick;
    this.#tick = tick;
    const own = ownSlot(block);
    this.#count = 0;
    this.#down = 0;
    this.#firstHealth = -1;
    for (let row = 0; row < ROWS; row += 1) {
      const at = SOLDIERS.offset + row * SOLDIERS.stride;
      const flags = block.getUint8(at + FIELD.flags.offset);
      const id = block.getUint32(at + FIELD.id.offset, true);
      const held = row !== own && (flags & SOLDIER_OCCUPIED) !== 0;
      const stands = held && (flags & STANDING) === STANDING;
      if (held) {
        this.#count += 1;
        if (!stands) this.#down += 1;
        if (this.#firstHealth < 0) this.#firstHealth = block.getUint32(at + FIELD.health.offset, true);
        if (!first && this.#ids[row] === id && this.#stood[row] === 1 && !stands) this.#falls += 1;
        if (!first && this.#ids[row] !== 0 && this.#ids[row] !== id && stands) this.#returns += 1;
      }
      this.#ids[row] = held ? id : 0;
      this.#stood[row] = stands ? 1 : 0;
    }
  }

  /** What the readout shows, made anew at each call: the readout asks a few times a second, a frame never. */
  rows(): DummyRows {
    const firstHealth = this.#firstHealth < 0 ? null : this.#firstHealth / 100;
    return { count: this.#count, down: this.#down, firstHealth, falls: this.#falls, returns: this.#returns };
  }
}
