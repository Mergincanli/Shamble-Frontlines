import { expect, test } from "vitest";
import { DARK, GROUND, hatchedLightness, LEAST_LIGHTNESS, lightnessOf, linearOf, PAGE_VALUES, tonesOf } from "./values.ts";

// The page's tones against the decided lightness rule (LOOK_V2 §11: no large unit area darker than about lightness 30;
// the plan's revision 2, A5). The drawing reads exactly these tones (ink.ts takes them from tonesOf).

test("the dark parts' #4D4843 sits at lightness 30.9, and the ground above the rule", () => {
  expect(lightnessOf(linearOf(DARK))).toBeCloseTo(30.9, 1);
  expect(lightnessOf(linearOf(GROUND))).toBeGreaterThan(LEAST_LIGHTNESS);
});

test("every tone of every unit colour keeps lightness 30 or more, the deepest is #4D4843, and the tones only darken", () => {
  for (const colour of [PAGE_VALUES.bodyRed, PAGE_VALUES.steel, DARK]) {
    const tones = tonesOf(colour);
    expect(tones).toHaveLength(4);
    for (const tone of tones) expect(lightnessOf(tone), colour.toString(16)).toBeGreaterThanOrEqual(LEAST_LIGHTNESS);
    expect(tones[3]).toEqual(linearOf(DARK));
    const [lit, mid, shadow] = tones.map((tone) => lightnessOf(tone));
    expect(lit).toBeGreaterThanOrEqual((mid ?? 0) - 0.5);
    expect(mid).toBeGreaterThanOrEqual((shadow ?? 0) - 0.5);
  }
});

test("the strokes read by lightness on the shadow tone, and a hatched area averages near lightness 30 (his Advisor's Q3)", () => {
  const stroke = lightnessOf(linearOf(PAGE_VALUES.strokeColour));
  const [, , shadow, deepest] = tonesOf(PAGE_VALUES.bodyRed);
  expect(lightnessOf(shadow ?? [0, 0, 0]) - stroke).toBeGreaterThanOrEqual(6);
  expect(PAGE_VALUES.strokeColour).not.toBe(0x000000);
  expect(hatchedLightness(shadow ?? [0, 0, 0])).toBeGreaterThanOrEqual(28.5);
  expect(hatchedLightness(deepest ?? [0, 0, 0])).toBeGreaterThanOrEqual(28.5);
});

test("the body's red shows its own colour in the lit tone, tinted only by the sun", () => {
  const [lit] = tonesOf(PAGE_VALUES.bodyRed);
  expect(Math.abs(lightnessOf(lit ?? [0, 0, 0]) - lightnessOf(linearOf(PAGE_VALUES.bodyRed)))).toBeLessThan(1.5);
});
