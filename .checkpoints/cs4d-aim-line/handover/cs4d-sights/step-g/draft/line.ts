import { AIM_REACH_M, CASE_KEEP, FACT_CASE, FACT_SHORT, NO_AIM_X, aimPoint, facingToward, shotPath, shotPathOf } from "./cast.ts";
import { add, div, mul, sub } from "./f32.ts";
import type { CastWorld } from "./world.ts";
import { FORM_BOX, RAMP_MINUS_X, RAMP_PLUS_X, RAMP_PLUS_Z } from "./world.ts";
import { NO_SOLDIER, POSE, UP, ownAim, ownFacing, ownId, ownPose } from "../soldier/rows.ts";
import { gunTip } from "../soldier/stand-in.ts";

// The sights' line and the page's own turn (change-set 4d, the aim line). Presentation, never authority: once a
// frame the page asks its copy of the cast (cast.ts) where the cursor's ray aims, turns its own soldier's figure by
// the simulation's rule 2i from that aim, and, while he aims and stands, draws his shot's path as a few plain
// segments. The server alone decides what a shot hits; while he moves, or the mouse moves within a tick, the page
// and the server may differ, and no correction is drawn (his AIM-LINE-4 (a)). Numbers only: every array is made
// once, and `update` allocates nothing.

/** The most segments a frame's line takes: the line, the stop's dot (two), the red part, the aimed point's mark (two), the upright mark. */
export const SEGMENTS_MOST = 7;
/** A segment's colour, as `Picture.plainLines` numbers them: the plain line's, and the red of a shot that stops short. */
export const PLAIN = 0;
export const RED = 1;
/** A block top or a ramp at most this far above a point still counts as the floor under it, in metres. */
export const FLOOR_ABOVE_M = Math.fround(0.05);
/** The upright mark is drawn only where the line's end stands more than this above the floor under it, in metres. */
export const MARK_FROM_M = Math.fround(0.15);
/** Half the width of the stop's dot and of the aimed point's mark, in metres: stand-ins, as the red is. */
export const DOT_M = Math.fround(0.15);

/**
 * The floor under the point (x, y, z), in metres: the highest box top or ramp slope whose footprint holds the point
 * and that lies at most `FLOOR_ABOVE_M` above it, else the ground. The page's own reading of the map for the upright
 * mark: nothing a shot does hangs on it. A ramp's height at a place is the simulation's (body.rs, `height_at`).
 */
export function floorUnder(world: CastWorld, x: number, y: number, z: number): number {
  const most = add(y, FLOOR_ABOVE_M);
  let floor = world.floor;
  for (let index = 0; index < world.count; index += 1) {
    const at = 3 * index;
    if (!(x >= (world.min[at] ?? 0) && x <= (world.max[at] ?? 0) && z >= (world.min[at + 2] ?? 0) && z <= (world.max[at + 2] ?? 0))) continue;
    const form = world.form[index] ?? FORM_BOX;
    const bottom = world.min[at + 1] ?? 0;
    let top = world.max[at + 1] ?? 0;
    if (form !== FORM_BOX) {
      const axis = form === RAMP_PLUS_X || form === RAMP_MINUS_X ? 0 : 2;
      const low = world.min[at + axis] ?? 0;
      const high = world.max[at + axis] ?? 0;
      const place = axis === 0 ? x : z;
      const along = form === RAMP_PLUS_X || form === RAMP_PLUS_Z ? sub(place, low) : sub(high, place);
      top = add(bottom, mul(sub(top, bottom), div(along, sub(high, low))));
    }
    if (top <= most && top > floor) floor = top;
  }
  return floor;
}

/**
 * The page's own aim, its own soldier's turn and his sights' line, frame by frame. Made once a match with the
 * match's world (`buildCastWorld`; none when the map is one the copy refuses: then nothing is turned or drawn) and
 * the movement table's numbers: the gun's height, the close aim's distance and his body's height.
 */
export class AimLine {
  /** The turn the picture draws his figure at this frame, in radians (`PictureFrame.ownTurn`); no number for the server's. */
  turn = Number.NaN;
  /** This frame's segments, two points of x, y, z each, their colours, and how many there are: for `Picture.plainLines`. */
  readonly points = new Float32Array(SEGMENTS_MOST * 6);
  readonly colours = new Uint8Array(SEGMENTS_MOST);
  count = 0;

  readonly #world: CastWorld | null;
  readonly #gunHeightM: number;
  readonly #closeAimM: number;
  readonly #bodyHeightM: number;
  /** The soldier the state below is his: a new one seeds it from the server's. */
  #soldier = NO_SOLDIER;
  /** The page's facing for him, a unit vector across the map (x, z), and the aim it holds for him, in centimetres. */
  readonly #facing = new Float32Array(2);
  readonly #aim = new Int32Array(3);
  // Scratch, each written and read inside one `update`.
  readonly #pose = new Float32Array(POSE);
  readonly #centre = new Float32Array(2);
  readonly #seed = new Float32Array(3);
  readonly #tip = new Float32Array(3);
  readonly #path = shotPathOf();

  constructor(world: CastWorld | null, gunHeightM: number, closeAimM: number, bodyHeightM: number) {
    this.#world = world;
    this.#gunHeightM = gunHeightM;
    this.#closeAimM = closeAimM;
    this.#bodyHeightM = bodyHeightM;
  }

  /**
   * One frame, between the link's pick of the frame's two blocks and the picture's draw: `older`, `newer` and
   * `blend` are that pick, `ray` the cursor's ray as the page posts it this frame (six zeros for none), `aiming`
   * whether the page's own player holds the aim. Writes `turn`, and the segments while he aims and stands.
   */
  update(older: DataView | null, newer: DataView | null, blend: number, ray: Float32Array, aiming: boolean): void {
    this.turn = Number.NaN;
    this.count = 0;
    const world = this.#world;
    const pose = this.#pose;
    if (world === null || !ownPose(older, newer, blend, pose)) {
      this.#soldier = NO_SOLDIER;
      return;
    }
    const facing = this.#facing;
    const aim = this.#aim;
    const soldier = ownId(newer);
    if (soldier !== this.#soldier) {
      // A new soldier (the first sight of him, a respawn, another row): the server's facing and the aim it holds.
      this.#soldier = soldier;
      if (!ownFacing(newer, facing)) facing.fill(Number.NaN);
      const held = ownAim(newer, this.#seed);
      aim[0] = held ? Math.round((this.#seed[0] ?? 0) * 100) : NO_AIM_X;
      aim[1] = held ? Math.round((this.#seed[1] ?? 0) * 100) : 0;
      aim[2] = held ? Math.round((this.#seed[2] ?? 0) * 100) : 0;
    }
    // This frame's aim, as the server will cast it from the same ray; a ray that aims at nothing leaves the aim he
    // holds, as a command with no aim does. Then rule 2i from where he is drawn; an aim that does not turn him
    // leaves his facing.
    aimPoint(world, ray, aim);
    this.#centre[0] = pose[0] ?? 0;
    this.#centre[1] = pose[2] ?? 0;
    facingToward(this.#closeAimM, this.#centre, aim[0] ?? 0, aim[1] ?? 0, aim[2] ?? 0, facing);
    if (pose[4] !== UP) return;
    const turn = Math.atan2(facing[0] ?? Number.NaN, facing[1] ?? Number.NaN);
    this.turn = turn;
    if (!aiming || Number.isNaN(turn)) return;
    // The line leaves the gun where the figure, turned by the page, holds it.
    pose[3] = turn;
    const tip = this.#tip;
    const path = this.#path;
    if (!gunTip(pose, this.#bodyHeightM, tip)) return;
    if (!shotPath(world, this.#gunHeightM, this.#closeAimM, pose, facing, aim[0] ?? 0, aim[1] ?? 0, aim[2] ?? 0, AIM_REACH_M, path)) return;
    const stop = path.stop;
    const aimed = path.aim;
    const sx = stop[0] ?? 0;
    const sy = stop[1] ?? 0;
    const sz = stop[2] ?? 0;
    const ax = aimed[0] ?? 0;
    const ay = aimed[1] ?? 0;
    const az = aimed[2] ?? 0;
    // The plain line ends at the aimed point when the shot reaches it, else where the shot stops.
    const reached = path.facts[FACT_CASE] !== CASE_KEEP && (path.t[0] ?? 0) >= 1;
    const ex = reached ? ax : sx;
    const ey = reached ? ay : sy;
    const ez = reached ? az : sz;
    this.#segment(tip[0] ?? 0, tip[1] ?? 0, tip[2] ?? 0, ex, ey, ez, PLAIN);
    if (path.facts[FACT_SHORT] === 1) {
      // Short: a dot at the stop, red on to the aimed point, and a red mark there.
      this.#segment(sx - DOT_M, sy, sz, sx + DOT_M, sy, sz, PLAIN);
      this.#segment(sx, sy, sz - DOT_M, sx, sy, sz + DOT_M, PLAIN);
      this.#segment(sx, sy, sz, ax, ay, az, RED);
      this.#segment(ax - DOT_M, ay, az - DOT_M, ax + DOT_M, ay, az + DOT_M, RED);
      this.#segment(ax - DOT_M, ay, az + DOT_M, ax + DOT_M, ay, az - DOT_M, RED);
    }
    // The upright mark: from the floor under the plain line's end up to it, where the end stands clear of that floor.
    const floor = floorUnder(world, ex, ey, ez);
    if (sub(ey, floor) > MARK_FROM_M) this.#segment(ex, floor, ez, ex, ey, ez, PLAIN);
  }

  /** One more segment of this frame's line. */
  #segment(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, colour: number): void {
    const at = this.count * 6;
    this.points[at] = x0;
    this.points[at + 1] = y0;
    this.points[at + 2] = z0;
    this.points[at + 3] = x1;
    this.points[at + 4] = y1;
    this.points[at + 5] = z1;
    this.colours[this.count] = colour;
    this.count += 1;
  }
}
