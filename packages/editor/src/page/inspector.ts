// The inspector, the tool's typed numbers (EDITOR_V2.md section 8, E2; plan-e2 section 2, "The inspector (typed
// numbers)"): for the selected shape its id and type, read only, then x and z of its footprint's low corner, its width
// (along x), length (along z) and height, and its bottom, how high it sits (his decision of 5 November,
// EDITOR_V2.md:175-176); for a ramp, four buttons for the side it rises toward. With nothing selected, the same six
// numbers for the level's bounds. For the selected spawn (E3b) four: x and z of its point, its bottom (the point's
// height) and its facing in degrees, the other rows hidden; a hidden row takes no number (`typedCommand`), and the range
// of a facing is the rules' to refuse. A field takes its number on Enter or when the focus leaves it (Tab), as one command;
// Escape puts the number back. A text that is no number, or a number a rule refuses, changes nothing: the field shows
// the level's number again and the status line says why, in the rule's own sentence (as the camera panel's typed
// values, panel.ts). A number takes a point or a comma before its decimals. Sums are made in whole millimetres when the
// numbers lie on them (plan-math.ts, `exact`), so a corner typed on the grid stays on it; a number off the grid is the
// rules' to refuse.
import type { Bounds, Shape, Spawn, Toward } from "@shamble/client/map";
import type { Command } from "../document/commands.ts";
import type { LevelView } from "../document/level.ts";
import { type Selection, shapeOf, spawnOf } from "../document/selection.ts";
import { exact, shown } from "../view/plan-math.ts";

/** A typed number of a shape or of the level's bounds. */
export type Field = "x" | "z" | "width" | "length" | "height" | "bottom";
/** A typed number of a spawn: its point's x and z, its bottom (the point's height) and its facing in degrees. */
export type SpawnField = "x" | "z" | "bottom" | "facing";

/** The rows a shape and the bounds show, and a spawn's, in their order on the page. */
const SHAPE_ROWS: readonly Field[] = ["x", "z", "width", "length", "height", "bottom"];
const SPAWN_ROWS: readonly SpawnField[] = ["x", "z", "bottom", "facing"];
/** The inspector's rows, built once: a shape's six, then a spawn's facing. */
const FIELDS: readonly (Field | SpawnField)[] = [...SHAPE_ROWS, "facing"];

/** What the inspector shows: the selected shape or spawn, or the level's bounds with nothing selected. */
export type Shown = { readonly list: "shapes"; readonly entry: Shape } | { readonly list: "spawns"; readonly entry: Spawn } | { readonly list: "bounds"; readonly entry: Bounds };

/** The rows the inspector shows for `shown`: a shape's or the bounds' six, or a spawn's four. */
export const rowsOf = (shown: Shown): readonly (Field | SpawnField)[] => (shown.list === "spawns" ? SPAWN_ROWS : SHAPE_ROWS);

/** The sides a ramp rises toward, in the order of their buttons. */
const SIDES: readonly Toward[] = ["+x", "+z", "-x", "-z"];

/** A typed text that is no number of metres, and a facing's that is no number of degrees. */
export const NOT_A_NUMBER = "Type a number of metres, such as 2.5, with a point or a comma before the decimals.";
export const NOT_DEGREES = "Type a number of degrees, such as 90, with a point or a comma before the decimals.";

/** What a typed field gives: the command to run, none when the number is the one the level holds, or why not. */
export type Typed = { readonly ok: true; readonly command: Command | null } | { readonly ok: false; readonly problem: string };

type Three = [number, number, number];

/** A typed number of metres: a sign, digits and one decimal mark, a point or a comma; anything else is none. */
export function metres(text: string): number | null {
  const plain = text.trim().replace(",", ".");
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(plain)) return null;
  const value = Number(plain);
  return Number.isFinite(value) ? value + 0 : null;
}

/** The axis a field reads: x for x and width, z for z and length, y for height and bottom. */
const axisOf = (field: Field): 0 | 1 | 2 => (field === "x" || field === "width" ? 0 : field === "z" || field === "length" ? 2 : 1);

/** A field's number in a box from `min` to `max`. */
function valueOf(min: readonly number[], max: readonly number[], field: Field): number {
  const axis = axisOf(field);
  const [low, high] = [min[axis] ?? 0, max[axis] ?? 0];
  return field === "x" || field === "z" || field === "bottom" ? low : exact(high, 0, low);
}

/** The box with one field typed: a corner moves the box whole, its size kept; a size moves the far side alone. */
function typedBox(min: Readonly<Three>, max: Readonly<Three>, field: Field, value: number): { readonly min: Three; readonly max: Three } {
  const axis = axisOf(field);
  const [low, high]: [Three, Three] = [[...min], [...max]];
  if (field === "x" || field === "z" || field === "bottom") {
    low[axis] = value;
    high[axis] = exact(value, max[axis], min[axis]);
  } else {
    high[axis] = exact(min[axis], value, 0);
  }
  return { min: low, max: high };
}

const same = (a: readonly number[], b: readonly number[]): boolean => a.every((value, at) => value === b[at]);

/** The command one typed field gives for the selected shape, or for the level's bounds. */
export function fieldCommand(selected: Shape | Bounds, field: Field, text: string): Typed {
  const value = metres(text);
  if (value === null) return { ok: false, problem: NOT_A_NUMBER };
  const { min, max } = typedBox(selected.min, selected.max, field, value);
  if (same(min, selected.min) && same(max, selected.max)) return { ok: true, command: null };
  if (!("id" in selected)) return { ok: true, command: { kind: "bounds", value: { min, max } } };
  return { ok: true, command: { kind: "change", list: "shapes", id: selected.id, value: { ...selected, min, max } } };
}

/** The command one typed field gives for the selected spawn: one coordinate of its point, the rest kept, or its facing. */
export function spawnFieldCommand(spawn: Spawn, field: SpawnField, text: string): Typed {
  const value = metres(text);
  if (value === null) return { ok: false, problem: field === "facing" ? NOT_DEGREES : NOT_A_NUMBER };
  const at: Three = [...spawn.at];
  if (field !== "facing") at[field === "x" ? 0 : field === "z" ? 2 : 1] = value;
  const facing = field === "facing" ? value : spawn.facing_deg;
  if (same(at, spawn.at) && facing === spawn.facing_deg) return { ok: true, command: null };
  return { ok: true, command: { kind: "change", list: "spawns", id: spawn.id, value: { ...spawn, at, facing_deg: facing } } };
}

/** The command a typed row gives for what the inspector shows; a row it does not show for that (`rowsOf`) gives none. */
export function typedCommand(shown: Shown, row: Field | SpawnField, text: string): Typed {
  if (shown.list === "spawns") return row === "width" || row === "length" || row === "height" ? { ok: true, command: null } : spawnFieldCommand(shown.entry, row, text);
  return row === "facing" ? { ok: true, command: null } : fieldCommand(shown.entry, row, text);
}

/** A row's number for what the inspector shows, or null for a row it does not show for that. */
function numberOf(shown: Shown, row: Field | SpawnField): number | null {
  if (shown.list !== "spawns") return row === "facing" ? null : valueOf(shown.entry.min, shown.entry.max, row);
  const { at, facing_deg } = shown.entry;
  return row === "x" ? at[0] : row === "z" ? at[2] : row === "bottom" ? at[1] : row === "facing" ? facing_deg : null;
}

/** What the inspector asks of the page. */
export interface InspectorHost {
  /** Runs a command; the page redraws on a change and says a refusal itself. */
  run(command: Command): void;
  /** Shows a sentence in the status line. */
  say(text: string): void;
}

/** One typed field: its row on the page, its box, and whether it holds a text not yet taken. */
interface Row {
  readonly label: HTMLElement;
  readonly input: HTMLInputElement;
  dirty: boolean;
}

/** The inspector on the page: built once, shown again after every change. */
export class Inspector {
  readonly #title: HTMLElement;
  readonly #rows = new Map<Field | SpawnField, Row>();
  readonly #sides: HTMLElement;
  readonly #sideButtons = new Map<Toward, HTMLButtonElement>();
  readonly #host: InspectorHost;
  #selected: Shown | null = null;

  constructor(root: HTMLElement, host: InspectorHost) {
    this.#host = host;
    const make = <K extends keyof HTMLElementTagNameMap>(tag: K, className = ""): HTMLElementTagNameMap[K] => {
      const element = root.ownerDocument.createElement(tag);
      if (className !== "") element.className = className;
      return element;
    };
    this.#title = make("h2", "inspector-title");
    root.append(this.#title);
    for (const field of FIELDS) {
      const label = make("label", "row");
      const name = make("span", "name");
      name.textContent = field;
      const input = make("input");
      input.type = "text";
      input.inputMode = "decimal";
      input.autocomplete = "off";
      input.spellcheck = false;
      input.name = field;
      input.setAttribute("aria-label", field);
      const unit = make("span", "unit");
      unit.textContent = field === "facing" ? "°" : "m";
      label.append(name, input, unit);
      root.append(label);
      const row: Row = { label, input, dirty: false };
      this.#rows.set(field, row);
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
    this.#sides = make("div", "sides");
    const sidesName = make("span", "name");
    sidesName.textContent = "rises toward";
    this.#sides.append(sidesName);
    for (const side of SIDES) {
      const button = make("button");
      button.type = "button";
      button.textContent = side;
      button.setAttribute("aria-label", `rises toward ${side}`);
      button.addEventListener("click", () => this.#turn(side));
      this.#sideButtons.set(side, button);
      this.#sides.append(button);
    }
    root.append(this.#sides);
  }

  /** Shows the selected shape or spawn of `level`, or its bounds when `selection` names neither; a field being typed keeps its text. */
  show(level: LevelView, selection: Selection | null): void {
    const [shape, spawn] = [shapeOf(level, selection), spawnOf(level, selection)];
    const shownNow: Shown = shape !== undefined ? { list: "shapes", entry: shape } : spawn !== undefined ? { list: "spawns", entry: spawn } : { list: "bounds", entry: level.bounds };
    this.#selected = shownNow;
    this.#title.textContent = shape !== undefined ? `${shape.type === "box" ? "Box" : "Ramp"} ${shape.id}` : spawn !== undefined ? `Spawn ${spawn.id}` : "The level's bounds";
    const rows = rowsOf(shownNow);
    for (const [field, row] of this.#rows) {
      row.label.hidden = !rows.includes(field);
      if (!row.dirty) this.#putBack(field, row);
    }
    this.#sides.hidden = shape?.type !== "ramp";
    for (const [side, button] of this.#sideButtons) button.setAttribute("aria-pressed", String(shape?.type === "ramp" && shape.rises_toward === side));
  }

  /** The level's number back in a field, its typed text dropped; a hidden row holds none. */
  #putBack(field: Field | SpawnField, row: Row): void {
    row.dirty = false;
    const value = this.#selected === null ? null : numberOf(this.#selected, field);
    row.input.value = value === null ? "" : shown(value);
  }

  /** A field's text taken: its command run, or the number put back with the reason in the status line. */
  #take(field: Field | SpawnField, row: Row): void {
    const selected = this.#selected;
    row.dirty = false;
    if (selected === null) return;
    const typed = typedCommand(selected, field, row.input.value);
    if (!typed.ok) this.#host.say(typed.problem);
    else if (typed.command !== null) this.#host.run(typed.command);
    // Taken, the page has shown the level again; refused or unchanged, the level's own number comes back.
    this.#putBack(field, row);
  }

  /** The selected ramp turned to rise toward `side`, as one change. */
  #turn(side: Toward): void {
    const ramp = this.#selected?.list === "shapes" ? this.#selected.entry : undefined;
    if (ramp?.type !== "ramp" || ramp.rises_toward === side) return;
    this.#host.run({ kind: "change", list: "shapes", id: ramp.id, value: { ...ramp, rises_toward: side } });
  }
}
