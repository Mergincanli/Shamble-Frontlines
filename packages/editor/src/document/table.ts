// The movement table the tool's test pawn and metrics gym are sized by (EDITOR_V2.md section 8, E4; plan-e4 section
// 2.1): the build's content's one file in the movement folder, read by the game's own `readMovement` through the tool's
// door, never by a copy of it. Which file is read is the page's rule (content.ts, `readContent`: the match plays the
// bundle's one movement table), repeated here and tied to it by table.test.ts; how it is read is the game's alone.
import { type Movement, type Outcome, readMovement } from "@shamble/client/map";

/** The folder a bundle holds its movement tables in, as the page reads a file's kind: the path up to its first slash. */
const MOVEMENT_FOLDER = "movement/";

/** Why there is no table, in fixed words: the content holds none, or more than one. */
export const NO_TABLE = "the content does not hold exactly one movement table (movement/), and the pawn and the gym are sized by it";

/**
 * The content's one movement table, by the game's own reading: refused with NO_TABLE when the content holds none or
 * two, and with readMovement's own sentence when the one it holds does not read. A text that is no JSON is handed to
 * readMovement as null, so the game's sentence says that too.
 */
export function tableOf(files: ReadonlyMap<string, string>): Outcome<Movement> {
  let text: string | null = null;
  let tables = 0;
  for (const [path, fileText] of files) {
    if (!path.startsWith(MOVEMENT_FOLDER)) continue;
    text = fileText;
    tables += 1;
  }
  if (text === null || tables !== 1) return { ok: false, problem: NO_TABLE };
  let tree: unknown = null;
  try {
    tree = JSON.parse(text);
  } catch {
    tree = null;
  }
  return readMovement(tree);
}
