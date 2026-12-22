import "./panel.css";

// The pieces the two development panels share, the camera's (camera/panel.ts) and the gun's (gun/gun-panel.ts): a
// name's plain words, a value typed over, and "copy values". Moved out of the camera panel as they were when the gun's
// came. Development builds only: the panels are the two callers. Every text goes through `textContent` or a form field's
// value.

/** How long the mouse rests on a name before its plain words show, in milliseconds (his "5 seconds or more"). */
const TIP_AFTER_MS = 5000;

/** A new element of `document`, with `text` in it when there is one. */
export function make<K extends keyof HTMLElementTagNameMap>(document: Document, tag: K, text = ""): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  if (text !== "") element.textContent = text;
  return element;
}

/**
 * A panel's plain words: one box for the whole panel, a child of the panel (`box`, the caller's to add last) and of no
 * row. The mouse resting on a name for `TIP_AFTER_MS` fills it with that name's text and places it under the name, or
 * above it where the window ends; it goes when the mouse leaves the name, when the panel scrolls or hides, and with the
 * panel. One timer a hover, and nothing in a frame.
 */
export class PlainWords {
  readonly box: HTMLParagraphElement;
  readonly #host: HTMLElement;
  readonly #view: Window | null;
  /** A hidden panel shows no plain words, and a hover that was waiting when it hid brings none up later. */
  readonly #hidden = new MutationObserver(() => {
    if (this.#host.hidden) this.hide();
  });
  #waiting: number | undefined;

  constructor(host: HTMLElement) {
    this.#host = host;
    this.#view = host.ownerDocument.defaultView;
    this.box = make(host.ownerDocument, "p");
    this.box.className = "tip";
    this.box.setAttribute("role", "tooltip");
    this.box.hidden = true;
    host.addEventListener("scroll", this.hide);
    this.#hidden.observe(host, { attributes: true, attributeFilter: ["hidden"] });
  }

  /** The mouse on `name` brings up `text`. */
  on(name: HTMLElement, text: string): void {
    name.addEventListener("pointerenter", () => {
      this.hide();
      this.#waiting = this.#view?.setTimeout(() => {
        this.#waiting = undefined;
        this.box.textContent = text;
        this.box.hidden = false;
        const at = name.getBoundingClientRect();
        const under = at.bottom + 4;
        const tall = this.box.getBoundingClientRect().height;
        this.box.style.left = `${at.left}px`;
        this.box.style.top = `${under + tall > (this.#view?.innerHeight ?? 0) ? at.top - tall - 4 : under}px`;
      }, TIP_AFTER_MS);
    });
    name.addEventListener("pointerleave", this.hide);
  }

  /** No plain words, and none on their way. */
  readonly hide = (): void => {
    if (this.#waiting !== undefined) this.#view?.clearTimeout(this.#waiting);
    this.#waiting = undefined;
    this.box.hidden = true;
  };

  /** The panel goes. */
  end(): void {
    this.hide();
    this.#hidden.disconnect();
    this.#host.removeEventListener("scroll", this.hide);
  }
}

/**
 * A value that can be typed: a click on it puts a text box in its place, the value selected. Enter, or leaving the box,
 * hands its text to `take`; Escape drops it. Either way the box goes, the value shows again and the keys are the game's.
 */
export function typedOver(value: HTMLOutputElement, label: string, take: (text: string) => void): void {
  value.title = "Click to type a value";
  value.addEventListener("click", () => {
    const box = make(value.ownerDocument, "input");
    box.type = "text";
    box.className = "typed";
    box.inputMode = "decimal";
    box.setAttribute("aria-label", `${label}, typed`);
    box.value = value.value;
    let ended = false;
    const end = (taken: boolean): void => {
      // Once: a box taken out of the page may be told it lost the focus as well.
      if (ended) return;
      ended = true;
      box.remove();
      value.hidden = false;
      if (taken) take(box.value);
    };
    box.addEventListener("keydown", (event) => {
      if (event.key === "Enter") end(true);
      else if (event.key === "Escape") end(false);
    });
    box.addEventListener("blur", () => end(true));
    value.hidden = true;
    value.after(box);
    box.focus();
    box.select();
  });
}

/**
 * "Copy values": `text()` to the clipboard, and into a box to select from when the browser refuses the clipboard. The
 * button says "Copied" only until `changed`: a text copied earlier is then no longer the panel's values.
 */
export function copyValues(document: Document, text: () => string): { readonly button: HTMLButtonElement; readonly box: HTMLTextAreaElement; changed(): void } {
  const COPY = "Copy values";
  const button = make(document, "button", COPY);
  button.type = "button";
  const box = make(document, "textarea");
  box.readOnly = true;
  box.hidden = true;
  button.addEventListener("click", () => {
    box.value = text();
    const refused = (): void => {
      box.hidden = false;
      box.select();
    };
    if (navigator.clipboard === undefined) refused();
    else void navigator.clipboard.writeText(box.value).then(() => (button.textContent = "Copied"), refused);
    button.blur();
  });
  return {
    button,
    box,
    changed: () => {
      button.textContent = COPY;
    },
  };
}
