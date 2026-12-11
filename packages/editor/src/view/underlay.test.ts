// The sketch's place (underlay.ts): `fitUnderlay` lays an image of any sides into the bounds' footprint, its sides' ratio
// kept and centred, touching the bounds on two sides, a wide image their width and a tall one their length;
// `underlayRect` puts it on the canvas by the view's left, top and scale, its height following its decoded sides.
import type { Bounds } from "@shamble/client/map";
import { expect, test } from "vitest";
import { fitUnderlay, type Sides, type Underlay, underlayRect } from "./underlay.ts";

/** The test scene's bounds: 112 m along x, 48 m along z. */
const BOUNDS: Bounds = { min: [-32, 0, -24], max: [80, 20, 24] };

/** An image of these sides, as the plan view reads it. */
const image = (width: number, height: number): Underlay["image"] => ({ width, height }) as Sides as Underlay["image"];

test("a wide image spans the bounds' width, centred along z, its sides' ratio kept", () => {
  expect(fitUnderlay(BOUNDS, { width: 4000, height: 1000 })).toEqual({ x: -32, z: -14, width: 112 });
  expect(fitUnderlay(BOUNDS, { width: 64, height: 32 })).toEqual({ x: -24, z: -24, width: 96 });
});

test("a tall image spans the bounds' length, centred along x; one of the bounds' own ratio fills them", () => {
  expect(fitUnderlay(BOUNDS, { width: 32, height: 64 })).toEqual({ x: 12, z: -24, width: 24 });
  expect(fitUnderlay(BOUNDS, { width: 1, height: 16_384 })).toEqual({ x: 24 - 48 / 16_384 / 2, z: -24, width: 48 / 16_384 });
  expect(fitUnderlay(BOUNDS, { width: 112, height: 48 })).toEqual({ x: -32, z: -24, width: 112 });
});

test("on the canvas the sketch starts at its low corner, by the view's left, top and scale, its height from its decoded sides", () => {
  const view = { left: -40, top: -30, scale: 4 };
  expect(underlayRect(view, { image: image(64, 32), sides: { width: 64, height: 32 }, x: -24, z: -24, width: 96, opacity: 0.5 })).toEqual([64, 24, 384, 192]);
  // A sketch shrunk to be drawn keeps its place and its length: 8,192 by 4,096 drawn from 4,096 by 2,048 is the same 2 to 1.
  expect(underlayRect(view, { image: image(4096, 2048), sides: { width: 8192, height: 4096 }, x: -24, z: -24, width: 96, opacity: 0.5 })).toEqual([64, 24, 384, 192]);
  // A strip of 16,384 by 1 drawn from 4,096 by 1, its shorter side rounded up to a pixel, is 16,384 times as long as wide, not 4,096 (TE-E4B-2).
  expect(underlayRect(view, { image: image(4096, 1), sides: { width: 16_384, height: 1 }, x: -32, z: 0, width: 112, opacity: 0.5 })).toEqual([32, 120, 448, 448 / 16_384]);
  expect(underlayRect({ left: 0, top: 0, scale: 0.5 }, { image: image(32, 64), sides: { width: 32, height: 64 }, x: 12, z: -24, width: 24, opacity: 1 })).toEqual([6, -12, 12, 24]);
});
