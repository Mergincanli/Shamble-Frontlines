// His reload as every block shows it (the magazine and the reload): what a click is made for, and what the readout
// counts. The link hands every block here once, since a frame may draw past one. A reload that begins or ends between
// two blocks is a change of its rest, 0 when none is under way; it ended by a hit when more of it was left than the
// ticks between the two blocks take. A swap of his guns ends the old gun's reload in silence: no click, no count. What
// the gun he takes up has left of one is a reload that began. (Two swaps inside blocks that never came would read as a
// hit; local play loses none.) Whole numbers only: a block makes nothing.
import { NO_SOLDIER } from "./rows.ts";

/** What a block changed: nothing; a reload began; it ran out by itself; its one try hit the band and ended it. */
export const RELOAD_SAME = 0;
export const RELOAD_BEGAN = 1;
export const RELOAD_ENDED = 2;
export const RELOAD_HIT = 3;

/** The block's `reload` counts this many units a second (the simulation's timers). */
export const RELOAD_UNITS_PER_S = 3000;

export class ReloadWatch {
  #tick = 0;
  #soldier = NO_SOLDIER;
  #gun = 0;
  #rounds = 0;
  #rest = 0;
  #change = RELOAD_SAME;
  readonly #counts = [0, 0, 0, 0];
  #hitWith = 0;

  /** The rank of the gun in his hand: 0 the one he starts with, 1 the other. As the newest block gives it, as the next two. */
  get gun(): number {
    return this.#gun;
  }

  /** That gun's rounds and what is left of its reload under way. */
  get rounds(): number {
    return this.#rounds;
  }

  get rest(): number {
    return this.#rest;
  }

  /**
   * One block: its tick, the match's ticks a second, and his id, gun, rounds and reload. Another soldier than the last
   * block's (his first, or he stands again) and another match (a tick that is not after the last) change nothing.
   */
  take(tick: number, tickHz: number, soldier: number, gun: number, rounds: number, rest: number): void {
    if (soldier === this.#soldier && tick > this.#tick) {
      const was = gun === this.#gun ? this.#rest : 0;
      let change = RELOAD_SAME;
      if (was === 0 && rest > 0) change = RELOAD_BEGAN;
      else if (was > 0 && (rest === 0 || rest > was)) {
        change = was * tickHz > RELOAD_UNITS_PER_S * (tick - this.#tick) ? RELOAD_HIT : RELOAD_ENDED;
        // More left than before: the gun's one round left in the tick its reload ended, and the next reload began with it.
        if (rest > 0) this.#counts[RELOAD_BEGAN] = (this.#counts[RELOAD_BEGAN] ?? 0) + 1;
      }
      if (change === RELOAD_HIT) this.#hitWith = was;
      if (change !== RELOAD_SAME) {
        this.#change = change;
        this.#counts[change] = (this.#counts[change] ?? 0) + 1;
      }
    }
    this.#tick = tick;
    this.#soldier = soldier;
    this.#gun = gun;
    this.#rounds = rounds;
    this.#rest = rest;
  }

  /** The newest change since the last call, once: the frame clicks for it. */
  takeChange(): number {
    const change = this.#change;
    this.#change = RELOAD_SAME;
    return change;
  }

  /** What the readout shows, made anew at each call; `hitWith` is what the block before the last hit had left. */
  rows(): { readonly rounds: number; readonly rest: number; readonly began: number; readonly ended: number; readonly hits: number; readonly hitWith: number } {
    const [, began = 0, ended = 0, hits = 0] = this.#counts;
    return { rounds: this.#rounds, rest: this.#rest, began, ended, hits, hitWith: this.#hitWith };
  }
}
