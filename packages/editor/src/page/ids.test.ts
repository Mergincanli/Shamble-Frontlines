// The ids the page gives new entries (ids.ts): the least free number of the word, an id the game's rule takes, never
// one its list holds; a freed id is given again, and ids of other words or lists do not count.
import { describe, expect, test } from "vitest";
import { isId } from "../document/rules.ts";
import { nextId } from "./ids.ts";

const listOf = (...ids: string[]): { readonly id: string }[] => ids.map((id) => ({ id }));

describe("a new entry's id: its word and the least number no entry of its list holds", () => {
  test("an empty list gives the word's first number", () => {
    expect(nextId([], "box")).toBe("box_1");
    expect(nextId([], "ramp")).toBe("ramp_1");
  });

  test("a held number is passed over, a freed one is given again, and ids of another word do not count", () => {
    expect(nextId(listOf("box_1", "box_2"), "box")).toBe("box_3");
    expect(nextId(listOf("box_1", "box_3"), "box")).toBe("box_2");
    expect(nextId(listOf("ramp_1", "box_10", "street_house_a"), "box")).toBe("box_1");
  });

  test("over a full list of 512 boxes it gives the next, and every id it gives keeps the game's id rule and is new", () => {
    const entries = Array.from({ length: 512 }, (_, at) => ({ id: `box_${at + 1}` }));
    expect(nextId(entries, "box")).toBe("box_513");
    for (let held = 0; held <= 20; held += 1) {
      const id = nextId(entries.slice(0, held), "ramp");
      expect(isId(id), id).toBe(true);
      expect(entries.slice(0, held).some((entry) => entry.id === id)).toBe(false);
    }
  });
});
