// The stamina bar (change-set 4c, step 4): the first piece of the page's own HUD, in every build. A plain meter that
// shows the soldier's stamina as the newest block gives it, while the bar is not full or his sprint is locked, and
// is hidden otherwise. A placeholder that decides nothing of the look: LOOK_V2 owns that.

/** A full bar as a block gives it: `own.stamina` is the share of a full bar in 255 steps. */
export const STAMINA_FULL = 255;

/**
 * What the bar needs of its element: the page's `<meter>`, or a stand-in in tests. (`hidden` is typed as the DOM
 * types it, which also allows a word; the bar only ever sets true or false.)
 */
export interface MeterLike {
  value: number;
  hidden: boolean | string;
  classList: { toggle(name: string, on: boolean): unknown };
}

export class StaminaBar {
  readonly #meter: MeterLike;
  #share = -1;
  #locked = false;
  #present = false;

  /** The bar starts hidden: there is no soldier yet. */
  constructor(meter: MeterLike) {
    this.#meter = meter;
    meter.hidden = true;
  }

  /**
   * Once per drawn frame: the stamina's share (0 to `STAMINA_FULL`), whether his sprint is locked until it has come
   * back, and whether the page has a soldier at all. The element is touched only when one of the three changed, and
   * its value is set as a number, so a frame in which nothing changed allocates nothing.
   */
  show(share: number, locked: boolean, present: boolean): void {
    if (share === this.#share && locked === this.#locked && present === this.#present) return;
    if (share !== this.#share) this.#meter.value = share;
    if (locked !== this.#locked) this.#meter.classList.toggle("locked", locked);
    this.#share = share;
    this.#locked = locked;
    this.#present = present;
    this.#meter.hidden = !present || (share >= STAMINA_FULL && !locked);
  }
}

/** The page's meter, made once and put into `parent`: from empty to a full bar, named for a screen reader. */
export function staminaMeter(parent: HTMLElement): HTMLMeterElement {
  const meter = parent.ownerDocument.createElement("meter");
  meter.id = "stamina";
  meter.min = 0;
  meter.max = STAMINA_FULL;
  meter.setAttribute("aria-label", "Stamina");
  parent.append(meter);
  return meter;
}
