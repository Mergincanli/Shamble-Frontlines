// The gun panel's logic on the real weapon schema and the game's own gun. Plain JavaScript, so that it reads both files
// with Node's own module: the page's packages have no Node types.
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { readWeapon } from "../app/content.ts";
import { canonicalText } from "../camera/canonical-text.mjs";
import { shown } from "../camera/settings.ts";
import { GUN_PLAIN } from "./plain.ts";
import { beside, copyText, GUN_NUMBERS, gunNumbers, gunSliders, outside, TunedNumbers, tunedOf } from "./settings.ts";

const file = (path) => readFileSync(new URL(`../../../../${path}`, import.meta.url), "utf8");
const SCHEMA = file("packages/types/src/generated/content/schema/weapon.schema.json");
const read = readWeapon(JSON.parse(file("content/weapons/smg.json")));
if (!read.ok) throw new Error(read.problem);
const SMG = gunNumbers(read.value);
const sliders = gunSliders(SCHEMA);
const slider = (name) => sliders.find((each) => each.name === name);

test("five sliders by his Export's names, each inside the content's range, with the game's own gun on a step of each", () => {
  expect(sliders.map((each) => each.name)).toEqual(["fire_interval_s", "spread_rest_rad", "spread_rest_ads_rad", "sprint_to_fire_delay_s", "recoil_view_kick"]);
  const exported = JSON.parse(file("content/source/testlines-export.json")).values.smg;
  for (const { name, min, max, step, limits } of sliders) {
    expect([name, typeof exported[name]]).toEqual([name, "number"]);
    expect([name, min >= limits.low.at && max <= limits.high.at && min < max]).toEqual([name, true]);
    const steps = (SMG[name] - min) / step;
    expect([name, SMG[name] >= min && SMG[name] <= max, Math.abs(steps - Math.round(steps)) < 1e-9]).toEqual([name, true, true]);
    expect(Number(shown(slider(name), SMG[name]))).toBe(SMG[name]);
  }
  // The slider's fastest is one the simulation takes: over a tick of a thirtieth.
  expect(slider("fire_interval_s").min).toBeGreaterThan(1 / 30);
  expect(() => gunSliders('{"properties": {}}')).toThrow("the weapon's schema gives fire_interval_s no limits");
});

test("a number the content could not hold is named with its ends; one past the slider but inside the range is not", () => {
  const cases = [
    ["fire_interval_s", 0, "fire_interval_s goes from just over 0 to 10"],
    ["fire_interval_s", 10.01, "fire_interval_s goes from just over 0 to 10"],
    ["fire_interval_s", 10, ""],
    ["fire_interval_s", 0.001, ""],
    ["spread_rest_rad", -0.01, "spread_rest_rad goes from 0 to 1.5"],
    ["spread_rest_ads_rad", 1.5, ""],
    ["recoil_view_kick", 20, ""],
    ["recoil_view_kick", 20.5, "recoil_view_kick goes from 0 to 20"],
  ];
  for (const [name, value, words] of cases) expect([name, value, outside(slider(name), value)]).toEqual([name, value, words]);
  expect(["fire_interval_s", "spread_rest_rad", "spread_rest_ads_rad", "sprint_to_fire_delay_s", "recoil_view_kick"].map((name) => beside(name, 0.1))).toEqual(["600 a minute", "5.7 degrees", "5.7 degrees", "", ""]);
  expect(beside("fire_interval_s", SMG.fire_interval_s)).toBe("833 a minute");
});

test("the numbers in force are the last the match took: a refusal goes back to them once nothing later is out; the kick never waits", () => {
  const numbers = new TunedNumbers(SMG);
  const out = [];
  const heard = [];
  const ask = () => numbers.ask((asked, answered) => out.push({ asked, answered }), (refusal) => heard.push([refusal, numbers.wanted.fire_interval_s, numbers.inForce.fire_interval_s]));
  numbers.wanted.fire_interval_s = 0.2;
  ask();
  expect(out[0].asked).toEqual({ ...tunedOf(SMG), fireIntervalS: 0.2 });
  expect([numbers.tuned, numbers.inForce.fire_interval_s]).toEqual([false, 0.072]);
  // Two more are asked before the first is answered, the second of them one the match refuses.
  numbers.wanted.fire_interval_s = 0.3;
  ask();
  numbers.wanted.fire_interval_s = 5;
  ask();
  numbers.setKick(4);
  expect([numbers.tuned, numbers.inForce.recoil_view_kick]).toEqual([true, 4]);
  out[0].answered("");
  out[1].answered("");
  out[2].answered("no");
  expect(heard).toEqual([["", 5, 0.2], ["", 5, 0.3], ["no", 0.3, 0.3]]);
  expect(numbers.inForce).toEqual({ ...SMG, fire_interval_s: 0.3, recoil_view_kick: 4 });
  // Back to the content's: nothing is tuned.
  numbers.wanted = { ...numbers.content };
  numbers.setKick(0);
  ask();
  out[3].answered("");
  expect([numbers.tuned, numbers.inForce]).toEqual([false, SMG]);
  expect(numbers.content).toEqual(SMG);
});

test("the copied text: his Export's names under the gun's id, in the content's one form, and where the sights spread is from", () => {
  const text = copyText("smg", { ...SMG, fire_interval_s: 0.2, recoil_view_kick: 2.5 });
  expect(canonicalText(text)).toBe(text);
  const { note, ...values } = JSON.parse(text);
  expect(values).toEqual({ "smg.fire_interval_s": 0.2, "smg.recoil_view_kick": 2.5, "smg.spread_rest_ads_rad": 0, "smg.spread_rest_rad": 0, "smg.sprint_to_fire_delay_s": 0.15 });
  expect(note).toContain("SPREAD-SIGHTS (b)");
});

test("each number has its plain words, one short line and not the schema's", () => {
  const { properties } = JSON.parse(SCHEMA);
  expect(Object.keys(GUN_PLAIN)).toEqual([...GUN_NUMBERS]);
  for (const name of GUN_NUMBERS) {
    const text = GUN_PLAIN[name];
    expect([name, /^[A-Z][^\n\r\t]*\.$/.test(text), text.length <= 200, text === properties[name].description]).toEqual([name, true, true, false]);
  }
});
