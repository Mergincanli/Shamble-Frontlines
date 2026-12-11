// The level tool's one door to the game's reading of a map (`@shamble/client/map` in packages/client/package.json;
// EDITOR_V2.md section 8, E1): the very `readMap` and `readBundle` the player's page runs, the words a map file and a
// bundle are written with, the id the local match's map is held under, and the map's generated types. The tool opens
// a level, saves it and makes its play copy through these, never through a copy of the page's reading (PLAY-ROUTE: no
// copied start-up code). The player's page never imports this file: `main.ts` imports `boot.ts`. Nothing here starts
// the game or loads the Wasm. Its `readMovement` reads the movement table the tool's test pawn is sized by (E4).
export { BUNDLE_FORMAT, BUNDLE_VERSION, MAP_FORMAT, MAP_FORMS, MAP_GROUNDS, MAP_TOWARDS, MAP_VERSION, readBundle, readMap, readMovement } from "./content.ts";
export type { Outcome } from "./content.ts";
export { LOCAL_MAP } from "@shamble/sim-worker";
export type { Bounds, Ground, MapDocument, Movement, Region, Shape, Spawn, Toward } from "@shamble/types";
