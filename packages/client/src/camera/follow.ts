import type { Camera } from "@shamble/types";

// The follow camera's own numbers (change-set 4c, step 4): where it stands and what it looks at, each frame, from the
// soldier's place, the cursor's place on the screen and the camera table (content/camera/<id>.json). Written fresh
// to behave as his Testlines sandbox's camera does: it stands behind and above the soldier at the table's turn; inside
// a dead zone at the screen's middle the cursor moves nothing, and past it the view looks further ahead and the
// camera shifts a little, eased; the camera's place and its look point each ease after the soldier at their own rate.
// And the turn by the mouse (his TURN-NOW (a) of 2026-11-30): the sideways travel of the cursor while the middle
// button is held turns a target, the live turn eases to it, and both stand on top of the table's own turn.
// Numbers only: nothing here knows the renderer, so a test runs it without one. No allocation per update.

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

  /**
   * Forgets where the camera stood: the next update places it at once (a new match, another soldier to follow). The
   * turn the mouse made stays: it is the player's view, whoever is followed.
   */
  reset(): void {
    this.#placed = false;
    this.#pushX = 0;
    this.#pushY = 0;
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

    const toPush = eased(camera.edge_push_rate_per_s, step);
    this.#pushX += (push(cursorX, camera.dead_zone_x) - this.#pushX) * toPush;
    this.#pushY += (push(cursorY, camera.dead_zone_y) - this.#pushY) * toPush;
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
    const placeX = x + forwardX * (shiftAhead - camera.distance_m) + rightX * shiftAside;
    const placeY = y + camera.height_m;
    const placeZ = z + forwardZ * (shiftAhead - camera.distance_m) + rightZ * shiftAside;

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
