import { expect, test } from "vitest";
import * as types from "./index.ts";
import type { AimPoint, Command, Input, Join, JoinAccepted, JoinRejected, RejectReason } from "./index.ts";
import type { LayoutCheck, OtherSoldier, OwnSoldier, OwnState, OwnWeapon, ShotEvent, Snapshot, SnapshotAck, ViewTime } from "./index.ts";
import type { Bounds, Camera, Ground, MapDocument, Movement, Preset, Region, Shape, Spawn, Toward, Weapon } from "./index.ts";

test("the package exports the layout, its hash and the check", () => {
  expect(Object.keys(types).sort()).toEqual(["BLOCK_BYTES", "BLOCK_LAYOUT", "LAYOUT_HASH", "checkLayoutHash", "numberLimits"]);
  expect(Object.keys(types.BLOCK_LAYOUT)).toEqual(["header", "echo", "link", "own", "soldiers", "shots"]);
  expect(types.BLOCK_LAYOUT.header.fields.layout_hash).toEqual({ offset: 4, type: "u32" });
  // Each section starts where the one before it ends: its rows times its stride further on.
  const { header, echo, link, own, soldiers, shots } = types.BLOCK_LAYOUT;
  const sections = [header, echo, link, own, soldiers, shots];
  let at = 0;
  for (const section of sections) {
    expect(section.offset).toBe(at);
    at += section.rows * section.stride;
  }
  expect([at, types.BLOCK_BYTES]).toEqual([4112, 4112]);
  // The soldiers' rows: one per slot of a match, 48 of 44 bytes (his health at 40 since the dummy and the hit); a
  // float is a field type of its own. The shots' rows (the shot's pull request): the most a snapshot carries, 48 of
  // 40 bytes (the soldier hit and the damage at 32 and 36), counted in the header.
  expect([soldiers.rows, soldiers.stride, own.rows, shots.rows, shots.stride]).toEqual([48, 44, 1, 48, 40]);
  expect(soldiers.fields.facing_x).toEqual({ offset: 28, type: "f32" });
  expect(soldiers.fields.health).toEqual({ offset: 40, type: "u32" });
  // The owner's rounds and what is left of his reload, after his aim.
  expect([own.stride, own.fields.rounds, own.fields.reload]).toEqual([28, { offset: 20, type: "u32" }, { offset: 24, type: "u32" }]);
  expect(header.fields.soldier_count).toEqual({ offset: 8, type: "u32" });
  expect(header.fields.shot_count).toEqual({ offset: 12, type: "u32" });
  expect(shots.fields.end_z).toEqual({ offset: 24, type: "f32" });
  expect([shots.fields.hit, shots.fields.damage]).toEqual([{ offset: 32, type: "u32" }, { offset: 36, type: "u32" }]);
  const check: LayoutCheck = types.checkLayoutHash(new ArrayBuffer(0));
  expect(check.ok).toBe(false);
});

// Only the type check (tsc) proves what this test is for: that each message type is exported and has the shape its
// Rust type gives. Vitest strips types, so here it can only fail on the three values checked at the end.
test("values of the fifteen message types build (their shapes are proven by tsc, not by this run)", () => {
  const hash = Array.from({ length: 32 }, () => 0) as Join["content_hash"];
  const join: Join = { token: [1, 2, 3], protocol_version: 5, content_hash: hash };
  const accepted: JoinAccepted = {
    slot: 0,
    team: 1,
    squad: 2,
    mode_id: "mode",
    mode_hash: hash,
    content_hash: join.content_hash,
    server_tick: 90,
    tick_rate_hz: 30,
    snapshot_rate_hz: 30,
  };
  const aim: AimPoint = { x: -100, y: 150, z: 2500 };
  const view_time: ViewTime = { tick: 88, fraction: 32768 };
  const presses = Array.from({ length: 16 }, () => 0) as Command["presses"];
  const command: Command = { tick: 91, sequence: 7, move_x: 127, move_y: -127, buttons: 1, presses, aim, view_time };
  const ack: SnapshotAck = { group: 0, tick: 90 };
  const input: Input = { acks: [ack], commands: [command] };
  const own: OwnState = { buttons: command.buttons, presses };
  // His weapon: seven whole numbers, the two timers in the simulation's time units (3,000 a second).
  const weapon: OwnWeapon = { gun: 0, flags: 1, cooldown: 170, raise: 0, ammo: 0, reload: 0, stowed: 0 };
  // @ts-expect-error a weapon holds every one of its seven numbers
  const short: OwnWeapon = { gun: 0, flags: 0, cooldown: 0, raise: 0, ammo: 0, reload: 0 };
  // The own soldier: his row field for field, each float as its bits (0x3f800000 is 1), the stamina a 64-bit count.
  const soldier: OwnSoldier = {
    generation: 1,
    flags: 7,
    team: 0,
    position: [0x4148_0000, 0, 0xc0e8_0000],
    velocity: [0, 0, 0],
    stamina: 288_000_000n,
    facing: [0x3f80_0000, 0],
    held_move: [command.move_x, command.move_y],
    aim,
    pull: [0, 0],
    weapon,
    health: 10_000,
  };
  // One shot of the tick: who fired, the gun, what stopped it (4, a soldier's body), where it started and stopped as
  // bits, and the soldier it hit (his slot and its generation) with the damage, in hundredths of a point.
  const shot: ShotEvent = {
    slot: 0,
    generation: 1,
    gun: 0,
    stop: 4,
    start: [0x4148_0000, 0x3fae_147b, 0],
    end: [0x4260_0000, 0x3fae_147b, 0],
    hit_slot: 1,
    hit_generation: 3,
    damage: 800,
  };
  // @ts-expect-error a shot's point has three numbers
  const flat: ShotEvent = { ...shot, end: [0, 0] };
  // Another soldier: what a client draws him from, his feet and facing as bits, and his health.
  const other: OtherSoldier = { slot: 1, generation: 3, flags: 1, team: 1, position: [0x4120_0000, 0, 0], facing: [0xbf80_0000, 0], health: 9_200 };
  // @ts-expect-error his facing has two numbers
  const leaning: OtherSoldier = { ...other, facing: [0, 0, 0] };
  const snapshot: Snapshot = {
    server_tick: 92,
    baseline_tick: null,
    newest_command_received: command.sequence,
    last_processed_command: null,
    group: ack.group,
    own,
    soldier,
    shots: [shot],
    shot_count: 1,
    others: [other],
    other_count: 1,
  };
  expect([snapshot.shots[0]?.stop, flat.slot, snapshot.others[0]?.health, leaning.slot]).toEqual([4, 0, 9_200, 1]);
  const reason: RejectReason = "RoomFull";
  const rejected: JoinRejected = { reason };
  expect(rejected.reason).toBe("RoomFull");
  expect(snapshot.own?.presses).toHaveLength(16);
  expect(accepted.content_hash).toHaveLength(32);
  expect(input.commands[0]?.aim).toBe(aim);
  expect(snapshot.baseline_tick).toBeNull();
  expect(snapshot.soldier?.stamina).toBe(288_000_000n);
  expect([snapshot.soldier?.weapon.cooldown, Object.keys(short)]).toEqual([170, ["gun", "flags", "cooldown", "raise", "ammo", "reload"]]);
});

// As above: tsc proves the shapes. A content file is JSON, so these are a file's own keys: a shape's `type` and a
// ramp's `rises_toward` stand beside its corners, and the fixed words are the file's own.
test("values of the eight content types build as a content file writes them (their shapes are proven by tsc)", () => {
  const bounds: Bounds = { min: [-32, 0, -24], max: [80, 20, 24] };
  const spawn: Spawn = { id: "street_1", at: [-20, 0, -0.9], facing_deg: 90 };
  const toward: Toward = "-z";
  const box: Shape = { id: "step", min: [30, 0, -10], max: [32, 0.55, -8], type: "box" };
  const ramp: Shape = { id: "roof", min: [-12, 2.6, -5.8], max: [-5.9, 4.7, -3.6], type: "ramp", rises_toward: toward };
  // @ts-expect-error a ramp says which side it rises toward
  const flat: Shape = { id: "roof", min: [0, 0, 0], max: [1, 1, 1], type: "ramp" };
  // @ts-expect-error a shape is a box or a ramp
  const wedge: Shape = { id: "roof", min: [0, 0, 0], max: [1, 1, 1], type: "wedge" };
  // @ts-expect-error a corner has three numbers
  const thin: Shape = { id: "wall", min: [0, 0], max: [1, 1, 1], type: "box" };
  const ground: Ground = "street";
  const region: Region = { id: "corner_street", kind: ground, min: [-32, -2.15], max: [20, 2.15] };
  const map: MapDocument = { id: "test-scene", bounds, spawns: [spawn], shapes: [box, ramp], regions: [region] };
  const movement: Movement = {
    id: "test-soldier",
    walk_speed_m_per_s: 5,
    sprint_multiplier: 1.5,
    speed_up_time_to_90pct_s: 0.2,
    stop_time_to_10pct_s: 0.2,
    air_control_pct: 100,
    body_radius_m: 0.5,
    jump_reach_m: 3,
    gravity_m_per_s2: 20,
    step_up_m: 0.5,
    sprint_time_from_full_s: 6,
    stamina_refill_time_s: 4,
    sprint_returns_at_pct: 25,
    push_strength_per_s: 10,
    push_radius_m: 0.5,
    ads_speed_multiplier: 0.5,
    body_height_m: 1.75,
    foot_radius_m: 0.2,
    pull_share_per_step: 0.25,
    pull_done_under_m: 0.05,
    pull_to_foot_pct: 80,
    step_allowance_m: 0.01,
    snap_down_m: 0.25,
    push_height_gap_m: 0.75,
    push_sideways_share: 0.6,
    push_keep_going_share: 0.4,
    push_most_m_per_step: 0.2,
    push_head_on_gate_m_per_s: 0.3,
    push_keep_going_gate_m_per_s: 0.15,
    gun_height_m: 0.9,
    aim_dead_zone_m: 0.3,
    dummy_health: 150,
    dummy_down_time_s: 2.5,
    hit_cylinder_radius_m: 0.35,
    hit_cylinder_height_m: 1.7,
    level_shot_height_grace_m: 0.45,
    slope_limit_deg: 50,
    hit_head_from_m: 1.5,
    hit_legs_to_m: 0.5,
    head_damage_multiplier: 3,
    body_damage_multiplier: 1,
    legs_damage_multiplier: 0.5,
  };
  expect(map.shapes.map((shape) => shape.type)).toEqual(["box", "ramp"]);
  expect([flat.type, wedge.id, thin.min.length]).toEqual(["ramp", "roof", 2]);
  expect(Object.keys(movement)).toHaveLength(42);
});

// The camera table (change-set 4c, step 4; the two turn numbers with the turn by the mouse; the sights camera's five
// numbers and its word with change-set 4d's sights): twenty-seven numbers, the angle override, the word "auto" or a
// number, and the sights' word, one of three.
test("a camera table builds as its file writes it, its angle override is the word auto or a number, and its sights' word one of three", () => {
  const camera: Camera = {
    id: "test-camera",
    height_m: 20,
    distance_m: 30,
    angle_override_deg: "auto",
    turn_deg: 30,
    lens_vertical_fov_deg: 20,
    camera_follow_rate_per_s: 6,
    look_follow_rate_per_s: 12,
    dead_zone_x: 0.5,
    dead_zone_y: 0.4,
    edge_push_rate_per_s: 4,
    look_ahead_base_m: 5,
    look_ahead_min_m: 1,
    look_ahead_max_m: 12,
    look_ahead_gain: 0.5,
    look_forward_range_m: 10,
    look_back_range_m: 6,
    look_side_max_m: 3,
    camera_shift_forward_m: 2,
    camera_shift_back_m: 1.5,
    camera_shift_side_m: 1,
    turn_follow_rate_per_s: 9,
    camera_turn_rad_per_px: 0.004,
    look_height_m: 1.25,
    ads_flatten_floor_deg: 30,
    ads_slide_reach_m: 8,
    ads_dead_zone_scale: 0.5,
    ads_camera_ease_per_s: 6,
    ads_view_margin: 0.9,
    ads_camera: "pitch",
    presets: [],
  };
  const preset: Preset = { id: "near", height_m: 24, distance_m: 16, turn_deg: 0, lens_vertical_fov_deg: 52, ads_slide_reach_m: 10, ads_camera: "pan" };
  // @ts-expect-error a preset sets the camera's place, turn and lens, the slide's reach and the word, and no other number of the table
  const wide: Preset = { ...preset, look_height_m: 1 };
  // @ts-expect-error a preset's word is one of the table's three
  const tilted: Preset = { ...preset, ads_camera: "tilt" };
  expect([wide.id, ({ ...camera, presets: [preset] } satisfies Camera).presets.length]).toEqual(["near", 1]);
  const held: Camera = { ...camera, angle_override_deg: 37.5 };
  // @ts-expect-error the one word is "auto"
  const other: Camera = { ...camera, angle_override_deg: "none" };
  // @ts-expect-error the sights' walking speed is no field of the camera: it is the movement's
  const more: Camera = { ...camera, ads_speed_multiplier: 0.55 };
  const panned: Camera = { ...camera, ads_camera: "pan" };
  const still: Camera = { ...camera, ads_camera: "off" };
  // @ts-expect-error the sights' word is "pitch", "pan" or "off"
  const tipped: Camera = { ...camera, ads_camera: "tilt" };
  expect([camera.angle_override_deg, held.angle_override_deg, other.id, Object.keys(more).length]).toEqual(["auto", 37.5, "test-camera", 32]);
  expect([camera.ads_camera, panned.ads_camera, still.ads_camera, tipped.id, tilted.id]).toEqual(["pitch", "pan", "off", "test-camera", "near"]);
  expect(Object.keys(camera)).toHaveLength(31);
});

// The weapon table (Shoot's first half, "the trigger"; the damage and the falloff since the dummy and the hit; the
// view's kick since the gun tuning panel; the magazine and the reload since the reload): the fifteen numbers that have
// a reader so far, by the file's own key names. A number that no code reads yet is no member.
test("a weapon table builds as its file writes it, with fifteen numbers and no more", () => {
  const weapon: Weapon = {
    id: "test-smg",
    fire_interval_s: 0.09,
    spread_rest_rad: 0.05,
    spread_rest_ads_rad: 0.02,
    range_m: 40,
    sprint_to_fire_delay_s: 0.2,
    click_kept_within_s: 0.1,
    damage: 12,
    falloff_start_m: 10,
    falloff_end_m: 30,
    falloff_min_share: 0.3,
    recoil_view_kick: 2.5,
    magazine: 60,
    reload_time_s: 1.5,
    active_reload_window_start_pct: 50,
    active_reload_window_width_pct: 15,
  };
  // @ts-expect-error spare rounds have no reader yet, so they are no field of the table
  const more: Weapon = { ...weapon, reserve: 180 };
  // @ts-expect-error every number is a number
  const worded: Weapon = { ...weapon, range_m: "far" };
  expect([Object.keys(weapon).length, Object.keys(more).length, worded.id]).toEqual([16, 17, "test-smg"]);
});
