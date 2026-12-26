import * as THREE from "three/webgpu";
import { attribute, cameraProjectionMatrix, cross, dot, float, Fn, length, max, min, mix, modelViewMatrix, normalize, select, smoothstep, uniform, vec2, vec4 } from "three/tsl";

// The ink: the black lines of the comic look (LOOK_V2 section 12), drawn as geometry. The yard and the stand-ins are
// boxes and ramps, so every line he should see is an edge of the shape they make together. `edgesOf` finds those edges
// once, when the thing is built; `inkMaterial` turns each into a strip as wide as its kind of line, in one draw call.
// No screen is searched for edges, so there is no pass, no target and nothing to find wrongly.
//
// It is for flat-faced, convex pieces. A round or a moving-jointed model needs an answer of its own (change-set 6.3).

export type Vec = readonly [number, number, number];
/** A flat face's plane: its normal, outward, and its distance from the origin along it. */
interface Plane {
  readonly normal: Vec;
  readonly at: number;
}
/** One convex piece: its planes, its own edges with their two faces, and the box it lies in. */
export interface Solid {
  readonly planes: readonly Plane[];
  readonly edges: readonly { readonly a: Vec; readonly b: Vec; readonly faces: readonly [Vec, Vec] }[];
  readonly min: Vec;
  readonly max: Vec;
}
/** One line to draw: its ends, the two faces he may see beside it, and what kind of edge it is. */
export interface Edge {
  readonly a: Vec;
  readonly b: Vec;
  readonly faces: readonly [Vec, Vec];
  /**
   * `edge`: an outline or an inside line, by how its faces stand to the camera. `contact`: where one piece stands on or
   * against another, an inside line at the most and only with both faces toward the camera. `flat`: a seam in one
   * plane, always an inside line.
   */
  readonly kind: "edge" | "contact" | "flat";
  /** Per end, whether it is free: a free end closes its corner; one on or in another piece stops there. */
  readonly free: readonly [boolean, boolean];
}

/** Two places closer than this are one place, in metres; every number of a map or a stand-in is a multiple of 5 mm. */
const NEAR = 1e-4;
/** How far beside an edge a face is looked at, in metres: under the smallest step between two pieces, 5 mm. */
const BESIDE = 2e-3;
/** And how far out from it: so little that a roof of one in twenty still covers the wall it stands on. */
const OUT = 1e-4;

const add = (a: Vec, b: Vec, by = 1): Vec => [a[0] + b[0] * by, a[1] + b[1] * by, a[2] + b[2] * by];
const times = (a: Vec, b: Vec): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a: Vec): Vec => {
  const long = Math.hypot(...a);
  return [a[0] / long, a[1] / long, a[2] / long];
};
const above = (plane: Plane, point: Vec): number => times(plane.normal, point) - plane.at;
const same = (a: Vec, b: Vec): boolean => Math.hypot(...add(a, b, -1)) < NEAR;
/** Inside the solid; with `slack` above 0 also on its surface. */
const within = (solid: Solid, point: Vec, slack = 0): boolean => solid.planes.every((plane) => above(plane, point) < slack);

/**
 * The convex pieces of a geometry of flat triangles without an index: one for each run of `run` vertices, or the whole.
 * A piece's edges are its triangles' sides that lie between two planes, so a quad's diagonal is none.
 */
export function solidsOf(geometry: THREE.BufferGeometry, run = geometry.getAttribute("position").count): Solid[] {
  const position = geometry.getAttribute("position");
  const normal = geometry.getAttribute("normal");
  const at = (from: THREE.BufferAttribute | THREE.InterleavedBufferAttribute, index: number): Vec => [from.getX(index), from.getY(index), from.getZ(index)];
  const solids: Solid[] = [];
  for (let start = 0; start < position.count; start += run) {
    const planes: Plane[] = [];
    const sides: { a: Vec; b: Vec; planes: Set<Plane> }[] = [];
    const corners: Vec[] = [];
    for (let first = start; first < start + run; first += 3) {
      const points = [at(position, first), at(position, first + 1), at(position, first + 2)] as const;
      const facing = at(normal, first);
      let plane = planes.find((other) => same(other.normal, facing) && Math.abs(above(other, points[0])) < NEAR);
      if (plane === undefined) planes.push((plane = { normal: facing, at: times(facing, points[0]) }));
      corners.push(...points);
      for (const [a, b] of [[points[0], points[1]], [points[1], points[2]], [points[2], points[0]]] as const) {
        let side = sides.find((other) => (same(other.a, a) && same(other.b, b)) || (same(other.a, b) && same(other.b, a)));
        if (side === undefined) sides.push((side = { a, b, planes: new Set() }));
        side.planes.add(plane);
      }
    }
    const edges = sides.flatMap(({ a, b, planes: beside }) => {
      const [one, two] = [...beside];
      return one === undefined || two === undefined ? [] : [{ a, b, faces: [one.normal, two.normal] as const }];
    });
    const reach = (pick: (...values: number[]) => number): Vec => [0, 1, 2].map((axis) => pick(...corners.map((corner) => corner[axis] ?? 0))) as unknown as Vec;
    solids.push({ planes, edges, min: reach(Math.min), max: reach(Math.max) });
  }
  return solids;
}

/**
 * The edges of the shape these solids make together, not of each alone: a wall two pieces share is no surface, and a
 * wall that runs on from one piece to the next has no edge there. Each edge is cut where another solid's planes cross
 * it, and each part is kept, joined or dropped by what covers its two faces just beside it. `seams` says what becomes
 * of an edge where the surface runs on flat: no line on a building, an inside line on a figure, whose parts it tells
 * apart. `hiders` cover edges and give none of their own.
 */
export function edgesOf(solids: readonly Solid[], seams: "none" | "inside", hiders: readonly Solid[] = []): Edge[] {
  const all = [...solids, ...hiders];
  const parts: Omit<Edge, "free">[] = [];
  for (const own of solids) {
    const others = all.filter((other) => other !== own && [0, 1, 2].every((axis) => (own.min[axis] ?? 0) <= (other.max[axis] ?? 0) + NEAR && (own.max[axis] ?? 0) >= (other.min[axis] ?? 0) - NEAR));
    for (const { a, b, faces } of own.edges) {
      const cuts = [0, 1];
      for (const plane of others.flatMap((other) => other.planes)) {
        const [from, to] = [above(plane, a), above(plane, b)];
        if (Math.abs(from) > NEAR && Math.abs(to) > NEAR && from * to < 0) cuts.push(from / (from - to));
      }
      cuts.sort((one, two) => one - two);
      const along = add(b, a, -1);
      for (let at = 0; at + 1 < cuts.length; at += 1) {
        const [from, to] = [add(a, along, cuts[at]), add(a, along, cuts[at + 1])];
        if (Math.hypot(...add(to, from, -1)) < NEAR) continue;
        const seen = partOf(from, to, faces, others);
        if (seen !== null && (seen.kind !== "flat" || seams === "inside")) parts.push({ a: from, b: to, ...seen });
      }
    }
  }
  return joined(parts).map((edge) => {
    const along = unit(add(edge.b, edge.a, -1));
    const free = (end: Vec, way: number): boolean => !all.some((solid) => within(solid, add(end, along, way * BESIDE), NEAR));
    return { ...edge, free: [free(edge.a, -1), free(edge.b, 1)] };
  });
}

/** What a part of an edge is once the other solids stand beside it; `null` when nothing of it shows. */
function partOf(a: Vec, b: Vec, faces: readonly [Vec, Vec], others: readonly Solid[]): Pick<Edge, "faces" | "kind"> | null {
  const middle = add(a, add(b, a, -1), 0.5);
  // A place on each face, a hair off the edge and a hair out: the face runs away from the edge against the other's normal.
  const covering = faces.map((face, index) => {
    const other = faces[1 - index] ?? face;
    const away = unit(add(add([0, 0, 0], face, times(face, other)), other, -1));
    const place = add(add(middle, away, BESIDE), face, OUT);
    return others.find((solid) => within(solid, place));
  });
  if (covering[0] === undefined && covering[1] === undefined) return { faces, kind: "edge" };
  if (covering[0] !== undefined && covering[1] !== undefined) return null;
  const hidden = covering[0] === undefined ? 1 : 0;
  const [lost, left] = [faces[hidden], faces[1 - hidden] ?? faces[0]];
  const cover = covering[hidden];
  if (cover === undefined) return { faces, kind: "edge" };
  // Past the edge, out over the face that is left: inside the other piece means its wall rises there.
  if (within(cover, add(add(middle, lost, BESIDE), left, OUT))) return { faces: [left, add([0, 0, 0], lost, -1)], kind: "contact" };
  // Its surface goes on from here: the face of it this edge lies in, other than the wall the two pieces share.
  const next = cover.planes.find((plane) => Math.abs(above(plane, a)) < NEAR && Math.abs(above(plane, b)) < NEAR && times(plane.normal, lost) > NEAR - 1);
  if (next === undefined) return { faces, kind: "edge" };
  return same(next.normal, left) ? { faces: [left, left], kind: "flat" } : { faces: [left, next.normal], kind: "edge" };
}

/** Parts on one line, with the same two faces and of one kind, that touch or lie over each other, as one. */
function joined(parts: readonly Omit<Edge, "free">[]): Omit<Edge, "free">[] {
  const lines: { along: Vec; part: Omit<Edge, "free">; spans: [number, number][] }[] = [];
  for (const part of parts) {
    const along = unit(add(part.b, part.a, -1));
    let line = lines.find(({ along: way, part: other }) => {
      if (other.kind !== part.kind || Math.abs(times(way, along)) < 1 - NEAR * NEAR) return false;
      const off = add(part.a, other.a, -1);
      if (Math.hypot(...add(off, way, -times(off, way))) > NEAR) return false;
      const [[one, two], [three, four]] = [other.faces, part.faces];
      return (same(one, three) && same(two, four)) || (same(one, four) && same(two, three));
    });
    if (line === undefined) lines.push((line = { along, part, spans: [] }));
    const [from, to] = [times(add(part.a, line.part.a, -1), line.along), times(add(part.b, line.part.a, -1), line.along)];
    line.spans.push([Math.min(from, to), Math.max(from, to)]);
  }
  return lines.flatMap(({ along, part, spans }) => {
    const whole: [number, number][] = [];
    for (const [from, to] of spans.sort((one, two) => one[0] - two[0])) {
      const last = whole.at(-1);
      if (last !== undefined && from <= last[1] + NEAR) last[1] = Math.max(last[1], to);
      else whole.push([from, to]);
    }
    return whole.map(([from, to]) => ({ ...part, a: add(part.a, along, from), b: add(part.a, along, to) }));
  });
}

/** One strip: x picks the edge's end, y goes across it (outward above 0), z along it past that end, to close a corner. */
const STRIP = [0, -1, 0, 1, -1, 0, 1, 0, 1, 1, Math.SQRT1_2, Math.SQRT1_2, 1, 1, 0, 0, 1, 0, 0, Math.SQRT1_2, -Math.SQRT1_2, 0, 0, -1];
const STRIP_TRIANGLES = [0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5, 0, 5, 6, 0, 6, 7];
/** How far a line may be drawn outside its edges' own box, in metres: its width and its pull, and some to spare. */
const REACH_M = 0.15;

/** The edges as one geometry: the strip once, and each edge's numbers per instance. */
export function inkGeometry(edges: readonly Edge[]): THREE.InstancedBufferGeometry {
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(STRIP, 3));
  geometry.setIndex(STRIP_TRIANGLES);
  const each = (name: string, size: number, of: (edge: Edge) => readonly number[]): void => {
    geometry.setAttribute(name, new THREE.InstancedBufferAttribute(new Float32Array(edges.flatMap(of)), size));
  };
  each("inkFrom", 3, (edge) => edge.a);
  each("inkTo", 3, (edge) => edge.b);
  each("inkFaceOne", 3, (edge) => edge.faces[0]);
  each("inkFaceTwo", 3, (edge) => edge.faces[1]);
  each("inkKind", 4, (edge) => [edge.kind === "contact" ? 1 : 0, edge.kind === "edge" ? 0 : 1, edge.free[0] ? 1 : 0, edge.free[1] ? 1 : 0]);
  // Both by hand: three would draw instances without end, and measure the strip instead of the edges, so the yard's
  // lines would vanish once the map's origin leaves the picture.
  geometry.instanceCount = edges.length;
  const box = new THREE.Box3();
  for (const edge of edges) box.expandByPoint(new THREE.Vector3(...edge.a)).expandByPoint(new THREE.Vector3(...edge.b));
  geometry.boundingBox = box;
  geometry.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
  geometry.boundingSphere.radius += REACH_M;
  return geometry;
}

/** A line's widths, in metres at the thing itself, so that it thins with the thing as it stands further off. */
export interface InkWidths {
  readonly outlineM: number;
  readonly insideM: number;
}
/** How much of an outline lies outside the thing: less of its faces is lost to the ink. An inside line lies half and half. */
const OUTWARD = 0.8;
/**
 * How far a line is drawn toward the camera, in metres, along the ray to it, so its place on the screen does not move:
 * the ground would cut an outline at a block's or a boot's foot. From 4 cm on that line is whole at his camera's angle;
 * from 7 cm lines show through what stands before them.
 */
const PULL_M = 0.06;
/** A face this near to edge-on, as the cosine of its angle to the ray, still makes a wider line than an inside one. */
const TURNING = 0.15;

/**
 * The ink's material. An edge with one face toward the camera and one away is an outline; with both toward it, an
 * inside line; with both away it is behind the thing and is not drawn. All in the camera's own space, where the camera
 * is the origin, so a figure's turn, its height and the kick's widened projection need nothing of their own.
 */
export function inkMaterial(widths: InkWidths, colour: number): THREE.MeshBasicNodeMaterial {
  const material = new THREE.MeshBasicNodeMaterial({ color: colour, side: THREE.DoubleSide });
  const [outline, inside] = [uniform(widths.outlineM), uniform(widths.insideM)];
  const place = (name: string) => modelViewMatrix.mul(vec4(attribute<"vec3">(name, "vec3"), 1)).xyz;
  const way = (name: string) => normalize(modelViewMatrix.mul(vec4(attribute<"vec3">(name, "vec3"), 0)).xyz);
  material.vertexNode = Fn(() => {
    const strip = attribute<"vec3">("position", "vec3");
    const kind = attribute<"vec4">("inkKind", "vec4");
    const from = place("inkFrom").toVar();
    const to = place("inkTo").toVar();
    const one = way("inkFaceOne").toVar();
    const two = way("inkFaceTwo").toVar();
    const facing = vec2(dot(one, normalize(from.negate())), dot(two, normalize(from.negate()))).toVar();
    const least = min(facing.x, facing.y).toVar();
    const thin = max(smoothstep(0, TURNING, least), kind.y).toVar();
    const width = mix(outline, inside, thin).toVar();
    const outward = width.mul(mix(float(OUTWARD), float(0.5), thin)).toVar();
    const along = normalize(to.sub(from)).toVar();
    const side = normalize(cross(along, from)).toVar();
    side.mulAssign(select(dot(side, one.add(two)).lessThan(0), -1, 1));
    const at = mix(from, to, strip.x).toVar();
    const ray = normalize(at).toVar();
    const past = normalize(along.sub(ray.mul(dot(along, ray))));
    at.addAssign(side.mul(strip.y).mul(select(strip.y.greaterThan(0), outward, width.sub(outward))));
    at.addAssign(past.mul(strip.z).mul(outward).mul(mix(kind.z, kind.w, strip.x)));
    at.mulAssign(float(1).sub(float(PULL_M).div(length(at))));
    const seen = select(kind.x.greaterThan(0.5), least, max(facing.x, facing.y)).greaterThan(0);
    // An edge that is not drawn goes to one place outside the picture.
    return select(seen, cameraProjectionMatrix.mul(vec4(at, 1)), vec4(2, 2, 2, 1));
  })();
  return material;
}
