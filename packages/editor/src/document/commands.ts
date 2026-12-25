// The level document's commands (EDITOR_V2.md section 8, E1): data, never code. A command is judged before anything
// changes, so a refused one changes nothing, byte for byte. The values it writes must keep the rules (rules.ts), and
// they are read through the page's own readMap into fresh, frozen copies, so nothing its caller keeps reaches the
// level. The values it does not write are not judged, so a level opened with a break stays editable and keeps the
// break until a command replaces it: a list over its cap is judged only when an entry is added, and new bounds only
// for what the old bounds held. A command done gives back its inverse, as data, and `replay` does a step without
// judging it again, so undo and redo are exact, over a rule-breaking level too. A refusal is one fixed sentence that
// names no id and echoes nothing; a change record holds ids as data fields only, never in text. Every lookup by id goes
// through one function, a scan of the list (at most 512 entries by the rules), so a map can replace it there alone.
// A command's shape is walked whole before any step runs (SA-E1-L1 (a), E2), and a batch is all or nothing under a
// throw as under a refusal (SA-E1-L1 (b), EA-E1-F6).
import type { Bounds, Region, Shape, Spawn } from "@shamble/client/map";
import { type Level, LISTS } from "./level.ts";
import {
  boundsProblem,
  ID_TAKEN,
  LAST_SPAWN,
  type ListName,
  MAX_REGIONS,
  MAX_SHAPES,
  MAX_SPAWNS,
  MIN_SPAWNS,
  NOT_AN_ENTRY,
  NOT_BOUNDS,
  PUSHED_OUT,
  readBounds,
  readRegion,
  readShape,
  readSpawn,
  regionInside,
  regionProblem,
  shapeInside,
  shapeProblem,
  spawnInside,
  spawnProblem,
  TOO_MANY,
} from "./rules.ts";

/** An entry of one of a level's lists. */
export type Entry = Spawn | Shape | Region;

/** A command as the page sends it: its values unread and unjudged until `apply`. */
export type Command =
  | { readonly kind: "add"; readonly list: ListName; readonly value: unknown; readonly at?: number }
  | { readonly kind: "remove"; readonly list: ListName; readonly id: string }
  | { readonly kind: "change"; readonly list: ListName; readonly id: string; readonly value: unknown }
  | { readonly kind: "bounds"; readonly value: unknown }
  | { readonly kind: "batch"; readonly steps: readonly Command[] };

/** A command as it was done: its values the level's own frozen copies, its place resolved; replayed as it stands. */
export type Step =
  | { readonly kind: "add"; readonly list: ListName; readonly value: Entry; readonly at: number }
  | { readonly kind: "remove"; readonly list: ListName; readonly id: string }
  | { readonly kind: "change"; readonly list: ListName; readonly id: string; readonly value: Entry }
  | { readonly kind: "bounds"; readonly value: Bounds }
  | { readonly kind: "batch"; readonly steps: readonly Step[] };

/** What a step changed, entry by entry, for the views (E2): the entry as it is now (`value`) and as it was (`was`). */
export type ChangeRecord =
  | { readonly kind: "added"; readonly list: ListName; readonly id: string; readonly value: Entry }
  | { readonly kind: "changed"; readonly list: ListName; readonly id: string; readonly value: Entry; readonly was: Entry }
  | { readonly kind: "removed"; readonly list: ListName; readonly id: string; readonly was: Entry }
  | { readonly kind: "bounds"; readonly value: Bounds; readonly was: Bounds };

/** A command or a step done: the step that undoes it, and what it changed, in order. */
export type Done = { readonly ok: true; readonly inverse: Step; readonly changes: readonly ChangeRecord[] };
/** A command refused, in one fixed sentence: nothing changed. */
export type Refused = { readonly ok: false; readonly problem: string };

export const NO_ENTRY = "No entry of this list has that id.";
export const NO_PLACE = "An entry goes in at a place in its list: a whole number from 0 up to the number of its entries.";
export const EMPTY_BATCH = "A batch holds at least one step.";
/** Thrown, never shown: a step replayed on a level it was not made for is a fault of the code, not of the level. */
export const MISFIT = "A step was replayed on a level it was not made for: the history is out of step with its level.";
/** Refused before any step: a part of the command that is not one of the five kinds with its members, on one of the level's lists. */
export const NOT_A_COMMAND = "A command is an add, a remove, a change, a bounds change or a batch, with its members, on one of the level's lists.";
/** The most batches one command holds inside each other: a batch is 1 deep, a batch in it 2 (a default for his veto). */
export const MAX_DEPTH = 8;
/** Refused before any step: batches nested deeper than `MAX_DEPTH`. */
export const TOO_DEEP = `A command holds batches inside batches at most ${MAX_DEPTH} deep.`;

/** One list of a level with that list's own rules, for code written once for an entry of any one list (`T`). */
type Handle<T extends Entry> = {
  readonly entries: T[];
  readonly most: number;
  readonly is: (entry: Entry) => entry is T;
  readonly read: (value: unknown) => T | null;
  readonly problem: (entry: T, bounds: Bounds) => string | null;
  readonly inside: (entry: T, bounds: Bounds) => boolean;
};

// An entry's list, by the member only that list's entries have (readMap's key sets: a spawn's `at`, a shape's `type`, a
// region's `kind`), from own properties only.
const isSpawn = (entry: Entry): entry is Spawn => Object.hasOwn(entry, "at");
const isShape = (entry: Entry): entry is Shape => Object.hasOwn(entry, "type");
const isRegion = (entry: Entry): entry is Region => Object.hasOwn(entry, "kind");

/** `use` given the level's list `list` with that list's own rules; a list it does not know throws (EA-E1-F3). */
function withList<R>(level: Level, list: ListName, use: <T extends Entry>(handle: Handle<T>) => R): R {
  if (list === "spawns") return use({ entries: level.spawns, most: MAX_SPAWNS, is: isSpawn, read: readSpawn, problem: spawnProblem, inside: spawnInside });
  if (list === "shapes") return use({ entries: level.shapes, most: MAX_SHAPES, is: isShape, read: readShape, problem: shapeProblem, inside: shapeInside });
  if (list === "regions") return use({ entries: level.regions, most: MAX_REGIONS, is: isRegion, read: readRegion, problem: regionProblem, inside: regionInside });
  return unknownList(list);
}

/**
 * A list the code does not know: a type error where a new list is not handled above, and a throw if one comes at run
 * time anyway. `apply` refuses such a list before any step, so only a step made outside `apply` reaches it.
 */
function unknownList(list: never): never {
  void list;
  throw new Error(NOT_A_COMMAND);
}

/** Whether `list` is one of the level's lists, by exact membership (never a lookup through a prototype). */
const isList = (list: unknown): list is ListName => LISTS.some((name) => name === list);

/** An own data member of `part`, read without running any code of it: undefined for a member that is missing or a getter. */
function member(part: object, key: string): unknown {
  const found = Object.getOwnPropertyDescriptor(part, key);
  return found !== undefined && Object.hasOwn(found, "value") ? found.value : undefined;
}

/**
 * Why `command` is not a command this code knows, or null (SA-E1-L1 (a)): the whole command walked before any step runs,
 * in a loop over what is left to walk and never by recursion, so no depth of nesting reaches the stack's end. Each part
 * is an object whose own `kind` is one of the five; an add, a remove and a change name one of the level's lists, by
 * exact membership; each holds its own members (an add's `value`, a remove's `id`, a change's `id` and `value`, a bounds
 * change's `value`, a batch's `steps`, an array); and no batch lies more than `MAX_DEPTH` deep. Parts are walked in the
 * command's own order, so the first part that fails is the one refused. The members' values are judged by the step that
 * uses them (`check`).
 */
function checkShape(command: unknown): string | null {
  const left: { readonly part: unknown; readonly depth: number }[] = [{ part: command, depth: 0 }];
  for (let next = left.pop(); next !== undefined; next = left.pop()) {
    const { part, depth } = next;
    if (typeof part !== "object" || part === null) return NOT_A_COMMAND;
    const kind = member(part, "kind");
    if (kind === "batch") {
      const steps = member(part, "steps");
      if (!Array.isArray(steps)) return NOT_A_COMMAND;
      // `depth` counts the batches around this one, so this batch is `depth + 1` deep.
      if (depth >= MAX_DEPTH) return TOO_DEEP;
      for (let at = steps.length - 1; at >= 0; at -= 1) left.push({ part: steps[at], depth: depth + 1 });
      continue;
    }
    if (kind === "bounds") {
      if (!Object.hasOwn(part, "value")) return NOT_A_COMMAND;
      continue;
    }
    if (kind !== "add" && kind !== "remove" && kind !== "change") return NOT_A_COMMAND;
    if (!isList(member(part, "list"))) return NOT_A_COMMAND;
    if (kind !== "add" && typeof member(part, "id") !== "string") return NOT_A_COMMAND;
    if (kind !== "remove" && !Object.hasOwn(part, "value")) return NOT_A_COMMAND;
  }
  return null;
}

/** The steps done, undone, the last first, by the inverses they gave back. */
function undoAll(level: Level, inverses: readonly Step[]): void {
  for (const inverse of inverses.toReversed()) replay(level, inverse);
}

/** Where the entry with `id` stands in `entries`, or -1: the document's one lookup by id, a scan. */
export function indexOfId(entries: readonly Entry[], id: string): number {
  return entries.findIndex((entry) => entry.id === id);
}

/** Whether new bounds would leave outside an entry that the level's bounds hold now: one pass over each list. */
function pushesOut(level: Level, next: Bounds): boolean {
  return LISTS.some((list) => withList<boolean>(level, list, (handle) => handle.entries.some((entry) => handle.inside(entry, level.bounds) && !handle.inside(entry, next))));
}

/** A command other than a batch, judged against `level`: the step to do (fresh frozen values, its place resolved), or why not. */
function check(level: Level, command: Exclude<Command, { readonly kind: "batch" }>): Step | string {
  if (command.kind === "add") {
    const { list, value: given } = command;
    const place = command.at;
    return withList<Step | string>(level, list, (handle) => {
      const value = handle.read(given);
      if (value === null) return NOT_AN_ENTRY[list];
      if (handle.entries.length >= handle.most) return TOO_MANY[list];
      const problem = handle.problem(value, level.bounds);
      if (problem !== null) return problem;
      if (indexOfId(handle.entries, value.id) !== -1) return ID_TAKEN;
      const at = place ?? handle.entries.length;
      if (!Number.isInteger(at) || at < 0 || at > handle.entries.length) return NO_PLACE;
      return { kind: "add", list, value, at };
    });
  }
  if (command.kind === "remove") {
    const { list, id } = command;
    return withList<Step | string>(level, list, (handle) => {
      if (indexOfId(handle.entries, id) === -1) return NO_ENTRY;
      if (list === "spawns" && handle.entries.length <= MIN_SPAWNS) return LAST_SPAWN;
      return { kind: "remove", list, id };
    });
  }
  if (command.kind === "change") {
    const { list, id, value: given } = command;
    return withList<Step | string>(level, list, (handle) => {
      const at = indexOfId(handle.entries, id);
      if (at === -1) return NO_ENTRY;
      const value = handle.read(given);
      if (value === null) return NOT_AN_ENTRY[list];
      const problem = handle.problem(value, level.bounds);
      if (problem !== null) return problem;
      // A rename may not take another entry's id; keeping its own is no rename.
      const holder = indexOfId(handle.entries, value.id);
      if (holder !== -1 && holder !== at) return ID_TAKEN;
      return { kind: "change", list, id, value };
    });
  }
  // The walk let only the five kinds through; a kind changed since then (by code a value ran) is not done as bounds.
  if (command.kind !== "bounds") throw new Error(NOT_A_COMMAND);
  const value = readBounds(command.value);
  if (value === null) return NOT_BOUNDS;
  const problem = boundsProblem(value);
  if (problem !== null) return problem;
  return pushesOut(level, value) ? PUSHED_OUT : { kind: "bounds", value };
}

/**
 * A command judged against `level` and, when it keeps the rules, done on it. Its shape is walked whole first, and a
 * part that is not a command this code knows, or batches nested too deep, refuse it before any step (`checkShape`). A
 * batch is all or nothing: its steps are judged and done in order, each against the level the steps before it left, and
 * when one is refused, those already done are undone, the last first, by the inverses they gave back; the batch's
 * refusal is that step's. When a step throws (a value whose code throws as it is read), the same undo runs and the throw
 * goes on, the level as it was.
 */
export function apply(level: Level, command: Command): Done | Refused {
  const problem = checkShape(command);
  return problem === null ? run(level, command) : { ok: false, problem };
}

/** A command whose shape was walked (`checkShape`), judged and done: a batch at most `MAX_DEPTH` deep, so this recursion is short. */
function run(level: Level, command: Command): Done | Refused {
  if (command.kind !== "batch") {
    const step = check(level, command);
    return typeof step === "string" ? { ok: false, problem: step } : replay(level, step);
  }
  if (command.steps.length === 0) return { ok: false, problem: EMPTY_BATCH };
  const inverses: Step[] = [];
  const changes: ChangeRecord[] = [];
  let refused: Refused | null = null;
  try {
    for (const inner of command.steps) {
      const result = run(level, inner);
      if (!result.ok) {
        refused = result;
        break;
      }
      inverses.push(result.inverse);
      changes.push(...result.changes);
    }
  } catch (error) {
    undoAll(level, inverses);
    throw error;
  }
  if (refused !== null) {
    undoAll(level, inverses);
    return refused;
  }
  return { ok: true, inverse: { kind: "batch", steps: inverses.toReversed() }, changes };
}

const done = (inverse: Step, changes: readonly ChangeRecord[]): Done => ({ ok: true, inverse, changes });

/**
 * A step done on `level` as it stands, never judged again, giving back its own inverse: an add's is a remove, a
 * remove's an add of the same entry at the same place, a change's the old entry under the new id, the bounds' the old
 * bounds, a batch's the inverses of its steps, the last first. A step that does not fit the level (an id not in its
 * list, a place past its end, an entry of another list, a list the level does not have) is a fault of the code, never
 * of the level: it throws, and that step changes nothing, a batch undoing the inner steps it did, the last first, before
 * the throw goes on (ADV-E1-L8).
 */
export function replay(level: Level, step: Step): Done {
  if (step.kind === "add") {
    const { list, value, at } = step;
    return withList<Done>(level, list, (handle) => {
      if (!handle.is(value) || !Number.isInteger(at) || at < 0 || at > handle.entries.length) throw new Error(MISFIT);
      handle.entries.splice(at, 0, value);
      return done({ kind: "remove", list, id: value.id }, [{ kind: "added", list, id: value.id, value }]);
    });
  }
  if (step.kind === "remove") {
    const { list, id } = step;
    return withList<Done>(level, list, (handle) => {
      const at = indexOfId(handle.entries, id);
      const was = handle.entries[at];
      if (was === undefined) throw new Error(MISFIT);
      handle.entries.splice(at, 1);
      return done({ kind: "add", list, value: was, at }, [{ kind: "removed", list, id: was.id, was }]);
    });
  }
  if (step.kind === "change") {
    const { list, id, value } = step;
    return withList<Done>(level, list, (handle) => {
      const at = indexOfId(handle.entries, id);
      const was = handle.entries[at];
      if (was === undefined || !handle.is(value)) throw new Error(MISFIT);
      handle.entries[at] = value;
      return done({ kind: "change", list, id: value.id, value: was }, [{ kind: "changed", list, id: value.id, value, was }]);
    });
  }
  if (step.kind === "bounds") {
    const was = level.bounds;
    level.bounds = step.value;
    return done({ kind: "bounds", value: was }, [{ kind: "bounds", value: step.value, was }]);
  }
  const inverses: Step[] = [];
  const changes: ChangeRecord[] = [];
  try {
    for (const inner of step.steps) {
      const replayed = replay(level, inner);
      inverses.push(replayed.inverse);
      changes.push(...replayed.changes);
    }
  } catch (error) {
    undoAll(level, inverses);
    throw error;
  }
  return done({ kind: "batch", steps: inverses.toReversed() }, changes);
}
