// The tool's keys (EDITOR_V2.md section 8, E2; plan-e2 section 2, "The inspector"): V, B, R and S (E3b) pick the tools,
// T turns the selected ramp or spawn a quarter, Delete removes the selection, Ctrl+Z undoes, Ctrl+Shift+Z and Ctrl+Y redo, Home frames
// the level, [ and ] step the snap finer and coarser, G turns the snap on or off, P shows or hides the test pawn (E4),
// Escape drops what the mouse is doing.
// A key is the page's only while no text box has the focus (as the game's keys, boot.ts: a key typed into a box is the
// box's); a checkbox (the bar's Snap) takes no typed text, so a key pressed on it is the page's. Letters are read
// as the keyboard's layout writes them, as the browser's own undo reads them, and a Mac's Command key stands for Ctrl.
// A held key repeats only undo and redo. On Windows, AltGr is Ctrl and Alt together, so a letter with both is a typed
// character, never a command; [ and ] are taken whatever writes them, as some layouts write them with AltGr.

/** What a key asks of the page. */
export type KeyAction = "select" | "box" | "ramp" | "spawn" | "turn" | "remove" | "undo" | "redo" | "frame" | "finer" | "coarser" | "snap" | "pawn" | "cancel";

/** The members of a key event the page reads. */
export interface KeyLike {
  readonly key: string;
  readonly ctrlKey: boolean;
  readonly metaKey: boolean;
  readonly shiftKey: boolean;
  readonly altKey: boolean;
  readonly repeat: boolean;
}

/** The letters pressed alone, without a modifier, and what each asks. */
const LETTERS: Readonly<Record<string, KeyAction>> = { v: "select", b: "box", r: "ramp", s: "spawn", t: "turn", g: "snap", p: "pawn" };

/** The keys pressed alone, by their names, and what each asks. */
const NAMED: Readonly<Record<string, KeyAction>> = { Delete: "remove", Home: "frame", Escape: "cancel" };

/** What `event` asks of the page, or null when it asks nothing. */
export function keyAction(event: KeyLike): KeyAction | null {
  if (event.key === "[" || event.key === "]") return event.repeat || event.metaKey ? null : event.key === "[" ? "finer" : "coarser";
  const letter = event.key.length === 1 ? event.key.toLowerCase() : "";
  // Ctrl or Command, one of the two, and no Alt: a command key.
  if (event.ctrlKey !== event.metaKey && !event.altKey) {
    if (letter === "z") return event.shiftKey ? "redo" : "undo";
    return letter === "y" && !event.shiftKey ? "redo" : null;
  }
  if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return null;
  if (Object.hasOwn(NAMED, event.key)) return NAMED[event.key] ?? null;
  return event.shiftKey ? null : (LETTERS[letter] ?? null);
}

/**
 * Whether a key event's target is a box the person types into: an input other than a checkbox, a text area, a list or
 * an editable element, or anything inside one. The page then leaves the key to the box.
 */
export function typing(target: unknown): boolean {
  if (typeof target !== "object" || target === null || !("closest" in target) || typeof target.closest !== "function") return false;
  const box: unknown = target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])');
  if (typeof box !== "object" || box === null) return false;
  return !("type" in box && box.type === "checkbox");
}
