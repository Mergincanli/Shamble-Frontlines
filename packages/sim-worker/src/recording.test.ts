import { expect, test } from "vitest";
import type { Sim } from "../pkg/sim_wasm.js";
import { checkContent, checkReplayable, firstDifference, LOCAL_MAP, readHashes, readRecording, replayOn, STEP_BYTES, type Replayable } from "./recording.ts";

// The players' own type is what a replay drives: when its `input` takes more numbers, this line stops compiling
// until `Replayable` and `replayStep` pass them. Types only: no test here needs the built file.
export const players: (sim: Sim) => Replayable = (sim) => sim;

const HEADER_BYTES = 88;
/** The map a replayable recording names: its header is this many bytes longer, and its steps start at `STEPS_AT`. */
const MAP_ID = "test-scene";
const STEPS_AT = HEADER_BYTES + MAP_ID.length;

/** A recording's bytes, written here by hand from the format's text: three steps, no content, no map unless given. */
function bytesOf(change: (view: DataView, bytes: Uint8Array) => void = () => {}, steps = 3, mapId = ""): Uint8Array {
  const header = HEADER_BYTES + mapId.length;
  const bytes = new Uint8Array(header + steps * STEP_BYTES);
  const view = new DataView(bytes.buffer);
  bytes.set(new TextEncoder().encode("SHMBLREC"), 0);
  view.setUint16(8, 2, true);
  bytes.set(new TextEncoder().encode("TESTSEEDunit"), 10);
  view.setUint16(48, 30, true);
  // The mode (byte 82) stays 0, a match alone; the map id's length and text follow it.
  view.setUint8(83, mapId.length);
  bytes.set(new TextEncoder().encode(mapId), 84);
  view.setUint32(header - 4, steps, true);
  for (let index = 0; index < steps; index += 1) {
    const at = header + index * STEP_BYTES;
    view.setFloat64(at, 100 + 33.5 * index, true);
    view.setUint32(at + 8, 7 + index, true);
    view.setUint32(at + 12, 0x8001, true);
    view.setUint32(at + 16, 0x0403_0201 + index, true);
    view.setUint32(at + 28, 0xff00_0000, true);
  }
  change(view, bytes);
  return bytes;
}

/** A recording this build replays: its header names content (a made-up hash) and a map. */
const replayable = (change: (view: DataView, bytes: Uint8Array) => void = () => {}, steps = 3): Uint8Array =>
  bytesOf(
    (view, bytes) => {
      bytes.fill(0xc4, 50, 82);
      change(view, bytes);
    },
    steps,
    MAP_ID,
  );

test("a recording's bytes read as the format says", () => {
  const recording = readRecording(bytesOf(), 30);
  expect(recording.steps).toHaveLength(3);
  expect(new TextDecoder().decode(recording.seed.subarray(0, 12))).toBe("TESTSEEDunit");
  expect([recording.startTick, recording.firstSequence, recording.tickRate, recording.mode, recording.mapId]).toEqual([0, 0, 30, 0, ""]);
  expect(recording.steps[2]).toEqual({
    hostMs: 167,
    post: 9,
    held: 0x8001,
    presses: [0x0403_0203, 0, 0, 0xff00_0000],
    movement: 0,
    ray: [0, 0, 0, 0, 0, 0],
    viewTick: 0,
    viewFraction: 0,
  });
  // The other fields have their own places: a map's id moves the steps, and each word after the presses is read.
  const full = readRecording(
    bytesOf((view, bytes) => {
      view.setUint32(42, 131_069, true);
      view.setUint16(46, 65_534, true);
      bytes.fill(0xc4, 50, 82);
      for (let word = 6; word < 15; word += 1) view.setUint32(HEADER_BYTES + 8 + 4 * word, word === 6 || word === 14 ? 0xffff : 0xa000_0000 + word, true);
    }),
    30,
  );
  expect([full.startTick, full.firstSequence, full.contentHash[31]]).toEqual([131_069, 65_534, 0xc4]);
  expect(full.steps[0]).toMatchObject({ movement: 0xffff, ray: [7, 8, 9, 10, 11, 12].map((word) => 0xa000_0000 + word), viewTick: 0xa000_000d, viewFraction: 0xffff });
});

test("bytes that are no recording of this version are refused in plain words", () => {
  const refused = (bytes: Uint8Array, tickHz = 30): string => {
    try {
      readRecording(bytes, tickHz);
    } catch (error) {
      return error instanceof Error ? error.message : String(error);
    }
    return "taken";
  };
  const changed = (change: (view: DataView, bytes: Uint8Array) => void): string => refused(bytesOf(change));
  expect(refused(bytesOf())).toBe("taken");
  expect(refused(new Uint8Array(0))).toBe("the bytes end inside the recording's header");
  expect(refused(bytesOf().subarray(0, 60))).toBe("the bytes end inside the recording's header");
  expect(changed((_, bytes) => bytes.set([0x58], 7))).toBe("the bytes do not start with SHMBLREC: this is no recording");
  // Version 1, which had no mode, is refused by name and never read as a match alone.
  expect(changed((view) => view.setUint16(8, 1, true))).toBe("the recording has format version 1; this build reads version 2 only");
  expect(changed((view) => view.setUint16(8, 3, true))).toBe("the recording has format version 3; this build reads version 2 only");
  expect(changed((_, bytes) => bytes.set(new TextEncoder().encode("REALSEED"), 10))).toContain("a public test seed and never a match's own");
  expect(refused(bytesOf(), 60)).toBe("the recording was made at 30 ticks a second; this build runs at 60");
  expect(changed((view) => view.setUint8(82, 7))).toBe("the recording names mode 7; this build plays the modes [0, 1] only");
  expect(changed((view) => view.setUint8(82, 2))).toBe("the recording names mode 2; this build plays the modes [0, 1] only");
  // The mode with the map's targets (the dummy and the hit) is one it reads, and the replay makes its match in it.
  expect(changed((view) => view.setUint8(82, 1))).toBe("taken");
  expect(readRecording(bytesOf((view) => view.setUint8(82, 1)), 30).mode).toBe(1);
  expect(changed((view) => view.setUint8(83, 65))).toBe("the map's id is 65 bytes long; the most is 64");
  // A map id of one byte that is no UTF-8: refused as no text, also when the bytes end inside the count after it.
  const noText = new Uint8Array([...bytesOf().subarray(0, 83), 1, 0xff, ...bytesOf().subarray(84)]);
  expect(refused(noText)).toBe("the map's id is not UTF-8 text");
  expect(refused(noText.subarray(0, 87))).toBe("the map's id is not UTF-8 text");
  expect(changed((view) => view.setUint32(84, 0xffff_ffff, true))).toBe("the recording has 4294967295 steps; the most is 108000");
  // A count the bytes do not hold is refused by the length, before any step is read.
  expect(changed((view) => view.setUint32(84, 108_000, true))).toBe("after the header 7344000 bytes of steps should follow, and 204 do");
  expect(refused(bytesOf().subarray(0, HEADER_BYTES + 3 * STEP_BYTES - 1))).toBe("after the header 204 bytes of steps should follow, and 203 do");
  expect(changed((view) => view.setFloat64(HEADER_BYTES + STEP_BYTES, Number.NaN, true))).toBe("step 1: the host's time is not a finite number or lies before the step before");
  expect(changed((view) => view.setFloat64(HEADER_BYTES + 2 * STEP_BYTES, 99, true))).toContain("step 2: the host's time");
  expect(changed((view) => view.setUint32(HEADER_BYTES + 12, 0x1_0000, true))).toBe("step 0: the held buttons has a bit set that the format keeps at zero");
  expect(changed((view) => view.setUint32(HEADER_BYTES + STEP_BYTES + 32, 0x1_0000, true))).toBe("step 1: the move has a bit set that the format keeps at zero");
  expect(changed((view) => view.setUint32(HEADER_BYTES + 64, 0x1_0000, true))).toBe("step 0: the view time's fraction has a bit set that the format keeps at zero");
});

test("a hashes file reads as its lines and names its recording", () => {
  const digest = "ab".repeat(32);
  const text = `shamble-hashes 1 ${digest} 2\n1 0123456789abcdef 0000000000000000\n4294967295 ffffffffffffffff 00ff000000000001\n`;
  expect(readHashes(text)).toEqual({
    recordingSha256: digest,
    lines: [
      { tick: 1, shared: 0x0123_4567_89ab_cdefn, whole: 0n },
      { tick: 4_294_967_295, shared: 0xffff_ffff_ffff_ffffn, whole: 0x00ff_0000_0000_0001n },
    ],
  });
  for (const wrong of [
    "",
    `shamble-hashes 1 ${digest} 2`,
    `shamble-hashes 2 ${digest} 0\n`,
    `shamble-hashes 1 ${digest} 1\n`,
    `shamble-hashes 1 ${digest} 1\n1 0123456789ABCDEF 0000000000000000\n`,
    `shamble-hashes 1 ${digest} 1\n4294967296 0123456789abcdef 0000000000000000\n`,
    `shamble-hashes 1 ${digest} 1\n1 0123456789abcdef 0000000000000000 \n`,
  ]) {
    expect(() => readHashes(wrong), JSON.stringify(wrong)).toThrow();
  }
});

test("a replay makes the live host's calls in the live host's order, and refuses what the input call cannot take", () => {
  const calls: string[] = [];
  let hash = 0n;
  const sim: Replayable = {
    rebase: (now) => calls.push(`rebase ${now}`),
    input: (...numbers) => void calls.push(`input ${numbers.join(" ")}`),
    step: (now) => calls.push(`step ${now}`),
    shared_hash: () => {
      calls.push("shared_hash");
      hash += 1n;
      return hash;
    },
  };
  expect(replayOn(sim, readRecording(replayable(undefined, 2), 30))).toEqual([1n, 2n]);
  // All 13 numbers of each call: a step with no move and no ray hands seven zeros on.
  expect(calls).toEqual([
    "rebase 100",
    "input 7 32769 67305985 0 0 4278190080 0 0 0 0 0 0 0",
    "step 100",
    "shared_hash",
    "input 8 32769 67305986 0 0 4278190080 0 0 0 0 0 0 0",
    "step 133.5",
    "shared_hash",
  ]);
  // A recorded move and a recorded cursor ray are replayed, no longer refused (netcode-architect's T2-14): the
  // move's word as it is (0x259c is 9628: (-100, 37)), and the ray's six numbers from their bits, each in its place.
  // The second step holds a ray whose first number is none: it is handed on as it is, for the simulation to count.
  calls.length = 0;
  const wished = replayable((view) => {
    view.setUint32(STEPS_AT + 32, 0x259c, true);
    [0.5, 10, 0.25, 0, -1, 0].forEach((number, at) => view.setFloat32(STEPS_AT + 36 + 4 * at, number, true));
    view.setUint32(STEPS_AT + STEP_BYTES + 36, 0x7fc0_0000, true);
    view.setFloat32(STEPS_AT + STEP_BYTES + 40, -2.5, true);
  }, 2);
  expect(replayOn(sim, readRecording(wished, 30))).toEqual([3n, 4n]);
  expect(calls.filter((call) => call.startsWith("input"))).toEqual([
    "input 7 32769 67305985 0 0 4278190080 9628 0.5 10 0.25 0 -1 0",
    "input 8 32769 67305986 0 0 4278190080 0 NaN -2.5 0 0 0 0",
  ]);
  const why = (bytes: Uint8Array): string => {
    try {
      checkReplayable(readRecording(bytes, 30));
    } catch (error) {
      return error instanceof Error ? error.message : String(error);
    }
    return "replayable";
  };
  const cannot = (change: (view: DataView, bytes: Uint8Array) => void): string => why(replayable(change));
  const start = "this build cannot replay this recording's ";
  expect(cannot(() => {})).toBe("replayable");
  // A recording built in memory with a seed that is no test seed, and one with a view time: `replayOn` refuses
  // both before it makes a call.
  const before = calls.length;
  const read = readRecording(replayable((view) => view.setUint32(STEPS_AT + 60, 1, true)), 30);
  expect(() => replayOn(sim, read)).toThrow(`${start}view time: the input call does not take it yet`);
  expect(() => replayOn(sim, { ...read, seed: new Uint8Array(32).fill(7) })).toThrow(`${start}seed: a replay takes a public test seed only`);
  expect(calls).toHaveLength(before);
  expect(cannot((view) => view.setUint32(42, 1, true))).toBe(`${start}start tick: a match starts at tick 0`);
  expect(cannot((view) => view.setUint16(46, 1, true))).toBe(`${start}first command sequence: a match starts at sequence 0`);
  // A header that names no content, or no map, is refused: a match runs on both.
  const none = `${start}content: its header names none (a match runs on content and a map)`;
  expect(cannot((_, bytes) => bytes.fill(0, 50, 82))).toBe(none);
  expect(why(bytesOf((_, bytes) => bytes.fill(0xc4, 50, 82)))).toBe(none);
  expect(why(bytesOf(() => {}, 3, MAP_ID))).toBe(none);
  // Another map's recording: the match would be made on test-scene, so it is refused before any call.
  expect(why(bytesOf((_, bytes) => bytes.fill(0xc4, 50, 82), 3, "other"))).toBe(`${start}map: a local match is played on test-scene alone`);
  expect(LOCAL_MAP).toBe(MAP_ID);
  // A move and a ray are no reason to refuse any more; the view time still is, by name (the native reader's list is
  // the same six: crates/devtools/src/replay.rs, `check`).
  expect(cannot((view) => view.setUint32(STEPS_AT + 32, 1, true))).toBe("replayable");
  expect(cannot((view) => view.setUint32(STEPS_AT + 2 * STEP_BYTES + 56, 1, true))).toBe("replayable");
  expect(cannot((view) => view.setUint32(STEPS_AT + 60, 1, true))).toBe(`${start}view time: the input call does not take it yet`);
  expect(cannot((view) => view.setUint32(STEPS_AT + 64, 1, true))).toBe(`${start}view time: the input call does not take it yet`);
});

test("the content a replay is given is the one its recording's header names, by its sha256", async () => {
  const bundle = new TextEncoder().encode("a bundle's bytes");
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bundle));
  const named = readRecording(bytesOf((_, bytes) => bytes.set(digest, 50), 3, MAP_ID), 30);
  await expect(checkContent(named, bundle)).resolves.toBeUndefined();
  const other = "the content is not the recording's: its sha256 is not the content hash the header names";
  await expect(checkContent(named, new TextEncoder().encode("a bundle's bytez"))).rejects.toThrow(other);
  await expect(checkContent(named, new Uint8Array(0))).rejects.toThrow(other);
});

test("the first difference is the first step whose shared hash differs, or that one side lacks", () => {
  const expected = [1n, 2n, 3n].map((shared, index) => ({ tick: index + 1, shared, whole: 0n }));
  expect(firstDifference(expected, [1n, 2n, 3n])).toBeNull();
  expect(firstDifference(expected, [1n, 9n, 3n])).toBe(2);
  expect(firstDifference(expected, [1n, 2n])).toBe(3);
  expect(firstDifference(expected, [1n, 2n, 3n, 4n])).toBe(4);
  expect(firstDifference([], [])).toBeNull();
});
