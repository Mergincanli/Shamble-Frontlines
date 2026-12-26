// The gun in his hand, its rounds and its reload's bar (the magazine and the reload), in every build. The counter stands
// at the bottom right. The bar shows below the cursor while a reload is under way: it fills as the reload runs, the marked band
// is where R ends it at once, and the band goes dark when the reload's one try is used up. Both show the newest block,
// never a guess ahead of it (OQ-0001-7 is his). A placeholder that decides nothing of the look: LOOK_V2 owns that.
import { RELOAD_UNITS_PER_S } from "../soldier/reload-watch.ts";

/** The gun's name and the four numbers the two show, by the weapon table's names. */
export interface ReloadNumbers {
  readonly id: string;
  readonly magazine: number;
  readonly reload_time_s: number;
  readonly active_reload_window_start_pct: number;
  readonly active_reload_window_width_pct: number;
}

/** What is needed of an element: the page's, or a stand-in in tests (`hidden` as the DOM types it). */
export interface PartLike {
  textContent: string | null;
  hidden: boolean | string;
  readonly style: { transform: string; left: string; width: string };
  readonly classList: { toggle(name: string, on: boolean): unknown };
}

export interface AmmoParts {
  readonly counter: PartLike;
  readonly gun: PartLike;
  readonly rounds: PartLike;
  readonly magazine: PartLike;
  readonly bar: PartLike;
  readonly band: PartLike;
  readonly fill: PartLike;
}

/** How near the bar's middle may come to the window's sides, in CSS pixels: it is never cut off. */
export const BAR_SIDE_PX = 72;
/** With the cursor nearer to the window's bottom than this, the bar stands above it: below, the mouse's arrow would cover the band. */
export const BAR_BOTTOM_PX = 44;
/** How much higher than below the cursor that is. */
export const BAR_ABOVE_PX = 62;

export class AmmoHud {
  readonly #parts: AmmoParts;
  #units = 0;
  #present = false;
  #loading = false;
  #rounds = -1;
  #rest = -1;
  #tried = false;
  #x = -1;
  #y = -1;

  /** Both start hidden: there is no soldier yet. */
  constructor(parts: AmmoParts) {
    this.#parts = parts;
    parts.counter.hidden = true;
    parts.bar.hidden = true;
  }

  /**
   * The gun in his hand, once the content is read and at every swap: its name, the magazine beside the counter, and the
   * band's place on the bar, whose fill is worked out anew. With no gun nothing is shown.
   */
  arm(gun: ReloadNumbers | null): void {
    this.#units = gun === null ? 0 : gun.reload_time_s * RELOAD_UNITS_PER_S;
    this.#rest = -1;
    if (gun === null) return;
    this.#parts.gun.textContent = gun.id;
    this.#parts.magazine.textContent = ` / ${gun.magazine}`;
    this.#parts.band.style.left = `${gun.active_reload_window_start_pct}%`;
    this.#parts.band.style.width = `${gun.active_reload_window_width_pct}%`;
  }

  /**
   * Once per drawn frame: his rounds, what is left of his reload, whether its try is used up, whether the page has a
   * soldier, and the cursor's place in the window. An element is touched only when what it shows changed, so a frame
   * in which nothing did makes nothing; before `arm` nothing is shown.
   */
  show(rounds: number, rest: number, tried: boolean, present: boolean, cursorX: number, cursorY: number, width: number, height: number): void {
    const { counter, rounds: count, bar, band, fill } = this.#parts;
    const armed = present && this.#units > 0;
    if (armed !== this.#present) {
      this.#present = armed;
      counter.hidden = !armed;
    }
    if (armed && rounds !== this.#rounds) {
      this.#rounds = rounds;
      count.textContent = `${rounds}`;
    }
    const loading = armed && rest > 0;
    if (loading !== this.#loading) {
      this.#loading = loading;
      bar.hidden = !loading;
    }
    if (!loading) return;
    if (rest !== this.#rest) {
      this.#rest = rest;
      fill.style.width = `${Math.max(0, 100 - (100 * rest) / this.#units)}%`;
    }
    if (tried !== this.#tried) {
      this.#tried = tried;
      band.classList.toggle("tried", tried);
    }
    const x = Math.round(Math.max(BAR_SIDE_PX, Math.min(cursorX, width - BAR_SIDE_PX)));
    const y = Math.round(cursorY > height - BAR_BOTTOM_PX ? cursorY - BAR_ABOVE_PX : cursorY);
    if (x !== this.#x || y !== this.#y) {
      this.#x = x;
      this.#y = y;
      bar.style.transform = `translate(${x}px, ${y}px)`;
    }
  }
}

/** The page's own elements, made once and put into `parent`. */
export function ammoParts(parent: HTMLElement): AmmoParts {
  const make = (host: HTMLElement, tag: string, name: string): HTMLElement => {
    const element = host.ownerDocument.createElement(tag);
    if (host === parent) element.id = name;
    else element.className = name;
    host.append(element);
    return element;
  };
  const counter = make(parent, "div", "ammo");
  const bar = make(parent, "div", "reload");
  // The fill lies over the band, so the band's end still ahead of it is what the eye waits for.
  return { counter, gun: make(counter, "div", "gun"), rounds: make(counter, "b", "rounds"), magazine: make(counter, "span", "magazine"), bar, band: make(bar, "div", "band"), fill: make(bar, "div", "fill") };
}
