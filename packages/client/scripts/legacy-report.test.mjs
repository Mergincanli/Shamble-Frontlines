// The old tuning's report (PM-0005-14): every value of the committed file has its fate and holds to it, and each way
// it can go wrong stops the report.
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";
import { committed, FATES, report } from "./legacy-report.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

test("every value of the old tuning file is accounted for, in these numbers", () => {
  const { rows, counts } = committed();
  // `waits` is not yet mapped: PM-0005-14 stays open until its slices bring those in.
  expect(counts).toEqual([
    "docs/legacy-tuning.json b04b370b06a02c3ae010502e93859fb46dddfe6ed2a9105def1356ca03888d97",
    "gameplay 493: converted 6, dropped 39, kept 18, replaced 25, waits feel 18, waits guns 131, waits picture 14, waits shoot-2 9, waits slice-2 115, waits slice-4 98, waits slice-5 1, waits throw 19",
    "simulation 20: dropped 7, replaced 1, waits shoot-2 12",
    "progression 212: converted 10, dropped 8, kept 25, waits feel 17, waits picture 2, waits shoot-2 1, waits slice-4 149",
    "look 2011: look 2011",
    "empty 8: look 8",
    "state 21: state 21",
    "map change 59: look 4, map 25, state 30",
    "function 36: look 35, state 1",
  ]);
  expect(rows).toHaveLength(2757 + 8 + 59 + 36);
  // A row says where the old game has the value, what it was, where it went and what it is there.
  expect(rows).toContain("WEAPONS[2].damage\tshamble-core.js:108\tgameplay\tkept\t8\tcontent/weapons/smg.json#damage\t8\tthe same");
  expect(rows).toContain("WEAPONS[0].damage\tshamble-core.js:108\tgameplay\twaits guns\t34\tguns\t-\twith each gun");
  expect(rows).toContain("T.lookLerp\tshamble-core.js:66\tgameplay\treplaced\t9\tcontent/camera/follow.json#look_follow_rate_per_s\t5\tLOOK-FOLLOW");
});

test("a decision the list names is one of the recorded ones", () => {
  const decisions = ["docs/DECISIONS.md", "docs/archive/DECISIONS-to-2026-12-02.md"].map((file) => readFileSync(path.join(root, file), "utf8")).join("\n");
  const named = new Set(readFileSync(FATES, "utf8").split("\n").filter((line) => !line.startsWith("#")).flatMap((line) => line.split("\t")[3]?.match(/\b[A-Z]+(-[A-Z]+)+\b/g) ?? []));
  expect([...named].sort()).toEqual(["AMMO-HALF", "HIT-SHAPE", "LOOK-FOLLOW", "SPREAD-SIGHTS"]);
  for (const name of named) expect(decisions, name).toContain(`· ${name}**`);
});

const table = (group, values) => ({ where: "old.js:1", group, look_brief_pending: false, values });
const OLD = {
  tables: {
    T: table("gameplay", { speed: 6.3, turn: Math.PI / 2, gravity: 24, stepUp: 0.55, scatter: 0.06 }),
    GUNS: table("gameplay", [{ damage: 34 }, { damage: 8, auto: true }]),
    ANIM: table("look", { step: 0.3, parts: {} }),
  },
  boot_changes: { "a map": [{ path: "T.speed", from: 6.3, to: 7 }] },
  skipped: ["ANIM.make (function)"],
};
const LIST = ["T.speed\tkept\tnew.json#speed\tthe same", "T.turn\tconverted\tnew.json#turn_deg\tdegrees", "T.gravity\twaits\tslice-2\tlater", "T.stepUp\tdropped\t-\tnever read", "T.scatter\treplaced\tnew.json#guns[0].scatter\tA-WORD",
  "GUNS[*].damage\twaits\tguns\twith each gun", "GUNS[1].damage\tkept\tnew.json#guns[0].damage\tthe same", "GUNS[*].auto\twaits\tshoot-2\tlater", "ANIM.**\tlook\t-\tits proof", "boot T\tmap\t-\tits own"];
const NEW = { speed: 6.3, turn_deg: 90, guns: [{ damage: 8, scatter: 0 }] };
const made = ({ old = {}, list = LIST, now = NEW } = {}) => report(Buffer.from(JSON.stringify({ ...OLD, ...old })), list.join("\n"), () => now);
/** The list with one line changed. */
const but = (at, line) => LIST.map((one) => (one.startsWith(`${at}\t`) ? line : one));

test("an exact place wins over the whole list's line, and the rest keep theirs", () => {
  const { rows, counts } = made();
  expect(rows.filter((row) => row.startsWith("GUNS")).map((row) => row.split("\t")[3])).toEqual(["waits guns", "kept", "waits shoot-2"]);
  expect(counts.slice(1)).toEqual(["gameplay 8: converted 1, dropped 1, kept 2, replaced 1, waits guns 1, waits shoot-2 1, waits slice-2 1", "look 1: look 1", "empty 1: look 1", "map change 1: map 1", "function 1: look 1"]);
});

test("what does not add up stops the report", () => {
  const grown = (group) => ({ ...OLD.tables, T: table("gameplay", { ...OLD.tables.T.values, ...group }) });
  // A value planted in a table, one planted in a list's new place, a table and a map's change nobody listed.
  expect(() => made({ old: { tables: grown({ planted: 1 }) } })).toThrow("T.planted is not accounted for");
  expect(() => made({ old: { tables: { ...OLD.tables, GUNS: table("gameplay", [{ damage: 34 }, { damage: 8, auto: true }, { mag: 1 }]) } } })).toThrow("GUNS[2].mag is not accounted for");
  expect(() => made({ old: { tables: { ...OLD.tables, NEW: table("look", { a: 1 }) } } })).toThrow("NEW.a is not accounted for");
  expect(() => made({ old: { boot_changes: { "a map": [{ path: "GUNS[0].damage", from: 1, to: 2 }] } } })).toThrow("a map GUNS[0].damage is not accounted for");
  // A kept value one step of a double off, and one kept as text; a rule's value off; a replaced one that is still the old.
  expect(() => made({ now: { ...NEW, speed: 6.300000000000001 } })).toThrow("T.speed: kept, but 6.3 became 6.300000000000001");
  expect(() => made({ now: { ...NEW, speed: "6.3" } })).toThrow("T.speed: 6.3 against 6.3");
  expect(() => made({ now: { ...NEW, turn_deg: 90.001 } })).toThrow("T.turn: degrees of 1.5707963267948966 is 90, not 90.001");
  expect(() => made({ now: { ...NEW, guns: [{ damage: 8, scatter: 0.06 }] } })).toThrow("T.scatter: replaced, but still 0.06");
  expect(() => made({ now: { ...NEW, turn_deg: undefined } })).toThrow("new.json has no value at turn_deg");
  // The list's own faults: a line that matches nothing, a path twice, a part missing, a whole table where its group may not.
  expect(() => made({ list: [...LIST, "T.gone\twaits\tslice-2\tlater"] })).toThrow("lines that match nothing: T.gone");
  expect(() => made({ list: [...LIST, LIST[0]] })).toThrow("a path twice");
  expect(() => made({ list: but("T.speed", "T.speed\tkept\tnew.json#speed") })).toThrow("not its four parts");
  expect(() => made({ list: [...LIST, "T.**\twaits\tslice-2\tlater"] })).toThrow("T.** may not be waits");
  expect(() => made({ list: [...LIST.slice(5), "T.**\tlook\t-\tits proof"] })).toThrow("T.speed is not accounted for");
  // A fate, a time or a reason that is none.
  for (const line of ["T.stepUp\tdropped\t-\tno use for it", "T.stepUp\twaits\tsomeday\tlater", "T.stepUp\tlost\t-\tnever read", "T.stepUp\treplaced\tnew.json#speed\tbetter so"]) {
    expect(() => made({ list: but("T.stepUp", line) }), line).toThrow("no such fate, time or reason");
  }
});
