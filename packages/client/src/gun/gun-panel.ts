import type { TunedGun } from "@shamble/sim-worker";
import type { Weapon } from "@shamble/types";
import schemaText from "../../../types/src/generated/content/schema/weapon.schema.json?raw";
import { copyValues, make as makeIn, PlainWords, typedOver } from "../camera/panel-parts.ts";
import { shown, typed } from "../camera/settings.ts";
import { GUN_PLAIN } from "./plain.ts";
import { beside, copyText, gunNumbers, gunSliders, type GunSlider, outside, TunedNumbers } from "./settings.ts";

// The live gun panel (his order of 2026-12-11: development builds only, modelled on the camera panel, with copy of the
// values): a slider for each of five numbers of the gun he starts with, whichever is in his hand, "Reset" and "Copy values". Four of them are the
// simulation's: they are asked of the running match when a slider is let go or a value typed, and the match either
// plays all four from its next tick or keeps the ones it has, and the panel says which. The fifth, the view's kick, is
// the page's own and changes as the slider moves. It saves nothing: the copied text is the way to the content. In a
// chunk of its own, loaded by the page behind the development flag; every text goes through `textContent` or a form
// field's value.

/** What the panel asks of the page. */
export interface GunPanelLink {
  /** Asks the running match to play these four numbers; `answered` hears why not, or "". */
  tune(numbers: TunedGun, answered: (refusal: string) => void): void;
  /** The view's kick from now on. */
  kick(strength: number): void;
  /** Whether the match now plays other numbers than its content's. */
  tuned(live: boolean): void;
}

/** Puts the panel into `host` for the match's gun, to the left of `neighbour`, the camera panel's place. */
export function mountGunPanel(host: HTMLElement, gun: Weapon, link: GunPanelLink, neighbour: HTMLElement): void {
  const document = host.ownerDocument;
  const make = <K extends keyof HTMLElementTagNameMap>(tag: K, text = ""): HTMLElementTagNameMap[K] => makeIn(document, tag, text);
  const sliders = gunSliders(schemaText);
  const numbers = new TunedNumbers(gunNumbers(gun));
  const words = new PlainWords(host);
  const copy = copyValues(document, () => copyText(gun.id, numbers.inForce));
  host.replaceChildren(make("h2", `Gun: ${gun.id}`));
  const legend = make("p", `Live in this match only, and for the ${gun.id} only. Copy values to keep them.`);
  legend.className = "legend";
  host.append(legend);
  const refused = make("p");
  refused.className = "refused";
  refused.setAttribute("role", "status");

  const rows: { slider: GunSlider; input: HTMLInputElement; value: HTMLOutputElement; note: HTMLElement }[] = [];
  const showOne = ({ slider, value, note }: (typeof rows)[number], number: number): void => {
    value.textContent = shown(slider, number);
    note.textContent = beside(slider.name, number);
  };
  const show = (): void => {
    copy.changed();
    for (const row of rows) {
      row.input.value = String(numbers.wanted[row.slider.name]);
      showOne(row, numbers.wanted[row.slider.name]);
    }
    link.tuned(numbers.tuned);
  };
  const settled = (refusal: string): void => {
    refused.textContent = refusal === "" ? "" : `Not taken: ${refusal}.`;
    show();
  };
  /** One number changed by hand: outside the content's limits it is not taken, and the row goes back to what is in force. */
  const change = (slider: GunSlider, value: number): void => {
    const why = outside(slider, value);
    if (why !== "") return settled(why);
    if (slider.name === "recoil_view_kick") {
      numbers.setKick(value);
      link.kick(value);
      return settled("");
    }
    numbers.wanted[slider.name] = value;
    numbers.ask(link.tune, settled);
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
    numbers.wanted = { ...numbers.content };
    numbers.setKick(numbers.content.recoil_view_kick);
    link.kick(numbers.content.recoil_view_kick);
    numbers.ask(link.tune, settled);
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
}
