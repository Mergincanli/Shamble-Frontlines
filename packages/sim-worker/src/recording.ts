// A recorded match, read on the JavaScript side, and the replay of one through the bindings' own calls. The tests use
// it (the boundary tests in Node, the browser's replay spec), and a development build's Worker imports it through
// replay-host.ts, for the paced replay; the page never imports it, and a production build holds none of it (the
// build's check of the built files looks for its first refusal's words). The format is
// `crates/devtools/src/recording.rs`'s, version 2 (version 1 had no mode, and is refused by name), and this reader
// makes the same checks in the same order: a count is judged against the bytes that are there before anything is
// read by it.

import { LOCAL_MAP } from "./local-map.ts";
import { MODE_LOCAL, MODE_LOCAL_TARGETS } from "./messages.ts";

/**
 * The modes a recording may name, as `recording.rs`'s `MODES`, alone and with the map's targets (the dummy and the
 * hit): the replay makes its match in the one it names.
 */
export const RECORDING_MODES: readonly number[] = [MODE_LOCAL, MODE_LOCAL_TARGETS];

/** The map a local match is played on (local-map.ts), named here too for the tests that read a recording. */
export { LOCAL_MAP };

export const STEP_BYTES = 68;
export const MAX_STEPS = 108_000;
const MAX_MAP_ID_BYTES = 64;
const MAGIC = "SHMBLREC";
const TEST_SEED_MARK = "TESTSEED";

export interface RecordedStep {
  readonly hostMs: number;
  readonly post: number;
  readonly held: number;
  readonly presses: readonly [number, number, number, number];
  readonly movement: number;
  readonly ray: readonly number[];
  readonly viewTick: number;
  readonly viewFraction: number;
}

export interface Recorded {
  readonly seed: Uint8Array;
  readonly startTick: number;
  readonly firstSequence: number;
  readonly tickRate: number;
  readonly contentHash: Uint8Array;
  /** The local match's mode: one of `RECORDING_MODES`. */
  readonly mode: number;
  readonly mapId: string;
  readonly steps: readonly RecordedStep[];
}

export interface TickHashes {
  readonly tick: number;
  readonly shared: bigint;
  readonly whole: bigint;
}

/** The bindings' calls a replay makes: the players' `Sim` has exactly these. */
export interface Replayable {
  rebase(nowMs: number): number;
  input(
    post: number,
    held: number,
    p0: number,
    p1: number,
    p2: number,
    p3: number,
    move: number,
    ox: number,
    oy: number,
    oz: number,
    dx: number,
    dy: number,
    dz: number,
  ): void;
  step(nowMs: number): number;
  shared_hash(): bigint;
}

const ascii = (bytes: Uint8Array): string => String.fromCharCode(...bytes);

/** Reads a recording from any bytes; what is no recording of this version is refused in plain words. */
export function readRecording(bytes: Uint8Array, tickHz: number): Recorded {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const fixed = 8 + 2 + 32 + 4 + 2 + 2 + 32 + 1 + 1;
  const cut = (): Error => new Error("the bytes end inside the recording's header");
  if (bytes.length < 8) throw cut();
  if (ascii(bytes.subarray(0, 8)) !== MAGIC) throw new Error("the bytes do not start with SHMBLREC: this is no recording");
  if (bytes.length < 10) throw cut();
  const version = view.getUint16(8, true);
  if (version !== 2) throw new Error(`the recording has format version ${version}; this build reads version 2 only`);
  if (bytes.length < fixed) throw cut();
  const seed = bytes.slice(10, 42);
  const tickRate = view.getUint16(48, true);
  const mode = view.getUint8(fixed - 2);
  const idLength = view.getUint8(fixed - 1);
  if (idLength > MAX_MAP_ID_BYTES) throw new Error(`the map's id is ${idLength} bytes long; the most is ${MAX_MAP_ID_BYTES}`);
  const stepsAt = fixed + idLength + 4;
  if (bytes.length < fixed + idLength) throw cut();
  let mapId: string;
  try {
    mapId = new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(fixed, fixed + idLength));
  } catch {
    throw new Error("the map's id is not UTF-8 text");
  }
  if (bytes.length < stepsAt) throw cut();
  const count = view.getUint32(stepsAt - 4, true);
  if (count > MAX_STEPS) throw new Error(`the recording has ${count} steps; the most is ${MAX_STEPS}`);
  const found = bytes.length - stepsAt;
  if (found !== count * STEP_BYTES) throw new Error(`after the header ${count * STEP_BYTES} bytes of steps should follow, and ${found} do`);
  if (ascii(seed.subarray(0, 8)) !== TEST_SEED_MARK) {
    throw new Error("the seed does not start with TESTSEED: a recording holds a public test seed and never a match's own");
  }
  if (tickRate !== tickHz) throw new Error(`the recording was made at ${tickRate} ticks a second; this build runs at ${tickHz}`);
  if (!RECORDING_MODES.includes(mode)) throw new Error(`the recording names mode ${mode}; this build plays the modes [${RECORDING_MODES.join(", ")}] only`);
  const steps: RecordedStep[] = [];
  let before = Number.NEGATIVE_INFINITY;
  for (let index = 0; index < count; index += 1) {
    const at = stepsAt + index * STEP_BYTES;
    const word = (number: number): number => view.getUint32(at + 8 + 4 * number, true);
    const hostMs = view.getFloat64(at, true);
    if (!Number.isFinite(hostMs) || hostMs < before) {
      throw new Error(`step ${index}: the host's time is not a finite number or lies before the step before`);
    }
    before = hostMs;
    const step: RecordedStep = {
      hostMs,
      post: word(0),
      held: word(1),
      presses: [word(2), word(3), word(4), word(5)],
      movement: word(6),
      ray: [word(7), word(8), word(9), word(10), word(11), word(12)],
      viewTick: word(13),
      viewFraction: word(14),
    };
    for (const [field, value] of [["the held buttons", step.held], ["the move", step.movement], ["the view time's fraction", step.viewFraction]] as const) {
      if (value > 0xffff) throw new Error(`step ${index}: ${field} has a bit set that the format keeps at zero`);
    }
    steps.push(step);
  }
  return {
    seed,
    startTick: view.getUint32(42, true),
    firstSequence: view.getUint16(46, true),
    tickRate,
    contentHash: bytes.slice(50, 82),
    mode,
    mapId,
    steps,
  };
}

/** Reads a hashes file: the SHA-256 (hex) of the recording it belongs to, and its lines. */
export function readHashes(text: string): { readonly recordingSha256: string; readonly lines: readonly TickHashes[] } {
  const all = text.split("\n");
  const first = /^shamble-hashes 1 ([0-9a-f]{64}) ([0-9]+)$/.exec(all[0] ?? "");
  if (first === null || all.at(-1) !== "") throw new Error("the first line is not a hashes file's, or the text does not end with a line end");
  const lines = all.slice(1, -1).map((line, index): TickHashes => {
    const parts = /^([0-9]+) ([0-9a-f]{16}) ([0-9a-f]{16})$/.exec(line);
    if (parts === null || Number(parts[1]) > 0xffff_ffff) throw new Error(`line ${index + 2} is not a tick and two hashes of 16 hex digits`);
    return { tick: Number(parts[1]), shared: BigInt(`0x${parts[2]}`), whole: BigInt(`0x${parts[3]}`) };
  });
  if (lines.length !== Number(first[2])) throw new Error(`the first line says ${first[2]} steps and ${lines.length} lines follow`);
  return { recordingSha256: first[1] ?? "", lines };
}

/** What this build's `input` call cannot take yet is refused whole: nothing recorded is silently left out. */
export function checkReplayable(recording: Recorded): void {
  const cannot = (what: string): Error => new Error(`this build cannot replay this recording's ${what}`);
  if (ascii(recording.seed.subarray(0, 8)) !== TEST_SEED_MARK) throw cannot("seed: a replay takes a public test seed only");
  if (recording.startTick !== 0) throw cannot("start tick: a match starts at tick 0");
  if (recording.firstSequence !== 0) throw cannot("first command sequence: a match starts at sequence 0");
  if (recording.contentHash.every((byte) => byte === 0) || recording.mapId === "") throw cannot("content: its header names none (a match runs on content and a map)");
  if (recording.mapId !== LOCAL_MAP) throw cannot(`map: a local match is played on ${LOCAL_MAP} alone`);
  if (recording.steps.some((step) => step.viewTick !== 0 || step.viewFraction !== 0)) throw cannot("view time: the input call does not take it yet");
}

/**
 * Holds `bundle` to the content the recording's header names, by its sha256 (WebCrypto, the same in Node and in a
 * browser), before the match is made: a replay runs on the frozen content its recording ran on, never on another.
 * Whether the game's loader takes it is the loader's to say, when the match is made.
 */
export async function checkContent(recording: Recorded, bundle: Uint8Array): Promise<void> {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", Uint8Array.from(bundle)));
  if (digest.length !== recording.contentHash.length || digest.some((byte, at) => byte !== recording.contentHash[at])) {
    throw new Error("the content is not the recording's: its sha256 is not the content hash the header names");
  }
}

// A recorded ray is the bits of six `f32`: one pair of arrays over the same bytes turns them back into the numbers
// the input call takes, for every step, with nothing made per step.
const rayBits = new Uint32Array(6);
const rayNumbers = new Float32Array(rayBits.buffer);

/** A recorded ray's six numbers from their bits, in a shared array: read them before the next call. */
function rayOf(step: RecordedStep): Float32Array {
  for (let at = 0; at < 6; at += 1) rayBits[at] = step.ray[at] ?? 0;
  return rayNumbers;
}

/** One step's calls, as the live host makes them, then the one number a replay reads. */
export function replayStep(sim: Replayable, step: RecordedStep): bigint {
  const [p0, p1, p2, p3] = step.presses;
  const ray = rayOf(step);
  sim.input(step.post, step.held, p0, p1, p2, p3, step.movement, ray[0] ?? 0, ray[1] ?? 0, ray[2] ?? 0, ray[3] ?? 0, ray[4] ?? 0, ray[5] ?? 0);
  sim.step(step.hostMs);
  return sim.shared_hash();
}

/** Replays a whole recording on a match just created from its seed: the shared hash after each step. */
export function replayOn(sim: Replayable, recording: Recorded): bigint[] {
  checkReplayable(recording);
  const first = recording.steps[0];
  if (first !== undefined) sim.rebase(first.hostMs);
  return recording.steps.map((step) => replayStep(sim, step));
}

/** The first step (from 1) at which the replay's hashes differ from the file's shared column, or one ends early. */
export function firstDifference(expected: readonly TickHashes[], got: readonly bigint[]): number | null {
  const steps = Math.max(expected.length, got.length);
  for (let index = 0; index < steps; index += 1) {
    if (expected[index]?.shared !== got[index]) return index + 1;
  }
  return null;
}
