# Mustafa, 1 December: his check of zip 4, his wish for a tooltip on the panel's names, and the seat move to Builder V7 (a scratch copy outside git)

_Copied by script from the chat's transcript (session_01WLuqnt1v3UNwSqbJsJre7u), never retyped: the user message of 2026-12-01T11:26:18.418Z (uuid d094037b-ad20-46b1-85a8-4b8ea38bcc54), whole (12066 bytes, sha256 84897aa240a4249283af59ceb0a9215e4ea8825c70b55a1d1102c2e88ec8ad49). What it answers: the builder chat's zip 4 (the camera panel's typed values and yellow names, six steps) and its question whether this is the yellow he meant; then his own new wish and his block for the seat move_

---
Ran the tests (on brave and chrome on windows)
tl;dr: all 6 steps seems to work properly

The 2nd screenshots shows me using the value boxes (edited values for heigh and distance)
>It works properly
The stuff that get 'activated' when moving, make the thing that it uses turn yellow, for example: look_follow_rate_per_s gets yellow when moving.
>Seems to work proper

1. Press backquote. Click a value, for example the 24.5 beside height_m: a small text box stands in its
    place. Type 30,5 and press Enter: the camera moves, the slider follows, and W A S D are the game's again.
    (A comma is read as a point.)
 2. Click the same value and type 500, Enter: it is held at the slider's end, 120.
 3. Click a value, type anything and press Escape: nothing changes. A text that is no number changes nothing
    either, and the old value shows again.
A name is yellow while its number is in use (your YELLOW (c): whenever its situation is on):
 4. With the panel shown, leave the mouse in the picture's middle: seven names are yellow. Six always are (the
    five that place the camera and its lens, and look_ahead_base_m); the seventh is look_ahead_min_m, which
    holds your look-ahead at rest (your base, 3.4 m, lies under it).
 5. Move the mouse to the screen's top edge: dead_zone_y, look_ahead_gain, look_forward_range_m and
    camera_shift_forward_m turn yellow, edge_push_rate_per_s while the view still moves, and look_ahead_max_m
    takes over from look_ahead_min_m. The bottom edge and the sides light their own. (By your (c) a name is
    yellow also when its number changes nothing just then: at your values the forward range is cut off by
    look_ahead_max_m, and your camera_shift_forward_m is 0.)
 6. Walk: the two follow rates. Hold the middle mouse button and drag: the two turn numbers. A name stays
    yellow for a fifth of a second after its number stops, so that a short event can be read.
1 to 6, all seems to work correctly
Is this the yellow you meant? 
> yes, this is good enough, we can continue development (hopefully these helpful debugging visuals do not have serious performance impacts, they should be very simple things to implement, when a certain thing is being used > turn the text yellow, but I assume you know that (no need to overengineer something like this))

From brave:
Shamble Frontlines, first page: report
backend: WebGPU
ticks: 14238 at 30 a second · blocks: 14238 of 1988 bytes
frames: 180.0 a second · frame time 5.60 ms (p99 5.70 ms)
messages: sent 14237 · received 14238 · refused 0
content: camera/follow.json shamble-camera 2 · maps/test-scene.json shamble-map 1 · movement/soldier.json shamble-movement 2
scene: test-scene · 17 boxes · 6 ramps · 6 regions
soldier: at 50.16, 0.00, 11.16 · 0.00 m/s · on the ground · stamina 100 %
aim: 30.74, 0.00, 12.49 · soldiers: 1 · blend: 0.97
presses: 135 made · 135 echoed · 0 lost · 0 doubled
errors: 0
last pause: 0.6 s hidden · ticks while hidden: 0 (a match that ran on: about 18)
isolation: no · commit: 868d4722d

commit: 868d4722d
run: (none)
at: 2026-12-01T11:16:42.115Z
browser: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36
display: 2560x1440 at 1.25x, 24 bit
hardwareConcurrency: 9
crossOriginIsolated: false
backend: WebGPU
adapter: (not given)
forceWebGL: false
webgpuOffered: true
timestampQuery: true
render.drawCalls: 21
render.triangles: 223
render.lines: 163
render.geometries: 33
render.textures: 3
render.programs: 6
tick: 14238
tickHz: 30
blocks: 14238
blockBytes: 1988
inputPosts: 82991
messages.sent: 14237
messages.received: 14238
messages.refused: 0
postUsed: 82990
olderPosts: 0
wrongKeys: 0
keys.bound: W A S D Space Shift
presses.made: 135
presses.echoed: 135
presses.lost: 0
presses.doubled: 0
releases.made: 135
releases.echoed: 135
releases.doubled: 0
keyToTickP50: 19.80 ms
keyToTickP95: 41.50 ms
keyToTickCount: 265
frames: 82992
fps: 179.97
frameP50: 5.60 ms
frameP99: 5.70 ms
deliveryP50: 0.40 ms
deliveryP95: 0.90 ms
errors: 0
lastError: (none)
pauses: 2
lastPauseHiddenMs: 609
lastPauseTicksWhileHidden: 0
content.camera/follow.json: shamble-camera 2
content.maps/test-scene.json: shamble-map 1
content.movement/soldier.json: shamble-movement 2
scene.map: test-scene
scene.boxes: 17
scene.ramps: 6
scene.regions: 6
soldier.x: 50.160
soldier.y: 0.000
soldier.z: 11.161
soldier.speed: 0.000
soldier.grounded: true
soldier.sprinting: false
soldier.stamina: 1.000
soldier.sprintLocked: false
soldier.aim: 30.74, 0.00, 12.49
soldiers: 1
blend: 0.971
worker.ticks: 14237
worker.wakes: 14240
worker.maxTicksInOneWake: 1
worker.drops: 0
worker.droppedMs: 0
worker.pauses: 2
worker.stalePosts: 0
worker.latenessP50: 1.500
worker.latenessP99: 5.833
worker.latenessMax: 6.300
worker.copyP50: 0
worker.copyP99: 0.100
worker.blockBytes: 1988
worker.poolMisses: 0
worker.poolRefused: 0
worker.undetached: 0
worker.hardwareConcurrency: 9
worker.crossOriginIsolated: false

from firefox:
Shamble Frontlines, first page: report
backend: WebGPU
ticks: 1172 at 30 a second · blocks: 1172 of 1988 bytes
frames: 179.8 a second · frame time 4.18 ms (p99 8.34 ms)
messages: sent 1171 · received 1172 · refused 0
content: camera/follow.json shamble-camera 2 · maps/test-scene.json shamble-map 1 · movement/soldier.json shamble-movement 2
scene: test-scene · 17 boxes · 6 ramps · 6 regions
soldier: at 10.30, 0.00, -4.84 · 6.30 m/s · on the ground · stamina 30 %
aim: -3.71, 0.00, 7.01 · soldiers: 1 · blend: 0.56
presses: 78 made · 78 echoed · 0 lost · 0 doubled
errors: 0
last pause: none yet
isolation: no · commit: 868d4722d

commit: 868d4722d
run: (none)
at: 2026-12-01T11:17:41.464Z
browser: Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:161.0) Gecko/20100101 Firefox/161.0
display: 2560x1440 at 1x, 24 bit
hardwareConcurrency: 24
crossOriginIsolated: false
backend: WebGPU
adapter: (not given)
forceWebGL: false
webgpuOffered: true
timestampQuery: true
render.drawCalls: 19
render.triangles: 191
render.lines: 163
render.geometries: 19
render.textures: 3
render.programs: 6
tick: 1172
tickHz: 30
blocks: 1172
blockBytes: 1988
inputPosts: 6970
messages.sent: 1171
messages.received: 1172
messages.refused: 0
postUsed: 6965
olderPosts: 0
wrongKeys: 0
keys.bound: W A S D Space Shift
presses.made: 78
presses.echoed: 78
presses.lost: 0
presses.doubled: 0
releases.made: 77
releases.echoed: 77
releases.doubled: 0
keyToTickP50: 29.00 ms
keyToTickP95: 48.00 ms
keyToTickCount: 145
frames: 6971
fps: 179.78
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
soldier.x: 10.301
soldier.y: 0.000
soldier.z: -4.837
soldier.speed: 6.300
soldier.grounded: true
soldier.sprinting: false
soldier.stamina: 0.298
soldier.sprintLocked: false
soldier.aim: -3.71, 0.00, 7.01
soldiers: 1
blend: 0.560
worker.ticks: 1171
worker.wakes: 1289
worker.maxTicksInOneWake: 1
worker.drops: 0
worker.droppedMs: 0
worker.pauses: 0
worker.stalePosts: 0
worker.latenessP50: 0.667
worker.latenessP99: 4.667
worker.latenessMax: 5.667
worker.copyP50: 0
worker.copyP99: 0
worker.blockBytes: 1988
worker.poolMisses: 0
worker.poolRefused: 0
worker.undetached: 0
worker.hardwareConcurrency: 24
worker.crossOriginIsolated: false
-------
1 extra little ask I have for you: can you add description on what the settings do (when you press ` dev menu), in laymen terms explain what 'dead_zone_x' does when you hover with your mouse of the words, give a quick simple tooltip explaining it (After hovering over it for 5 seconds or more)

After all of that is done, this is for you:
---------
FOR BUILDER V6. From Mustafa, 30 November (written with my Advisor). My results of zip 4 stand in this same message. If they do not, ask me for them in one line and do the rest meanwhile.
1. 
THE SEAT MOVES. On Tuesday 1 December after 20:00, lane 1's seat moves to a new chat on my first personal account, "Builder V7". I want a move with no loss. Builder V7 cannot read this chat, its transcript, your `.gate/` folder or anything else outside git. What is not in git on your branch when you stop is lost to it.
2. 
MY LOOK TEST OF ZIP 4. Save my results by script, as always. A fault in the panel's two changes, or a number of mine that goes in through the tool, you do now, plan first as before. Anything larger goes first on Builder V7's list with what I said about it, and you do not build it.
3. 
PUT EVERYTHING INTO GIT. Go through the card, plan-4d, plan-shoot-1, plan-turn, plan-panel and STATUS's lines, and list every file they point to that git does not hold: my saved messages under `.gate/` (my six answers of 29 November, my answers of 30 November, my zip checks, YELLOW, this message), the advisor agent's verdicts and the readers' notes under `.gate/notes/`, patch files, the zip scripts. Copy each one Builder V7 needs into the notes folder your branch already has in git, unchanged, with one file of checksums, and make the card and the plans point at the new places. Every message of mine that is not in git yet you save by script from the transcript, whole, as you saved the earlier ones: Builder V7 quotes me from those files. This is my word for this move: the notes folder carries them, and it leaves the tree with the card before the pull request is ready, as planned. One exception: the agent board's add-on stays out of every file, as it says itself.
4. 
WRITE BUILDER V7'S PLAN: one file in that notes folder, `for-builder-v7.md`, for a reader who has never seen this work.
   
a. The reading order, and what it may skip.
   
b. What is done, by commit id. What is left of 4c-2, in order: steps 6b and 7 once CI's browser limit is raised, then the close with its list. Then 4d's three pull requests and Shoot's first half, each with the place of its plan.
   
c. The traps: what cost you time or went wrong, one or two lines each. The limits that must not move: the per-frame allocation limit, CI's browser time, my typed numbers that no Export may replace.
   
d. Every promise still open toward me, and every mark that stays open in STATUS.
   
e. How a zip for my Brave check is made, and my word on your Brave lists.
   
f. MODEL RATING, your honest judgement as the one who knows this code. For each step left in 4c-2, in 4d and in Shoot's first half, one line: "needs Fable 5.2 as the builder", or "Opus 5.5 at effort max with Fable 5.2 as its advisor is enough", with the reason. Rate by three things. Does a fault here hide (the same result on the server and in every browser, timing, hashed state, the movement code), or does it show at once in a test or on my screen? Is the step spelled out in the approved plan, or does it still need invention? How much of the soldier's code must be held in mind? This is not to save usage. The game's quality and performance come first. When in doubt, Fable 5.2.
5. 
THE CARD: bring it to the state of your last push, at most 60 lines, with a HAND-OVER section that names the full id of the last pushed commit and `for-builder-v7.md`.
6. 
THEN TELL ME, in at most 15 lines: the full id of your last pushed commit; that nothing Builder V7 needs is outside git; your model rating in short; what you would do first in Builder V7's place.
7. 
SEAT-OUT: after that message, stop your scheduled tasks, start nothing new and push nothing more to any branch, unless I write to you again. On the agent board, do what your add-on says for a seat move. Builder V7 never pushes to your branch.
8. 
Rules unchanged: git and gh always start their own command, with no other program in front of them. In a shell command, spell out every file you write with its full path. No variable, substitution or wildcard in the name of a file that is written, moved, copied or deleted, or use the Write and Edit tools.
