import { PLAIN_LINES_MOST, PLAIN_LINE_FLASH, PLAIN_LINE_HIT, PLAIN_LINE_TRACER } from "../picture.ts";
import { NO_SOLDIER, POSE, ownPose, standingPose } from "../soldier/rows.ts";
import { gunTip } from "../soldier/stand-in.ts";
import type { ShotEvents } from "./events.ts";

// What a shot looks like for now (the shot, Shoot's first half): stand-ins drawn as plain lines, over walls as the
// sights' aim line is (defaults for his veto, with their numbers in feel.json). Each shot the server fired starts,
// on the first frame whose newer block is its tick's or later, a flash at the gun (a small star) and a tracer (a
// short streak that runs from the gun to where the shot stopped); a shot that hit a soldier, a hit marker too (the
// dummy and the hit): a small cross where it stopped, across the view and upright, which goes along with the body it
// hit as the frame draws it, while that body stands (`ride`, the walkers), and is clearly bigger on a head. His
// own shot leaves his gun where his figure holds it this frame, as his aim line does; any other soldier's leaves from
// where the server started it, never from his gun. The frame's plain lines are one buffer: the aim line's segments
// first, then the effects', oldest first; when they would pass the picture's most, the oldest effect is dropped, and
// counted. Numbers only, and every array is made once: a frame makes nothing.

/** The tracer's, the flash's and the hit cross's numbers (feel.json): stand-ins his Brave check decides. */
export interface EffectFeel {
  /** How fast the tracer's streak runs from the gun to where the shot stopped, in metres a second. */
  readonly tracer_speed_m_per_s: number;
  /** The streak's length, in metres. */
  readonly tracer_length_m: number;
  /** How long the flash at the gun shows, in seconds. */
  readonly flash_time_s: number;
  /** Half the width of the flash's star, in metres. */
  readonly flash_size_m: number;
  /** How long the cross where a shot hit a soldier shows, in seconds. */
  readonly hit_cross_time_s: number;
  /** Half the length of each of the cross's two strokes, in metres. */
  readonly hit_cross_size_m: number;
  /** The same for a shot that hit his head: a bigger cross is the one sign of a head hit. */
  readonly head_cross_size_m: number;
}

/** The most effects alive at once: as many as the buffer has segments, so the cap below always decides first. */
export const EFFECTS_MOST = PLAIN_LINES_MOST;
/** A flash's segments: its star, one along each axis. */
const FLASH_SEGMENTS = 3;
/** A hit cross's segments: its two strokes. */
const CROSS_SEGMENTS = 2;
/** What a shot did to a soldier: no hit, a hit whose cross stays where it is, a hit whose cross rides on his body. */
const MISS = 0;
const STAYS = 1;
const RIDES = 2;

/** Scratch for `drawnTip` and `ride`: a soldier's pose this frame. */
const DRAWN = new Float32Array(POSE);

/**
 * Where the page's own soldier's gun tip is drawn this frame, x, y, z in metres into `out`: his pose as the frame
 * blends it (`older`, `newer`, `share`), turned as the page turns him (`turn`, cast/line.ts; no number keeps the
 * server's turn), on a figure `bodyHeightM` tall, his gun jolted back by `jolt` (kick.ts; none when not given).
 * `false`, with nothing written, while he has no row or is down.
 */
export function drawnTip(older: DataView | null, newer: DataView | null, share: number, turn: number, bodyHeightM: number, out: Float32Array, jolt?: Float32Array): boolean {
  if (!ownPose(older, newer, share, DRAWN)) return false;
  if (Number.isFinite(turn)) DRAWN[3] = turn;
  return gunTip(DRAWN, bodyHeightM, out, jolt);
}

/**
 * The shots' effects, frame by frame, and the frame's one buffer of plain lines for `Picture.plainLines`. Made once
 * a page, with the numbers of feel.json.
 */
export class ShotEffects {
  /** This frame's segments: two points of x, y, z each, a colour each, and how many there are. */
  readonly points = new Float32Array(PLAIN_LINES_MOST * 6);
  readonly colours = new Uint8Array(PLAIN_LINES_MOST);
  count = 0;
  /** The drawn camera's turn, in radians (the picture's `cameraYaw`): a hit cross lies across its view, whichever way the shot ran. */
  yaw = 0;
  /** The shots the last `start` began, how many of them left a second gun, and how many were the page's own soldier's. */
  started = 0;
  startedSecond = 0;
  ownStarted = 0;

  readonly #speed: number;
  readonly #length: number;
  readonly #flashMs: number;
  readonly #flashSize: number;
  readonly #crossMs: number;
  readonly #crossSize: number;
  readonly #headSize: number;
  /**
   * The effects alive, oldest first: when each began, where its shot left from and stopped, how far that is, and
   * whether it hit a soldier (`MISS`, `STAYS`, `RIDES`); then its cross: its size, the body it rides on, its spot as seen
   * from that body's feet, and its middle.
   */
  #alive = 0;
  readonly #since = new Float64Array(EFFECTS_MOST);
  readonly #from = new Float32Array(EFFECTS_MOST * 3);
  readonly #to = new Float32Array(EFFECTS_MOST * 3);
  readonly #reach = new Float64Array(EFFECTS_MOST);
  readonly #hit = new Uint8Array(EFFECTS_MOST);
  readonly #size = new Float64Array(EFFECTS_MOST);
  readonly #body = new Uint32Array(EFFECTS_MOST);
  readonly #spot = new Float32Array(EFFECTS_MOST * 3);
  readonly #cross = new Float32Array(EFFECTS_MOST * 3);
  #crosses = 0;
  #headCrosses = 0;
  #shown = 0;
  #dropped = 0;
  // Scratch: one shot's start, end and spot on the body it hit, as the pool hands them.
  readonly #shot = new Float32Array(9);

  constructor(feel: EffectFeel) {
    this.#speed = feel.tracer_speed_m_per_s;
    this.#length = feel.tracer_length_m;
    this.#flashMs = feel.flash_time_s * 1000;
    this.#flashSize = feel.flash_size_m;
    this.#crossMs = feel.hit_cross_time_s * 1000;
    this.#crossSize = feel.hit_cross_size_m;
    this.#headSize = feel.head_cross_size_m;
  }

  /** Effects begun so far: one a shot played. */
  get shown(): number {
    return this.#shown;
  }

  /** Hit crosses begun so far: one a shot played that hit a soldier. */
  get crosses(): number {
    return this.#crosses;
  }

  /** Those of them on a head, the bigger ones. */
  get headCrosses(): number {
    return this.#headCrosses;
  }

  /** Effects dropped before their time: the oldest, when the buffer or the list was full. */
  get dropped(): number {
    return this.#dropped;
  }

  /** How many effects are alive. */
  get alive(): number {
    return this.#alive;
  }

  /**
   * Begins an effect for every shot of `events` due against `tick` (the frame's newer block's: `ShotEvents.due`), at
   * `timeMs`, the frame's time, and lets those shots go from the pool. `own` is the page's own soldier's id
   * (`NO_SOLDIER` for none: a replayed recording's soldier is no one's), and `tip` where his gun tip is drawn this
   * frame (`drawnTip`), or `null` when it is drawn nowhere: his shots then leave from where the server started them.
   * Sets `started`, `startedSecond` and `ownStarted`.
   */
  start(events: ShotEvents, tick: number, timeMs: number, own: number, tip: Float32Array | null): void {
    const due = events.due(tick);
    const shot = this.#shot;
    this.ownStarted = 0;
    this.startedSecond = 0;
    for (let k = 0; k < due; k += 1) {
      events.points(k, shot);
      const his = own !== NO_SOLDIER && events.shooter(k) === own;
      if (his) this.ownStarted += 1;
      if (events.gun(k) === 1) this.startedSecond += 1;
      if (this.#alive === EFFECTS_MOST) this.#drop();
      const at = this.#alive;
      const from = his && tip !== null ? tip : shot;
      this.#since[at] = timeMs;
      for (let n = 0; n < 3; n += 1) {
        this.#from[at * 3 + n] = from[n] ?? 0;
        this.#to[at * 3 + n] = shot[3 + n] ?? 0;
        this.#cross[at * 3 + n] = shot[3 + n] ?? 0;
        this.#spot[at * 3 + n] = shot[6 + n] ?? 0;
      }
      const dx = (shot[3] ?? 0) - (from[0] ?? 0);
      const dy = (shot[4] ?? 0) - (from[1] ?? 0);
      const dz = (shot[5] ?? 0) - (from[2] ?? 0);
      this.#reach[at] = Math.sqrt(dx * dx + dy * dy + dz * dz);
      const hit = events.hitSoldier(k);
      const body = events.body(k);
      this.#body[at] = body;
      this.#hit[at] = body !== NO_SOLDIER ? RIDES : hit ? STAYS : MISS;
      if (hit) this.#crosses += 1;
      const head = events.hitHead(k);
      this.#size[at] = head ? this.#headSize : this.#crossSize;
      if (head) this.#headCrosses += 1;
      this.#alive += 1;
      this.#shown += 1;
    }
    events.played(due);
    this.started = due;
  }

  /**
   * The frame's crosses go along with the bodies they are on, as this frame draws them (`older`, `newer`, `share`: its
   * two blocks), each at its spot. The cross of a body that fell or left stays where it was last, for good: whoever
   * stands in that row next is another.
   */
  ride(older: DataView | null, newer: DataView | null, share: number): void {
    for (let at = 0; at < this.#alive; at += 1) {
      if (this.#hit[at] !== RIDES) continue;
      if (standingPose(older, newer, share, this.#body[at] ?? NO_SOLDIER, DRAWN)) {
        for (let n = 0; n < 3; n += 1) this.#cross[at * 3 + n] = (DRAWN[n] ?? 0) + (this.#spot[at * 3 + n] ?? 0);
      } else this.#hit[at] = STAYS;
    }
  }

  /**
   * The frame's buffer at `timeMs`: the aim line's `aimCount` segments from `aimPoints` and `aimColours` first, then
   * the effects still showing, oldest first. An effect whose tracer has run out and whose flash is over leaves; when
   * the rest would pass `PLAIN_LINES_MOST` segments, the oldest goes first, and is counted. Writes `points`,
   * `colours` and `count`.
   */
  draw(timeMs: number, aimPoints: Float32Array, aimColours: Uint8Array, aimCount: number): void {
    // The effects that are over leave, the others keep their order.
    let kept = 0;
    for (let at = 0; at < this.#alive; at += 1) {
      if (this.#segments(at, timeMs) === 0) continue;
      if (kept !== at) this.#move(at, kept);
      kept += 1;
    }
    this.#alive = kept;
    const aim = Math.max(0, Math.min(aimCount, PLAIN_LINES_MOST));
    let needed = 0;
    for (let at = 0; at < this.#alive; at += 1) needed += this.#segments(at, timeMs);
    while (this.#alive > 0 && aim + needed > PLAIN_LINES_MOST) {
      needed -= this.#segments(0, timeMs);
      this.#drop();
    }
    // The aim line's arrays are copied whole, which makes nothing; past its count the effects write over them.
    this.points.set(aimPoints.length <= this.points.length ? aimPoints : aimPoints.subarray(0, this.points.length));
    this.colours.set(aimColours.length <= this.colours.length ? aimColours : aimColours.subarray(0, this.colours.length));
    this.count = aim;
    for (let at = 0; at < this.#alive; at += 1) this.#write(at, timeMs);
  }

  /** How far effect `at`'s shot has run at `timeMs`, in seconds; never below 0. */
  #age(at: number, timeMs: number): number {
    return Math.max(0, timeMs - (this.#since[at] ?? timeMs)) / 1000;
  }

  /** How many segments effect `at` draws at `timeMs`: its streak while it runs, its star and its cross while they show. */
  #segments(at: number, timeMs: number): number {
    const age = this.#age(at, timeMs);
    const tracer = this.#speed * age < (this.#reach[at] ?? 0) ? 1 : 0;
    const flash = age * 1000 < this.#flashMs ? FLASH_SEGMENTS : 0;
    const cross = this.#hit[at] !== MISS && age * 1000 < this.#crossMs ? CROSS_SEGMENTS : 0;
    return tracer + flash + cross;
  }

  /** Effect `at`'s segments at `timeMs`, after those written so far. */
  #write(at: number, timeMs: number): void {
    const age = this.#age(at, timeMs);
    const reach = this.#reach[at] ?? 0;
    const tail = this.#speed * age;
    if (tail < reach) {
      // The streak: from its tail to its head along the shot, its head at most where the shot stopped.
      const head = Math.min(tail + this.#length, reach);
      const from = tail / reach;
      const to = head / reach;
      const base = this.count * 6;
      for (let n = 0; n < 3; n += 1) {
        const start = this.#from[at * 3 + n] ?? 0;
        const way = (this.#to[at * 3 + n] ?? 0) - start;
        this.points[base + n] = start + way * from;
        this.points[base + 3 + n] = start + way * to;
      }
      this.colours[this.count] = PLAIN_LINE_TRACER;
      this.count += 1;
    }
    if (age * 1000 < this.#flashMs) {
      // The star: one segment through the gun along each axis.
      for (let axis = 0; axis < 3; axis += 1) {
        const base = this.count * 6;
        for (let n = 0; n < 3; n += 1) {
          const centre = this.#from[at * 3 + n] ?? 0;
          const out = n === axis ? this.#flashSize : 0;
          this.points[base + n] = centre - out;
          this.points[base + 3 + n] = centre + out;
        }
        this.colours[this.count] = PLAIN_LINE_FLASH;
        this.count += 1;
      }
    }
    if (this.#hit[at] !== MISS && age * 1000 < this.#crossMs) {
      // The cross: two strokes through its middle (where the shot stopped, or `ride`), across the view and upright, each
      // at 45 degrees.
      const acrossX = Math.cos(this.yaw);
      const acrossZ = -Math.sin(this.yaw);
      const reach = (this.#size[at] ?? 0) * Math.SQRT1_2;
      for (let stroke = 0; stroke < CROSS_SEGMENTS; stroke += 1) {
        const up = stroke === 0 ? 1 : -1;
        const base = this.count * 6;
        for (let n = 0; n < 3; n += 1) {
          const centre = this.#cross[at * 3 + n] ?? 0;
          const out = (n === 0 ? acrossX : n === 2 ? acrossZ : up) * reach;
          this.points[base + n] = centre - out;
          this.points[base + 3 + n] = centre + out;
        }
        this.colours[this.count] = PLAIN_LINE_HIT;
        this.count += 1;
      }
    }
  }

  /** The oldest effect leaves before its time, and is counted; the others move up one place. */
  #drop(): void {
    for (let at = 1; at < this.#alive; at += 1) this.#move(at, at - 1);
    this.#alive -= 1;
    this.#dropped += 1;
  }

  /** Effect `from` takes place `to`. */
  #move(from: number, to: number): void {
    this.#since[to] = this.#since[from] ?? 0;
    this.#reach[to] = this.#reach[from] ?? 0;
    this.#hit[to] = this.#hit[from] ?? 0;
    this.#size[to] = this.#size[from] ?? 0;
    this.#body[to] = this.#body[from] ?? 0;
    for (let n = 0; n < 3; n += 1) {
      this.#spot[to * 3 + n] = this.#spot[from * 3 + n] ?? 0;
      this.#cross[to * 3 + n] = this.#cross[from * 3 + n] ?? 0;
      this.#from[to * 3 + n] = this.#from[from * 3 + n] ?? 0;
      this.#to[to * 3 + n] = this.#to[from * 3 + n] ?? 0;
    }
  }
}
