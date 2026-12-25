// The camera panel's logic on the real camera schema and the game's own camera file (change-set 4c, step 5). Plain
// JavaScript, so that it reads both files with Node's own module: the page's packages have no Node types.
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { ADS_CAMERAS, PRESET_NUMBERS, readCamera } from "../app/content.ts";
import { canonicalText } from "./canonical-text.mjs";
import { FollowCamera } from "./follow.ts";
import { applyPreset, copyText, defaultPreset, held, onStep, panelSchema, restAngle, restore, setAuto, setNumber, setWord, shown, typed } from "./settings.ts";

const file = (path) => readFileSync(new URL(`../../../../${path}`, import.meta.url), "utf8");
const SCHEMA = file("packages/types/src/generated/content/schema/camera.schema.json");
const GAME = file("content/camera/follow.json");

/** The game's camera table, a new one at every call. */
function table() {
  const read = readCamera(JSON.parse(GAME));
  if (!read.ok) throw new Error(read.problem);
  return read.value;
}

const schema = panelSchema(SCHEMA, table());
const slider = (name) => {
  const found = schema.sliders.find((entry) => entry.name === name);
  if (found === undefined) throw new Error(`no slider ${name}`);
  return found;
};

test("a slider for every number of the camera table, in the table's order, with the schema's limits", () => {
  // The sights' word is no number: its control is a choice of three, not a slider.
  const names = Object.keys(table()).filter((name) => name !== "id" && name !== "presets" && name !== "ads_camera");
  expect(schema.sliders.map((entry) => entry.name)).toEqual(names);
  expect(schema.sliders).toHaveLength(28);
  expect([schema.format, schema.version]).toEqual(["shamble-camera", 3]);
  // The ends are the schema's own, read here a second way: by the property's name, the angle override's from its
  // number form.
  const properties = JSON.parse(SCHEMA).properties;
  for (const { name, min, max } of schema.sliders) {
    const property = name === "angle_override_deg" ? properties[name].oneOf[1] : properties[name];
    expect([name, min, max]).toEqual([name, property.minimum, property.maximum]);
  }
  // And a few by their numbers: his sliders' ends (the camera kind's ranges) and the override's 10 to 89.
  const ends = (name) => [slider(name).min, slider(name).max, slider(name).step];
  expect(ends("height_m")).toEqual([2, 120, 0.1]);
  expect(ends("distance_m")).toEqual([0, 150, 0.1]);
  expect(ends("turn_deg")).toEqual([-180, 180, 0.1]);
  expect(ends("angle_override_deg")).toEqual([10, 89, 0.1]);
  expect(ends("dead_zone_x")).toEqual([0, 0.95, 0.001]);
  expect(ends("look_ahead_gain")).toEqual([0, 2, 0.001]);
  expect(ends("look_height_m")).toEqual([0, 1.9, 0.001]);
  // The sights: the four ends his own drag of his Testlines sliders gave (2 December), and the margin's 0 to 1.
  expect(ends("ads_flatten_floor_deg")).toEqual([5, 89, 0.1]);
  expect(ends("ads_slide_reach_m")).toEqual([0, 40, 0.01]);
  expect(ends("ads_dead_zone_scale")).toEqual([0, 1, 0.001]);
  expect(ends("ads_camera_ease_per_s")).toEqual([1, 30, 0.01]);
  expect(ends("ads_view_margin")).toEqual([0, 1, 0.001]);
});

test("every number of the game's camera file and of its presets is a place its slider can stand", () => {
  const camera = table();
  const onGrid = (name, value) => {
    const { min, max, step } = slider(name);
    const steps = (value - min) / step;
    expect([name, value, value >= min && value <= max, Math.abs(steps - Math.round(steps)) < 1e-6]).toEqual([name, value, true, true]);
    // And the panel shows it as the file has it.
    expect(Number(shown(slider(name), value))).toBe(value);
  };
  for (const { name } of schema.sliders) if (typeof camera[name] === "number") onGrid(name, camera[name]);
  expect(camera.presets).toHaveLength(5);
  expect(PRESET_NUMBERS).toEqual(["height_m", "distance_m", "turn_deg", "lens_vertical_fov_deg", "ads_slide_reach_m"]);
  for (const preset of camera.presets) for (const name of PRESET_NUMBERS) onGrid(name, preset[name]);
  // And each preset's word is one of the three the table takes.
  for (const preset of [camera, ...camera.presets]) expect([preset.id, ADS_CAMERAS.includes(preset.ads_camera)]).toEqual([preset.id, true]);
});

test("a schema that is none, that leaves a number without two closed ends, or the sights' word without its words, opens no panel", () => {
  expect(() => panelSchema("[]", table())).toThrow("names no format and version");
  expect(() => panelSchema("{", table())).toThrow();
  const without = (change) => {
    const tree = JSON.parse(SCHEMA);
    change(tree.properties);
    return JSON.stringify(tree);
  };
  expect(() => panelSchema(without((properties) => delete properties.height_m.maximum), table())).toThrow("gives height_m no closed limits");
  expect(() => panelSchema(without((properties) => delete properties.look_height_m), table())).toThrow("gives look_height_m no closed limits");
  expect(() =>
    panelSchema(
      without((properties) => {
        properties.turn_deg.exclusiveMinimum = properties.turn_deg.minimum;
        delete properties.turn_deg.minimum;
      }),
      table(),
    ),
  ).toThrow("gives turn_deg no closed limits");
  // The angle override's limits are its number form's: the word's form has none.
  expect(() => panelSchema(without((properties) => properties.angle_override_deg.oneOf.reverse()), table())).toThrow("gives angle_override_deg no closed limits");
  // A member the schema does not know is refused too, and so is one that only the schema's prototype would give.
  expect(() => panelSchema(SCHEMA, { ...table(), toString: 1 })).toThrow("gives toString no closed limits");
  // The sights' word: a list of distinct words that holds the table's own, or no panel.
  const noWords = "gives ads_camera no words to choose from";
  expect(() => panelSchema(without((properties) => delete properties.ads_camera.enum), table())).toThrow(noWords);
  expect(() => panelSchema(without((properties) => delete properties.ads_camera), table())).toThrow(noWords);
  expect(() => panelSchema(without((properties) => (properties.ads_camera.enum = [])), table())).toThrow(noWords);
  expect(() => panelSchema(without((properties) => (properties.ads_camera.enum = ["pitch", 1])), table())).toThrow(noWords);
  expect(() => panelSchema(without((properties) => (properties.ads_camera.enum = ["pitch", "pan", "pitch"])), table())).toThrow(noWords);
  expect(() => panelSchema(without((properties) => (properties.ads_camera.enum = "pitch")), table())).toThrow(noWords);
  expect(() => panelSchema(without((properties) => (properties.ads_camera.enum = ["pan", "off"])), table())).toThrow('has no word "pitch" for ads_camera');
});

test("the sights' word's choices are the schema's three words; a word chosen goes into the table, any other text changes nothing", () => {
  expect(schema.words).toEqual(["pitch", "pan", "off"]);
  expect(schema.words).toEqual(ADS_CAMERAS);
  const camera = table();
  expect(camera.ads_camera).toBe("pitch");
  for (const word of ["pan", "off", "pitch"]) {
    expect([word, setWord(camera, schema, word)]).toEqual([word, true]);
    expect(camera.ads_camera).toBe(word);
  }
  // A text that is not one of the words, however near, is no choice: nothing of the table moves.
  const before = JSON.stringify(camera);
  for (const other of ["Pan", " pan", "pan ", "tilt", "", "auto", "toString"]) expect([other, setWord(camera, schema, other)]).toEqual([other, false]);
  expect(JSON.stringify(camera)).toBe(before);
  // The word chosen is in the copied text, at the file's own place; only that line differs from the file.
  expect(setWord(camera, schema, "off")).toBe(true);
  const copied = copyText(camera, schema);
  expect(JSON.parse(copied).ads_camera).toBe("off");
  const lines = (text) => text.split("\n");
  const differing = lines(copied).filter((line, at) => line !== lines(GAME)[at]);
  expect(differing).toEqual(['  "ads_camera": "off",']);
  // A preset's word wins over the one chosen, and the reset gives the file's back.
  const start = table();
  applyPreset(camera, start.presets[4], () => {});
  expect(camera.ads_camera).toBe("pan");
  restore(camera, start, () => {});
  expect(camera.ads_camera).toBe("pitch");
});

test("a slider's number is held to its two ends and written into the table in place", () => {
  const camera = table();
  const height = slider("height_m");
  expect(held(height, 50)).toBe(50);
  expect(held(height, 1)).toBe(2);
  expect(held(height, 1e9)).toBe(120);
  expect(held(height, Number.NaN)).toBe(2);
  expect(held(height, Number.POSITIVE_INFINITY)).toBe(2);
  expect(Object.is(held(slider("turn_deg"), -0), 0)).toBe(true);
  const same = camera;
  expect(setNumber(camera, height, 33.3)).toBe(33.3);
  expect(setNumber(camera, slider("dead_zone_x"), 7)).toBe(0.95);
  expect([same.height_m, same.dead_zone_x]).toEqual([33.3, 0.95]);
  // Nothing else moved.
  const fresh = table();
  expect({ ...camera, height_m: fresh.height_m, dead_zone_x: fresh.dead_zone_x }).toEqual(fresh);
});

test("the auto box and the angle's slider agree: ticked sends the word, unticked the resting view's own angle within 10 to 89", () => {
  const camera = table();
  const angle = slider("angle_override_deg");
  expect(camera.angle_override_deg).toBe("auto");
  // The file's camera rests looking 30.73 degrees below level (follow.test.mjs pins the same view): the slider's 30.7.
  expect(restAngle(camera)).toBeCloseTo(30.73, 2);
  expect(setAuto(camera, angle, false)).toBe(30.7);
  expect(camera.angle_override_deg).toBe(30.7);
  expect(setAuto(camera, angle, true)).toBe(30.7);
  expect(camera.angle_override_deg).toBe("auto");
  // A view steeper or flatter than the slider's ends is held to them.
  expect(setAuto({ ...camera, height_m: 120, distance_m: 0, look_ahead_base_m: 0, look_ahead_min_m: 0 }, angle, false)).toBe(89);
  expect(setAuto({ ...camera, height_m: 2, distance_m: 150 }, angle, false)).toBe(10);
  expect(onStep(angle, 35.25)).toBe(35.3);
  expect(onStep(slider("look_ahead_gain"), 0.12345)).toBe(0.123);
  expect(onStep(slider("height_m"), 1e9)).toBe(120);
  // The slider itself writes the number form.
  expect(setNumber(camera, angle, 60)).toBe(60);
  expect(camera.angle_override_deg).toBe(60);
});

test("the resting view's angle is the camera's own: held as the override, the camera looks where auto looked", () => {
  for (const preset of [null, ...table().presets]) {
    const auto = table();
    if (preset !== null) applyPreset(auto, preset, () => {});
    const byWord = new FollowCamera();
    byWord.update(0, 3, 1, -7, 0, 0, auto);
    const byNumber = new FollowCamera();
    byNumber.update(0, 3, 1, -7, 0, 0, { ...auto, angle_override_deg: restAngle(auto) });
    for (const part of [0, 1, 2]) {
      expect(byNumber.position[part]).toBeCloseTo(byWord.position[part], 9);
      expect(byNumber.look[part]).toBeCloseTo(byWord.look[part], 9);
    }
  }
});

test("a preset sets its five numbers and its word and leaves the rest; a reset gives the file's values back", () => {
  const camera = table();
  const start = table();
  const iso = camera.presets.find((preset) => preset.id === "iso");
  setNumber(camera, slider("look_ahead_gain"), 1.5);
  applyPreset(camera, iso, () => {});
  expect([camera.height_m, camera.distance_m, camera.turn_deg, camera.lens_vertical_fov_deg, camera.ads_slide_reach_m, camera.ads_camera]).toEqual([40, 56.6, 45, 15, 16, "pitch"]);
  const own = { height_m: start.height_m, distance_m: start.distance_m, turn_deg: start.turn_deg, lens_vertical_fov_deg: start.lens_vertical_fov_deg, ads_slide_reach_m: start.ads_slide_reach_m, ads_camera: start.ads_camera };
  expect({ ...camera, ...own }).toEqual({
    ...start,
    look_ahead_gain: 1.5,
  });
  // His "foxhole" preset slides: its word is set too.
  applyPreset(camera, camera.presets.find((preset) => preset.id === "foxhole"), () => {});
  expect([camera.ads_camera, camera.ads_slide_reach_m, start.ads_camera, start.ads_slide_reach_m]).toEqual(["pan", 16, "pitch", 9.8]);
  setAuto(camera, slider("angle_override_deg"), false);
  restore(camera, start, () => {});
  expect(camera).toEqual(start);
  // The reset copies the presets: a later change to the table's presets never reaches the values it resets to.
  expect(camera.presets).not.toBe(start.presets);
  expect(camera.presets[0]).not.toBe(start.presets[0]);
});

test("default is the file's own five preset numbers and its word: after another preset it gives them back and leaves the rest", () => {
  const camera = table();
  const start = table();
  // Made from the table the panel was mounted with, never read back from a table a preset has changed.
  const byDefault = defaultPreset(start);
  expect(byDefault).toEqual({
    id: "default",
    height_m: start.height_m,
    distance_m: start.distance_m,
    turn_deg: start.turn_deg,
    lens_vertical_fov_deg: start.lens_vertical_fov_deg,
    ads_slide_reach_m: start.ads_slide_reach_m,
    ads_camera: start.ads_camera,
  });
  expect(camera.presets.some((preset) => preset.id === "default")).toBe(false);
  let placed = 0;
  applyPreset(camera, camera.presets[4], () => {});
  setNumber(camera, slider("dead_zone_x"), 0.3);
  setAuto(camera, slider("angle_override_deg"), false);
  const held = camera.angle_override_deg;
  expect([camera.height_m, camera.distance_m]).not.toEqual([start.height_m, start.distance_m]);
  expect([camera.presets[4].id, camera.ads_camera, camera.ads_slide_reach_m]).toEqual(["foxhole", "pan", 16]);
  applyPreset(camera, byDefault, () => (placed += 1));
  expect(placed).toBe(1);
  // The five and the word are the file's again; what a preset never sets stays as the panel left it.
  expect(camera).toEqual({ ...start, dead_zone_x: 0.3, angle_override_deg: held });
});

test("a preset and the reset both place the camera: each ends with the one callback, once, the table already changed", () => {
  const camera = table();
  const start = table();
  const calls = [];
  // What the picture hands the panel: the follow camera's own reset, which the next frame then places it by.
  const follow = new FollowCamera();
  const placed = () => {
    follow.reset();
    calls.push([camera.height_m, camera.distance_m, camera.turn_deg, camera.lens_vertical_fov_deg]);
  };
  follow.update(0, 0, 0, 0, 0, 0, camera);
  const before = [...follow.position];
  // An eased camera barely moves in a hundredth of a second; a placed one stands where the new table puts it.
  applyPreset(camera, camera.presets[4], placed);
  follow.update(0.01, 0, 0, 0, 0, 0, camera);
  const direct = new FollowCamera();
  direct.update(0, 0, 0, 0, 0, 0, camera);
  expect([...follow.position]).toEqual([...direct.position]);
  expect([...follow.position]).not.toEqual(before);
  restore(camera, start, placed);
  follow.update(0.01, 0, 0, 0, 0, 0, camera);
  expect([...follow.position]).toEqual(before);
  expect(calls).toEqual([
    [52, 42, 45, 18],
    [start.height_m, start.distance_m, start.turn_deg, start.lens_vertical_fov_deg],
  ]);
  // Without the callback's reset the camera eases: after the same hundredth of a second it is still near the old place.
  const eased = new FollowCamera();
  eased.update(0, 0, 0, 0, 0, 0, camera);
  applyPreset(camera, camera.presets[4], () => {});
  eased.update(0.01, 0, 0, 0, 0, 0, camera);
  expect(Math.hypot(eased.position[0] - before[0], eased.position[1] - before[1], eased.position[2] - before[2])).toBeLessThan(5);
  expect(Math.hypot(eased.position[0] - direct.position[0], eased.position[1] - direct.position[1], eased.position[2] - direct.position[2])).toBeGreaterThan(20);
});

test("copy values gives the camera file's own text: the untouched table is the game's file byte for byte", () => {
  expect(copyText(table(), schema)).toBe(GAME);
});

test("copy values after a change is a camera file in the one form, with the panel's values in it", () => {
  const camera = table();
  setNumber(camera, slider("height_m"), 31.4);
  setNumber(camera, slider("angle_override_deg"), 42.5);
  applyPreset(camera, camera.presets[4], () => {});
  setNumber(camera, slider("dead_zone_y"), 0.123);
  const text = copyText(camera, schema);
  expect(canonicalText(text)).toBe(text);
  const read = readCamera(JSON.parse(text));
  expect(read).toEqual({ ok: true, value: camera });
  expect(text).toContain('  "angle_override_deg": 42.5,\n');
  expect(text).toContain('  "dead_zone_y": 0.123,\n');
  // Each slider at each of its two ends gives a file the page's reader takes.
  for (const entry of schema.sliders) {
    for (const end of [entry.min, entry.max]) {
      const at = table();
      setNumber(at, entry, end);
      expect(readCamera(JSON.parse(copyText(at, schema)))).toEqual({ ok: true, value: at });
    }
  }
});

test("a number between a slider's steps is shown in full, never rounded to a step", () => {
  const height = slider("height_m");
  expect(shown(height, 24)).toBe("24.0");
  expect(shown(height, 41.5)).toBe("41.5");
  expect(shown(height, 41.55)).toBe("41.55");
  expect(shown(slider("look_ahead_gain"), 0.5)).toBe("0.500");
  expect(shown({ ...height, step: 1 }, 41.5)).toBe("41.5");
  expect(shown({ ...height, step: 1 }, 41)).toBe("41");
});

// A typed value (his wish of 2026-11-30): what the text typed into a value's box says.
test("a typed text is a number, the word auto, or nothing: a decimal comma is a point, and a slip of the hand changes no value", () => {
  // Numbers as he types them, a Dutch decimal comma among them, with spaces at the ends, a sign, a leading point.
  expect([typed("24.5"), typed("24,5"), typed("  7 "), typed("-90"), typed("+3"), typed(".5"), typed("5."), typed("0"), typed("-0,25")]).toEqual([24.5, 24.5, 7, -90, 3, 0.5, 5, 0, -0.25]);
  // The word, as the panel shows it.
  expect([typed("auto"), typed(" auto ")]).toEqual(["auto", "auto"]);
  // Nothing: no text, two separators, an exponent, letters, other forms of a number, a word that is not the one.
  const nothing = ["", "   ", "1,2,3", "1.2.3", "1,2.3", "1e3", "abc", "12m", "Infinity", "-Infinity", "NaN", "0x10", "1 2", "--1", "+-1", ".", ",", "-", "Auto", "AUTO", "24.5`"];
  for (const text of nothing) expect([text, typed(text)]).toEqual([text, null]);
});

test("a typed number is held to its slider's two ends and is not moved onto a step; the panel shows it in full", () => {
  const camera = table();
  // Past an end: the end itself, and the panel shows the end.
  expect(setNumber(camera, slider("height_m"), typed("500"))).toBe(120);
  expect([camera.height_m, shown(slider("height_m"), camera.height_m)]).toEqual([120, "120.0"]);
  expect(setNumber(camera, slider("height_m"), typed("-4"))).toBe(2);
  expect(setNumber(camera, slider("camera_turn_rad_per_px"), typed("1"))).toBe(0.03);
  // Between two steps of the slider (0.1 for the height): the typed number itself, shown as typed.
  expect(setNumber(camera, slider("height_m"), typed("24,55"))).toBe(24.55);
  expect(shown(slider("height_m"), camera.height_m)).toBe("24.55");
  // The copied text holds the typed number, in the file's own form.
  expect(JSON.parse(copyText(camera, schema)).height_m).toBe(24.55);
  // The angle: a typed number is the number form, and the word is the word again.
  expect(setNumber(camera, slider("angle_override_deg"), typed("37,5"))).toBe(37.5);
  expect(camera.angle_override_deg).toBe(37.5);
  setAuto(camera, slider("angle_override_deg"), typed("auto") === "auto");
  expect(camera.angle_override_deg).toBe("auto");
});
