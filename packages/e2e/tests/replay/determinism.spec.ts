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

const root = fileURLToPath(new URL("../../../..", import.meta.url));
const recordings = path.join(root, "crates/devtools/recordings");
const pkg = path.join(root, "packages/sim-worker/pkg");
const ORIGIN = "http://replay.invalid";

/**
 * The Worker: the bindings' own calls, as the live host makes them (the match made on the recording's frozen
 * content), and the shared hash after each step.
 */
const WORKER = `import init, { Sim, tick_hz } from "/sim_wasm.js";
onmessage = async ({ data }) => {
  await init({ module_or_path: "/sim_wasm_bg.wasm" });
  const sim = new Sim(Uint8Array.from(data.seed), 0, 0, Uint8Array.from(data.content));
  if (data.steps.length > 0) sim.rebase(data.steps[0][0]);
  // A recorded ray is the bits of six f32: one pair of arrays over the same bytes turns them back into numbers.
  const bits = new Uint32Array(6);
  const ray = new Float32Array(bits.buffer);
  const hashes = data.steps.map(([now, post, held, p0, p1, p2, p3, move, ...words]) => {
    bits.set(words);
    sim.input(post, held, p0, p1, p2, p3, move, ray[0], ray[1], ray[2], ray[3], ray[4], ray[5]);
    sim.step(now);
    return sim.shared_hash().toString(16);
  });
  postMessage({ tickHz: tick_hz(), hashes });
};`;

/** A step as the Worker takes it: the host's time, the six numbers of the buttons, the move's word, the ray's six words of bits. */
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
  const replay = (seed: number[], steps: Step[], content: number[]): Promise<Outcome> =>
    page.evaluate(
      (data) =>
        new Promise<Outcome>((resolve, reject) => {
          const worker = new Worker("/replay-worker.js", { type: "module" });
          worker.onmessage = (event: MessageEvent<Outcome>): void => resolve(event.data);
          worker.onerror = (event): void => reject(new Error(event.message));
          worker.postMessage(data);
        }),
      { seed, steps, content },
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
    const steps = recording.steps.map((step): Step => [step.hostMs, step.post, step.held, ...step.presses, step.movement, ...step.ray]);
    const got = await replay([...recording.seed], steps, [...content]);
    expect(got.tickHz).toBe(recording.tickRate);
    expect(got.hashes).toHaveLength(expected.length);
    expect(firstDifference(expected, got.hashes.map((hash) => BigInt(`0x${hash}`)))).toBeNull();
    // The check can fail, and it names the step: one held button changed in step 46's post is found at step 46.
    const changed = steps.map((step, index): Step => (index === 45 ? step.map((number, at) => (at === 2 ? number ^ 1 : number)) : step));
    const other = await replay([...recording.seed], changed, [...content]);
    expect(firstDifference(expected, other.hashes.map((hash) => BigInt(`0x${hash}`)))).toBe(46);
    console.log(`${name}: ${got.hashes.length} steps, every shared hash as in the file, in ${await page.evaluate(() => navigator.userAgent)}`);
  }
});
