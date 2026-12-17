// The page's copy of the cast, the aim and the shot (cast.ts, world.ts) against the committed text
// crates/devtools/vectors/sights-cases.txt: what the simulation answers to 3,624 cases, by bits (423 of them among
// standing bodies: the dummy and the hit). The same text is
// held to the simulation natively (crates/devtools/tests/sights_cases.rs) and in the game's own module in both
// profiles (packages/sim-worker/boundary/sights.test.mjs); here the copy must give every line of it (check.ts).
// The text's two worlds that are map files are read by the page's own reader. Plain JavaScript, so that it reads
// the file with Node's own module: the page's packages have no Node types.
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { readMap } from "../app/content.ts";
import * as cast from "./cast.ts";
import { FIRST_LINE, checkCases } from "./check.ts";
import { castWorldOf } from "./world.ts";

const text = readFileSync(new URL("../../../../crates/devtools/vectors/sights-cases.txt", import.meta.url), "utf8");
const lines = text.split("\n");

/** The page's own reader on a map file's text: the map, or null. */
function read(file) {
  const map = readMap(JSON.parse(file));
  return map.ok ? map.value : null;
}

/** The line that starts with `start`. */
function line(start) {
  const found = lines.filter((candidate) => candidate.startsWith(start));
  expect(found.length, start).toBe(1);
  return found[0];
}

/**
 * The text with one word of one line changed, and what the check must then say. The word is counted from the
 * line's arrow where it has one (a case's answer), and from its start where it has none (a world's line).
 */
function planted(start, word, change) {
  const theirs = line(start);
  const words = theirs.split(" ");
  const at = Math.max(0, words.indexOf("->")) + word;
  words[at] = change(words[at]);
  expect(words.join(" ")).not.toBe(theirs);
  return [text.replace(`${theirs}\n`, `${words.join(" ")}\n`), `this build gives\n  ${theirs}\nand the file has\n  ${words.join(" ")}`];
}

const word = new DataView(new ArrayBuffer(4));
/** An f32's bits as the text writes them, and the f32 of such bits. */
function hex(value) {
  word.setFloat32(0, value);
  return word.getUint32(0).toString(16).padStart(8, "0");
}
function float(digits) {
  word.setUint32(0, Number.parseInt(digits, 16));
  return word.getFloat32(0);
}
const oneBit = (digits) => (Number.parseInt(digits, 16) ^ 1).toString(16).padStart(8, "0");

test("the copy gives every line of the committed text: each world, each case, each answer by its bits", () => {
  expect(lines[0]).toBe(FIRST_LINE);
  const count = (kind) => lines.filter((candidate) => candidate.startsWith(`${kind} `) && candidate.includes(" -> ")).length;
  expect(["cast", "ray", "floor", "facing", "shot", "body-ray", "body-shot"].map(count)).toEqual([18, 1080, 5, 1024, 1074, 214, 209]);
  // Among the bodies, each answer the copy can give is in the text: a body met by the aim and a shot stopped by one,
  // short of its point and on it.
  const answers = (kind, said) => lines.filter((candidate) => candidate.startsWith(`${kind} `) && candidate.includes(said)).length;
  expect(answers("body-ray", " -> body ")).toBeGreaterThan(50);
  expect(answers("body-shot", " soldier ")).toBeGreaterThan(50);
  expect(lines.filter((candidate) => candidate.startsWith("body-shot ") && / soldier \d+ .* short$/.test(candidate)).length).toBeGreaterThan(5);
  expect(lines.filter((candidate) => candidate.startsWith("body-shot ") && / soldier \d+ .* whole$/.test(candidate)).length).toBeGreaterThan(5);
  expect(lines.filter((candidate) => candidate.startsWith("world ")).map((world) => world.split(" ").slice(1, 3).join(" "))).toEqual([
    "scene document",
    "made document",
    "tall solids",
    "no-box solids",
    "path-box solids",
    "path-ramp solids",
  ]);
  expect(checkCases(text, read)).toBe("");
});

test("the check bites: one bit or one centimetre of an answer, of a world or of a constant is found by its line", () => {
  const next = (digits) => String(Number(digits) + 1);
  const plants = [
    // One bit of a seeded shot's `t`; one centimetre of a named ray's aim; a named cast's shape; a floor's answer;
    // one bit of a facing.
    planted("shot scene seed-shot-0500 ", 8, oneBit),
    planted("ray made box-top ", 3, next),
    planted("cast made tie-ids-18 ", 2, next),
    planted("floor made floor-spot ", 1, () => "no"),
    planted("facing - close-31cm ", 2, oneBit),
    // Among bodies: one centimetre of a named ray's aim on a body; one bit of a seeded shot's `t`; the slot of the
    // body that stops a named shot.
    planted("body-ray made body-side ", 3, next),
    planted("body-shot made seed-body-shot-0100 ", 8, oneBit),
    planted("body-shot made line-on-body ", 10, next),
    // What the page's reader and the copy's world must give for the scene's file: a solid's id in its rank, one
    // bit of a corner, one centimetre of the box. And one bit of each hold the copy holds (a face's, a body's).
    planted("solid 26 ", 2, (id) => `${id}-other`),
    planted("solid 26 ", 4, oneBit),
    planted("box -3200 ", 6, next),
    planted("constants ", 8, oneBit),
    planted("constants ", 10, oneBit),
  ];
  for (const [changed, said] of plants) expect(checkCases(changed, read)).toBe(said);
  // A text of the version before, one cut short, and one with a line that is none of its kinds are each refused.
  expect(checkCases(text.replace(FIRST_LINE, "shamble-sights 1"), read)).toContain("shamble-sights 1");
  expect(checkCases(lines.slice(0, -2).join("\n"), read)).not.toBe("");
  expect(checkCases(text.replace("\ncounts ", "\nsomething else\ncounts "), read)).toContain("something else");
  // A file the page's reader refuses gives no world.
  expect(checkCases(text, () => null)).toContain("world scene document");
  // A case whose rule bits are none of the content's rule sets fails: the f32 is never handed on in their place.
  const shot = `shot scene seed-shot-0500 ${hex(1.36)} `;
  const facing = `facing - close-31cm ${hex(0.3)} `;
  const among = `body-shot made line-on-body ${hex(1.36)} `;
  expect(line(shot)).toContain(" -> ");
  expect(checkCases(text.replace(shot, shot.replace(hex(1.36), hex(1.5))), read)).toContain(" -> no rule set of the content has these bits\n");
  expect(checkCases(text.replace(facing, facing.replace(hex(0.3), hex(0.35))), read)).toContain(" -> no rule set of the content has these bits\n");
  expect(checkCases(text.replace(among, among.replace(hex(1.36), hex(1.5))), read)).toContain(" -> no rule set of the content has these bits\n");
  // A case with more bodies than a soldier table holds besides the one who aims is refused by its line.
  const many = line("body-ray made body-side ").replace(" 1 c1200000 ", " 48 c1200000 ");
  expect(checkCases(text.replace(line("body-ray made body-side "), many), read)).toContain(" -> more bodies than the copy holds\n");
});

test("among bodies the aim ignores a level shot's grace, the shot does not, and a tie goes to the lower slot", () => {
  const f32 = Math.fround;
  const open = castWorldOf(0, 0, [-1000, 0, -1000, 1000, 1000, 1000]);
  const bodies = cast.castBodiesOf(2);
  bodies.size.set([0.35, 1.7, 0.45]);
  bodies.count = 1;
  bodies.slots[0] = 7;
  bodies.feet.set([10, 0, 0]);
  // A level cursor ray 0.3 m over the head: within the grace, which the aim does not use; it meets nothing.
  const aim = new Int32Array(3);
  expect(cast.aimPoint(open, bodies, Float32Array.of(0, 2, 0, 1, 0, 0), aim)).toBe(cast.AIM_NONE);
  expect(cast.aimPoint(open, bodies, Float32Array.of(0, 1, 0, 1, 0, 0), aim)).toBe(cast.AIM_BODY);
  expect(Array.from(aim)).toEqual([965, 100, 0]);
  // His shot along his facing from feet at 0.62 m: the gun at 1.98 m, 0.28 m over the head, and level, so the grace
  // stops it at the body's round, slot 7.
  const path = cast.shotPathOf();
  const feet = Float32Array.of(0, 0.62, 0);
  expect(cast.shotPath(open, bodies, 1.36, 0.3, feet, Float32Array.of(1, 0), cast.NO_AIM_X, 0, 0, 400, path)).toBe(true);
  expect([path.facts[cast.FACT_STOP], path.facts[cast.FACT_SLOT], path.facts[cast.FACT_SHAPE]]).toEqual([cast.STOP_SOLDIER, 7, -1]);
  expect(path.t[0]).toBeCloseTo(9.65, 4);
  expect(path.start[1]).toBeGreaterThan(f32(1.7 + 0.25));
  // Two bodies at one spot: the lower slot, wherever it stands in the list's order of slots.
  bodies.count = 2;
  bodies.slots.set([3, 9]);
  bodies.feet.set([10, 0, 0, 10, 0, 0]);
  expect(cast.shotPath(open, bodies, 1.36, 0.3, feet, Float32Array.of(1, 0), cast.NO_AIM_X, 0, 0, 400, path)).toBe(true);
  expect(path.facts[cast.FACT_SLOT]).toBe(3);
  // A count past the arrays' room reads no body beyond them.
  bodies.count = 5;
  expect(cast.shotPath(open, bodies, 1.36, 0.3, feet, Float32Array.of(1, 0), cast.NO_AIM_X, 0, 0, 400, path)).toBe(true);
  expect(path.facts[cast.FACT_SLOT]).toBe(3);
});

test("the text sees the gun's height narrowed where the copy takes it in", () => {
  // A shot's line carries the gun's height as f32, and the check hands the copy the content's double (check.ts).
  // On these committed shots the start's height is another f32 when the double is added to his feet's height as
  // it is: the text passes only with the narrowing in the copy.
  const shots = lines.filter((candidate) => candidate.startsWith("shot ")).map((shot) => shot.split(" "));
  const moved = shots.filter((parts) => parts[3] === hex(1.36) && hex(float(parts[6]) + 1.36) !== hex(float(parts[6]) + Math.fround(1.36)));
  expect(moved.length).toBeGreaterThan(0);
});

test("a number handed in as a double gives what its f32 gives: the close aim's distance, a reach, a limit", () => {
  const f32 = Math.fround;
  const open = castWorldOf(0, 0, [-1000, 0, -1000, 1000, 1000, 1000]);
  const none = cast.castBodiesOf(0);
  const feet = new Float32Array(3);
  const paths = [cast.shotPathOf(), cast.shotPathOf()];
  // The close aim's distance. The f32 of 0.35 lies below it, and an aim 35 cm from him along x is at exactly that
  // f32: it turns him, as an aim at exactly the distance does, where the double compared as it is would keep him.
  expect(f32(0.35)).toBeLessThan(0.35);
  const turned = [new Float32Array(2), new Float32Array(2)];
  expect(cast.facingToward(0.35, new Float32Array(2), 35, 0, 0, turned[0])).toBe(true);
  expect(cast.facingToward(f32(0.35), new Float32Array(2), 35, 0, 0, turned[1])).toBe(true);
  expect(turned.map((facing) => Array.from(facing))).toEqual([[1, 0], [1, 0]]);
  expect(cast.facingToward(0.35, new Float32Array(2), 34, 0, 0, turned[0])).toBe(false);
  // The same for his shot: it goes to that spot on the floor, not along the facing he keeps.
  const along = new Float32Array([0, 1]);
  expect(cast.shotPath(open, none, 1.36, 0.35, feet, along, 35, 0, 0, 10, paths[0])).toBe(true);
  expect(cast.shotPath(open, none, 1.36, f32(0.35), feet, along, 35, 0, 0, 10, paths[1])).toBe(true);
  expect(paths[0]).toEqual(paths[1]);
  expect(paths[0].facts[cast.FACT_CASE]).toBe(cast.CASE_FLOOR);
  // A reach. With no aim yet he keeps his facing, here (3, 4) across the map, of length 5: the shot goes the
  // reach's f32 over 5 in t, which for 0.3 is another f32 than the double over 5.
  const far = new Float32Array([3, 4]);
  expect(f32(f32(0.3) / 5)).not.toBe(f32(0.3 / 5));
  expect(cast.shotPath(open, none, 1.36, 0.3, feet, far, cast.NO_AIM_X, 0, 0, 0.3, paths[0])).toBe(true);
  expect(cast.shotPath(open, none, 1.36, 0.3, feet, far, cast.NO_AIM_X, 0, 0, f32(0.3), paths[1])).toBe(true);
  expect(paths[0]).toEqual(paths[1]);
  expect([paths[0].facts[cast.FACT_STOP], paths[0].t[0]]).toEqual([cast.STOP_REACH, f32(f32(0.3) / 5)]);
  // A limit. A box's near face stands at the f32 of 0.1 along the ray, which lies above the double: the cast to
  // the limit 0.1 still meets it, at exactly its limit.
  expect(f32(0.1)).toBeGreaterThan(0.1);
  const wall = castWorldOf(1, 0, null);
  wall.min.set([f32(0.1), 0, -1]);
  wall.max.set([2, 1, 1]);
  const ray = new Float32Array([0, 0.5, 0, 1, 0, 0]);
  const met = new Float32Array(2);
  expect([cast.castRay(wall, ray, 0.1, met), cast.castRay(wall, ray, f32(0.1), met.subarray(1))]).toEqual([0, 0]);
  expect(Array.from(met)).toEqual([f32(0.1), f32(0.1)]);
});
