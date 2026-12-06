// The level's play copy (EDITOR_V2.md section 8, E1; E3's Play hands it to the game's start): the game's own content
// bundle, the one the tool's page is built with, with the level put in as the map a local match is played on. The
// bundle is read by the page's own readBundle and written back by the game's own canonical writer, both through the
// tool's doors, its files in path order and every other file as it came, byte for byte; what the copy holds is the
// game's loader's to judge, in the players' own WebAssembly (packages/e2e/tests/editor/verdict.spec.ts). The level is
// saved under the local map's id, so the copy plays it whatever id it has in the tool.
import { canonicalOf } from "@shamble/client/canonical-text";
import { BUNDLE_FORMAT, BUNDLE_VERSION, LOCAL_MAP, type Outcome, readBundle } from "@shamble/client/map";
import { type LevelView, saveLevel } from "./level.ts";

/** Where a bundle holds the map a local match is played on. */
export const PLAY_PATH = `maps/${LOCAL_MAP}.json`;

/**
 * The play copy of `level` in the bundle `built`: its files as the page's readBundle reads them, the level saved under
 * LOCAL_MAP at PLAY_PATH (in place of the map there, or added), the paths in order by code unit, which is the loader's
 * order by byte for the paths it takes (a kind's folder and an id: ASCII). A bundle that does not read is said in
 * readBundle's own words, and nothing is made.
 */
export function playCopy(built: Uint8Array, level: LevelView): Outcome<string> {
  const read = readBundle(built);
  if (!read.ok) return read;
  const files = new Map(read.value);
  files.set(PLAY_PATH, saveLevel({ ...level, id: LOCAL_MAP }));
  const inOrder = [...files].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return { ok: true, value: canonicalOf({ files: inOrder.map(([path, text]) => ({ path, text })), format: BUNDLE_FORMAT, version: BUNDLE_VERSION }) };
}
