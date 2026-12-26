// The actions' table (change-set 4d, the sights), and the buttons' one numbering on every side: the page's actions,
// the simulation's five buttons (crates/sim/src/world.rs) and the recordings' scripts (crates/devtools/src/
// scripts.rs), whose buttons are the page's (4A-TE-4C's pin). Plain JavaScript, as input/move.test.mjs is: it reads
// Rust's source with Node's own module, and the page's packages have no Node types.
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { ACTIONS, actionBit, BINDINGS, BUTTON_NAMES, mouseHeld, mouseOf, PAGE_ACTIONS } from "./actions.ts";
import { MIDDLE_BUTTON, MIDDLE_HELD } from "./pointer.ts";

const read = (path) => readFileSync(new URL(`../../../../crates/${path}`, import.meta.url), "utf8");
const SOURCES = { world: read("sim/src/world.rs"), scripts: read("devtools/src/scripts.rs") };

/** One constant's text after its `=`, or an error that names it. */
function constant(text, declared) {
  const found = new RegExp(`^${declared} = ([^;]+);$`, "m").exec(text)?.[1];
  if (found === undefined) throw new Error(`no constant \`${declared}\` was found`);
  return found;
}

/**
 * The tie, over the two sources' text and the page's actions: how many constants it read, or an error that names
 * the first that does not hold. A function of its inputs, so the second test can hand it one thing changed.
 */
function tie(sources, actions) {
  const place = (action) => {
    if (!actions.includes(action)) throw new Error(`the page has no action "${action}"`);
    return actions.indexOf(action);
  };
  // The simulation's six buttons are the actions' places.
  const sim = { BUTTON_JUMP: "jump", BUTTON_SPRINT: "sprint", BUTTON_AIM: "aim", BUTTON_FIRE: "fire", BUTTON_RELOAD: "reload", BUTTON_SWAP: "swap" };
  for (const [name, action] of Object.entries(sim)) {
    const value = constant(sources.world, `pub const ${name}: usize`);
    if (value !== String(place(action))) throw new Error(`${name} is ${value}, and the page's "${action}" is button ${place(action)}`);
  }
  // The scripts' buttons: the four moves typed as the page's bits, the other four taken from the simulation.
  const scripts = { W: "forward", A: "left", S: "back", D: "right" };
  for (const [name, action] of Object.entries(scripts)) {
    const value = constant(sources.scripts, `const ${name}: u32`);
    if (value !== `1 << ${place(action)}`) throw new Error(`the scripts' ${name} is ${value}, and the page's "${action}" is button ${place(action)}`);
  }
  const taken = { "SPACE_BUTTON: usize": "sim::BUTTON_JUMP", "SPACE: u32": "1 << SPACE_BUTTON", "SHIFT: u32": "1 << sim::BUTTON_SPRINT", "AIM: u32": "1 << sim::BUTTON_AIM", "FIRE: u32": "1 << sim::BUTTON_FIRE" };
  for (const [name, want] of Object.entries(taken)) {
    const value = constant(sources.scripts, `const ${name}`);
    if (value !== want) throw new Error(`the scripts' ${name} is ${value}, not ${want}`);
  }
  return Object.keys(sim).length + Object.keys(scripts).length + Object.keys(taken).length;
}

test("the table binds every action once or more, no key or mouse button twice, and names each button for the diagram", () => {
  expect([...ACTIONS]).toEqual(["forward", "left", "back", "right", "jump", "sprint", "aim", "fire", "reload", "swap"]);
  expect([...PAGE_ACTIONS]).toEqual(["turn"]);
  expect(BINDINGS.map((row) => row.action).filter((action, at, all) => all.indexOf(action) === at)).toEqual([...ACTIONS, ...PAGE_ACTIONS]);
  const bound = BINDINGS.map((row) => ("key" in row ? `key ${row.key}` : `mouse ${row.mouse}`));
  expect(new Set(bound).size).toBe(bound.length);
  expect(bound).toEqual(["key KeyW", "key KeyA", "key KeyS", "key KeyD", "key Space", "key ShiftLeft", "key ShiftRight", "mouse 2", "mouse 0", "key KeyR", "key KeyQ", "mouse 1"]);
  expect([...BUTTON_NAMES]).toEqual(["W", "A", "S", "D", "Space", "Shift", "RMB", "LMB", "R", "Q"]);
  expect(ACTIONS.map(actionBit)).toEqual([1, 2, 4, 8, 16, 32, 64, 128, 256, 512]);
});

test("the aim is the right mouse button and no key (his ROWS-6-7); fire is the left one and no key; the camera turns on the middle one (his CAM-TURN)", () => {
  expect(BINDINGS.filter((row) => row.action === "aim")).toEqual([{ action: "aim", name: "RMB", mouse: 2 }]);
  expect(BINDINGS.filter((row) => row.action === "fire")).toEqual([{ action: "fire", name: "LMB", mouse: 0 }]);
  expect(BINDINGS.filter((row) => row.action === "turn")).toEqual([{ action: "turn", name: "MMB", mouse: 1 }]);
  expect([mouseOf("aim"), mouseOf("fire"), mouseOf("turn"), mouseOf("jump")]).toEqual([2, 0, 1, -1]);
  // A pointer event numbers a button one way as the one that changed and another way among those held.
  expect([0, 1, 2, 3, 4].map(mouseHeld)).toEqual([1, 4, 2, 8, 16]);
  expect([MIDDLE_BUTTON, MIDDLE_HELD]).toEqual([1, 4]);
});

test("the buttons are numbered alike by the page, the simulation and the recordings' scripts", () => {
  expect(tie(SOURCES, ACTIONS)).toBe(15);
});

test("the tie refuses a number moved on any side, and a constant it cannot find, each by name", () => {
  const changed = (source, from, to) => {
    expect(SOURCES[source].split(from), from).toHaveLength(2);
    return { ...SOURCES, [source]: SOURCES[source].replace(from, () => to) };
  };
  const swapped = ["forward", "left", "back", "right", "jump", "aim", "sprint", "fire", "reload", "swap"];
  expect(() => tie(SOURCES, swapped)).toThrow('BUTTON_SPRINT is 5, and the page\'s "sprint" is button 6');
  expect(() => tie(SOURCES, ACTIONS.slice(0, 6))).toThrow('the page has no action "aim"');
  expect(() => tie(SOURCES, ACTIONS.slice(0, 7))).toThrow('the page has no action "fire"');
  expect(() => tie(changed("world", "pub const BUTTON_FIRE: usize = 7;", "pub const BUTTON_FIRE: usize = 8;"), ACTIONS)).toThrow("BUTTON_FIRE is 8");
  expect(() => tie(changed("world", "pub const BUTTON_RELOAD: usize = 8;", "pub const BUTTON_RELOAD: usize = 9;"), ACTIONS)).toThrow("BUTTON_RELOAD is 9");
  expect(() => tie(changed("world", "pub const BUTTON_AIM: usize = 6;", "pub const BUTTON_AIM: usize = 7;"), ACTIONS)).toThrow("BUTTON_AIM is 7");
  expect(() => tie(changed("world", "pub const BUTTON_JUMP: usize = 4;", "pub const JUMP: usize = 4;"), ACTIONS)).toThrow("no constant `pub const BUTTON_JUMP: usize` was found");
  expect(() => tie(changed("scripts", "const D: u32 = 1 << 3;", "const D: u32 = 1 << 2;"), ACTIONS)).toThrow("the scripts' D is 1 << 2");
  expect(() => tie(changed("scripts", "const AIM: u32 = 1 << sim::BUTTON_AIM;", "const AIM: u32 = 1 << 6;"), ACTIONS)).toThrow("the scripts' AIM: u32 is 1 << 6, not 1 << sim::BUTTON_AIM");
  expect(() => tie(changed("scripts", "const SHIFT: u32 = 1 << sim::BUTTON_SPRINT;", "const SHIFT: u32 = 1 << sim::BUTTON_JUMP;"), ACTIONS)).toThrow("the scripts' SHIFT: u32 is");
  expect(() => tie(changed("scripts", "const FIRE: u32 = 1 << sim::BUTTON_FIRE;", "const FIRE: u32 = 1 << sim::BUTTON_AIM;"), ACTIONS)).toThrow("the scripts' FIRE: u32 is 1 << sim::BUTTON_AIM, not 1 << sim::BUTTON_FIRE");
});
