import { AIM_REACH_M, FACT_SHORT, HOLD, NO_AIM_X, aimPoint, castBodiesOf, facingToward, shotPath, shotPathOf } from "./cast.ts";
import type { CastWorld } from "./world.ts";
import { FORM_BOX, RAMP_MINUS_X, RAMP_PLUS_X, RAMP_PLUS_Z } from "./world.ts";
import { GUN_READY, NO_SOLDIER, POSE, ROWS, UP, ownAimCm, ownFacing, ownGun, drawnOthers, ownId, ownPose, postUsed } from "../soldier/rows.ts";
import { AT_REST, gunTip } from "../soldier/stand-in.ts";

// The sights' line and the page's own turn (change-set 4d, the aim line). Presentation, never authority: once a
// frame the page asks its copy of the cast (cast.ts) where the cursor's ray aims, turns its own soldier's figure by
// the simulation's rule 2i from that aim, and, while he aims and stands, draws his shot's path as a few plain
// segments. What this file gives goes to the picture only: the server alone decides what a shot hits, and the
// cursor's ray is posted to it as before. While he moves, or the mouse moves within a tick, the page and the server
// may differ, and no correction is drawn (his AIM-LINE-4 (a)). After a keep (an aim that does not turn him) the two
// could stay apart for as long as the cursor rests, each holding the facing it last turned to. So a kept facing
// becomes the server's once the server has caught up: the frame's newer block holds the aim the page holds (or
// none, as the page), and its tick ran a post made at the page's last turn or after it. Standing still with the
// cursor at rest, his figure and his line are then the server's.
//
// Numbers only, and every array is made once. Once the page is warm, `update` makes no new object: cast.ts's
// header says how a float turns into one and the rule that keeps it from it, and this file keeps that rule.
// `floorUnder`, `#segment` and `#cross` take and return no float (a point goes in and out as a typed array, a
// dot's reach as whole steps); `update` hands the movement table's numbers on as it was given them; and each f32
// step is written at its place, with no import from f32.ts (fence.test.mjs). What holds it: line-heap.test.mjs, as
// cast.ts's header says, with the same limits to the claim.
//
// The aim, the facing and the shot's path are the copy's answers, which the committed vector holds to the
// simulation bit for bit. `floorUnder` is not one of them: it is for display only, the copy of no function of the
// simulation, held by no vector, and it claims no equality with the simulation's own footing. Should a rule of the
// simulation ever need that reading, the simulation's function and a vector case come first, and the page copies it
// then. This file is the one file of the folder that reads outside it (his pose, the other soldiers' feet and the
// stand-in's gun tip); no file of the copy imports it (fence.test.mjs).

/** The most segments a frame's line takes: the line, the stop's dot (two), the red part, the aimed point's mark (two), the upright mark. */
export const SEGMENTS_MOST = 7;
/**
 * A segment's colour by `Picture.plainLines`' numbers: the plain line's; the red of a shot that stops short; and the
 * plain line's darker grey, which it takes while his gun is not up (his row's `ready`: the wait after a sprint or a swap).
 */
export const PLAIN = 0;
export const RED = 1;
export const DARK = 2;
/**
 * How far the line is drawn in a match with no gun, in metres: the aim's own reach. The gun in his hand brings its range
 * (`AimLine`'s `reachM`), and the line then ends where the shot's reach does.
 */
export const LINE_REACH_M = AIM_REACH_M;
/** A top at most this far above a point still counts as the floor under it, in metres: his sandbox's start value (UPRIGHT-MARK); his Brave check decides. */
export const FLOOR_ABOVE_M = Math.fround(0.05);
/** The upright mark shows only where the line's end stands more than this above the floor under it, in metres: his sandbox's start value (UPRIGHT-MARK); his Brave check decides. */
export const MARK_FROM_M = Math.fround(0.15);
/** Half the width of the stop's dot and of the aimed point's mark, in metres: stand-ins, as the red is. */
export const DOT_M = Math.fround(0.15);

/**
 * The point on the floor under `point` (x, y, z in metres) into `out`, for the upright mark: `point`'s own x and z,
 * at the height of the highest box top or ramp slope at most `FLOOR_ABOVE_M` above the point among the shapes the
 * point stands over, else of the ground. A point stands over a shape when it lies in the shape's footprint or
 * within `HOLD` of it, so the end of a line on a shape's side counts as over that shape whichever way its last bit
 * was rounded, and the answer cannot flip from frame to frame.
 */
export function floorUnder(world: CastWorld, point: Float32Array, out: Float32Array): void {
  const x = point[0] ?? 0;
  const z = point[2] ?? 0;
  const most = Math.fround((point[1] ?? 0) + FLOOR_ABOVE_M);
  let floor = Math.fround(world.floor);
  for (let index = 0; index < world.count; index += 1) {
    const at = 3 * index;
    if (!(x >= Math.fround((world.min[at] ?? 0) - HOLD) && x <= Math.fround((world.max[at] ?? 0) + HOLD))) continue;
    if (!(z >= Math.fround((world.min[at + 2] ?? 0) - HOLD) && z <= Math.fround((world.max[at + 2] ?? 0) + HOLD))) continue;
    const form = world.form[index] ?? FORM_BOX;
    const bottom = world.min[at + 1] ?? 0;
    let top = world.max[at + 1] ?? 0;
    if (form !== FORM_BOX) {
      // A ramp's slope at the place, held into its footprint: its bottom at the low end, its top at the high one.
      const axis = form === RAMP_PLUS_X || form === RAMP_MINUS_X ? 0 : 2;
      const low = world.min[at + axis] ?? 0;
      const high = world.max[at + axis] ?? 0;
      const place = Math.min(Math.max(axis === 0 ? x : z, low), high);
      const along = form === RAMP_PLUS_X || form === RAMP_PLUS_Z ? Math.fround(place - low) : Math.fround(high - place);
      top = Math.fround(bottom + Math.fround(Math.fround(top - bottom) * Math.fround(along / Math.fround(high - low))));
    }
    if (top <= most && top > floor) floor = top;
  }
  out[0] = x;
  out[1] = floor;
  out[2] = z;
}

/**
 * The page's own aim, its own soldier's turn and his sights' line, frame by frame. Made once a match with the
 * match's world (`buildCastWorld`; none when the map is one the copy refuses: then nothing is turned or drawn), the
 * movement table's numbers (the gun's height, the close aim's distance and his body's height), the line's reach:
 * the range of the gun in his hand as the simulation holds it (`Math.fround` of the table's `range_m`, as `Gun::take`'s
 * `as f32`; content.ts), or, in a match with no gun, the aim's own reach (`LINE_REACH_M`), which the page sets anew
 * at a swap; and the movement table's
 * hit cylinder (its radius and height and a level shot's grace: the dummy and the hit), with which the aim and the
 * shot meet the other soldiers who stand in the frame's picture (`drawnOthers`), as the endpoint casts among them.
 * Without it no body is met.
 */
export class AimLine {
  /** The turn the picture draws his figure at this frame, in radians (`PictureFrame.ownTurn`); no number for the server's. */
  turn = Number.NaN;
  /** This frame's segments for `Picture.plainLines`: two points of x, y, z each, a colour each, and how many there are. */
  readonly points = new Float32Array(SEGMENTS_MOST * 6);
  readonly colours = new Uint8Array(SEGMENTS_MOST);
  count = 0;
  /** How far the line reaches, in metres: the gun in his hand sets it. */
  reachM: number;

  readonly #world: CastWorld | null;
  readonly #gunHeightM: number;
  readonly #closeAimM: number;
  readonly #bodyHeightM: number;
  /** The soldier the facing and the aim below are held for: a new one takes the server's. */
  #soldier = NO_SOLDIER;
  /** The page's facing for him, the unit vector across the map (x, z), and the aim it holds for him, in centimetres. */
  readonly #facing = new Float32Array(2);
  readonly #aim = new Int32Array(3);
  /** The post of the frame the page last turned him at, a whole 32-bit number compared around the circle. */
  readonly #turned = new Int32Array(1);
  // Scratch, each written and read inside one `update`.
  readonly #held = new Int32Array(3);
  readonly #pose = new Float32Array(POSE);
  readonly #centre = new Float32Array(2);
  readonly #tip = new Float32Array(3);
  readonly #under = new Float32Array(3);
  readonly #path = shotPathOf();
  /** The bodies his aim and his shot meet, filled each frame as the picture draws them: room for every row but his. */
  readonly #bodies = castBodiesOf(ROWS - 1);
  readonly #drawn = new Float32Array(POSE);
  readonly #meetsBodies: boolean;

  constructor(
    world: CastWorld | null,
    gunHeightM: number,
    closeAimM: number,
    bodyHeightM: number,
    reachM: number = LINE_REACH_M,
    hitSizeM: readonly [number, number, number] | null = null,
  ) {
    this.#world = world;
    this.#gunHeightM = gunHeightM;
    this.#closeAimM = closeAimM;
    this.#bodyHeightM = bodyHeightM;
    this.reachM = reachM;
    this.#meetsBodies = hitSizeM !== null;
    if (hitSizeM !== null) this.#bodies.size.set(hitSizeM);
  }

  /**
   * One frame, between the link's pick of the frame's two blocks and the picture's draw. `older`, `newer` and
   * `blend` are that pick; `ray` is the cursor's ray as the page posts it this frame (six zeros for none); `aiming`
   * is whether the page's own player holds the aim; `live` is whether the blocks are the match the page plays
   * (not a recording replayed in its place, whose soldier is no one's cursor to turn); `post` is the number of the
   * post that carries this frame's ray, a whole 32-bit number; `jolt` is how far back his drawn gun stands
   * (shot/kick.ts), which only the line's start follows. Writes `turn`, and the segments while he aims and stands.
   */
  update(
    older: DataView | null,
    newer: DataView | null,
    blend: number,
    ray: Float32Array,
    aiming: boolean,
    live: boolean,
    post: number,
    jolt: Float32Array = AT_REST,
  ): void {
    this.turn = Number.NaN;
    this.count = 0;
    const world = this.#world;
    const pose = this.#pose;
    if (world === null || !live || !ownPose(older, newer, blend, pose)) {
      this.#soldier = NO_SOLDIER;
      return;
    }
    const facing = this.#facing;
    const aim = this.#aim;
    const soldier = ownId(newer);
    if (soldier !== this.#soldier) {
      // A new soldier (the first sight of him, a respawn, another row): the server's facing, and the aim it holds.
      this.#soldier = soldier;
      if (!ownFacing(newer, facing)) facing.fill(Number.NaN);
      if (!ownAimCm(newer, aim)) {
        aim[0] = NO_AIM_X;
        aim[1] = 0;
        aim[2] = 0;
      }
    }
    // This frame's aim, among the bodies as the picture has them, so the line ends on the one he sees: a ray that aims
    // at nothing leaves the aim he holds, as a command with no aim does. The server's aim on a body that moves lies on
    // the same spot of it a tick or two further on: while one passes him the two turns part, by up to 11 degrees at
    // 3 m and up to 56 against his shoulder (line.test.ts measures both). Then rule 2i from where he is drawn: an aim
    // that does not turn him leaves his facing.
    const bodies = this.#bodies;
    bodies.count = this.#meetsBodies ? drawnOthers(older, newer, blend, this.#drawn, bodies.slots, bodies.feet) : 0;
    aimPoint(world, bodies, ray, aim);
    this.#centre[0] = pose[0] ?? 0;
    this.#centre[1] = pose[2] ?? 0;
    if (facingToward(this.#closeAimM, this.#centre, aim[0] ?? 0, aim[1] ?? 0, aim[2] ?? 0, facing)) {
      this.#turned[0] = post;
    } else {
      // A keep. Once the server has caught up, the kept facing is the server's: the newer block holds the aim the
      // page holds (or none, as the page), and its tick ran a post made at the page's last turn or after it. A
      // block from before that turn would bring back the facing he had before it; a block with another aim is
      // the server one move behind, or ahead of where he is drawn.
      const held = this.#held;
      if (!ownAimCm(newer, held)) {
        held[0] = NO_AIM_X;
        held[1] = 0;
        held[2] = 0;
      }
      if (held[0] === aim[0] && held[1] === aim[1] && held[2] === aim[2] && ((postUsed(newer) - (this.#turned[0] ?? 0)) | 0) >= 0) ownFacing(newer, facing);
    }
    if (pose[4] !== UP) return;
    const turn = Math.atan2(facing[0] ?? Number.NaN, facing[1] ?? Number.NaN);
    this.turn = turn;
    if (!aiming || Number.isNaN(turn)) return;
    // The line leaves the gun where the figure, turned by the page, holds it.
    pose[3] = turn;
    const tip = this.#tip;
    const path = this.#path;
    if (!gunTip(pose, this.#bodyHeightM, tip, jolt)) return;
    if (!shotPath(world, bodies, this.#gunHeightM, this.#closeAimM, pose, facing, aim[0] ?? 0, aim[1] ?? 0, aim[2] ?? 0, this.reachM, path)) return;
    const stop = path.stop;
    const aimed = path.aim;
    // The plain parts are darker while his gun is not up: in the wait after a sprint, which aiming ends, or after a swap.
    const plain = ownGun(newer) === GUN_READY ? PLAIN : DARK;
    // The plain line ends at the aimed point when the shot reaches it, else where the shot stops (along a kept
    // facing the path's aimed point is its stop, so the two are one).
    const end = (path.t[0] ?? 0) >= 1 ? aimed : stop;
    this.#segment(tip, end, plain);
    if (path.facts[FACT_SHORT] === 1) {
      // Short: a dot at the stop, red on to the aimed point, and a red mark there.
      this.#cross(stop, 1, 0, plain);
      this.#cross(stop, 0, 1, plain);
      this.#segment(stop, aimed, RED);
      this.#cross(aimed, 1, 1, RED);
      this.#cross(aimed, 1, -1, RED);
    }
    // The upright mark: from the floor under the plain line's end up to it, where the end stands clear of that floor.
    const under = this.#under;
    floorUnder(world, end, under);
    if (Math.fround((end[1] ?? 0) - (under[1] ?? 0)) > MARK_FROM_M) this.#segment(under, end, plain);
  }

  /** One more segment of this frame's line, from one point to another (x, y, z each). */
  #segment(from: Float32Array, to: Float32Array, colour: number): void {
    const at = this.count * 6;
    this.points[at] = from[0] ?? 0;
    this.points[at + 1] = from[1] ?? 0;
    this.points[at + 2] = from[2] ?? 0;
    this.points[at + 3] = to[0] ?? 0;
    this.points[at + 4] = to[1] ?? 0;
    this.points[at + 5] = to[2] ?? 0;
    this.colours[this.count] = colour;
    this.count += 1;
  }

  /**
   * One more segment through `centre`, level: its ends lie `DOT_M` times the whole steps (`x`, `z`) to either side
   * of it. An axis given 0 keeps the centre's own number at both ends.
   */
  #cross(centre: Float32Array, x: number, z: number, colour: number): void {
    const at = this.count * 6;
    this.#segment(centre, centre, colour);
    if (x !== 0) {
      this.points[at] = (centre[0] ?? 0) - DOT_M * x;
      this.points[at + 3] = (centre[0] ?? 0) + DOT_M * x;
    }
    if (z !== 0) {
      this.points[at + 2] = (centre[2] ?? 0) - DOT_M * z;
      this.points[at + 5] = (centre[2] ?? 0) + DOT_M * z;
    }
  }
}
