import { expect, test } from "vitest";
import { readFlags } from "./flags.ts";

test("no query: the game's own settings", () => {
  expect(readFlags("", false)).toEqual({ devtools: false, forceWebGL: false, padBytes: 0, runLabel: "", replaySteps: 0 });
  expect(readFlags("", true)).toEqual({ devtools: true, forceWebGL: false, padBytes: 0, runLabel: "", replaySteps: 0 });
});

test("?replay-steps is one to six digits and nothing else, in development builds only", () => {
  expect(readFlags("?replay-steps=300", true).replaySteps).toBe(300);
  expect(readFlags("?replay-steps=0", true).replaySteps).toBe(0);
  expect(readFlags("?replay-steps=999999", true).replaySteps).toBe(999_999);
  expect(readFlags("?replay-steps=300", false).replaySteps).toBe(0);
  // What `Number` would take and a count of steps is not: an exponent, a hex number, a sign, a fraction, spaces, a
  // seventh digit, nothing.
  for (const steps of ["1e5", "0x10", "+5", "-1", "1.5", " 7", "7 ", "1000000", "", "abc"]) {
    expect(readFlags(`?replay-steps=${encodeURIComponent(steps)}`, true).replaySteps, steps).toBe(0);
  }
});

test("?backend=webgl forces the fallback in every build; other values do not", () => {
  expect(readFlags("?backend=webgl", false).forceWebGL).toBe(true);
  expect(readFlags("?backend=webgpu", true).forceWebGL).toBe(false);
  expect(readFlags("?backend=WEBGL", true).forceWebGL).toBe(false);
});

test("the padding and the run label exist in development builds only", () => {
  expect(readFlags("?pad=4096&run=brave-4k", true)).toMatchObject({ padBytes: 4096, runLabel: "brave-4k" });
  expect(readFlags("?pad=4096&run=brave-4k", false)).toMatchObject({ padBytes: 0, runLabel: "" });
});

test("a padding or a label that makes no sense is ignored", () => {
  for (const pad of ["-1", "1.5", "abc", "1048577", "1e99"]) {
    expect(readFlags(`?pad=${pad}`, true).padBytes, pad).toBe(0);
  }
  expect(readFlags("?pad=1048576", true).padBytes).toBe(1_048_576);
  for (const label of ["a b", "<script>", "x".repeat(41), ""]) {
    expect(readFlags(`?run=${encodeURIComponent(label)}`, true).runLabel, label).toBe("");
  }
});
