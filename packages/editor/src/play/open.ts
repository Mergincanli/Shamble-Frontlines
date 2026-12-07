// The level tool's Play (EDITOR_V2.md section 8, L2 and E3; route (b), lane 1's default with his veto open; his PLAY-TAB
// keep): the tool's page opens a tab of its own page in play mode (`editor.html#play`) and hands that tab the level's
// bundle once, by a message to it alone: since E3 the play copy of the level on the page, or of "Play from here"'s
// level (page/tool.ts). The tab takes it (take.ts) and runs the game's very start on it (`@shamble/client/start`).
// Closing the tab ends the match with it (end.ts), and the tool's page is back as he left it: its Play button on again,
// nothing else touched. The window and the page are parameters, so the tests hand fakes (play.test.ts; no DOM library).

/** The play tab's address: the tool's own page with this fragment, which main.ts reads once as the page loads. */
export const PLAY_HASH = "#play";
/** The kind of the one message that hands the tab its level: `{ kind: PLAY_KIND, bundle }`, the buffer transferred. */
export const PLAY_KIND = "shamble-play";
/** The kind of the tab's ready, posted to the page that opened it once the game's start has loaded. */
export const READY_KIND = "shamble-play-ready";

/**
 * What the tool's page says, in fixed words: the tab refused, open, closed. Since E3 they name the level on the page,
 * which Play plays (art-director's AD-E2-1 on E2 asked them to say what plays; defaults for his veto); the tool's bar
 * keeps them to one row (page/tool.css).
 */
export const PLAY_BLOCKED = "The browser blocked the play tab: allow pop-ups for this page, then press Play again.";
export const PLAYING = "The level plays in its own tab: close that tab to come back here.";
export const PLAY_CLOSED = "The play tab is closed: you are back where you were.";
/** The Play button's title: what Play plays, said before a press. */
export const PLAY_TITLE = "Plays the level on this page in its own tab, from its first spawn, ringed in the plan view.";

/** A message as either side reads it: the window it came from, that window's origin, and its data, untrusted. */
export interface HandOver {
  readonly source: unknown;
  readonly origin: string;
  readonly data: unknown;
}

/** What `openPlay` uses of the tab it opened. */
export interface PlayTab {
  readonly closed: boolean;
  postMessage(message: unknown, options: { targetOrigin: string; transfer: Transferable[] }): void;
}

/** What `openPlay` uses of the tool's window. */
export interface ToolWindow {
  readonly location: { readonly origin: string; readonly href: string };
  open(url: string): PlayTab | null;
  addEventListener(type: "message", listener: (event: HandOver) => void): void;
  removeEventListener(type: "message", listener: (event: HandOver) => void): void;
  requestAnimationFrame(callback: () => void): number;
}

/** What `openPlay` does on the tool's page: says a sentence, as text, and turns the Play button on or off. */
export interface ToolPage {
  say(text: string): void;
  enable(on: boolean): void;
}

/** A message's own data property `name`: never one a prototype holds or a getter makes; nothing for no object. */
export function ownValue(data: unknown, name: string): unknown {
  return typeof data === "object" && data !== null ? Object.getOwnPropertyDescriptor(data, name)?.value : undefined;
}

/**
 * Plays `bundle` in a tab of the tool's own page. Called in the Play button's click itself, so the browser counts the
 * tab as asked for: `open` runs before anything waits, with the address alone (no window features, so no `noopener`:
 * the tab must reach this page to say it is ready). A refused tab is said on the page, and the button stays on. The
 * ready is taken only from the tab this call opened and from this page's own origin, once; the answer goes to that tab
 * alone (`targetOrigin` this origin, never "*"), as a copy of the bytes, transferred, so the tool keeps its own for
 * the next play. While the tab is open its `closed` is read each frame; once it is closed, the button is on again.
 */
export function openPlay(win: ToolWindow, bundle: ArrayBuffer, page: ToolPage): void {
  const address = new URL(win.location.href);
  address.hash = PLAY_HASH;
  const tab = win.open(address.href);
  if (tab === null) {
    page.say(PLAY_BLOCKED);
    return;
  }
  page.enable(false);
  page.say(PLAYING);
  const own = win.location.origin;
  const ready = (event: HandOver): void => {
    if (event.source !== tab || event.origin !== own || ownValue(event.data, "kind") !== READY_KIND) return;
    win.removeEventListener("message", ready);
    const copy = bundle.slice(0);
    tab.postMessage({ kind: PLAY_KIND, bundle: copy }, { targetOrigin: own, transfer: [copy] });
  };
  win.addEventListener("message", ready);
  const watch = (): void => {
    if (!tab.closed) {
      win.requestAnimationFrame(watch);
      return;
    }
    win.removeEventListener("message", ready);
    page.enable(true);
    page.say(PLAY_CLOSED);
  };
  win.requestAnimationFrame(watch);
}
