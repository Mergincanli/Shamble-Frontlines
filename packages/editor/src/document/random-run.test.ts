// The seeded runs (EDITOR_V2.md section 8, E1; random-run.ts), each printing its seed and its counts. Run A, from the
// game's test scene with its shapes of 5 December (runAStart): its 1,000 commands reach every cap and try every forbidden thing, each refused in its own sentence
// with the level unchanged, each try's cases pinned at its seed (E2, TE-E1-L2); undone, each step is the very level before it, down to the opened text byte for byte;
// redone, each step the very level after it, up to its end. Run B goes past the history's limit: undo stops after
// 1,000, at the level after its 100th command. Run C starts from a level opened with breaks: undo and redo give the
// breaks back byte for byte, against the save of what opened.
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { HISTORY_LIMIT } from "./history.ts";
import { type Level, type LevelView, openLevel, saveLevel } from "./level.ts";
import { type Kind, RUN_A, RUN_B, RUN_C, randomRun, runAStart, type Run, sameLevel, TRIES } from "./random-run.ts";
import { MAX_REGIONS, MAX_SHAPES, MAX_SPAWNS } from "./rules.ts";

const SCENE = readFileSync(new URL("../../../../content/maps/test-scene.json", import.meta.url), "utf8");
const KINDS: readonly Kind[] = ["add", "remove", "change", "bounds", "batch"];
/**
 * Run A's tries refused in their own words, by case, at its seed (TE-E1-L2): the 22 cases the run makes, each tried.
 * Moved by the walkers: the test scene gained two spawns (the walking dummies'), so run A starts from 11 spawns and
 * its draws differ from there on; every case is still tried.
 */
const RUN_A_CASES: Readonly<Record<string, number>> = {
  "spawn17 spawns": 6,
  "shape513 shapes": 2,
  "region65 regions": 3,
  "lastSpawn spawns": 1,
  "beyondAim min x": 4,
  "beyondAim max x": 2,
  "beyondAim min y": 5,
  "beyondAim max y": 10,
  "beyondAim min z": 4,
  "beyondAim max z": 2,
  "offGrid bounds": 10,
  "offGrid spawns": 6,
  "offGrid shapes": 7,
  "offGrid regions": 8,
  "badId spawns": 8,
  "badId shapes": 9,
  "badId regions": 4,
  "underCm shapes": 10,
  "underCm regions": 15,
  "pastBounds spawns": 5,
  "pastBounds shapes": 9,
  "pastBounds regions": 13,
};

/** The level open gives, or a failed test. */
function opened(text: string): { level: Level; rewritten: boolean } {
  const result = openLevel(text);
  if (!result.ok) throw new Error(`refused: ${result.problem}`);
  return result;
}

/** The level after the run's command `at` (counted from 0), or before its first for -1. */
function levelAt(run: Run, at: number): LevelView {
  const level = at === -1 ? run.start : run.levels[at];
  if (level === undefined) throw new Error(`the run made no level ${at}`);
  return level;
}

/** One line of what a run did, its seed first, so that a failure can be made again. */
function print(name: string, run: Run, ms: number): void {
  console.log(
    `run ${name}, seed 0x${run.seed.toString(16)}: ${run.levels.length} commands done of ${run.proposals} proposals in ${ms.toFixed(1)} ms; ` +
      `done ${JSON.stringify(run.done)}; tries refused in their own words ${JSON.stringify(run.tries)}, by case ${JSON.stringify(run.cases)}; most ${JSON.stringify(run.most)}; ` +
      `${run.renames} renames; ${run.sharedIds} ids another list holds; faults ${run.faults.length}`,
  );
}

/** Runs `commands` commands from `seed` on the level `text` opens, timed. */
function timedRun(text: string, seed: number, commands: number): { run: Run; ms: number } {
  const level = opened(text).level;
  const started = performance.now();
  const run = randomRun(level, seed, commands);
  return { run, ms: performance.now() - started };
}

describe("run A: 1,000 commands from the test scene", () => {
  test("reaches every cap, tries every forbidden thing, and undoes and redoes exactly, each step the very level it was", () => {
    // Run A's start as the tool saves it: the test scene with run A's shapes only; on the scene of 5 December, the scene.
    const start = saveLevel(runAStart(opened(SCENE).level));
    const { run, ms } = timedRun(start, RUN_A.seed, RUN_A.commands);
    print("A", run, ms);
    expect(run.faults).toEqual([]);
    expect(run.levels).toHaveLength(1_000);
    expect(run.most).toEqual({ spawns: MAX_SPAWNS, shapes: MAX_SHAPES, regions: MAX_REGIONS });
    for (const name of TRIES) expect(run.tries[name], name).toBeGreaterThan(0);
    // Each try's cases, pinned at this seed, so that no case stops being tried unseen: a change to the run's draws moves
    // these numbers, and that change says why (TE-E1-L2). Each try's cases add up to its count.
    expect(run.cases).toEqual(RUN_A_CASES);
    for (const name of TRIES) {
      const sum = Object.entries(run.cases).reduce((total, [key, count]) => (key.startsWith(`${name} `) ? total + count : total), 0);
      expect(sum, name).toBe(run.tries[name]);
    }
    for (const kind of KINDS) expect(run.done[kind], kind).toBeGreaterThan(0);
    expect(run.renames).toBeGreaterThan(0);
    expect(run.sharedIds).toBeGreaterThan(0);
    // Each level is its own copy, never the history's live lists: the first holds at most one shape more than the start
    // as opened anew, the last a list near its cap.
    const startShapes = opened(start).level.shapes.length;
    expect([run.start.shapes.length, levelAt(run, 0).shapes.length <= startShapes + 1]).toEqual([startShapes, true]);
    expect(levelAt(run, 999).shapes.length).toBeGreaterThan(MAX_SHAPES - 20);
    expect(ms).toBeLessThan(2_000);

    const end = saveLevel(run.history.level);
    const back = performance.now();
    for (let at = run.levels.length - 1; at >= 0; at -= 1) {
      expect(run.history.undo()).not.toBeNull();
      expect(sameLevel(run.history.level, levelAt(run, at - 1)), `undo back to level ${at - 1}`).toBe(true);
    }
    expect(run.history.undo()).toBeNull();
    expect(saveLevel(run.history.level)).toBe(start);
    const forth = performance.now();
    for (let at = 0; at < run.levels.length; at += 1) {
      expect(run.history.redo()).not.toBeNull();
      expect(sameLevel(run.history.level, levelAt(run, at)), `redo to level ${at}`).toBe(true);
    }
    expect(run.history.redo()).toBeNull();
    expect(saveLevel(run.history.level)).toBe(end);
    console.log(`run A: undo all in ${(forth - back).toFixed(1)} ms, redo all in ${(performance.now() - forth).toFixed(1)} ms`);
  });

  test("the same seed makes the same run, and another seed another", () => {
    const first = timedRun(SCENE, RUN_A.seed, 200).run;
    const again = timedRun(SCENE, RUN_A.seed, 200).run;
    const other = timedRun(SCENE, RUN_B.seed, 200).run;
    expect(first.levels.map(saveLevel)).toEqual(again.levels.map(saveLevel));
    expect(again.tries).toEqual(first.tries);
    expect(saveLevel(levelAt(other, 199))).not.toBe(saveLevel(levelAt(first, 199)));
  });
});

test("run B: 1,100 commands; undo stops after 1,000, at the level after the 100th command, and redo goes back to the end", () => {
  const { run, ms } = timedRun(SCENE, RUN_B.seed, RUN_B.commands);
  print("B", run, ms);
  expect(run.faults).toEqual([]);
  expect(run.levels).toHaveLength(1_100);
  expect([run.history.undoCount, run.history.redoCount]).toEqual([HISTORY_LIMIT, 0]);
  for (let undone = 1; undone <= HISTORY_LIMIT; undone += 1) {
    expect(run.history.undo()).not.toBeNull();
    expect(sameLevel(run.history.level, levelAt(run, 1_099 - undone)), `undo ${undone}`).toBe(true);
  }
  expect(run.history.undo()).toBeNull();
  expect(sameLevel(run.history.level, levelAt(run, 99))).toBe(true);
  for (let redone = 1; redone <= HISTORY_LIMIT; redone += 1) expect(run.history.redo()).not.toBeNull();
  expect(run.history.redo()).toBeNull();
  expect(sameLevel(run.history.level, levelAt(run, 1_099))).toBe(true);
});

test("run C: 300 commands from a level opened with breaks; undo all gives the breaks back byte for byte, redo all the end", () => {
  // Two breaks the loader refuses: the first shape's corner half a millimetre off the grid, the first spawn outside the
  // bounds. Written in no canonical form, so the reference is the save of what opened, not the text.
  const tree = JSON.parse(SCENE) as { bounds: { max: number[] }; spawns: { at: number[] }[]; shapes: { max: number[] }[] };
  const [spawn] = tree.spawns;
  const [shape] = tree.shapes;
  const edge = tree.bounds.max[0];
  if (spawn === undefined || shape === undefined || edge === undefined) throw new Error("the test scene has no spawn, shape or bounds");
  spawn.at[0] = edge + 1;
  shape.max[0] = 6.0005;
  const text = JSON.stringify(tree);
  const { level, rewritten } = opened(text);
  expect(rewritten).toBe(true);
  const saved = saveLevel(level);
  const breaks = JSON.parse(saved) as { spawns: { at: number[] }[]; shapes: { max: number[] }[] };
  expect([breaks.spawns[0]?.at[0], breaks.shapes[0]?.max[0]]).toEqual([edge + 1, 6.0005]);

  const { run, ms } = timedRun(text, RUN_C.seed, RUN_C.commands);
  print("C", run, ms);
  expect(run.faults).toEqual([]);
  expect(run.levels).toHaveLength(300);
  const end = saveLevel(run.history.level);
  for (let undone = 1; undone <= 300; undone += 1) expect(run.history.undo()).not.toBeNull();
  expect(run.history.undo()).toBeNull();
  expect(sameLevel(run.history.level, run.start)).toBe(true);
  expect(saveLevel(run.history.level)).toBe(saved);
  for (let redone = 1; redone <= 300; redone += 1) expect(run.history.redo()).not.toBeNull();
  expect(saveLevel(run.history.level)).toBe(end);
});
