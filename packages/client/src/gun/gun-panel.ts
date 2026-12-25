import type { TunedGun } from "@shamble/sim-worker";
import type { Weapon } from "@shamble/types";
import schemaText from "../../../types/src/generated/content/schema/weapon.schema.json?raw";
import { copyValues, make as makeIn, PlainWords, typedOver } from "../camera/panel-parts.ts";
import { shown, typed } from "../camera/settings.ts";
import { GUN_PLAIN } from "./plain.ts";
import { beside, copyText, GunsHeld, gunSliders, type GunSlider, outside } from "./settings.ts";

// The live gun panel (his order of 2026-12-11: development builds only, modelled on the camera panel, with copy of the
// values): a slider for each of five numbers of the gun in his hand, which Q changes, "Reset" for that gun and "Copy
// values" for all of his. What he tuned on the gun he put away stays in force. Four of the numbers are the simulation's: they are asked of the running match when a slider is let go or a value typed, and the match either
// plays all four from its next tick or keeps the ones it has, and the panel says which. The fifth, the view's kick, is
// the page's own and changes as the slider moves. It saves nothing: the copied text is the way to the content. In a
// chunk of its own, loaded by the page behind the development flag; every text goes through `textContent` or a form
// field's value.

/** What the panel asks of the page. */
export interface GunPanelLink {
  /** Asks the running match to play these four numbers for its gun of this rank; `answered` hears why not, or "". */
  tune(rank: number, numbers: TunedGun, answered: (refusal: string) => void): void;
  /** The view's kick of the gun of this rank from now on. */
  kick(rank: number, strength: number): void;
  /** The ids of the guns the match now plays other numbers for than their content's; "" for none. */
  tuned(ids: string): void;
}

/**
 * Puts the panel into `host` for the match's guns, by rank, to the left of `neighbour`, the camera panel's place. It shows
 * the first; the function given back shows the gun of another rank.
 */
export function mountGunPanel(host: HTMLElement, guns: readonly Weapon[], link: GunPanelLink, neighbour: HTMLElement): (rank: number) => void {
  const document = host.ownerDocument;
  const make = <K extends keyof HTMLElementTagNameMap>(tag: K, text = ""): HTMLElementTagNameMap[K] => makeIn(document, tag, text);
  const sliders = gunSliders(schemaText);
  const held = new GunsHeld(guns);
  const words = new PlainWords(host);
  const copy = copyValues(document, () => copyText(held.guns));
  const title = make("h2");
  host.replaceChildren(title);
  const legend = make("p", guns.length > 1 ? "Live in this match only. Q shows your other gun. Copy values takes both." : "Live in this match only. Copy values to keep them.");
  legend.className = "legend";
  host.append(legend);
  const refused = make("p");
  refused.className = "refused";
  refused.setAttribute("role", "status");

  const rows: { slider: GunSlider; input: HTMLInputElement; value: HTMLOutputElement; note: HTMLElement }[] = [];
  const showOne = ({ slider, value, note }: (typeof rows)[number], number: number): void => {
    value.textContent = shown(slider, number);
    note.textContent = beside(slider.name, number, held.shown.reloadS);
  };
  const show = (): void => {
    const { id, numbers, refusal } = held.shown;
    title.textContent = `Gun: ${id}`;
    refused.textContent = refusal === "" ? "" : `Not taken: ${refusal}.`;
    copy.changed();
    for (const row of rows) {
      row.input.value = String(numbers.wanted[row.slider.name]);
      showOne(row, numbers.wanted[row.slider.name]);
    }
    link.tuned(held.tuned);
  };
  const settled = (refusal: string): void => {
    held.shown.refusal = refusal;
    show();
  };
  /** One number changed by hand: outside the content's limits it is not taken, and the row goes back to what is in force. */
  const change = (slider: GunSlider, value: number): void => {
    const why = outside(slider, value);
    if (why !== "") return settled(why);
    if (slider.name === "recoil_view_kick") {
      held.shown.numbers.setKick(value);
      link.kick(held.shown.rank, value);
      return settled("");
    }
    held.shown.numbers.wanted[slider.name] = value;
    held.ask(link.tune, show);
  };

  for (const slider of sliders) {
    const element = make("div");
    element.className = "row";
    const name = make("span", slider.name);
    words.on(name, GUN_PLAIN[slider.name]);
    const input = make("input");
    input.type = "range";
    input.setAttribute("aria-label", slider.name);
    input.min = String(slider.min);
    input.max = String(slider.max);
    input.step = String(slider.step);
    const value = make("output");
    const note = make("small");
    const row = { slider, input, value, note };
    // While the slider moves only its number follows, and the kick; the simulation is asked once it is let go.
    input.addEventListener("input", () => {
      if (slider.name === "recoil_view_kick") change(slider, Number(input.value));
      else showOne(row, Number(input.value));
    });
    input.addEventListener("change", () => change(slider, Number(input.value)));
    // Let go of the slider once the pointer is up: the keys then reach the game again without a click on the picture.
    input.addEventListener("pointerup", () => input.blur());
    // A typed value may go past the slider's ends, never past the content's; a text that is no number changes nothing.
    typedOver(value, slider.name, (text) => {
      const said = typed(text);
      if (typeof said === "number") change(slider, said + 0);
    });
    element.append(name, input, value, note);
    rows.push(row);
    host.append(element);
  }

  const reset = make("button", "Reset");
  reset.type = "button";
  reset.addEventListener("click", () => {
    const { numbers, rank } = held.shown;
    numbers.wanted = { ...numbers.content };
    numbers.setKick(numbers.content.recoil_view_kick);
    link.kick(rank, numbers.content.recoil_view_kick);
    held.ask(link.tune, show);
    reset.blur();
  });
  const buttons = make("div");
  buttons.className = "presets";
  buttons.append(reset, copy.button);
  host.append(refused, buttons, copy.box, words.box);
  // Beside the camera panel, whose width is its rows': its size is told when it shows, and when it changes.
  new ResizeObserver(() => {
    host.style.setProperty("--beside", `${neighbour.offsetWidth + 16}px`);
  }).observe(neighbour);
  show();
  // The two show and hide together, also when the key was pressed before this one was here.
  host.hidden = neighbour.hidden;
  return (rank) => {
    // A value's box opened since he pressed Q gives its text to the gun it was opened for, before the panel turns.
    if (host.contains(document.activeElement)) (document.activeElement as HTMLElement).blur();
    held.show(rank);
    show();
  };
}
