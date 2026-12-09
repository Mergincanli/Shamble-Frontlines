# The two Exports, row by row: the gun (smg), the shot geometry and pushing (9 December 2026)

Added to the hand-over on top of the pack's commit b9e8ddbbd847ca3a7834f00dfb7d28ab3378e47f, for Shoot's first
half. Nothing under `content/source/` changes with it, and the newer Export is in no file of its own: by
`docs/DECISIONS.md` (EXPORT-NEW, 2026-12-03 and 2026-12-05) the saved Export stays the game's source until he
says otherwise.

**In one line: every row of the three groups is equal in both Exports. No number differs.**

## What was compared
- **Old:** `content/source/testlines-export.json`, build "step E", build_commit
  4c34e750f5edda22547e3bbe4074faadee5961ae, exported 2026-11-26T14:59:38.351Z (15,508 bytes, sha256
  a9d47785ed8f70d895d10480d180c9bba5a67f7e955e0c460c0c1bef7718c4ab).
- **New:** the Export he pasted into lane 1's chat on 2 December 2026, build "step F (The vision rule and the
  dummies' sounds)", build_commit 72e81cf94b078dd6efe3d8eca12ff72af9a487a6, exported 2026-12-02T21:55:39.934Z.
  It is read from inside his saved message, `../his-words/mustafa-2026-12-02-sight-ends-screenshots-and-export.md`
  (copied by script from that chat's transcript, never retyped): 19,003 bytes of JSON that parse whole, with no
  text after the object.
- **How:** `export-rows.mjs` (read-only) parses both and compares each row's value as JSON; its whole output is
  `export-rows.log`. Run it from the worktree's root: `node .gate/notes/cs4d-sights/close/export-rows.mjs`.

## The three groups (`export-rows.log`, lines 9 to 44)
| group | rows | equal | differ | only in one |
|---|---|---|---|---|
| `values.smg` | 17 | 17 | 0 | 0 |
| `constants.shot_geometry` | 6 (5 numbers and the note) | 6 | 0 | 0 |
| `values.pushing` | 5 | 5 | 0 | 0 |

The values, the same in both:
- `values.smg`: fire_interval_s 0.072 · damage 8 · magazine 36 · reload_time_s 1.9 · recoil_view_kick 0 ·
  spread_rest_rad 0 · spread_rest_ads_rad 0.06 · spread_per_shot_rad 0 · spread_max_rad 0 ·
  spread_recovery_rad_per_s 0 · active_reload_window_start_pct 40 · active_reload_window_width_pct 20 ·
  range_m 55 · sprint_to_fire_delay_s 0.15 · falloff_start_m 15 · falloff_end_m 35 · falloff_min_share 0.2.
- `constants.shot_geometry`: gun_height_m 1.36 · hit_cylinder_radius_m 0.3 · hit_cylinder_height_m 1.8 ·
  level_shot_height_grace_m 0.6 · aim_dead_zone_m 0.3 · the note, word for word the same.
- `values.pushing`: dummies_walk true · push_strength_per_s 8 · push_radius_m 0.4 · dummy_health 100 ·
  dummy_down_time_s 4.

## Beyond the three groups (not asked for; `export-rows.log`, lines 46 to 176)
- Equal, every row: `values` simulation, measuring_grid, metrics_room, movement, jump, stamina, rifle, shotgun,
  grenade, hornet, aim_down_sights, camera, camera_framing and mouse; all of `derived`; `constants`
  metrics_room_layout, hornet, grid_look and explosion_sheet; `measured`; `old_game_terms` (83 rows).
- **One existing row differs: `values.soldier.gun`, old "shotgun", new "smg"** (the gun picked in the sandbox
  when he exported). With it the list `changed_from_start` lost its gun entry and gained one for the new group
  (vision, eye_height_m, start 1.65, current 1.85). Whether any game code reads `soldier.gun` was not checked.
- Only in the new Export: `values.vision` (7 rows), `values.dummy_sounds` (7 rows), `constants.vision` and
  `constants.dummy_sounds`. The log prints them whole.
- The file's own lines differ as they must: build, build_commit, exported, exported_utc.

## Not verified
- The new Export is his pasted text as the transcript holds it, not a file from the Testlines page. If he exports
  again, this comparison says nothing about that file.
- What each row means to the game's tables was not read again: this note compares the two Exports only, not the
  tables the content build makes from the saved one.
