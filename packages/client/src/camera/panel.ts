import type { Camera } from "@shamble/types";
import schemaText from "../../../types/src/generated/content/schema/camera.schema.json?raw";
import "./panel.css";
import type { FollowCamera } from "./follow.ts";
import { inUse, wordInUse } from "./in-use.ts";
import { PLAIN, PLAIN_WORD } from "./plain.ts";
import { applyPreset, copyText, defaultPreset, onStep, panelSchema, restAngle, restore, setAuto, setNumber, setWord, shown, type Slider, typed } from "./settings.ts";

// The live camera panel (change-set 4c, step 5; his queued words of 2026-11-10: a live camera tuning panel from the
// first playable build, with "copy values"). A slider for every number of the camera table, with the limits the
// camera kind's schema gives; "default" (the file's own four preset numbers) and the old game's presets; and "copy
// values", which gives the camera file's own text with the panel's values in it. A value can also be typed (his wish
// of 2026-11-30): a click on it puts a text box in its place. The mouse held on a name brings up what its number
// does, in plain words (his wish of 2026-12-01; camera/plain.ts). It changes the picture's own copy
// of the table in place and saves nothing: the camera's home is the game's camera file, and the copied text is the
// way there (his TUNE-HOME (b)). Development builds only, loaded by the picture behind the development flag; every
// text goes through `textContent` or a form field's value.

/** How long a name stays yellow after the last frame its number was in use, in milliseconds. */
const LIT_MS = 200;
/** How long the mouse rests on a name before its plain words show, in milliseconds (his "5 seconds or more"). */
const TIP_AFTER_MS = 5000;
/** What stops a mounted panel's marking of its names, by its host: a second mount on a host ends the first's. */
const mounted = new WeakMap<HTMLElement, () => void>();

/**
 * Puts the panel into `host` (emptied first) for `table`, the picture's own copy of the camera table. `placed` is
 * the one callback a preset and the reset both end with (camera/settings.ts), so the camera goes to its new place
 * at once instead of easing there. `live` is the follow camera the picture draws by: the panel reads from it which
 * numbers are in use, and shows their names in yellow.
 */
export function mountPanel(host: HTMLElement, table: Camera, placed: () => void, live: FollowCamera): void {
  // A panel mounted before on this host stops lighting its names: its rows are about to go.
  mounted.get(host)?.();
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
  const legend = make("p", "A name is yellow while its number is in use.");
  legend.className = "legend";
  host.append(legend);

  // A name's plain words: one box for the whole panel, a child of the panel and of no row. The mouse resting on a
  // name for `TIP_AFTER_MS` fills it with that number's text and places it under the name, or above it where the
  // window ends; it goes when the mouse leaves the name, when the panel scrolls and with the panel. One timer a
  // hover, and nothing in a frame.
  const view = document.defaultView;
  const tip = make("p");
  tip.className = "tip";
  tip.setAttribute("role", "tooltip");
  tip.hidden = true;
  let waiting: number | undefined;
  const untip = (): void => {
    if (waiting !== undefined) view?.clearTimeout(waiting);
    waiting = undefined;
    tip.hidden = true;
  };
  const tipFor = (name: HTMLElement, text: string): void => {
    untip();
    waiting = view?.setTimeout(() => {
      waiting = undefined;
      tip.textContent = text;
      tip.hidden = false;
      const at = name.getBoundingClientRect();
      const under = at.bottom + 4;
      const tall = tip.getBoundingClientRect().height;
      tip.style.left = `${at.left}px`;
      tip.style.top = `${under + tall > (view?.innerHeight ?? 0) ? at.top - tall - 4 : under}px`;
    }, TIP_AFTER_MS);
  };
  host.addEventListener("scroll", untip);

  // "Copy values" says "Copied" only until the table changes again: a text copied earlier is then no longer the
  // panel's values.
  const COPY = "Copy values";
  const copy = make("button", COPY);
  copy.type = "button";

  // The sights' word (change-set 4d's sights): no slider but a choice of the schema's words, in a row of its own
  // after the sliders, where the table holds it.
  const choice = make("select");
  choice.setAttribute("aria-label", "ads_camera");
  for (const word of schema.words) {
    const option = make("option", word);
    option.value = word;
    choice.append(option);
  }

  /** Each slider's controls, to show the table again after a preset or a reset. */
  const rows: { slider: Slider; name: HTMLSpanElement; input: HTMLInputElement; value: HTMLOutputElement; auto: HTMLInputElement | null }[] = [];
  const show = (): void => {
    copy.textContent = COPY;
    choice.value = table.ads_camera;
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
    const input = make("input");
    input.type = "range";
    input.setAttribute("aria-label", slider.name);
    input.min = String(slider.min);
    input.max = String(slider.max);
    input.step = String(slider.step);
    const value = make("output");
    let auto: HTMLInputElement | null = null;
    const name = make("span", slider.name);
    name.addEventListener("pointerenter", () => tipFor(name, PLAIN[slider.name]));
    name.addEventListener("pointerleave", untip);
    row.append(name, input, value);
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
    rows.push({ slider, name, input, value, auto });
    host.append(row);
  }
  const wordRow = make("div");
  wordRow.className = "row";
  const wordName = make("span", "ads_camera");
  wordName.addEventListener("pointerenter", () => tipFor(wordName, PLAIN_WORD));
  wordName.addEventListener("pointerleave", untip);
  // A word chosen goes into the table at once, and the choice lets go of the focus as the buttons do: the keys are
  // the game's again without a click on the picture.
  choice.addEventListener("change", () => {
    if (setWord(table, schema, choice.value)) copy.textContent = COPY;
    choice.value = table.ads_camera;
    choice.blur();
  });
  wordRow.append(wordName, choice);
  host.append(wordRow);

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
  host.append(copy, box, tip);
  show();

  // The names in yellow (his wish of 2026-11-30 and his YELLOW (c)): while the panel is shown, each of the browser's
  // frames asks which numbers are in use (camera/in-use.ts) and marks their names; a name keeps its mark for
  // `LIT_MS` after its last frame in use, so a short event can be read. The page is written to only when a name's
  // mark changes, and nothing runs while the panel is hidden: showing it starts the frames again.
  if (view === null) return;
  // The names to mark: each slider's, then the sights' word's, whose state follows the sliders' in `states`.
  const names: readonly HTMLSpanElement[] = [...rows.map((row) => row.name), wordName];
  const states = new Uint8Array(names.length);
  const lit = new Uint8Array(names.length);
  const until = new Float64Array(names.length);
  let turnBefore = live.turnTarget;
  let running = false;
  let gone = false;
  const mark = (timeMs: number): void => {
    if (gone || host.hidden) {
      running = false;
      return;
    }
    const turned = live.turnTarget !== turnBefore;
    turnBefore = live.turnTarget;
    inUse(schema.sliders, table, live, turned, states);
    states[rows.length] = wordInUse(live) ? 1 : 0;
    for (let at = 0; at < names.length; at += 1) {
      if (states[at] === 1) until[at] = timeMs + LIT_MS;
      const on = timeMs < (until[at] ?? 0) ? 1 : 0;
      if (on !== lit[at]) {
        lit[at] = on;
        names[at]?.classList.toggle("in-use", on === 1);
      }
    }
    view.requestAnimationFrame(mark);
  };
  const wake = (): void => {
    if (gone || running || host.hidden) return;
    running = true;
    turnBefore = live.turnTarget;
    view.requestAnimationFrame(mark);
  };
  const watcher = new MutationObserver(() => {
    // A hidden panel shows no plain words, and a hover that was waiting when it hid brings none up later.
    if (host.hidden) untip();
    wake();
  });
  watcher.observe(host, { attributes: true, attributeFilter: ["hidden"] });
  mounted.set(host, () => {
    gone = true;
    watcher.disconnect();
    untip();
    host.removeEventListener("scroll", untip);
  });
  wake();
}
