// The plan view's drags (drag.ts): Box and Ramp draw between snapped corners, either way round, a box 3 m tall and a
// ramp 1 m tall on the bounds' floor, no taller than the bounds, the ramp rising toward the drag's longer axis and its
// sign, each with the next free id; a flat footprint gives none. A move snaps the low corner and keeps the size; one
// that snaps back gives none. Each of the eight handles moves its own sides, a side dragged past the far one turns the
// footprint over, and a flat or unchanged footprint gives none. Every corner lies on the document's millimetres, at
// every preset, at typed steps and at the millimetre. A drag's one command, its label, and the real history taking
// what the mouse makes on a new level, and refusing a box past the bounds or under a centimetre in the rule's own
// sentence, the level unchanged.
import type { Shape } from "@shamble/client/map";
import { describe, expect, test } from "vitest";
import { openHistory } from "../document/history.ts";
import { type LevelView, saveLevel } from "../document/level.ts";
import { CORNER_PER_METRE, OUTSIDE, onGrid, TOO_THIN } from "../document/rules.ts";
import { newLevelText } from "../page/files.ts";
import { SNAP_STEPS } from "../page/snap.ts";
import { BOX_HEIGHT, type Drag, dragCommand, dragLabel, dragShape, type Point, RAMP_HEIGHT } from "./drag.ts";
import { HANDLES, type Handle } from "./plan-math.ts";

const BOX: Shape = { id: "box_1", min: [-4, 0, -4], max: [4, 3, 2], type: "box" };
const RAMP: Shape = { id: "ramp_1", min: [10, 0, 10], max: [14, 1, 12], type: "ramp", rises_toward: "-z" };

/** A level with the new level's bounds and the given shapes. */
const levelWith = (shapes: Shape[], low = 0, high = 20): LevelView => ({ id: "t", bounds: { min: [-30, low, -30], max: [30, high, 30] }, spawns: [], shapes, regions: [] });

const draw = (type: "box" | "ramp", from: Point, to: Point): Drag => ({ kind: "draw", type, from, to });
const move = (shape: Shape, from: Point, to: Point): Drag => ({ kind: "move", shape, from, to });
const resize = (shape: Shape, handle: Handle, to: Point): Drag => ({ kind: "resize", shape, handle, to });

describe("Box and Ramp draw a footprint between two snapped corners", () => {
  test("a box 3 m tall on the floor, the same drawn either way round, with the next free id", () => {
    const made = dragShape(draw("box", [-4.2, -3.9], [3.8, 2.1]), levelWith([]), 0.5);
    expect(made).toEqual({ id: "box_1", min: [-4, 0, -4], max: [4, BOX_HEIGHT, 2], type: "box" });
    expect(dragShape(draw("box", [3.8, 2.1], [-4.2, -3.9]), levelWith([]), 0.5)).toEqual(made);
    expect(dragShape(draw("box", [3.8, -3.9], [-4.2, 2.1]), levelWith([]), 0.5)).toEqual(made);
    expect(dragShape(draw("box", [0, 0], [1, 1]), levelWith([BOX]), 0.5)?.id).toBe("box_2");
    expect(dragShape(draw("ramp", [0, 0], [1, 1]), levelWith([BOX]), 0.5)?.id).toBe("ramp_1");
  });

  test("a ramp 1 m tall rises toward the drag's longer axis and its sign; on a tie, along x", () => {
    const toward = (to: Point): unknown => {
      const made = dragShape(draw("ramp", [0, 0], to), levelWith([]), 0.5);
      return made?.type === "ramp" ? [made.rises_toward, made.max[1]] : made;
    };
    expect(toward([6, 2])).toEqual(["+x", RAMP_HEIGHT]);
    expect(toward([-6, 2])).toEqual(["-x", RAMP_HEIGHT]);
    expect(toward([2, 6])).toEqual(["+z", RAMP_HEIGHT]);
    expect(toward([2, -6])).toEqual(["-z", RAMP_HEIGHT]);
    expect(toward([4, 4])).toEqual(["+x", RAMP_HEIGHT]);
    expect(toward([-4, -4])).toEqual(["-x", RAMP_HEIGHT]);
  });

  test("a flat footprint, a click among them, gives no shape; Alt's millimetre draws between the millimetres", () => {
    expect(dragShape(draw("box", [0, 0], [0.2, 5]), levelWith([]), 0.5)).toBeNull();
    expect(dragShape(draw("box", [0, 0], [5, 0.2]), levelWith([]), 0.5)).toBeNull();
    expect(dragShape(draw("ramp", [1.1, 1.1], [1.1, 1.1]), levelWith([]), 0.001)).toBeNull();
    expect(dragShape(draw("box", [0.0004, 0], [1.2346, 2.0006]), levelWith([]), 0.001)).toEqual({ id: "box_1", min: [0, 0, 0], max: [1.235, 3, 2.001], type: "box" });
  });

  test("it stands on the bounds' floor, and no taller than the bounds hold", () => {
    expect(dragShape(draw("box", [0, 0], [2, 2]), levelWith([], 1.5), 0.5)).toEqual({ id: "box_1", min: [0, 1.5, 0], max: [2, 4.5, 2], type: "box" });
    expect(dragShape(draw("box", [0, 0], [2, 2]), levelWith([], 0, 2), 0.5)?.max[1]).toBe(2);
    expect(dragShape(draw("ramp", [0, 0], [2, 2]), levelWith([], 0, 0.5), 0.5)?.max[1]).toBe(0.5);
  });
});

describe("Select moves a shape and resizes it by its handles", () => {
  test("a move snaps the low corner and keeps the size, on the millimetres of an off-step shape too", () => {
    expect(dragShape(move(BOX, [0, -1], [2, 2]), levelWith([BOX]), 0.5)).toEqual({ id: "box_1", min: [-2, 0, -1], max: [6, 3, 5], type: "box" });
    const off: Shape = { id: "off", min: [0.3, 0, 0.3], max: [2, 1, 1], type: "box" };
    expect(dragShape(move(off, [5, 5], [6.1, 5]), levelWith([off]), 0.5)).toEqual({ id: "off", min: [1.5, 0, 0.5], max: [3.2, 1, 1.2], type: "box" });
    expect(dragShape(move(BOX, [0, 0], [0.0013, 0]), levelWith([BOX]), 0.001)).toEqual({ id: "box_1", min: [-3.999, 0, -4], max: [4.001, 3, 2], type: "box" });
    expect(dragShape(move(RAMP, [0, 0], [-1, 0]), levelWith([RAMP]), 0.5)).toEqual({ ...RAMP, min: [9, 0, 10], max: [13, 1, 12] });
  });

  test("a move that snaps back where it was gives none", () => {
    expect(dragShape(move(BOX, [0, 0], [0, 0]), levelWith([BOX]), 0.5)).toBeNull();
    expect(dragShape(move(BOX, [0, 0], [0.2, -0.2]), levelWith([BOX]), 0.5)).toBeNull();
  });

  test("each handle moves its own sides, snapped", () => {
    const expected: Record<Handle, [number[], number[]]> = {
      nw: [[-5, 0, -5], [4, 3, 2]],
      n: [[-4, 0, -5], [4, 3, 2]],
      ne: [[-4, 0, -5], [5, 3, 2]],
      e: [[-4, 0, -4], [5, 3, 2]],
      se: [[-4, 0, -4], [5, 3, 3]],
      s: [[-4, 0, -4], [4, 3, 3]],
      sw: [[-5, 0, -4], [4, 3, 3]],
      w: [[-5, 0, -4], [4, 3, 2]],
    };
    for (const [handle, across, down] of HANDLES) {
      const to: Point = [across === 0 ? -5.2 : across === 1 ? 5.2 : 0.3, down === 0 ? -5.2 : down === 1 ? 3.2 : 0.3];
      const [min, max] = expected[handle];
      expect(dragShape(resize(BOX, handle, to), levelWith([BOX]), 0.5), handle).toEqual({ ...BOX, min, max });
    }
  });

  test("a side dragged past the far one turns the footprint over; a ramp keeps its side; flat or unchanged gives none", () => {
    expect(dragShape(resize(BOX, "e", [-6, 0]), levelWith([BOX]), 0.5)).toEqual({ ...BOX, min: [-6, 0, -4], max: [-4, 3, 2] });
    expect(dragShape(resize(BOX, "n", [0, 5.1]), levelWith([BOX]), 0.5)).toEqual({ ...BOX, min: [-4, 0, 2], max: [4, 3, 5] });
    expect(dragShape(resize(RAMP, "s", [0, 15]), levelWith([RAMP]), 0.5)).toEqual({ ...RAMP, max: [14, 1, 15] });
    expect(dragShape(resize(BOX, "e", [-4.1, 0]), levelWith([BOX]), 0.5)).toBeNull();
    expect(dragShape(resize(BOX, "se", [4.1, 2.1]), levelWith([BOX]), 0.5)).toBeNull();
  });
});

describe("every corner on the millimetres, a drag's one command and its label", () => {
  test("whatever a drag makes lies on the document's grid, at every preset, at typed steps and at the millimetre", () => {
    // A seeded sequence (Park and Miller's), so every run draws the same points: within 25 m of the middle either way.
    let seed = 7;
    const next = (): number => {
      seed = (seed * 48_271) % 2_147_483_647;
      return (seed / 2_147_483_647) * 50 - 25;
    };
    let made = 0;
    for (const step of [...SNAP_STEPS, 0.001, 0.003, 0.013, 0.3, 7.5, 10]) {
      for (let at = 0; at < 120; at += 1) {
        const drags: Drag[] = [draw(at % 2 === 0 ? "box" : "ramp", [next(), next()], [next(), next()]), move(BOX, [next(), next()], [next(), next()]), resize(BOX, HANDLES[at % 8]?.[0] ?? "n", [next(), next()])];
        for (const drag of drags) {
          const shape = dragShape(drag, levelWith([BOX]), step);
          if (shape === null) continue;
          made += 1;
          for (const value of [...shape.min, ...shape.max]) expect(onGrid(value, CORNER_PER_METRE), `${value} at ${step}`).not.toBeNull();
        }
      }
    }
    expect(made).toBeGreaterThan(2_000);
  });

  test("a draw gives an add, a move or a resize a change of its shape, and a drag that makes nothing none", () => {
    const level = levelWith([BOX]);
    const drawn = draw("box", [10, 10], [12, 13]);
    expect(dragCommand(drawn, level, 0.5)).toEqual({ kind: "add", list: "shapes", value: dragShape(drawn, level, 0.5) });
    const moved = move(BOX, [0, 0], [1, 0]);
    expect(dragCommand(moved, level, 0.5)).toEqual({ kind: "change", list: "shapes", id: "box_1", value: dragShape(moved, level, 0.5) });
    const resized = resize(BOX, "w", [-6, 0]);
    expect(dragCommand(resized, level, 0.5)).toEqual({ kind: "change", list: "shapes", id: "box_1", value: dragShape(resized, level, 0.5) });
    expect(dragCommand(move(BOX, [0, 0], [0, 0]), level, 0.5)).toBeNull();
    expect(dragCommand(draw("ramp", [0, 0], [0, 4]), level, 0.5)).toBeNull();
  });

  test("the label: width by length while drawing or resizing, the move's x and z with their signs while moving", () => {
    const level = levelWith([BOX]);
    const label = (drag: Drag, step = 0.5): string => {
      const shape = dragShape(drag, level, step);
      if (shape === null) throw new Error("no shape");
      return dragLabel(drag, shape);
    };
    expect(label(draw("box", [-4, -4], [4, 2]))).toBe("8 × 6 m");
    expect(label(resize(BOX, "nw", [-5, -5]))).toBe("9 × 7 m");
    expect(label(draw("box", [0.0004, 0], [1.2346, 2.0006]), 0.001)).toBe("1.235 × 2.001 m");
    expect(label(move(BOX, [0, -1], [2, 2]))).toBe("x +2 m, z +3 m");
    expect(label(move(BOX, [0, 0], [-1.5, 0]))).toBe("x -1.5 m, z 0 m");
  });
});

describe("the real history takes what the mouse makes on a new level, and refuses what breaks a rule", () => {
  test("a drawn box and ramp, a move and a resize are each one step that undo takes back", () => {
    const opened = openHistory(newLevelText());
    if (!opened.ok) throw new Error(opened.problem);
    const { history } = opened;
    const steps: Drag[] = [draw("box", [-4, -4], [4, 2]), draw("ramp", [10, 10], [14, 12])];
    for (const drag of steps) {
      const command = dragCommand(drag, history.level, 0.5);
      if (command === null) throw new Error("no command");
      expect(history.run(command).ok).toBe(true);
    }
    expect(history.level.shapes).toEqual([
      { id: "box_1", min: [-4, 0, -4], max: [4, 3, 2], type: "box" },
      { id: "ramp_1", min: [10, 0, 10], max: [14, 1, 12], type: "ramp", rises_toward: "+x" },
    ]);
    const [box, ramp] = history.level.shapes;
    if (box === undefined || ramp === undefined) throw new Error("no shapes");
    for (const drag of [move(box, [0, 0], [2, 3]), resize(ramp, "ne", [16, 8])]) {
      const command = dragCommand(drag, history.level, 0.5);
      if (command === null) throw new Error("no command");
      expect(history.run(command).ok).toBe(true);
    }
    expect(history.level.shapes).toEqual([
      { id: "box_1", min: [-2, 0, -1], max: [6, 3, 5], type: "box" },
      { id: "ramp_1", min: [10, 0, 8], max: [16, 1, 12], type: "ramp", rises_toward: "+x" },
    ]);
    expect(history.undoCount).toBe(4);
    history.undo();
    history.undo();
    expect(history.level.shapes.map(({ id }) => id)).toEqual(["box_1", "ramp_1"]);
    expect(history.level.shapes[0]?.min).toEqual([-4, 0, -4]);
  });

  test("a box past the bounds, and one under a centimetre wide, are refused in the rule's own sentence, the level unchanged", () => {
    const opened = openHistory(newLevelText());
    if (!opened.ok) throw new Error(opened.problem);
    const { history } = opened;
    const before = saveLevel(history.level);
    for (const [drag, step, problem] of [
      [draw("box", [25, 0], [31, 4]), 0.5, OUTSIDE],
      [draw("box", [0, 0], [0.005, 2]), 0.001, TOO_THIN],
    ] as const) {
      const command = dragCommand(drag, history.level, step);
      if (command === null) throw new Error("no command");
      expect(history.run(command)).toEqual({ ok: false, problem });
      expect(saveLevel(history.level)).toBe(before);
    }
    expect(history.undoCount).toBe(0);
  });
});
