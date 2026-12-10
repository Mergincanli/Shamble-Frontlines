// The 3D view's objects (scene3d.ts, `Level3D`) in plain Node: three's objects made and read with no renderer, each
// level opened from its text and each change made by the real history, as the page does. Five batches of shapes, the
// regions' and the spawns', a slot per entry, sized by the slot table's rule, ten objects drawn at most; every batch
// meets what three needs to bind its matrices and colour per object, and has its colour from the start. A slot's matrix
// puts its unit solid on the shape's own corners (the advisor tool's first case); each shape is in the game's grey for
// its top, and a new tallest top colours every shape again; a removal from the middle moves the last slot into the hole,
// its grey with it, and a ray still finds each shape by its id (its second case); a shape moved far is found there by a
// ray after a first ray found it where it stood; a full batch grows into one twice its size, its slots and greys copied,
// the old one freed; a ramp turned moves between batches and back by undo; new bounds remake the game's ground and grid
// and put the patches on the new floor; the outline is one object, on the selected shape's own edges; a new level frees
// the old one's batches and ground, and its empty batches have their colour. And the test pawn (E4): one group made
// once and hidden, placed where it stands and sized by the table, its rings at his step-up and gun heights, left alone
// by a change and a new level, hidden with null, and read back from the group itself.
import type { Shape } from "@shamble/client/map";
import { greyOf, groundGrey, solidPoints } from "@shamble/client/scene";
import * as THREE from "three/webgpu";
import { describe, expect, test } from "vitest";
import type { ChangeRecord, Command } from "../document/commands.ts";
import { type History, openHistory } from "../document/history.ts";
import { type LevelView, saveLevel } from "../document/level.ts";
import { Level3D, placeShape, solidOf } from "./scene3d.ts";

const box = (id: string, min: [number, number, number], max: [number, number, number]): Shape => ({ id, min, max, type: "box" });
const ramp = (id: string, min: [number, number, number], max: [number, number, number], rises_toward: "+x" | "-x" | "+z" | "-z"): Shape => ({ id, min, max, type: "ramp", rises_toward });

/** A box, a ramp rising toward each side, two patches of ground and a spawn (the client's scene.test.ts's map). */
const LEVEL: LevelView = {
  id: "made",
  bounds: { min: [-32, 0, -24], max: [80, 20, 24] },
  spawns: [{ id: "one", at: [0, 0, 0], facing_deg: 90 }],
  shapes: [
    box("wall", [0.1, 0, 0.3], [2.7, 2.55, 0.5]),
    ramp("ramp_px", [10, 0, 0], [14, 1, 2], "+x"),
    ramp("ramp_mx", [20, 0, 0], [24, 1.5, 2], "-x"),
    ramp("ramp_pz", [30, 0, 0], [32, 0.55, 4], "+z"),
    ramp("ramp_mz", [40, 0, 0], [42, 4.7, 4], "-z"),
  ],
  regions: [
    { id: "street", kind: "street", min: [-32, -2.15], max: [80, 2.15] },
    { id: "grass", kind: "grass", min: [-32, 2.15], max: [80, 24] },
  ],
};

/** A level opened from its text into a history, as the page opens one, and the view on it. */
function opened(level: LevelView): { history: History; view: Level3D } {
  const made = openHistory(saveLevel(level));
  if (!made.ok) throw new Error(made.problem);
  const view = new Level3D();
  view.reset(made.history.level);
  return { history: made.history, view };
}

/** A command run as the page runs it, and its changes shown. */
function run(history: History, view: Level3D, command: Command): void {
  const ran = history.run(command);
  if (!ran.ok) throw new Error(ran.problem);
  view.show(history.level, null, ran.changes);
}

const shown = (history: History, view: Level3D, changes: readonly ChangeRecord[]): void => view.show(history.level, null, changes);
const meshOf = (view: Level3D, name: string): THREE.InstancedMesh => view.meshes.find((mesh) => mesh.name === name) ?? new THREE.InstancedMesh(undefined, undefined, 0);
const counts = (view: Level3D): number[] => view.meshes.map(({ count }) => count);
const key = (point: THREE.Vector3): string => point.toArray().map((value) => value.toFixed(4)).join(" ");

/** The slot whose matrix places `shape`, or -1. */
function slotOf(mesh: THREE.InstancedMesh, shape: Shape): number {
  const [want, got] = [placeShape(shape, new THREE.Matrix4()), new THREE.Matrix4()];
  for (let slot = 0; slot < mesh.count; slot += 1) {
    mesh.getMatrixAt(slot, got);
    if (got.elements.every((value, at) => Math.abs(value - (want.elements[at] ?? Number.NaN)) < 1e-5)) return slot;
  }
  return -1;
}

describe("the 3D view's objects", () => {
  test("five batches of shapes, the regions' and the spawns', a slot per entry sized by the rule; ten objects drawn at most; each batch bound per object", () => {
    const { view } = opened(LEVEL);
    expect(view.meshes.map((mesh) => [mesh.name, mesh.count, mesh.instanceMatrix.count])).toEqual([
      ["box", 1, 64],
      ["+x", 1, 64],
      ["-x", 1, 64],
      ["+z", 1, 64],
      ["-z", 1, 64],
      ["regions", 2, 64],
      ["spawns", 1, 64],
    ]);
    // The game's ground and grid, seven batches, the outline and the pawn's two objects.
    const drawn: string[] = [];
    view.scene.traverse((object) => {
      if (object instanceof THREE.Mesh || object instanceof THREE.Line) drawn.push(object.name);
    });
    expect(drawn.toSorted()).toEqual(["+x", "+z", "-x", "-z", "box", "grid", "ground", "outline", "pawn", "pawn-rings", "regions", "spawns"]);
    // three binds a batch's matrices and colour per object, never as a uniform array, while its matrix is a plain
    // instanced attribute and the geometry's attributes with three instance buffers fit 8 (NodeMaterial.js:798-802;
    // Instance.js:204-216, :332-369; the advisor agent's C1-AMEND). It keys a build on whether a batch has a colour, so
    // each has one from the start.
    for (const mesh of view.meshes) {
      expect(mesh.instanceMatrix.isInstancedBufferAttribute).toBe(true);
      expect("isStorageInstancedBufferAttribute" in mesh.instanceMatrix).toBe(false);
      expect(mesh.instanceColor?.count).toBe(mesh.instanceMatrix.count);
      expect(Object.keys(mesh.geometry.attributes).length + 3).toBeLessThanOrEqual(8);
    }
  });

  test("a slot's matrix puts its unit solid on the shape's own corners: a box and a ramp rising toward each side", () => {
    const { view } = opened(LEVEL);
    for (const shape of LEVEL.shapes) {
      const mesh = meshOf(view, solidOf(shape));
      const [matrix, position] = [new THREE.Matrix4(), mesh.geometry.getAttribute("position")];
      mesh.getMatrixAt(0, matrix);
      const corners = new Set<string>();
      for (let at = 0; at < position.count; at += 1) corners.add(key(new THREE.Vector3().fromBufferAttribute(position, at).applyMatrix4(matrix)));
      expect([...corners].toSorted()).toEqual(solidPoints(shape).map((point) => key(new THREE.Vector3(...point))).toSorted());
    }
  });

  test("each shape in the game's grey for its top, the patches in the game's ground greys; a new tallest top colours every shape again", () => {
    const { history, view } = opened(LEVEL);
    const colour = (name: string, slot = 0): number => {
      const read = new THREE.Color();
      meshOf(view, name).getColorAt(slot, read);
      return read.getHex();
    };
    const greys = (): void => {
      const tops = history.level.shapes.map((shape) => shape.max[1]);
      for (const shape of history.level.shapes) expect(colour(solidOf(shape))).toBe(greyOf(shape.max[1], Math.min(...tops), Math.max(...tops)));
    };
    greys();
    expect([colour("regions", 0), colour("regions", 1)]).toEqual([groundGrey("street"), groundGrey("grass")]);
    const before = colour("+x");
    run(history, view, { kind: "change", list: "shapes", id: "wall", value: box("wall", [0.1, 0, 0.3], [2.7, 9, 0.5]) });
    greys();
    expect(colour("+x")).not.toBe(before);
  });

  test("a shape removed from the middle of its batch: the last slot moves into the hole, and a ray down still finds each shape by its id", () => {
    const boxes = Array.from({ length: 5 }, (_, at) => box(`box_${at}`, [at * 4, 0, 0], [at * 4 + 2, 1 + at, 2]));
    const { history, view } = opened({ ...LEVEL, shapes: boxes });
    run(history, view, { kind: "remove", list: "shapes", id: "box_1" });
    const mesh = meshOf(view, "box");
    expect(mesh.count).toBe(4);
    expect(boxes.map((shape) => slotOf(mesh, shape))).toEqual([0, -1, 2, 3, 1]);
    const ray = new THREE.Raycaster();
    const down = (x: number): string | null => {
      ray.set(new THREE.Vector3(x, 50, 1), new THREE.Vector3(0, -1, 0));
      return view.pick(ray);
    };
    expect(boxes.map((shape) => down(shape.min[0] + 1))).toEqual(["box_0", null, "box_2", "box_3", "box_4"]);
    // The moved shape keeps its own grey; the tops' range stands, so no other slot is coloured again.
    const read = new THREE.Color();
    mesh.getColorAt(1, read);
    expect(read.getHex()).toBe(greyOf(5, 1, 5));
  });

  test("a shape moved 50 m is found there by a ray after a ray found it where it stood: a batch's bounds go stale on each write", () => {
    const { history, view } = opened(LEVEL);
    const ray = new THREE.Raycaster();
    const down = (x: number): string | null => {
      ray.set(new THREE.Vector3(x, 50, 0.4), new THREE.Vector3(0, -1, 0));
      return view.pick(ray);
    };
    expect(down(1)).toBe("wall");
    run(history, view, { kind: "change", list: "shapes", id: "wall", value: box("wall", [50.1, 0, 0.3], [52.7, 2.55, 0.5]) });
    expect([down(1), down(51)]).toEqual([null, "wall"]);
  });

  test("a full batch grows into a new batch twice its size: its slots copied, the old one taken out and freed, its geometry and material kept", () => {
    const boxes = Array.from({ length: 64 }, (_, at) => box(`box_${at}`, [(at % 8) * 3 - 30, 0, Math.floor(at / 8) * 3 - 20], [(at % 8) * 3 - 29, 1 + (at % 3), Math.floor(at / 8) * 3 - 19]));
    const { history, view } = opened({ ...LEVEL, shapes: boxes });
    const old = meshOf(view, "box");
    expect([old.count, old.instanceMatrix.count]).toEqual([64, 64]);
    let freed = 0;
    old.addEventListener("dispose", () => (freed += 1));
    const last = box("box_64", [60, 0, 10], [62, 2, 12]);
    run(history, view, { kind: "add", list: "shapes", value: last });
    const grown = meshOf(view, "box");
    expect(grown).not.toBe(old);
    expect([grown.count, grown.instanceMatrix.count, grown.instanceColor?.count]).toEqual([65, 128, 128]);
    expect([freed, old.parent]).toEqual([1, null]);
    expect(grown.geometry).toBe(old.geometry);
    expect(grown.material).toBe(old.material);
    expect([...boxes, last].map((shape) => slotOf(grown, shape))).toEqual(Array.from({ length: 65 }, (_, at) => at));
    // Their greys copied too: the tops' range stands, so none is coloured again.
    const read = new THREE.Color();
    expect([...boxes, last].map((_, slot) => (grown.getColorAt(slot, read), read.getHex()))).toEqual([...boxes, last].map((shape) => greyOf(shape.max[1], 1, 3)));
  });

  test("a ramp turned a quarter moves from its batch into the next, and back by undo", () => {
    const { history, view } = opened(LEVEL);
    run(history, view, { kind: "change", list: "shapes", id: "ramp_px", value: ramp("ramp_px", [10, 0, 0], [14, 1, 2], "+z") });
    expect(counts(view)).toEqual([1, 0, 1, 2, 1, 2, 1]);
    shown(history, view, history.undo() ?? []);
    expect(counts(view)).toEqual([1, 1, 1, 1, 1, 2, 1]);
    expect(slotOf(meshOf(view, "+x"), LEVEL.shapes[1] ?? box("none", [0, 0, 0], [1, 1, 1]))).toBe(0);
  });

  test("new bounds: the game's ground and grid made again over them, the old ones freed, the patches on the new floor", () => {
    const raised: LevelView = { ...LEVEL, bounds: { min: [-32, 2, -24], max: [80, 20, 24] }, spawns: [{ id: "one", at: [0, 2, 0], facing_deg: 0 }], shapes: [box("wall", [0, 2, 0], [1, 3, 1])] };
    const { history, view } = opened(raised);
    const ground = view.scene.getObjectByName("ground");
    let freed = 0;
    if (ground instanceof THREE.Mesh) ground.geometry.addEventListener("dispose", () => (freed += 1));
    run(history, view, { kind: "bounds", value: { min: [-40, 1, -30], max: [90, 20, 30] } });
    const made = view.scene.getObjectByName("ground");
    expect(made).not.toBe(ground);
    expect(freed).toBe(1);
    const box3 = made instanceof THREE.Mesh ? new THREE.Box3().setFromBufferAttribute(made.geometry.getAttribute("position")) : null;
    expect([box3?.min.toArray(), box3?.max.toArray()]).toEqual([[-40, 1, -30], [90, 1, 30]]);
    const matrix = new THREE.Matrix4();
    meshOf(view, "regions").getMatrixAt(1, matrix);
    expect(new THREE.Vector3().setFromMatrixPosition(matrix).toArray()).toEqual([-32, 1, 2.1500000953674316]);
  });

  test("the outline is one object, on the selected shape's own edges, each once; hidden with nothing selected", () => {
    const { history, view } = opened(LEVEL);
    const outline = view.scene.getObjectByName("outline");
    expect(outline?.visible).toBe(false);
    for (const [id, edges] of [["wall", 12], ["ramp_px", 9], ["ramp_mz", 9]] as const) {
      view.show(history.level, id);
      expect(view.scene.getObjectByName("outline")).toBe(outline);
      if (!(outline instanceof THREE.LineSegments)) throw new Error("no outline");
      expect([outline.visible, outline.geometry.drawRange.count]).toEqual([true, edges * 2]);
      const corners = new Set(solidPoints(history.level.shapes.find((shape) => shape.id === id) ?? LEVEL.shapes[0] ?? box("none", [0, 0, 0], [1, 1, 1])).map((point) => key(new THREE.Vector3(...point))));
      const [points, pairs] = [outline.geometry.getAttribute("position"), new Set<string>()];
      for (let at = 0; at < edges * 2; at += 2) {
        const ends = [at, at + 1].map((point) => key(new THREE.Vector3().fromBufferAttribute(points, point)));
        expect(ends.every((end) => corners.has(end)) && ends[0] !== ends[1]).toBe(true);
        pairs.add(ends.toSorted().join("|"));
      }
      expect(pairs.size).toBe(edges);
    }
    view.show(history.level, null);
    expect(outline?.visible).toBe(false);
  });

  test("the test pawn: one group made once and hidden; placed and sized by the table, its rings at his step-up and gun heights; left by a change and a new level; hidden with null", () => {
    const { history, view } = opened(LEVEL);
    const [group, column, rings] = ["pawn-group", "pawn", "pawn-rings"].map((name) => view.scene.getObjectByName(name));
    expect([group?.visible, view.pawnAt]).toEqual([false, null]);
    const sizes = { body_radius_m: 0.4, body_height_m: 1.8, step_up_m: 0.55, gun_height_m: 1.36 };
    view.pawn([3, 0.55, -2], sizes);
    expect([group?.visible, view.pawnAt]).toEqual([true, [3, 0.55, -2]]);
    // The column: his width round his point, from his feet to his height above them, in the world as three draws it.
    view.scene.updateMatrixWorld();
    const box3 = column instanceof THREE.Mesh ? new THREE.Box3().setFromObject(column) : new THREE.Box3();
    [...box3.min.toArray(), ...box3.max.toArray()].forEach((value, at) => expect(value).toBeCloseTo([2.6, 0.55, -2.4, 3.4, 2.35, -1.6][at] ?? Number.NaN, 5));
    // The rings: every point his radius from the axis, at his step-up or his gun height above his feet, as many at each.
    const points = rings instanceof THREE.LineSegments ? rings.geometry.getAttribute("position") : null;
    const heights = new Map<string, number>();
    for (let at = 0; at < (points?.count ?? 0); at += 1) {
      expect(Math.hypot(points?.getX(at) ?? 0, points?.getZ(at) ?? 0)).toBeCloseTo(0.4, 5);
      heights.set((points?.getY(at) ?? 0).toFixed(4), (heights.get((points?.getY(at) ?? 0).toFixed(4)) ?? 0) + 1);
    }
    expect([...heights]).toEqual([["0.5500", 96], ["1.3600", 96]]);
    // A change and a new level leave it as it stood, the same objects.
    run(history, view, { kind: "remove", list: "shapes", id: "wall" });
    const next = openHistory(saveLevel({ ...LEVEL, id: "next", shapes: [] }));
    if (next.ok) view.reset(next.history.level);
    expect(view.scene.getObjectByName("pawn-group")).toBe(group);
    expect(view.scene.getObjectByName("pawn")).toBe(column);
    expect(view.pawnAt).toEqual([3, 0.55, -2]);
    view.pawn(null, sizes);
    expect([group?.visible, view.pawnAt]).toEqual([false, null]);
  });

  test("a new level frees every batch and the ground of the old", () => {
    const { view } = opened(LEVEL);
    let freed = 0;
    for (const mesh of view.meshes) mesh.addEventListener("dispose", () => (freed += 1));
    const ground = view.scene.getObjectByName("ground");
    if (ground instanceof THREE.Mesh) ground.geometry.addEventListener("dispose", () => (freed += 1));
    const next = openHistory(saveLevel({ ...LEVEL, id: "next", shapes: [] }));
    if (next.ok) view.reset(next.history.level);
    expect(freed).toBe(8);
    expect(counts(view)).toEqual([0, 0, 0, 0, 0, 2, 1]);
    // An empty batch has its colour too, so its build stays the same when its first shape comes.
    for (const mesh of view.meshes) expect(mesh.instanceColor?.count).toBe(mesh.instanceMatrix.count);
  });
});
