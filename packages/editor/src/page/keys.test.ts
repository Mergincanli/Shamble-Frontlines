// The tool's keys (keys.ts): every key the plan names maps to its action, alone or with Ctrl or a Mac's Command as
// written; a held key repeats undo and redo alone; AltGr's letters (Ctrl and Alt together) and Shift's capitals are
// typed characters, never commands; and a key typed into a box is the box's, while a key pressed on a checkbox (the
// bar's Snap) is the page's.
import { describe, expect, test } from "vitest";
import { type KeyLike, keyAction, typing } from "./keys.ts";

const key = (name: string, held: Partial<Omit<KeyLike, "key">> = {}): KeyLike => ({
  key: name,
  ctrlKey: held.ctrlKey ?? false,
  metaKey: held.metaKey ?? false,
  shiftKey: held.shiftKey ?? false,
  altKey: held.altKey ?? false,
  repeat: held.repeat ?? false,
});

describe("each key asks what the plan names, and nothing else asks anything", () => {
  test("the tools, the turn, removal, framing, the snap steps, the snap on or off, the pawn and Escape, pressed alone", () => {
    const alone: [string, string][] = [
      ["v", "select"],
      ["b", "box"],
      ["r", "ramp"],
      ["s", "spawn"],
      ["t", "turn"],
      ["Delete", "remove"],
      ["Home", "frame"],
      ["[", "finer"],
      ["]", "coarser"],
      ["g", "snap"],
      ["p", "pawn"],
      ["Escape", "cancel"],
    ];
    for (const [name, action] of alone) expect(keyAction(key(name)), name).toBe(action);
    // Caps Lock writes capitals without Shift: the same tools.
    expect(keyAction(key("V"))).toBe("select");
    expect(keyAction(key("B"))).toBe("box");
    expect(keyAction(key("G"))).toBe("snap");
    expect(keyAction(key("P"))).toBe("pawn");
  });

  test("undo and redo, with Ctrl or with Command, and held down they repeat", () => {
    for (const held of [{ ctrlKey: true }, { metaKey: true }]) {
      expect(keyAction(key("z", held))).toBe("undo");
      expect(keyAction(key("Z", { ...held, shiftKey: true }))).toBe("redo");
      expect(keyAction(key("y", held))).toBe("redo");
      expect(keyAction(key("z", { ...held, repeat: true }))).toBe("undo");
      expect(keyAction(key("y", { ...held, repeat: true }))).toBe("redo");
    }
  });

  test("no command: other letters, Shift's capitals, a held tool key, AltGr's letters, Ctrl with Command, Ctrl with a tool key", () => {
    const none: KeyLike[] = [
      key("x"),
      key("q"),
      key("Enter"),
      key("Backspace"),
      key("V", { shiftKey: true }),
      key("b", { repeat: true }),
      key("Delete", { repeat: true }),
      key("z", { ctrlKey: true, altKey: true }),
      key("y", { ctrlKey: true, altKey: true }),
      key("z", { ctrlKey: true, metaKey: true }),
      key("Y", { ctrlKey: true, shiftKey: true }),
      key("v", { ctrlKey: true }),
      key("b", { altKey: true }),
      key("Delete", { ctrlKey: true }),
      key("[", { repeat: true }),
      key("]", { metaKey: true }),
      key("Escape", { repeat: true }),
      key("G", { shiftKey: true }),
      key("g", { ctrlKey: true }),
      key("g", { metaKey: true }),
      key("g", { altKey: true }),
      key("g", { ctrlKey: true, altKey: true }),
      key("g", { repeat: true }),
      key("s", { ctrlKey: true }),
      key("s", { altKey: true }),
      key("s", { repeat: true }),
      key("P", { shiftKey: true }),
      key("p", { ctrlKey: true }),
      key("p", { repeat: true }),
    ];
    for (const each of none) expect(keyAction(each), JSON.stringify(each)).toBeNull();
  });

  test("[ and ] are taken whatever writes them, AltGr included", () => {
    expect(keyAction(key("[", { ctrlKey: true, altKey: true }))).toBe("finer");
    expect(keyAction(key("]", { ctrlKey: true, altKey: true }))).toBe("coarser");
  });
});

describe("a key typed into a box is the box's", () => {
  /** A stand-in for an element: `closest` finds a match, of that `type`, when the element is inside one of `inside`. */
  const element = (inside: readonly string[], type = "text"): { closest(selector: string): object | null } => ({
    closest: (selector) => (selector.split(", ").some((part) => inside.some((tag) => part.startsWith(tag))) ? { type } : null),
  });

  test("inside an input, a text area, a list or an editable element, the key is typing; elsewhere it is not", () => {
    for (const inside of ["input", "textarea", "select", "[contenteditable]"]) expect(typing(element([inside])), inside).toBe(true);
    expect(typing(element([]))).toBe(false);
  });

  test("a checkbox takes no typed text, so a key pressed on it is the page's; a text box's key is still the box's", () => {
    expect(typing(element(["input"], "checkbox"))).toBe(false);
    expect(typing(element(["input"], "text"))).toBe(true);
    expect(typing(element(["input"], "search"))).toBe(true);
  });

  test("a target that is no element is no box", () => {
    for (const target of [null, undefined, "input", 3, {}, { closest: "input" }]) expect(typing(target), String(target)).toBe(false);
  });
});
