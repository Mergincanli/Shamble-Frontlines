# Mustafa, 30 November: his Brave and Firefox check of zip 3 (the camera's turn, 265a1606d), his word on the README, and two wishes for the camera panel (a scratch copy outside git)

_Copied by script from the chat's transcript (session_01WLuqnt1v3UNwSqbJsJre7u), never retyped: the user message of 2026-11-30T18:58:27.891Z (uuid 4751d633-49ae-4a5c-9d69-f3c8ff8b6875), whole (12939 bytes, sha256 90bccc02d541adabb2eaad2879560ed7e31fa91d773c5e85a958628004d8a004). What it answers: zip 3's Brave list; with it his two reports, his two copies of the camera values, and two pictures (Brave, Firefox)_

---
I see some testing questions in the readme document that I already have tested and answered, idk why they are still in there, makes the document bloated and hard to go through to see what is inside of it that needs checking.
You can always run a little  agent to test these values internally too.
 
1. walk_speed_m_per_s 6.3. Hold W: the readout's speed settles at 6.30 m/s. Along the lane, post to post (10 m) takes 1.59 s.
> Idk how you want me to realistically confirm something like this, there is no way that is possible for me to press play and walk and measure it whether its exactly 1.59seconds. 
But yes, the walk speed still settles at 6.30m/s (1 gridblock being 1 meter)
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
Not to be seen in this build: push_strength_per_s and push_radius_m (they need a second soldier) and
ads_speed_multiplier (the sights come in 4d). The rest of your Export is not in this build either: the other
pushing numbers, the SMG, the rifle, the shotgun, the grenade, the Hornet, the sights, the measuring grid and
the metrics room. Its step_rate_hz 30 is the readout's "ticks ... at 30 a second".
From your sandbox's code and not from the Export: he holds a little past an edge (a foot circle of 0.15 m),
he is carried onto a step after stepping up, and he walks down a drop of up to 0.2 m instead of falling.
12. The slopes. The two ramps in the yard (x 41 to 45 at z 4 to 8, 14.0 degrees; x 42 to 45 at
    z 10 to 14, 26.6 degrees): he walks up and down both without hopping. The roofs: jump at a house's long
    side to land on the roof's edge (2.6 m) and walk up to the ridge (the roofs slope at 43.7 and
    41.8 degrees). Your slope limit ("Walkable slopes up to about 45° to start; steeper means sliding off.") is not
    built yet; every slope here lies under it.

All correct, but once again: stuff like: things taking '0.164' is hard to measure because I can either see it for a split second. so everything has to be on feel I guess.
The camera turn works properly

Gonna dump the rest of the stuff (the things seems to work)
If you need specific things tested. fee to highlight them properly
{
  "angle_override_deg": "auto",
  "camera_follow_rate_per_s": 7,
  "camera_shift_back_m": 1.3,
  "camera_shift_forward_m": 0,
  "camera_shift_side_m": 0,
  "camera_turn_rad_per_px": 0.006,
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
  "turn_follow_rate_per_s": 14,
  "version": 2
}


Shamble Frontlines, first page: report
backend: WebGPU
ticks: 7900 at 30 a second · blocks: 7900 of 1988 bytes
frames: 179.7 a second · frame time 5.60 ms (p99 5.80 ms)
messages: sent 7899 · received 7900 · refused 0
content: camera/follow.json shamble-camera 2 · maps/test-scene.json shamble-map 1 · movement/soldier.json shamble-movement 2
scene: test-scene · 17 boxes · 6 ramps · 6 regions
soldier: at -9.35, 0.00, 6.97 · 0.00 m/s · on the ground · stamina 100 %
aim: -27.71, 0.00, 5.87 · soldiers: 1 · blend: 0.13
presses: 258 made · 258 echoed · 0 lost · 0 doubled
errors: 0
last pause: 26.4 s hidden · ticks while hidden: 0 (a match that ran on: about 792)
isolation: no · commit: 265a1606d

commit: 265a1606d
run: (none)
at: 2026-11-30T18:54:02.058Z
browser: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36
display: 2560x1440 at 1.25x, 24 bit
hardwareConcurrency: 8
crossOriginIsolated: false
backend: WebGPU
adapter: (not given)
forceWebGL: false
webgpuOffered: true
timestampQuery: true
render.drawCalls: 13
render.triangles: 157
render.lines: 163
render.geometries: 35
render.textures: 3
render.programs: 6
tick: 7900
tickHz: 30
blocks: 7900
blockBytes: 1988
inputPosts: 47382
messages.sent: 7899
messages.received: 7900
messages.refused: 0
postUsed: 47381
olderPosts: 0
wrongKeys: 0
keys.bound: W A S D Space Shift
presses.made: 258
presses.echoed: 258
presses.lost: 0
presses.doubled: 0
releases.made: 258
releases.echoed: 258
releases.doubled: 0
keyToTickP50: 20.00 ms
keyToTickP95: 37.10 ms
keyToTickCount: 513
frames: 47386
fps: 179.67
frameP50: 5.60 ms
frameP99: 5.80 ms
deliveryP50: 0.30 ms
deliveryP95: 0.60 ms
errors: 0
lastError: (none)
pauses: 8
lastPauseHiddenMs: 26386
lastPauseTicksWhileHidden: 0
content.camera/follow.json: shamble-camera 2
content.maps/test-scene.json: shamble-map 1
content.movement/soldier.json: shamble-movement 2
scene.map: test-scene
scene.boxes: 17
scene.ramps: 6
scene.regions: 6
soldier.x: -9.355
soldier.y: 0.000
soldier.z: 6.971
soldier.speed: 0.000
soldier.grounded: true
soldier.sprinting: false
soldier.stamina: 1.000
soldier.sprintLocked: false
soldier.aim: -27.71, 0.00, 5.87
soldiers: 1
blend: 0.127
worker.ticks: 7897
worker.wakes: 7907
worker.maxTicksInOneWake: 1
worker.drops: 0
worker.droppedMs: 0
worker.pauses: 8
worker.stalePosts: 0
worker.latenessP50: 1.367
worker.latenessP99: 5.800
worker.latenessMax: 5.967
worker.copyP50: 0
worker.copyP99: 0.100
worker.blockBytes: 1988
worker.poolMisses: 0
worker.poolRefused: 0
worker.undetached: 0
worker.hardwareConcurrency: 8
worker.crossOriginIsolated: false

Values from firefox (works properly so far, no issues noted)
Shamble Frontlines, first page: report
backend: WebGPU
ticks: 2022 at 30 a second · blocks: 2022 of 1988 bytes
frames: 179.6 a second · frame time 4.18 ms (p99 8.34 ms)
messages: sent 2021 · received 2022 · refused 0
content: camera/follow.json shamble-camera 2 · maps/test-scene.json shamble-map 1 · movement/soldier.json shamble-movement 2
scene: test-scene · 17 boxes · 6 ramps · 6 regions
soldier: at -7.93, 0.00, 6.24 · 0.00 m/s · on the ground · stamina 100 %
aim: -26.45, 0.00, 9.40 · soldiers: 1 · blend: 0.98
presses: 42 made · 42 echoed · 0 lost · 0 doubled
errors: 0
last pause: none yet
isolation: no · commit: 265a1606d

commit: 265a1606d
run: (none)
at: 2026-11-30T18:55:24.614Z
browser: Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:161.0) Gecko/20100101 Firefox/161.0
display: 2560x1440 at 1x, 24 bit
hardwareConcurrency: 24
crossOriginIsolated: false
backend: WebGPU
adapter: (not given)
forceWebGL: false
webgpuOffered: true
timestampQuery: true
render.drawCalls: 13
render.triangles: 157
render.lines: 163
render.geometries: 23
render.textures: 3
render.programs: 6
tick: 2022
tickHz: 30
blocks: 2022
blockBytes: 1988
inputPosts: 12099
messages.sent: 2021
messages.received: 2022
messages.refused: 0
postUsed: 12098
olderPosts: 0
wrongKeys: 0
keys.bound: W A S D Space Shift
presses.made: 42
presses.echoed: 42
presses.lost: 0
presses.doubled: 0
releases.made: 42
releases.echoed: 42
releases.doubled: 0
keyToTickP50: 30.00 ms
keyToTickP95: 45.00 ms
keyToTickCount: 80
frames: 12101
fps: 179.55
frameP50: 4.18 ms
frameP99: 8.34 ms
deliveryP50: 0.00 ms
deliveryP95: 1.00 ms
errors: 0
lastError: (none)
pauses: 0
lastPauseHiddenMs: (none)
lastPauseTicksWhileHidden: (none)
content.camera/follow.json: shamble-camera 2
content.maps/test-scene.json: shamble-map 1
content.movement/soldier.json: shamble-movement 2
scene.map: test-scene
scene.boxes: 17
scene.ramps: 6
scene.regions: 6
soldier.x: -7.926
soldier.y: 0.000
soldier.z: 6.242
soldier.speed: 0.000
soldier.grounded: true
soldier.sprinting: false
soldier.stamina: 1.000
soldier.sprintLocked: false
soldier.aim: -26.45, 0.00, 9.40
soldiers: 1
blend: 0.980
worker.ticks: 2017
worker.wakes: 2077
worker.maxTicksInOneWake: 1
worker.drops: 0
worker.droppedMs: 0
worker.pauses: 0
worker.stalePosts: 0
worker.latenessP50: 0.667
worker.latenessP99: 4.667
worker.latenessMax: 5.333
worker.copyP50: 0
worker.copyP99: 0
worker.blockBytes: 1988
worker.poolMisses: 0
worker.poolRefused: 0
worker.undetached: 0
worker.hardwareConcurrency: 24
worker.crossOriginIsolated: false

Camera values firefox:
{
  "angle_override_deg": "auto",
  "camera_follow_rate_per_s": 7,
  "camera_shift_back_m": 1.3,
  "camera_shift_forward_m": 0,
  "camera_shift_side_m": 0,
  "camera_turn_rad_per_px": 0.006,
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
  "turn_follow_rate_per_s": 14,
  "version": 2
}


One extra thing that would be useful for testing, can you make the camera value names (like turn_deg, look_Follow... etc etc.) turn yellow when the thing that they refer to is being used (would this add too much work?) this way it would be much easier to see 'what' exactly the values are referring to when they work. This way I could see that when I hover the mouse to the edge of the screen (that it shows me which setting is being triggered and is active. (I just need a simple thing where the text turn yellow)
Additionally, make the values editable by letting me type in numbers into the boxes that show values
