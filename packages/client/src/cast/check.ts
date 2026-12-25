import type { MapDocument } from "@shamble/types";
import type { CastWorld } from "./world.ts";
import * as cast from "./cast.ts";
import { AIM_HEIGHT_MAX_CM, AIM_REACH_CM, buildCastWorld, castWorldOf } from "./world.ts";

// The copy held to the committed text (change-set 4d, the aim line): crates/devtools/vectors/sights-cases.txt is
// what the simulation answers to 3,651 cases, 443 of them among standing bodies (the dummy and the hit), each input
// and each answer by its bits (its writer:
// crates/devtools/src/sights_cases.rs). `checkCases` reads that text, builds each of its worlds, asks the copy
// every case and writes the line the copy gives: the text passes when every line is the file's own. It answers as
// the game's own check of the same text does (the test-only module's `sights_cases`): "" when nothing differs,
// and the first line that does, from both sides. For tests only, under Node and in the browsers: nothing on the
// page calls it, so no build ships it (cast/fence.test.mjs). It reads no file and names no reader of a map: the
// text and the reader are its arguments.

/** The text's first line: its format and version. */
export const FIRST_LINE = "shamble-sights 2";

/** A shape's form as the text writes it, by the world's form number. */
const FORMS = ["box", "ramp+x", "ramp-x", "ramp+z", "ramp-z"];

/**
 * The rule sets the text's cases use, as content holds them: the gun's height and the close aim's distance, in
 * doubles. A case line carries the f32 of each; the copy is handed the doubles, as the page hands it the movement
 * table's own numbers, and must still give the line. A line whose bits are none of these fails the check: the
 * f32 itself is never handed on in their place.
 */
const RULE_SETS: readonly (readonly [number, number])[] = [
  [1.36, 0.3],
  [1.36, 0],
  [1.36, 2],
  [1, 0.3],
  [1.75, 0.3],
];

const floats = new Float32Array(1);
const words = new Uint32Array(floats.buffer);

/** An f32's bits as the text writes them: eight hexadecimal digits. */
function hex(value: number): string {
  floats[0] = value;
  return (words[0] ?? 0).toString(16).padStart(8, "0");
}

/** The f32 of eight hexadecimal digits. */
function float(word: string | undefined): number {
  words[0] = Number.parseInt(word ?? "", 16);
  return floats[0] ?? Number.NaN;
}

/** `count` f32 numbers from `parts`, starting at `from`, into `into` by their bits (a number that is none keeps its own). */
function fill(into: Float32Array, parts: readonly string[], from: number, count: number): void {
  const bits = new Uint32Array(into.buffer, into.byteOffset, count);
  for (let k = 0; k < count; k += 1) bits[k] = Number.parseInt(parts[from + k] ?? "", 16);
}

function hexes(values: Float32Array): string {
  return Array.from(values, hex).join(" ");
}

function whole(word: string | undefined): number {
  return Number.parseInt(word ?? "", 10);
}

function differs(ours: string, theirs: string): string {
  return `this build gives\n  ${ours}\nand the file has\n  ${theirs}`;
}

/** A world's lines after its header, as the text writes them: the box, the floor, and one line a solid. */
function told(world: CastWorld): string[] {
  const lines = [world.hasBox ? `box ${world.box.join(" ")}` : "box none", `floor ${hex(world.floor)} shapes ${world.count}`];
  for (let index = 0; index < world.count; index += 1) {
    const form = FORMS[world.form[index] ?? -1] ?? "?";
    const low = hexes(world.min.subarray(3 * index, 3 * index + 3));
    lines.push(`solid ${index} ${world.ids[index] ?? "?"} ${form} ${low} ${hexes(world.max.subarray(3 * index, 3 * index + 3))}`);
  }
  return lines;
}

/** A solids-only world, filled from its lines: `box`, `floor` and one line a solid. */
function filled(lines: readonly string[]): CastWorld {
  const box = (lines[0] ?? "").split(" ");
  const floor = (lines[1] ?? "").split(" ");
  const world = castWorldOf(lines.length - 2, float(floor[1]), box[1] === "none" ? null : box.slice(1).map(whole));
  for (let index = 0; index < world.count; index += 1) {
    const parts = (lines[2 + index] ?? "").split(" ");
    world.ids[index] = parts[2] ?? "?";
    world.form[index] = Math.max(0, FORMS.indexOf(parts[3] ?? ""));
    fill(world.min.subarray(3 * index), parts, 4, 3);
    fill(world.max.subarray(3 * index), parts, 7, 3);
  }
  return world;
}

const ray = new Float32Array(6);
const one = new Float32Array(1);
const two = new Float32Array(2);
const pair = new Float32Array(2);
const three = new Float32Array(3);
const cm = new Int32Array(3);
const path = cast.shotPathOf();
/** A case's bodies: room for every row of a soldier table (48) but the one who aims or shoots. */
const bodies = cast.castBodiesOf(47);
/** No body: the cases of the text's first version, cast among none. */
const none = cast.castBodiesOf(0);

/**
 * A case's bodies into `bodies`, from its line's `parts` at `from`: the cylinder's three sizes by their bits, the
 * count, then each one's feet; their slots 1 onward (his own, slot 0, is none of them). The place of the part after
 * them, or -1 for a count the copy does not hold.
 */
function bodiesOf(parts: readonly string[], from: number): number {
  const count = whole(parts[from + 3]);
  if (!(count >= 0 && count <= bodies.slots.length)) return -1;
  fill(bodies.size, parts, from, 3);
  bodies.count = count;
  for (let k = 0; k < count; k += 1) bodies.slots[k] = k + 1;
  fill(bodies.feet, parts, from + 4, 3 * count);
  return from + 4 + 3 * count;
}

/** A shot's answer as the text writes it, from the copy's path. */
function pathAnswer(): string {
  const aims = ["keep", "floor", "shape"][path.facts[cast.FACT_CASE] ?? -1] ?? "?";
  const stops = ["reach -", "floor -", `shape ${path.facts[cast.FACT_SHAPE]}`, `soldier ${path.facts[cast.FACT_SLOT]}`];
  const stop = stops[path.facts[cast.FACT_STOP] ?? -1] ?? "?";
  const short = path.facts[cast.FACT_SHORT] === 1 ? "short" : "whole";
  return `${aims} ${hexes(path.start)} ${hexes(path.direction)} ${hexes(path.t)} ${stop} ${hexes(path.aim)} ${hexes(path.stop)} ${short}`;
}

/** An aim's answer as the text writes it: what it lies on and where, or `none`. */
function aimAnswer(from: number): string {
  const lies = ["none", "hit", "ground", "body"][from] ?? "?";
  return from === cast.AIM_NONE ? lies : `${lies} ${cm.join(" ")}`;
}

/** The line the copy gives for a case: what the file asks, then the copy's own answer. */
function answered(worlds: ReadonlyMap<string, CastWorld>, asked: string): string {
  const parts = asked.split(" ");
  const world = worlds.get(parts[1] ?? "");
  if (parts[0] === "facing") {
    // facing - <name> <close aim> <centre x z> <the facing he has, x z> <aim x y z>
    const rules = RULE_SETS.find(([, zone]) => hex(zone) === parts[3]);
    if (rules === undefined) return `${asked} -> no rule set of the content has these bits`;
    fill(two, parts, 4, 2);
    const turned = cast.facingToward(rules[1], two, whole(parts[8]), whole(parts[9]), whole(parts[10]), pair);
    const facing = turned ? hexes(pair) : `${parts[6]} ${parts[7]}`;
    return `${asked} -> ${facing === `${parts[6]} ${parts[7]}` ? "kept" : "turned"} ${facing}`;
  }
  if (world === undefined) return `${asked} -> no world of that name`;
  if (parts[0] === "cast") {
    // cast <world> <name> <origin x y z> <direction x y z> <limit>
    fill(ray, parts, 3, 6);
    const shape = cast.castRay(world, ray, float(parts[9]), one);
    return `${asked} -> ${shape < 0 ? "none" : `shape ${shape} ${hexes(one)}`}`;
  }
  if (parts[0] === "ray") {
    // ray <world> <name> <origin x y z> <direction x y z>
    fill(ray, parts, 3, 6);
    return `${asked} -> ${aimAnswer(cast.aimPoint(world, none, ray, cm))}`;
  }
  if (parts[0] === "body-ray") {
    // body-ray <world> <name> <radius> <height> <grace> <count> <feet x y z, each body> <origin x y z> <direction x y z>
    const at = bodiesOf(parts, 3);
    if (at < 0) return `${asked} -> more bodies than the copy holds`;
    fill(ray, parts, at, 6);
    return `${asked} -> ${aimAnswer(cast.aimPoint(world, bodies, ray, cm))}`;
  }
  if (parts[0] === "floor") {
    // floor <world> <name> <aim x y z>
    return `${asked} -> ${cast.onFloor(world, whole(parts[3]), whole(parts[4]), whole(parts[5])) ? "yes" : "no"}`;
  }
  if (parts[0] !== "shot" && parts[0] !== "body-shot") return `${asked} -> no case of the sights`;
  // shot <world> <name> <gun height> <close aim> <feet x y z> <facing x z> <aim x y z> <reach>, and body-shot with
  // <radius> <height> <grace> <count> <feet x y z, each body> after the close aim.
  const rules = RULE_SETS.find(([gun, zone]) => hex(gun) === parts[3] && hex(zone) === parts[4]);
  if (rules === undefined) return `${asked} -> no rule set of the content has these bits`;
  const among = parts[0] === "shot" ? none : bodies;
  const at = parts[0] === "shot" ? 5 : bodiesOf(parts, 5);
  if (at < 0) return `${asked} -> more bodies than the copy holds`;
  fill(three, parts, at, 3);
  fill(two, parts, at + 3, 2);
  const aim = [whole(parts[at + 5]), whole(parts[at + 6]), whole(parts[at + 7])] as const;
  const shot = cast.shotPath(world, among, rules[0], rules[1], three, two, aim[0], aim[1], aim[2], float(parts[at + 8]), path);
  return `${asked} -> ${shot ? pathAnswer() : "none"}`;
}

/**
 * Holds the copy against the sights' cases in `text`: "" when the copy gives every line of it, and otherwise the
 * first line that differs, as this build gives it and as the file has it. `readMap` reads a map file's text as the
 * page reads it, or gives null; each world the text holds as a file goes through it and `buildCastWorld`, and must
 * come out as the text lists it: the box, the floor, and each solid's index, id, form and corners by their bits.
 */
export function checkCases(text: string, readMap: (file: string) => MapDocument | null): string {
  const lines = text.split("\n");
  const constants =
    `constants aim-reach-m ${hex(cast.AIM_REACH_M)} ray-reach ${hex(cast.RAY_REACH)} facing-near ${hex(cast.FACING_NEAR)} hold ${hex(cast.HOLD)}` +
    ` body-hold ${hex(cast.BODY_HOLD)} aim-reach-cm ${AIM_REACH_CM} aim-height-max-cm ${AIM_HEIGHT_MAX_CM}`;
  if (lines[0] !== FIRST_LINE) return differs(FIRST_LINE, lines[0] ?? "");
  if (lines[1] !== constants) return differs(constants, lines[1] ?? "");
  const worlds = new Map<string, CastWorld>();
  let at = 2;
  while (at < lines.length) {
    const line = lines[at] ?? "";
    const parts = line.split(" ");
    if (parts[0] === "world") {
      // world <name> document <lines> and the file's own lines, or world <name> solids; then the world's lines.
      const rows = parts[2] === "document" ? whole(parts[3]) : 0;
      const first = at + 1 + rows;
      const count = whole((lines[first + 1] ?? "").split(" ")[3]);
      if (!(count >= 0)) return differs("a world's floor and its count of shapes", lines[first + 1] ?? "");
      const theirs = lines.slice(first, first + 2 + count);
      const map = rows > 0 ? readMap(`${lines.slice(at + 1, first).join("\n")}\n`) : null;
      const world = rows > 0 ? (map === null ? null : buildCastWorld(map)) : filled(theirs);
      if (world === null) return differs("no world for this file", line);
      const ours = told(world);
      for (let k = 0; k < Math.max(ours.length, theirs.length); k += 1) {
        if (ours[k] !== theirs[k]) return differs(ours[k] ?? "(no line)", theirs[k] ?? "(no line)");
      }
      worlds.set(parts[1] ?? "", world);
      at = first + 2 + count;
    } else if (line.includes(" -> ")) {
      const ours = answered(worlds, line.slice(0, line.indexOf(" -> ")));
      if (ours !== line) return differs(ours, line);
      at += 1;
    } else if (parts[0] === "counts" && at === lines.length - 2 && lines[at + 1] === "") {
      return "";
    } else {
      return differs("a world, a case or the counts at the text's end", line);
    }
  }
  return differs("the counts at the text's end", "(the text ends without them)");
}
