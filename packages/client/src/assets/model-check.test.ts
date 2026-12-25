// The model checker on files written in memory (no model file is in git): each planted defect of the export rules'
// section 5, marks 1 to 7, is caught by the check named beside it, or is named as left to change-set M, with why; each number of a
// mark bites just past it; a hostile or cut file ends in a finding, never in a throw or a hang; and the command's
// exit codes. TypeScript, so that the type check holds the checker's declared shapes at real call sites. His real
// budget rows and the command file itself are model-check-command.test.mjs's and budgets.test.mjs's.
import { expect, test } from "vitest";
import { accessorRows, readGlb } from "./glb.mjs";
import { floats, layOut, shorts, writeGlb, type ContainerDefect } from "./glb-writer.mjs";
import { checkModel, HELD_WHY, type BudgetRow, type CheckOptions, type FindingLevel, type ModelCheck } from "./model-check.mjs";
import { EXIT, runModelCheck, USAGE } from "./model-check-run.mjs";

/** A document as the tests change it: any member, of any kind. */
type Doc = Record<string, any>;
interface Written {
  doc: Doc;
  bin: Uint8Array;
}

/** A turn of `degrees` about one axis, as glTF writes a rotation (x, y, z, w). */
function turn(axis: "x" | "y" | "z", degrees: number): number[] {
  const half = (degrees * Math.PI) / 360;
  return [axis === "x" ? Math.sin(half) : 0, axis === "y" ? Math.sin(half) : 0, axis === "z" ? Math.sin(half) : 0, Math.cos(half)];
}

// The tests' own rows, with the numbers of two of his: the tie to his table is budgets.test.mjs's.
const WEAPON: BudgetRow = { asset: "Weapon", aimForMost: 1500, lookOutAbove: 2500, aboveAimFor: "warn", aboveLookOut: "fail" };
const SOLDIER: BudgetRow = { asset: "Soldier, with gear", aimForMost: 5000, lookOutAbove: 8000, aboveAimFor: "warn", aboveLookOut: "fail" };
const SOCKETS = ["socket_grip", "socket_support", "socket_muzzle", "socket_sight", "socket_eject"];

/** A gun: one mesh of one triangle and the five sockets, the eject socket turned a quarter turn (a made-up entry, no gun's). */
function gun(): Written {
  const { bin, views } = layOut([floats([0, 0, 0, 0, 0.1, 0.6, 0.02, 0.1, 0]), floats([1, 0, 0, 1, 0, 0, 1, 0, 0]), shorts([0, 1, 2])]);
  const doc: Doc = {
    asset: { version: "2.0" },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [
      { name: "gun", mesh: 0, children: [1, 2, 3, 4, 5] },
      { name: "socket_grip" },
      { name: "socket_support", translation: [0, 0, 0.25] },
      { name: "socket_muzzle", translation: [0, 0.02, 0.6] },
      { name: "socket_sight", translation: [0, 0.08, 0.1] },
      { name: "socket_eject", translation: [-0.02, 0.03, 0.1], rotation: turn("y", -90) },
    ],
    meshes: [{ name: "gun", primitives: [{ attributes: { POSITION: 0, NORMAL: 1 }, indices: 2, material: 0 }] }],
    materials: [{ name: "unit_dark" }],
    accessors: [
      { bufferView: 0, componentType: 5126, count: 3, type: "VEC3", min: [0, 0, 0], max: [0.02, 0.1, 0.6] },
      { bufferView: 1, componentType: 5126, count: 3, type: "VEC3" },
      { bufferView: 2, componentType: 5123, count: 3, type: "SCALAR" },
    ],
    bufferViews: views,
    buffers: [{ byteLength: bin.length }],
  };
  return { doc, bin };
}
const GUN: CheckOptions = { budget: WEAPON, slots: ["unit_dark"], sockets: SOCKETS, heldGun: true, ejectFrame: { forward: [-1, 0, 0], up: [0, 1, 0] } };

/** A small skinned figure: an armature's node, two joints (the upper one turned, as a joint may be) and one mesh of one triangle. */
function figure(): Written {
  const parts = [floats([0, 0, 0, 0, 1.8, 0, 0.3, 1, 0]), floats([0, 0, 1, 0, 0, 1, 0, 0, 1]), new Uint8Array([0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0]), floats([1, 0, 0, 0, 0.5, 0.5, 0, 0, 0.25, 0.75, 0, 0]), shorts([0, 1, 2])];
  const { bin, views } = layOut(parts);
  const doc: Doc = {
    asset: { version: "2.0" },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ name: "armature", children: [1, 3] }, { name: "hips", translation: [0, 1, 0], rotation: turn("x", 10), children: [2] }, { name: "chest", translation: [0, 0.3, 0] }, { name: "body", mesh: 0, skin: 0 }],
    meshes: [{ name: "body", primitives: [{ attributes: { POSITION: 0, NORMAL: 1, JOINTS_0: 2, WEIGHTS_0: 3 }, indices: 4, material: 0 }] }],
    materials: [{ name: "faction_coat" }],
    skins: [{ joints: [1, 2] }],
    accessors: [
      { bufferView: 0, componentType: 5126, count: 3, type: "VEC3", min: [0, 0, 0], max: [0.3, 1.8, 0] },
      { bufferView: 1, componentType: 5126, count: 3, type: "VEC3" },
      { bufferView: 2, componentType: 5121, count: 3, type: "VEC4" },
      { bufferView: 3, componentType: 5126, count: 3, type: "VEC4" },
      { bufferView: 4, componentType: 5123, count: 3, type: "SCALAR" },
    ],
    bufferViews: views,
    buffers: [{ byteLength: bin.length }],
  };
  return { doc, bin };
}
const FIGURE: CheckOptions = { budget: SOLDIER, slots: ["faction_coat"], sockets: [], heldGun: false };

/** Mark 6's test box, 1.0 by 2.0 by 0.5 m, and its marker: the bounds are what a script reads, so the vertices are few. */
function box(): Written {
  const made = gun();
  made.doc["nodes"] = [{ name: "test_box", mesh: 0 }, { name: "marker", mesh: 1, translation: [0.2, 1, 0.3] }];
  made.doc["scenes"] = [{ nodes: [0, 1] }];
  made.doc["meshes"] = [made.doc["meshes"][0], { name: "marker", primitives: [{ attributes: { POSITION: 3, NORMAL: 1 }, indices: 2, material: 0 }] }];
  made.doc["materials"] = [{ name: "unit_steel" }];
  made.doc["accessors"][0] = { ...made.doc["accessors"][0], min: [-0.5, 0, -0.25], max: [0.5, 2, 0.25] };
  made.doc["accessors"][3] = { bufferView: 0, componentType: 5126, count: 3, type: "VEC3", min: [-0.02, -0.02, 0], max: [0.02, 0.02, 0.05] };
  return made;
}
const BOX: CheckOptions = { budget: null, slots: ["unit_steel"], sockets: [], heldGun: false, testBox: "test_box" };

type Plant = (doc: Doc, written: Written) => void;
/** A file made, changed by `plant`, written and checked. */
function checked(make: () => Written, options: CheckOptions, plant: Plant = () => {}, how?: ContainerDefect): ModelCheck {
  const written = make();
  plant(written.doc, written);
  return checkModel(writeGlb(written.doc, written.bin, how), options);
}
/** The findings of one weight, each as its mark and its id, sorted. */
const found = (result: ModelCheck, level: FindingLevel = "fail"): string[] => result.findings.filter((finding) => finding.level === level).map((finding) => `${finding.mark}:${finding.id}`).sort();
/** Other floats written over one of a file's parts. */
const overwrite = (written: Written, view: number, numbers: number[]): void => written.bin.set(floats(numbers), written.doc["bufferViews"][view].byteOffset);
const primitive = (doc: Doc): Doc => doc["meshes"][0].primitives[0];

test("the files the tests start from have no finding, so every finding below is its plant's", () => {
  const gunResult = checked(gun, GUN);
  expect([gunResult.verdict, gunResult.read, gunResult.findings]).toEqual(["PASS", true, []]);
  expect(gunResult.numbers).toEqual({ triangles: 1, drawnMeshes: 1, vertices: 3, nodes: 6, meshes: 1, primitivesPerMeshMost: 1, materials: 1, skins: 0, joints: 0, images: 0 });
  const figureResult = checked(figure, FIGURE);
  expect([figureResult.verdict, figureResult.findings, figureResult.numbers.joints]).toEqual(["PASS", [], 2]);
  expect([checked(box, BOX).verdict, found(checked(box, BOX), "note")]).toEqual(["PASS", ["budget:no-budget"]]);
});

// Section 5's planted defects, marks 1 to 7, in the table's words: what fails, what is held, and the plant.
const CAUGHT: [mark: string, defect: string, fails: string[], held: string[], run: () => ModelCheck][] = [
  ["1", "an unknown name in extensionsRequired", ["1:extensions-required"], [], () => checked(gun, GUN, (doc) => (doc["extensionsRequired"] = ["EXT_made_up"]))],
  ["1", "KHR_draco_mesh_compression there", ["1:extensions-required"], [], () => checked(gun, GUN, (doc) => (doc["extensionsRequired"] = ["KHR_draco_mesh_compression"]))],
  ["1", "GLB version 1 in the header", ["1:glb-version"], [], () => checked(gun, GUN, undefined, { version: 1 })],
  ["1", "a wrong magic", ["1:glb-magic"], [], () => checked(gun, GUN, undefined, { magic: 0x46546c68 })],
  ["1", "the BIN chunk first", ["1:glb-json-first"], [], () => checked(gun, GUN, undefined, { binFirst: true })],
  ["2", "a primitive with no material", ["2:primitive-material"], [], () => checked(gun, GUN, (doc) => delete primitive(doc)["material"])],
  ["2", "a material unit_dark.001", ["2:material-plain", "2:material-slot"], [], () => checked(gun, GUN, (doc) => (doc["materials"][0].name = "unit_dark.001"))],
  ["2", "a node named Cube.001", ["2:node-name"], [], () => checked(gun, GUN, (doc) => (doc["nodes"][0].name = "Cube.001"))],
  ["2", "a slot paint_coat in entry and file", ["2:material-prefix"], [], () => checked(gun, { ...GUN, slots: ["paint_coat"] }, (doc) => (doc["materials"][0].name = "paint_coat"))],
  ["3", "an armature object named root", ["3:root-node"], [], () => checked(figure, FIGURE, (doc) => (doc["nodes"][0].name = "root"))],
  ["4", "a vertex weighted to five joints, exported with Include All Bone Influences on (JOINTS_1 appears)", ["4:second-set"], [], () => checked(figure, FIGURE, (doc) => Object.assign(primitive(doc)["attributes"], { JOINTS_1: 2, WEIGHTS_1: 3 }))],
  ["4", "one vertex's weights scaled to sum 0.9 (by script)", ["4:weights-sum"], [], () => checked(figure, FIGURE, (_, written) => overwrite(written, 3, [1, 0, 0, 0, 0.45, 0.45, 0, 0, 0.25, 0.75, 0, 0]))],
  ["5", "the exporter's defaults on a rig with an action (Animations and Shape Keys on)", ["5:animations", "5:morph-targets"], [], () => checked(figure, FIGURE, (doc) => ((doc["animations"] = [{ channels: [], samplers: [] }]), (primitive(doc)["targets"] = [{ POSITION: 0 }])))],
  ["5", "by script, a copy with images", [], ["5:images"], () => checked(gun, GUN, (doc) => (doc["images"] = [{ uri: "paint.png" }]))],
  ["5", "by script, a copy with animations", ["5:animations"], [], () => checked(gun, GUN, (doc) => (doc["animations"] = [{ channels: [], samplers: [] }]))],
  ["5", "by script, a copy with cameras", ["5:cameras"], [], () => checked(gun, GUN, (doc) => (doc["cameras"] = [{ type: "perspective" }]))],
  ["5", "by script, a copy with targets", ["5:morph-targets"], [], () => checked(gun, GUN, (doc) => (primitive(doc)["targets"] = [{ POSITION: 0 }]))],
  ["5", "by script, a copy with COLOR_0", [], ["5:vertex-colours"], () => checked(gun, GUN, (doc) => (primitive(doc)["attributes"].COLOR_0 = 1))],
  ["5", "by script, a copy with KHR_lights_punctual", ["5:lights"], [], () => checked(gun, GUN, (doc) => ((doc["extensionsUsed"] = ["KHR_lights_punctual"]), (doc["extensions"] = { KHR_lights_punctual: { lights: [{ type: "point" }] } })))],
  ["5", "a primitive without NORMAL", ["5:no-normal"], [], () => checked(gun, GUN, (doc) => delete primitive(doc)["attributes"].NORMAL)],
  ["6", "+Y Up off (caught with the test box named; without it, the loader's)", ["6:test-box"], [], () => checked(box, BOX, (doc) => Object.assign(doc["accessors"][0], { min: [-0.5, -0.25, 0], max: [0.5, 0.25, 2] }))],
  ["6", "a scale of 0.01 left unapplied (the node's scale, and the mesh's own size a hundredfold)", ["6:not-identity", "6:test-box"], [], () => checked(box, BOX, (doc) => ((doc["nodes"][0].scale = [0.01, 0.01, 0.01]), Object.assign(doc["accessors"][0], { min: [-50, 0, -25], max: [50, 200, 25] })))],
  ["7", "one socket renamed", ["7:socket-missing"], [], () => checked(gun, GUN, (doc) => (doc["nodes"][2].name = "socket_hand"))],
  ["7", "the muzzle socket turned 5 degrees", ["7:socket-frame"], [], () => checked(gun, GUN, (doc) => (doc["nodes"][3].rotation = turn("y", 5)))],
  ["7", "socket_grip rolled 5 degrees about its forward axis", ["7:socket-frame"], [], () => checked(gun, GUN, (doc) => (doc["nodes"][1].rotation = turn("z", 5)))],
  ["7", "an entry without socket_support", ["7:held-gun-list"], [], () => checked(gun, { ...GUN, sockets: SOCKETS.filter((name) => name !== "socket_support") })],
  ["7", "socket_grip moved 2 mm", ["7:grip-origin"], [], () => checked(gun, GUN, (doc) => (doc["nodes"][1].translation = [0, 0.002, 0]))],
  ["7", "socket_muzzle moved 2 mm off X = 0", ["7:muzzle-centre"], [], () => checked(gun, GUN, (doc) => (doc["nodes"][3].translation = [0.002, 0.02, 0.6]))],
];
// The planted defects this checker does not catch, each left to change-set M, and why. Mark 3's three are a script's
// by the table (its J half) and wait for M by the plan; mark 6's two are the loader's by the table (its L half).
const LEFT_TO_M: [mark: string, defect: string, why: string][] = [
  ["3", "one unweighted vertex, which makes the exporter add its neutral bone", "a script's half, left to M by the plan: the joints' names against JL §1's list, which M's entry brings"],
  ["3", "one joint removed, its vertices given to its parent (19 joints)", "a script's half, left to M by the plan: the same list"],
  ["3", "a second armature (two skins)", "a script's half, left to M by the plan: the one skin (a count of the skins would need no list)"],
  ["6", "the box turned 180 degrees about Y", "the loader's half, by the marker's place (applied, the turn leaves the bounds as they were)"],
  ["6", "the box mirrored in X", "the loader's half, by the marker's place"],
];

test.each(CAUGHT)("mark %s, planted: %s", (_mark, _defect, fails, held, run) => {
  const result = run();
  expect([found(result), found(result, "held"), found(result, "warn")]).toEqual([fails, held, []]);
  expect(result.verdict).toBe(fails.length > 0 ? "FAIL" : "HELD");
  expect(result.read).toBe(!fails.some((id) => id.startsWith("1:glb-")));
});

test("every planted defect of marks 1 to 7 is in one of the two lists", () => {
  const count = (mark: string): number => [...CAUGHT, ...LEFT_TO_M].filter(([of]) => of === mark).length;
  // Section 5's table: 5, 4, 4 and 2 defects; mark 5's rig, its six keys and the missing normal; 4; 6.
  expect(["1", "2", "3", "4", "5", "6", "7"].map(count)).toEqual([5, 4, 4, 2, 8, 4, 6]);
});

test("mark 1: the document's version, and a list of required extensions even when it is empty", () => {
  expect(found(checked(gun, GUN, (doc) => (doc["asset"].version = "1.0")))).toEqual(["1:asset-version"]);
  expect(found(checked(gun, GUN, (doc) => delete doc["asset"]))).toEqual(["1:asset-version"]);
  expect(found(checked(gun, GUN, (doc) => (doc["asset"].version = "2.1")))).toEqual([]);
  expect(found(checked(gun, GUN, (doc) => (doc["extensionsRequired"] = [])))).toEqual(["1:extensions-required"]);
});

test("mark 2: a material without a name, one the file does not hold, and a node without a name", () => {
  expect(found(checked(gun, GUN, (doc) => delete doc["materials"][0].name))).toEqual(["2:material-name"]);
  expect(found(checked(gun, GUN, (doc) => (primitive(doc)["material"] = 4)))).toEqual(["2:primitive-material"]);
  expect(found(checked(gun, GUN, (doc) => delete doc["nodes"][0].name))).toEqual(["2:node-name"]);
  expect(found(checked(gun, { ...GUN, slots: [] }))).toEqual(["2:material-slot"]);
  // Each class of AX-R8 is a prefix the check takes, and only at the name's start.
  const slot = (name: string): string[] => found(checked(gun, { ...GUN, slots: [name] }, (doc) => (doc["materials"][0].name = name)));
  expect(["faction_coat", "unit_dark", "emissive_lamp", "structure_wall", "environment_rock", "paint_unit_dark"].map(slot)).toEqual([[], [], [], [], [], ["2:material-prefix"]]);
});

test("mark 4: float weights within 0.001 of 1, normalised integers exactly 1, one whole set", () => {
  const floatsSum = (sum: number): string[] => found(checked(figure, FIGURE, (_, written) => overwrite(written, 3, [sum, 0, 0, 0, 0.5, 0.5, 0, 0, 0.25, 0.75, 0, 0])));
  expect([floatsSum(0.9991), floatsSum(1.0009), floatsSum(0.9989), floatsSum(1.0011)]).toEqual([[], [], ["4:weights-sum"], ["4:weights-sum"]]);
  const whole = (rows: number[], componentType: number, normalized: boolean | undefined): string[] =>
    found(
      checked(figure, FIGURE, (doc, written) => {
        written.bin.set(componentType === 5121 ? new Uint8Array(rows) : shorts(rows), doc["bufferViews"][3].byteOffset);
        doc["accessors"][3] = { bufferView: 3, componentType, count: 3, type: "VEC4", ...(normalized === undefined ? {} : { normalized }) };
      }),
    );
  expect(whole([255, 0, 0, 0, 128, 127, 0, 0, 1, 2, 3, 249], 5121, true)).toEqual([]);
  expect(whole([255, 0, 0, 0, 128, 126, 0, 0, 1, 2, 3, 249], 5121, true)).toEqual(["4:weights-sum"]);
  expect(whole([255, 0, 0, 0, 128, 128, 0, 0, 1, 2, 3, 249], 5121, true)).toEqual(["4:weights-sum"]);
  expect(whole([65535, 0, 0, 0, 32768, 32767, 0, 0, 0, 0, 0, 65535], 5123, true)).toEqual([]);
  expect(whole([65535, 0, 0, 0, 32768, 32767, 0, 0, 0, 0, 0, 65534], 5123, true)).toEqual(["4:weights-sum"]);
  expect(whole([65535, 0, 0, 0, 32768, 32768, 0, 0, 0, 0, 0, 65535], 5123, true)).toEqual(["4:weights-sum"]);
  expect(whole([255, 0, 0, 0, 128, 127, 0, 0, 1, 2, 3, 249], 5121, undefined)).toEqual(["4:weights-form"]);
  expect(found(checked(figure, FIGURE, (doc) => (doc["accessors"][3].type = "VEC2")))).toEqual(["4:weights-form"]);
  expect(found(checked(figure, FIGURE, (doc) => delete primitive(doc)["attributes"].JOINTS_0))).toEqual(["4:half-set"]);
  const sum = checked(figure, FIGURE, (_, written) => overwrite(written, 3, [1, 0, 0, 0, 0.45, 0.45, 0, 0, 0, 0, 0, 0]));
  expect(sum.findings.map((finding) => finding.text)).toEqual(["mesh 0, primitive 0: the weights of 2 of 3 vertices do not sum to 1 (the first: vertex 1 sums to 0.9000)"]);
});

test("mark 5: what his open Textures call covers is held, with the draft check named, and never passed", () => {
  expect(HELD_WHY).toContain("PM-0005-51");
  expect(HELD_WHY).toContain("AX-R16");
  const held = (plant: Plant): ModelCheck => checked(gun, GUN, plant);
  const linked = held((doc) => (doc["materials"][0].pbrMetallicRoughness = { baseColorTexture: { index: 0 } }));
  expect([linked.verdict, found(linked, "held"), found(linked)]).toEqual(["HELD", ["5:texture-links"], []]);
  expect(linked.findings[0]?.text).toBe(`1 materials that link a texture: ${HELD_WHY}`);
  expect(found(held((doc) => (doc["materials"][0].extensions = { KHR_materials_clearcoat: { clearcoatTexture: { index: 0 } } })), "held")).toEqual(["5:texture-links"]);
  expect(found(held((doc) => (doc["materials"][0].normalTexture = { index: 0 })), "held")).toEqual(["5:texture-links"]);
  const all = held((doc) => ((doc["images"] = [{}, {}]), (doc["textures"] = [{ source: 0 }]), (doc["samplers"] = [{}]), (primitive(doc)["attributes"].COLOR_1 = 1)));
  expect(found(all, "held")).toEqual(["5:images", "5:samplers", "5:textures", "5:vertex-colours"]);
  // A failure beside it fails; a budget warning beside it stays held.
  expect(held((doc) => ((doc["images"] = [{}]), delete primitive(doc)["attributes"].NORMAL)).verdict).toBe("FAIL");
  expect(held((doc) => ((doc["images"] = [{}]), (doc["accessors"][2] = { componentType: 5125, count: 1501 * 3, type: "SCALAR" }))).verdict).toBe("HELD");
  // A light by each way alone: named as used, held by the document, or carried by a node with no word of it at the top.
  expect([found(held((doc) => (doc["extensionsUsed"] = ["KHR_lights_punctual"]))), found(held((doc) => (doc["extensions"] = { KHR_lights_punctual: { lights: [] } })))]).toEqual([["5:lights"], ["5:lights"]]);
  expect(found(held((doc) => (doc["nodes"][0].extensions = { KHR_lights_punctual: { light: 0 } })))).toEqual(["5:lights"]);
});

test("mark 6: bounds on every POSITION; identity on mesh nodes and the plain nodes above them, not on joints or sockets", () => {
  expect(found(checked(gun, GUN, (doc) => delete doc["accessors"][0].min))).toEqual(["6:position-bounds"]);
  expect(found(checked(gun, GUN, (doc) => (doc["accessors"][0].max = [0.02, 0.1])))).toEqual(["6:position-bounds"]);
  expect(found(checked(gun, GUN, (doc) => ((primitive(doc)["attributes"] = { NORMAL: 1 }), (doc["accessors"][0] = {}))))).toEqual(["6:no-position"]);
  // A mesh that hangs under each kind of node, that node turned 10 degrees.
  const under = (name: string, joint: boolean, change: Doc): string[] =>
    found(
      checked(figure, { ...FIGURE, sockets: [] }, (doc) => {
        doc["nodes"].push({ name: "badge", mesh: 0 });
        doc["nodes"].push({ name, children: [4], ...change });
        doc["nodes"][0].children.push(5);
        if (joint) doc["skins"][0].joints.push(5);
      }),
    );
  expect(under("holder", false, { rotation: turn("y", 10) })).toEqual(["6:not-identity"]);
  expect([under("holder", false, { scale: [1, 1 + 5e-7, 1] }), under("holder", false, { scale: [1, 1 + 2e-6, 1] })]).toEqual([[], ["6:not-identity"]]);
  expect(under("holder", false, { matrix: [2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 1] })).toEqual(["6:not-identity"]);
  expect(under("holder", false, { matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0.5, 0, 0, 1] })).toEqual([]);
  // MATRIX-FIX (his AUDIT-BUGS): entry 15 is held to 1 as well, within the same tolerance as the other entries.
  expect(under("holder", false, { matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 2] })).toEqual(["6:not-identity"]);
  expect(under("holder", false, { matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1 + 5e-7] })).toEqual([]);
  expect(under("holder", false, { rotation: [0, 0, 0, -1], scale: [1, 1, 1], translation: [0, 0.1, 0] })).toEqual([]);
  expect(under("hand_r", true, { rotation: turn("y", 10) })).toEqual([]);
  expect(under("socket_badge", false, { rotation: turn("y", 10) })).toEqual([]);
  // The mesh node itself is held, whatever it is.
  expect(found(checked(figure, FIGURE, (doc) => (doc["nodes"][3].rotation = turn("y", 180))))).toEqual(["6:not-identity"]);
  // A turned node with no mesh under it is no finding of this mark.
  expect(found(checked(figure, FIGURE, (doc) => (doc["nodes"][2].rotation = turn("y", 10))))).toEqual([]);
});

test("mark 6's test box, only when it is named: its size within 1 mm", () => {
  const sized = (max: number[], options: CheckOptions = BOX): string[] => found(checked(box, options, (doc) => (doc["accessors"][0].max = max)));
  expect([sized([0.5, 2.0009, 0.25]), sized([0.5, 1.9991, 0.25]), sized([0.5, 2.0011, 0.25]), sized([0.5, 1.9989, 0.25])]).toEqual([[], [], ["6:test-box"], ["6:test-box"]]);
  expect([sized([0.5011, 2, 0.25]), sized([0.5, 2, 0.2511])]).toEqual([["6:test-box"], ["6:test-box"]]);
  expect(sized([0.5, 3, 0.25], { ...BOX, testBox: "no_such_box" })).toEqual(["6:test-box"]);
  const { testBox: _, ...unnamed } = BOX;
  expect(sized([0.5, 3, 0.25], unnamed)).toEqual([]);
});

test("mark 7: the grip within 1 mm of the origin, the muzzle ahead on the centre plane, each frame within half a degree", () => {
  const moved = (node: number, change: Doc, options: CheckOptions = GUN): string[] => found(checked(gun, options, (doc) => Object.assign(doc["nodes"][node], change)));
  expect([moved(1, { translation: [0, 0.0009, 0] }), moved(1, { translation: [0, 0.0011, 0] })]).toEqual([[], ["7:grip-origin"]]);
  expect([moved(3, { translation: [0.0009, 0.02, 0.6] }), moved(3, { translation: [-0.0011, 0.02, 0.6] })]).toEqual([[], ["7:muzzle-centre"]]);
  expect([moved(3, { translation: [0, 0.02, 0] }), moved(3, { translation: [0, 0.02, -0.6] })]).toEqual([["7:muzzle-forward"], ["7:muzzle-forward"]]);
  expect([moved(3, { rotation: turn("y", 0.4) }), moved(3, { rotation: turn("y", 0.6) })]).toEqual([[], ["7:socket-frame"]]);
  expect([moved(4, { rotation: turn("z", 0.4) }), moved(4, { rotation: turn("z", 0.6) })]).toEqual([[], ["7:socket-frame"]]);
  // The eject socket's frame is the entry's alone: held to it when given, not checked without it.
  expect(moved(5, { rotation: turn("y", -84) })).toEqual(["7:socket-frame"]);
  const { ejectFrame: _, ...noEject } = GUN;
  const unchecked = checked(gun, noEject, (doc) => (doc["nodes"][5].rotation = turn("y", 33)));
  expect([unchecked.verdict, found(unchecked, "note")]).toEqual(["PASS", ["7:frame-not-checked"]]);
  expect(moved(5, {}, { ...GUN, ejectFrame: { forward: [0, 0, 0], up: [0, 1, 0] } })).toEqual(["7:eject-entry"]);
  // A socket's place and frame are read through the nodes above it.
  const mounted = (change: Doc): string[] => found(checked(gun, GUN, (doc) => (doc["nodes"].push({ name: "mount", children: [1, 3], ...change }), (doc["nodes"][0].children = [2, 4, 5]), doc["scenes"][0].nodes.push(6))));
  expect([mounted({}), mounted({ translation: [0, 0, 0.002] }), mounted({ rotation: turn("x", 5) })]).toEqual([[], ["7:grip-origin"], ["7:socket-frame", "7:socket-frame"]]);
  expect(mounted({ matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0.002, 1] })).toEqual(["7:grip-origin"]);
  // A turned parent moves the socket it holds (parent times child, never the other way round): the muzzle leaves the centre plane.
  expect(mounted({ rotation: turn("y", 30) })).toEqual(["7:muzzle-centre", "7:socket-frame", "7:socket-frame"]);
  expect(mounted({ scale: "big" })).toEqual(["7:socket-unread", "7:socket-unread"]);
  // Two nodes of one socket's name; a socket the entry does not list; a listed name AX-R11 gives no frame.
  expect(found(checked(gun, GUN, (doc) => (doc["nodes"][4].name = "socket_grip")))).toEqual(["7:socket-missing", "7:socket-missing"]);
  expect(found(checked(gun, { ...GUN, sockets: SOCKETS.slice(0, 3) }), "note")).toEqual(["7:socket-unlisted"]);
  expect(found(checked(gun, { ...GUN, sockets: [...SOCKETS, "socket_strap"] }, (doc) => (doc["nodes"].push({ name: "socket_strap" }), doc["nodes"][0].children.push(6))), "note")).toEqual(["7:frame-not-checked"]);
  // Not a held gun, and no socket listed: nothing of this mark is asked.
  expect(found(checked(gun, { ...GUN, heldGun: false, sockets: [] }))).toEqual([]);
});

/** A gun whose one primitive is drawn from `count` indices, or from `count` vertices when `indexed` is false, in a draw mode. */
const drawn = (count: number, mode?: number, indexed = true): Plant => (doc) => {
  if (indexed) doc["accessors"][2] = { componentType: 5125, count, type: "SCALAR" };
  else (delete primitive(doc)["indices"], (doc["accessors"][0].count = count));
  if (mode !== undefined) primitive(doc)["mode"] = mode;
};

test("his budget row: at the upper end of aim for nothing, above it a warning, above look out above a failure", () => {
  const at = (triangles: number, budget: BudgetRow | null = WEAPON): [string, string[], string[]] => {
    const result = checked(gun, { ...GUN, budget }, drawn(triangles * 3));
    return [result.verdict, found(result, "warn"), found(result)];
  };
  expect([at(1500), at(1501), at(2500), at(2501)]).toEqual([
    ["PASS", [], []],
    ["WARN", ["budget:above-aim-for"], []],
    ["WARN", ["budget:above-aim-for"], []],
    ["FAIL", [], ["budget:above-look-out"]],
  ]);
  // The two levels are data: his veto changes a word, no code.
  expect(at(1501, { ...WEAPON, aboveAimFor: "fail" })).toEqual(["FAIL", [], ["budget:above-aim-for"]]);
  expect(at(2501, { ...WEAPON, aboveLookOut: "warn" })).toEqual(["WARN", ["budget:above-look-out"], []]);
  // Known before any run: the rifle prototype's 2,596 triangles (asset-export-rules.md, AX-R13) are above the row.
  expect(at(2596)[0]).toBe("FAIL");
  const unjudged = checked(gun, { ...GUN, budget: null }, drawn(90000));
  expect([unjudged.verdict, found(unjudged, "note"), unjudged.numbers.triangles]).toEqual(["PASS", ["budget:no-budget"], 30000]);
});

test("the triangles are counted as drawn: by draw mode, with or without indices, once for every node of the default scene", () => {
  const triangles = (plant: Plant): number => checked(gun, GUN, plant).numbers.triangles;
  expect([triangles(drawn(10)), triangles(drawn(10, 4)), triangles(drawn(10, 5)), triangles(drawn(10, 6)), triangles(drawn(2, 5)), triangles(drawn(10, 1))]).toEqual([3, 3, 8, 8, 0, 0]);
  expect([triangles(drawn(9, undefined, false)), triangles(drawn(9, 5, false))]).toEqual([3, 7]);
  expect(found(checked(gun, GUN, drawn(9, 7)))).toEqual(["file:shape"]);
  expect(found(checked(gun, GUN, (doc) => (primitive(doc)["indices"] = 44)))).toEqual(["file:shape"]);
  const twice = checked(gun, GUN, (doc) => (drawn(30)(doc, gun()), doc["nodes"].push({ name: "second", mesh: 0 }, { name: "unseen", mesh: 0 }), doc["scenes"][0].nodes.push(6), doc["scenes"].push({ nodes: [7] })));
  expect([twice.numbers.triangles, twice.numbers.drawnMeshes, twice.numbers.meshes, found(twice)]).toEqual([20, 2, 1, []]);
  // No default scene named: the first one, as the loader takes it. No scene at all: every top node, and a note.
  expect(triangles((doc) => delete doc["scene"])).toBe(1);
  const sceneless = checked(gun, GUN, (doc) => (delete doc["scene"], delete doc["scenes"]));
  expect([sceneless.numbers.triangles, found(sceneless, "note"), found(sceneless)]).toEqual([1, ["file:no-scene"], []]);
  expect(found(checked(gun, GUN, (doc) => (doc["scene"] = 3)))).toEqual(["file:shape"]);
  expect(found(checked(gun, GUN, (doc) => (doc["scenes"][0].nodes = [1])))).toEqual(["file:shape"]);
});

test("the container: a cut file, a wrong length, chunks that do not fit, a chunk that is no JSON", () => {
  const { doc, bin } = gun();
  const whole = writeGlb(doc, bin);
  const container = (bytes: Uint8Array): string[] => found(checkModel(bytes, GUN));
  expect(container(new Uint8Array(0))).toEqual(["1:glb-short"]);
  expect(container("glTF" as unknown as Uint8Array)).toEqual(["1:glb-bytes"]);
  expect(container(whole.subarray(0, 12))).toEqual(["1:glb-json-first", "1:glb-length"]);
  expect(container(writeGlb(doc, bin, { length: whole.length + 4 }))).toEqual(["1:glb-length"]);
  const longer = (extra: number[], from: Uint8Array = whole): Uint8Array => {
    const out = new Uint8Array(from.length + extra.length);
    out.set(from);
    out.set(extra, from.length);
    new DataView(out.buffer).setUint32(8, out.length, true);
    return out;
  };
  expect(container(longer([1, 2, 3, 4, 5]))).toEqual(["1:glb-chunk"]);
  expect(container(longer([4, 0, 0, 0, 0x42, 0x49, 0x4e, 0, 9, 9, 9, 9]))).toEqual(["1:glb-chunk"]);
  expect(container(longer([200, 0, 0, 0, 0x42, 0x49, 0x4e, 0, 9, 9, 9, 9]))).toEqual(["1:glb-chunk"]);
  // The file's only binary chunk reaching past the file's end; a chunk whose length is no multiple of 4.
  expect(container(longer([200, 0, 0, 0, 0x42, 0x49, 0x4e, 0, 9, 9, 9, 9], writeGlb(doc, null)))).toEqual(["1:glb-chunk"]);
  expect(container(longer([6, 0, 0, 0, 0x58, 0x58, 0x58, 0x58, 1, 2, 3, 4, 5, 6]))).toEqual(["1:glb-chunk"]);
  expect(container(longer([4, 0, 0, 0, 0x4a, 0x53, 0x4f, 0x4e, 0x7b, 0x7d, 0x20, 0x20]))).toEqual(["1:glb-chunk"]);
  // A chunk of a type the format does not name is passed over, as the specification asks.
  expect(container(longer([4, 0, 0, 0, 0x58, 0x58, 0x58, 0x58, 9, 9, 9, 9]))).toEqual([]);
  expect(container(writeGlb(new Uint8Array([0x7b, 0xff, 0xfe, 0x7d]), bin))).toEqual(["1:glb-utf8"]);
  expect(container(writeGlb("{ no json", bin))).toEqual(["1:glb-json"]);
  expect(container(writeGlb("[1, 2]", bin))).toEqual(["1:glb-json"]);
  // Cut at every length, the file fails and nothing throws; inside a larger buffer, at an odd place, it reads the same.
  for (let length = 0; length < whole.length; length += 1) expect(checkModel(whole.subarray(0, length), GUN).verdict).toBe("FAIL");
  const inside = new Uint8Array(whole.length + 9);
  inside.set(whole, 5);
  expect(checkModel(inside.subarray(5, 5 + whole.length), GUN).verdict).toBe("PASS");
  expect(readGlb(whole).bin?.length).toBe(bin.length);
});

test("a hostile document ends in a finding, never in a throw or a hang", () => {
  const shaped = (plant: Plant, make: () => Written = gun, options: CheckOptions = GUN): string[] => [...new Set(found(checked(make, options, plant)))];
  // Nodes that loop, hang under themselves or under two nodes, or name what is not there.
  expect(shaped((doc) => (doc["nodes"][5].children = [0]))).toEqual(["7:socket-unread", "file:shape"]);
  expect(shaped((doc) => (doc["nodes"][5].children = [5]))).toEqual(["file:shape"]);
  expect(shaped((doc) => (doc["nodes"][4].children = [5]))).toEqual(["file:shape"]);
  for (const child of [99, -1, 1.5, "1", null, {}]) expect(shaped((doc) => (doc["nodes"][5].children = [child]))).toEqual(["file:shape"]);
  expect(shaped((doc) => (doc["nodes"][5].children = "all"))).toEqual(["file:shape"]);
  expect(shaped((doc) => (doc["nodes"][0].mesh = 3))).toEqual(["file:shape"]);
  for (const joints of [[77], 4]) expect(shaped((doc) => (doc["skins"] = [{ joints }]))).toEqual(["file:shape"]);
  // A loop the scene does not list.
  expect(shaped((doc) => doc["nodes"].push({ name: "a", children: [7] }, { name: "b", children: [6] }))).toEqual(["file:shape"]);
  // Lists that are no lists, members that are no objects: one defect a plant.
  expect(shaped((doc) => (doc["nodes"] = { length: 3 }))).toEqual(["7:socket-missing", "file:shape"]);
  expect(shaped((doc) => (doc["nodes"] = [1, null, "x", []]))).toEqual(["2:node-name", "7:socket-missing", "file:shape"]);
  expect(shaped((doc) => doc["meshes"].push({ primitives: "none" }))).toEqual(["file:shape"]);
  expect(shaped((doc) => doc["meshes"].push({ primitives: [7] }))).toEqual(["2:primitive-material", "5:no-normal", "6:no-position", "file:shape"]);
  expect(shaped((doc) => (doc["accessors"] = "none"))).toEqual(["6:no-position", "file:shape"]);
  // A value that would throw when turned into text by its own means is shown by its kind.
  const trap = { toString: 1, valueOf: null };
  const trapped = checked(gun, GUN, (doc) => ((doc["nodes"][0].name = trap), (doc["extensionsRequired"] = [trap]), (doc["asset"].version = trap), (primitive(doc)["attributes"].WEIGHTS_0 = trap), (primitive(doc)["material"] = trap), (doc["scene"] = trap)));
  expect([...new Set(found(trapped))]).toEqual(["1:asset-version", "1:extensions-required", "2:node-name", "2:primitive-material", "4:half-set", "4:weights-unread", "file:shape"]);
  expect(trapped.findings.map((finding) => finding.text).join("\n")).toContain("node 0 is named a object");
  // A name is shown with its control characters escaped, and cut.
  const named = checked(gun, GUN, (doc) => (doc["nodes"][0].name = `\u001b[31m${"x".repeat(300)}`));
  expect(named.findings[0]?.text).toContain(`"\\u001b[31m${"x".repeat(55)}…"`);
  // A member named as the language's own: read as data.
  const { doc, bin } = gun();
  const proto = JSON.stringify(doc).replace('"scene":0', '"scene":0,"__proto__":{"nodes":5},"constructor":7');
  expect(checkModel(writeGlb(proto, bin), GUN).verdict).toBe("PASS");
  // Very many findings are counted, not all listed: 500 materials with three findings each, 200 of the 1,500 listed.
  const many = checked(gun, GUN, (doc) => (doc["materials"] = Array.from({ length: 500 }, () => ({ name: "Bad Name" }))));
  expect([many.verdict, many.findings.length, many.findings.at(-1)?.text]).toEqual(["FAIL", 201, "1300 more findings are not listed"]);
});

test("the weights' accessor is read only inside the binary chunk", () => {
  const unread = (change: Doc, view: Doc = {}): string[] => found(checked(figure, FIGURE, (doc) => (Object.assign(doc["accessors"][3], change), Object.assign(doc["bufferViews"][3], view))));
  for (const change of [{ bufferView: undefined }, { bufferView: 9 }, { sparse: { count: 1 } }, { componentType: 5130 }, { type: "MAT4" }, { count: 4 }, { count: -1 }, { count: 2.5 }, { byteOffset: 4 }, { byteOffset: "0" }]) {
    expect(unread(change), JSON.stringify(change)).toEqual(["4:weights-unread"]);
  }
  for (const view of [{ byteLength: 4096 }, { byteOffset: 4096 }, { byteStride: 12 }, { byteStride: 20 }, { buffer: 1 }, { byteLength: -4 }]) expect(unread({}, view), JSON.stringify(view)).toEqual(["4:weights-unread"]);
  expect(found(checked(figure, FIGURE, (doc) => (doc["buffers"][0].uri = "elsewhere.bin")))).toEqual(["4:weights-unread"]);
  expect(found(checkModel(writeGlb(figure().doc, null), FIGURE))).toEqual(["4:weights-unread"]);
  // Rows that stand apart (a byte stride) are read row by row.
  const { bin, views } = layOut([floats([0.5, 0.5, 0, 0, 9, 0.25, 0.25, 0.25, 0.25, 9])]);
  const striding = { accessors: [{ bufferView: 0, componentType: 5126, count: 2, type: "VEC4" }], bufferViews: [{ ...views[0], byteStride: 20 }], buffers: [{ byteLength: bin.length }] };
  const rows = accessorRows(striding, bin, 0);
  expect(rows.problem === undefined ? [...rows.values] : rows.problem).toEqual([0.5, 0.5, 0, 0, 0.25, 0.25, 0.25, 0.25]);
  expect(accessorRows(striding, bin, { toString: 1 })).toEqual({ problem: "accessor (no number) is not in the file" });
});

test("a very deep file and changed bytes: the check ends, and gives one of its four verdicts", () => {
  // A chain of 60,000 nodes with a mesh and a socket at its far end: every walk over it is one pass.
  const deep = checked(gun, { ...GUN, heldGun: false, sockets: ["socket_far"] }, (doc) => {
    const chain = Array.from({ length: 60000 }, (_, at) => ({ name: `link_${at}`, children: [at + 1], translation: [0, 0, 0.001] }));
    doc["nodes"] = [...chain, { name: "socket_far", mesh: 0 }];
    doc["extras"] = JSON.parse(`${"[".repeat(3000)}${"]".repeat(3000)}`);
  });
  expect([deep.verdict, deep.numbers.triangles, deep.numbers.nodes, found(deep, "note")]).toEqual(["PASS", 1, 60001, ["7:frame-not-checked"]]);
  // One byte changed at a time, by a fixed sequence: no change makes the check throw.
  const { doc, bin } = figure();
  const whole = writeGlb(doc, bin);
  let seed = 20261206;
  const next = (below: number): number => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0), seed % below);
  const verdicts = new Set<string>();
  for (let round = 0; round < 600; round += 1) {
    const changed = whole.slice();
    changed[next(changed.length)] = next(256);
    verdicts.add(checkModel(changed, FIGURE).verdict);
  }
  expect([...verdicts].filter((verdict) => !["PASS", "WARN", "FAIL", "HELD"].includes(verdict))).toEqual([]);
  expect(verdicts.has("FAIL")).toBe(true);
});

// The command, from memory: a made-up budgets file of one row, and files by name.
const BUDGETS = JSON.stringify({ above_aim_for: "warn", above_look_out: "fail", rows: [{ class: "weapon", asset: "Weapon", aim_for: [300, 1500], look_out_above: 2500 }] });
const FILES = new Map<string, Uint8Array>();
const store = (name: string, plant: Plant = () => {}): string => {
  const written = gun();
  plant(written.doc, written);
  FILES.set(name, writeGlb(written.doc, written.bin));
  return name;
};
const readFile = (path: string): Uint8Array => {
  const bytes = FILES.get(path);
  if (bytes === undefined) throw new Error("no such file");
  return bytes;
};
const run = (...args: string[]) => runModelCheck({ args, readFile, budgetsText: BUDGETS });
const ENTRY = ["--class", "weapon", "--slots", "unit_dark", "--sockets", SOCKETS.join(","), "--held-gun", "--eject-forward", "-1,0,0", "--eject-up", "0,1,0"];

test("the command's exit codes: 0 for PASS and WARN, 1 for FAIL, 3 for HELD, 2 for a file it cannot open or a wrong call", () => {
  const pass = run(store("gun.glb"), ...ENTRY);
  expect([pass.exitCode, pass.result?.verdict, pass.lines[0]]).toEqual([EXIT.ok, "PASS", "model-check: gun.glb as weapon (Weapon): PASS"]);
  const warn = run(store("heavy.glb", drawn(1501 * 3)), ...ENTRY);
  expect([warn.exitCode, warn.result?.verdict]).toEqual([0, "WARN"]);
  const fail = run(store("rifle.glb", drawn(2596 * 3)), ...ENTRY);
  expect([fail.exitCode, fail.result?.verdict]).toEqual([1, "FAIL"]);
  const held = run(store("painted.glb", (doc) => (doc["images"] = [{}])), ...ENTRY);
  expect([held.exitCode, held.result?.verdict]).toEqual([3, "HELD"]);
  expect(held.lines).toContain("HELD: nothing fails, and the file holds what his open Textures call covers; it is not passed until his answer is recorded");
  expect([run("missing.glb", ...ENTRY).exitCode, run("missing.glb", ...ENTRY).lines]).toEqual([2, ["model-check: missing.glb could not be opened"]]);
  const wrong: string[][] = [
    [],
    ["gun.glb"],
    ["gun.glb", "other.glb", ...ENTRY],
    ["gun.glb", "--class", "starship"],
    ["gun.glb", "--class"],
    ["gun.glb", "--class", "--json"],
    ["gun.glb", ...ENTRY, "--class", "weapon"],
    ["gun.glb", ...ENTRY, "--loud"],
    ["gun.glb", "--class", "weapon", "--eject-forward", "1,0,0"],
    ["gun.glb", "--class", "weapon", "--eject-forward", "1,0", "--eject-up", "0,1,0"],
    ["gun.glb", "--class", "weapon", "--eject-forward", "a,b,c", "--eject-up", "0,1,0"],
  ];
  for (const args of wrong) expect([run(...args).exitCode, run(...args).lines.at(-1), run(...args).result], args.join(" ")).toEqual([2, USAGE, null]);
  expect(run("gun.glb", "--class", "starship").lines[0]).toBe('model-check: --class "starship" is no budget row: the rows are weapon');
  for (const budgetsText of ["{", "{}", JSON.stringify({ above_aim_for: "warn", above_look_out: "loud", rows: [] }), BUDGETS.replace("2500", "1000"), BUDGETS.replace("[300,1500]", "[300]")]) {
    expect(runModelCheck({ args: ["gun.glb", ...ENTRY], readFile, budgetsText }).exitCode).toBe(2);
  }
});

test("the command's lines name each mark's script half, and call no pass mark passed", () => {
  expect(run(store("gun.glb"), ...ENTRY).lines).toEqual([
    "model-check: gun.glb as weapon (Weapon): PASS",
    "J half of mark 1 (PM-0005-47): no finding on this file",
    "J half of mark 2 (PM-0005-48): no finding on this file",
    "J half of mark 3 (PM-0005-49), only its line that no node is named root: no finding on this file",
    "J half of mark 4 (PM-0005-50): no finding on this file",
    "J half of mark 5 (PM-0005-51): no finding on this file",
    "J half of mark 6 (PM-0005-52): no finding on this file",
    "J half of mark 7 (PM-0005-53): no finding on this file",
    "his budget row (Weapon: aim for up to 1500 triangles, look out above 2500), 1 triangles: no finding on this file",
    "numbers, not judged: 3 vertices, 6 nodes, 1 meshes (1 drawn; at most 1 primitives in one), 1 materials, 0 skins, 0 joints, 0 images",
    "not proven by this script: marks 3 (the joints), 8, 9 and 10 and every loader half need the game's loader or a real Blender export (change-set M)",
    "the marks are a draft's (ADR 0005 is proposed): no finding here calls a pass mark passed",
  ]);
  const failed = run(store("bad.glb", (doc) => ((doc["nodes"][0].name = "Cube.001"), (doc["nodes"][5].children = [5]))), "--class", "weapon", "--slots", "unit_dark");
  expect(failed.lines.slice(2, 4)).toEqual(["J half of mark 2 (PM-0005-48): 1 finding", '  FAIL  node 0 is named "Cube.001": a name takes lower-case letters, digits and underscores only (AX-R7)']);
  expect(failed.lines).toContain("the file's own shape: 1 finding");
  expect(failed.lines).toContain("J half of mark 7 (PM-0005-53): no finding on this file");
  expect(failed.lines).toContain("  note  5 nodes named socket_… are not in the entry's list: not checked");
  // A file whose document cannot be read: only the container was checked, and the lines say so.
  FILES.set("text.glb", new TextEncoder().encode("this is no model file"));
  const unread = run("text.glb", ...ENTRY);
  expect([unread.exitCode, unread.result?.read, unread.lines.length]).toEqual([1, false, 11]);
  expect(unread.lines.slice(1, 4)).toEqual(["J half of mark 1 (PM-0005-47): 1 finding", "  FAIL  the file starts with 0x73696874, not with GLB's magic 0x46546c67", "J half of mark 2 (PM-0005-48): not checked, the file's document could not be read"]);
  const json = run("gun.glb", ...ENTRY, "--json");
  expect([json.lines.length, JSON.parse(json.lines[0] ?? "").verdict, JSON.parse(json.lines[0] ?? "").class]).toEqual([1, "PASS", "weapon"]);
});
