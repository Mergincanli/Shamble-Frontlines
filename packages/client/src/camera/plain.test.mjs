// The camera panel's plain words (change-set 4c-2; his wish of 2026-12-01: what each setting does "in laymen
// terms", as a tooltip on its name). On the game's own camera file and the kind's schema. Plain JavaScript, so that
// it reads the files with Node's own module.
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { readCamera } from "../app/content.ts";
import { PLAIN } from "./plain.ts";
import { panelSchema } from "./settings.ts";

const file = (name) => readFileSync(new URL(`../../../../${name}`, import.meta.url), "utf8");
const SCHEMA = file("packages/types/src/generated/content/schema/camera.schema.json");
const read = readCamera(JSON.parse(file("content/camera/follow.json")));
if (!read.ok) throw new Error(read.problem);
const SLIDERS = panelSchema(SCHEMA, read.value).sliders.map((slider) => slider.name);
const sorted = (list) => [...list].sort();

test("every number of the panel has its plain words, by its name: a number the camera's kind gains fails here until it has them", () => {
  expect(sorted(Object.keys(PLAIN))).toEqual(sorted(SLIDERS));
  expect(SLIDERS).toHaveLength(23);
  // By name, so that a miss says which: the panel reads `PLAIN[slider.name]` and shows it as it stands.
  for (const name of SLIDERS) expect([name, typeof PLAIN[name]]).toEqual([name, "string"]);
});

test("each text is plain: one short line, a capital first and a full stop last, and not the schema's own wording", () => {
  const properties = JSON.parse(SCHEMA).properties;
  for (const name of SLIDERS) {
    const text = PLAIN[name];
    expect([name, /^[A-Z][^\n\r\t]*\.$/.test(text)]).toEqual([name, true]);
    expect([name, text.length > 20 && text.length <= 200]).toEqual([name, true]);
    expect([name, text.trim() === text && !text.includes("  ")]).toEqual([name, true]);
    // The schema's line is the exact one, in the kind's words; the panel's is another, for a reader who tunes by feel.
    expect([name, typeof properties[name].description]).toEqual([name, "string"]);
    expect([name, text === properties[name].description]).toEqual([name, false]);
  }
  // No two numbers share a text: a copied line would explain the wrong number.
  expect(new Set(SLIDERS.map((name) => PLAIN[name])).size).toBe(SLIDERS.length);
});

test("the texts speak of the screen's edges and the mouse, never of a field's name with its unit's ending", () => {
  // A plain text that names a field as the file spells it (`look_ahead_max_m`) is no plain text.
  for (const name of SLIDERS) for (const other of SLIDERS) expect([name, other, PLAIN[name].includes(other)]).toEqual([name, other, false]);
});
