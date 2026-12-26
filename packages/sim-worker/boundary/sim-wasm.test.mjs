// The boundary tests: the built Wasm and its glue, loaded in Node (ADR 0002 part 8). They need the build
// (`node packages/client/scripts/build.mjs --wasm-only`, which makes the players' Wasm and, for rules.test.mjs
// beside this file, the test-only module; a `--production` build makes the players' Wasm alone), so the package's
// `test` script leaves this folder out and CI runs it after its builds. Plain JavaScript on purpose: they read the
// Wasm with Node's own module, and Node's types are not a dependency, so a TypeScript file here would never be
// type-checked.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { BLOCK_BYTES, BLOCK_LAYOUT, checkLayoutHash, LAYOUT_HASH } from "@shamble/types";
import { beforeAll, expect, test } from "vitest";
import * as glue from "../pkg/sim_wasm.js";
import { initSync, panic_buffer, Sim, tick_hz } from "../pkg/sim_wasm.js";
import { SimHost } from "../src/host.ts";
import { MAX_BUNDLE_BYTES } from "../src/messages.ts";
import { MAX_TICKS_PER_WAKE } from "../src/pacing.ts";
import { PANIC_TEXT_ROOM, readPanicMessage, THROWN_TEXT_UNITS, trapMessage } from "../src/panic-message.ts";
import { copyBlock } from "../src/read-block.ts";
import { LOCAL_MAP } from "../src/recording.ts";
import { readPlainFile } from "./plain-file.ts";

const SEED = new Uint8Array(32).fill(7);
/**
 * A bundle the game's loader takes: the first recording's frozen content, committed beside it (any bundle the
 * loader takes would do here; the replay tests hold it to the recording).
 */
const BUNDLE = readPlainFile(new URL("../../../crates/devtools/recordings/", import.meta.url), "first-loop.content.json");
const PERIOD = 1000 / 30;
let wasm;

beforeAll(() => {
  wasm = initSync({ module: readFileSync(new URL("../pkg/sim_wasm_bg.wasm", import.meta.url)) });
});

/** The block as the host copies it: through a fresh view of the memory. */
function blockOf(sim) {
  const into = new ArrayBuffer(sim.block_len());
  copyBlock(wasm.memory, sim.block_ptr(), sim.block_len(), into);
  return into;
}
const tickOf = (buffer) => new DataView(buffer).getUint32(0, true);
/** One section of a block as its words, by the generated layout's own offsets. */
function wordsOf(buffer, section) {
  const { offset, fields } = BLOCK_LAYOUT[section];
  const view = new DataView(buffer);
  return Object.fromEntries(Object.entries(fields).map(([name, field]) => [name, view.getUint32(offset + field.offset, true)]));
}

test("a block written by Rust passes the page's layout check, from tick 0 on", () => {
  const sim = new Sim(SEED, 0, 0, BUNDLE);
  expect(tick_hz()).toBe(30);
  // The host's cap is a quarter of a second of the simulation's own tick rate (ADR 0004 part 5).
  expect(Math.floor(0.25 * tick_hz())).toBe(MAX_TICKS_PER_WAKE);
  // The generated layout and the Rust writer agree on the block's length: the last section's end, the shots'.
  expect(sim.block_len()).toBe(4112);
  const { shots } = BLOCK_LAYOUT;
  expect([BLOCK_BYTES, shots.offset + shots.rows * shots.stride]).toEqual([4112, 4112]);
  expect(checkLayoutHash(blockOf(sim))).toEqual({ ok: true });
  expect(tickOf(blockOf(sim))).toBe(0);
  sim.step(0);
  expect(checkLayoutHash(blockOf(sim))).toEqual({ ok: true });
  expect(new DataView(blockOf(sim)).getUint32(4, true)).toBe(LAYOUT_HASH);
});

test("the block holds the player's soldier: the header counts him, his row is his slot's, and the owner's part names it", () => {
  // Netcode-architect's S3 on the players' file. The numbers themselves are pinned natively (the row equals the
  // local server's soldier bit for bit); here the built file's writer and the generated layout must agree on where
  // they lie, a float and a byte among them.
  const sim = new Sim(SEED, 0, 0, BUNDLE);
  const { header, own, soldiers } = BLOCK_LAYOUT;
  const read = (view, section, name, row = 0) => {
    const { offset, type } = section.fields[name];
    const at = section.offset + row * section.stride + offset;
    return type === "u32" ? view.getUint32(at, true) : type === "f32" ? view.getFloat32(at, true) : view.getUint8(at);
  };
  // Before the first step there is no soldier: no row, and the owner's soldier is all ones.
  let view = new DataView(blockOf(sim));
  expect([read(view, header, "soldier_count"), read(view, own, "soldier")]).toEqual([0, 0xffff_ffff]);
  sim.step(0);
  // A cursor ray straight down onto the map, so that he holds an aim: a whole number of centimetres under it.
  sim.input(1, 0, 0, 0, 0, 0, 0, 3, 10, -4, 0, -1, 0);
  sim.step(0);
  view = new DataView(blockOf(sim));
  expect(read(view, header, "soldier_count")).toBe(1);
  // His id is his row's: the slot in the high 16 bits (slot 0), the generation in the low 16.
  const id = read(view, own, "soldier");
  expect([id >>> 16, read(view, soldiers, "id")]).toEqual([0, id]);
  // Occupied, alive and standing, not sprinting; his facing is a direction of length 1; his stamina is full.
  expect(read(view, soldiers, "flags")).toBe(0b0111);
  expect(Math.hypot(read(view, soldiers, "facing_x"), read(view, soldiers, "facing_z"))).toBeCloseTo(1, 6);
  expect([read(view, own, "stamina"), read(view, own, "own_flags")]).toEqual([255, 2]);
  // His first gun is in his hand and full, his SMG's 36 rounds, and no reload is under way.
  expect(["gun", "rounds", "reload"].map((name) => read(view, own, name))).toEqual([0, 36, 0]);
  expect(["aim_x", "aim_y", "aim_z"].map((name) => read(view, own, name))).toEqual([3, 0, -4]);
  for (const name of ["pos_x", "pos_y", "pos_z", "vel_x", "vel_y", "vel_z"]) expect(Number.isFinite(read(view, soldiers, name)), name).toBe(true);
  // Every other row is zero.
  const rest = new Uint8Array(blockOf(sim), soldiers.offset + soldiers.stride, (soldiers.rows - 1) * soldiers.stride);
  expect(rest.every((byte) => byte === 0)).toBe(true);
  sim.free();
});

test("two steps advance the tick by two, and each returns the next due time", () => {
  const sim = new Sim(SEED, 0, 0, BUNDLE);
  // The host's first rebase says when the first tick is due.
  expect(sim.rebase(1000)).toBeCloseTo(1000 + PERIOD, 9);
  expect(sim.step(1000 + PERIOD)).toBeCloseTo(1000 + 2 * PERIOD, 9);
  expect(sim.step(1000 + 2 * PERIOD)).toBeCloseTo(1000 + 3 * PERIOD, 9);
  expect(tickOf(blockOf(sim))).toBe(2);
  expect(sim.rebase(60_000)).toBeCloseTo(60_000 + PERIOD, 9);
});

test("what the host hands in comes back in the block: each button's count in its own byte, through the real messages", () => {
  const sim = new Sim(SEED, 0, 0, BUNDLE);
  sim.step(0);
  const counts = new Uint8Array(16);
  for (let button = 0; button < 16; button += 1) {
    // One press of this button on top of the ones before it, with only its own bit held (and bits above the
    // sixteenth, which are ignored).
    counts[button] = 1;
    const [p0, p1, p2, p3] = new Uint32Array(counts.buffer);
    sim.input(button + 1, (0xffff_0000 | (1 << button)) >>> 0, p0, p1, p2, p3, 0, 0, 0, 0, 0, 0, 0);
    sim.step(0);
    const block = blockOf(sim);
    expect(wordsOf(block, "echo"), `button ${button}`).toEqual({
      held: 1 << button,
      presses_0_3: p0,
      presses_4_7: p1,
      presses_8_11: p2,
      presses_12_15: p3,
    });
    // Sent and received climb with the ticks, nothing is refused, and this tick's command was built from this post.
    expect(wordsOf(block, "link")).toEqual({ sent: button + 1, received: button + 2, refused: 0, post_used: button + 1 });
  }
  // Any 15 numbers are taken: nothing in `input` can trap on what a page sent, a cursor ray of numbers that are
  // none, of infinities and of numbers no `f32` holds among them (netcode-architect's T2-15). The last post handed
  // in before a step counts, whatever its number: which post is the newest is the host's to say (host.ts), not the
  // Wasm's.
  sim.input(17, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
  const most = 0xffff_ffff;
  sim.input(most, most, most, most, most, most, most, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, 1e300, -1e300, Number.NaN, most, most);
  sim.step(0);
  expect(wordsOf(blockOf(sim), "echo").held).toBe(0xffff);
  expect(wordsOf(blockOf(sim), "link")).toMatchObject({ post_used: 0xffff_ffff, refused: 0 });
});

test("the move and the cursor's ray reach the simulation through the glue, each number in its place", () => {
  // The block shows neither yet, so the proof is the shared hash, which covers his held move and his aim: after one
  // step with the same 13 numbers two matches agree, and a change in any one of the seven new numbers parts them.
  // The ray goes down onto the test map's step from above it; the move's word is (-100, 37).
  const wish = [0x259c, 0.5, 10, 0.25, 0, -1, 0];
  const after = (numbers) => {
    const sim = new Sim(SEED, 0, 0, BUNDLE);
    sim.step(0);
    sim.input(1, 0, 0, 0, 0, 0, ...numbers);
    sim.step(0);
    const hash = sim.shared_hash();
    sim.free();
    return hash;
  };
  const base = after(wish);
  expect(after(wish)).toBe(base);
  expect(after([0, 0, 0, 0, 0, 0, 0])).not.toBe(base);
  // The move's two bytes swapped; then each ray number moved by enough to move the aim by whole centimetres (the
  // origin across the step's top, its height with a slanted direction, and the direction itself).
  expect(after([0x9c25, ...wish.slice(1)])).not.toBe(base);
  const slanted = [0x259c, 0.5, 10, 0.25, 0.01, -1, 0.02];
  const moved = [
    [0x259c, 0.75, 10, 0.25, 0, -1, 0],
    [0x259c, 0.5, 10, 0.5, 0, -1, 0],
    [0x259c, 0.5, 10, 0.25, 0.02, -1, 0],
    [0x259c, 0.5, 10, 0.25, 0, -1, 0.02],
    slanted,
    [0x259c, 0.5, 12, 0.25, 0.01, -1, 0.02],
    [0x259c, 0.5, 10, 0.25, 0.01, -1.25, 0.02],
  ].map(after);
  for (const hash of moved) expect(hash).not.toBe(base);
  expect(new Set(moved).size).toBe(moved.length);
  // A ray of numbers that are none is no ray: the state is the one with the move alone.
  expect(after([0x259c, Number.NaN, 10, 0.25, 0, -1, 0])).toBe(after([0x259c, 0, 0, 0, 0, 0, 0]));
});

test("after the memory grows between two steps, the next block is the block of a run without the growth", () => {
  const grown = new Sim(SEED, 0, 1024, BUNDLE);
  const plain = new Sim(SEED, 0, 1024, BUNDLE);
  grown.step(0);
  plain.step(0);
  // One copy before the growth, so a host that keeps its first view is caught here whatever ran before.
  expect(tickOf(blockOf(grown))).toBe(1);
  const kept = new Uint8Array(wasm.memory.buffer, grown.block_ptr(), grown.block_len());
  wasm.memory.grow(1);
  grown.step(0);
  plain.step(0);
  // A view kept from before the growth reads nothing: the host must make a fresh one on every copy.
  expect(kept.byteLength).toBe(0);
  expect(new Uint8Array(blockOf(grown))).toEqual(new Uint8Array(blockOf(plain)));
  expect(tickOf(blockOf(grown))).toBe(2);
});

test("padding makes the block longer and it still passes the check", () => {
  const sim = new Sim(SEED, 0, 65536, BUNDLE);
  expect(sim.block_len()).toBe(BLOCK_BYTES + 65536);
  sim.step(0);
  expect(checkLayoutHash(blockOf(sim))).toEqual({ ok: true });
});

/** What the constructor threw, or undefined when it made a match. */
function refusal(make) {
  try {
    make();
  } catch (error) {
    return error;
  }
  return undefined;
}

test("each class of refusal is an Error with a plain reason, never a trap, and the module still makes a match after them", () => {
  const encode = (text) => new TextEncoder().encode(text);
  // The frozen bundle with one value changed inside its map's text: an id the id grammar refuses, named in place.
  const frozen = new TextDecoder("utf-8", { fatal: true }).decode(BUNDLE);
  const renamed = frozen.replace('\\"id\\": \\"test-scene\\"', '\\"id\\": \\"Test-scene\\"');
  expect(renamed).not.toBe(frozen);
  // The frozen bundle with its map moved to another id, file and all: the loader takes it, and the match finds no
  // map of its own.
  const elsewhere = frozen.replace('"path": "maps/test-scene.json"', '"path": "maps/other.json"').replace('\\"id\\": \\"test-scene\\"', '\\"id\\": \\"other\\"');
  expect(elsewhere).not.toBe(frozen);
  const classes = [
    [() => new Sim(new Uint8Array(31), 0, 0, BUNDLE), "the match seed must be 32 bytes and is 31"],
    // Local play (0) and local play with the map's targets (1) are the two modes (the dummy and the hit): 2 is none.
    [() => new Sim(SEED, 2, 0, BUNDLE), "mode 2 does not exist: only local play (0) and local play with the map's targets (1)"],
    // The whole number counts: 256 must not be cut down to 0, which is local play.
    [() => new Sim(SEED, 256, 0, BUNDLE), "mode 256 does not exist"],
    [() => new Sim(SEED, 0, 0xffff_ffff, BUNDLE), "above the writer's cap"],
    // The content: no bundle's text, a document that is no bundle, a value of a file refused by its file and place,
    // and more bytes than the loader takes.
    [() => new Sim(SEED, 0, 0, encode("not a bundle")), /^the content is refused: /],
    [() => new Sim(SEED, 0, 0, encode("{}")), /^the content is refused: /],
    [() => new Sim(SEED, 0, 0, encode(renamed)), /^the content is refused: .+, in maps\/test-scene\.json, line \d+ column \d+, at id$/],
    [() => new Sim(SEED, 0, 0, new Uint8Array(MAX_BUNDLE_BYTES + 1)), `${MAX_BUNDLE_BYTES + 1} bytes, more than the ${MAX_BUNDLE_BYTES} allowed`],
    // Content the loader takes, without the map a local match is played on.
    [() => new Sim(SEED, 0, 0, encode(elsewhere)), 'the content holds no map "test-scene", the map a local match is played on'],
  ];
  for (const [make, reason] of classes) {
    const error = refusal(make);
    expect(error, String(reason)).toBeInstanceOf(Error);
    expect(error, String(reason)).not.toBeInstanceOf(WebAssembly.RuntimeError);
    expect(error.message).toMatch(reason);
  }
  // A key of 1 MiB: the sentence keeps the loader's bound, its echo of the key cut, and the Worker tells it whole.
  const long = refusal(() => new Sim(SEED, 0, 0, encode(`{"${"k".repeat(1 << 20)}": 1}`)));
  expect(long).toBeInstanceOf(Error);
  expect(long.message).toMatch(/^the content is refused: /);
  expect(long.message.length).toBeLessThanOrEqual(THROWN_TEXT_UNITS);
  expect(trapMessage({ buffer: new ArrayBuffer(0) }, 0, long)).toBe(long.message);
  // Nothing panicked, and the same module makes a match and runs it.
  expect(readPanicMessage(wasm.memory, panic_buffer())).toBe("");
  const sim = new Sim(SEED, 0, 0, BUNDLE);
  sim.step(0);
  expect(checkLayoutHash(blockOf(sim))).toEqual({ ok: true });
  expect(tickOf(blockOf(sim))).toBe(1);
});

test("the Worker's bound on a thrown text is the loader's own bound on its sentences, read from its source", () => {
  // Every byte of a loader's sentence is ASCII (one code unit each), so its byte bound is the Worker's code units.
  const source = readFileSync(new URL("../../../crates/content/src/error.rs", import.meta.url), "utf8");
  const bound = /^pub const MESSAGE_BYTES: usize = (\d+);$/m.exec(source);
  expect(bound, "MESSAGE_BYTES in crates/content/src/error.rs").not.toBeNull();
  expect(Number(bound?.[1])).toBe(THROWN_TEXT_UNITS);
});

test("the replays' map is the local match's own, read from the Rust source", () => {
  // recording.ts refuses a recording of any other map, because the match is always made on this one.
  const source = readFileSync(new URL("../../../crates/sim-wasm/src/lib.rs", import.meta.url), "utf8");
  const map = /^pub const LOCAL_MAP: &str = "([a-z0-9_-]+)";$/m.exec(source);
  expect(map, "LOCAL_MAP in crates/sim-wasm/src/lib.rs").not.toBeNull();
  expect(map?.[1]).toBe(LOCAL_MAP);
});

test("the Worker's cap on a bundle is the loader's own: one byte more is refused for its size, and the cap itself is not", () => {
  // The Worker refuses a bigger bundle before the glue copies it (messages.ts); the loader's own number is read here.
  expect(refusal(() => new Sim(SEED, 0, 0, new Uint8Array(MAX_BUNDLE_BYTES + 1))).message).toContain(
    `${MAX_BUNDLE_BYTES + 1} bytes, more than the ${MAX_BUNDLE_BYTES} allowed`,
  );
  // At the cap the size passes: zero bytes are refused for what they are, not for how many.
  const atCap = refusal(() => new Sim(SEED, 0, 0, new Uint8Array(MAX_BUNDLE_BYTES)));
  expect(atCap).toBeInstanceOf(Error);
  expect(atCap.message).not.toContain("more than the");
});

test("the panic hook's buffer stands from the module's start: no text, and its room said", () => {
  const ptr = panic_buffer();
  const header = new DataView(wasm.memory.buffer, ptr, 8);
  expect(header.getUint32(0, true)).toBe(0);
  // The room is written by the module's start function, which the glue runs as it instantiates the module: so
  // the hook is installed before any other export can run. (A trap's text itself: rules.test.mjs.)
  expect(header.getUint32(4, true)).toBe(1016);
  // The one number the Worker's reader holds a copy of.
  expect(PANIC_TEXT_ROOM).toBe(1016);
  expect(readPanicMessage(wasm.memory, ptr)).toBe("");
});

test("the players' Wasm is the file the built-file check walked, and it asks the host for the bindings' three calls only", () => {
  const bytes = readFileSync(new URL("../pkg/sim_wasm_bg.wasm", import.meta.url));
  // The stamp the build leaves after a clean walk of this file (build-checks.mjs, walkedStamp).
  const stamp = JSON.parse(readFileSync(new URL("../pkg/built-file-check.json", import.meta.url), "utf8"));
  expect(stamp.production).toBe(createHash("sha256").update(bytes).digest("hex"));
  // Node's own reading of the imports, beside the build's reader: an error's text, a throw, the table's set-up. No
  // clock, no randomness, no maths function of the host.
  const imports = WebAssembly.Module.imports(new WebAssembly.Module(bytes)).map(({ module, name, kind }) => `${kind} ${module} ${name}`);
  expect(imports.sort()).toEqual([
    "function ./sim_wasm_bg.js __wbg_Error_208446807d0d1e30",
    "function ./sim_wasm_bg.js __wbg___wbindgen_throw_4c88d8bf264fd984",
    "function ./sim_wasm_bg.js __wbindgen_init_externref_table",
  ]);
});

test("the glue exports what the Worker calls and nothing more", () => {
  // The two ways to load the module, the one type, and two calls asked once. The start function that installs the
  // panic hook is not among them: the glue runs it itself.
  expect(Object.keys(glue).sort()).toEqual(["Sim", "default", "initSync", "panic_buffer", "tick_hz"]);
  // The one type's own calls: a method added to the bindings shows here. `__destroy_into_raw` and `free` are
  // wasm-bindgen's own; only its dispose symbol is left out.
  const calls = Reflect.ownKeys(Sim.prototype).filter((name) => typeof name === "string");
  // `shared_hash` is the one read-only number a replay of a recorded match compares (his DEPART-3); no live tick
  // calls it (host.test.ts pins a live tick's calls). `tune_gun` is the gun panel's: one Wasm serves both builds, so
  // the players' file holds the call too, and no code of a production build calls it (build-checks.mjs's markers).
  expect(calls.sort()).toEqual(["__destroy_into_raw", "block_len", "block_ptr", "constructor", "free", "input", "rebase", "shared_hash", "step", "tune_gun"]);
  expect(Object.getOwnPropertyNames(Sim).filter((name) => !["length", "name", "prototype"].includes(name))).toEqual([]);
});

test("in the glue, each per-tick call reaches exactly one export", () => {
  const glue = readFileSync(new URL("../pkg/sim_wasm.js", import.meta.url), "utf8");
  // The replay's one number too: no argument, one export, so its shape is pinned and not only its name.
  const input = "input(post, held, p0, p1, p2, p3, movement, ox, oy, oz, dx, dy, dz, view_tick, view_fraction)";
  for (const [method, exported] of [[input, "sim_input"], ["step(now_ms)", "sim_step"], ["shared_hash()", "sim_shared_hash"]]) {
    const from = glue.indexOf(`    ${method} {`);
    expect(from, method).toBeGreaterThan(-1);
    const body = glue.slice(from, glue.indexOf("\n    }", from));
    expect(body.match(/wasm\.\w+/g), method).toEqual([`wasm.${exported}`]);
  }
});

test("a gun tuned on the built file: its four numbers in their places, a refused gun, and the content's own again", () => {
  // Which number reaches which place of which gun is held natively (sim-wasm's tune_gun.rs); here the built glue must
  // hand the gun's rank and the four on, the pace first, and bring the answer back. The bundle has one gun, so another
  // rank is refused.
  const sim = new Sim(SEED, 0, 0, BUNDLE);
  const shotTicks = (from, count) => {
    const ticks = [];
    for (let number = from; number < from + count; number += 1) {
      // The fire button held (bit 7).
      sim.input(number, 1 << 7, 0, 0, 0, 0, 0, 3, 10, -4, 0, -1, 0);
      sim.step(0);
      if (wordsOf(blockOf(sim), "header").shot_count > 0) ticks.push(number);
    }
    return ticks;
  };
  const gaps = (ticks) => ticks.slice(1).map((tick, at) => tick - ticks[at]);
  expect(sim.tune_gun(0, 0.2, 0, 0, 0.15)).toBe(true);
  const slow = gaps(shotTicks(1, 60));
  expect(slow.length).toBeGreaterThan(7);
  expect(new Set(slow)).toEqual(new Set([6]));
  // Refused whole: the pace stays. The first number is the pace, and the last is not.
  for (const four of [[Number.NaN, 0, 0, 0.15], [0.01, 0, 0, 0.15], [0.1, -1, 0, 0.15], [0.1, 0, 2, 0.15], [0.1, 0, 0, Number.POSITIVE_INFINITY]]) expect(sim.tune_gun(0, ...four), String(four)).toBe(false);
  for (const rank of [1, 2, 2 ** 32 - 1]) expect(sim.tune_gun(rank, 0.1, 0, 0, 0.2), `rank ${rank}`).toBe(false);
  expect(new Set(gaps(shotTicks(61, 60)).slice(1))).toEqual(new Set([6]));
  expect(sim.tune_gun(0, 0.1, 0, 0, 0.2)).toBe(true);
  expect(new Set(gaps(shotTicks(121, 60)).slice(1))).toEqual(new Set([3]));
  sim.free();
});

test("the host on the real Wasm: two calls per tick, one transferred block per tick, each passing the check", () => {
  const sim = new Sim(SEED, 0, 0, BUNDLE);
  const calls = { input: 0, step: 0, rebase: 0, block_ptr: 0, block_len: 0 };
  const counted = Object.fromEntries(
    ["input", "step", "rebase", "block_ptr", "block_len"].map((name) => [
      name,
      (...args) => {
        if (name in calls) calls[name] += 1;
        return sim[name](...args);
      },
    ]),
  );
  const clock = { now: 1000 };
  const posts = [];
  let timer;
  const host = new SimHost(
    counted,
    {
      memory: wasm.memory,
      panicBuffer: panic_buffer(),
      now: () => clock.now,
      timeOrigin: 0,
      post: (message, transfer) => posts.push(structuredClone(message, { transfer })),
      setTimer: (run, delayMs) => ((timer = { run, at: clock.now + delayMs }), 1),
      clearTimer: () => (timer = undefined),
      hardwareConcurrency: 1,
      crossOriginIsolated: false,
    },
    tick_hz(),
  );
  host.start();
  // A whole post: the keys, a move ((-100, 37) as its word) and a cursor ray down onto the map.
  host.onMessage({ type: "input", post: 9, held: 0x21, p0: 1, p1: 0, p2: 0, p3: 0, move: 0x259c, ox: 0.5, oy: 10, oz: 0.25, dx: 0, dy: -1, dz: 0, viewTick: 1, viewFraction: 9, returned: [] });
  for (let i = 0; i < 30; i += 1) {
    // Half-way the memory grows: the host itself must copy through a fresh view from then on (PM-0002-6).
    if (i === 15) wasm.memory.grow(1);
    clock.now = timer.at;
    timer.run();
  }
  expect(posts.filter((post) => post.type === "error")).toEqual([]);
  const blocks = posts.filter((post) => post.type === "block");
  expect(blocks.map((block) => tickOf(block.buffer))).toEqual(Array.from({ length: 30 }, (_, i) => i + 1));
  for (const block of blocks) expect(checkLayoutHash(block.buffer)).toEqual({ ok: true });
  expect(calls).toEqual({ input: 30, step: 30, rebase: 1, block_ptr: 1, block_len: 1 });
  // The post reached the local server through the real messages and came back: held, pressed once, and used.
  const last = blocks.at(-1).buffer;
  expect(wordsOf(last, "echo")).toMatchObject({ held: 0x21, presses_0_3: 1 });
  expect(wordsOf(last, "link")).toEqual({ sent: 29, received: 30, refused: 0, post_used: 9 });
  expect(host.stats()).toMatchObject({ ticks: 30, undetached: 0, maxTicksInOneWake: 1, drops: 0 });
});
