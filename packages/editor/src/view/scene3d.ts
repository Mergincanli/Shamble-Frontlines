// The 3D view (EDITOR_V2.md section 8, E2b; plan-e2 section 2, "The 3D view"): the level drawn as the game draws it, by
// the game's own scene functions (@shamble/client/scene): its lights, background and camera (`buildEmptyScene`), its
// ground and metre grid over the bounds (`buildMapFloor`, handed no shapes and no regions), each shape on the game's
// own corners and faces (`solidGeometry` over `solidPoints` and `solidFaces`) in the game's grey for its top (`greyOf`),
// each patch of ground in the game's grey for its kind (`groundGrey`). The shapes draw as five instanced batches made
// from unit solids, the boxes and the ramps rising toward each side, each shape one slot with its own matrix and colour
// (slots.ts); the regions as one batch, the spawns as one, each an arrow along its facing; the selection as one
// outline, drawn over everything; and the test pawn (E4, the page's, never the level's), a see-through column of his
// width and height and one object of two rings at his step-up and gun heights, hidden until the page shows it. So the
// view holds twelve objects, at most 13 draw calls with three's output pass, whatever the level holds
// (graphics-engineer's GE-E2B-1 on E2b). An edit touches its
// own slot, but in two places (the advisor agent's rule 4, a default for his veto): a removal moves the last slot of
// its batch into the hole, and when the lowest or the tallest top changes every shape is coloured again (the game's
// grey reads the whole map). A batch grows by a new batch twice its size, the old one freed (its geometry and material
// are shared and kept): three makes an attribute's buffer at its array's size. Left drag orbits, middle drag pans,
// the wheel zooms (orbit.ts); a click without a drag selects what it hits. Nothing here asks for a frame itself (three's
// render asks for one, which `frame` cancels in the same call): the page's host is woken, and `frame` draws only when
// something changed. three's renderer is WebGPU with its own WebGL 2
// fallback, as the game's picture; when it does not start, the pane says why and the page works on without it.
import * as THREE from "three/webgpu";
import type { Movement } from "@shamble/client/map";
import { buildEmptyScene, buildMapFloor, disposeFloor, type Floor, greyOf, groundGrey, solidFaces, solidGeometry, solidPoints } from "@shamble/client/scene";
import type { ChangeRecord, Entry } from "../document/commands.ts";
import type { LevelView } from "../document/level.ts";
import { Orbit } from "./orbit.ts";
import { DEAD_ZONE } from "./plan.ts";
import { SlotTable } from "./slots.ts";

type Shape = LevelView["shapes"][number];
type Region = LevelView["regions"][number];
type Spawn = LevelView["spawns"][number];
/** The five batches of shapes: the boxes, and the ramps by the side they rise toward. */
export type Solid = "box" | Extract<Shape, { type: "ramp" }>["rises_toward"];
export const SOLIDS: readonly Solid[] = ["box", "+x", "-x", "+z", "-z"];

/** The line in the pane when three's renderer does not start. */
export const SCENE_FAILED = "The 3D view did not start, so the plan view alone shows the level: ";
/** The view's colours that are the tool's, not the game's (defaults for his veto): the selection as the plan view's, the spawns light. */
const SELECTED = 0x5fb3ff;
const SPAWN = 0xf2f2f2;
/** The least size a slot draws a shape at, in metres: a level opened with a flat or turned-over shape still draws. */
const LEAST_SIZE = 0.001;
/** The most device pixels the canvas keeps per CSS pixel, as the game's picture (three-picture.ts). */
const MOST_RATIO = 2;
/** The most pixels one wheel event zooms by, as the plan view's wheel. */
const MOST_WHEEL = 150;
/** A spawn's arrow, from its foot along +z (facing 0), 1.1 m long and 0.3 m high, and its faces. */
const ARROW: [number, number, number][] = [[0, 0, 0.7], [0.4, 0, -0.4], [-0.4, 0, -0.4], [0, 0.3, 0.7], [0.4, 0.3, -0.4], [-0.4, 0.3, -0.4]];
const ARROW_FACES = [[0, 1, 2], [3, 4, 5], [0, 1, 4, 3], [1, 2, 5, 4], [2, 0, 3, 5]];
/** The test pawn's colour, the plan view's amber (a default for his veto), and the segments round its column and rings. */
const PAWN = 0xffb347;
const ROUND = 48;

/** The movement table's sizes the test pawn is drawn by. */
export type PawnSizes = Pick<Movement, "body_radius_m" | "body_height_m" | "step_up_m" | "gun_height_m">;

export const solidOf = (shape: Shape): Solid => (shape.type === "box" ? "box" : shape.rises_toward);
const isShape = (entry: Entry): entry is Shape => "type" in entry;

/** A shape's slot matrix: its unit solid scaled to the shape's size and moved to its low corner. */
export function placeShape(shape: Shape, matrix: THREE.Matrix4): THREE.Matrix4 {
  const low = (axis: 0 | 1 | 2): number => Math.min(shape.min[axis], shape.max[axis]);
  const size = (axis: 0 | 1 | 2): number => Math.max(LEAST_SIZE, Math.abs(shape.max[axis] - shape.min[axis]));
  return matrix.makeScale(size(0), size(1), size(2)).setPosition(low(0), low(1), low(2));
}

/** The lowest and the tallest top of a level's shapes. */
function tops(shapes: readonly Shape[]): [number, number] {
  let [lowest, tallest] = [Infinity, -Infinity];
  for (const shape of shapes) [lowest, tallest] = [Math.min(lowest, shape.max[1]), Math.max(tallest, shape.max[1])];
  return [lowest, tallest];
}

/** One instanced batch over a shared geometry and material: its slots by id, its mesh at its size. */
class Batch {
  readonly slots: SlotTable;
  readonly #scene: THREE.Scene;
  readonly #name: string;
  readonly #geometry: THREE.BufferGeometry;
  readonly #material: THREE.Material;
  mesh: THREE.InstancedMesh;

  constructor(scene: THREE.Scene, name: string, geometry: THREE.BufferGeometry, material: THREE.Material, entries: number) {
    [this.#scene, this.#name, this.#geometry, this.#material] = [scene, name, geometry, material];
    this.slots = new SlotTable(entries);
    this.mesh = this.#made();
  }

  #made(): THREE.InstancedMesh {
    const capacity = this.slots.capacity;
    const mesh = new THREE.InstancedMesh(this.#geometry, this.#material, capacity);
    // Made with the batch, never at its first colour: three's build of a batch reads whether it has one.
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3), 3);
    mesh.count = this.slots.size;
    mesh.name = this.#name;
    this.#scene.add(mesh);
    return mesh;
  }

  /** An entry's matrix and colour in its slot; a new id takes the next slot, the batch made again at twice its size when full. */
  put(id: string, matrix: THREE.Matrix4, colour: THREE.Color): void {
    let slot = this.slots.slotOf(id);
    if (slot === undefined) {
      const added = this.slots.add(id);
      slot = added.slot;
      if (added.grew) {
        const old = this.mesh;
        this.mesh = this.#made();
        this.mesh.instanceMatrix.array.set(old.instanceMatrix.array);
        this.mesh.instanceColor?.array.set(old.instanceColor?.array ?? []);
        this.#scene.remove(old);
        old.dispose();
      }
    }
    this.mesh.setMatrixAt(slot, matrix);
    this.mesh.setColorAt(slot, colour);
    this.#written();
  }

  paint(id: string, colour: THREE.Color): void {
    const slot = this.slots.slotOf(id);
    if (slot === undefined) return;
    this.mesh.setColorAt(slot, colour);
    this.#written();
  }

  /** An entry taken out: the last slot's matrix and colour move into its slot. */
  take(id: string): void {
    const gone = this.slots.remove(id);
    if (gone === null) return;
    if (gone.from !== gone.slot) {
      this.mesh.instanceMatrix.array.copyWithin(gone.slot * 16, gone.from * 16, gone.from * 16 + 16);
      this.mesh.instanceColor?.array.copyWithin(gone.slot * 3, gone.from * 3, gone.from * 3 + 3);
    }
    this.#written();
  }

  /** The entries of a list as it stands: those gone taken out, each there put in. */
  refill<T extends { readonly id: string }>(entries: readonly T[], put: (entry: T) => void): void {
    const kept = new Set(entries.map(({ id }) => id));
    for (let slot = this.slots.size - 1; slot >= 0; slot -= 1) {
      const id = this.slots.idAt(slot);
      if (id !== undefined && !kept.has(id)) this.take(id);
    }
    for (const entry of entries) put(entry);
  }

  #written(): void {
    const mesh = this.mesh;
    mesh.count = this.slots.size;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor !== null) mesh.instanceColor.needsUpdate = true;
    // Its bounds are worked out again, for culling and for a ray's first test.
    mesh.boundingSphere = null;
  }

  dispose(): void {
    this.#scene.remove(this.mesh);
    this.mesh.dispose();
  }
}

/** The level's objects in the game's scene, with no renderer: the batches, the ground and the outline (Node runs it). */
export class Level3D {
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly #solids: Readonly<Record<Solid, THREE.BufferGeometry>>;
  readonly #quad = solidGeometry([[0, 0, 0], [0, 0, 1], [1, 0, 1], [1, 0, 0]], [[0, 1, 2, 3]]);
  readonly #arrow = solidGeometry(ARROW, ARROW_FACES);
  // White, so a slot's colour is the colour drawn (three multiplies the two).
  readonly #solidMaterial = new THREE.MeshStandardNodeMaterial({ color: 0xffffff, roughness: 1 });
  // Pushed back in depth as the game's patches are, the ground further, so the grid on them is never hidden.
  readonly #regionMaterial = new THREE.MeshStandardNodeMaterial({ color: 0xffffff, roughness: 1, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  readonly #outline: THREE.LineSegments;
  readonly #outlinePoints = new THREE.Float32BufferAttribute(new Float32Array(24 * 3), 3);
  readonly #pawn = new THREE.Group();
  readonly #pawnColumn: THREE.Mesh;
  /** The pawn's two rings, each ROUND segments of two points. */
  readonly #pawnRings = new THREE.Float32BufferAttribute(new Float32Array(2 * ROUND * 2 * 3), 3);
  #floor: Floor;
  #shapes: Readonly<Record<Solid, Batch>> | null = null;
  #regions: Batch | null = null;
  #spawns: Batch | null = null;
  #floorY = 0;
  #lowest = 0;
  #tallest = 0;
  readonly #matrix = new THREE.Matrix4();
  readonly #colour = new THREE.Color();

  constructor() {
    const { scene, camera, floor } = buildEmptyScene();
    [this.scene, this.camera, this.#floor] = [scene, camera, floor];
    const unit = (solid: Solid): THREE.BufferGeometry => {
      const shape: Shape = solid === "box" ? { id: "unit", min: [0, 0, 0], max: [1, 1, 1], type: "box" } : { id: "unit", min: [0, 0, 0], max: [1, 1, 1], type: "ramp", rises_toward: solid };
      return solidGeometry(solidPoints(shape), solidFaces(shape));
    };
    this.#solids = { box: unit("box"), "+x": unit("+x"), "-x": unit("-x"), "+z": unit("+z"), "-z": unit("-z") };
    // One outline for every selection, made once: a box's twelve edges at most, its points written again at each.
    const lines = new THREE.BufferGeometry();
    lines.setAttribute("position", this.#outlinePoints);
    this.#outline = new THREE.LineSegments(lines, new THREE.LineBasicNodeMaterial({ color: SELECTED, depthTest: false }));
    [this.#outline.renderOrder, this.#outline.frustumCulled, this.#outline.visible, this.#outline.name] = [1, false, false, "outline"];
    scene.add(this.#outline);
    // The test pawn, made once outside the batches, so no refill or new level touches it; like the outline it lives as
    // long as the page (ADV-E4-4). Its column writes no depth and draws in one pass, after the level's solids.
    const material = new THREE.MeshBasicNodeMaterial({ color: PAWN, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true });
    this.#pawnColumn = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, ROUND, 1, true).translate(0, 0.5, 0), material);
    const rings = new THREE.BufferGeometry();
    rings.setAttribute("position", this.#pawnRings);
    const ringLines = new THREE.LineSegments(rings, new THREE.LineBasicNodeMaterial({ color: PAWN }));
    [this.#pawnColumn.name, ringLines.name, this.#pawn.name, this.#pawn.visible] = ["pawn", "pawn-rings", "pawn-group", false];
    this.#pawn.add(this.#pawnColumn, ringLines);
    scene.add(this.#pawn);
  }

  /** The batches' meshes: the five of shapes, then the regions' and the spawns'. */
  get meshes(): THREE.InstancedMesh[] {
    return this.#batches().map(({ mesh }) => mesh);
  }

  #batches(): Batch[] {
    const shapes = this.#shapes;
    return [...(shapes === null ? [] : SOLIDS.map((solid) => shapes[solid])), ...(this.#regions === null ? [] : [this.#regions]), ...(this.#spawns === null ? [] : [this.#spawns])];
  }

  /** A new level in place of the old: every batch made again for it, the ground over its bounds, nothing selected. */
  reset(level: LevelView): void {
    for (const batch of this.#batches()) batch.dispose();
    const batch = (solid: Solid): Batch => new Batch(this.scene, solid, this.#solids[solid], this.#solidMaterial, level.shapes.filter((shape) => solidOf(shape) === solid).length);
    const shapes = { box: batch("box"), "+x": batch("+x"), "-x": batch("-x"), "+z": batch("+z"), "-z": batch("-z") };
    this.#shapes = shapes;
    this.#regions = new Batch(this.scene, "regions", this.#quad, this.#regionMaterial, level.regions.length);
    this.#spawns = new Batch(this.scene, "spawns", this.#arrow, this.#solidMaterial, level.spawns.length);
    [this.#lowest, this.#tallest] = tops(level.shapes);
    for (const shape of level.shapes) this.#putShape(shapes, shape);
    this.#ground(level);
    for (const region of level.regions) this.#putRegion(region);
    for (const spawn of level.spawns) this.#putSpawn(spawn);
    this.#outlined(undefined);
  }

  /** The level as it stands after `changes`, `selected` the selected shape's id. */
  show(level: LevelView, selected: string | null, changes: readonly ChangeRecord[] = []): void {
    const fresh = this.#shapes === null;
    if (fresh) this.reset(level);
    const shapes = this.#shapes;
    if (shapes === null) return;
    const [lowest, tallest] = tops(level.shapes);
    const recolour = lowest !== this.#lowest || tallest !== this.#tallest;
    [this.#lowest, this.#tallest] = [lowest, tallest];
    const stale = new Set<string>();
    for (const record of fresh ? [] : changes) {
      if (record.kind === "bounds") stale.add("bounds");
      else if (record.list !== "shapes") stale.add(record.list);
      else {
        const was = record.kind === "added" || !isShape(record.was) ? null : record.was;
        const now = record.kind === "removed" || !isShape(record.value) ? null : record.value;
        if (was !== null && (now === null || now.id !== was.id || solidOf(now) !== solidOf(was))) shapes[solidOf(was)].take(was.id);
        if (now !== null) this.#putShape(shapes, now);
      }
    }
    if (stale.has("bounds")) this.#ground(level);
    if (stale.has("bounds") || stale.has("regions")) this.#regions?.refill(level.regions, (region) => this.#putRegion(region));
    if (stale.has("spawns")) this.#spawns?.refill(level.spawns, (spawn) => this.#putSpawn(spawn));
    if (recolour) for (const shape of level.shapes) shapes[solidOf(shape)].paint(shape.id, this.#grey(shape));
    this.#outlined(selected === null ? undefined : level.shapes.find(({ id }) => id === selected));
  }

  /** The test pawn standing at `at`, sized by the table: the column his width and height, the rings at his step-up and gun heights; hidden with null. */
  pawn(at: readonly [number, number, number] | null, sizes: PawnSizes | null): void {
    this.#pawn.visible = at !== null && sizes !== null;
    if (at === null || sizes === null) return;
    const radius = sizes.body_radius_m;
    this.#pawn.position.set(...at);
    this.#pawnColumn.scale.set(radius, sizes.body_height_m, radius);
    [sizes.step_up_m, sizes.gun_height_m].forEach((height, ring) => {
      for (let k = 0; k < ROUND; k += 1) {
        const [a, b] = [(2 * Math.PI * k) / ROUND, (2 * Math.PI * (k + 1)) / ROUND];
        this.#pawnRings.array.set([radius * Math.cos(a), height, radius * Math.sin(a), radius * Math.cos(b), height, radius * Math.sin(b)], (ring * ROUND + k) * 6);
      }
    });
    this.#pawnRings.needsUpdate = true;
  }

  /** Where the pawn stands as this view holds it, or null while it is hidden (what the development hook reads). */
  get pawnAt(): readonly [number, number, number] | null {
    return this.#pawn.visible ? [this.#pawn.position.x, this.#pawn.position.y, this.#pawn.position.z] : null;
  }

  /** The id of the shape a ray meets first, or null. */
  pick(raycaster: THREE.Raycaster): string | null {
    const shapes = this.#shapes;
    if (shapes === null) return null;
    this.scene.updateMatrixWorld();
    const batches = SOLIDS.map((solid) => shapes[solid]);
    const hit = raycaster.intersectObjects(batches.map(({ mesh }) => mesh), false)[0];
    const batch = batches.find(({ mesh }) => mesh === hit?.object);
    return batch === undefined || hit?.instanceId === undefined ? null : (batch.slots.idAt(hit.instanceId) ?? null);
  }

  #grey(shape: Shape): THREE.Color {
    return this.#colour.setHex(greyOf(shape.max[1], this.#lowest, this.#tallest));
  }

  #putShape(shapes: Readonly<Record<Solid, Batch>>, shape: Shape): void {
    shapes[solidOf(shape)].put(shape.id, placeShape(shape, this.#matrix), this.#grey(shape));
  }

  #putRegion(region: Region): void {
    const low = (axis: 0 | 1): number => Math.min(region.min[axis], region.max[axis]);
    const size = (axis: 0 | 1): number => Math.max(LEAST_SIZE, Math.abs(region.max[axis] - region.min[axis]));
    this.#regions?.put(region.id, this.#matrix.makeScale(size(0), 1, size(1)).setPosition(low(0), this.#floorY, low(1)), this.#colour.setHex(groundGrey(region.kind)));
  }

  #putSpawn(spawn: Spawn): void {
    // Facing 0 looks along +z, turning toward +x (map.rs, FACING), as a turn about +y does.
    const turned = this.#matrix.makeRotationY((spawn.facing_deg * Math.PI) / 180).setPosition(spawn.at[0], spawn.at[1], spawn.at[2]);
    this.#spawns?.put(spawn.id, turned, this.#colour.setHex(SPAWN));
  }

  /** The game's ground and grid over the bounds, made again and the old freed. */
  #ground(level: LevelView): void {
    this.scene.remove(this.#floor);
    disposeFloor(this.#floor);
    this.#floor = buildMapFloor({ id: level.id, bounds: level.bounds, spawns: [], shapes: [], regions: [] });
    this.#floorY = level.bounds.min[1];
    this.scene.add(this.#floor);
  }

  /** The outline on the selected shape's own edges, each once; hidden with none. */
  #outlined(shape: Shape | undefined): void {
    this.#outline.visible = shape !== undefined;
    if (shape === undefined) return;
    const [points, seen, array] = [solidPoints(shape), new Set<number>(), this.#outlinePoints.array];
    let at = 0;
    for (const face of solidFaces(shape)) {
      face.forEach((a, k) => {
        const b = face[(k + 1) % face.length] ?? a;
        if (seen.has(Math.min(a, b) * 8 + Math.max(a, b))) return;
        seen.add(Math.min(a, b) * 8 + Math.max(a, b));
        array.set(points[a] ?? [], at);
        array.set(points[b] ?? [], at + 3);
        at += 6;
      });
    }
    this.#outlinePoints.needsUpdate = true;
    this.#outline.geometry.setDrawRange(0, at / 3);
  }
}

/** What the development hook reads of the 3D view (main.ts): three's own counts, each batch's slots, the limit, where its pawn stands. */
export interface ViewsRead {
  readonly memory: Readonly<Record<string, number>>;
  readonly render: Readonly<Record<string, number>>;
  readonly slots: Readonly<Record<string, number>>;
  readonly limit: number | null;
  readonly pawn: readonly [number, number, number] | null;
}

/** What the 3D view asks of the page. */
export interface SceneHost {
  /** Selects the shape with that id, or nothing. */
  select(id: string | null): void;
  /** Asks for a frame, in which the page calls `frame`. */
  wake(): void;
}

/** A press on the view until its release: a left one orbits, or selects if it never moved; a middle one pans. */
interface Press {
  readonly pointer: number;
  readonly button: number;
  readonly fromX: number;
  readonly fromY: number;
  atX: number;
  atY: number;
  live: boolean;
}

/** The 3D view on the page: its renderer, its camera and the mouse. */
export class Scene3D {
  readonly #canvas: HTMLCanvasElement;
  readonly #host: SceneHost;
  readonly #window: Window;
  readonly #level = new Level3D();
  readonly #orbit = new Orbit();
  readonly #raycaster = new THREE.Raycaster();
  readonly #renderer: THREE.WebGPURenderer;
  /**
   * three's renderer info of the view's last frame, copied right after it drew: three clears the frame's counts each
   * time its own animation loop runs (three's Animation.js), which, with that loop stopped after each draw (`frame`), is
   * as its next render starts; the copy says what this view last drew whatever three runs in between.
   */
  readonly #lastFrame = { calls: 0, frameCalls: 0, drawCalls: 0, triangles: 0, points: 0, lines: 0, timestamp: 0 };
  #bounds: LevelView["bounds"] | null = null;
  #ready = false;
  #changed = true;
  #framePending = false;
  #width = 0;
  #height = 0;
  #press: Press | null = null;

  constructor(canvas: HTMLCanvasElement, line: HTMLElement, host: SceneHost) {
    const view = canvas.ownerDocument.defaultView;
    if (view === null) throw new Error("The 3D view needs a canvas on a page.");
    [this.#canvas, this.#host, this.#window] = [canvas, host, view];
    this.#renderer = new THREE.WebGPURenderer({ canvas, antialias: true });
    this.#renderer.init().then(
      () => {
        this.#ready = true;
        this.#touch();
      },
      (error: unknown) => {
        canvas.hidden = true;
        line.textContent = `${SCENE_FAILED}${error instanceof Error ? error.message : String(error)}`;
        line.hidden = false;
      },
    );
    // A press focuses the canvas, as the plan view's, so a field typed in gives up its number; out of the Tab order.
    canvas.tabIndex = -1;
    new view.ResizeObserver((entries) => {
      const box = entries[entries.length - 1]?.contentRect;
      if (box !== undefined) this.#resize(box.width, box.height);
    }).observe(canvas);
    canvas.addEventListener("pointerdown", (event) => this.#pressed(event));
    canvas.addEventListener("pointermove", (event) => this.#moved(event));
    canvas.addEventListener("pointerup", (event) => this.#released(event));
    canvas.addEventListener("pointercancel", () => this.#drop());
    canvas.addEventListener("lostpointercapture", () => this.#drop());
    canvas.addEventListener("wheel", (event) => this.#wheel(event), { passive: false });
    // The right button is kept for a later pick of the surface its ray meets (his menu is the plan view's, E3); the
    // middle button never autoscrolls nor pastes.
    canvas.addEventListener("contextmenu", (event) => event.preventDefault());
    canvas.addEventListener("mousedown", (event) => {
      if (event.button === 1) event.preventDefault();
    });
    canvas.addEventListener("auxclick", (event) => event.preventDefault());
  }

  /** A new level: its objects made, the view turned back and framing it. */
  reset(level: LevelView): void {
    this.#level.reset(level);
    this.#bounds = level.bounds;
    this.#orbit.turnHome();
    this.#framePending = true;
    this.frameLevel();
  }

  /** The level as it stands after `changes`, `selected` the selected shape's id; new bounds move the depth range with them. */
  show(level: LevelView, selected: string | null, changes: readonly ChangeRecord[] = []): void {
    this.#level.show(level, selected, changes);
    const moved = this.#bounds !== level.bounds;
    this.#bounds = level.bounds;
    if (moved) this.#place();
    else this.#touch();
  }

  /** The test pawn standing at `at`, sized by the movement table, or hidden with null. */
  pawn(at: readonly [number, number, number] | null, sizes: PawnSizes | null): void {
    this.#level.pawn(at, sizes);
    this.#touch();
  }

  /** The bounds' whole footprint framed, the turn kept (Home). */
  frameLevel(): void {
    const camera = this.#level.camera;
    if (this.#bounds === null || this.#width <= 0 || this.#height <= 0) return;
    this.#framePending = false;
    this.#orbit.frame(this.#bounds, camera.aspect, camera.fov);
    this.#place();
  }

  /** Draws the view if anything changed since it last drew, or in any case when `always`; says whether it drew. */
  frame(always = false): boolean {
    if (!this.#ready || (!this.#changed && !always) || this.#width <= 0 || this.#height <= 0) return false;
    this.#changed = false;
    try {
      this.#renderer.render(this.#level.scene, this.#level.camera);
      Object.assign(this.#lastFrame, this.#renderer.info.render);
    } finally {
      // three's render starts three's own animation loop, which asks for a frame on every frame for good (three 0.187:
      // Renderer.js `render`, Animation.js `start`; only `dispose` ends it). The view draws on demand, so it stops that
      // loop here, in the same call, through three's private `_animation` (PA-E2B-1): the request is cancelled before
      // it runs, three runs no frame of its own, and the next render starts the loop as the first did, its counts
      // cleared first. In a `finally`, so a render that throws leaves no loop running.
      (this.#renderer as unknown as { readonly _animation: { stop(): void } })._animation.stop();
    }
    return true;
  }

  /** The draw calls of the view's last frame (three's renderer info, as it stood right after that frame). */
  get draws(): number {
    return this.#lastFrame.drawCalls;
  }

  /**
   * For the development hook alone (main.ts): every count three's renderer info keeps of memory, and of the view's last
   * frame as it stood right after that frame; each batch's slots (its matrix buffer's count) by name; the
   * uniform-buffer limit of three's backend; and where its pawn stands, read from its own group.
   */
  read(): ViewsRead {
    const capabilities = (this.#renderer.backend as unknown as { readonly capabilities?: { getUniformBufferLimit(): number } | null }).capabilities;
    return {
      memory: { ...this.#renderer.info.memory },
      render: { ...this.#lastFrame },
      slots: Object.fromEntries(this.#level.meshes.map((mesh) => [mesh.name, mesh.instanceMatrix.count])),
      limit: this.#ready ? (capabilities?.getUniformBufferLimit() ?? null) : null,
      pawn: this.#level.pawnAt,
    };
  }

  /** For the development hook alone: a point of the world where the 3D view shows it on the page, in CSS pixels. */
  project(point: readonly [number, number, number]): [number, number] {
    const [box, at] = [this.#canvas.getBoundingClientRect(), new THREE.Vector3(...point).project(this.#level.camera)];
    return [box.left + ((at.x + 1) / 2) * box.width, box.top + ((1 - at.y) / 2) * box.height];
  }

  #touch(): void {
    this.#changed = true;
    this.#host.wake();
  }

  /** The camera where the orbit puts it; its depth range holds the whole level from there. */
  #place(): void {
    const [camera, orbit, bounds] = [this.#level.camera, this.#orbit, this.#bounds];
    camera.position.set(...orbit.position());
    camera.lookAt(...orbit.target);
    const reach = bounds === null ? 0 : Math.hypot(bounds.max[0] - bounds.min[0], bounds.max[1] - bounds.min[1], bounds.max[2] - bounds.min[2]);
    [camera.near, camera.far] = [Math.max(0.1, orbit.distance / 1_000), orbit.distance + reach + 100];
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    this.#touch();
  }

  #resize(width: number, height: number): void {
    [this.#width, this.#height] = [width, height];
    if (width <= 0 || height <= 0) return;
    this.#renderer.setPixelRatio(Math.min(MOST_RATIO, this.#window.devicePixelRatio || 1));
    this.#renderer.setSize(width, height, false);
    this.#level.camera.aspect = width / height;
    if (this.#framePending) this.frameLevel();
    else this.#place();
  }

  #pressed(event: PointerEvent): void {
    if (this.#press !== null || (event.button !== 0 && event.button !== 1)) return;
    if (event.button === 1) event.preventDefault();
    this.#canvas.focus({ preventScroll: true });
    this.#press = { pointer: event.pointerId, button: event.button, fromX: event.clientX, fromY: event.clientY, atX: event.clientX, atY: event.clientY, live: false };
    try {
      this.#canvas.setPointerCapture(event.pointerId);
    } catch {
      // The pointer may be gone already; the press still ends at its release or its cancel.
    }
  }

  #moved(event: PointerEvent): void {
    const press = this.#press;
    if (press === null || event.pointerId !== press.pointer) return;
    if (!press.live && Math.hypot(event.clientX - press.fromX, event.clientY - press.fromY) < DEAD_ZONE) return;
    const [dx, dy] = [event.clientX - press.atX, event.clientY - press.atY];
    [press.atX, press.atY, press.live, this.#framePending] = [event.clientX, event.clientY, true, false];
    if (press.button === 0) this.#orbit.orbit(dx, dy);
    else this.#orbit.pan(dx, dy, this.#height, this.#level.camera.fov);
    this.#place();
  }

  #released(event: PointerEvent): void {
    const press = this.#press;
    if (press === null || event.pointerId !== press.pointer) return;
    this.#drop();
    if (press.button !== 0 || press.live) return;
    // A click: the shape it meets first is selected, or nothing.
    const box = this.#canvas.getBoundingClientRect();
    const at = new THREE.Vector2(((event.clientX - box.left) / Math.max(1, box.width)) * 2 - 1, 1 - ((event.clientY - box.top) / Math.max(1, box.height)) * 2);
    this.#raycaster.setFromCamera(at, this.#level.camera);
    this.#host.select(this.#level.pick(this.#raycaster));
  }

  #drop(): void {
    const press = this.#press;
    if (press === null) return;
    this.#press = null;
    try {
      if (this.#canvas.hasPointerCapture(press.pointer)) this.#canvas.releasePointerCapture(press.pointer);
    } catch {
      // Gone already.
    }
  }

  #wheel(event: WheelEvent): void {
    event.preventDefault();
    const pixels = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? this.#height : 1);
    this.#orbit.zoom(Math.max(-MOST_WHEEL, Math.min(MOST_WHEEL, pixels)));
    this.#framePending = false;
    this.#place();
  }
}
