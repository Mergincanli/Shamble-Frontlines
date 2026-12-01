# Mustafa, 30 November: his Brave check of zip 2 (the early look of 4c-2 at f17bd8198), with his report and his camera values (a scratch copy outside git)

_Copied by script from the chat's transcript (session_01WLuqnt1v3UNwSqbJsJre7u), never retyped: the user message of 2026-11-30T17:27:01.998Z (uuid abfe37e5-21c7-4651-8d67-225d980fbb3f), whole (10256 bytes, sha256 4769a8055838bb772d021f5eb25adb45339f985e7bcd5cec295ca5789046cdaf). What it answers: the early look's Brave list of zip 2; his own comments are the lines that start with >_

---
Tested: all seem to be correctly working (I made comments with >... in between, but all in al seems good)
A. MOVEMENT FIRST (about 15 minutes, with Testlines beside it)
Each number of your Export, and where you see it here. If one feels different from Testlines, say which.
 1. walk_speed_m_per_s 6.3. Hold W: the readout's speed settles at 6.30 m/s. Along the lane, post to
    post (10 m) takes 1.59 s.
 2. sprint_multiplier 1.52. Hold Shift with W: 9.58 m/s, and the readout says "sprinting". Post to
    post takes 1.04 s.
 3. speed_up_time_to_90pct_s 0.164 and stop_time_to_10pct_s 0.164. Tap W: he is at nearly full speed after
    about a sixth of a second, and stands again as fast once you let go. This is the one to feel beside Testlines.
 4. air_control_pct 100. Jump and press A or D in the air: he steers as he does on the ground.
 5. body_radius_m 0.4. Walk at the thin wall in the yard (x 30, z 4 to 10) from the street's side: he
    stops with the readout's x at 29.60, his radius short of the wall, also at a sprint. He fits through
    the alley between the two houses (1.5 m wide).
 6. step_up_m 0.55. The two low dark squares in the yard (x 30 to 32 and x 34 to 36, z -10 to -8). Walk at
    them squarely, along z -9: he walks onto the first (0.55 m) without a jump; the second
    (0.56 m) stops him with the readout's x at 33.60. (At a corner he slides round it.)
 7. jump_reach_m 3.071 and gravity_m_per_s2 24. Press Space on flat ground: his feet rise about
    2.5 m (the readout's y reaches 2.52 at the top) and he is down again after about 0.9 s.
    The three ledges in the yard (x 30, 35 and 40, z -4 to -1; 2.90, 3.05 and 3.10 m): run at each
    along z -2.5 and jump about a metre before it: he lands on the first two and not on the third. (The
    reach is the jump's height plus the step-up. Your Export's own sums say the same: jump_rise_m
    2.521, jump_airtime_s 0.917, sprint_speed_m_per_s 9.576.)
 8. sprint_time_from_full_s 7. Sprint from a full bar: it is empty after 7 s, and he walks.
 9. refill_time_from_empty_s 5. Let Shift go: the bar is full again 5 s after it was empty.
10. sprint_returns_at_pct 30. After running the bar dry, Shift does nothing until the bar is back at
    30 % (about 1.5 s). Until then the bar is dimmer and the readout says "(sprint locked)".
11. soldier_height_m 1.8 (your Export's "measured" part). The stand-in is that tall: the cover wall on the
    street (1 m) reaches about his waist, a lane post (1.5 m) his shoulders.


 1. The first picture is your soldier under your camera: no overview first, and no cut.
 2. Move the mouse toward the screen's edges: past the dead zone (0.6 of the half width, 0.52 of
    the half height) the view is pushed that way, as in Testlines.
 3. The mouse does not turn the camera yet. Two numbers of your Export wait for that and are not in the
    game: camera_turn_rad_per_px 0.006 and turn_follow_rate_per_s 14. Say if you miss the
    turn for this look.
> I miss the turn for this look
 4. At your values the look-ahead stays between 4.5 and 4.9 m: its base (3.4 m)
    lies under its minimum.
 5. Two camera numbers are not your Export's: look_follow_rate_per_s 5, your word of 29 November, and
    look_height_m 1.2, from your sandbox's code (it is not your eye height).
 6. The aim follows the cursor over the ground, and the line's far end trails the mouse. What you see there is
    the server's aim: it changes 30 times a second and arrives one to three ticks after the mouse, while the
    soldier and the camera move at your screen's rate. (That is our reading of the code, not measured at 180
    frames a second.) The sights' own line comes in 4d: drawn every frame from the mouse, from the gun's tip,
    and only while the sights are up. Close to his body nothing special happens yet: your close-aim distance
    comes with the sights too.
 7. Smoothness. Your screen ran 180 frames a second in the scene's check: walk and sprint for a while and
    watch for stutter. Say what the readout's "frames" line shows.

C. THE CAMERA PANEL (backquote)
 1. It has a slider for each of the camera's 21 numbers, under the names of the game's camera file
    (the list at the end of this text says where you see each). Each stands at your Export's value, but for
    three: look_follow_rate_per_s is your word of 29 November, look_height_m is your sandbox's, and
    angle_override_deg is the word auto, the box beside its slider.
 2. Drag a slider: the camera follows. Let it go and the keys are the game's again, with no click needed.
 3. The buttons. "default" brings back your file's own four preset numbers (height_m, distance_m, turn_deg,
    lens_vertical_fov_deg). The other five are the old game's presets (classic, tactical, iso, iso-plus,
    foxhole): each sets those four numbers to the old game's, and they mean what they meant there. One press
    puts the camera there at once. An old preset gives the old numbers, not exactly the old
    picture: the other numbers stay your Export's, and the old game's were different (its look-ahead rested
    at 5.5 m, yours at 4.5 m). The resting view's angle below level, in degrees, here against
    the old game:
       classic   48.0 against 46.7
       tactical  43.6 against 41.8
       iso       32.4 against 32.0
       iso-plus  29.9 against 29.6
       foxhole   47.5 against 46.9
    The old game's two sights values join in 4d.
 4. "auto" beside angle_override_deg: untick it and the slider starts at the angle the view has
    (30.7 degrees with your file), so nothing jumps; then drag it.
 5. "Copy values" puts the camera file's text, with the panel's values in it, on the clipboard: paste it into
    the chat and it becomes the game's camera file. If the browser refuses the clipboard, the text appears in a
    box, selected: copy it there, then click the picture.
 6. While the cursor is over the panel the view is pushed as at any screen edge, and the aim follows the
    cursor: move back to the picture's middle to judge the resting view.
 7. "Reset" brings back all 21 of the file's values. The panel saves nothing: a reload starts from the
    file again.
 8. Press Tab until a slider has the focus, press backquote, hold W: the panel hides and he walks.

Copy report:
Shamble Frontlines, first page: report
backend: WebGPU
ticks: 18809 at 30 a second · blocks: 18809 of 1988 bytes
frames: 128.0 a second · frame time 5.60 ms (p99 20.70 ms)
messages: sent 18808 · received 18809 · refused 0
content: camera/follow.json shamble-camera 1 · maps/test-scene.json shamble-map 1 · movement/soldier.json shamble-movement 2
scene: test-scene · 17 boxes · 6 ramps · 6 regions
soldier: at -9.78, 0.00, 13.91 · 0.00 m/s · on the ground · stamina 100 %
aim: -27.29, 0.00, 20.33 · soldiers: 1 · blend: 0.34
presses: 404 made · 404 echoed · 0 lost · 0 doubled
errors: 0
last pause: none yet
isolation: no · commit: f17bd8198

commit: f17bd8198
run: (none)
at: 2026-11-30T17:26:46.685Z
browser: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36
display: 2560x1440 at 1.25x, 24 bit
hardwareConcurrency: 8
crossOriginIsolated: false
backend: WebGPU
adapter: (not given)
forceWebGL: false
webgpuOffered: true
timestampQuery: true
render.drawCalls: 9
render.triangles: 117
render.lines: 163
render.geometries: 32
render.textures: 3
render.programs: 6
tick: 18809
tickHz: 30
blocks: 18809
blockBytes: 1988
inputPosts: 112035
messages.sent: 18808
messages.received: 18809
messages.refused: 0
postUsed: 112030
olderPosts: 0
wrongKeys: 0
keys.bound: W A S D Space Shift
presses.made: 404
presses.echoed: 404
presses.lost: 0
presses.doubled: 0
releases.made: 404
releases.echoed: 404
releases.doubled: 0
keyToTickP50: 18.80 ms
keyToTickP95: 37.80 ms
keyToTickCount: 600
frames: 112036
fps: 128.04
frameP50: 5.60 ms
frameP99: 20.70 ms
deliveryP50: 0.30 ms
deliveryP95: 0.70 ms
errors: 0
lastError: (none)
pauses: 0
lastPauseHiddenMs: (none)
lastPauseTicksWhileHidden: (none)
content.camera/follow.json: shamble-camera 1
content.maps/test-scene.json: shamble-map 1
content.movement/soldier.json: shamble-movement 2
scene.map: test-scene
scene.boxes: 17
scene.ramps: 6
scene.regions: 6
soldier.x: -9.779
soldier.y: 0.000
soldier.z: 13.915
soldier.speed: 0.000
soldier.grounded: true
soldier.sprinting: false
soldier.stamina: 1.000
soldier.sprintLocked: false
soldier.aim: -27.29, 0.00, 20.33
soldiers: 1
blend: 0.339
worker.ticks: 18804
worker.wakes: 18808
worker.maxTicksInOneWake: 1
worker.drops: 0
worker.droppedMs: 0
worker.pauses: 0
worker.stalePosts: 0
worker.latenessP50: 1.400
worker.latenessP99: 9.900
worker.latenessMax: 14.733
worker.copyP50: 0
worker.copyP99: 0.100
worker.blockBytes: 1988
worker.poolMisses: 0
worker.poolRefused: 0
worker.undetached: 0
worker.hardwareConcurrency: 8
worker.crossOriginIsolated: false

Copy values camera:
{
  "angle_override_deg": "auto",
  "camera_follow_rate_per_s": 7,
  "camera_shift_back_m": 1.3,
  "camera_shift_forward_m": 0,
  "camera_shift_side_m": 0,
  "dead_zone_x": 0.6,
  "dead_zone_y": 0.52,
  "distance_m": 34.7,
  "edge_push_rate_per_s": 2.5,
  "format": "shamble-camera",
  "height_m": 24.5,
  "id": "follow",
  "lens_vertical_fov_deg": 13,
  "look_ahead_base_m": 3.4,
  "look_ahead_gain": 0.55,
  "look_ahead_max_m": 4.9,
  "look_ahead_min_m": 4.5,
  "look_back_range_m": 9.8,
  "look_follow_rate_per_s": 5,
  "look_forward_range_m": 15.9,
  "look_height_m": 1.2,
  "look_side_max_m": 3.7,
  "presets": [
    {
      "distance_m": 16,
      "height_m": 24,
      "id": "classic",
      "lens_vertical_fov_deg": 52,
      "turn_deg": 0
    },
    {
      "distance_m": 10.5,
      "height_m": 15.5,
      "id": "tactical",
      "lens_vertical_fov_deg": 52,
      "turn_deg": 0
    },
    {
      "distance_m": 56.6,
      "height_m": 40,
      "id": "iso",
      "lens_vertical_fov_deg": 15,
      "turn_deg": 45
    },
    {
      "distance_m": 65.5,
      "height_m": 41.5,
      "id": "iso-plus",
      "lens_vertical_fov_deg": 12,
      "turn_deg": 45
    },
    {
      "distance_m": 42,
      "height_m": 52,
      "id": "foxhole",
      "lens_vertical_fov_deg": 18,
      "turn_deg": 45
    }
  ],
  "turn_deg": 64,
  "version": 1
}
