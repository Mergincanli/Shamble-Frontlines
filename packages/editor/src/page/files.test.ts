// The tool's files (files.ts): a new level opens, keeps every rule, is already in the game's own form and is what the
// plan says (60 m by 60 m and 20 m high, one spawn at its centre, nothing else); a pasted text opens with the right
// sentence or is refused in open's own words; and Copy says "copied" only when the clipboard took the text.
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { NOT_JSON } from "../document/level.ts";
import { boundsProblem, spawnProblem } from "../document/rules.ts";
import { copyLevel, newLevelText, OPENED, openFromText, REWRITTEN } from "./files.ts";

const SCENE = readFileSync(new URL("../../../../content/maps/test-scene.json", import.meta.url), "utf8");

describe("a new level", () => {
  test("opens in the game's own form, keeps every rule, and is 60 m by 60 m and 20 m high with one spawn at its centre", () => {
    const opened = openFromText(newLevelText());
    if (!opened.ok) throw new Error(opened.problem);
    expect(opened.sentence).toBe(OPENED);
    const { level } = opened.history;
    expect(level.id).toBe("new-level");
    expect(level.bounds).toEqual({ min: [-30, 0, -30], max: [30, 20, 30] });
    expect(level.spawns).toEqual([{ id: "spawn_1", at: [0, 0, 0], facing_deg: 0 }]);
    expect([level.shapes, level.regions]).toEqual([[], []]);
    expect([boundsProblem(level.bounds), ...level.spawns.map((spawn) => spawnProblem(spawn, level.bounds))]).toEqual([null, null]);
    expect(opened.history.isSaved()).toBe(true);
  });
});

describe("a pasted text", () => {
  test("the scene in the game's own form opens as it is; spaced otherwise, it opens and says so", () => {
    const scene = openFromText(SCENE);
    expect(scene.ok && scene.sentence).toBe(OPENED);
    const spaced = openFromText(JSON.stringify(JSON.parse(SCENE)));
    expect(spaced.ok && spaced.sentence).toBe(REWRITTEN);
  });

  test("a text that is no level is refused in open's own words", () => {
    expect(openFromText("not a level")).toEqual({ ok: false, problem: NOT_JSON });
  });
});

describe("Copy says copied only when the clipboard took the text", () => {
  test("taken, refused, and no clipboard at all", async () => {
    const written: string[] = [];
    expect(await copyLevel("level", { writeText: (text) => Promise.resolve(void written.push(text)) })).toBe("copied");
    expect(written).toEqual(["level"]);
    expect(await copyLevel("level", { writeText: () => Promise.reject(new Error("refused")) })).toBe("by hand");
    expect(await copyLevel("level", undefined)).toBe("by hand");
  });
});
