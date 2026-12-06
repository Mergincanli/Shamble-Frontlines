// The level document of the tool (EDITOR_V2.md section 8, E1): the game's own map file, held as the MapDocument the
// page's own readMap returns, settled (no minus zero; each entry frozen). Open takes a level's text, pasted or read
// from a file, and refuses it in fixed words when it is not one: nothing of the text is echoed, and his text stays
// where it was. A level that breaks one of the game's rules still opens, so no work is lost; the rules judge only what
// a command writes. Save writes the game's canonical form through the game's own writer, the format and the version
// taken through the door, never written here.
import { canonicalOf } from "@shamble/client/canonical-text";
import { type Bounds, MAP_FORMAT, MAP_VERSION, type MapDocument, readMap, type Region, type Shape, type Spawn } from "@shamble/client/map";
import { type ListName, MAX_LEVEL_BYTES, settle } from "./rules.ts";

/** A level as the document holds it: the map file's members but its format and version. */
export type Level = MapDocument;

/** A level as its readers hold it (the views, save): no list of it can change through this type, the history being their one writer; its entries and bounds are frozen. */
export type LevelView = {
  readonly id: string;
  readonly bounds: Bounds;
  readonly spawns: readonly Spawn[];
  readonly shapes: readonly Shape[];
  readonly regions: readonly Region[];
};

/** A level's lists, in the file's order. */
export const LISTS: readonly ListName[] = ["spawns", "shapes", "regions"];

/** What open gives: the level, and whether saving it rewrites the text it came from; or why it is not a level. */
export type Opened = { readonly ok: true; readonly level: Level; readonly rewritten: boolean } | { readonly ok: false; readonly problem: string };

export const TOO_LONG = `This text is longer than a level may be: at most ${MAX_LEVEL_BYTES / 1_048_576} MiB, as the game reads a map file.`;
export const NOT_JSON = "This text is not a level: it does not read as JSON.";
export const NOT_A_LEVEL = `This text is not a level of this game: a level is a ${MAP_FORMAT} file of version ${MAP_VERSION}, with its id, its bounds, and its spawns, shapes and regions, and nothing else.`;
export const REPEATED_ID: Readonly<Record<ListName, string>> = {
  spawns: "Two spawns of this level share an id, so the tool cannot tell them apart: give each its own id in the text, then open it again.",
  shapes: "Two shapes of this level share an id, so the tool cannot tell them apart: give each its own id in the text, then open it again.",
  regions: "Two regions of this level share an id, so the tool cannot tell them apart: give each its own id in the text, then open it again.",
};

/** Whether two entries of a list share an id (a Set: an id is never a key of a plain object). */
function repeats(entries: readonly { readonly id: string }[]): boolean {
  const seen = new Set<string>();
  for (const { id } of entries) {
    if (seen.has(id)) return true;
    seen.add(id);
  }
  return false;
}

/**
 * A level from its text, in this order: over 1 MiB in UTF-8 bytes, as the loader counts them, refused before it is
 * read; not JSON, refused; not the map's shape (the page's readMap), refused in the tool's own sentence, never the
 * page's, which blames the build; an id repeated in a list, refused, since commands find an entry by its id. A minus
 * zero turns to 0 (the same position; the game's writer refuses it). A text not in the game's form (a key written
 * twice, other spacing or order, a minus zero) opens, and `rewritten` says that saving writes it again.
 */
export function openLevel(text: string): Opened {
  // A UTF-16 unit is at least one UTF-8 byte, so a text longer in units is longer in bytes: no need to count those.
  if (text.length > MAX_LEVEL_BYTES || new TextEncoder().encode(text).length > MAX_LEVEL_BYTES) return { ok: false, problem: TOO_LONG };
  let tree: unknown;
  try {
    tree = JSON.parse(text);
  } catch {
    return { ok: false, problem: NOT_JSON };
  }
  const read = readMap(tree);
  if (!read.ok) return { ok: false, problem: NOT_A_LEVEL };
  const level = settle(read.value);
  for (const list of LISTS) if (repeats(level[list])) return { ok: false, problem: REPEATED_ID[list] };
  return { ok: true, level, rewritten: saveLevel(level) !== text };
}

/** A level's text in the game's canonical form, by the game's own writer. */
export function saveLevel(level: LevelView): string {
  return canonicalOf({ format: MAP_FORMAT, version: MAP_VERSION, id: level.id, bounds: level.bounds, spawns: level.spawns, shapes: level.shapes, regions: level.regions });
}
