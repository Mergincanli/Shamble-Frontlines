// The tool's files (EDITOR_V2.md section 8, E2; plan-e2 section 2, "No step loses work"): a new level, a level's text
// copied, and a pasted text opened. Copy writes the game's own form of the level (level.ts, `saveLevel`) and counts as
// saved only once the text is copied: by the clipboard, or by his own copy from the box the page shows when the browser
// keeps the clipboard closed. Open makes a new history from a text (history.ts, `openHistory`), or refuses the text in
// fixed words and changes nothing; the page asks first when the level holds changes not copied (NOT_SAVED). A new
// level is 60 m by 60 m and 20 m high, its ground at the centre, with one spawn there. Nothing is kept in the browser
// (EDITOR_V2.md:303).
import { canonicalOf } from "@shamble/client/canonical-text";
import { MAP_FORMAT, MAP_VERSION } from "@shamble/client/map";
import { type History, openHistory } from "../document/history.ts";

/** The page's first line: the build's own test scene is open. */
export const SCENE_OPEN = "The game's test scene is open. New gives an empty level; Open takes a level's text.";
/** A new level is open. */
export const NEW_OPEN = "A new level is open: 60 m by 60 m, with one spawn at its centre.";
/** A pasted text is open. */
export const OPENED = "The level is open.";
/** A pasted text is open, and its text was not in the game's own form. */
export const REWRITTEN = "The level is open. Its text was not in the game's own form: Copy gives it in that form.";
/** The clipboard took the level's text, or he copied it from the box. */
export const COPIED = "The level's text is copied.";
/** The browser kept the clipboard closed: the text waits in the box. */
export const COPY_BY_HAND = "The browser keeps the clipboard closed to this page: the level's text is in the box, selected. Copy it with Ctrl+C.";
/** The question before New or Open replaces a level whose changes are not copied. */
export const NOT_SAVED = "This level has changes that are not copied. Leave them?";
/** The start of the line when the build's content did not come, and no level was open: a new one opens. */
export const NO_CONTENT = "The build's content did not load, so the game check stays off and a new level is open: ";
/** The start of the line when the build's content did not come after New or Open made a level: that level stays. */
export const NO_CONTENT_KEPT = "The build's content did not load, so the game check stays off; the open level stays as it is: ";

/** The text of a new level, in the game's own form. */
export function newLevelText(): string {
  return canonicalOf({
    format: MAP_FORMAT,
    version: MAP_VERSION,
    id: "new-level",
    bounds: { min: [-30, 0, -30], max: [30, 20, 30] },
    spawns: [{ id: "spawn_1", at: [0, 0, 0], facing_deg: 0 }],
    shapes: [],
    regions: [],
  });
}

/** A text opened: its history and the sentence that says so, or why it is no level. */
export type FromText = { readonly ok: true; readonly history: History; readonly sentence: string } | { readonly ok: false; readonly problem: string };

/** Opens a pasted text as a new history. */
export function openFromText(text: string): FromText {
  const opened = openHistory(text);
  if (!opened.ok) return opened;
  return { ok: true, history: opened.history, sentence: opened.rewritten ? REWRITTEN : OPENED };
}

/** The clipboard as the page writes to it (`navigator.clipboard`), when the browser offers one. */
export interface ClipboardLike {
  writeText(text: string): Promise<void>;
}

/** Copies `text`: "copied" when the clipboard took it, "by hand" when there is none or the browser refused. */
export async function copyLevel(text: string, clipboard: ClipboardLike | undefined): Promise<"copied" | "by hand"> {
  if (clipboard === undefined) return "by hand";
  try {
    await clipboard.writeText(text);
    return "copied";
  } catch {
    return "by hand";
  }
}
