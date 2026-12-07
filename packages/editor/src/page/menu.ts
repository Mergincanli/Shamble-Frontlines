// His own right-click menu in the plan view (LEVEL-A10, EDITOR_V2.md:26; E3, plan-e3 section 2, "The menu"): one item,
// "Play from here" (his words), and a line under it that says where he will stand, or why the item is off. The plan
// view asks for it at its canvas's contextmenu event, never at the press: on Windows, Chromium and Brave fire that event
// at the release, so a menu opened at the press would meet it and the browser's own menu would open over his. The menu
// stands on a layer over the whole window: a left or middle press anywhere outside its box lands on the layer and only
// closes the menu, so it draws and selects nothing; the right button closes it at the layer's own contextmenu, which
// the layer cancels, so no browser menu opens over the page. An item that is off keeps the focus (aria-disabled, not
// disabled), so Escape still reaches the menu, and its click does nothing. The focus goes to the item when the menu
// opens and back where the page says when it closes. It closes on its item, Escape (stopped at the window, so the tool's
// own Escape does not run too), a press or a right-click on the layer, the window's blur, the page going hidden, a
// wheel or a resize. Made with createElement, every text set as text; placed through the CSS object model, as the plan
// view's label (plan.ts): the page's policy refuses inline style text.

/** The menu's room from the window's edges, in CSS pixels. */
const MARGIN = 4;

/**
 * Where the menu's box stands, its left and top in CSS pixels: its corner at the pointer, on the side of the pointer it
 * fits, as the system's menus open; held inside the window, `MARGIN` from its edges, when it fits neither way.
 */
export function menuPlace(x: number, y: number, width: number, height: number, windowWidth: number, windowHeight: number): [number, number] {
  const along = (at: number, size: number, room: number): number => {
    const start = at + size + MARGIN <= room ? at : at - size;
    return Math.max(MARGIN, Math.min(start, room - size - MARGIN));
  };
  return [along(x, width, windowWidth), along(y, height, windowHeight)];
}

/** What the menu offers at a point: the line under its item, and whether the item plays. */
export interface MenuOffer {
  readonly line: string;
  readonly on: boolean;
}

/** The menu on the page: made once in the layer the layout gives it, opened at each right-click in the plan view. */
export class PlayMenu {
  readonly #window: Window;
  readonly #layer: HTMLElement;
  readonly #box: HTMLElement;
  readonly #item: HTMLButtonElement;
  readonly #line: HTMLElement;
  /** What the item does while the menu is open and its item on. */
  #choose: (() => void) | null = null;
  /** Where the focus goes back when the menu closes. */
  #back: (() => void) | null = null;

  constructor(layer: HTMLElement) {
    const document = layer.ownerDocument;
    const view = document.defaultView;
    if (view === null) throw new Error("The menu needs a layer on a page.");
    this.#window = view;
    this.#layer = layer;
    layer.hidden = true;
    const box = document.createElement("div");
    box.className = "menu";
    const list = document.createElement("div");
    list.setAttribute("role", "menu");
    list.setAttribute("aria-label", "Play from here");
    const item = document.createElement("button");
    item.type = "button";
    item.setAttribute("role", "menuitem");
    item.textContent = "Play from here";
    const line = document.createElement("p");
    line.className = "menu-line";
    line.id = "play-menu-line";
    item.setAttribute("aria-describedby", line.id);
    list.append(item);
    box.append(list, line);
    layer.append(box);
    [this.#box, this.#item, this.#line] = [box, item, line];

    layer.addEventListener("pointerdown", (event) => {
      if (event.target === layer && event.button !== 2) this.close();
    });
    // No press on the layer moves the focus: it stays on the item, or goes where close() puts it (AD-E3-2).
    layer.addEventListener("mousedown", (event) => event.preventDefault());
    layer.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      if (event.target === layer) this.close();
    });
    layer.addEventListener("wheel", (event) => {
      event.preventDefault();
      this.close();
    }, { passive: false });
    // While it is open, Escape and Tab are heard on the window first, wherever the focus is, and go no further: Escape
    // closes it, and Tab keeps the focus on its item, so nothing under the layer takes a key (EA-E3-1, EA-E3-2).
    view.addEventListener("keydown", (event) => {
      if (layer.hidden || (event.key !== "Escape" && event.key !== "Tab")) return;
      event.preventDefault();
      event.stopPropagation();
      if (event.key === "Escape") this.close();
      else item.focus({ preventScroll: true });
    }, true);
    item.addEventListener("click", () => {
      const choose = this.#choose;
      if (choose === null) return;
      this.close();
      choose();
    });
    view.addEventListener("blur", () => this.close());
    view.addEventListener("resize", () => this.close());
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") this.close();
    });
  }

  /** Whether the menu is open: the tool's keys stay off while it is. */
  get open(): boolean {
    return !this.#layer.hidden;
  }

  /** Opens at the pointer, at the page's (`x`, `y`): its line and its item as `offer` says; `choose` runs when the item is taken, `back` when the menu closes. */
  show(x: number, y: number, offer: MenuOffer, choose: () => void, back: () => void): void {
    this.#line.textContent = offer.line;
    this.#item.setAttribute("aria-disabled", String(!offer.on));
    this.#choose = offer.on ? choose : null;
    this.#back = back;
    this.#layer.hidden = false;
    const [left, top] = menuPlace(x, y, this.#box.offsetWidth, this.#box.offsetHeight, this.#window.innerWidth, this.#window.innerHeight);
    this.#box.style.left = `${left}px`;
    this.#box.style.top = `${top}px`;
    this.#item.focus({ preventScroll: true });
  }

  /** Closes the menu, if it is open, and gives the focus back. */
  close(): void {
    if (this.#layer.hidden) return;
    this.#layer.hidden = true;
    this.#choose = null;
    const back = this.#back;
    this.#back = null;
    back?.();
  }
}
