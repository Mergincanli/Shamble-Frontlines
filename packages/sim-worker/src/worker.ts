// The Worker's entry: it loads the Wasm, draws the match seed and hands everything else to the host (host.ts). The
// page never touches the Wasm: it starts this Worker, posts its newest input each frame and receives one block per
// tick (ADR 0002 part 5).
import init, { panic_buffer, Sim, tick_hz } from "../pkg/sim_wasm.js";
import { type HostEnv, SimHost } from "./host.ts";
import { isPageToWorker, MODE_LOCAL_TARGETS, type PageToWorker, type WorkerToPage } from "./messages.ts";
import { trapMessage } from "./panic-message.ts";
import type { LinearMemory } from "./read-block.ts";

// Written into the code by the build (the page's vite.config.mjs, `define`): the literal `false` in a production
// build, so the replay's branch below, and the file it loads, are cut out of the players' Worker.
declare const __SHAMBLE_DEVTOOLS__: boolean;

/** Whoever takes the page's messages once a match runs: the live host, or a development build's replay. */
let host: { onMessage(data: unknown): void } | undefined;
/** The live match's host, kept by its own type: a replay ends it before it takes the Worker over. */
let live: SimHost | undefined;
let starting = false;
let replayAsked = false;
let hiddenWhileLoading = false;
/** The Wasm's memory and its panic buffer, once it is loaded: a trap while the match is made is read from them. */
let loaded: { memory: LinearMemory; panicBuffer: number } | undefined;

function tell(message: WorkerToPage, transfer: ArrayBuffer[] = []): void {
  postMessage(message, transfer);
}

/** What a host needs of the Worker around it, the same for the live match and for a replay. */
function hostEnv(wasmSide: { memory: LinearMemory; panicBuffer: number }): HostEnv {
  return {
    ...wasmSide,
    now: () => performance.now(),
    timeOrigin: performance.timeOrigin,
    post: tell,
    setTimer: (run, delayMs) => setTimeout(run, delayMs),
    clearTimer: (id) => clearTimeout(id),
    hardwareConcurrency: navigator.hardwareConcurrency,
    crossOriginIsolated,
  };
}

async function start(padBytes: number, bundle: ArrayBuffer): Promise<void> {
  const wasm = await init();
  const wasmSide = { memory: wasm.memory, panicBuffer: panic_buffer() };
  loaded = wasmSide;
  // The seed is drawn here and goes nowhere else: no message carries it and nothing logs it (ADR 0004 part 8).
  const seed = crypto.getRandomValues(new Uint8Array(32));
  // The content crosses once, here: the game's loader takes the bundle whole or the constructor throws its reason.
  // Every local match, the level tool's Play and its check among them, holds the map's targets (DUMMY-SPAWN (c),
  // a default for his veto): a map with none plays alone, and this mode refuses nothing local play alone takes.
  const sim = new Sim(seed, MODE_LOCAL_TARGETS, padBytes, new Uint8Array(bundle));
  seed.fill(0);
  live = new SimHost(sim, hostEnv(wasmSide), tick_hz());
  host = live;
  live.start();
  if (hiddenWhileLoading) live.onMessage({ type: "visibility", hidden: true });
}

/**
 * Development builds only: the replay of a recorded match in this Worker (replay-host.ts, loaded here and nowhere
 * else). The files are read and checked first; then the match is made on the recording's public test seed and its
 * frozen content, never on a match's own seed.
 */
async function startReplay(data: Extract<PageToWorker, { type: "replay" }>, wasmSide: { memory: LinearMemory; panicBuffer: number }): Promise<void> {
  const { prepareReplay, ReplayHost } = await import("./replay-host.ts");
  const bundle = new Uint8Array(data.bundle);
  const prepared = await prepareReplay(new Uint8Array(data.recording), bundle, new Uint8Array(data.hashes), data.steps, tick_hz());
  // The match is made in the mode the recording names: a dummy's match is never replayed alone.
  const sim = new Sim(prepared.recording.seed, prepared.recording.mode, 0, bundle);
  const replay = new ReplayHost(sim, hostEnv(wasmSide), tick_hz(), prepared);
  host = replay;
  replay.start();
  // The tab may have been hidden while the files were read: the replay then starts paused, as a match does.
  if (hiddenWhileLoading) replay.onMessage({ type: "visibility", hidden: true });
}

addEventListener("message", (event: MessageEvent<unknown>) => {
  const data = event.data;
  if (__SHAMBLE_DEVTOOLS__ && isPageToWorker(data) && data.type === "replay") {
    // Only while the live match runs, and only once: one match per Worker, and a replay is the Worker's last.
    const running = live;
    const wasmSide = loaded;
    if (running === undefined || wasmSide === undefined || replayAsked || host !== running) {
      tell({ type: "error", message: "a replay takes the place of a running match, once: there is none to end" });
      return;
    }
    replayAsked = true;
    // A match that had trapped is not built on: its instance may hold half-written state.
    if (!running.end()) {
      tell({ type: "error", message: "the match had stopped: no replay is made on its instance" });
      return;
    }
    host = undefined;
    hiddenWhileLoading = false;
    // One catch for the whole start (the file's load, both digests, the match's making, its first calls): the page
    // is told, as when a match's own start fails, and is never left waiting for a verdict.
    startReplay(data, wasmSide).catch((error: unknown) => {
      tell({ type: "error", message: trapMessage(wasmSide.memory, wasmSide.panicBuffer, error) });
    });
    return;
  }
  if (host !== undefined) {
    host.onMessage(data);
    return;
  }
  if (!isPageToWorker(data)) {
    tell({ type: "error", message: "the Worker got a message it does not know" });
  } else if (data.type === "start" && !starting) {
    starting = true;
    start(data.padBytes, data.bundle).catch((error: unknown) => {
      // Before the Wasm is loaded there is no buffer to read: an empty memory reads as no text.
      const { memory, panicBuffer } = loaded ?? { memory: { buffer: new ArrayBuffer(0) }, panicBuffer: 0 };
      tell({ type: "error", message: trapMessage(memory, panicBuffer, error) });
    });
  } else if (data.type === "visibility") {
    // The tab may be hidden while the Wasm loads: the match then starts paused.
    hiddenWhileLoading = data.hidden;
  } else if (__SHAMBLE_DEVTOOLS__ && data.type === "tune-gun") {
    // Between two matches: the live one has ended and the replay's files are being read.
    tell({ type: "gun-tuned", refusal: "no match is running: there is no gun to tune" });
  }
});
