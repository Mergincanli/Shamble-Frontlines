// The economy scene's host, which its Worker runs (worker.ts): it starts the bridge's `Scene`, steps the rules in
// whole ticks at their own rate ten times a second, and posts what the page shows. It imports nothing from pkg/ and
// names no global of the Worker: the Worker hands it the maker of the `Scene`, its post and its timer, so the
// package's type checks and tests read it before any build, and the browser spec runs it on the built glue
// (packages/e2e/tests/economy-scene/bridge.spec.ts).
import type { SceneLike, WorkerToPage } from "./view.ts";

/** How often the host steps the rules and posts a view, in milliseconds: ten times a second. */
export const POST_MS = 100;

/** The ticks one post takes at the rules' rate: never none, so the clock always moves. */
export function ticksPerPost(tickHz: number): number {
  return Math.max(1, Math.round((tickHz * POST_MS) / 1000));
}

/** What the page shows of the scene now. */
export function viewOf(scene: SceneLike): WorkerToPage {
  return { kind: "view", tick: scene.tick(), wallet: scene.wallet() };
}

/**
 * Starts the scene with `make` and posts its first view at once; then each time `every` runs its callback, steps the
 * rules by one post's ticks and posts again. A scene that does not start is one failure posted, with its reason, and
 * no timer.
 */
export function runHost(make: () => SceneLike, post: (message: WorkerToPage) => void, every: (ms: number, run: () => void) => void): void {
  let scene: SceneLike;
  try {
    scene = make();
  } catch (error) {
    post({ kind: "failure", reason: error instanceof Error ? error.message : String(error) });
    return;
  }
  const started = scene;
  const ticks = ticksPerPost(started.tick_hz());
  post(viewOf(started));
  every(POST_MS, () => {
    started.step(ticks);
    post(viewOf(started));
  });
}
