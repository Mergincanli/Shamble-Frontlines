// A soldier's flag bits mean the same on every side (FLAG-BITS, from change-set 4c-2's close: engine-architect's F-a
// with netcode-architect's D4): in the simulation's row (crates/sim/src/soldiers.rs), on the wire
// (crates/protocol/src/messages.rs), in the block's row and the owner's byte (crates/client-endpoint/src/block.rs)
// and on the page (rows.ts). The layout's hash covers names, types and offsets, never what a bit means, so this
// test reads Rust's constants from their source and holds the page's to them. Plain JavaScript, as
// input/move.test.mjs is: it reads the sources with Node's own module, and the page's packages have no Node types.
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import * as rows from "./rows.ts";

const read = (path) => readFileSync(new URL(`../../../../crates/${path}`, import.meta.url), "utf8");
const SOURCES = {
  soldiers: read("sim/src/soldiers.rs"),
  messages: read("protocol/src/messages.rs"),
  block: read("client-endpoint/src/block.rs"),
};

/** Two lists of names hold the same names, or an error that says which list lacks which name. */
function same(what, got, want) {
  const lacks = want.filter((name) => !got.includes(name));
  const extra = got.filter((name) => !want.includes(name));
  if (lacks.length > 0 || extra.length > 0 || new Set(got).size !== got.length) {
    throw new Error(`${what}: lacks [${lacks.join(", ")}], has beside them [${extra.join(", ")}] (${got.join(", ")})`);
  }
}

/** The names a constant is the union of: `A | B | C` up to its semicolon, on however many lines rustfmt lays it. */
function union(text, name) {
  const body = new RegExp(`^(?:pub )?const ${name}: u8 =([^;]+);`, "m").exec(text)?.[1];
  if (body === undefined) throw new Error(`no constant ${name} was found`);
  return body.split("|").map((part) => part.trim());
}

/**
 * The tie, over the three sources' text and the page's exports: how many flags each side has, or an error that
 * names the first thing that does not hold. A function of its inputs, so that the test below can hand it a source
 * with one thing changed and see it refused.
 */
function tie(sources, page) {
  // The simulation's flags: every `pub const NAME: u8 = 1 << n;` of soldiers.rs, and ALL_FLAGS holds each of them.
  const state = new Map();
  for (const [, name, shift] of sources.soldiers.matchAll(/^pub const (\w+): u8 = 1 << (\d+);$/gm)) state.set(name, 1 << Number(shift));
  same("ALL_FLAGS in soldiers.rs against the flags above it", union(sources.soldiers, "ALL_FLAGS"), [...state.keys()]);
  const every = [...state.values()].reduce((all, bit) => all | bit, 0);
  if (new Set(state.values()).size !== state.size) throw new Error("two flags of soldiers.rs share a bit");

  // The wire's: every `pub const SOLDIER_NAME: u8 = n;` of messages.rs, the same names with the same bits, and its
  // mask is all of them.
  const wire = new Map();
  for (const [, name, value] of sources.messages.matchAll(/^pub const (SOLDIER_\w+): u8 = (\d+);$/gm)) wire.set(name, Number(value));
  const mask = wire.get("SOLDIER_FLAGS");
  wire.delete("SOLDIER_FLAGS");
  same("the wire's flags (messages.rs) against the simulation's (soldiers.rs)", [...wire.keys()], [...state.keys()].map((name) => `SOLDIER_${name}`));
  for (const [name, bit] of state) {
    if (wire.get(`SOLDIER_${name}`) !== bit) throw new Error(`SOLDIER_${name} is ${wire.get(`SOLDIER_${name}`)} on the wire, and ${name} is ${bit} in the simulation`);
  }
  if (mask !== every) throw new Error(`SOLDIER_FLAGS is ${mask}, and the flags together are ${every}`);

  // The block's row hands the wire's bits through ROW_FLAG_BITS, so the page's row flags are those names with the
  // wire's values: no more, no fewer.
  const shown = union(sources.block, "ROW_FLAG_BITS");
  for (const name of shown) if (!wire.has(name)) throw new Error(`ROW_FLAG_BITS in block.rs names ${name}, which the wire does not have`);
  same("the page's row flags (rows.ts) against ROW_FLAG_BITS in block.rs", Object.keys(page).filter((name) => name.startsWith("SOLDIER_")), shown);
  for (const name of shown) if (page[name] !== wire.get(name)) throw new Error(`${name} is ${page[name]} on the page and ${wire.get(name)} on the wire`);

  // The owner's byte: block.rs's own `const OWN_NAME: u8 = n;`, the same names and bits on the page.
  const own = new Map();
  for (const [, name, value] of sources.block.matchAll(/^const (OWN_\w+): u8 = (\d+);$/gm)) own.set(name, Number(value));
  same("the page's owner flags (rows.ts) against block.rs's", Object.keys(page).filter((name) => name.startsWith("OWN_")), [...own.keys()]);
  for (const [name, bit] of own) if (page[name] !== bit) throw new Error(`${name} is ${page[name]} on the page and ${bit} in block.rs`);
  return { state: state.size, wire: wire.size, row: shown.length, own: own.size };
}

test("a soldier's flag bits are the same in the simulation, on the wire, in the block and on the page", () => {
  // How many it found on each side: a list read as empty would tie to anything.
  // The row shows one fewer than the wire has: the lock of his sprint is the owner's alone to see.
  expect(tie(SOURCES, rows)).toEqual({ state: 6, wire: 6, row: 5, own: 2 });
});

test("the tie bites: a flag changed, added or dropped on one side alone is refused by its name", () => {
  /** The sources with one piece of one file replaced; the piece must be there. */
  const planted = (file, from, to) => {
    if (!SOURCES[file].includes(from)) throw new Error(`${file} does not hold the piece to change: ${from}`);
    return { ...SOURCES, [file]: SOURCES[file].replace(from, to) };
  };
  // A bit moved on the wire alone; a flag the simulation gains and its mask does not; a flag the wire lacks.
  expect(() => tie(planted("messages", "pub const SOLDIER_SPRINTING: u8 = 8;", "pub const SOLDIER_SPRINTING: u8 = 64;"), rows)).toThrow("SOLDIER_SPRINTING is 64 on the wire");
  expect(() => tie(planted("soldiers", "pub const SPRINT_LOCKED: u8 = 1 << 4;", "pub const SPRINT_LOCKED: u8 = 1 << 4;\npub const PLANTED: u8 = 1 << 6;"), rows)).toThrow("ALL_FLAGS in soldiers.rs against the flags above it: lacks [PLANTED]");
  expect(() => tie(planted("messages", "pub const SOLDIER_SPRINT_LOCKED: u8 = 16;\n", ""), rows)).toThrow("lacks [SOLDIER_SPRINT_LOCKED]");
  expect(() => tie(planted("messages", "pub const SOLDIER_FLAGS: u8 = 63;", "pub const SOLDIER_FLAGS: u8 = 31;"), rows)).toThrow("SOLDIER_FLAGS is 31");
  // Aiming on the wire at the bit the lock of his sprint has.
  expect(() => tie(planted("messages", "pub const SOLDIER_AIMING: u8 = 32;", "pub const SOLDIER_AIMING: u8 = 16;"), rows)).toThrow("SOLDIER_AIMING is 16 on the wire, and AIMING is 32 in the simulation");
  // The block's row shows one flag fewer than the page reads, or the lock, which the page does not read from a row;
  // the owner's byte moves a bit.
  expect(() => tie(planted("block", " | SOLDIER_AIMING;", ";"), rows)).toThrow("has beside them [SOLDIER_AIMING]");
  expect(() => tie(planted("block", " | SOLDIER_AIMING;", " | SOLDIER_AIMING | SOLDIER_SPRINT_LOCKED;"), rows)).toThrow("against ROW_FLAG_BITS in block.rs: lacks [SOLDIER_SPRINT_LOCKED]");
  expect(() => tie(planted("block", "const OWN_AIM_HELD: u8 = 2;", "const OWN_AIM_HELD: u8 = 4;"), rows)).toThrow("OWN_AIM_HELD is 2 on the page and 4 in block.rs");
  // The page alone: a bit moved, and a flag Rust does not have.
  expect(() => tie(SOURCES, { ...rows, SOLDIER_GROUNDED: 8 })).toThrow("SOLDIER_GROUNDED is 8 on the page and 4 on the wire");
  expect(() => tie(SOURCES, { ...rows, OWN_PLANTED: 4 })).toThrow("has beside them [OWN_PLANTED]");
});
