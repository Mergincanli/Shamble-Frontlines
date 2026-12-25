// The recorded matches in the browser's own WebAssembly engine (ADR 0004's milestone; PM-0004-19): every committed
// recording replays, in a Worker, on the file players get, to its hashes file's shared column. The Worker and its
// made-up address exist in this spec alone: no server hands them out, and nothing a player gets holds them. The file
// under test is packages/sim-worker/pkg's, which the spec first shows to be, byte for byte, the one in the built page.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";
import { readPlainFile } from "../../../sim-worker/boundary/plain-file.ts";
import { checkContent, checkReplayable, firstDifference, readHashes, readRecording } from "../../../sim-worker/src/recording.ts";
import { BLOCK_LAYOUT } from "../../../types/src/generated/block/layout.ts";

const root = fileURLToPath(new URL("../../../..", import.meta.url));
const recordings = path.join(root, "crates/devtools/recordings");
const vectors = path.join(root, "crates/devtools/vectors");
const pkg = path.join(root, "packages/sim-worker/pkg");
const ORIGIN = "http://replay.invalid";

/**
 * The made gun's Worker (the shot's pull request, the advisor agent's condition 12): the bindings' own calls on the
 * vector's steps, and after each step the block's shots read from linear memory where `block_ptr` says, at the
 * offsets the spec hands in from the generated layout, written as the native test writes a line's answer.
 */
const SPREAD_WORKER = `import init, { Sim } from "/sim_wasm.js";
onmessage = async ({ data }) => {
  const wasm = await init({ module_or_path: "/sim_wasm_bg.wasm" });
  // A match alone, as crates/sim-wasm/tests/spread_shots.rs makes the vector (MODE_LOCAL): the vector names no mode.
  const sim = new Sim(Uint8Array.from(data.seed), 0, 0, Uint8Array.from(data.content));
  const bits = new Uint32Array(6);
  const ray = new Float32Array(bits.buffer);
  const hex = (word) => word.toString(16).padStart(8, "0");
  const { count, rows, stride, words, gun, stop } = data.layout;
  const answers = data.steps.map(([post, held, p0, p1, p2, p3, move, ...rayBits]) => {
    bits.set(rayBits);
    sim.input(post, held, p0, p1, p2, p3, move, ray[0], ray[1], ray[2], ray[3], ray[4], ray[5]);
    sim.step(0);
    const view = new DataView(wasm.memory.buffer, sim.block_ptr(), sim.block_len());
    const shots = view.getUint32(count, true);
    const parts = [String(shots)];
    for (let n = 0; n < shots; n += 1) {
      const row = rows + n * stride;
      for (const at of words) parts.push(hex(view.getUint32(row + at, true)));
      parts.push(String(view.getUint8(row + gun)), String(view.getUint8(row + stop)));
    }
    return parts.join(" ");
  });
  sim.free();
  postMessage({ answers });
};`;

/**
 * The Worker: the bindings' own calls, as the live host makes them (the match made on the recording's frozen
 * content), and the shared hash after each step.
 */
const WORKER = `import init, { Sim, tick_hz } from "/sim_wasm.js";
onmessage = async ({ data }) => {
  await init({ module_or_path: "/sim_wasm_bg.wasm" });
  const sim = new Sim(Uint8Array.from(data.seed), data.mode, 0, Uint8Array.from(data.content));
  if (data.steps.length > 0) sim.rebase(data.steps[0][0]);
  // A recorded ray is the bits of six f32: one pair of arrays over the same bytes turns them back into numbers.
  const bits = new Uint32Array(6);
  const ray = new Float32Array(bits.buffer);
  const hashes = data.steps.map(([now, post, held, p0, p1, p2, p3, move, view, part, ...words]) => {
    bits.set(words);
    sim.input(post, held, p0, p1, p2, p3, move, ray[0], ray[1], ray[2], ray[3], ray[4], ray[5], view, part);
    sim.step(now);
    return sim.shared_hash().toString(16);
  });
  postMessage({ tickHz: tick_hz(), hashes });
};`;

/** A step as the Worker takes it: the host's time, the six numbers of the buttons, the move's word, the view time's two, the ray's six words of bits. */
type Step = readonly number[];
interface Outcome {
  tickHz: number;
  hashes: string[];
}

test("every recording replays in the browser's WebAssembly, on the file players get, to its hashes file", async ({ page }) => {
  const dist = process.env["SHAMBLE_DIST"];
  if (dist === undefined) throw new Error("SHAMBLE_DIST names no built page");
  const built = readdirSync(path.join(dist, "assets")).filter((name) => /^sim_wasm_bg-.*\.wasm$/.test(name));
  expect(built).toHaveLength(1);
  const [inPage, inPkg] = [readFileSync(path.join(dist, "assets", built[0] ?? "")), readFileSync(path.join(pkg, "sim_wasm_bg.wasm"))];
  expect(inPage.length === inPkg.length && inPage.every((byte, at) => byte === inPkg[at])).toBe(true);

  await page.route(`${ORIGIN}/**`, (route) => {
    const name = new URL(route.request().url()).pathname.slice(1);
    if (name === "") return route.fulfill({ contentType: "text/html", body: "<!doctype html><title>replay</title>" });
    if (name === "replay-worker.js") return route.fulfill({ contentType: "text/javascript", body: WORKER });
    if (name === "sim_wasm.js") return route.fulfill({ contentType: "text/javascript", path: path.join(pkg, name) });
    if (name === "sim_wasm_bg.wasm") return route.fulfill({ contentType: "application/wasm", path: path.join(pkg, name) });
    return route.fulfill({ status: 404, body: "" });
  });
  await page.goto(`${ORIGIN}/`);
  // The match is made in the mode the recording's header names: a dummy's match is never replayed alone.
  const replay = (seed: number[], mode: number, steps: Step[], content: number[]): Promise<Outcome> =>
    page.evaluate(
      (data) =>
        new Promise<Outcome>((resolve, reject) => {
          const worker = new Worker("/replay-worker.js", { type: "module" });
          worker.onmessage = (event: MessageEvent<Outcome>): void => resolve(event.data);
          worker.onerror = (event): void => reject(new Error(event.message));
          worker.postMessage(data);
        }),
      { seed, mode, steps, content },
    );

  const names = readdirSync(recordings).filter((name) => name.endsWith(".rec"));
  expect(names).toContain("first-loop.rec");
  for (const name of names) {
    // Each file is read once, only when it is a plain file in a plain folder; the digest is of the bytes replayed.
    const bytes = readPlainFile(recordings, name);
    const recording = readRecording(bytes, 30);
    checkReplayable(recording);
    // The frozen content beside it is the content its header names, by its sha256 (WebCrypto); the match is made on it.
    const content = readPlainFile(recordings, name.replace(/\.rec$/, ".content.json"));
    await checkContent(recording, content);
    const hashes = readHashes(new TextDecoder().decode(readPlainFile(recordings, name.replace(/\.rec$/, ".hashes"))));
    // The hashes file names its recording by digest: it is this recording's.
    const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", Uint8Array.from(bytes)));
    expect(hashes.recordingSha256).toBe(Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join(""));
    const expected = hashes.lines;
    const steps = recording.steps.map((step): Step => [step.hostMs, step.post, step.held, ...step.presses, step.movement, step.viewTick, step.viewFraction, ...step.ray]);
    const got = await replay([...recording.seed], recording.mode, steps, [...content]);
    expect(got.tickHz).toBe(recording.tickRate);
    expect(got.hashes).toHaveLength(expected.length);
    expect(firstDifference(expected, got.hashes.map((hash) => BigInt(`0x${hash}`)))).toBeNull();
    // The check can fail, and it names the step: one held button changed in step 46's post is found at step 46.
    const changed = steps.map((step, index): Step => (index === 45 ? step.map((number, at) => (at === 2 ? number ^ 1 : number)) : step));
    const other = await replay([...recording.seed], recording.mode, changed, [...content]);
    expect(firstDifference(expected, other.hashes.map((hash) => BigInt(`0x${hash}`)))).toBe(46);
    console.log(`${name}: ${got.hashes.length} steps, every shared hash as in the file, in ${await page.evaluate(() => navigator.userAgent)}`);
  }
});

test("the made gun's turned shots are the native build's in the browser's WebAssembly, bit for bit", async ({ page }) => {
  await page.route(`${ORIGIN}/**`, (route) => {
    const name = new URL(route.request().url()).pathname.slice(1);
    if (name === "") return route.fulfill({ contentType: "text/html", body: "<!doctype html><title>spread</title>" });
    if (name === "spread-worker.js") return route.fulfill({ contentType: "text/javascript", body: SPREAD_WORKER });
    if (name === "sim_wasm.js") return route.fulfill({ contentType: "text/javascript", path: path.join(pkg, name) });
    if (name === "sim_wasm_bg.wasm") return route.fulfill({ contentType: "application/wasm", path: path.join(pkg, name) });
    return route.fulfill({ status: 404, body: "" });
  });
  await page.goto(`${ORIGIN}/`);
  // The committed vector (crates/sim-wasm/tests/spread_shots.rs writes and checks it natively) and its bundle.
  const text = new TextDecoder("utf-8", { fatal: true }).decode(readPlainFile(vectors, "spread-shots.txt"));
  const content = [...readPlainFile(vectors, "spread-shots.content.json")];
  const lines = text.split("\n").filter((line) => line !== "");
  expect(lines[0]).toBe("shamble-spread-shots 1");
  const seed = ((lines[1] ?? "").slice(5).match(/../g) ?? []).map((pair) => Number.parseInt(pair, 16));
  expect(seed).toHaveLength(32);
  const steps = lines.slice(2).map((line): number[] => {
    const words = (line.split(" -> ")[0] ?? "").split(" ");
    return [...words.slice(1, 8).map(Number), ...words.slice(8, 14).map((word) => Number.parseInt(word, 16))];
  });
  const expected = lines.slice(2).map((line) => line.split(" -> ")[1] ?? "");
  const { header, shots } = BLOCK_LAYOUT;
  const fields = shots.fields;
  const layout = {
    count: header.offset + header.fields.shot_count.offset,
    rows: shots.offset,
    stride: shots.stride,
    words: [fields.shooter, fields.start_x, fields.start_y, fields.start_z, fields.end_x, fields.end_y, fields.end_z].map((field) => field.offset),
    gun: fields.gun.offset,
    stop: fields.stop.offset,
  };
  const run = (played: number[][]): Promise<{ answers: string[] }> =>
    page.evaluate(
      (data) =>
        new Promise<{ answers: string[] }>((resolve, reject) => {
          const worker = new Worker("/spread-worker.js", { type: "module" });
          worker.onmessage = (event: MessageEvent<{ answers: string[] }>): void => resolve(event.data);
          worker.onerror = (event): void => reject(new Error(event.message));
          worker.postMessage(data);
        }),
      { seed, steps: played, content, layout },
    );
  const got = await run(steps);
  expect(got.answers).toHaveLength(expected.length);
  expect(got.answers.findIndex((answer, at) => answer !== expected[at])).toBe(-1);
  expect(expected.reduce((sum, answer) => sum + Number(answer.split(" ")[0]), 0)).toBe(45);
  // The compare bites: fire let go on one step that fired (the first after the thirtieth) takes that shot away,
  // and the answers part at that very step.
  const at = expected.findIndex((answer, index) => index > 30 && answer.startsWith("1 "));
  const changed = steps.map((step, index) => (index === at ? step.map((number, place) => (place === 1 ? 0 : number)) : step));
  const other = await run(changed);
  expect(other.answers.findIndex((answer, index) => answer !== expected[index])).toBe(at);
  console.log(`the made gun: ${expected.length} steps, 45 turned shots as natively, in ${await page.evaluate(() => navigator.userAgent)}`);
});
