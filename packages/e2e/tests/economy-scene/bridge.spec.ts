// The economy scene's bridge (crates/economy-bridge) as the built page's Worker runs it, without a browser: the glue and
// the WebAssembly a development build writes into packages/economy-scene/pkg/ (build.mjs, buildEconomyBridge), loaded
// in Node from that folder and run through the scene's own host (bridge-host.ts). The rules as they are answer, by the
// tuning table's own numbers: the viewer starts with the start credits, the clock moves by the ticks taken, one call
// takes at most a minute of ticks, and the silo pays at the end of its period. A rules change that breaks the bridge
// fails here as it fails the crate's native tests. And the WebAssembly imports only its glue's three functions: no
// clock, no randomness, no call into this machine. Not in tests/node/: that project runs before any build.
import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import type * as Glue from "../../../economy-scene/pkg/economy_bridge.js";
import { POST_MS, runHost, ticksPerPost } from "../../../economy-scene/src/bridge-host.ts";
import type { WorkerToPage } from "../../../economy-scene/src/view.ts";
import { needsBuild } from "../skeleton/report.ts";

const pkg = new URL("../../../economy-scene/pkg/", import.meta.url);

/** The built glue, initialised from the built WebAssembly's bytes; a missing build fails the test. */
async function built(): Promise<typeof Glue> {
  needsBuild();
  // Not a name the type checker follows: the module exists only once a build has made it. Its type is the glue's own.
  const address = new URL("economy_bridge.js", pkg).href;
  const glue = (await import(address)) as typeof Glue;
  glue.initSync({ module: readFileSync(new URL("economy_bridge_bg.wasm", pkg)) });
  return glue;
}

test("the viewer starts with the table's start credits; the clock moves by the ticks taken, at most a minute a call", async () => {
  const { Scene } = await built();
  const scene = new Scene();
  expect(scene.tick()).toBe(1);
  expect(scene.start_credits()).toBeGreaterThan(0);
  expect(scene.wallet()).toBe(scene.start_credits());
  expect(scene.step(5)).toBe(5);
  expect(scene.tick()).toBe(6);
  expect(scene.step(0)).toBe(0);
  expect(scene.step(4_294_967_295)).toBe(60 * scene.tick_hz());
  expect(scene.tick()).toBe(6 + 60 * scene.tick_hz());
  scene.free();
});

test("the silo pays the viewer at the end of its period, by the table's numbers, and not a tick before", async () => {
  const { Scene } = await built();
  const scene = new Scene();
  const period = scene.silo_period_ticks();
  expect(period).toBeGreaterThan(scene.tick() + 1);
  scene.step(period - scene.tick() - 1);
  expect(scene.wallet()).toBe(scene.start_credits());
  scene.step(1);
  expect(scene.tick()).toBe(period);
  expect(scene.wallet()).toBe(scene.start_credits() + scene.silo_credits());
  scene.free();
});

test("the scene's host runs the real bridge: its first view at once, then one view a post with the clock moved", async () => {
  const { Scene } = await built();
  const probe = new Scene();
  const [start, step] = [probe.start_credits(), ticksPerPost(probe.tick_hz())];
  probe.free();
  const posted: WorkerToPage[] = [];
  const timers: [number, () => void][] = [];
  runHost(() => new Scene(), (message) => posted.push(message), (ms, run) => timers.push([ms, run]));
  expect(posted).toEqual([{ kind: "view", tick: 1, wallet: start }]);
  expect(timers.map(([ms]) => ms)).toEqual([POST_MS]);
  timers[0]?.[1]();
  timers[0]?.[1]();
  expect(posted).toEqual([
    { kind: "view", tick: 1, wallet: start },
    { kind: "view", tick: 1 + step, wallet: start },
    { kind: "view", tick: 1 + 2 * step, wallet: start },
  ]);
});

test("the bridge's WebAssembly imports only its glue's three functions: no clock, no randomness, no call into this machine", () => {
  needsBuild();
  // Copied into a plain ArrayBuffer: the type checker refuses a Buffer here, whose memory may be shared.
  const bytes = new Uint8Array(readFileSync(new URL("economy_bridge_bg.wasm", pkg)));
  const imports = WebAssembly.Module.imports(new WebAssembly.Module(bytes));
  expect(imports.map(({ module, name, kind }) => `${module} ${name} ${kind}`).sort()).toEqual([
    "./economy_bridge_bg.js __wbg_Error_208446807d0d1e30 function",
    "./economy_bridge_bg.js __wbg___wbindgen_throw_4c88d8bf264fd984 function",
    "./economy_bridge_bg.js __wbindgen_init_externref_table function",
  ]);
  // Each is a function of the glue's own import object, not one the page or the machine hands in.
  const glue = readFileSync(new URL("economy_bridge.js", pkg), "utf8");
  for (const { name } of imports) expect(glue, name).toContain(`${name}: function(`);
});
