// The snap step's rules (snap.ts): a typed step is a number of metres as the inspector reads one, a point or a comma
// before its decimals, held to the document's millimetre (0.0125 is 0.013, 0.0005 is 0.001), from 0.001 to 10 m, and
// anything else is no step; [ and ] go from any step, a typed one too, to the nearest preset strictly finer or coarser,
// the step itself past either end; the presets are steps he could type.
import { describe, expect, test } from "vitest";
import { CORNER_PER_METRE, onGrid } from "../document/rules.ts";
import { readStep, SNAP_STEPS, STEP_RANGE, stepNear } from "./snap.ts";

describe("a step he types", () => {
  test("a number of metres from 0.001 to 10, with a point or a comma, is that step", () => {
    const steps: [string, number][] = [
      ["0.1", 0.1],
      ["0.01", 0.01],
      ["0,25", 0.25],
      [" 2 ", 2],
      ["10", 10],
      ["0.001", 0.001],
      [".5", 0.5],
      ["+7.5", 7.5],
    ];
    for (const [text, step] of steps) expect(readStep(text), text).toBe(step);
  });

  test("held to the millimetre, as a snapped corner is, so every step lies on the document's grid", () => {
    expect(readStep("0.0125")).toBe(0.013);
    expect(readStep("0.0005")).toBe(0.001);
    expect(readStep("0.0437")).toBe(0.044);
    expect(readStep("9.9995")).toBe(10);
    for (let millimetres = 1; millimetres <= 10_000; millimetres += 7) {
      expect(onGrid(readStep(String(millimetres / 1000)) ?? Number.NaN, CORNER_PER_METRE), String(millimetres)).toBe(millimetres);
    }
  });

  test("anything else is no step: under the millimetre once held to it, nothing or less, past 10 m, or no number", () => {
    const refused = ["0.0004", "-0.0004", "0", "-1", "10.001", "", "   ", "abc", "1e-3", "0.1.2", "0.5 m", "Infinity", "NaN", "0x1", "1,5,0"];
    for (const text of refused) expect(readStep(text), text).toBeNull();
  });

  test("the sentence names the reach a typed step has, and its example is a step", () => {
    expect(STEP_RANGE).toContain("from 0.001 to 10");
    expect([readStep("0.001"), readStep("10"), readStep("0.1")]).toEqual([0.001, 10, 0.1]);
  });
});

describe("[ and ] from any step", () => {
  test("from each preset, the next preset either way; the finest and the coarsest stay", () => {
    SNAP_STEPS.forEach((preset, at) => {
      expect(stepNear(preset, true), `${preset} finer`).toBe(SNAP_STEPS[Math.max(0, at - 1)]);
      expect(stepNear(preset, false), `${preset} coarser`).toBe(SNAP_STEPS[Math.min(SNAP_STEPS.length - 1, at + 1)]);
    });
  });

  test("from a typed step, the nearest preset strictly finer or coarser, and the step itself past either end", () => {
    expect([stepNear(0.3, true), stepNear(0.3, false)]).toEqual([0.25, 0.5]);
    expect([stepNear(0.003, true), stepNear(0.003, false)]).toEqual([0.003, 0.01]);
    expect([stepNear(10, true), stepNear(10, false)]).toEqual([2, 10]);
    expect([stepNear(0.013, true), stepNear(0.013, false)]).toEqual([0.01, 0.05]);
  });

  test("the presets, finest first, are each a step he could type", () => {
    expect([...SNAP_STEPS]).toEqual([0.01, 0.05, 0.1, 0.25, 0.5, 1, 2]);
    for (const preset of SNAP_STEPS) expect(readStep(String(preset)), String(preset)).toBe(preset);
  });
});
