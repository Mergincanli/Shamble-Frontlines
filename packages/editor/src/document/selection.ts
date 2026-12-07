// The selection (EDITOR_V2.md section 8, E3b; plan-e3b section 2): what the plan view, the page and the inspector hold
// as selected, a shape or a spawn, named by its list and its id, so an id is never read in the other list. The 3D view
// keeps a shape's bare id (scene3d.ts): the page hands it the selected shape's id, or null. A region stays
// unselectable. Pure, tested in Node.
import type { Shape, Spawn } from "@shamble/client/map";
import type { LevelView } from "./level.ts";

/** What is selected: an entry of the level's shapes or of its spawns, by its id. */
export interface Selection {
  readonly list: "shapes" | "spawns";
  readonly id: string;
}

/** The selected shape of `level`; undefined for no selection, a spawn's, or an id its shapes do not hold. */
export const shapeOf = (level: LevelView, selection: Selection | null): Shape | undefined =>
  selection?.list === "shapes" ? level.shapes.find(({ id }) => id === selection.id) : undefined;

/** The selected spawn of `level`; undefined for no selection, a shape's, or an id its spawns do not hold. */
export const spawnOf = (level: LevelView, selection: Selection | null): Spawn | undefined =>
  selection?.list === "spawns" ? level.spawns.find(({ id }) => id === selection.id) : undefined;

/** `selection` while `level` still holds its entry, else null. */
export const held = (level: LevelView, selection: Selection | null): Selection | null =>
  shapeOf(level, selection) !== undefined || spawnOf(level, selection) !== undefined ? selection : null;
