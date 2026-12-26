import { BLOCK_BYTES, BLOCK_LAYOUT } from "@shamble/types";
import { expect, test } from "vitest";
import { PLAIN_LINES_MOST, PLAIN_LINE_FLASH, PLAIN_LINE_HIT, PLAIN_LINE_TRACER } from "../picture.ts";
import { SOLDIER_ALIVE, SOLDIER_OCCUPIED, UP } from "../soldier/rows.ts";
import { gunTip } from "../soldier/stand-in.ts";
import { drawnTip, EFFECTS_MOST, type EffectFeel, ShotEffects } from "./effects.ts";
import { ShotEvents } from "./events.ts";
import smgText from "../../../../content/weapons/smg.json?raw";
import feel from "./feel.json";
import type { KickFeel } from "./kick.ts";
import type { SoundFeel } from "./sound.ts";

// The shots' effects (effects.ts) on blocks built here: his own shot leaves his gun as drawn and any other's leaves
// where the server started it; the flash shows for its time and the tracer runs to where the shot stopped; a shot
// that stopped where it started shows its flash alone; and the frame's one buffer holds the aim line first, then the
// effects, dropping the oldest effect, and counting it, before it would pass the picture's most.

const HEADER = BLOCK_LAYOUT.header;
const SHOTS = BLOCK_LAYOUT.shots;
const SOLDIERS = BLOCK_LAYOUT.soldiers;
const OWN = BLOCK_LAYOUT.own;
/**
 * Round numbers, so each place below is worked out by hand: a tracer of 2 m at 100 m a second, a flash of 50 ms, a
 * hit cross of 200 ms whose strokes reach 0.5 m from its middle, and 1 m on a head.
 */
const FEEL: EffectFeel = { tracer_speed_m_per_s: 100, tracer_length_m: 2, flash_time_s: 0.05, flash_size_m: 0.5, hit_cross_time_s: 0.2, hit_cross_size_m: 0.5, head_cross_size_m: 1 };
const HIM = ((5 << 16) | 1) >>> 0;
const OTHER = ((9 << 16) | 3) >>> 0;
/** A shot's stop when a soldier's body, his head or his legs stopped it (the block's layout). */
const [BODY, HEAD, LEGS] = [4, 5, 6] as const;

type Shot = readonly [shooter: number, start: readonly [number, number, number], end: readonly [number, number, number], stop?: number, gun?: number];

/** A block of tick `tick` with these shots, and his soldier standing in row 5 at `feet`, facing +x. */
function blockOf(tick: number, shots: readonly Shot[], feet: readonly [number, number, number] = [0, 0, 0], flags = SOLDIER_OCCUPIED | SOLDIER_ALIVE): DataView {
  const view = new DataView(new ArrayBuffer(BLOCK_BYTES));
  view.setUint32(HEADER.offset + HEADER.fields.tick.offset, tick, true);
  view.setUint32(HEADER.offset + HEADER.fields.shot_count.offset, shots.length, true);
  const shot = SHOTS.fields;
  shots.forEach(([shooter, start, end, stop = 1, gun = 0], at) => {
    const place = SHOTS.offset + at * SHOTS.stride;
    view.setUint32(place + shot.shooter.offset, shooter, true);
    [shot.start_x, shot.start_y, shot.start_z].forEach((part, n) => view.setFloat32(place + part.offset, start[n] ?? 0, true));
    [shot.end_x, shot.end_y, shot.end_z].forEach((part, n) => view.setFloat32(place + part.offset, end[n] ?? 0, true));
    view.setUint8(place + shot.stop.offset, stop);
    view.setUint8(place + shot.gun.offset, gun);
  });
  const row = SOLDIERS.offset + 5 * SOLDIERS.stride;
  const field = SOLDIERS.fields;
  view.setUint32(OWN.offset + OWN.fields.soldier.offset, HIM, true);
  view.setUint32(row + field.id.offset, HIM, true);
  [field.pos_x, field.pos_y, field.pos_z].forEach((place, n) => view.setFloat32(row + place.offset, feet[n] ?? 0, true));
  view.setFloat32(row + field.facing_x.offset, 1, true);
  view.setUint8(row + field.flags.offset, flags);
  return view;
}

/** The frame's segments, six numbers each, rounded to the micrometre, and their colours. */
const segments = (effects: ShotEffects): number[][] =>
  Array.from({ length: effects.count }, (_, at) => Array.from(effects.points.subarray(at * 6, at * 6 + 6), (n) => Math.round(n * 1e6) / 1e6));
const colours = (effects: ShotEffects): number[] => Array.from(effects.colours.subarray(0, effects.count));
const NO_POINTS = new Float32Array(0);
const NO_COLOURS = new Uint8Array(0);

test("his own shot leaves his gun as drawn and another's leaves where the server started it; the flash shows its time, the tracer runs to the stop", () => {
  const events = new ShotEvents();
  events.take(blockOf(5, [[HIM, [0, 1.5, 0], [10, 1.5, 0]], [OTHER, [20, 1, 0], [20, 1, 10]]]));
  const effects = new ShotEffects(FEEL);
  const tip = Float32Array.of(0, 1.5, 1);
  // Nothing is due before its tick.
  effects.start(events, 4, 1000, HIM, tip);
  expect([effects.started, effects.ownStarted, effects.alive]).toEqual([0, 0, 0]);
  effects.start(events, 5, 1000, HIM, tip);
  expect([effects.started, effects.ownStarted, effects.alive, events.waiting]).toEqual([2, 1, 2, 0]);
  // The first frame: each tracer's first 2 m from its gun, and each flash's star through that gun. His runs from
  // the drawn tip (0, 1.5, 1) to the stop (10, 1.5, 0), the other's from the server's start.
  effects.draw(1000, NO_POINTS, NO_COLOURS, 0);
  const way = Math.hypot(10, 1);
  expect(colours(effects)).toEqual([PLAIN_LINE_TRACER, PLAIN_LINE_FLASH, PLAIN_LINE_FLASH, PLAIN_LINE_FLASH, PLAIN_LINE_TRACER, PLAIN_LINE_FLASH, PLAIN_LINE_FLASH, PLAIN_LINE_FLASH]);
  const round = (n: number): number => Math.round(Math.fround(n) * 1e6) / 1e6;
  expect(segments(effects)).toEqual([
    [0, 1.5, 1, round((10 * 2) / way), 1.5, round(1 - 2 / way)],
    [-0.5, 1.5, 1, 0.5, 1.5, 1],
    [0, 1, 1, 0, 2, 1],
    [0, 1.5, 0.5, 0, 1.5, 1.5],
    [20, 1, 0, 20, 1, 2],
    [19.5, 1, 0, 20.5, 1, 0],
    [20, 0.5, 0, 20, 1.5, 0],
    [20, 1, -0.5, 20, 1, 0.5],
  ]);
  // 60 ms on, the flashes are over and each streak has run 6 m: the other's from 6 m to 8 m of its 10.
  effects.draw(1060, NO_POINTS, NO_COLOURS, 0);
  expect(colours(effects)).toEqual([PLAIN_LINE_TRACER, PLAIN_LINE_TRACER]);
  expect(segments(effects)[1]).toEqual([20, 1, 6, 20, 1, 8]);
  // Its head stops at the shot's stop: at 90 ms the streak is its last metre.
  effects.draw(1090, NO_POINTS, NO_COLOURS, 0);
  expect(segments(effects)[1]).toEqual([20, 1, 9, 20, 1, 10]);
  // At 101 ms both tails have passed their stops: nothing is drawn, and nothing is left alive.
  effects.draw(1101, NO_POINTS, NO_COLOURS, 0);
  expect([effects.count, effects.alive, effects.shown, effects.dropped]).toEqual([0, 0, 2, 0]);
  // With no tip (he is drawn nowhere) his shot leaves where the server started it; with no soldier of his, no shot is his.
  events.take(blockOf(6, [[HIM, [3, 1, 3], [4, 1, 3]]]));
  effects.start(events, 6, 2000, HIM, null);
  effects.draw(2000, NO_POINTS, NO_COLOURS, 0);
  expect([effects.ownStarted, segments(effects)[0]]).toEqual([1, [3, 1, 3, 4, 1, 3]]);
});

test("the shots a frame begins are counted by the gun they left, whoever shot them", () => {
  const events = new ShotEvents();
  const [from, to] = [[0, 1, 0], [9, 1, 0]] as const;
  events.take(blockOf(1, [[HIM, from, to, 1, 1], [OTHER, from, to], [OTHER, from, to, 1, 1]]));
  const effects = new ShotEffects(FEEL);
  effects.start(events, 1, 0, HIM, null);
  expect([effects.started, effects.startedSecond, effects.ownStarted]).toEqual([3, 2, 1]);
  // The next frame's count is its own.
  events.take(blockOf(2, [[HIM, from, to]]));
  effects.start(events, 2, 33, HIM, null);
  expect([effects.started, effects.startedSecond, effects.ownStarted]).toEqual([1, 0, 1]);
});

test("a shot that stopped where it started (a cast with no number) shows its flash and no tracer", () => {
  const events = new ShotEvents();
  events.take(blockOf(1, [[OTHER, [2, 1, 2], [2, 1, 2]]]));
  const effects = new ShotEffects(FEEL);
  effects.start(events, 1, 0, HIM, null);
  effects.draw(0, NO_POINTS, NO_COLOURS, 0);
  expect(colours(effects)).toEqual([PLAIN_LINE_FLASH, PLAIN_LINE_FLASH, PLAIN_LINE_FLASH]);
  effects.draw(50, NO_POINTS, NO_COLOURS, 0);
  expect([effects.count, effects.alive]).toEqual([0, 0]);
});

test("the frame's one buffer: the aim line first, then the effects; the oldest effect is dropped, and counted, before the buffer passes its most", () => {
  expect(PLAIN_LINES_MOST).toBe(32);
  expect(EFFECTS_MOST).toBe(PLAIN_LINES_MOST);
  const tenShots = Array.from({ length: 10 }, (_, at): Shot => [OTHER, [at, 1, 0], [at, 1, 10]]);
  // The aim line's seven segments, as many as it ever draws, each with its own numbers and colour.
  const aimPoints = Float32Array.from({ length: 42 }, (_, n) => 100 + n);
  const aimColours = Uint8Array.of(0, 0, 0, 1, 1, 1, 2);
  const events = new ShotEvents();
  events.take(blockOf(1, tenShots));
  const effects = new ShotEffects(FEEL);
  effects.start(events, 1, 0, HIM, null);
  // Seven and ten effects of four segments each would be 47: the four oldest go, and 7 + 6 × 4 = 31 are drawn.
  effects.draw(0, aimPoints, aimColours, 7);
  expect([effects.count, effects.alive, effects.dropped]).toEqual([31, 6, 4]);
  expect(Array.from(effects.points.subarray(0, 42))).toEqual(Array.from(aimPoints));
  expect(colours(effects).slice(0, 7)).toEqual(Array.from(aimColours));
  // The effects kept are the newest, oldest first: the first starts at x = 4.
  expect(segments(effects)[7]?.slice(0, 3)).toEqual([4, 1, 0]);
  // Without the aim line the six fit: 24 segments, nothing more dropped.
  effects.draw(0, NO_POINTS, NO_COLOURS, 0);
  expect([effects.count, effects.dropped]).toEqual([24, 4]);
  // More shots in one frame than the list holds: the oldest go as they come, and each is counted.
  const many = new ShotEvents();
  many.take(blockOf(1, Array.from({ length: 40 }, (_, at): Shot => [OTHER, [at, 1, 0], [at, 1, 10]])));
  const crowded = new ShotEffects(FEEL);
  crowded.start(many, 1, 0, HIM, null);
  expect([crowded.alive, crowded.dropped, crowded.shown]).toEqual([EFFECTS_MOST, 8, 40]);
  crowded.draw(0, NO_POINTS, NO_COLOURS, 0);
  expect([crowded.count, crowded.alive, crowded.dropped]).toEqual([32, 8, 32]);
});

test("his gun's tip as the frame draws it: his blended place, the page's turn, the stand-in's tip; none while he is down", () => {
  const tip = new Float32Array(3);
  const older = blockOf(1, [], [0, 0, 0]);
  const newer = blockOf(2, [], [2, 0, 0]);
  expect(drawnTip(older, newer, 0.5, Math.PI / 4, 1.8, tip)).toBe(true);
  const want = new Float32Array(3);
  expect(gunTip(Float32Array.of(1, 0, 0, Math.PI / 4, UP), 1.8, want)).toBe(true);
  expect(Array.from(tip)).toEqual(Array.from(want));
  // No number for the turn: the server's, +x.
  expect(drawnTip(null, newer, 1, Number.NaN, 1.8, tip)).toBe(true);
  expect(gunTip(Float32Array.of(2, 0, 0, Math.PI / 2, UP), 1.8, want)).toBe(true);
  expect(Array.from(tip)).toEqual(Array.from(want));
  // Jolted back 6 cm along his way, +x: his tracer leaves the tip where the bar is drawn.
  expect(drawnTip(null, newer, 1, Number.NaN, 1.8, tip, Float32Array.of(0.06))).toBe(true);
  expect([(want[0] ?? 0) - (tip[0] ?? 0), (tip[1] ?? 0) - (want[1] ?? 0), (tip[2] ?? 0) - (want[2] ?? 0)].map((part) => Math.round(part * 1000) / 1000 + 0)).toEqual([0.06, 0, 0]);
  // Down, or no block: no tip.
  expect(drawnTip(null, blockOf(2, [], [2, 0, 0], SOLDIER_OCCUPIED), 1, 0, 1.8, tip)).toBe(false);
  expect(drawnTip(null, null, 1, 0, 1.8, tip)).toBe(false);
});

test("a shot that hit a soldier marks where it stopped with a cross for its time: across the view and upright, whichever way it ran", () => {
  const events = new ShotEvents();
  // His shot along +x into a body at x 10, and another's straight down onto one: a hit each, and a third that missed.
  events.take(blockOf(1, [[HIM, [0, 1.5, 0], [10, 1.5, 0], BODY], [OTHER, [20, 5, 0], [20, 1, 0], BODY], [OTHER, [30, 1, 0], [40, 1, 0]]]));
  const effects = new ShotEffects(FEEL);
  effects.start(events, 1, 0, HIM, null);
  expect([effects.started, effects.crosses]).toEqual([3, 2]);
  // At 60 ms the flashes are over and the tracers still run; each hit shows its two strokes, the miss none. The camera
  // is turned a quarter to the right, so the view's right is +z.
  effects.yaw = -Math.PI / 2;
  effects.draw(60, NO_POINTS, NO_COLOURS, 0);
  expect(colours(effects)).toEqual([PLAIN_LINE_TRACER, PLAIN_LINE_HIT, PLAIN_LINE_HIT, PLAIN_LINE_HIT, PLAIN_LINE_HIT, PLAIN_LINE_TRACER]);
  // Each end lies half the stroke's reach (0.5 m over the square root of 2) off the middle on both axes it leans along,
  // held as the buffer holds it.
  const s = 0.5 * Math.SQRT1_2;
  const at = (n: number): number => Math.round(Math.fround(n) * 1e6) / 1e6;
  const strokes = segments(effects).filter((_, place) => colours(effects)[place] === PLAIN_LINE_HIT);
  expect(strokes).toEqual([
    // Both lean along z, one stroke up and one down: his along +x through (10, 1.5, 0), the one straight down through
    // (20, 1, 0).
    [10, at(1.5 - s), at(-s), 10, at(1.5 + s), at(s)],
    [10, at(1.5 + s), at(-s), 10, at(1.5 - s), at(s)],
    [20, at(1 - s), at(-s), 20, at(1 + s), at(s)],
    [20, at(1 + s), at(-s), 20, at(1 - s), at(s)],
  ]);
  // Turned back, they lean along x, the way his shot ran.
  effects.yaw = 0;
  effects.draw(60, NO_POINTS, NO_COLOURS, 0);
  expect(segments(effects)[1]).toEqual([at(10 - s), at(1.5 - s), 0, at(10 + s), at(1.5 + s), 0]);
  // At 200 ms the crosses are over: only what is left of the miss's streak, then nothing alive.
  effects.draw(200, NO_POINTS, NO_COLOURS, 0);
  expect(colours(effects)).toEqual([]);
  expect(effects.alive).toBe(0);
});

test("the cross on a head is bigger than on a body or on legs, keeps its size when an older effect leaves, and is counted", () => {
  const events = new ShotEvents();
  // A miss 1 m long, over by 60 ms, then a hit on each part, all along +x at a height of its own.
  events.take(blockOf(1, [[OTHER, [0, 9, 0], [1, 9, 0]], [HIM, [0, 1, 0], [10, 1, 0], BODY], [HIM, [0, 2, 0], [10, 2, 0], HEAD], [HIM, [0, 3, 0], [10, 3, 0], LEGS]]));
  const effects = new ShotEffects(FEEL);
  effects.start(events, 1, 0, HIM, null);
  expect([effects.crosses, effects.headCrosses]).toEqual([3, 1]);
  effects.draw(60, NO_POINTS, NO_COLOURS, 0);
  expect(effects.alive).toBe(3);
  // Half of each stroke, with the height of its middle.
  const strokes = segments(effects).filter((_, place) => colours(effects)[place] === PLAIN_LINE_HIT);
  const sizes = strokes.map(([ax = 0, ay = 0, , bx = 0, by = 0]) => [Math.round((ay + by) / 2), Math.round((Math.hypot(bx - ax, by - ay) / 2) * 1000) / 1000]);
  expect(sizes).toEqual([[1, 0.5], [1, 0.5], [2, 1], [2, 1], [3, 0.5], [3, 0.5]]);
  // The committed sizes: a head's clearly bigger.
  expect(feel.head_cross_size_m).toBeGreaterThan(1.5 * feel.hit_cross_size_m);
});

/** `block` with a soldier `id` at `feet` in his row, up unless `flags` say otherwise, and every shot in it on him. */
function withBody(block: DataView, id: number, feet: readonly [number, number, number], flags = SOLDIER_OCCUPIED | SOLDIER_ALIVE): DataView {
  const row = SOLDIERS.offset + (id >>> 16) * SOLDIERS.stride;
  const field = SOLDIERS.fields;
  block.setUint32(row + field.id.offset, id, true);
  [field.pos_x, field.pos_y, field.pos_z].forEach((place, n) => block.setFloat32(row + place.offset, feet[n] ?? 0, true));
  block.setFloat32(row + field.facing_x.offset, 1, true);
  block.setUint8(row + field.flags.offset, flags);
  for (let at = 0; at < SHOTS.rows; at += 1) block.setUint32(SHOTS.offset + at * SHOTS.stride + SHOTS.fields.hit.offset, id, true);
  return block;
}

test("a hit's cross goes along with the body it is on as the frame draws it, and stays where it was once that body falls or another has its row", () => {
  const later = ((9 << 16) | 4) >>> 0;
  /** The cross's middle: between its first stroke's two ends. */
  const middle = (effects: ShotEffects): number[] => {
    const stroke = segments(effects)[colours(effects).indexOf(PLAIN_LINE_HIT)] ?? [];
    return [0, 1, 2].map((n) => Math.round(((stroke[n] ?? Number.NaN) + (stroke[n + 3] ?? Number.NaN)) * 5000) / 10_000);
  };
  // A walker at x 10 walks along z, 0.2 m a tick. A shot of tick 2 stops on its near side, 0.25 m before its middle and
  // 1.5 m up. Another misses, and one hits nobody the block has standing: those two go nowhere.
  const hit: Shot = [HIM, [0, 1.5, 0], [9.75, 1.5, 0.2], BODY];
  const one = withBody(blockOf(1, []), OTHER, [10, 0, 0]);
  const two = withBody(blockOf(2, [hit]), OTHER, [10, 0, 0.2]);
  const three = withBody(blockOf(3, []), OTHER, [10, 0, 0.4]);
  const begun = (block: DataView): ShotEffects => {
    const events = new ShotEvents();
    events.take(block);
    const effects = new ShotEffects(FEEL);
    effects.start(events, 2, 0, HIM, null);
    return effects;
  };
  const at = (effects: ShotEffects, older: DataView, newer: DataView, share: number): number[] => {
    effects.ride(older, newer, share);
    effects.draw(60, NO_POINTS, NO_COLOURS, 0);
    return middle(effects);
  };
  // A quarter of the way from tick 1 to tick 2 the walker is drawn at z 0.05, and the cross with it; then on.
  const riding = begun(two);
  expect([at(riding, one, two, 0.25), at(riding, two, three, 0.5)]).toEqual([[9.75, 1.5, 0.05], [9.75, 1.5, 0.3]]);
  // It falls: the cross stays where it was last, though the same soldier were to stand again within its time.
  const fallen = withBody(blockOf(4, []), OTHER, [10, 0, 0.6], SOLDIER_OCCUPIED);
  expect([at(riding, three, fallen, 1), at(riding, two, three, 1)]).toEqual([[9.75, 1.5, 0.3], [9.75, 1.5, 0.3]]);
  // Another generation in its row is another soldier.
  const taken = begun(two);
  expect([at(taken, one, two, 1), at(taken, two, withBody(blockOf(3, []), later, [20, 0, 5]), 1)]).toEqual([[9.75, 1.5, 0.2], [9.75, 1.5, 0.2]]);
  // A shot whose block has the soldier it hit down (it felled him) keeps its place from the start.
  const felled = begun(withBody(blockOf(2, [hit]), OTHER, [10, 0, 0.2], SOLDIER_OCCUPIED));
  expect([felled.crosses, at(felled, two, three, 1)]).toEqual([1, [9.75, 1.5, 0.2]]);
  // With an older effect gone from the list, the cross keeps its own body and spot: the first shot, a miss 1 m long, is
  // over by 60 ms.
  const moved = begun(withBody(blockOf(2, [[OTHER, [30, 1, 0], [31, 1, 0]], hit]), OTHER, [10, 0, 0.2]));
  expect([at(moved, one, two, 1), moved.alive, at(moved, two, three, 1)]).toEqual([[9.75, 1.5, 0.2], 1, [9.75, 1.5, 0.4]]);
});

test("held fire at a dummy at his gun's rate, with the aim line, the tracers, the flashes and the crosses, fits the buffer: none dropped", () => {
  // His SMG fires at its table's interval (content/weapons/smg.json: 0.072 s); the page draws at 60 frames a second;
  // each shot hits the dummy 12 m off and shows its tracer, its flash and its cross with feel.json's own numbers. The
  // aim line draws its most, seven segments, every frame.
  const smg = JSON.parse(smgText) as { fire_interval_s: number };
  expect(smg.fire_interval_s).toBe(0.072);
  const effects = new ShotEffects(feel);
  const events = new ShotEvents();
  const aimPoints = new Float32Array(42);
  const aimColours = new Uint8Array(7);
  let most = 0;
  let tick = 0;
  for (let frame = 0; frame < 120; frame += 1) {
    const timeMs = (frame * 1000) / 60;
    // A shot in each tick its interval comes due: tick by tick at 30 a second, one block a tick.
    while ((tick * 1000) / 30 <= timeMs) {
      const fires = Math.floor((tick * 1000) / 30 / (smg.fire_interval_s * 1000)) !== Math.floor(((tick - 1) * 1000) / 30 / (smg.fire_interval_s * 1000));
      events.take(blockOf(tick, fires ? [[HIM, [0, 1.36, 0], [12, 1.36, 0], BODY]] : []));
      tick += 1;
    }
    effects.start(events, tick - 1, timeMs, HIM, null);
    effects.draw(timeMs, aimPoints, aimColours, 7);
    most = Math.max(most, effects.count);
  }
  expect(effects.crosses).toBeGreaterThan(20);
  expect([effects.dropped, events.dropped, events.stale]).toEqual([0, 0, 0]);
  expect(most).toBeLessThanOrEqual(PLAIN_LINES_MOST);
});

test("feel.json holds the effects' seven numbers, the sound's five, its rifle's four and its click's six, the kick's six and the health bar's four, each a positive number", () => {
  // Typed as each reader takes it: a number missing or misnamed does not compile (the bar's: render/health-bars.test.ts).
  const effects: EffectFeel = feel;
  const sound: SoundFeel = feel;
  const kick: KickFeel = feel;
  // The old game's own kick (`fireOnce`, legacy/shamble-game.js:1481 and :2839) without its fixed 1.85 degrees.
  expect([kick.kick_per_unit_deg, kick.kick_most_deg, kick.kick_fall_deg_per_s, kick.kick_at_lens_deg]).toEqual([0.68, 7, 15, 52]);
  expect([kick.jolt_back_m, kick.jolt_time_s]).toEqual([0.06, 0.08]);
  expect([effects.tracer_speed_m_per_s, effects.flash_time_s, sound.sound_peak, sound.sound_voices_most]).toEqual([250, 0.05, 0.25, 3]);
  expect([sound.rifle_length_s, sound.rifle_decay_s, sound.rifle_smoothing, sound.rifle_peak]).toEqual([0.3, 0.06, 0.9, 0.4]);
  expect([effects.hit_cross_time_s, effects.hit_cross_size_m, effects.head_cross_size_m]).toEqual([0.2, 0.15, 0.25]);
  expect(Object.keys(feel).sort()).toEqual([
    "click_decay_s",
    "click_length_s",
    "click_peak",
    "click_rate_began",
    "click_rate_ended",
    "click_rate_hit",
    "flash_size_m",
    "flash_time_s",
    "head_cross_size_m",
    "health_bar_above_m",
    "health_bar_edge_m",
    "health_bar_height_m",
    "health_bar_width_m",
    "hit_cross_size_m",
    "hit_cross_time_s",
    "jolt_back_m",
    "jolt_time_s",
    "kick_at_lens_deg",
    "kick_fall_deg_per_s",
    "kick_most_deg",
    "kick_per_unit_deg",
    "rifle_decay_s",
    "rifle_length_s",
    "rifle_peak",
    "rifle_smoothing",
    "sound_decay_s",
    "sound_length_s",
    "sound_peak",
    "sound_smoothing",
    "sound_voices_most",
    "tracer_length_m",
    "tracer_speed_m_per_s",
  ]);
  expect(Object.values(feel).every((value) => typeof value === "number" && value > 0)).toBe(true);
});
