import type { Camera } from "@shamble/types";
import { deadZoneShare, easedShare, flattened, partKept, rayPitch } from "./sights.ts";

// The follow camera's own numbers (change-set 4c, step 4): where it stands and what it looks at, each frame, from the
// soldier's place, the cursor's place on the screen and the camera table (content/camera/<id>.json). Written fresh
// to behave as his Testlines sandbox's camera does: it stands behind and above the soldier at the table's turn; inside
// a dead zone at the screen's middle the cursor moves nothing, and past it the view looks further ahead and the
// camera shifts a little, eased; the camera's place and its look point each ease after the soldier at their own rate.
// And the turn by the mouse (his TURN-NOW (a) of 2026-11-30): the sideways travel of the cursor while the middle
// button is held turns a target, the live turn eases to it, and both stand on top of the table's own turn.
// And the sights camera (change-set 4d, the arithmetic in sights.ts): while he aims, a share eases in, the dead zones
// shrink with it, and by the table's word the view tips flatter toward the cursor ("pitch") or the camera slides
// toward it ("pan"), only as far as keeps his feet and his head inside the table's margin of the screen. It acts on
// where the camera and its look point are going, before they ease there, as the old game's did. Numbers only: nothing here knows the renderer, so a test runs it without one. No allocation per update.

/**
 * The longest step of time one update eases over, in seconds. A frame that comes long after the one before it (the
 * tab was hidden, the browser stalled) eases as one long frame and not as the whole gap, so the camera does not
 * jump: his RESUME-FLASH, the second guard.
 */
export const MOST_STEP_S = 0.1;

const RADIANS = Math.PI / 180;

/** How far an easing at `rate` per second goes in `seconds`, as a share of the way left. */
function eased(rate: number, seconds: number): number {
  return 1 - Math.exp(-rate * seconds);
}

/**
 * How hard the cursor pushes along one axis of the screen: nothing inside the dead zone, then a smooth rise to 1 at
 * the screen's edge, with the cursor's sign. `at` is the cursor's place from -1 to 1 (the middle is 0), `dead` the
 * dead zone's share of the half screen.
 */
export function push(at: number, dead: number): number {
  const past = (Math.abs(at) - dead) / Math.max(1e-6, 1 - dead);
  if (!(past > 0)) return 0;
  const share = Math.min(1, past);
  return Math.sign(at) * share * share * (3 - 2 * share);
}

/** The table's own turn about the soldier in radians, unsmoothed: the turn the mouse made is added to it (`FollowCamera.turn`). */
export function yawOf(camera: Camera): number {
  return camera.turn_deg * RADIANS;
}

export class FollowCamera {
  /** Where the camera stands, and the point it looks at: x, y, z in metres, as the last update left them. */
  readonly position = new Float64Array(3);
  readonly look = new Float64Array(3);
  /** The lens: the view's angle from its bottom edge to its top, in degrees, as the table last gave it. */
  lensDeg = 0;
  /**
   * For the development panel alone (camera/in-use.ts, which says which numbers of the table are in use): the
   * cursor's place as the last update was given it, and where the camera and its look point were going then, x, y, z
   * of each. Stored as `update` works them out; nothing of the camera's own reads them back.
   */
  cursorX = 0;
  cursorY = 0;
  readonly target = new Float64Array(6);
  /** The cursor's eased push, sideways and forward, each from -1 to 1. */
  #pushX = 0;
  #pushY = 0;
  #placed = false;
  /** The sights: the share (0 to 1), whether he aims, the picture's width over its height, his body's height. */
  #share = 0;
  #aiming = false;
  #aspect = 1;
  #bodyHeight = 0;
  /** For the development panel: the part of the tip or slide that kept him on screen, and whether the floor held the tip. */
  #part = 1;
  #floorHolds = false;
  /** The turn the mouse made, in radians on top of the table's own: where it is now, and where it eases to. */
  #turn = 0;
  #turnTarget = 0;
  /** The table's own turn at the last update, in degrees: a change of it takes the mouse's turn back. */
  #tableTurn = Number.NaN;

  /** Whether an update has placed the camera since the start or the last `reset`. */
  get placed(): boolean {
    return this.#placed;
  }

  /**
   * The turn the mouse made as the last update left it, in radians: the camera's turn about the soldier is the
   * table's own plus this, and the keys' move follows their sum, so W stays "away from the camera".
   */
  get turn(): number {
    return this.#turn;
  }

  /** Where the mouse's turn is easing to, in radians (for the development panel, as the pushes below are). */
  get turnTarget(): number {
    return this.#turnTarget;
  }

  /** The cursor's eased push past the dead zone, sideways and forward, each from -1 to 1. */
  get pushX(): number {
    return this.#pushX;
  }

  get pushY(): number {
    return this.#pushY;
  }

  /** The sights' share as the last update left it: 0 when he has not aimed for a while, 1 once fully in. */
  get share(): number {
    return this.#share;
  }

  /** Whether he aimed at the last update. */
  get aiming(): boolean {
    return this.#aiming;
  }

  /** The part of the sights' tip or slide the last update took, from 0 to 1: under 1 when the margin cut it short. */
  get part(): number {
    return this.#part;
  }

  /** Whether at the last update the table's floor held the tip ("pitch"): the cursor asked for a flatter view. */
  get floorHolds(): boolean {
    return this.#floorHolds;
  }

  /**
   * This frame's sights, given before `update`: whether he aims (the page's own action, at once), the picture's width
   * over its height, and his body's height above his feet, in metres (the margin keeps his head on screen too).
   */
  sights(aiming: boolean, aspect: number, bodyHeightM: number): void {
    this.#aiming = aiming;
    this.#aspect = aspect;
    this.#bodyHeight = bodyHeightM;
  }

  /**
   * Forgets where the camera stood: the next update places it at once (a new match, another soldier to follow). The
   * turn the mouse made stays: it is the player's view, whoever is followed.
   */
  reset(): void {
    this.#placed = false;
    this.#pushX = 0;
    this.#pushY = 0;
    this.#share = 0;
    this.#part = 1;
    this.#floorHolds = false;
  }

  /**
   * The mouse moved `pixels` sideways with the middle button held (to the right is positive): the turn's target
   * moves by minus that many times the table's turn per pixel, as in his sandbox, and counts on past a full turn.
   * A count that is no number turns nothing.
   */
  turnBy(pixels: number, camera: Camera): void {
    const by = pixels * camera.camera_turn_rad_per_px;
    if (Number.isFinite(by)) this.#turnTarget -= by;
  }

  /** Takes the mouse's turn back to none, at once: a preset, the panel's reset, a new number for the table's turn. */
  resetTurn(): void {
    this.#turn = 0;
    this.#turnTarget = 0;
  }

  /**
   * One frame: `seconds` since the last one, the soldier's feet at (`x`, `y`, `z`), and the cursor's place on the
   * screen, each from -1 to 1 (`cursorX` to the right, `cursorY` to the top; 0, 0 is the middle).
   */
  update(seconds: number, x: number, y: number, z: number, cursorX: number, cursorY: number, camera: Camera): void {
    // A time that is no number counts as no time: nothing eases, and nothing becomes "not a number".
    const step = seconds > 0 ? Math.min(seconds, MOST_STEP_S) : 0;
    this.lensDeg = camera.lens_vertical_fov_deg;
    // The turn the mouse made: a new number for the table's own turn takes it back (as in his sandbox), else the
    // live turn eases to its target at the table's rate.
    if (camera.turn_deg !== this.#tableTurn) {
      if (!Number.isNaN(this.#tableTurn)) this.resetTurn();
      this.#tableTurn = camera.turn_deg;
    }
    this.#turn += (this.#turnTarget - this.#turn) * eased(camera.turn_follow_rate_per_s, step);
    // The ground's two axes as the camera sees them: forward is away from the camera, whatever its turn.
    const yaw = yawOf(camera) + this.#turn;
    const forwardX = -Math.sin(yaw);
    const forwardZ = -Math.cos(yaw);
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);

    // The sights' share eases toward 1 while he aims and toward 0 once he does not, in every mode ("off" only keeps
    // the camera from reacting), and the dead zones shrink with it. At a share of exactly 0 the dead zones are their
    // own and nothing below moves a target by the sights; the eased pushes and place carry over, and the place comes
    // back to a camera that never aimed: bit for bit where each easing goes over half the way a step
    // (`follow.test.mjs`'s last test), and at his rates at 60 frames a second to under 3e-14 m, the same once rounded
    // to f32 (engine-architect's six cases at 4d's close).
    this.#share = easedShare(this.#share, this.#aiming, camera.ads_camera_ease_per_s, step);
    const share = this.#share;
    const deadScale = deadZoneShare(camera.ads_dead_zone_scale, share);
    const toPush = eased(camera.edge_push_rate_per_s, step);
    this.#pushX += (push(cursorX, camera.dead_zone_x * deadScale) - this.#pushX) * toPush;
    this.#pushY += (push(cursorY, camera.dead_zone_y * deadScale) - this.#pushY) * toPush;
    const forward = this.#pushY >= 0;

    // The look point: ahead of the soldier by the base and the cursor's reach, held between the two ends (the far
    // end wins where they cross, as in his sandbox), and aside by the cursor's push.
    const reach = this.#pushY * (forward ? camera.look_forward_range_m : camera.look_back_range_m);
    const ahead = Math.min(camera.look_ahead_max_m, Math.max(camera.look_ahead_min_m, camera.look_ahead_base_m + reach * camera.look_ahead_gain));
    const aside = this.#pushX * camera.look_side_max_m;
    let lookX = x + forwardX * ahead + rightX * aside;
    const lookY = y + camera.look_height_m;
    let lookZ = z + forwardZ * ahead + rightZ * aside;

    // The camera's place: behind the soldier by the distance and above him by the height, shifted by the push.
    const shiftAhead = this.#pushY * (forward ? camera.camera_shift_forward_m : camera.camera_shift_back_m);
    const shiftAside = this.#pushX * camera.camera_shift_side_m;
    let placeX = x + forwardX * (shiftAhead - camera.distance_m) + rightX * shiftAside;
    const placeY = y + camera.height_m;
    let placeZ = z + forwardZ * (shiftAhead - camera.distance_m) + rightZ * shiftAside;

    // An angle held by the table: the look point slides along the ground, toward or away from the camera, until the
    // view meets that angle below level. (The ranges keep the camera above its look point and the angle off 0.)
    if (camera.angle_override_deg !== "auto") {
      let wayX = lookX - placeX;
      let wayZ = lookZ - placeZ;
      let run = Math.hypot(wayX, wayZ);
      if (run < 1e-3) {
        wayX = forwardX;
        wayZ = forwardZ;
        run = 1;
      }
      const far = (placeY - lookY) / Math.tan(camera.angle_override_deg * RADIANS);
      lookX = placeX + (wayX / run) * far;
      lookZ = placeZ + (wayZ / run) * far;
    }

    // The sights' reaction, on the resting view from where the camera is going to where it looks (his feet are
    // given from that place): "pitch" slides the look point along the ground until the view meets the tipped angle,
    // the camera staying; "pan" moves the camera and its look point together. Each takes only the part of its move
    // that keeps his feet and his head inside the margin. The ranges keep the camera above its look point, and the
    // floor (5 degrees at the least) keeps a tipped view off level, so the tangent below is finite.
    this.#part = 1;
    this.#floorHolds = false;
    if (share > 0 && camera.ads_camera !== "off") {
      const run = Math.hypot(lookX - placeX, lookZ - placeZ);
      // A view straight down has no heading of its own: the ground's forward stands in for it.
      const headX = run < 1e-3 ? forwardX : (lookX - placeX) / run;
      const headZ = run < 1e-3 ? forwardZ : (lookZ - placeZ) / run;
      const drop = placeY - lookY;
      const rest = Math.atan2(drop, run);
      const tanHalf = Math.tan((camera.lens_vertical_fov_deg * RADIANS) / 2);
      if (camera.ads_camera === "pitch") {
        const toAim = rayPitch(Math.sin(rest), Math.cos(rest), cursorX, cursorY, tanHalf, this.#aspect);
        const floor = camera.ads_flatten_floor_deg * RADIANS;
        this.#floorHolds = toAim < floor && toAim < rest;
        const tipped = flattened(rest, toAim, floor, share);
        if (tipped < rest) {
          this.#part = partKept(x - placeX, y - placeY, z - placeZ, this.#bodyHeight, headX, headZ, rest, tipped, 0, 0, tanHalf, this.#aspect, camera.ads_view_margin);
          const angle = rest + (tipped - rest) * this.#part;
          if (angle < rest) {
            const far = drop / Math.tan(angle);
            lookX = placeX + headX * far;
            lookZ = placeZ + headZ * far;
          }
        }
      } else {
        const reach = camera.ads_slide_reach_m * share;
        const slideX = (forwardX * this.#pushY + rightX * this.#pushX) * reach;
        const slideZ = (forwardZ * this.#pushY + rightZ * this.#pushX) * reach;
        if (slideX !== 0 || slideZ !== 0) {
          this.#part = partKept(x - placeX, y - placeY, z - placeZ, this.#bodyHeight, headX, headZ, rest, rest, slideX, slideZ, tanHalf, this.#aspect, camera.ads_view_margin);
          placeX += slideX * this.#part;
          placeZ += slideZ * this.#part;
          lookX += slideX * this.#part;
          lookZ += slideZ * this.#part;
        }
      }
    }

    this.cursorX = cursorX;
    this.cursorY = cursorY;
    this.target[0] = placeX;
    this.target[1] = placeY;
    this.target[2] = placeZ;
    this.target[3] = lookX;
    this.target[4] = lookY;
    this.target[5] = lookZ;
    if (!this.#placed) {
      this.#placed = true;
      this.position[0] = placeX;
      this.position[1] = placeY;
      this.position[2] = placeZ;
      this.look[0] = lookX;
      this.look[1] = lookY;
      this.look[2] = lookZ;
      return;
    }
    const toPlace = eased(camera.camera_follow_rate_per_s, step);
    const toLook = eased(camera.look_follow_rate_per_s, step);
    this.position[0] = (this.position[0] ?? 0) + (placeX - (this.position[0] ?? 0)) * toPlace;
    this.position[1] = (this.position[1] ?? 0) + (placeY - (this.position[1] ?? 0)) * toPlace;
    this.position[2] = (this.position[2] ?? 0) + (placeZ - (this.position[2] ?? 0)) * toPlace;
    this.look[0] = (this.look[0] ?? 0) + (lookX - (this.look[0] ?? 0)) * toLook;
    this.look[1] = (this.look[1] ?? 0) + (lookY - (this.look[1] ?? 0)) * toLook;
    this.look[2] = (this.look[2] ?? 0) + (lookZ - (this.look[2] ?? 0)) * toLook;
  }
}
