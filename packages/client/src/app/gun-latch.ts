import { GUN_NONE, GUN_READY, GUN_WAITING } from "../soldier/rows.ts";

/** A gun's state in the readout's words, by `ownGun`'s number. */
const WORDS = ["none", "ready", "sprinting", "waiting"] as const;

/**
 * The readout's memory of the page's own soldier's gun (development builds). The wait after a sprint or a swap
 * lasts a few ticks and the readout is rewritten a few times a second: read from the newest block alone, most waits would
 * never show. So the link hands every block here, once, and what the readout shows is held: the gun's
 * state now, how many waits ended with the gun up, and how long the last of them was, in ticks. Whole numbers only;
 * a block makes nothing.
 */
export class GunLatch {
  #tick = 0;
  #state: number = GUN_NONE;
  #from = 0;
  #waits = 0;
  #lastWaitTicks = 0;

  /**
   * One block: its tick and his gun as `ownGun` reads it. A wait begins at the first block that shows him waiting
   * and ends at the first that shows his gun up; its length is the ticks from the one to the other, so a block that
   * never arrived in between does not shorten it. A wait a new sprint cut short is none. A tick that is not after
   * the last one taken is another match's (a Worker that started again, a replay): no wait carries over into it.
   */
  take(tick: number, gun: number): void {
    const was = tick > this.#tick ? this.#state : GUN_NONE;
    if (gun === GUN_WAITING && was !== GUN_WAITING) this.#from = tick;
    else if (gun === GUN_READY && was === GUN_WAITING) {
      this.#waits += 1;
      this.#lastWaitTicks = tick - this.#from;
    }
    this.#tick = tick;
    this.#state = gun;
  }

  /** What the readout shows, made anew at each call: the readout asks a few times a second, a frame never. */
  rows(): { readonly state: (typeof WORDS)[number]; readonly waits: number; readonly lastWaitTicks: number } {
    return { state: WORDS[this.#state] ?? "none", waits: this.#waits, lastWaitTicks: this.#lastWaitTicks };
  }
}
