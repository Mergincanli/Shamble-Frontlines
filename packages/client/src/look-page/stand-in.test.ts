import { expect, test } from "vitest";
import { framing, type Point, towardEye } from "./camera.ts";
import { buildStandIn, RECESSES, TONE_DARK } from "./stand-in.ts";

// The stand-in in plain Node: its triangles, their paint weights and where its recesses face (the plan's A6, G8).

const turned = (v: Point, yaw: number): Point => [v[0] * Math.cos(yaw) + v[2] * Math.sin(yaw), v[1], -v[0] * Math.sin(yaw) + v[2] * Math.cos(yaw)];
const dot = (a: Point, b: Point): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

test("one geometry, three vertices a triangle, each triangle one paint weight of 0 or 1, under 3,000 triangles", () => {
  const { geometry, faces } = buildStandIn();
  const paint = geometry.getAttribute("lookPaint");
  expect(geometry.getIndex()).toBeNull();
  expect(geometry.getAttribute("position").count).toBe(faces.length * 3);
  expect(geometry.getAttribute("lookTone").count).toBe(faces.length * 3);
  expect(faces.length).toBeGreaterThan(100);
  expect(faces.length).toBeLessThan(3000);
  faces.forEach((face, at) => {
    const weights = [paint.getX(at * 3), paint.getX(at * 3 + 1), paint.getX(at * 3 + 2)];
    expect(new Set(weights).size, `triangle ${at}`).toBe(1);
    expect(weights[0], `triangle ${at}`).toBe(face.paint);
  });
});

test("paint sits only in the named recesses and on undersides; tops and sides elsewhere, and the dark parts, carry none", () => {
  const { faces } = buildStandIn();
  for (const face of faces) {
    if (face.paint === 0) expect(face.recess).toBeNull();
    else if (face.recess === "underside") expect(face.normal[1]).toBeLessThan(-0.5);
    else expect(RECESSES).toContain(face.recess);
    if (face.tone === TONE_DARK) expect(face.paint).toBe(0);
  }
  for (const recess of RECESSES) expect(faces.some((face) => face.recess === recess), recess).toBe(true);
  // The vent well's sunken panel, the largest painted area the camera sees, carries paint on its upper face.
  expect(faces.some((face) => face.recess === "vent well" && face.normal[1] > 0.5)).toBe(true);
  // Outside the recesses, no top and no side is painted: the painted half hatches nowhere the light reaches.
  expect(faces.filter((face) => face.recess === null || face.recess === "underside").every((face) => face.paint === 0 || face.normal[1] < -0.5)).toBe(true);
});

test("each recess faces the game's camera at rest: the vent well and the turret rim at every turn, the rest at some", () => {
  const { faces } = buildStandIn();
  const view = framing();
  const yaws = Array.from({ length: 8 }, (_, step) => (step * Math.PI) / 4);
  const seen = (recess: string, yaw: number): boolean =>
    faces.some((face) => face.recess === recess && dot(turned(face.normal, yaw), towardEye(view, turned(face.middle, yaw))) > 0.1);
  for (const recess of RECESSES) expect(yaws.some((yaw) => seen(recess, yaw)), recess).toBe(true);
  for (const recess of ["vent well", "turret rim"]) expect(yaws.every((yaw) => seen(recess, yaw)), recess).toBe(true);
  // Painted undersides tilted down less than about 56° (the barrel's lower side) are seen; a face tilted down past
  // that never faces the camera at rest (the plan's G finding: the sight line is 33.9° below level).
  expect(yaws.some((yaw) => seen("underside", yaw))).toBe(true);
  const steep = faces.filter((face) => face.normal[1] < -Math.sin((57 * Math.PI) / 180));
  expect(steep.length).toBeGreaterThan(0);
  for (const yaw of yaws) {
    expect(steep.some((face) => dot(turned(face.normal, yaw), towardEye(view, turned(face.middle, yaw))) > 0)).toBe(false);
  }
});
