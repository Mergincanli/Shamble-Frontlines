import { numberLimits } from "@shamble/types";
import type { Camera, Preset } from "@shamble/types";
import { canonicalOf } from "./canonical-text.mjs";

// The camera panel's own logic, with no page in it (change-set 4c, step 5): which sliders a camera table has and
// their limits, from the camera kind's generated schema (ADR 0005 CD-3: "minimum and maximum become slider limits");
// what a slider, the "auto" box and a preset do to the table; and the text "copy values" gives. Development builds
// only: the panel is the one caller.

/** The name of a number of the camera table, or the angle override. The sights' word is no slider: its control is a choice. */
export type SliderName = Exclude<keyof Camera, "id" | "presets" | "ads_camera">;

/** A slider's two ends and the step it moves by (the gun panel's sliders have them too, gun/settings.ts). */
export interface Span {
  readonly min: number;
  readonly max: number;
  readonly step: number;
}

/** One slider: its field, its two ends as the schema has them, and its step. */
export interface Slider extends Span {
  readonly name: SliderName;
}

/** The sights' word: what the camera does while he aims. */
export type AdsWord = Camera["ads_camera"];

/** What the panel needs of the camera kind's schema: its sliders, the sights' words, and the header a camera file starts with. */
export interface PanelSchema {
  readonly sliders: readonly Slider[];
  /** The words the sights' word may be, as the schema's `enum` gives them and in its order: the choices of its control. */
  readonly words: readonly AdsWord[];
  readonly format: string;
  readonly version: number;
}

function isObject(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** An own property's value, or undefined. */
function own(node: unknown, key: string): unknown {
  return isObject(node) && Object.hasOwn(node, key) ? node[key] : undefined;
}

/** How many steps a slider has at the least, from end to end. */
const STEPS_AT_LEAST = 500;

/**
 * A slider's step: its range over `STEPS_AT_LEAST`, rounded down to a power of ten. 0.1 for the height's 118 m and
 * 0.001 for a gain's 2, so every number of the game's camera file and of its presets is a place the slider can stand.
 */
function stepOf(min: number, max: number): number {
  return 10 ** Math.floor(Math.log10((max - min) / STEPS_AT_LEAST));
}

/**
 * The panel's sliders from the schema's text, in the order of the table's own members: one for every member the
 * schema gives a number's limits (the angle override's are its number form's), the sights' words, and the kind's
 * `format` and `version`. Throws when the text is no such schema, a number of the table has no limits in it, or the
 * sights' word has no list of words that holds the table's own: the panel then does not open, rather than offer a
 * slider without ends or a choice without the word in force.
 */
export function panelSchema(schemaText: string, table: Camera): PanelSchema {
  const schema: unknown = JSON.parse(schemaText);
  const properties = own(schema, "properties");
  const format = own(own(properties, "format"), "const");
  const version = own(own(properties, "version"), "const");
  if (typeof format !== "string" || typeof version !== "number") throw new Error("the camera's schema names no format and version");
  const sliders: Slider[] = [];
  for (const name of Object.keys(table) as (keyof Camera)[]) {
    if (name === "id" || name === "presets" || name === "ads_camera") continue;
    const property = own(properties, name);
    const forms = own(property, "oneOf");
    const limits = numberLimits(Array.isArray(forms) ? forms[1] : property);
    if (limits === null || limits.low.open || limits.high.open) throw new Error(`the camera's schema gives ${name} no closed limits`);
    sliders.push({ name, min: limits.low.at, max: limits.high.at, step: stepOf(limits.low.at, limits.high.at) });
  }
  // The sights' word is no number: its control is a choice of the words the schema's `enum` gives.
  const words: unknown = own(own(properties, "ads_camera"), "enum");
  if (!Array.isArray(words) || words.length === 0 || !words.every((word) => typeof word === "string") || new Set(words).size !== words.length) {
    throw new Error("the camera's schema gives ads_camera no words to choose from");
  }
  if (!words.includes(table.ads_camera)) throw new Error(`the camera's schema has no word ${JSON.stringify(table.ads_camera)} for ads_camera`);
  return { sliders, words: words as AdsWord[], format, version };
}

/**
 * The sights' word chosen: when `word` is one of the schema's, the table's word becomes it, in place, and the answer
 * is true; any other text changes nothing, and the answer is false.
 */
export function setWord(table: Camera, schema: PanelSchema, word: string): boolean {
  const chosen = schema.words.find((each) => each === word);
  if (chosen === undefined) return false;
  table.ads_camera = chosen;
  return true;
}

/**
 * A slider's number held to its two ends; a number that is none is the low end. A minus zero comes back as 0: the
 * content files' form has no minus zero, and "copy values" writes that form.
 */
export function held(slider: Slider, value: number): number {
  return Number.isFinite(value) ? Math.min(slider.max, Math.max(slider.min, value)) + 0 : slider.min;
}

/** A number as the panel shows it: with the decimals of the slider's step, or in full when it lies between steps. */
export function shown(slider: Span, value: number): string {
  const text = value.toFixed(Math.max(0, -Math.floor(Math.log10(slider.step))));
  return Number(text) === value ? text : String(value);
}

/**
 * A slider moved: its number, held to its ends, is written into the table in place. For the angle override this is
 * the number form; `setAuto` is the word.
 */
export function setNumber(table: Camera, slider: Slider, value: number): number {
  const number = held(slider, value);
  table[slider.name] = number;
  return number;
}

/**
 * What a text typed into a value's box says (his wish of 2026-11-30): a number, the word auto, or nothing (`null`).
 * Spaces at its ends are dropped and one decimal comma is read as a point; then the text must be a plain decimal
 * number: digits with at most one point, and a sign. An exponent, a second comma or point, letters and an empty
 * text are nothing, so a slip of the hand changes no value.
 */
export function typed(text: string): number | "auto" | null {
  const trimmed = text.trim();
  if (trimmed === "auto") return "auto";
  const plain = trimmed.replace(",", ".");
  if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(plain)) return null;
  const value = Number(plain);
  return Number.isFinite(value) ? value : null;
}

/**
 * The view's angle below level while the camera rests and the table's angle is the word auto, in degrees: from the
 * camera's height above its look point and its distance to it along the ground (camera/follow.ts).
 */
export function restAngle(table: Camera): number {
  const ahead = Math.min(table.look_ahead_max_m, Math.max(table.look_ahead_min_m, table.look_ahead_base_m));
  return (Math.atan2(table.height_m - table.look_height_m, table.distance_m + ahead) * 180) / Math.PI;
}

/** A number on a slider's nearest step, held to its ends. */
export function onStep(slider: Slider, value: number): number {
  const decimals = Math.max(0, -Math.floor(Math.log10(slider.step)));
  const steps = Math.round((held(slider, value) - slider.min) / slider.step);
  return held(slider, Number((slider.min + steps * slider.step).toFixed(decimals)));
}

/**
 * The "auto" box: ticked, the angle override is the word; unticked, it is the angle the resting view has now, on
 * the slider's nearest step and within its ends, so the view holds where it is and the slider goes on from there.
 * Returns that angle: where the angle's slider stands either way.
 */
export function setAuto(table: Camera, slider: Slider, auto: boolean): number {
  const angle = onStep(slider, restAngle(table));
  table.angle_override_deg = auto ? "auto" : angle;
  return angle;
}

/**
 * The table's own five preset numbers and its word as a preset named "default": what the panel's first button applies, so the
 * camera file's own place, turn and lens can be picked beside the file's presets. Made from the table the panel was
 * mounted with, so it is the file's own values and never a second copy kept in the file.
 */
export function defaultPreset(table: Camera): Preset {
  return {
    id: "default",
    height_m: table.height_m,
    distance_m: table.distance_m,
    turn_deg: table.turn_deg,
    lens_vertical_fov_deg: table.lens_vertical_fov_deg,
    ads_slide_reach_m: table.ads_slide_reach_m,
    ads_camera: table.ads_camera,
  };
}

/**
 * A preset applied: its five numbers and its word into the table in place, every other number left as it is. Then `placed` is
 * called, once: the camera goes to its new place at once instead of easing there.
 */
export function applyPreset(table: Camera, preset: Preset, placed: () => void): void {
  table.height_m = preset.height_m;
  table.distance_m = preset.distance_m;
  table.turn_deg = preset.turn_deg;
  table.lens_vertical_fov_deg = preset.lens_vertical_fov_deg;
  table.ads_slide_reach_m = preset.ads_slide_reach_m;
  table.ads_camera = preset.ads_camera;
  placed();
}

/**
 * Every number of `from` and its presets into `table` in place: the panel's reset, back to the file's own values.
 * Then `placed` is called, once, as after a preset.
 */
export function restore(table: Camera, from: Camera, placed: () => void): void {
  Object.assign(table, from, { presets: from.presets.map((preset) => ({ ...preset })) });
  placed();
}

/**
 * What "copy values" gives: the camera file's own text with the table's values in it, in the one canonical form
 * (`canonical-text.mjs`), so the game's loader takes it byte for byte as `content/camera/<id>.json`.
 */
export function copyText(table: Camera, schema: PanelSchema): string {
  return canonicalOf({ format: schema.format, version: schema.version, ...table });
}
