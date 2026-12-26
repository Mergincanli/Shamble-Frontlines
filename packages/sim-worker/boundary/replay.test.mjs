// The recorded matches in WebAssembly, under Node (ADR 0004's milestone and foundation line; PM-0004-17, -19, -21):
// on the file players get, every committed recording replays to its hashes file's shared column through the
// bindings' own calls; on the test-only module, the same runner as the native one gives the whole hashes file and the
// state at the vector's tick, byte for byte the committed text, and asks of the static world what the native replay
// asked (the manifest's counts lines: 4B-QUERY-RECORDING). Like the other boundary tests it needs the build and
// never skips. The recordings are read from disk when the test runs, each with the frozen content its header names
// (`<name>.content.json`).
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import * as dev from "../../../.gate/rules-module/dev/devtools.js";
import * as release from "../../../.gate/rules-module/release/devtools.js";
import { initSync, Sim, tick_hz } from "../pkg/sim_wasm.js";
import { checkContent, checkReplayable, firstDifference, readHashes, readRecording, replayOn, replayStep } from "../src/recording.ts";
import { readPlainFile } from "./plain-file.ts";

// The committed recordings, each read only when it is a plain file in a plain folder (plain-file.ts).
const recordings = new URL("../../../crates/devtools/recordings/", import.meta.url);
const file = (name) => Buffer.from(readPlainFile(recordings, name));
const names = readdirSync(recordings).filter((name) => name.endsWith(".rec")).map((name) => name.slice(0, -4));
const VECTOR_TICK = 900;
initSync({ module: readFileSync(new URL("../pkg/sim_wasm_bg.wasm", import.meta.url)) });
const modules = [["release", release], ["dev", dev]].map(([profile, glue]) => {
  glue.initSync({ module: readFileSync(new URL(`../../../.gate/rules-module/${profile}/devtools_bg.wasm`, import.meta.url)) });
  return [profile, glue];
});

/** A committed recording, read and checked against its hashes file's first line, with its frozen content. */
function committed(name) {
  const bytes = file(`${name}.rec`);
  const hashes = readHashes(file(`${name}.hashes`).toString("utf8"));
  expect(hashes.recordingSha256).toBe(createHash("sha256").update(bytes).digest("hex"));
  return { bytes, recording: readRecording(bytes, tick_hz()), expected: hashes.lines, content: file(`${name}.content.json`) };
}

test("the manifest lists every recording's files with their length and digest, and there is at least one", () => {
  expect(names).toContain("first-loop");
  const manifest = file("manifest.txt").toString("utf8");
  for (const name of names.flatMap((name) => [`${name}.content.json`, `${name}.rec`, `${name}.hashes`, `${name}.vector.txt`])) {
    const bytes = file(name);
    expect(manifest).toContain(`${name}: bytes ${bytes.length}  sha256 ${createHash("sha256").update(bytes).digest("hex")}\n`);
  }
});

test.each(names)("%s replays on the players' file to its hashes file, step for step", async (name) => {
  const { recording, expected, content } = committed(name);
  // What this build cannot replay, and content other than the header names, are refused before a match exists, as
  // the native runner and the browser's refuse them (netcode-architect's round of 2026-11-27).
  checkReplayable(recording);
  await checkContent(recording, content);
  const other = Uint8Array.from(content);
  other[other.length - 2] ^= 1;
  await expect(checkContent(recording, other)).rejects.toThrow("the content is not the recording's: its sha256 is not the content hash the header names");
  // The match is made on that content, as every match is: the bundle crosses once, through the constructor.
  const sim = new Sim(recording.seed, recording.mode, 0, content);
  const got = replayOn(sim, recording);
  expect(got).toHaveLength(recording.steps.length);
  expect(firstDifference(expected, got)).toBeNull();
  sim.free();

  // The check can fail, and it names the step. A replay that leaves out the input call of the first step whose post
  // brings other held keys or another move than the step before differs at that step: the script's second stretch
  // starts there (step 46 of first-loop, where the held keys change; step 11 of lane-walk and step 21 of walk, where
  // he starts to walk; step 31 of shoot, where the fire button is first held: the click ten steps before it moves a
  // press count alone; step 11 of reload and of rifle, where it is held too).
  const turn = recording.steps.findIndex((step, index) => index > 0 && (step.held !== recording.steps[index - 1].held || step.movement !== recording.steps[index - 1].movement));
  expect(turn).toBeGreaterThan(0);
  if (name === "first-loop") expect(turn).toBe(45);
  if (name === "lane-walk") expect(turn).toBe(10);
  if (name === "walk") expect(turn).toBe(20);
  if (name === "shoot") expect(turn).toBe(30);
  if (name === "reload" || name === "rifle") expect(turn).toBe(10);
  const skipping = new Sim(recording.seed, recording.mode, 0, content);
  skipping.rebase(recording.steps[0].hostMs);
  const skipped = recording.steps.map((step, index) => {
    if (index !== turn) return replayStep(skipping, step);
    skipping.step(step.hostMs);
    return skipping.shared_hash();
  });
  expect(firstDifference(expected, skipped)).toBe(turn + 1);
  skipping.free();
  // ...and one changed digit of the file's own line is found at its step.
  const step = Math.min(900, expected.length);
  const changed = expected.map((line, index) => (index === step - 1 ? { ...line, shared: line.shared ^ 1n } : line));
  expect(firstDifference(changed, got)).toBe(step);
});

test("two matches on one module instance, stepped in turn, each give the hashes they give alone", () => {
  // The movement recording and the first one (PM-0004-17): two seeds and two input streams, each match on its own
  // frozen content, in one module instance. Each gives its own file's hashes, step for step, whatever the other does.
  const [walk, first] = [committed("walk"), committed("first-loop")];
  expect(walk.recording.steps).toHaveLength(3521);
  expect(firstDifference(walk.expected, first.expected)).not.toBeNull();
  const [a, b] = [new Sim(walk.recording.seed, walk.recording.mode, 0, walk.content), new Sim(first.recording.seed, first.recording.mode, 0, first.content)];
  a.rebase(walk.recording.steps[0].hostMs);
  b.rebase(first.recording.steps[0].hostMs);
  const together = [[], []];
  let next = 0;
  for (const [index, step] of walk.recording.steps.entries()) {
    together[0].push(replayStep(a, step));
    // Unevenly: none, one or two steps of the second match after each step of the first.
    for (let more = 0; more < index % 3 && next < first.recording.steps.length; more += 1) together[1].push(replayStep(b, first.recording.steps[next++]));
  }
  while (next < first.recording.steps.length) together[1].push(replayStep(b, first.recording.steps[next++]));
  a.free();
  b.free();
  expect(together.map((hashes) => hashes.length)).toEqual([3521, 1800]);
  expect(firstDifference(walk.expected, together[0])).toBeNull();
  expect(firstDifference(first.expected, together[1])).toBeNull();
});

test("a recording with a move and a cursor ray replays on the players' file to the hashes the simulation's own runner gives", () => {
  // The committed recording with a move and a ray written into every step from step 100 on (netcode-architect's
  // T2-14): the move's word (-100, 37), and a ray whose six numbers change from step to step. Two readers replay
  // it: this package's, which hands the 13 numbers through the glue of the players' file, and the simulation's own
  // (plain Rust, in the test-only module), which reads the bytes itself. They agree on every step, so each of the
  // seven new numbers crosses the glue in its place and as the same `f32`; and from step 100 on the hashes are no
  // longer the committed ones, so the move and the ray did reach the soldier.
  const { bytes, recording, expected, content } = committed("first-loop");
  const wished = Uint8Array.from(bytes);
  const view = new DataView(wished.buffer);
  // Format 2's header: 84 fixed bytes (the mode's byte among them), the map's id, then the count of steps.
  const stepsAt = 88 + new TextEncoder().encode(recording.mapId).length;
  for (let index = 99; index < recording.steps.length; index += 1) {
    const at = stepsAt + 68 * index;
    view.setUint32(at + 32, 0x259c, true);
    const ray = [0.1 * (index % 50) - 20, 10.5, -0.3 * (index % 7), 0.25, -1, 0.125 * (index % 3)];
    ray.forEach((number, part) => view.setFloat32(at + 36 + 4 * part, number, true));
  }
  // One step's ray holds a number that is none: it is counted, never cast, on both sides.
  view.setUint32(stepsAt + 68 * 500 + 40, 0x7fa0_0000, true);
  const read = readRecording(wished, tick_hz());
  expect(read.steps[99]).toMatchObject({ movement: 0x259c });
  const sim = new Sim(read.seed, read.mode, 0, content);
  const got = replayOn(sim, read);
  sim.free();
  expect(firstDifference(expected, got)).toBe(100);
  for (const [profile, glue] of modules) {
    const own = readHashes(glue.replay_hashes(wished, content));
    expect(own.lines, profile).toHaveLength(got.length);
    expect(firstDifference(own.lines, got), profile).toBeNull();
  }
});

// A stated time limit, not the runner's 5 s: the dev profile is not optimised, and it replays every recording four
// times here (the hashes, the state at two ticks, the counts). On CI that took 4.8 s with three recordings before the
// counts joined, and 5.9 s with them (change-set 4c-2, step 6-iii). The trigger's `shoot` is a fourth recording, a
// sixth more steps.
test.each(modules)("the test-only module, %s profile, gives the committed hashes and the state at the vector's tick", { timeout: 60_000 }, (_, glue) => {
  const manifest = file("manifest.txt").toString("utf8");
  for (const name of names) {
    const bytes = file(`${name}.rec`);
    const content = file(`${name}.content.json`);
    // Both columns: the whole state's hash too, which the players' file never gives.
    expect(glue.replay_hashes(bytes, content)).toBe(file(`${name}.hashes`).toString("utf8"));
    // The state field by field and its shared bytes (the word-size vector): the same text as the native one.
    expect(glue.replay_state_at(bytes, content, VECTOR_TICK)).toBe(file(`${name}.vector.txt`).toString("utf8"));
    expect(glue.replay_state_at(bytes, content, 0)).toContain("tick = 0\nplayer.buttons = 0\n");
    expect(glue.replay_state_at(bytes, content, 4_000_000)).toBe("error: the recording never reaches tick 4000000");
    // What the replay asked of the static world (tree queries, shapes found, sweeps, none unhandled) is the native replay's count,
    // which the manifest holds: the same queries ran in WebAssembly. The line is found by its start, once.
    const counts = manifest.split("\n").filter((line) => line.startsWith(`${name} counts: `));
    expect(counts).toEqual([`${name} counts: ${glue.replay_counts(bytes, content)}`]);
    expect(counts[0]).toMatch(/ counts: queries [1-9]\d*  candidates \d+  sweeps \d+  unhandled 0$/);
  }
  // What is no recording, or content that is not the recording's, comes back as a reason, never a trap.
  const content = file("first-loop.content.json");
  expect(glue.replay_hashes(new Uint8Array(5), content)).toBe("error: the bytes end inside the recording's header");
  expect(glue.replay_counts(new Uint8Array(5), content)).toBe("error: the bytes end inside the recording's header");
  const real = Uint8Array.from(file("first-loop.rec"));
  expect(glue.replay_hashes(real, new Uint8Array(0))).toBe("error: the content is not the recording's: its sha256 is not the content hash the header names");
  real.set(new TextEncoder().encode("REALSEED"), 10);
  expect(glue.replay_hashes(real, content)).toContain("error: the seed does not start with TESTSEED");
  expect(glue.replay_state_at(real, content, 1)).toContain("error: the seed does not start with TESTSEED");
});

test("the state hash's cost in WebAssembly is read and printed (PM-0004-21's report: a reading)", () => {
  const rounds = 20_000;
  const lines = [];
  for (const length of [22, 54, 4_096, 16_384]) {
    release.fnv1a_64_rounds(length, 200);
    const start = performance.now();
    const folded = release.fnv1a_64_rounds(length, rounds);
    const nanos = ((performance.now() - start) * 1e6) / rounds;
    lines.push(`  fnv1a_64 over ${String(length).padStart(6)} bytes: mean ${nanos.toFixed(1).padStart(9)} ns`);
    expect(release.fnv1a_64_rounds(length, rounds)).toBe(folded);
  }
  console.log(`state hash cost, WebAssembly in Node ${process.version}, release module (a reading):\n${lines.join("\n")}`);
});
