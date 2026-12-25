// The movement table the test pawn and the metrics gym are sized by (E4; table.ts): the real table,
// content/movement/soldier.json, read whole by the game's own readMovement through the door; none and two tables, and
// files that only look like one, refused in the tool's own words; a table the game's reading refuses, or a text that is
// no JSON, said in the game's own sentence. And the pick tied to the page's (content.ts, `readContent`): on the
// recording's bundle (crates/devtools/recordings/first-loop.content.json, which holds the scene and the camera the page
// needs beside its table) with none, one and two tables, both refuse or both take, and the table taken is the one the
// page draws the soldier and aims by.
import { readFileSync } from "node:fs";
import { canonicalOf } from "@shamble/client/canonical-text";
import { BUNDLE_FORMAT, BUNDLE_VERSION, readBundle } from "@shamble/client/map";
import { describe, expect, test } from "vitest";
import * as Content from "../../../client/src/app/content.ts";
import { NO_TABLE, tableOf } from "./table.ts";

const TABLE = readFileSync(new URL("../../../../content/movement/soldier.json", import.meta.url), "utf8");
const RECORDED = readFileSync(new URL("../../../../crates/devtools/recordings/first-loop.content.json", import.meta.url), "utf8");
const bytes = (text: string): Uint8Array => new TextEncoder().encode(text);
const refused = (problem: string) => ({ ok: false, problem });

/** A bundle in the game's form from files in the order given. */
const bundleOf = (files: readonly (readonly [string, string])[]): string =>
  canonicalOf({ files: files.map(([path, text]) => ({ path, text })), format: BUNDLE_FORMAT, version: BUNDLE_VERSION });

/** A bundle's files, path to text, as the page reads them, or a failed test. */
function filesOf(text: string): ReadonlyMap<string, string> {
  const read = readBundle(bytes(text));
  if (!read.ok) throw new Error(read.problem);
  return read.value;
}

/** The real table's text with its parsed tree changed by `change`. */
function changed(change: (tree: Record<string, unknown>) => void): string {
  const tree = JSON.parse(TABLE) as Record<string, unknown>;
  change(tree);
  return JSON.stringify(tree);
}

describe("the movement table the pawn and the gym are sized by", () => {
  test("is the real table read whole, every number its file holds, by the game's own reading", () => {
    const { format, version, ...table } = JSON.parse(TABLE) as Record<string, unknown>;
    expect([format, version]).toEqual([Content.MOVEMENT_FORMAT, Content.MOVEMENT_VERSION]);
    expect(tableOf(new Map([["movement/soldier.json", TABLE]]))).toEqual({ ok: true, value: table });
    expect(tableOf(new Map([["maps/test-scene.json", "{}"], ["movement/heavy.json", TABLE]]))).toEqual({ ok: true, value: table });
  });

  test("is refused in the tool's own words when the content holds none, two, or files that only look like one", () => {
    expect(tableOf(new Map())).toEqual(refused(NO_TABLE));
    expect(tableOf(new Map([["movement/soldier.json", TABLE], ["movement/second.json", TABLE]]))).toEqual(refused(NO_TABLE));
    const lookalikes = ["movements/soldier.json", "soldier.json", "maps/movement/soldier.json", "Movement/soldier.json"];
    expect(tableOf(new Map(lookalikes.map((path) => [path, TABLE])))).toEqual(refused(NO_TABLE));
  });

  test("is refused in the game's own sentence when the one table does not read, a text that is no JSON too", () => {
    const texts = [
      changed((tree) => (tree.version = Content.MOVEMENT_VERSION - 1)),
      changed((tree) => (tree.format = "shamble-map")),
      changed((tree) => (tree.extra_m = 1)),
      changed((tree) => delete tree.step_up_m),
      changed((tree) => (tree.step_up_m = "0.55")),
      "not json",
      "",
      "null",
      "[]",
    ];
    for (const text of texts) expect(tableOf(new Map([["movement/soldier.json", text]])), text).toEqual(refused(Content.NOT_THE_MOVEMENT));
  });
});

describe("the pick is the page's own: on the recording's bundle, the tool and the page refuse or take together", () => {
  const recorded = [...filesOf(RECORDED)];
  const table = filesOf(RECORDED).get("movement/soldier.json") ?? "";
  const others = recorded.filter(([path]) => !path.startsWith("movement/"));
  const cases: readonly (readonly [string, readonly (readonly [string, string])[], boolean])[] = [
    ["no table", others, false],
    ["one table", recorded, true],
    ["one table under another name", [...others, ["movement/heavy.json", table]], true],
    ["one table that does not read", [...others, ["movement/soldier.json", changed((tree) => delete tree.gun_height_m)]], false],
    ["two tables", [...recorded, ["movement/second.json", table]], false],
  ];

  test("each bundle, and the table taken is the one the page draws the soldier and aims by", () => {
    expect(table).not.toBe("");
    for (const [name, files, takes] of cases) {
      const text = bundleOf(files);
      const page = Content.readContent(bytes(text));
      const tool = tableOf(filesOf(text));
      expect([page.ok, tool.ok], name).toEqual([takes, takes]);
      if (!page.ok || !tool.ok) continue;
      expect(tool.value.body_height_m, name).toBe(page.value.picture.bodyHeightM);
      expect([tool.value.gun_height_m, tool.value.aim_dead_zone_m], name).toEqual([page.value.sights.gunHeightM, page.value.sights.closeAimM]);
    }
  });
});
