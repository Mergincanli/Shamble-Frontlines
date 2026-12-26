// The gun panel's logic on the real weapon schema and the game's own gun. Plain JavaScript, so that it reads both files
// with Node's own module: the page's packages have no Node types.
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { readWeapon } from "../app/content.ts";
import { canonicalText } from "../camera/canonical-text.mjs";
import { shown } from "../camera/settings.ts";
import { GUN_PLAIN } from "./plain.ts";
import { beside, copyText, GUN_NUMBERS, gunNumbers, GunsHeld, gunSliders, outside, TunedNumbers, tunedOf } from "./settings.ts";

const file = (path) => readFileSync(new URL(`../../../../${path}`, import.meta.url), "utf8");
const SCHEMA = file("packages/types/src/generated/content/schema/weapon.schema.json");
/** His two guns by rank, as the page reads them. */
const GUNS = ["smg", "rifle"].map((id) => {
  const read = readWeapon(JSON.parse(file(`content/weapons/${id}.json`)));
  if (!read.ok) throw new Error(read.problem);
  return read.value;
});
const [SMG, RIFLE] = GUNS.map(gunNumbers);
const sliders = gunSliders(SCHEMA);
const slider = (name) => sliders.find((each) => each.name === name);

test("five sliders by his Export's names, each inside the content's range, with the game's own guns on a step of each", () => {
  expect(sliders.map((each) => each.name)).toEqual(["fire_interval_s", "spread_rest_rad", "spread_rest_ads_rad", "sprint_to_fire_delay_s", "recoil_view_kick"]);
  const exported = JSON.parse(file("content/source/testlines-export.json")).values.smg;
  const near = (steps) => Math.abs(steps - Math.round(steps)) < 1e-9;
  for (const { name, min, max, step, limits } of sliders) {
    expect([name, typeof exported[name]]).toEqual([name, "number"]);
    expect([name, min >= limits.low.at && max <= limits.high.at && min < max]).toEqual([name, true]);
    for (const gun of [SMG, RIFLE]) {
      expect([name, gun[name] >= min && gun[name] <= max, near((gun[name] - min) / step)]).toEqual([name, true, true]);
      expect(Number(shown(slider(name), gun[name]))).toBe(gun[name]);
    }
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
  expect(["fire_interval_s", "spread_rest_rad", "spread_rest_ads_rad", "sprint_to_fire_delay_s", "recoil_view_kick"].map((name) => beside(name, 0.1, 0))).toEqual(["600 a minute", "5.7 degrees", "5.7 degrees", "", ""]);
  // A gun of one round fires as fast as it loads, 1.4 s at the soonest for the rifle, until the number is longer than that.
  const [smg, rifle] = new GunsHeld(GUNS).guns;
  expect([smg.reloadS, rifle.reloadS]).toEqual([0, 1.4]);
  expect(beside("fire_interval_s", SMG.fire_interval_s, smg.reloadS)).toBe("833 a minute");
  expect([0.2, 1.39, 1.4, 2].map((value) => beside("fire_interval_s", value, rifle.reloadS))).toEqual(["reload decides", "reload decides", "43 a minute", "30 a minute"]);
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

test("each gun keeps its own: the panel shows the one in his hand, and an answer that comes after Q goes to the gun it was asked for", () => {
  const held = new GunsHeld(GUNS);
  const [smg, rifle] = held.guns;
  const asked = [];
  let settled = 0;
  const ask = () => held.ask((rank, numbers, answered) => asked.push({ rank, numbers, answered }), () => (settled += 1));
  expect([held.shown, held.tuned]).toEqual([smg, ""]);
  held.shown.numbers.wanted.fire_interval_s = 0.3;
  ask();
  // Q before the answer, and a number of the rifle asked too: the first answer is still the SMG's, the second the rifle's.
  held.show(1);
  expect(held.shown).toBe(rifle);
  held.shown.numbers.wanted.sprint_to_fire_delay_s = 1;
  ask();
  expect(asked.map(({ rank, numbers }) => [rank, numbers])).toEqual([[0, { ...tunedOf(SMG), fireIntervalS: 0.3 }], [1, { ...tunedOf(RIFLE), sprintToFireDelayS: 1 }]]);
  asked[0].answered("");
  expect([smg.numbers.inForce, rifle.numbers.inForce, held.tuned, settled]).toEqual([{ ...SMG, fire_interval_s: 0.3 }, RIFLE, "smg", 1]);
  asked[1].answered("");
  held.shown.numbers.setKick(5);
  expect([smg.numbers.inForce.recoil_view_kick, rifle.numbers.inForce, held.tuned]).toEqual([0, { ...RIFLE, sprint_to_fire_delay_s: 1, recoil_view_kick: 5 }, "smg, rifle"]);
  // A refusal of the SMG's that comes while the rifle is shown is the SMG's, to be read once he takes it up again.
  held.show(0);
  held.shown.numbers.wanted.fire_interval_s = 0.01;
  ask();
  held.show(1);
  asked[2].answered("no");
  expect([smg.refusal, rifle.refusal, smg.numbers.wanted.fire_interval_s]).toEqual(["no", "", 0.3]);
  // Read, and gone with the next Q; a rank with no gun takes none away.
  held.show(0);
  held.show(2);
  expect(smg.refusal).toBe("no");
  held.show(1);
  expect(smg.refusal).toBe("");
  // A rank with no gun, and a match with one gun: the panel keeps the one it shows. With none it does not open.
  held.show(2);
  expect(held.shown).toBe(rifle);
  const one = new GunsHeld(GUNS.slice(0, 1));
  one.show(1);
  expect(one.shown.id).toBe("smg");
  expect(() => new GunsHeld([])).toThrow("no gun to tune");
});

test("the copied text: his Export's names under each gun's id, in the content's one form, and where the SMG's sights spread is from", () => {
  const held = new GunsHeld(GUNS);
  Object.assign(held.guns[0].numbers.inForce, { fire_interval_s: 0.2, recoil_view_kick: 2.5 });
  held.guns[1].numbers.setKick(4);
  const text = copyText(held.guns);
  expect(canonicalText(text)).toBe(text);
  const { note, ...values } = JSON.parse(text);
  expect(values).toEqual({ "rifle.fire_interval_s": 0.2, "rifle.recoil_view_kick": 4, "rifle.spread_rest_ads_rad": 0.006, "rifle.spread_rest_rad": 0.022, "rifle.sprint_to_fire_delay_s": 0.25, "smg.fire_interval_s": 0.2, "smg.recoil_view_kick": 2.5, "smg.spread_rest_ads_rad": 0, "smg.spread_rest_rad": 0, "smg.sprint_to_fire_delay_s": 0.15 });
  expect(note).toContain("The smg's spread_rest_ads_rad starts at the word SPREAD-SIGHTS (b), 0");
  // That is the SMG's alone: the rifle's is the Export's own number.
  expect(JSON.parse(file("content/source/testlines-export.json")).values.rifle.spread_rest_ads_rad).toBe(RIFLE.spread_rest_ads_rad);
});

test("each number has its plain words, one short line and not the schema's", () => {
  const { properties } = JSON.parse(SCHEMA);
  expect(Object.keys(GUN_PLAIN)).toEqual([...GUN_NUMBERS]);
  for (const name of GUN_NUMBERS) {
    const text = GUN_PLAIN[name];
    expect([name, /^[A-Z][^\n\r\t]*\.$/.test(text), text.length <= 200, text === properties[name].description]).toEqual([name, true, true, false]);
  }
});
