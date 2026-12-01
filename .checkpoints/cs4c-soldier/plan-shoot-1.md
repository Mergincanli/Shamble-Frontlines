# Plan: Shoot's first half, "the SMG at dummies" (builder V6; revision 8 of 2026-11-30 18:39 Amsterdam: all his answers of 30 November written in, none of this plan's open; a note from 4d's two reads above section 3 and two risks from them (7, 8); approved by the advisor agent (revisions 3 and 4))

Plans only (his GO-ON (a), `docs/DECISIONS.md`): no code of Shoot before 4c-2's last step is pushed, and none before
4d. Written on top of 4d's plan (`plan-4d.md` beside this file), whose eight questions are still open: where this plan
leans on one, it says so. His words below are copied by `plan-shoot-1-fill.py` from his saved messages
(`.checkpoints/cs4c-soldier/handover/his-words/mustafa-2026-11-29-walk-results.md` and `mustafa-2026-11-29-six-answers.md` beside it),
never typed. An agent's index of every source stands in `.checkpoints/cs4c-soldier/handover/shoot/shoot-sources.md` since the seat
move of 1 December (an index, no source of his words).
**This plan must outlive 4c-2's close:** it goes to Shoot's branch as its first commit.

## 1. What the first half is
- **His cut** (walk results, item 7): "Main line from Monday: walking, then aiming with the camera, then shooting, all with the placeholder look. Don't wait for the look." "This moves shooting up: right after the soldier and sights (4c-2, 4d), ahead of Twelve, Look and Lag." So after 4d comes Shoot, cut to its smallest first: one gun, the SMG, fired at a few dummies in the grey scene, with a hit marker, health, death and respawn and a first punch (flash, tracer, kick, sound).
  a. Only one item of Shoot rests on Lag: the local player's own weapon state, predicted. It moves to Lag. The weapon's step sits where the movement's step sits, so that Lag's replay can run it later without a rewrite.
  b. The dummies are a small piece taken forward from Twelve (walkers through the input path). Twelve's bench stays where it is.
  c. The rifle, the other legacy weapons as data with their goldens, the tamper cases of the content bundle and the fuzz corpus for weapons follow in a second half. None of them is dropped and no pass mark changes.
- **His answers of 29 November:** "AMMO-HALF: (a). Shoot's first half is the SMG firing without a magazine, with the weapon's state shaped for ammo and reload from the start. Ammo and reload open the second half, before the rifle." "SHOOT, your five lines: agreed. The weapon's step is cut in two from the start, as you describe. The kick and the sound come forward into the first half, with the dummies. Until Lag the flash, the tracer, the kick and the sound follow the server's shot event; the plan shows the time from my click to the flash in the local build as a number in the readout."
- **The seam for the Rules Builder** (walk results, item 8): "when Shoot builds death and respawn, keep "when and where a soldier comes back" behind one function, because the Rules Builder owns that rule."
- **The build plan's Shoot** (change-set 8, `docs/reports/2026-11-17-build-plan-slice-1.md:399-413`): weapons as data,
  hitscan, events; the SMG and the rifle; 4,400 lines for both halves. Its second half keeps, by his 7c and AMMO-HALF:
  ammo and reload first, then the rifle, the other legacy weapons as data with their goldens, the bundle's tamper
  cases and the weapons' fuzz corpus. Nothing is dropped and no pass mark changes; until then the SMG is shown, not
  met, against the legacy tables and the 20,000 rays.
- **What he sees after it:** he holds the left mouse button and the SMG fires at its own pace; a tracer flies from the
  gun to where the shot stops; a hit on a dummy shows a hit marker and takes its health down; at zero it falls and
  comes back; a flash, a kick and a sound mark each shot; and the readout shows the time from his click to the flash.

## 2. What it stands on
- **4d's plan:** the shot's start has its one home (1.36 m above the feet) and one function; the aim line shows the
  shot's path; **a shot uses the aim carried in the same command as its click.** Today that would fail: a tick can run
  two of his commands, and the world keeps the newest command's aim (`crates/sim/src/world.rs:337-350`). Step 2
  settles it.
- **His answers of 30 November to 4d's questions, and what each means here** (his words whole: `plan-4d.md`, section
  8). SPRINT-DELAY-4 (a): only the gun waits after a sprint, so the wait is this plan's step 2; and his new wish, for
  when the wait is built: while the gun comes back up and cannot fire, the aim line is drawn in a darker grey, and it
  brightens once the gun can fire (step 5, read from the gun's readiness in the block). VISION-4D (a): the sight
  check is built "when shooting first uses it"; in this half nothing does (shots are not held back by sight, and their
  traces reach every player who can have them on screen, his VISION-RULE 2h), so its first use is asked in section 7
  (VISION-USE). BUILT-LAST (b): the development reload follows this half, so PM-0005-10's "the Shabzon's 8 to 9" is
  shown then. AIM-LINE-4 (a): the line is exact standing still and whole at Lag. And his must-fix, the line through
  openings: whichever way 4d's AIM-THROUGH goes, the shot leaves the gun by the same rule as the line.
- **Today's code has none of it:** no fire button, no weapon state, no health, no death but a despawn, no time kept
  since a sprint ended (the Walk plan said 4c would keep it; it did not, so it is owed here), no random draw yet, no event in the snapshot or the block, no sound on the page, no weapon kind in the content, **and no other
  soldier reaches the page at all** (the snapshot carries his own soldier only, `crates/protocol/src/messages.rs`; the
  block writes his row only, `crates/client-endpoint/src/block.rs:160-167`).

**From 4d's two reads (30 November; `plan-4d.md` section 6):** 4d leaves Shoot a `crates/sim/src/shot.rs` with the
shot's start, its direction and its stop as three functions: the hitscan of step 3 calls the start and the
direction, turns the direction by the spread, then calls the stop with the gun's range, so the line and the shot
share every step. Whether a shot stops at the map's sides is this plan's to say (4d's stop knows a shape, the floor
and a reach). The aiming button takes bit 6 of the held buttons, so the fire button takes bit 7. Inside the 0.3 m
of aim close a shot leaves level along the kept facing. And 4d is three pull requests (his SIGHTS-CUT (a) of
30 November): this half is built on the last of them.

## 3. The steps (each its own green commit; lines as code / tests, bottom-up)
| # | Step | What it builds | Lines |
|---|---|---|---|
| 0 | Docs first | This plan as approved; his answers to section 7 in `docs/DECISIONS.md` (new form, by script) | - |
| 1 | The SMG as content | A weapon kind in the content (the loader, its schema and generated type, the tie tests), and `content/weapons/smg.json` written by the Testlines tool from his Export's `smg` row, never typed: the fire interval 0.072 s, damage 8, range 55 m, the falloff (15 to 35 m, down to 0.2), the five spread numbers (at rest 0, at the sights 0.06 rad), the wait after a sprint 0.15 s; and the magazine, the reload time and the active reload's window, carried with no reader until the second half (the state is "shaped for ammo and reload from the start"). The hit cylinder (0.3 m by 1.8 m) and the dummies' health (100) and down time (4 s) get their home the same way, by his answers to HIT-SHAPE and COME-BACK. Each of these numbers is marked with where it comes from (the Export's tunable values, its constants, or his sandbox), as `look_height_m` is, so no later Export replaces one unseen. The tool's table under `content/source/` gains the guns' rows: a change there needs his go at merge (his SOURCE-GO (a)), and the pull request's summary says so | 220 / 260 |
| 2 | The fire button and the weapon's step, the owner's part | The left mouse button as a held button and a press count in the post and the command. A soldier's weapon state in the simulation, hashed: the gun he holds, the time to his next shot in the integer time unit **with the leftover carried** (0.072 s is 2.16 ticks: his DUR-1 (C), the table's value and no rounded rate), the gun's wait after a sprint with the click kept (0.15 s is 4.5 ticks, carried the same way), and the places for ammo and reload, constant in this half. This part reads his own state and his own command only and sits beside the movement's step, so Lag's replay runs it later without a rewrite. **A shot keeps the aim of its own command:** the fold handles each command in turn; a shot fired by a press takes the aim of the command that carried the press, also when a newer command ran in the same tick (a test of exactly that case); a shot fired by holding takes the aim of the tick's newest command, which is the one that holds the button for that tick. At most one shot a tick, whatever the press count says (3B-ONE-PER-TICK). Here too, by his answer to SANDBOX-RULES: the click kept in the gap between two shots, and a fire press ending a sprint; and the time since a sprint ended, which the wait reads | 290 / 420 |
| 3 | The authority's part: the shot, the hit, health, death, coming back | From the shot's start toward the aim point, turned by the spread drawn from the stream only the authority holds (the simulation's first random draw: the stream's place joins the state, and STATUS's N4, C2 and E2-3 are met here). The simulation's own cast against the static world, to the gun's range, and against soldiers' hit volumes; the nearest wins. Damage with its falloff; health; death at zero; and **when and where a soldier comes back behind one function**, which this half fills with the plainest rule (COME-BACK). The events: a shot (who, the gun, the tick, start and end), a hit confirmed (who hit whom, the damage), a death; in the snapshot and in a new section of the block. Every shape blocks a shot (the "blocks sight" mark is Slice 2's) | 520 / 700 |
| 4 | The dummies | Three soldiers in other slots (one stands, two walk short loops in the yard's lane), each at a spawn point of the map, moved by scripted commands through the same input path a player's commands take (the piece his 7b takes forward from Twelve). They are a setting of the local match and no content: a match is made with them or without, the page's match with them, and a recording names which. So `walk` and `lane-walk` keep their soldier alone and their 32 reads, and `shoot` is recorded with the dummies (how a recording names its setup is netcode-architect's read; the match's setup refuses a map with fewer spawn points than soldiers, by name and with a test, which meets 4B-SPAWN-SLOTS). **And what that needs, which the Walk plan had also put in Twelve:** other soldiers in the snapshot, in the block's rows and in the picture, blended between blocks as his own is, in a plain second colour, with how a dead and a returned soldier look. Twelve keeps the switch to 24, 36 and 48, the bench, the block's two layouts and their tests, and PM-0002-9 | 420 / 480 |
| 5 | The page | The fire button; on the server's shot event a plain tracer from the gun's tip to the shot's end and a muzzle flash; a hit marker on the confirmed hit; health bars over the dummies; the kick and the sound (KICK-WHAT; plain ones, built in Shoot's own folders with their numbers in one client data file, and replaced by Feel in change-set 11: the advisor agent's ruling PUNCH-HOME (a), since no folder of the second lane is touched); the aim line in a darker grey while the gun cannot fire after a sprint, brighter once it can (his wish of 30 November); and in the readout the time from his click to the flash, as his item 9 asks: the page notes the time of the frame that posts a fire press after the gun was still, and the time of the frame that first draws the flash of his next own shot event; it shows the newest such time and the median of the last 20, in milliseconds (a burst's later shots are not timed). In the local build I expect about 20 to 70 ms: the post waits for the next tick (0 to 33 ms), the tick's block reaches the page within a frame, and his report read 20 ms from key to tick at the median. Effects are pooled and made once: nothing is taken per frame | 440 / 400 |
| 6 | The recordings | A new recording, `shoot` (he walks, aims, fires at standing and walking dummies; hits, a death, a return), read part by part as `walk` is; `walk` and `lane-walk` made anew (the state has grown); the four runs and PM-0004-19 and -21; two processes on one seed give the same spread (PM-0004-17's first real draw). The hostile tests of 4c-2 gain the fire button and its press counts | 150 / 260 |

**Size, said plainly, and at the measured ratio** (his rule for change-set 4's plan: plan at the ratio the last ones
came to, and name a stop line). Bottom-up this half is about 2,040 code and 2,520 tests, 4,560 counted lines: as much
as the build plan gave both halves. The soldier's designs counted about 8,550 lines for its steps 1 to 7
(`reread-sheet.md`, section F2, its last recount), and it stands at 28,361 with two steps still to build: 3.3 times.
At that ratio this half is about 15,050 counted lines. **His answer (SHOOT-CUT (a), with its stop lines): three pull requests, each
sized at the ratio:**

| Pull request | What he can do after it | Bottom-up | At 3.3 times | His stop line |
|---|---|---|---|---|
| "The gun fires" | hold the button: the SMG fires at the scene, a tracer and a flash, the readout's number | 2,270 | 7,500 | 9,350 |
| "The dummy and the hit" | one dummy stands in the yard: hits, the hit marker, its health, its death and its coming back | 1,600 | 5,300 | 6,600 |
| "The walkers and the punch" | the dummies walk; health bars, the kick, the sound | 690 | 2,300 | 2,850 |

## 4. Four things said plainly
1. **His own shot's events reach his own page from the server until Lag.** His item 9 asks exactly that. One sentence
   of ADR 0001 (part 6, `docs/adr/0001-multiplayer-netcode.md:303`) says cosmetic events never go to the client whose
   own shots they are, because prediction plays them there; before Lag nothing predicts. This plan reads his item 9
   as the word for the time until Lag and changes no ADR: the advisor agent's ruling, with a condition. The entry of
   his item 9 in `docs/DECISIONS.md`, when this is built, names that sentence of ADR 0001 as departed from until Lag;
   the code marks the place where Lag takes it out; and the pull request's summary says it in one line.
2. **A walking dummy is hit where the server has him,** a little ahead of the picture: lag compensation stays out
   until Slice 3 (the build plan, :899), as my five lines said and he agreed.
3. **The spread at the sights is 0, by his word.** His Export sets the spread at rest, per shot, at most and its
   recovery to 0 and leaves the sights' value at 0.06 rad. In his sandbox the resting value is a floor under the cap
   (read at be608cad, `src/weapons.ts:383-385`, behaviour only), so with those numbers the SMG would be exact from the
   hip and scatter 3.4 degrees to either side exactly while the aim line shows. I put that to him, and **he chose
   SPREAD-SIGHTS (b): the sights' value is 0 too, as his typed word** (marked in the content as LOOK-FOLLOW is, so no
   later Export puts 0.06 back unseen). The SMG is exact everywhere until he tunes it, and the aim line's end is the
   shot's end.
4. **The first random draw.** Every shot draws from the authority's stream, whatever the spread's width, so the
   stream's place is in the state from this half on. With every spread at 0, every draw is multiplied by 0:
   the recordings then prove the stream's place and no scatter, and a test on a made table (a spread at the hip)
   shows that one seed gives the same shots twice and two seeds give others.

## 5. Evidence, reads and the close
- **Evidence:** each rule on the simulation's real code, both sides of every number (the interval's carried leftover
  over 1,000 shots: 833 a minute and not 720; the wait's 4.5 ticks; the falloff at 15 and 35 m; the cylinder's edge;
  health at 8 a hit, 13 hits to a death); the codec, the block's layout and the hash for every new field; the
  two-commands-in-one-tick case; the events' order and count on the recording; nothing taken per tick or per frame
  (the counting tests, and the page's allocation reading before and after step 5). PM-0004-54 is tied here: on the
  recording's standing shots, the path the aim line shows (the shot's start to the aim point, cut at the first
  shape) is the path the shot takes before its spread, by the same cast; with no spread the two ends are one point.
- **Browser tests:** the fire button, the tracer, the marker and the bars in one short spec, only once CI's Chromium
  limit is raised. His Brave check: a zip and a numbered list (about 10 minutes), beside Testlines.
- **Two reads before step 1** (plan inputs, not the review pass; notes in `.checkpoints/cs4c-soldier/handover/shoot/`, each
  answer back to the advisor agent as a delta): netcode-architect on the events and the other
  soldiers in the snapshot and the block, the fold that keeps a click's own aim, and what of the weapon's step must
  be shaped for Lag today; rust-reviewer on the stream's first draw and its place in the state, the time unit's
  carried leftover, the cast against a hit volume (the shot starts inside the shooter's own cylinder: he is left
  out by name, not by distance), and health's number type (the falloff makes fractions of a hit's 8).
- **The close** (the lean rules): one review pass on the final diff by rust-reviewer, netcode-architect and
  engine-architect; one fix pass; CI green; the advisor agent on the final head; a summary of 10 to 15 lines. The
  build plan's eight reviewers in three rounds are from before the lean rules.

## 6. Risks
1. Size (section 3): about 15,050 lines at the measured ratio. Three pull requests hold it; each has its stop line.
2. The block gains rows for other soldiers and an event section before Twelve tests the block's two layouts: if
   Twelve picks the other layout, these sections are laid out again (as my five lines' note said).
3. The punch stays out of what Part 15 gives the second lane (`fx/`, `audio/`): the advisor agent's PUNCH-HOME (a).
   The second lane is told in one line on the lanes' issue when the step is built (a comment there is his to ask for).
4. The first random draw changes what two runs must agree on: the recordings and the two-process test carry it.
5. CI's Chromium run stands at 4.4 to 4.9 of its 5 minutes, and the page's allocation limit has 6 to 41 bytes of room.
6. If the dummies were in every local match, `walk` and `lane-walk` would be remade with soldiers that push near
   their routes, and their 32 reads would be at risk: so they are a setting of the match (step 4).
7. **The three stop lines rest on sums made before any read of this half.** 4d's two reads raised 4d's designed
   count from 3,050 to 4,670 lines. So this half is summed again after its own reads and before its step 1, and if
   a sum then passes a line he set, the cut goes back to him before a line is written, not at the line.
8. **A cursor on a dummy's body, not on its feet.** The aim rule casts the static world only
   (`crates/sim/src/aim.rs`), so a cursor on a dummy's chest lands on the floor behind it as the camera sees it:
   at the resting camera (24.5 m up, 34.7 m back) 1.93 m beyond a point 1.36 m up. Under his AIM-THROUGH (a) the
   shot is level toward that floor spot, so it passes up to 1.9 m beside the dummy (a cylinder of 0.3 m) unless he
   shoots within about 9 degrees of the camera's own direction: he would have to mark the feet. ADR 0001 part 5
   has the Worker cast the cursor's ray "against the static world and the interpolated remote entities it published
   for that view time"; this half's reads design the cast that meets soldiers' bodies (a point on a body is no floor point, so the shot goes to it), with what it costs, before
   step 2, and he sees it on his Brave list either way. My reckoning, not a read's and not measured in a build.

## 7. The questions, and his answer
**His answer to all of them, whole, copied by script (30 November, 16:48 UTC): "all as recommended"** Every recommendation below
is therefore his decision: SHOOT-CUT (a) with section 3's stop lines, HIT-SHAPE (a), COME-BACK (a), SANDBOX-RULES (a),
KICK-WHAT (a), SPREAD-SIGHTS (b), VISION-USE (a). Their `docs/DECISIONS.md` entries come at this plan's docs step.
The questions as they were put to him:
The advisor agent ruled two more itself: DUMMIES-MORE (a), by his own cut ("a few dummies ... with a hit marker,
health, death and respawn"), its 650 lines being a matter of size; and PUNCH-HOME (a), a matter of placement.
1. **SHOOT-CUT**: the pull requests of this half (section 3's table). (a) Three: the gun fires; the dummy and the
   hit; the walkers and the punch. He shoots after the first. (b) Two: the first two together (about 12,800 lines at
   the ratio), then the walkers and the punch. (c) One, about 15,050. **Recommended: (a).**
2. **HIT-SHAPE**: what a shot hits on a soldier in this half. (a) His sandbox's upright cylinder, 0.3 m by 1.8 m from
   the feet, every hit the same damage; head, body and legs come with the second half's goldens, which compare damage
   by body part. (b) The old game's head, torso and legs (2.6, 1.0, 0.65) already now. **Recommended: (a).**
3. **COME-BACK**: when and where a soldier returns, behind the Rules Builder's one function. (a) A dummy returns
   after 4 s (his Export's down time) at its own spawn point with full health; he himself cannot die in this half,
   because no dummy shoots. (b) Another delay or place: ... . **Recommended: (a).**
4. **SANDBOX-RULES**: three rules where his sandbox differs from the old game (his point 8 e asks his word for each;
   a fourth, where a shot flies, is settled by 4d's AIM-THROUGH, which the shot follows). The spread scatters sideways only; a click in the gap between
   two shots is kept if at most 0.15 s of the gap is left; a fire press during a sprint ends the sprint.
   (a) All three as in his sandbox. (b) He names the ones that stay as the old game had them. **Recommended: (a).**
5. **KICK-WHAT**: his Export's kick for the SMG is 0 (he set it down from 0.3), and it holds no number for a flash, a
   tracer, a hit marker or a sound. (a) The view's kick is built and reads his number, so none shows until he raises
   it; the drawn gun jolts a little on each shot, as part of the figure. (b) The old game's 0.3. **Recommended: (a).**
6. **SPREAD-SIGHTS**: section 4, point 3. (a) As exported: the SMG is exact from the hip and scatters up to 3.4
   degrees to either side while he aims down the sights, as his sandbox does with these numbers; the aim line then
   shows the shot's path before the spread, and PM-0004-54's tie covers that path, not a scattered shot. (b) The
   sights' value is 0 too, as his typed word (marked as LOOK-FOLLOW is): the SMG is exact everywhere until he tunes
   it, and the aim line's end is the shot's end. (c) Another number: ... . **Recommended: (b).**
7. **VISION-USE**: his VISION-4D (a) builds the sight check "when shooting first uses it". (a) Nothing in this half
   uses it: a dummy is drawn and can be hit whether his soldier sees it or not, and the check comes with Slice 2's
   bots, as his rule of 26 November has it. (b) This half uses it: he names for what (a dummy drawn only when seen,
   the hit marker only then, ...). **Recommended: (a).**
8. **SIZE-SHOOT**: the stop lines. **Recommended:** section 3's table: 9,350, 6,600 and 2,850 counted lines, his word
   needed past any of them.
