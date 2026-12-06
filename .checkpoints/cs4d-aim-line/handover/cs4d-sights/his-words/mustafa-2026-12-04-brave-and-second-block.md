# Mustafa, 4 December: his Brave check of 8003e39 passed, and his second block (the follow.ts comment, two STATUS lines, one commit)

_Copied by script from the chat's transcript (session_019YNMUUCFrEYNDdAkkPnL7Q), never retyped: the user message of 2026-12-04T11:37:20.779Z (uuid 8df2e509-2bca-478c-adb5-869535926f67), its text part whole (7360 bytes, sha256 ea664468ba20f9adbf0d393b572bcbeb944e98e4148523926160c01311d0ce8b); it came with 3 image(s), which are not in this file._

---
2nd screenshot is right after I have done the automatic lane walk (1 note: it doesn't let me play the game once the lane walk is done, but its okay since it is some testing thing you have put in, and I can just restart with F5 key)
3rd screenshot is after a refresh
Some adjustments I need: 

Shamble Frontlines, first page: report
backend: WebGPU
ticks: 1200 at 30 a second · blocks: 24508 of 1988 bytes
frames: 180.0 a second · frame time 5.60 ms (p99 5.70 ms)
messages: sent 1199 · received 1200 · refused 0
content: camera/follow.json shamble-camera 3 · maps/test-scene.json shamble-map 1 · movement/soldier.json shamble-movement 3
scene: test-scene · 17 boxes · 6 ramps · 6 regions
soldier: at 44.19, 0.00, 18.00 · 6.30 m/s · on the ground · stamina 100 %
aim: 21.00, 0.00, 18.00 · soldiers: 1 · blend: 1.00
presses: 171 made · 120 echoed · 51 lost · 0 doubled
errors: 0
last pause: 13.7 s hidden · ticks while hidden: 0 (a match that ran on: about 410)
isolation: no · commit: 8003e39fc
replay: hashes equal · 1200 steps · 7199 posts ignored

commit: 8003e39fc
run: (none)
at: 2026-12-04T10:30:05.035Z
browser: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36
display: 2560x1440 at 1x, 30 bit
hardwareConcurrency: 16
crossOriginIsolated: false
backend: WebGPU
adapter: (not given)
forceWebGL: false
webgpuOffered: true
timestampQuery: true
render.drawCalls: 19
render.triangles: 229
render.lines: 163
render.geometries: 35
render.textures: 3
render.programs: 6
tick: 1200
tickHz: 30
blocks: 24508
blockBytes: 1988
inputPosts: 150097
messages.sent: 1199
messages.received: 1200
messages.refused: 0
postUsed: 1200
olderPosts: 0
wrongKeys: 0
keys.bound: W A S D Space Shift RMB
presses.made: 171
presses.echoed: 120
presses.lost: 51
presses.doubled: 0
releases.made: 171
releases.echoed: 120
releases.doubled: 0
keyToTickP50: 20.80 ms
keyToTickP95: 38.90 ms
keyToTickCount: 235
frames: 150098
fps: 179.97
frameP50: 5.60 ms
frameP99: 5.70 ms
deliveryP50: 0.10 ms
deliveryP95: 0.30 ms
errors: 0
lastError: (none)
pauses: 4
lastPauseHiddenMs: 13681
lastPauseTicksWhileHidden: 0
content.camera/follow.json: shamble-camera 3
content.maps/test-scene.json: shamble-map 1
content.movement/soldier.json: shamble-movement 3
scene.map: test-scene
scene.boxes: 17
scene.ramps: 6
scene.regions: 6
soldier.x: 44.192
soldier.y: 0.000
soldier.z: 18.000
soldier.facing: -1.571
soldier.speed: 6.300
soldier.grounded: true
soldier.sprinting: false
soldier.aiming: false
soldier.stamina: 1.000
soldier.sprintLocked: false
soldier.aim: 21.00, 0.00, 18.00
soldiers: 1
blend: 1.000
cameraYaw: -0.173
replay: hashes equal · 1200 steps · 7199 posts ignored
worker.ticks: 23307
worker.wakes: 23313
worker.maxTicksInOneWake: 1
worker.drops: 0
worker.droppedMs: 0
worker.pauses: 3
worker.stalePosts: 0
worker.latenessP50: 1.567
worker.latenessP99: 3.867
worker.latenessMax: 6.200
worker.copyP50: 0
worker.copyP99: 0.100
worker.blockBytes: 1988
worker.poolMisses: 0
worker.poolRefused: 0
worker.undetached: 0
worker.hardwareConcurrency: 16
worker.crossOriginIsolated: false

All done and checked (seems to be good)
ALL THERE IS TO CHECK (about 8 minutes). Each step says what should show.
 1. Confirm you have this version: one line of the readout (the text box at the top left) ends with
    "commit: 8003e39fc", and the readout says "errors: 0".
 2. Run and aim. Hold W and Shift so he runs, then hold the right mouse button on the picture: he slows at once to
    a walk and stays slow while you hold it, Shift or not. Let the right button go with Shift still held: he runs
    again at once. (How the switch between run and aimed walk feels is yours to judge.)
 3. Hold the right mouse button on the picture for a moment: no menu opens. (A browser's own behaviour on your
    Windows machine; no test here runs Brave.)
 4. The sights camera in each camera. Press backquote for the panel; its camera buttons are
    default, classic, tactical, iso, iso-plus and foxhole.
    For each: click it, press backquote again to hide the panel, move the cursor near a top corner of the
    picture, hold the right button for two seconds, then let go. Expected:
    foxhole: the camera slides toward the cursor, and back after. classic and tactical: the view tips flatter
    toward the cursor, and back after. default, iso and iso-plus: nothing tips, because their views already look
    down flatter than your floor of 36 degrees (default 30.7, iso 32.4, iso-plus 29.9 degrees); there aiming
    only makes the view follow the cursor sooner.
    In every camera his feet and his head stay on screen. (Whether this matches Testlines is your eye's; your
    floor is yours to change in Testlines.)
 5. The panel's new controls. Press backquote: after the sliders come five new ones (ads_flatten_floor_deg,
    ads_slide_reach_m, ads_dead_zone_scale, ads_camera_ease_per_s, ads_view_margin) and a choice for the sights'
    word (pitch, pan or off). Rest the mouse still on each new name for 5 seconds: its plain words show. The
    texts are the builder's: say which words to change.
 6. Press "Copy report" (top left) and paste it into the chat. Expected: "errors: 0". Then, in PowerShell, press
    Ctrl+C to stop the server.

FROM MUSTAFA, 4 DECEMBER, SECOND BLOCK (it replaces item 3 of my last block, "push nothing"; its item 4 still holds)

The advisor agent approved 8003e39 on one condition: engine-architect's one look at its High's fix, on that fix only. That look says the STATUS line holds and the comment in follow.ts does not, so the High stays open until this one commit lands:

1. packages/client/src/camera/follow.ts, the comment at lines 189 and 190 says "the eased pushes and place carry over and come back to a camera that never aimed: bit for bit where each easing goes over half the way a step". follow.test.mjs's last test holds the place, the look point and the targets bit for bit, but the push under "pan" only below 1e-30, still easing toward 0. Change those words to engine-architect's: "the eased pushes and place carry over, and the place comes back to a camera that never aimed: bit for bit where each easing goes over half the way a step". Rewrap to the file's width and change nothing else in the comment.
2. docs/STATUS.md, the sights line: after "and foxhole's camera's place" add ", in the 32-bit numbers the page posts" (engine-architect's Low, riding along in this commit).
3. docs/STATUS.md, the review pass's line: one sentence that engine-architect's one look at the fix (4 December) found the comment in follow.ts still saying the pushes come back bit for bit, and that this commit rewords it to the finder's words.
4. Nothing else. The gate, one commit, push it the usual way (never forced, never an amend), read CI on that commit to its end, then tell me the new head in at most 15 lines. Do not put the card back.
5. My Advisor then gives the new head the advisor's look. My go and the merge stay in my Advisor's chat, by merge commit.

Messages to me of at most 15 lines.
git and gh always start their own command, with no other program in front of them.
In a shell command, spell out every file you write with its full path. No variable, substitution or wildcard in the name of a file that is written, moved, copied or deleted, or use the Write and Edit tools.
