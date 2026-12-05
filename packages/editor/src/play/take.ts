// The play tab's half of the hand-over (open.ts holds the tool's half): the tab says it is ready to the page that
// opened it, takes that page's first message from this origin as the one, and runs the game's very start on the level
// it holds, judged by the start's own size rule. The message is read as untrusted: own properties only, the kind
// exactly, the bundle a plain ArrayBuffer. A tab with no opener (one no tool opened, or one reloaded after its take,
// which let its opener go), a level that never comes (the tool answers a tab once), and a message that holds none are
// each said in fixed words, and nothing starts.
import type * as Start from "@shamble/client/start";
import { type HandOver, ownValue, PLAY_KIND, READY_KIND } from "./open.ts";

/** What the play tab takes of the game's start (`@shamble/client/start`, the tool's door): the start, its size rule. */
export type Door = Pick<typeof Start, "startGame" | "contentInHand">;

/** What the play tab says, in fixed words: no tool opened it, the level has not come, the message held none. */
export const NO_OPENER = "No level tool opened this tab, so it has no level to play: open editor.html and press Play there.";
export const WAITING = "Waiting for the level from the level tool. If no game starts, close this tab and press Play in the tool again.";
export const NOT_A_LEVEL = "The level tool's message held no level, so nothing starts: close this tab and press Play in the tool again.";

/** What `takeBundle` uses of the play tab's window. */
export interface PlayWindow {
  readonly location: { readonly origin: string };
  opener: { postMessage(message: unknown, targetOrigin: string): void } | null;
  addEventListener(type: "message", listener: (event: HandOver) => void): void;
  removeEventListener(type: "message", listener: (event: HandOver) => void): void;
}

/** What `takeBundle` does on the play tab's page: says a sentence, as text, and makes the game's canvas. */
export interface PlayPage {
  say(text: string): void;
  canvas(): void;
}

/**
 * Takes the level from the page that opened this tab, and starts the game on it. The ready goes to the opener alone
 * (`targetOrigin` this origin, never "*"). A message from another window or origin is passed over and the listener
 * stays; the opener's first message from this origin is the one: taken or refused, the listener goes. Taken, the
 * opener is let go (the tab needs it no more), the canvas made, and the start called with the level as the start's own
 * `contentInHand` judged it: the only way this tab makes the content the start runs on.
 */
export function takeBundle(win: PlayWindow, start: Door, page: PlayPage): void {
  const opener = win.opener;
  if (opener === null) {
    page.say(NO_OPENER);
    return;
  }
  page.say(WAITING);
  const own = win.location.origin;
  const taken = (event: HandOver): void => {
    if (event.source !== opener || event.origin !== own) return;
    win.removeEventListener("message", taken);
    const bundle = ownValue(event.data, "bundle");
    if (ownValue(event.data, "kind") !== PLAY_KIND || !(bundle instanceof ArrayBuffer)) {
      page.say(NOT_A_LEVEL);
      return;
    }
    const fetched = start.contentInHand(bundle);
    if (!fetched.ok) {
      page.say(`The level did not start: ${fetched.problem}`);
      return;
    }
    win.opener = null;
    page.canvas();
    void start.startGame(() => Promise.resolve(fetched));
  };
  win.addEventListener("message", taken);
  opener.postMessage({ kind: READY_KIND }, own);
}
