// The helpers, under the inspector's numbers in its aside (EDITOR_V2.md section 8, E4b): the sketch underlay's controls.
// "Choose image" opens the browser's own file chooser, its file input hidden and its value cleared after each choice, so
// the same file chosen again is read again. With a sketch in, its rows show: x and z of its low corner and its width,
// typed in metres as the inspector's numbers are (Enter or Tab takes, Escape puts back; a width over 0); how see-through
// it is, a slider from opaque to 90 per cent; Fit, back into the bounds; Remove. Its inputs' names are its own, never the
// inspector's (x, z, width). Made with DOM calls, every text set as text, styled by classes from tool.css alone.
import { shown } from "../view/plan-math.ts";
import type { Placement } from "../view/underlay.ts";
import { metres, NOT_A_NUMBER } from "./inspector.ts";

/** A typed number of the sketch: its low corner's x or z, or its width, in metres. */
export type SketchField = "x" | "z" | "width";

/** A typed width of the sketch that is not over 0. */
export const SKETCH_WIDTH = "Type a width over 0 m for the sketch.";

/** What the helpers ask of the page. */
export interface HelpersHost {
  /** A file he chose for the sketch. */
  chooseSketch(file: File): void;
  /** The sketch moved, sized or made more or less see-through. */
  laySketch(change: Partial<Placement>): void;
  /** Fit: the sketch back into the bounds. */
  fitSketch(): void;
  /** Remove: the sketch dropped. */
  removeSketch(): void;
  /** A sentence for the status line. */
  say(text: string): void;
}

/** What a typed number of the sketch changes, or why not: a text that is no number of metres, or a width not over 0. */
export function typedSketch(field: SketchField, text: string): { readonly ok: true; readonly change: Partial<Placement> } | { readonly ok: false; readonly problem: string } {
  const value = metres(text);
  if (value === null) return { ok: false, problem: NOT_A_NUMBER };
  if (field === "width" && value <= 0) return { ok: false, problem: SKETCH_WIDTH };
  return { ok: true, change: field === "x" ? { x: value } : field === "z" ? { z: value } : { width: value } };
}

/** A number of metres in a field, to the millimetre: the fit's sums may carry more. */
const inMillimetres = (value: number): string => shown(Math.round(value * 1000) / 1000);

/** One typed row of the sketch: its input, and whether it holds text typed and not yet taken. */
interface Row {
  readonly input: HTMLInputElement;
  dirty: boolean;
}

/** The helpers on the page: built once, under what the inspector built in the same aside. */
export class Helpers {
  readonly #host: HelpersHost;
  readonly #rows: HTMLElement;
  readonly #fields = new Map<SketchField, Row>();
  readonly #seeThrough: HTMLInputElement;
  #shown: Placement | null = null;

  constructor(root: HTMLElement, host: HelpersHost) {
    this.#host = host;
    const make = <K extends keyof HTMLElementTagNameMap>(tag: K, className = "", text = ""): HTMLElementTagNameMap[K] => {
      const element = root.ownerDocument.createElement(tag);
      if (className !== "") element.className = className;
      if (text !== "") element.textContent = text;
      return element;
    };
    const button = (text: string, title: string, press: () => void): HTMLButtonElement => {
      const made = make("button", "", text);
      made.type = "button";
      made.title = title;
      made.addEventListener("click", press);
      return made;
    };
    const section = make("section", "helpers");
    section.setAttribute("aria-label", "Sketch underlay");
    const file = make("input");
    file.type = "file";
    file.accept = "image/png,image/jpeg";
    file.name = "sketch-file";
    file.hidden = true;
    file.setAttribute("aria-label", "The sketch's file");
    file.addEventListener("change", () => {
      const chosen = file.files?.[0];
      file.value = "";
      if (chosen !== undefined) host.chooseSketch(chosen);
    });
    // The sketch's rows, shown with a sketch in.
    this.#rows = make("div", "sketch-rows");
    this.#rows.hidden = true;
    for (const field of ["x", "z", "width"] as const) {
      const label = make("label", "row");
      const input = make("input");
      input.type = "text";
      input.inputMode = "decimal";
      input.autocomplete = "off";
      input.spellcheck = false;
      input.name = `sketch-${field}`;
      input.setAttribute("aria-label", `sketch ${field}`);
      label.append(make("span", "name", field), input, make("span", "unit", "m"));
      this.#rows.append(label);
      const row: Row = { input, dirty: false };
      this.#fields.set(field, row);
      input.addEventListener("input", () => {
        row.dirty = true;
      });
      input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") this.#take(field, row);
        else if (event.key === "Escape") {
          this.#putBack(field, row);
          input.blur();
        }
      });
      input.addEventListener("blur", () => {
        if (row.dirty) this.#take(field, row);
      });
    }
    const see = make("label", "row see");
    const slider = make("input");
    slider.type = "range";
    [slider.min, slider.max, slider.step] = ["0", "90", "5"];
    slider.name = "sketch-see-through";
    slider.setAttribute("aria-label", "see-through");
    slider.addEventListener("input", () => host.laySketch({ opacity: 1 - Number(slider.value) / 100 }));
    this.#seeThrough = slider;
    see.append(make("span", "name", "see-through"), slider);
    const buttons = make("div", "sketch-buttons");
    buttons.append(button("Fit", "The sketch back into the level's bounds, fitted by its sides", () => host.fitSketch()), button("Remove", "The sketch dropped from under the plan view", () => host.removeSketch()));
    this.#rows.append(see, buttons);
    section.append(make("h2", "helpers-title", "Sketch underlay"), button("Choose image", "A PNG or a JPEG under the plan view, to draw over; never saved", () => file.click()), file, this.#rows);
    root.append(section);
  }

  /** Shows where the sketch lies and how see-through it is, or no rows with no sketch in; a field being typed keeps its text. */
  show(placed: Placement | null): void {
    this.#shown = placed;
    this.#rows.hidden = placed === null;
    for (const [field, row] of this.#fields) if (!row.dirty) this.#putBack(field, row);
    if (placed !== null) this.#seeThrough.value = String(Math.round((1 - placed.opacity) * 100));
  }

  /** The sketch's number back in a field, its typed text dropped. */
  #putBack(field: SketchField, row: Row): void {
    row.dirty = false;
    row.input.value = this.#shown === null ? "" : inMillimetres(this.#shown[field]);
  }

  /** A field's text taken: the sketch laid anew, or the number put back with the reason in the status line. */
  #take(field: SketchField, row: Row): void {
    row.dirty = false;
    if (this.#shown === null) return;
    const typed = typedSketch(field, row.input.value);
    if (typed.ok) this.#host.laySketch(typed.change);
    else this.#host.say(typed.problem);
    this.#putBack(field, row);
  }
}
