// The door the level document opens, saves and copies a level through (`@shamble/client/map`, packages/client/src/app/
// map-door.ts; E1, and E4's movement reading): exactly its eleven values, each the very value the player's page reads
// with (content.ts) or holds the local match's map under (the Worker's package), so the tool never holds a copy of the
// game's reading (PLAY-ROUTE).
import * as MapDoor from "@shamble/client/map";
import { describe, expect, test } from "vitest";
import * as Content from "../../../client/src/app/content.ts";
import { LOCAL_MAP } from "../../../sim-worker/src/local-map.ts";

describe("the door the level document reaches the game's map reading through", () => {
  // Its values, pinned by the type check (tsconfig.test.json, in CI's toolchain run): a value the door adds or drops
  // fails it here, and the test below holds the module to the same list when it runs.
  const NAMES: Record<keyof typeof MapDoor, true> = {
    BUNDLE_FORMAT: true,
    BUNDLE_VERSION: true,
    LOCAL_MAP: true,
    MAP_FORMAT: true,
    MAP_FORMS: true,
    MAP_GROUNDS: true,
    MAP_TOWARDS: true,
    MAP_VERSION: true,
    readBundle: true,
    readMap: true,
    readMovement: true,
  };

  test("holds exactly its eleven values, as the module holds them when it runs", () => {
    expect(Object.keys(NAMES)).toHaveLength(11);
    expect(Object.keys(MapDoor).sort()).toEqual(Object.keys(NAMES).sort());
  });

  test("each value is the player's page's own, never a copy", () => {
    expect(MapDoor.readMap).toBe(Content.readMap);
    expect(MapDoor.readBundle).toBe(Content.readBundle);
    expect(MapDoor.readMovement).toBe(Content.readMovement);
    expect(MapDoor.MAP_FORMS).toBe(Content.MAP_FORMS);
    expect(MapDoor.MAP_TOWARDS).toBe(Content.MAP_TOWARDS);
    expect(MapDoor.MAP_GROUNDS).toBe(Content.MAP_GROUNDS);
    expect(MapDoor.MAP_FORMAT).toBe(Content.MAP_FORMAT);
    expect(MapDoor.MAP_VERSION).toBe(Content.MAP_VERSION);
    expect(MapDoor.BUNDLE_FORMAT).toBe(Content.BUNDLE_FORMAT);
    expect(MapDoor.BUNDLE_VERSION).toBe(Content.BUNDLE_VERSION);
    expect(MapDoor.LOCAL_MAP).toBe(LOCAL_MAP);
  });

  test("does not hand on the page's sentence for a map the loader took, which blames the build (the tool says its own)", () => {
    expect(Object.keys(MapDoor)).not.toContain("NOT_THE_MAP");
    expect(Object.values(MapDoor)).not.toContain(Content.NOT_THE_MAP);
  });

  test("does not hand on the page's sentence for a movement table either: readMovement's refusal carries it", () => {
    expect(Object.keys(MapDoor)).not.toContain("NOT_THE_MOVEMENT");
    expect(Object.values(MapDoor)).not.toContain(Content.NOT_THE_MOVEMENT);
  });
});
