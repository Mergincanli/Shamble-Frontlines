// The model checker: what a script can say of one GLB file, before the first model exists. It runs the script halves
// (J) of the checks in docs/research/asset-export-rules.md section 5 (marks 1, 2, 4, 5, 6 and 7, and mark 3's line
// that no node is named `root`) and holds the file's triangles to one row of his starting budgets (docs/LOOK_V2.md
// section 8). Plain JavaScript for the browser and for Node, its types in model-check.d.mts; the command is
// tools/model-check.mjs.
// What it cannot say: marks 3 (the joints), 8, 9 and 10 and every loader half (L) need the game's loader or a real
// Blender export, which are change-set M's. The marks are a draft's (ADR 0005 is proposed, not accepted), so a result
// says "no finding", never that a pass mark passed.
// Nothing here throws or hangs on a hostile file: every list is checked to be a list, every index to be in it, every
// walk over the nodes ends by itself, and a value from the file is shown only through `show`.

import { accessorRows, isIndex, isRecord, readGlb } from "./glb.mjs";

/** The marks run here, with their ids in ADR 0005's draft table. */
export const MARKS = [["1", "PM-0005-47"], ["2", "PM-0005-48"], ["3", "PM-0005-49"], ["4", "PM-0005-50"], ["5", "PM-0005-51"], ["6", "PM-0005-52"], ["7", "PM-0005-53"]];
/** A material's prefix is its class (AX-R8). */
export const SLOT_PREFIXES = ["faction_", "unit_", "emissive_", "structure_", "environment_"];
/** The sockets every held gun's entry lists (AX-R11; mark 7). */
export const HELD_GUN_SOCKETS = ["socket_grip", "socket_support", "socket_muzzle"];
/** Why a file is HELD: his open call, and the draft check that would refuse the file. */
export const HELD_WHY = "his open call (textures on models: docs/LOOK_V2.md section 8); the draft check PM-0005-51 (AX-R16) would refuse this file";

// AX-R7: lower-case letters, digits and underscores only.
const PLAIN_NAME = /^[a-z0-9_]+$/;
// AX-R11: these four point along the bore with the gun's up, so their frame is the gun's own.
const BORE_SOCKETS = ["socket_grip", "socket_support", "socket_muzzle", "socket_sight"];
const BORE = { forward: [0, 0, 1], up: [0, 1, 0] };
// Mark 4: float weights sum to within this of 1.
const WEIGHT_SUM = 0.001;
// Marks 6 and 7: 1 mm, in metres.
const NEAR_M = 0.001;
// Mark 7: a socket's frame within this many degrees.
const FRAME_DEG = 0.5;
// The checker's own: how far a written rotation or scale may stand from identity and still be identity (mark 6
// says "identity"; an applied transform is written exactly or left out).
const IDENTITY = 1e-6;
// Mark 6's test box: 1.0 m wide (x), 2.0 m high (y), 0.5 m deep (z).
const TEST_BOX_M = [1.0, 2.0, 0.5];
// No more findings than this are listed; the rest are counted.
const FINDINGS_MOST = 200;

/** A value from the file, shown: a text in quotes with its control characters escaped and cut at 60, else its kind. */
const show = (value) => (typeof value === "string" ? JSON.stringify(value.length > 60 ? `${value.slice(0, 60)}…` : value) : value === undefined ? "nothing" : `a ${Array.isArray(value) ? "list" : typeof value}`);
/** Whether a value is a list of `length` finite numbers. */
const numbersOf = (value, length) => Array.isArray(value) && value.length === length && value.every((entry) => typeof entry === "number" && Number.isFinite(entry));
/** A list's length; 1 for a member that is there and no list; 0 for a missing one. */
const lengthOf = (value) => (Array.isArray(value) ? value.length : value === undefined ? 0 : 1);
const attributesOf = (primitive) => (isRecord(primitive.attributes) ? primitive.attributes : {});
const isSocket = (node) => typeof node.name === "string" && node.name.startsWith("socket_");

/** The file's lists, each checked to be a list of objects, with who stands above each node and which nodes are joints. */
function fileOf(doc, add) {
  const shape = (text) => add("fail", "file", "shape", text);
  const list = (key) => {
    const value = doc[key];
    if (value === undefined) return [];
    if (!Array.isArray(value)) {
      shape(`the document's ${key} is no list`);
      return [];
    }
    return value.map((entry, at) => {
      if (isRecord(entry)) return entry;
      shape(`${key}[${at}] is no object`);
      return {};
    });
  };
  const [nodes, meshes, materials, accessors, skins, scenes] = ["nodes", "meshes", "materials", "accessors", "skins", "scenes"].map(list);
  const primitives = meshes.map((mesh, m) => {
    if (!Array.isArray(mesh.primitives)) {
      shape(`mesh ${m} has no list of primitives`);
      return [];
    }
    return mesh.primitives.map((primitive, p) => {
      if (isRecord(primitive)) return primitive;
      shape(`mesh ${m}, primitive ${p} is no object`);
      return {};
    });
  });
  // Each node's one node above it, or -1. A child named twice, or a node under itself, is not linked.
  const above = new Int32Array(nodes.length).fill(-1);
  nodes.forEach((node, at) => {
    if (node.mesh !== undefined && !isIndex(node.mesh, meshes.length)) shape(`node ${at} names a mesh that is not in the file`);
    if (node.children === undefined) return;
    if (!Array.isArray(node.children)) return shape(`node ${at}'s children are no list`);
    for (const child of node.children) {
      if (!isIndex(child, nodes.length)) shape(`node ${at} names a child that is not in the file`);
      else if (child === at || above[child] !== -1) shape(`node ${child} hangs under two nodes, or under itself`);
      else above[child] = at;
    }
  });
  const joint = new Uint8Array(nodes.length);
  skins.forEach((skin, s) => {
    if (!Array.isArray(skin.joints)) return shape(`skin ${s} has no list of joints`);
    for (const at of skin.joints) {
      if (isIndex(at, nodes.length)) joint[at] = 1;
      else shape(`skin ${s} names a joint that is not in the file`);
    }
  });
  const file = { nodes, meshes, materials, accessors, skins, scenes, primitives, above, joint };
  // With one node above each at most, every node hangs under a top node or in a loop: the walk down from the top
  // nodes finds the first kind, and the rest are the second.
  const tops = nodes.map((_, at) => at).filter((at) => above[at] === -1);
  const reached = reach(file, tops).reduce((sum, flag) => sum + flag, 0);
  if (reached < nodes.length) shape(`${nodes.length - reached} nodes hang in a loop, under no top node`);
  return file;
}

/** Which nodes hang under the given ones, themselves included: one flag a node. Each node is visited once. */
function reach(file, from) {
  const seen = new Uint8Array(file.nodes.length);
  const stack = [...from];
  while (stack.length > 0) {
    const at = stack.pop();
    if (seen[at] === 1) continue;
    seen[at] = 1;
    const children = file.nodes[at].children;
    if (!Array.isArray(children)) continue;
    for (const child of children) if (isIndex(child, file.nodes.length) && file.above[child] === at) stack.push(child);
  }
  return seen;
}

/** Calls `each` with every primitive of every mesh, and where it stands. */
function eachPrimitive(file, each) {
  file.primitives.forEach((list, m) => list.forEach((primitive, p) => each(primitive, `mesh ${m}, primitive ${p}`)));
}

/** The indexes of the nodes of a name. */
const named = (file, name) => file.nodes.flatMap((node, at) => (node.name === name ? [at] : []));

/** Mark 1's script half on the document: a glTF 2 `asset.version`, and no `extensionsRequired`. */
function markOne(doc, add) {
  const version = isRecord(doc.asset) ? doc.asset.version : undefined;
  if (typeof version !== "string" || !/^2\.\d+$/.test(version)) add("fail", "1", "asset-version", `asset.version is ${show(version)}, not a version 2 of glTF`);
  if (doc.extensionsRequired !== undefined) {
    const names = Array.isArray(doc.extensionsRequired) ? doc.extensionsRequired.slice(0, 8).map(show).join(", ") : show(doc.extensionsRequired);
    add("fail", "1", "extensions-required", `extensionsRequired is in the file (${names}): a model file needs no extension`);
  }
}

/** Mark 2: every primitive has a material; every material is a slot of the entry, named by its class; node names. */
function markTwo(file, options, add) {
  const slots = new Set(options.slots);
  file.materials.forEach((material, at) => {
    const name = material.name;
    if (typeof name !== "string" || name === "") return add("fail", "2", "material-name", `material ${at} has no name: a material's name is its slot name (AX-R8)`);
    if (!slots.has(name)) add("fail", "2", "material-slot", `material ${show(name)} is not in the entry's slot list`);
    if (!PLAIN_NAME.test(name)) add("fail", "2", "material-plain", `material ${show(name)}: a name takes lower-case letters, digits and underscores only (AX-R7)`);
    if (!SLOT_PREFIXES.some((prefix) => name.startsWith(prefix))) add("fail", "2", "material-prefix", `material ${show(name)} starts with no class of AX-R8 (${SLOT_PREFIXES.join(", ")})`);
  });
  eachPrimitive(file, (primitive, where) => {
    if (primitive.material === undefined) add("fail", "2", "primitive-material", `${where} has no material`);
    else if (!isIndex(primitive.material, file.materials.length)) add("fail", "2", "primitive-material", `${where} names a material that is not in the file`);
  });
  file.nodes.forEach((node, at) => {
    if (typeof node.name !== "string" || !PLAIN_NAME.test(node.name)) add("fail", "2", "node-name", `node ${at} is named ${show(node.name)}: a name takes lower-case letters, digits and underscores only (AX-R7)`);
  });
}

/** Mark 3's one line a file alone proves: no node is named `root` (AX-R10). */
function markThreeRoot(file, add) {
  file.nodes.forEach((node, at) => {
    if (node.name === "root") add("fail", "3", "root-node", `node ${at} is named root: that name is the client's own node's (AX-R10)`);
  });
}

/** Mark 4: one set of joints and weights; each vertex's weights sum to 1, read from the binary chunk. */
function markFour(file, doc, bin, add) {
  const done = new Set();
  eachPrimitive(file, (primitive, where) => {
    const attributes = attributesOf(primitive);
    const more = Object.keys(attributes).filter((key) => /^(JOINTS|WEIGHTS)_[1-9][0-9]*$/.test(key));
    if (more.length > 0) add("fail", "4", "second-set", `${where} has ${more.slice(0, 4).map(show).join(", ")}: one set of joints and weights`);
    const weights = attributes.WEIGHTS_0;
    if ((attributes.JOINTS_0 === undefined) !== (weights === undefined)) add("fail", "4", "half-set", `${where} has JOINTS_0 or WEIGHTS_0 without the other`);
    if (weights === undefined || done.has(weights)) return;
    done.add(weights);
    const rows = accessorRows(doc, bin, weights);
    if (rows.problem !== undefined) return add("fail", "4", "weights-unread", `${where}: the weights could not be read (${rows.problem})`);
    // A normalised integer's whole: the sum that is exactly 1. Zero for floats.
    const whole = rows.componentType === 5121 ? 255 : rows.componentType === 5123 ? 65535 : 0;
    if (rows.width !== 4 || (rows.componentType !== 5126 && (whole === 0 || !rows.normalized))) {
      return add("fail", "4", "weights-form", `${where}: the weights are no rows of four floats or of four normalised unsigned integers`);
    }
    let off = 0;
    let first = "";
    for (let row = 0; row < rows.count; row += 1) {
      const sum = rows.values[row * 4] + rows.values[row * 4 + 1] + rows.values[row * 4 + 2] + rows.values[row * 4 + 3];
      if (whole === 0 ? Math.abs(sum - 1) <= WEIGHT_SUM : sum === whole) continue;
      if (off === 0) first = `vertex ${row} sums to ${whole === 0 ? sum.toFixed(4) : `${sum} of ${whole}`}`;
      off += 1;
    }
    if (off > 0) add("fail", "4", "weights-sum", `${where}: the weights of ${off} of ${rows.count} vertices do not sum to 1 (the first: ${first})`);
  });
}

/** Whether a material links a texture: in its own members, or in one of its extensions' members. */
function linksTexture(material) {
  const metal = isRecord(material.pbrMetallicRoughness) ? material.pbrMetallicRoughness : {};
  const extensions = isRecord(material.extensions) ? Object.values(material.extensions).filter(isRecord) : [];
  return [material, metal, ...extensions].some((part) => Object.keys(part).some((key) => key.endsWith("Texture") && part[key] !== undefined));
}

/** Mark 5: normals; no animation, morph target, camera or light. What his open Textures call covers is held. */
function markFive(doc, file, add) {
  let colours = 0;
  eachPrimitive(file, (primitive, where) => {
    const attributes = attributesOf(primitive);
    if (attributes.NORMAL === undefined) add("fail", "5", "no-normal", `${where} has no NORMAL`);
    if (lengthOf(primitive.targets) > 0) add("fail", "5", "morph-targets", `${where} has morph targets`);
    if (Object.keys(attributes).some((key) => /^COLOR_[0-9]+$/.test(key))) colours += 1;
  });
  if (lengthOf(doc.animations) > 0) add("fail", "5", "animations", `${lengthOf(doc.animations)} animations in the file`);
  if (lengthOf(doc.cameras) > 0) add("fail", "5", "cameras", `${lengthOf(doc.cameras)} cameras in the file`);
  const light = "KHR_lights_punctual";
  const used = Array.isArray(doc.extensionsUsed) && doc.extensionsUsed.includes(light);
  const carried = [doc, ...file.nodes].some((owner) => isRecord(owner.extensions) && owner.extensions[light] !== undefined);
  if (used || carried) add("fail", "5", "lights", `lights in the file (${light})`);
  const held = (id, count, what) => {
    if (count > 0) add("held", "5", id, `${count} ${what}: ${HELD_WHY}`);
  };
  held("images", lengthOf(doc.images), "images in the file");
  held("textures", lengthOf(doc.textures), "textures in the file");
  held("samplers", lengthOf(doc.samplers), "samplers in the file");
  held("texture-links", file.materials.filter(linksTexture).length, "materials that link a texture");
  held("vertex-colours", colours, "primitives with vertex colours (COLOR_n)");
}

/** What of a node's own transform turns or scales, in words; null for none (a translation is neither). */
function turnOf(node) {
  if (node.matrix !== undefined) {
    if (!numbersOf(node.matrix, 16)) return "a matrix that is no list of 16 numbers";
    // Column-major: entries 12 to 14 are the translation, free; the rest are the identity's, entry 15 among them.
    const unit = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, null, null, null, 1];
    return unit.every((value, at) => value === null || Math.abs(node.matrix[at] - value) <= IDENTITY) ? null : "a matrix that turns or scales";
  }
  const parts = [];
  const turn = node.rotation;
  if (turn !== undefined && !(numbersOf(turn, 4) && Math.abs(turn[0]) <= IDENTITY && Math.abs(turn[1]) <= IDENTITY && Math.abs(turn[2]) <= IDENTITY && Math.abs(Math.abs(turn[3]) - 1) <= IDENTITY)) {
    parts.push("a rotation");
  }
  if (node.scale !== undefined && !(numbersOf(node.scale, 3) && node.scale.every((value) => Math.abs(value - 1) <= IDENTITY))) parts.push("a scale");
  return parts.length === 0 ? null : parts.join(" and ");
}

/** A POSITION accessor's bounds as [min, max], or null when it has no whole ones. */
function boundsOf(accessor) {
  return numbersOf(accessor.min, 3) && numbersOf(accessor.max, 3) && accessor.min.every((value, at) => value <= accessor.max[at]) ? [accessor.min, accessor.max] : null;
}

/** Mark 6's script half: POSITION bounds; identity on mesh nodes and on the plain nodes above them; the test box. */
function markSix(file, options, add) {
  const { nodes, accessors, above } = file;
  const done = new Set();
  eachPrimitive(file, (primitive, where) => {
    const position = attributesOf(primitive).POSITION;
    if (!isIndex(position, accessors.length)) return add("fail", "6", "no-position", `${where} has no POSITION`);
    if (done.has(position)) return;
    done.add(position);
    if (boundsOf(accessors[position]) === null) add("fail", "6", "position-bounds", `${where}: its POSITION (accessor ${position}) has no whole min and max`);
  });
  // 1: the node holds a mesh; 2: it stands above one. A walk up stops at a node already marked, so all the walks
  // together touch each node once, loop or none.
  const mark = new Uint8Array(nodes.length);
  nodes.forEach((node, at) => {
    if (node.mesh === undefined) return;
    mark[at] |= 1;
    for (let over = above[at]; over !== -1 && (mark[over] & 2) === 0; over = above[over]) mark[over] |= 2;
  });
  nodes.forEach((node, at) => {
    const holds = (mark[at] & 1) !== 0;
    // A joint carries its rest rotation (mark 10 reads those) and a socket may be turned (AX-R11): neither is held
    // to identity for standing above a mesh.
    if (!holds && ((mark[at] & 2) === 0 || file.joint[at] === 1 || isSocket(node))) return;
    const turned = turnOf(node);
    if (turned !== null) add("fail", "6", "not-identity", `node ${at} (${show(node.name)}) ${holds ? "holds a mesh" : "stands above a mesh"} and has ${turned}: rotation and scale are applied before export (AX-R3)`);
  });
  if (options.testBox === undefined) return;
  const found = named(file, options.testBox);
  const box = found.length === 1 ? nodes[found[0]] : null;
  if (box === null || !isIndex(box.mesh, file.meshes.length)) return add("fail", "6", "test-box", `the test box: ${found.length} nodes named ${show(options.testBox)}, where one with a mesh is asked for`);
  const least = [Infinity, Infinity, Infinity];
  const most = [-Infinity, -Infinity, -Infinity];
  for (const primitive of file.primitives[box.mesh]) {
    const position = attributesOf(primitive).POSITION;
    const bounds = isIndex(position, accessors.length) ? boundsOf(accessors[position]) : null;
    if (bounds === null) return add("fail", "6", "test-box", "the test box has a primitive without POSITION bounds: its size is not read");
    for (let axis = 0; axis < 3; axis += 1) {
      least[axis] = Math.min(least[axis], bounds[0][axis]);
      most[axis] = Math.max(most[axis], bounds[1][axis]);
    }
  }
  const size = most.map((value, axis) => value - least[axis]);
  if (!size.every((value, axis) => Math.abs(value - TEST_BOX_M[axis]) <= NEAR_M)) {
    add("fail", "6", "test-box", `the test box measures ${size.map((value) => value.toFixed(4)).join(" × ")} m along x, y and z, not ${TEST_BOX_M.join(" × ")} within 1 mm`);
  }
}

/** A direction of length 1, or null for none. */
function unitOf(vector) {
  const length = Math.hypot(vector[0], vector[1], vector[2]);
  return Number.isFinite(length) && length > 0 ? [vector[0] / length, vector[1] / length, vector[2] / length] : null;
}

/** The angle between two directions of length 1, in degrees. */
const degreesBetween = (a, b) => (Math.acos(Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) * 180) / Math.PI;

/** A node's own transform as 16 numbers, column by column, from its matrix or from its place, turn and scale; null when one of them is malformed. */
function localOf(node) {
  if (node.matrix !== undefined) return numbersOf(node.matrix, 16) ? node.matrix : null;
  const place = node.translation ?? [0, 0, 0];
  const turn = node.rotation ?? [0, 0, 0, 1];
  const scale = node.scale ?? [1, 1, 1];
  if (!numbersOf(place, 3) || !numbersOf(turn, 4) || !numbersOf(scale, 3)) return null;
  const length = Math.hypot(turn[0], turn[1], turn[2], turn[3]);
  if (!(length > 0)) return null;
  const [x, y, z, w] = turn.map((value) => value / length);
  const [sx, sy, sz] = scale;
  return [
    (1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + w * z) * sx, 2 * (x * z - w * y) * sx, 0,
    2 * (x * y - w * z) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + w * x) * sy, 0,
    2 * (x * z + w * y) * sz, 2 * (y * z - w * x) * sz, (1 - 2 * (x * x + y * y)) * sz, 0,
    place[0], place[1], place[2], 1,
  ];
}

/** The product of two transforms, `a` applied after `b`. */
function multiply(a, b) {
  const out = new Array(16).fill(0);
  for (let column = 0; column < 4; column += 1) {
    for (let row = 0; row < 4; row += 1) {
      for (let k = 0; k < 4; k += 1) out[column * 4 + row] += a[k * 4 + row] * b[column * 4 + k];
    }
  }
  return out;
}

/** Where a node stands in the file's own frame, and where its +Z and its +Y point there; null when it cannot be told. */
function worldOf(file, at) {
  let world = localOf(file.nodes[at]);
  let steps = 0;
  for (let over = file.above[at]; world !== null && over !== -1; over = file.above[over]) {
    steps += 1;
    const local = steps > file.nodes.length ? null : localOf(file.nodes[over]);
    world = local === null ? null : multiply(local, world);
  }
  if (world === null) return null;
  const forward = unitOf([world[8], world[9], world[10]]);
  const up = unitOf([world[4], world[5], world[6]]);
  return forward === null || up === null ? null : { place: [world[12], world[13], world[14]], forward, up };
}

/** Mark 7's script half: the entry's socket list against the file's nodes, their places and their frames. */
function markSeven(file, options, add) {
  if (options.heldGun) {
    for (const name of HELD_GUN_SOCKETS) if (!options.sockets.includes(name)) add("fail", "7", "held-gun-list", `the entry does not list ${name}: every held gun lists grip, support and muzzle`);
  }
  for (const name of options.sockets) {
    const found = named(file, name);
    if (found.length !== 1) {
      add("fail", "7", "socket-missing", `${found.length} nodes are named ${show(name)}: every socket the entry lists exists, once`);
      continue;
    }
    const world = worldOf(file, found[0]);
    if (world === null) {
      add("fail", "7", "socket-unread", `${show(name)}: its place could not be read (a malformed transform on it or above it, or nodes that loop)`);
      continue;
    }
    const [x, y, z] = world.place;
    const millimetres = (value) => (value * 1000).toFixed(2);
    if (name === "socket_grip" && Math.hypot(x, y, z) > NEAR_M) add("fail", "7", "grip-origin", `socket_grip stands ${millimetres(Math.hypot(x, y, z))} mm from the origin, more than 1 mm`);
    if (name === "socket_muzzle" && !(z > 0)) add("fail", "7", "muzzle-forward", `socket_muzzle is at z = ${z.toFixed(4)} m: the muzzle is at a positive Z`);
    if (name === "socket_muzzle" && Math.abs(x) > NEAR_M) add("fail", "7", "muzzle-centre", `socket_muzzle stands ${millimetres(Math.abs(x))} mm off the gun's centre plane (x = 0), more than 1 mm`);
    let frame = BORE_SOCKETS.includes(name) ? BORE : null;
    if (name === "socket_eject" && options.ejectFrame !== undefined) {
      const forward = numbersOf(options.ejectFrame.forward, 3) ? unitOf(options.ejectFrame.forward) : null;
      const up = numbersOf(options.ejectFrame.up, 3) ? unitOf(options.ejectFrame.up) : null;
      if (forward === null || up === null) {
        add("fail", "7", "eject-entry", "the entry's direction for socket_eject is no direction");
        continue;
      }
      frame = { forward, up };
    }
    if (frame === null) {
      add("note", "7", "frame-not-checked", name === "socket_eject" ? "socket_eject: its frame is not checked, the entry gives no direction for it" : `${show(name)}: its frame is not checked, AX-R11 gives none for that name`);
      continue;
    }
    const forwardOff = degreesBetween(world.forward, frame.forward);
    const upOff = degreesBetween(world.up, frame.up);
    if (forwardOff > FRAME_DEG || upOff > FRAME_DEG) {
      add("fail", "7", "socket-frame", `${show(name)}: its forward is ${forwardOff.toFixed(2)} degrees off and its up ${upOff.toFixed(2)} degrees off, more than 0.5`);
    }
  }
  const unlisted = file.nodes.filter((node) => isSocket(node) && !options.sockets.includes(node.name)).length;
  if (unlisted > 0) add("note", "7", "socket-unlisted", `${unlisted} nodes named socket_… are not in the entry's list: not checked`);
}

/** A primitive's triangles from its draw mode and its count of indices, or of vertices where it has none; null when it cannot be counted. */
function trianglesOf(primitive, accessors) {
  const from = primitive.indices !== undefined ? primitive.indices : attributesOf(primitive).POSITION;
  const count = isIndex(from, accessors.length) ? accessors[from].count : undefined;
  const mode = primitive.mode === undefined ? 4 : primitive.mode;
  if (!Number.isInteger(count) || count < 0 || !isIndex(mode, 7)) return null;
  return mode === 4 ? Math.floor(count / 3) : mode === 5 || mode === 6 ? Math.max(0, count - 2) : 0;
}

/** The file's numbers: the triangles as drawn (each mesh once for every node of the default scene that holds it), and the counts reported beside them. */
function numbersIn(doc, file, add) {
  const { nodes, meshes, accessors, scenes, above } = file;
  const perMesh = file.primitives.map((list, m) =>
    list.reduce((sum, primitive, p) => {
      const count = trianglesOf(primitive, accessors);
      if (count === null) add("fail", "file", "shape", `mesh ${m}, primitive ${p}: its triangles could not be counted (its draw mode, or the count of its indices or vertices)`);
      return sum + (count ?? 0);
    }, 0),
  );
  let from = [];
  if (scenes.length === 0) {
    if (nodes.length > 0) add("note", "file", "no-scene", "the file has no scene: the triangles are counted from every top node");
    from = nodes.map((_, at) => at).filter((at) => above[at] === -1);
  } else {
    const scene = doc.scene === undefined ? 0 : doc.scene;
    const listed = isIndex(scene, scenes.length) ? scenes[scene].nodes : undefined;
    if (!Array.isArray(listed)) add("fail", "file", "shape", "the default scene is not in the file, or lists no nodes");
    else {
      from = listed.filter((at) => isIndex(at, nodes.length) && above[at] === -1);
      if (from.length < listed.length) add("fail", "file", "shape", "the default scene lists a node that is not in the file or is not a top node");
    }
  }
  const drawn = reach(file, from);
  let triangles = 0;
  let drawnMeshes = 0;
  nodes.forEach((node, at) => {
    if (drawn[at] === 0 || !isIndex(node.mesh, meshes.length)) return;
    drawnMeshes += 1;
    triangles += perMesh[node.mesh];
  });
  let vertices = 0;
  const counted = new Set();
  eachPrimitive(file, (primitive) => {
    const position = attributesOf(primitive).POSITION;
    if (!isIndex(position, accessors.length) || counted.has(position)) return;
    counted.add(position);
    const count = accessors[position].count;
    if (Number.isInteger(count) && count >= 0) vertices += count;
  });
  return {
    triangles,
    drawnMeshes,
    vertices,
    nodes: nodes.length,
    meshes: meshes.length,
    primitivesPerMeshMost: file.primitives.reduce((most, list) => Math.max(most, list.length), 0),
    materials: file.materials.length,
    skins: file.skins.length,
    joints: file.joint.reduce((sum, flag) => sum + flag, 0),
    images: lengthOf(doc.images),
  };
}

/** His budget row against the file's triangles: above the upper end of "aim for", and above "look out above". */
function budgetOn(options, numbers, add) {
  const budget = options.budget;
  if (budget === null) return add("note", "budget", "no-budget", "no budget row was given: the triangles are counted and not judged");
  const count = numbers.triangles;
  // The two levels are data (budgets.json): a warning only where the data says "warn", a failure for any other word.
  const level = (word) => (word === "warn" ? "warn" : "fail");
  if (count > budget.lookOutAbove) add(level(budget.aboveLookOut), "budget", "above-look-out", `${count} triangles, above the row's "look out above" of ${budget.lookOutAbove} (${budget.asset})`);
  else if (count > budget.aimForMost) add(level(budget.aboveAimFor), "budget", "above-aim-for", `${count} triangles, above the upper end of the row's "aim for", ${budget.aimForMost} (${budget.asset}; "look out above" is ${budget.lookOutAbove})`);
}

const NO_NUMBERS = { triangles: 0, drawnMeshes: 0, vertices: 0, nodes: 0, meshes: 0, primitivesPerMeshMost: 0, materials: 0, skins: 0, joints: 0, images: 0 };

/**
 * One GLB file checked: its verdict, every finding by its mark or its budget row, and its numbers. `options` is what
 * the asset's entry will say once change-set M writes entries: until then the caller gives it.
 */
export function checkModel(bytes, options) {
  const findings = [];
  const worst = { fail: false, held: false, warn: false, note: false };
  let unlisted = 0;
  const add = (level, mark, id, text) => {
    worst[level] = true;
    if (findings.length < FINDINGS_MOST) findings.push({ level, mark, id, text });
    else unlisted += 1;
  };
  const glb = readGlb(bytes);
  for (const problem of glb.problems) add("fail", "1", problem.id, problem.text);
  let numbers = NO_NUMBERS;
  if (glb.doc !== null) {
    const file = fileOf(glb.doc, add);
    markOne(glb.doc, add);
    markTwo(file, options, add);
    markThreeRoot(file, add);
    markFour(file, glb.doc, glb.bin, add);
    markFive(glb.doc, file, add);
    markSix(file, options, add);
    markSeven(file, options, add);
    numbers = numbersIn(glb.doc, file, add);
    budgetOn(options, numbers, add);
  }
  if (unlisted > 0) findings.push({ level: "note", mark: "file", id: "more", text: `${unlisted} more findings are not listed` });
  const verdict = worst.fail ? "FAIL" : worst.held ? "HELD" : worst.warn ? "WARN" : "PASS";
  return { verdict, read: glb.doc !== null, findings, numbers };
}
