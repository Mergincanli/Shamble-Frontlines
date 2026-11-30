import type { Camera } from "@shamble/types";
import schemaText from "../../../types/src/generated/content/schema/camera.schema.json?raw";
import "./panel.css";
import { applyPreset, copyText, defaultPreset, onStep, panelSchema, restAngle, restore, setAuto, setNumber, shown, type Slider, typed } from "./settings.ts";

// The live camera panel (change-set 4c, step 5; his queued words of 2026-11-10: a live camera tuning panel from the
// first playable build, with "copy values"). A slider for every number of the camera table, with the limits the
// camera kind's schema gives; "default" (the file's own four preset numbers) and the old game's presets; and "copy
// values", which gives the camera file's own text with the panel's values in it. A value can also be typed (his wish
// of 2026-11-30): a click on it puts a text box in its place. It changes the picture's own copy
// of the table in place and saves nothing: the camera's home is the game's camera file, and the copied text is the
// way there (his TUNE-HOME (b)). Development builds only, loaded by the picture behind the development flag; every
// text goes through `textContent` or a form field's value.

/**
 * Puts the panel into `host` (emptied first) for `table`, the picture's own copy of the camera table. `placed` is
 * the one callback a preset and the reset both end with (camera/settings.ts), so the camera goes to its new place
 * at once instead of easing there.
 */
export function mountPanel(host: HTMLElement, table: Camera, placed: () => void): void {
  const document = host.ownerDocument;
  const schema = panelSchema(schemaText, table);
  const start: Camera = { ...table, presets: table.presets.map((preset) => ({ ...preset })) };
  const make = <K extends keyof HTMLElementTagNameMap>(tag: K, text = ""): HTMLElementTagNameMap[K] => {
    const element = document.createElement(tag);
    if (text !== "") element.textContent = text;
    return element;
  };
  host.replaceChildren();
  host.append(make("h2", "Camera"));

  // "Copy values" says "Copied" only until the table changes again: a text copied earlier is then no longer the
  // panel's values.
  const COPY = "Copy values";
  const copy = make("button", COPY);
  copy.type = "button";

  /** Each slider's controls, to show the table again after a preset or a reset. */
  const rows: { slider: Slider; input: HTMLInputElement; value: HTMLOutputElement; auto: HTMLInputElement | null }[] = [];
  const show = (): void => {
    copy.textContent = COPY;
    for (const { slider, input, value, auto } of rows) {
      const now = table[slider.name];
      if (auto !== null) {
        auto.checked = now === "auto";
        input.disabled = now === "auto";
      }
      // While the angle is the word, its slider stands at the angle the resting view has.
      input.value = String(typeof now === "number" ? now : onStep(slider, restAngle(table)));
      value.textContent = typeof now === "number" ? shown(slider, now) : "auto";
    }
  };
  for (const slider of schema.sliders) {
    const row = make("div");
    row.className = "row";
    row.title = slider.about;
    const input = make("input");
    input.type = "range";
    input.setAttribute("aria-label", slider.name);
    input.min = String(slider.min);
    input.max = String(slider.max);
    input.step = String(slider.step);
    const value = make("output");
    let auto: HTMLInputElement | null = null;
    row.append(make("span", slider.name), input, value);
    if (slider.name === "angle_override_deg") {
      // The angle override is the word "auto" or a number: a box for the word beside the number's slider.
      const box = make("input");
      box.type = "checkbox";
      box.addEventListener("change", () => {
        setAuto(table, slider, box.checked);
        show();
        // The box lets go of the focus as the buttons do: the keys are the game's again without a click on the picture.
        box.blur();
      });
      const word = make("label", "auto");
      word.prepend(box);
      row.append(word);
      auto = box;
    }
    input.addEventListener("input", () => {
      value.textContent = shown(slider, setNumber(table, slider, Number(input.value)));
      copy.textContent = COPY;
    });
    // Let go of the slider once the pointer is up: the keys then reach the game again without a click on the picture.
    input.addEventListener("pointerup", () => input.blur());
    // A typed value: a click on the value puts a text box in its place, the value selected. Enter, or leaving the
    // box, takes the text; Escape drops it. Either way the box goes, the value shows again and the keys are the
    // game's. A text that is no number changes nothing (`typed`); a number is held to the slider's two ends and is
    // not moved onto a step. For the angle a number unticks "auto" and the word auto ticks it.
    value.title = "Click to type a value";
    value.addEventListener("click", () => {
      const box = make("input");
      box.type = "text";
      box.className = "typed";
      box.inputMode = "decimal";
      box.setAttribute("aria-label", `${slider.name}, typed`);
      box.value = value.value;
      let ended = false;
      const end = (take: boolean): void => {
        // Once: a box taken out of the page may be told it lost the focus as well.
        if (ended) return;
        ended = true;
        const said = take ? typed(box.value) : null;
        // The word auto is the angle's alone: typed anywhere else it is no number, and changes nothing.
        const taken = said !== null && (said !== "auto" || auto !== null);
        if (said === "auto" && auto !== null) setAuto(table, slider, true);
        else if (typeof said === "number") setNumber(table, slider, said);
        box.remove();
        value.hidden = false;
        // The whole panel is shown again: the slider goes to the number, the "auto" box follows the angle, and
        // "copy values" no longer says "Copied". A refused text leaves the value as it stood, for him to see.
        if (taken) show();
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
    rows.push({ slider, input, value, auto });
    host.append(row);
  }

  const presets = make("div");
  presets.className = "presets";
  // "default" first: the file's own four preset numbers, beside the file's presets.
  for (const preset of [defaultPreset(start), ...table.presets]) {
    const button = make("button", preset.id);
    button.type = "button";
    button.addEventListener("click", () => {
      applyPreset(table, preset, placed);
      show();
      button.blur();
    });
    presets.append(button);
  }
  const reset = make("button", "Reset");
  reset.type = "button";
  reset.addEventListener("click", () => {
    restore(table, start, placed);
    show();
    reset.blur();
  });
  presets.append(reset);
  host.append(presets);

  // "Copy values": to the clipboard, and into a box to select from when the browser refuses the clipboard.
  const box = make("textarea");
  box.readOnly = true;
  box.hidden = true;
  copy.addEventListener("click", () => {
    const text = copyText(table, schema);
    box.value = text;
    const refused = (): void => {
      box.hidden = false;
      box.select();
    };
    if (navigator.clipboard === undefined) refused();
    else void navigator.clipboard.writeText(text).then(() => (copy.textContent = "Copied"), refused);
    copy.blur();
  });
  host.append(copy, box);
  show();
}
