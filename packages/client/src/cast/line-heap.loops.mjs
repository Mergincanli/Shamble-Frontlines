// The loops line-heap.test.mjs reads (change-set 4d, the aim line): no test itself, a plain Node script the test
// starts as a child process with the engine's inlining off, so that every call in the page's own modules is a real
// call. Each loop calls `AimLine.update` with one kind of frame held steady, checks every call's frame, and is read
// window by window with V8's sampling heap profiler. A window gives four numbers, all from its one profile: the
// reading (every byte left at or below this script's `run`, the function that makes the window's calls), the whole
// (every byte in the profile), the rest (the whole less the reading: what starting and stopping the profiler
// leaves) and the stray (bytes outside `run` that have a file of the page on their stack: there must be none).
// They go out as one line of JSON. It judges nothing: the band and the verdict are the test's.
import { readFileSync } from "node:fs";
import inspector from "node:inspector";
import { BLOCK_BYTES, BLOCK_LAYOUT } from "@shamble/types";
import { readMap, readMovement } from "../app/content.ts";
import { ViewKick } from "../shot/kick.ts";
import { OWN_AIM_HELD, SOLDIER_ALIVE, SOLDIER_OCCUPIED } from "../soldier/rows.ts";
import { AT_REST } from "../soldier/stand-in.ts";
import { AIM_GROUND, FACT_STOP, STOP_FLOOR, STOP_REACH, aimPoint, castBodiesOf, shotPath, shotPathOf } from "./cast.ts";
import { AimLine, RED } from "./line.ts";
import { buildCastWorld } from "./world.ts";

/** The one flag the readings stand on. Without it the engine builds calls into their callers as it sees fit, and a float handed across such a call leaves nothing to read. */
const STRICT = "--no-turbo-inlining";
if (!process.execArgv.includes(STRICT)) {
  console.error(`line-heap.loops.mjs reads nothing without ${STRICT}: start it as line-heap.test.mjs does`);
  process.exit(2);
}

/** A window's calls, the windows read of each loop, and the windows run unread before them. */
const CALLS = 20_000;
const WINDOWS = 9;
const UNREAD = 2;
/** The profiler samples one byte in this many, and keeps what a collection has freed. */
const SAMPLE_EVERY = 64;

const content = (path) => JSON.parse(readFileSync(new URL(`../../../../content/${path}`, import.meta.url), "utf8"));
const map = readMap(content("maps/test-scene.json"));
const movement = readMovement(content("movement/soldier.json"));
if (!map.ok || !movement.ok) throw new Error("the page does not read the game's own content");
const world = buildCastWorld(map.value);
const { gun_height_m: GUN, aim_dead_zone_m: CLOSE, body_height_m: BODY } = movement.value;
if (world === null || world.count !== 29 || GUN !== 1.36 || CLOSE !== 0.3 || BODY !== 1.8) throw new Error("the loops' places stand on the test scene's 29 shapes, a gun at 1.36 m, a close aim of 0.3 m and a body of 1.8 m");
/** The hit cylinder, as the page hands it to the line (app/content.ts): a radius of 0.3 m, 1.8 m tall. */
const HIT = [movement.value.hit_cylinder_radius_m, movement.value.hit_cylinder_height_m, movement.value.level_shot_height_grace_m];
if (HIT[0] !== 0.3 || HIT[1] !== 1.8) throw new Error("the body loop's rays come down inside a cylinder 0.3 m wide and 1.8 m tall");

const SOLDIERS = BLOCK_LAYOUT.soldiers;
const FIELD = SOLDIERS.fields;
const OWN = BLOCK_LAYOUT.own;
const SLOT = 5;
/** No body, as the line casts among today. */
const NO_BODIES = castBodiesOf(0);
/** A block with the page's own soldier at `feet`, facing +x; `aim` is the aim the server holds for him, in centimetres (none when left out). */
function blockOf(feet, flags, aim) {
  const view = new DataView(new ArrayBuffer(BLOCK_BYTES));
  const start = SOLDIERS.offset + SLOT * SOLDIERS.stride;
  const id = ((SLOT << 16) | 1) >>> 0;
  view.setUint32(OWN.offset + OWN.fields.soldier.offset, id, true);
  view.setUint32(start + FIELD.id.offset, id, true);
  view.setFloat32(start + FIELD.pos_x.offset, feet[0], true);
  view.setFloat32(start + FIELD.pos_y.offset, feet[1], true);
  view.setFloat32(start + FIELD.pos_z.offset, feet[2], true);
  view.setFloat32(start + FIELD.facing_x.offset, 1, true);
  view.setFloat32(start + FIELD.facing_z.offset, 0, true);
  view.setUint8(start + FIELD.flags.offset, flags);
  if (aim !== undefined) {
    view.setUint8(OWN.offset + OWN.fields.own_flags.offset, OWN_AIM_HELD);
    view.setFloat32(OWN.offset + OWN.fields.aim_x.offset, Math.fround(aim[0] / 100), true);
    view.setFloat32(OWN.offset + OWN.fields.aim_y.offset, Math.fround(aim[1] / 100), true);
    view.setFloat32(OWN.offset + OWN.fields.aim_z.offset, Math.fround(aim[2] / 100), true);
  }
  return view;
}

/** A loop's rays: one a call, in turn, so the ray moves within the loop's kind of frame. */
const RAYS = 256;
/**
 * The length of every ray's direction. The engine keeps a float that is a small whole number without a new object,
 * so a direction of length 1 straight down would hide the cast's reach (400) and the distance to the floor (15)
 * from the readings; with this length neither is whole.
 */
const PACE = 0.83;
/** Cursor rays straight down onto a grid of spots between two corners of the floor. */
const grid = (x0, x1, z0, z1) =>
  Array.from({ length: RAYS }, (_, at) => Float32Array.of(x0 + ((x1 - x0) * (at % 16)) / 15, 15, z0 + ((z1 - z0) * (at >> 4)) / 15, 0, -PACE, 0));
/** Rays down onto a circle around a soldier west of the thin wall: most of it open floor, a part of it behind the wall. */
const circle = Array.from({ length: RAYS }, (_, at) => {
  const angle = (at / RAYS) * 2 * Math.PI;
  return Float32Array.of(26 + 5.2 * Math.cos(angle), 15, 7 + 5.2 * Math.sin(angle), 0, -PACE, 0);
});
/** Rays that aim at nothing: straight up. */
const upward = grid(20, 32, 2, 12).map((ray) => Float32Array.of(ray[0], 1, ray[2], 0, PACE, 0));
/** The turn of a soldier who faces +x, as his blocks have him. */
const QUARTER = Math.atan2(1, 0);
const STANDS = SOLDIER_OCCUPIED | SOLDIER_ALIVE;

/** A frame whose shot stops short: seven segments, the fourth one red. */
const short = (line) => line.count === 7 && line.colours[3] === RED;
const open = (line) => line.count === 2 || short(line);

/** Another soldier standing in row `slot` of `block`, his feet at `at` (the dummy and the hit). */
function standing(block, slot, at) {
  const start = SOLDIERS.offset + slot * SOLDIERS.stride;
  block.setUint32(start + FIELD.id.offset, ((slot << 16) | 1) >>> 0, true);
  block.setFloat32(start + FIELD.pos_x.offset, at[0], true);
  block.setFloat32(start + FIELD.pos_y.offset, at[1], true);
  block.setFloat32(start + FIELD.pos_z.offset, at[2], true);
  block.setUint8(start + FIELD.flags.offset, STANDS);
  return block;
}

/**
 * A loop: a soldier half-way between two ticks, at `feet` in the older and a step on in the newer (0.1 m along x,
 * 0.06 m along z, so that where he is drawn is a whole number on neither), one ray a call, and `frame`, what every
 * call's frame must be; with `dummy`, another soldier walks past there from block to block, and the line meets bodies; with
 * `kick`, every fifth call is a shot of his (shot/kick.ts) and the line starts at his jolted gun. A step
 * makes the frame and counts it: every call, the frames that were not of the kind, and the short ones. Nothing in a
 * step leaves an object, but what `plant` plants.
 */
function loopOf(role, name, { feet, rays, aiming = true, flags = STANDS, aim, dummy, kick = null }, frame, plant = null) {
  const line = new AimLine(world, GUN, CLOSE, BODY, undefined, HIT);
  const jolt = kick === null ? AT_REST : kick.jolt;
  const older = blockOf(feet, flags, aim);
  const newer = blockOf([feet[0] + 0.1, feet[1], feet[2] + 0.06], flags, aim);
  if (dummy !== undefined) {
    // A walker: a step on in the newer block, so that where it is drawn is a whole number on neither axis.
    standing(older, SLOT + 1, [dummy[0] - 0.05, dummy[1], dummy[2] - 0.03]);
    standing(newer, SLOT + 1, [dummy[0] + 0.05, dummy[1], dummy[2] + 0.03]);
  }
  const tally = new Uint32Array(3);
  const step = (n) => {
    if (kick !== null) kick.advance(TIMES[n & (RAYS - 1)], n % 5 === 0 ? 1 : 0, 0);
    line.update(older, newer, 0.5, rays[n & (RAYS - 1)], aiming, true, n, jolt);
    tally[0] += 1;
    if (!frame(line)) tally[1] += 1;
    if (short(line)) tally[2] += 1;
    if (plant !== null) plant(n);
  };
  return { role, name, step, tally };
}

/**
 * The loop of a soldier who stands at `feet` with the cursor by his feet, inside his close aim, the frame he rests
 * in. The server holds the aim the page holds (the rays all come down in one centimetre, and the blocks hold the
 * aim the copy gives for them), and the page has turned him at no post the server has yet to run: so every call
 * takes the newer block's facing (line.ts, the keep). The newer block is one of two that differ in his facing
 * alone, in turn by the call's number, and a call's frame is that block's turn and a line along it; a call that
 * kept the page's own facing is a wrong frame.
 */
function resting(name, feet) {
  const line = new AimLine(world, GUN, CLOSE, BODY);
  const rays = grid(feet[0] + 0.049, feet[0] + 0.051, feet[2] + 0.029, feet[2] + 0.031);
  const aim = new Int32Array(3);
  if (aimPoint(world, NO_BODIES, rays[0], aim) !== AIM_GROUND) throw new Error("the resting loop's rays come down on the floor by his feet");
  const start = SOLDIERS.offset + SLOT * SOLDIERS.stride;
  const facings = [Float32Array.of(0.6, 0.8), Float32Array.of(0.8, -0.6)];
  const blocks = facings.map((facing) => {
    const block = blockOf(feet, STANDS, [aim[0], aim[1], aim[2]]);
    block.setFloat32(start + FIELD.facing_x.offset, facing[0], true);
    block.setFloat32(start + FIELD.facing_z.offset, facing[1], true);
    return block;
  });
  const turns = Float64Array.from(facings, (facing) => Math.atan2(facing[0], facing[1]));
  const tally = new Uint32Array(3);
  const step = (n) => {
    const block = blocks[n & 1];
    line.update(block, block, 0.5, rays[n & (RAYS - 1)], true, true, n);
    tally[0] += 1;
    if (!(line.turn === turns[n & 1] && line.count > 0)) tally[1] += 1;
    if (short(line)) tally[2] += 1;
  };
  return { role: "subject", name, step, tally };
}

/** The control: the same harness around a call that does nothing. */
function idle() {
  const tally = new Uint32Array(3);
  const nothing = (ray) => ray;
  const step = (n) => {
    nothing(circle[n & (RAYS - 1)]);
    tally[0] += 1;
  };
  return { role: "idle", name: "idle: the harness around a call that does nothing", step, tally };
}

/** What the two planted controls leave: A's last array, and B's number in an array that also holds an object, so the engine cannot keep it as a bare float. */
let kept = null;
const boxed = [{}, 0];
/** The frames' times, at 60 a second, each a number already on the heap (beside an object), as the browser hands one over. */
const TIMES = [{}, ...Array.from({ length: RAYS }, (_, at) => at * 16.7 + 0.35)].slice(1);
const feel = JSON.parse(readFileSync(new URL("../shot/feel.json", import.meta.url), "utf8"));
const KICK = new ViewKick(feel);
KICK.strengths[0] = 5;
const HIM = { feet: [26, 0, 7], rays: circle };
const LOOPS = [
  idle(),
  loopOf("subject", "the mixed circle: open floor, and behind the thin wall the shot that stops short", HIM, open),
  loopOf("subject", "short at the thin wall: the dot, the red part and its mark, the upright mark", { feet: [26, 0, 7], rays: grid(30.6, 32, 5, 9) }, short),
  loopOf("subject", "short at the steep platform's side", { feet: [50.5, 0, 12], rays: grid(46, 48, 11, 13) }, short),
  loopOf("subject", "the floor beyond the window: the line and the upright mark", { feet: [66, 0, 16], rays: grid(65.8, 66.2, 8, 10) }, (line) => line.count === 2),
  loopOf("subject", "a point on a ramp, a roof's slope: the line alone", { feet: [-9, 0, 0], rays: grid(-9.4, -8.6, -5.2, -4) }, (line) => line.count === 1),
  loopOf("subject", "a wall's top: the line alone", { feet: [-4.5, 0, 0], rays: grid(-5.5, -3.5, 3.05, 3.4) }, (line) => line.count === 1),
  loopOf("subject", "no aim yet, down an open lane: the shot stopped by its reach", { feet: [10, 0, 16], rays: upward }, (line) => line.count === 2 && line.points[3] > 400 && line.turn === QUARTER),
  loopOf("subject", "an aim inside the close aim: the facing he keeps", { feet: [26, 0, 7], rays: grid(25.95, 26.15, 6.9, 7.1) }, (line) => line.count === 2 && line.turn === QUARTER && line.points[3] === 30),
  resting("at rest, the cursor by his feet and the server caught up: the server's facing, taken every call", [10.03, 0, 16.07]),
  loopOf("subject", "a ray that aims at nothing: the aim he holds, in the air, and beyond it the shot stopped by the floor", { feet: [26, 0, 7], rays: upward, aim: [2800, 50, 700] }, (line) => line.count === 2 && line.points[3] === 28 && line.points[4] === 0.5),
  loopOf("subject", "he is down: nothing turned or drawn", { feet: [26, 0, 7], rays: circle, flags: SOLDIER_OCCUPIED }, (line) => line.count === 0 && Number.isNaN(line.turn)),
  loopOf("subject", "not aiming: his turn alone", { feet: [26, 0, 7], rays: circle, aiming: false }, (line) => line.count === 0 && !Number.isNaN(line.turn)),
  // The dummy and the hit: a dummy 4 m east of him down the open lane, the cursor on its top. The aim lies on its body,
  // the shot meets its round first and the line ends there, on what it aims at: the line and the upright mark.
  loopOf("subject", "a walker under the cursor: the aim on its body as drawn, the line ends on it", { feet: [10, 0, 16], rays: grid(14.07, 14.13, 16.02, 16.08), dummy: [14.1, 0, 16.05] }, (line) => line.count === 2 && line.points[3] < 14.1 - 0.29),
  // The gun tuning panel: held fire, the view kicked and the drawn gun jolted, both on their way back in most calls.
  loopOf("subject", "a shot every fifth call: the kick and the jolt, and the line from the jolted gun", { ...HIM, rays: grid(24, 25, 6, 8), kick: KICK }, (line) => line.count === 2 && KICK.jolt[0] > 0),
  loopOf("planted-a", "planted A: the mixed circle, and a 64-byte array a call", HIM, open, () => {
    kept = new Uint8Array(64);
  }),
  loopOf("planted-b", "planted B: the mixed circle, and one number a call that must be boxed", HIM, open, (n) => {
    boxed[1] = n * 0.5 + 0.25;
  }),
];

// The two stops no segment shows, read once from the shot's own path, from where each loop's soldier is drawn:
// down the open lane the shot ends at its reach, and past the aim held in the air it ends on the floor.
const path = shotPathOf();
const stopOf = (feet, ax, ay, az) => (shotPath(world, NO_BODIES, GUN, CLOSE, Float32Array.of(feet[0], feet[1], feet[2]), Float32Array.of(1, 0), ax, ay, az, 400, path) ? path.facts[FACT_STOP] : -1);
const stops = { reach: stopOf([10.05, 0, 16.03], -32768, 0, 0) === STOP_REACH, floor: stopOf([26.05, 0, 7.03], 2800, 50, 700) === STOP_FLOOR };

const session = new inspector.Session();
session.connect();
/** One command of the profiler, answered before it returns: the session is this process's own. */
function post(method, params) {
  let answer = null;
  session.post(method, params, (error, result) => {
    if (error) throw error;
    answer = result;
  });
  if (answer === null) throw new Error(`${method} did not answer at once`);
  return answer;
}
/** A window's calls. Every byte a profile holds at or below a frame of this function is what the calls left. */
function run(step) {
  for (let n = 0; n < CALLS; n += 1) step(n);
}
/** This script's own address, as a profile names it: `run` is found by its name and this. */
const SELF = import.meta.url;
/** A frame as a reader is told it: its function, file and line. */
const placeOf = ({ functionName, url, lineNumber }) => `${functionName === "" ? "(no name)" : functionName} ${url.slice(url.lastIndexOf("/") + 1)}:${lineNumber + 1}`;
const tell = (to, place, bytes) => to.set(place, (to.get(place) ?? 0) + bytes);
/** Every byte from `node` down; and with `by`, each function's own share added under its place. */
function sizeOf(node, by) {
  if (by !== null && node.selfSize > 0) tell(by, placeOf(node.callFrame), node.selfSize);
  let size = node.selfSize;
  for (const child of node.children) size += sizeOf(child, by);
  return size;
}
/**
 * One profile from `node` down, split at `run`. Into `sums` go the bytes at or below a frame of `run` (the
 * reading; `by` gets their functions), the bytes of every other node (the rest), and of those the bytes that have
 * a file of the page on their stack (the stray; `strays` gets where). `page` is the first frame met on the way
 * down whose address is a file other than this script, or null.
 */
function split(node, sums, by, strays, page) {
  const { functionName, url } = node.callFrame;
  if (functionName === "run" && url === SELF) {
    sums[0] += sizeOf(node, by);
    return;
  }
  const under = page ?? (url.startsWith("file:") && url !== SELF ? placeOf(node.callFrame) : null);
  sums[1] += node.selfSize;
  if (under !== null && node.selfSize > 0) {
    sums[2] += node.selfSize;
    tell(strays, `${placeOf(node.callFrame)}, under ${under}`, node.selfSize);
  }
  for (const child of node.children) split(child, sums, by, strays, under);
}
/** One window of a loop, collected since or not: its reading, its whole, its rest and its stray, and the functions under `run` that left the most. */
function read(step, strays) {
  post("HeapProfiler.startSampling", { samplingInterval: SAMPLE_EVERY, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
  run(step);
  const { head } = post("HeapProfiler.stopSampling").profile;
  const sums = [0, 0, 0];
  const by = new Map();
  split(head, sums, by, strays, null);
  const whole = sizeOf(head, null);
  if (whole !== sums[0] + sums[1]) throw new Error(`a window's whole, ${whole}, is not its reading, ${sums[0]}, and its rest, ${sums[1]}`);
  return { reading: sums[0], whole, rest: sums[1], stray: sums[2], by: [...by].sort((a, b) => b[1] - a[1]).slice(0, 6) };
}

post("HeapProfiler.enable");
const started = performance.now();
// The profiler's own first buffers go into one window that is thrown away; then the functions are run warm on the
// mixed circle, unread.
read(LOOPS[0].step, new Map());
for (let window = 0; window < 3; window += 1) run(LOOPS[1].step);
const loops = [];
for (const loop of LOOPS) {
  const before = performance.now();
  for (let window = 0; window < UNREAD; window += 1) run(loop.step);
  loop.tally.fill(0);
  const strays = new Map();
  const windows = [];
  for (let window = 0; window < WINDOWS; window += 1) windows.push(read(loop.step, strays));
  loops.push({
    role: loop.role,
    name: loop.name,
    // The readings the mark is taken on, and beside them each window's whole, rest and stray.
    bytes: windows.map((window) => window.reading),
    whole: windows.map((window) => window.whole),
    rest: windows.map((window) => window.rest),
    stray: windows.map((window) => window.stray),
    calls: loop.tally[0],
    wrong: loop.tally[1],
    short: loop.tally[2],
    // For a reader, never for the verdict: window by window the functions under `run` that left the most, and
    // over the loop's windows where the stray bytes were left.
    by: windows.map((window) => window.by),
    strays: [...strays].sort((a, b) => b[1] - a[1]).slice(0, 6),
    ms: Math.round(performance.now() - before),
  });
}
console.log(
  JSON.stringify({
    node: process.version,
    v8: process.versions.v8,
    flags: process.execArgv,
    calls: CALLS,
    windows: WINDOWS,
    stops,
    kicked: KICK.widen > 0,
    planted: { a: kept === null ? 0 : kept.length, b: typeof boxed[1] === "number" && boxed[1] !== 0 },
    ms: Math.round(performance.now() - started),
    loops,
  }),
);
