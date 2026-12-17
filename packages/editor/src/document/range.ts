// The shooting range (EDITOR_V2.md section 8, E5; his Advisor's line of 11 December, "the Shooting Range Map in the
// level tool": flat lanes, high ground, ledges, cover walls and a window, for his aim and shooting tests at high ground
// and ledges): a level the tool makes, as it makes the metrics gym (gym.ts), and an ordinary level from then on, saved,
// copied, opened, checked and played like any other. Its numbers are lane 3's, defaults for his veto.
// The default camera turns 64 degrees (content/camera/follow.json, "turn_deg"), so W moves him along (-0.90, -0.44) on x
// and z (packages/client/src/input/move.ts) and -x is the axis nearest the top of his screen: the lanes run along -x and
// his start faces 270 degrees (facing 0 looks along +z, 90 along +x). The stairs climb along -x too, 10 m wide for the
// keys' drift (about half a metre across for each metre along: toward -z with W, back toward +z with S), a wall on W's side. Each rise is under the movement table's snap-down, the drop he may take on a box
// and stay on the ground (crates/sim/src/movement.rs, the snap after a move), and under his step-up; the tests read both
// from the build's table. Every solid stands on the floor but the shelves and the window's top piece, which float (a
// floating tread would be a wall to him: crates/sim/src/body.rs). The targets are spawns, so a soldier placed at one
// stands on its shelf or platform (crates/sim/src/soldiers.rs: spawns ranked by their ids' bytes, each soldier at his
// spawn's point); the high ground's and the shelves' targets have a wall at body height right behind them, where the aim
// lands under lane 1's AIM-THROUGH (crates/sim/src/aim.rs). All sums are made in whole millimetres.
import { canonicalOf } from "@shamble/client/canonical-text";
import { type Bounds, MAP_FORMAT, MAP_VERSION, type Region, type Shape, type Spawn } from "@shamble/client/map";
import { metresOfMillimetres } from "./rules.ts";

/** The range's id. */
export const RANGE_ID = "shooting-range";

/** 65 m along x by 70 m along z, 20 m high. */
export const RANGE_BOUNDS: Bounds = { min: [-45, 0, -35], max: [20, 20, 35] };

/** The stairs to the high ground: rises and treads in millimetres, the treads 10 m wide from z -28 to -18. */
export const RANGE_STAIRS = { rises: 25, riseMm: 160, treadMm: 500, footXMm: 8_500, fromZ: -28, toZ: -18 } as const;

/** The window's opening, in metres: across z, and from its sill up to its top. */
export const RANGE_WINDOW = { fromZ: 26.4, toZ: 27.6, sill: 1, top: 2 } as const;

/** His start: the first spawn by the game's byte order, at the lanes' head, facing along them. */
export const RANGE_START: Spawn = { id: "range_00_start", at: [14, 0, 0], facing_deg: 270 };

/**
 * The targets, in the order their ids give, the high ground's first: in a match with the map's targets each holds a
 * dummy (lane 1's DUMMY-SPAWN (c): every spawn whose id begins `target_` but his own, which stays the first by bytes).
 */
export const RANGE_TARGETS: readonly Spawn[] = [
  { id: "target_01_high_open", at: [-6, 4, -21], facing_deg: 90 },
  { id: "target_02_high_parapet", at: [-6, 4, -28.5], facing_deg: 90 },
  { id: "target_03_ledge_1m", at: [-9.4, 1, 15.75], facing_deg: 90 },
  { id: "target_04_ledge_2m", at: [-9.4, 2, 19.25], facing_deg: 90 },
  { id: "target_05_ledge_3m", at: [-9.4, 3, 22.75], facing_deg: 90 },
  { id: "target_06_ledge_4_5m", at: [-9.4, 4.5, 26.25], facing_deg: 90 },
  { id: "target_07_lane_10m", at: [4, 0, 0], facing_deg: 90 },
  { id: "target_08_lane_20m", at: [-6, 0, 0], facing_deg: 90 },
  { id: "target_09_lane_30m", at: [-16, 0, 0], facing_deg: 90 },
  { id: "target_10_lane_45m", at: [-31, 0, 0], facing_deg: 90 },
  { id: "target_11_cover_low", at: [-1.5, 0, 13], facing_deg: 90 },
  { id: "target_12_cover_tall", at: [-1.5, 0, 19], facing_deg: 90 },
  { id: "target_13_window", at: [-4.5, 0, 27], facing_deg: 90 },
];

const box = (id: string, min: readonly [number, number, number], max: readonly [number, number, number]): Shape => ({ id, type: "box", min: [...min], max: [...max] });

/** The 25 treads, the lowest first, each a box from the floor: the top one meets the platform's front face at x -4. */
function treads(): Shape[] {
  const { rises, riseMm, treadMm, footXMm, fromZ, toZ } = RANGE_STAIRS;
  return Array.from({ length: rises }, (_, index) => {
    const step = index + 1;
    const fromXMm = footXMm - step * treadMm;
    return box(`range_stairs_${String(step).padStart(2, "0")}`, [metresOfMillimetres(fromXMm), 0, fromZ], [metresOfMillimetres(fromXMm + treadMm), metresOfMillimetres(step * riseMm), toZ]);
  });
}

/** The solid pieces: the high ground, its stairs, the ledge wall and its shelves, the cover walls and the window. */
function shapes(): Shape[] {
  return [
    // The high ground, 3 m deep and 12 m wide, 4 m up; the wall behind its targets to their body height (1.8 m over its
    // top); the parapet 1 m over its top in front of its -z end; the wall along the stairs' -z side.
    box("range_high_platform", [-7, 0, -30], [-4, 4, -18]),
    box("range_high_backstop", [-7.3, 0, -30], [-7, 5.8, -18]),
    box("range_high_parapet", [-4, 0, -30], [-3.7, 5, -28]),
    box("range_stairs_guide", [-3.7, 0, -28.3], [8.5, 5, -28]),
    ...treads(),
    // The ledge wall, 14 m wide and 7 m high, facing his start; its four shelves side by side on its +x face, 3 m wide,
    // 1.2 m deep and 0.3 m thick, open underneath.
    box("range_ledge_wall", [-11, 0, 14], [-10, 7, 28]),
    box("range_ledge_1m", [-10, 0.7, 14.25], [-8.8, 1, 17.25]),
    box("range_ledge_2m", [-10, 1.7, 17.75], [-8.8, 2, 20.75]),
    box("range_ledge_3m", [-10, 2.7, 21.25], [-8.8, 3, 24.25]),
    box("range_ledge_4_5m", [-10, 4.2, 24.75], [-8.8, 4.5, 27.75]),
    // Cover walls, 0.3 m thick: at his start a low one across the middle lane and a tall one across the first; mid-field
    // the same pair, a target behind each.
    box("range_cover_start_low", [10.7, 0, -2], [11, 1, 2]),
    box("range_cover_start_tall", [10.7, 0, -8], [11, 2.2, -4]),
    box("range_cover_mid_low", [0, 0, 11], [0.3, 1, 15]),
    box("range_cover_mid_tall", [0, 0, 17], [0.3, 2.2, 21]),
    // The window: a wall 6 m wide and 3 m high, its opening 1.2 m wide from 1 m to 2 m up, in four boxes.
    box("range_window_left", [2, 0, 24], [2.3, 3, RANGE_WINDOW.fromZ]),
    box("range_window_right", [2, 0, RANGE_WINDOW.toZ], [2.3, 3, 30]),
    box("range_window_sill", [2, 0, RANGE_WINDOW.fromZ], [2.3, RANGE_WINDOW.sill, RANGE_WINDOW.toZ]),
    box("range_window_top", [2, RANGE_WINDOW.top, RANGE_WINDOW.fromZ], [2.3, 3, RANGE_WINDOW.toZ]),
  ];
}

/** The three lanes, grass strips 4 m wide from the cover at his start down to x -40 (on bare ground street is near unseen). */
const REGIONS: readonly Region[] = [
  { id: "range_lane_a", kind: "grass", min: [-40, -8], max: [12, -4] },
  { id: "range_lane_b", kind: "grass", min: [-40, -2], max: [12, 2] },
  { id: "range_lane_c", kind: "grass", min: [-40, 4], max: [12, 8] },
];

/** The range's text in the game's own form (files.ts writes New's level the same way). */
export function rangeText(): string {
  return canonicalOf({ format: MAP_FORMAT, version: MAP_VERSION, id: RANGE_ID, bounds: RANGE_BOUNDS, spawns: [RANGE_START, ...RANGE_TARGETS], shapes: shapes(), regions: [...REGIONS] });
}

/** The status line once the range is open: one row at 1280 px wide, as long as the gym's (a second row would shrink the views). */
export const RANGE_WORDS =
  "The shooting range is open: lanes with targets at 10, 20, 30 and 45 m, high ground 4 m up by stairs, shelves at 1, 2, 3 and 4.5 m, cover walls and a window.";
