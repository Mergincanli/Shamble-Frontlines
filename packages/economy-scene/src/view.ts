// What the economy scene's Worker tells its page, the page's words for it, and the one shape of the bridge's `Scene`
// that the host needs (crates/economy-bridge: every member a plain number). The host (bridge-host.ts) is written
// against `SceneLike`, so the package's own type checks and tests read it before any build, with a fake; the glue the
// build writes meets the same shape where the Worker (worker.ts) and the e2e bridge spec (bridge.spec.ts) hand it over.

/** The rules' clock and the viewer's money, as the page shows them. */
export interface SceneView {
  readonly kind: "view";
  readonly tick: number;
  readonly wallet: number;
}

/** The rules did not start: the reason, in plain words. */
export interface SceneFailure {
  readonly kind: "failure";
  readonly reason: string;
}

export type WorkerToPage = SceneView | SceneFailure;

/** The members of the bridge's `Scene` that the host calls. */
export interface SceneLike {
  step(ticks: number): number;
  tick(): number;
  wallet(): number;
  tick_hz(): number;
}

/** The status line before the rules' first view. */
export const STARTING = "Starting the rules...";
/** The status line once the Worker has failed. */
export const STOPPED = "The scene's Worker stopped.";
/** The status line for a message of neither shape. */
export const UNREAD = "The scene's Worker sent something this page does not read.";

/** Whether a message from the scene's Worker has one of the two shapes above: the page shows nothing else. */
export function isWorkerToPage(data: unknown): data is WorkerToPage {
  if (typeof data !== "object" || data === null) return false;
  const message = data as Record<string, unknown>;
  if (message["kind"] === "view") return Number.isSafeInteger(message["tick"]) && Number.isSafeInteger(message["wallet"]);
  if (message["kind"] === "failure") return typeof message["reason"] === "string";
  return false;
}

/** The status line's words for a message of the Worker. */
export function words(message: WorkerToPage): string {
  return message.kind === "view" ? `Tick ${message.tick}, wallet ${message.wallet} credits` : `The rules did not start: ${message.reason}`;
}
