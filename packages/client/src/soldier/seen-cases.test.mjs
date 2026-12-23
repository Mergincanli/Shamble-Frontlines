// The bodies a player sees are the ones his aim is cast among: the page's blend of two blocks against the list the
// endpoint's cast reads too (crates/client-endpoint/src/seen_cases.txt; MOVING-AIM (a)). Plain JavaScript, so that it
// reads the list with Node's own module: the page's packages have no Node types.
import { readFileSync } from "node:fs";
import { BLOCK_BYTES, BLOCK_LAYOUT } from "@shamble/types";
import { expect, test } from "vitest";
import { blendRows, DOWN, NONE, POSE, ROWS, SOLDIER_ALIVE, SOLDIER_OCCUPIED, UP } from "./rows.ts";

const { offset, stride, fields } = BLOCK_LAYOUT.soldiers;

/** A block with the list's soldier in slot 1, or nobody. */
function block([generation, state, ...place]) {
  const view = new DataView(new ArrayBuffer(BLOCK_BYTES));
  if (state === undefined) return view;
  const start = offset + stride;
  view.setUint32(start + fields.id.offset, 0x1_0000 | Number(generation), true);
  [fields.pos_x, fields.pos_y, fields.pos_z].forEach((field, axis) => view.setFloat32(start + field.offset, Number(place[axis]), true));
  view.setFloat32(start + fields.facing_x.offset, 1, true);
  view.setUint8(start + fields.flags.offset, SOLDIER_OCCUPIED | (state === "up" ? SOLDIER_ALIVE : 0));
  return view;
}

test("the page draws a soldier where the endpoint's cast has him, line for line on the shared list", () => {
  const lines = readFileSync(new URL("../../../../crates/client-endpoint/src/seen_cases.txt", import.meta.url), "utf8").split("\n").filter((line) => line !== "" && !line.startsWith("#"));
  expect(lines.length).toBeGreaterThanOrEqual(12);
  for (const line of lines) {
    const [older, newer, [part], [state, ...place]] = line.replace("->", "|").split("|").map((text) => text.trim().split(/\s+/));
    const poses = new Float32Array(ROWS * POSE);
    blendRows(block(older), block(newer), Number(part) / 65_536, poses);
    expect(poses[POSE + 4], line).toBe({ up: UP, down: DOWN, none: NONE }[state]);
    place.forEach((number, axis) => expect(Math.abs(poses[POSE + axis] - Number(number)), line).toBeLessThan(1e-4));
  }
});
