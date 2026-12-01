# 4d's sources: everything this repository says about change-set 4d ("sights", the end of Walk)

_Collected 2026-11-29 in the worktree `.gate/cs4b-2` (branch cs/4c-soldier) by a source-collecting agent, for the builder
who writes 4d's plan. Nothing here is a plan. Every quote is copied from its file (line numbers are the file's own, read
with `cat -n`/Read on this worktree; docs/STATUS.md and docs/REPO_MAP.md are modified and uncommitted here, so their
line numbers are the working tree's, not HEAD 265c532d's; this file itself is untracked). Sections 1 to 6 follow the
asked shape; appendices A to D at the end add copies and pointers that belong to them. Text not in quotes is marked "(my summary)". Owner words in section 2 are copied
character for character from the scratch copies under `.gate/` (not in git) or from tracked files; where a quoted line
holds an apostrophe or quote mark it is as the file has it._

Abbreviations used only here (my summary): BP = `docs/reports/2026-11-17-build-plan-slice-1.md`; WP = `.checkpoints/cs4-walk/plan.md`
(change-set 4's approved plan, revision 4, tracked in git); DA = `docs/archive/DECISIONS-to-2026-11-28.md`;
SA = `docs/archive/STATUS_ARCHIVE.md`; RA = `docs/archive/ROADMAP-to-2026-11-28.md`; G = `.gate/` inside this worktree
(`/home/user/Shamble-Frontlines/.gate/cs4b-2/.gate/`, the owner's scratch copies, NOT in git).

## 1. What 4d is, by the build plan and the cut

### 1.1 The build plan (BP) has no 4d: it has change-set 4, "Walk", whole
- BP:250 (the cut's row): "| 4 | Walk | You walk and jump a plain stand-in soldier around the test scene (the Art sheet's street corner, in plain shapes, with a training yard beside it), aim with the mouse, and tune the camera live with sliders and five presets | 3,900 | about 18 h | yes | your go |"
- BP:334-358 is the Walk card (my summary: content crate; sim soldier table, movement on parry3d, time unit; the command with its aim point; the stand-in figure "(it shows facing and aim; the Look change-set replaces it)" (BP:345-346); the test scene; START-RULES; what is measured; the ladder; reviewers). It names no sights. The card's ladder, BP:355-356: "If this change-set nears twice its size, two things move out first: the test map that sits at the far corner of a 2 km map (PM-0004-39) and the size comparison against other libraries. The camera panel stays."
- BP:353-354 (measured at Walk): "Measured here: identical hashes natively, in Node and in Chromium on a movement recording; movement against its data (step, apex, no tunnelling); the collision tree byte for byte; ids over random spawns; even motion on your display."
- BP:857 (Part 5, his queued words landing in change-set 4): "- Ported from GP5: the live sliders (boom, height, field of view, the pitch override, the aim-down-sights camera mode)" (BP:856-860 are copied whole in Appendix D).
- BP:856: "- They land in **change-set 4**, the first playable build." BP:865: "- The item leaves "Queued" when change-set 4 merges."
- BP:399 "**8. Shoot.** Weapons as data, hitscan, events." (where the sight line was first placed; see 1.3 and section 6).

### 1.2 How Walk was cut: WALK-CUT (a), four change-sets
- His words (DA:1064, quoted from his message of 2026-11-25, 20:35 Amsterdam): "> 2. WALK-CUT: (a), four change-sets, each its own pull request."
- The entry's header, DA:1045-1046: "- **Taken by Mustafa, 2026-11-25, 19:36:25 UTC: his go on the plan of change-set 4 (revision 4, pushed at 25c42c5):" / "start 4a, the recording; WALK-CUT (a), four change-sets, each its own pull request; ...". The plan he approved is WP (revision 4).
- SA:285-286 (lane 1's old STATUS line, not his words): "Walk is four change-sets (his WALK-CUT (a)): 4a the recording, 4b content and the world, 4c the" / "first soldier (he plays; an early look inside it), 4d sights; then the link simulator, then 7."
- RA:325-326 (pointer, not his words): "Walk is four change-sets by his WALK-CUT (a):" ... "4a the recording, 4b content and the world, 4c the first soldier (he plays), 4d sights (`docs/STATUS.md`, "Next")."
- docs/ROADMAP.md:11: "2. 4d, sights. **The end of Walk is a milestone:** plants and the verifier run."
- docs/ROADMAP.md:12: "3. The link simulator, its own small change-set, merged before change-set 7 starts (his ORDER-3C (c))."
- docs/ROADMAP.md:13 (order after it, BEFORE his walk results of 2026-11-29 moved Shoot up; see 2.7): "4. 5 Twelve · 6 Look · 7 Lag · 8 Shoot · 9 Throw · 10 Body · 11 Feel · 12 Close · M The first model."
- docs/STATUS.md:22: "... then 4c-2 (the soldier, on the same branch), 4d, the link simulator, change-set 7 (`docs/ROADMAP.md`)."
- CLAUDE.md:54-55 (this worktree): "Plants (planted breaks) only at milestones: the end of Walk (4d), the end of each slice, each netcode baseline, and" / "before the first online playtest. The verifier runs at those milestones too, not at a routine close."

### 1.3 The approved Walk plan (WP, revision 4) on 4d
- WP:33 (the cut table): "| 4d | Sights, and what is built last | hold the right button: the slow aimed walk and the camera's sights mode | 1,210 | 2,200 | 2,750 |"
- WP:34: "After 4d, and before change-set 7 starts: **the link simulator's own small change-set** (about 700 bottom-up)."
- WP:45-49: "- **No proof gets thinner** (his condition a): section 9 places every mark the build plan puts at Walk in the part" / "that merges the code it proves. Every mark on the recording is met on the movement recording before 4c merges, and" / "again on the recordings made anew before 4d merges, because 4d changes the simulation. ..."
- WP:66-69 (goal): "Worker shows that the picture never reaches the simulation. After 4d: aiming down sights by SLICE-FEEL on" / "recordings made anew, the development reload of content, the old tuning's import report and the frame cap's" / "readings: with it every mark the build plan places at Walk is shown there (the build plan's own word: most of them" / "count as met only once CI runs the other browsers and he has named the machines)."
- WP:83-84 (what he sees): "- **4d:** holding the right mouse button (and Q, if he takes MOVE-RULES row 6) he walks at 0.55 of his speed and" / "  cannot sprint, and the camera reacts in its sights mode."
- WP:310-319, section 7 "Change-set 4d, "Sights, and what is built last"" (copied whole):
  - WP:311: "Every step here builds code and proves it in the same part; no proof of 4b's or 4c's code waits for 4d."
  - WP:314 step 1: "| 1 | Aiming down sights by SLICE-FEEL (section 10): the right button held (and Q on his word, MOVE-RULES row 6), 0.55 of the speed, no sprint, the flag in the snapshot and the block (lane 2's W1), the camera's sights mode. **Because this changes the simulation, the movement recording gains aimed stretches, it and the lane recording are made anew, and their four runs and their marks run again** (build plan line 484: a recording per change-set that changes the simulation; PM-0004-19, -21) | 170 / 210 |"
  - WP:315 step 2: "| 2 | The import of the old tuning with its report, walked over every leaf (PM-0005-14); a saved content file reaching the Worker within a second in development (PM-0005-10, PM-0002-31) | 300 / 390 |"
  - WP:316 step 3: "| 3 | The frame-cap setting, and the smoothness reading for each of its options on the lane recording (made in 4c's step 6, made anew in step 1 here), run through 4c's paced replay (PM-0003-42; the build plan's open question OQ-0003-10: the readings are for his pick of the cap); the SIMD reading (PM-0004-25: a reading that cannot fail; SIMD stays off) | 80 / 60 |"
  - WP:317-319: "**4d: about 1,210 lines bottom-up; planned 2,200; stop line 2,750.** It has no ladder: nothing moves out of it," / "the SIMD reading included (the build plan places that reading at Walk); at the stop line the chat stops and he" / "decides. If the far-corner map came over from 4c, it is built and shown here."
- WP:336-337: "**The link simulator's change-set** follows 4d and is merged" / "before change-set 7 starts, as his answer says; the foundation's two marks at lines 466 and 474 stay open until then."
- WP:348 (marks at 4d): "| 4d | The recording made anew with sights, with PM-0004-19 and -21 again (line 484); PM-0005-10 and PM-0002-31 (development reload); PM-0005-14 (the import's report); PM-0003-42 with OQ-0003-10's readings for his pick; PM-0004-25 (a reading that cannot fail) |"
- WP:362-372, section 10 "Aiming down sights (4d)" (copied whole): "- **Aiming down sights** (4d). The input: the right mouse button, held, as in the old game (one more held button in" / "  the post and the command; the page stops the browser's own menu on the canvas); click-to-toggle is a page setting" / "  in the old game and in the sandbox alike. Q as a second aiming key is a sandbox difference (its reason: in" / "  Firefox, Shift with a right click always opens the browser's menu), so it enters only on his word: MOVE-RULES," / "  row 6. The rule is the same in both games, so it needs no word: 0.55 of the walk speed while held; no sprint, and" / "  aiming ends a sprint the same step; letting go with Shift still held resumes the sprint at once; stamina refills" / "  while aiming; he may aim in the air, and Space still jumps. The fields: the aiming flag in the simulation, the" / "  snapshot and the block (W1). The camera: its sights mode and its numbers in the camera's data and panel (the old" / "  game wrote three of them into its code; his Export names them); the sandbox's two changes to that camera are" / "  MOVE-RULES, row 7. In change-set 8: each gun's spread resting at its sights value, and the sight line (which has" / "  a sandbox difference of its own, for that change-set's plan)."
- WP:373-381, the sprint-to-fire delay and SPRINT-DELAY-4 (my summary: Walk has no gun, so by the sandbox's rule nothing waits in Walk; "Either way the simulation keeps the time since the sprint ended from 4c on (hashed), and the block carries `ready` (W4), filled as "gun up" until change-set 8" (WP:379-381)).
- WP:382-383: "- **The lines they add:** in Walk about 290 bottom-up (4d's step 1), 70 more if SPRINT-DELAY-4 is (b); in" / "  change-set 8 about 175 (the gun's wait and kept click, the spread at sights), by netcode-architect's count."
- WP:445 (lane 2's list): "| 4d | W1, aiming down sights |"; WP:446: "| change-set 8 | F8, F13, E1 to E4, E6, W2; gaps 3 and 9; W4's rule (the gun's wait; under SPRINT-DELAY-4 (b) a first part of it in 4d) |"
- WP:557-559 (DIFF-LIST part C, the sights camera values used by Walk, his Export): "| `aim_down_sights.ads_flatten_floor_deg` | 36 | a number in its code: `const _tgt=Math.max(28.5,Math.min(_base,_toAim))` (legacy/shamble-game.js:2826) |" / "| `aim_down_sights.ads_dead_zone_scale` | 0.45 | ... (legacy/shamble-game.js:2809) |" / "| `aim_down_sights.ads_camera_ease_per_s` | 7 | ... (legacy/shamble-game.js:2822) |". WP:542: `aim_down_sights.ads_flatten_floor_deg` start 28.5, his value 36.
- WP:605: MOVE-RULES "Needed before 4c (rows 6 and 7: before 4d)."; WP:620-622: "   6. **Q aims too**, beside the right button (4d). The old game: the right button only." / "   7. **The sights camera** tips toward the point the cursor marks in the resting view, so it settles, and never so" / "      far that his feet leave the screen (4d). The old game: it tips toward the live aim point, to a fixed floor."
- WP:661-672, SPRINT-DELAY-4 (needed before 4d; options (a) as Testlines, only the gun waits, in change-set 8; (b) aiming waits too from Walk on; (c) as (a) in Walk, from change-set 8 aiming waits too; "Recommended: **(a)**" (WP:672)) (my summary of the options; WP:661-672 and WP:373-381 are copied whole in Appendix D).
- WP:746: "| OQ-0003-10, the build plan's open question at change-set 4: smoothness for each frame-cap option, for his pick | 4d's step 3: the readings go into 4d's report as a decision for him |"
- WP:788-790 (his check): "**4d:** a" / "  short check (about 10 minutes): the aimed walk, no sprint while aiming, the camera's sights mode by preset, the" / "  frame cap's options. The numbered lists are written with each part's zip."
- WP:795-798 (reviewers, written before the lean rules cut them to at most three): "4d:" / "  netcode-architect (the command, the snapshot and the block gain the sights flag), rust-reviewer, game-designer;" / "  then test-engineer, security-auditor, engine-architect; then perf-auditor (the frame cap, the Worker's paced" / "  replay under it). In every part the verifier until PASS, the advisor agent on every pushed head, docs-keeper."
- WP:833 (the advisor's condition 10): "| 10 | Reviewers: graphics-engineer in 4b; netcode-architect and perf-auditor in 4d | Section 17 |"
- WP:841 (the advisor's fix 1): "(1, Medium) 4d has no ladder, so the SIMD reading no longer moves out of Walk;"
- WP:856: "4. Before 4d: a letter for SPRINT-DELAY-4."
- WP:751-752 (follow-ups placed in change-set 8, both bear on sights): "| New, AIM-HEIGHT: LOOP_V2 section 9's open item (shots at height, aim help) stays open; Walk's aim point only turns the facing | change-set 8's plan |" / "| New, SIGHT-LINE-8E: the sandbox's sight line differs from the old game's (it ends where the shot stops): his word under point 8e | change-set 8's plan |"
- WP:168-170 (4b's ladder): "at 9,750 lines the schema writer and" / "  its tests move to 4d, and with them the schema half of PM-0005-7 and PM-0005-8 ..." (whether that rung fired: section 3/6).
- WP:247-248 (4c's ladder): "at 13,150 lines the far-corner map (PM-0004-39) moves to 4d: the card's own first" / "  rung (build plan lines 355-356), and he is told before it moves." (It did not move: PM-0004-39 was built in 4c-2's step 6c, docs/STATUS.md:58.)
- WP:260 (movement speeds): "times the Conscript's own sprint multiplier; in 4d walk times the sights multiplier); the velocity eased toward it".

## 2. The owner's words that bind 4d (each line below is copied by sed from its source, byte for byte; the label above each is mine)

### 2.1 His walk results, Sunday 29 November (G/mustafa-2026-11-29-walk-results.md; the message of 2026-11-29T16:27:55.937Z, uuid eb4544a6, 4916 bytes, sha256 d4491536...aa3f80b0 per the file's own header, line 3). Scratch copy, not in git. His item 9: the Rules Builder records this message in DECISIONS, the builder keeps items 2 to 7 in the card.
- walk-results.md:6 (its heading):
> FOR BUILDER V6. From Mustafa, Sunday 29 November (written with my Advisor). My walk results that concern you. Build on: nothing here stops step 4.
- walk-results.md:9 (item 2, aim close):
> 2. AIM CLOSE TO THE BODY: "0.3 m, from my sandbox export. Keep it tunable."
- walk-results.md:10 (item 3, the early look; camera and aim as one package):
> 3. THE EARLY LOOK: "Movement must feel right first. Camera and aim come second, as one package: the camera decides what you can see, and so what you can shoot." "I'll compare the early look side by side with Testlines, since my export drives the soldier." So the early look's Brave list starts with the movement checks, and it names for each number of my Export where I see it in the game, so that I can hold the two side by side.
- walk-results.md:11 (item 4, slopes; NOTE: his later SLOPE-WHERE (b) of 20:40 UTC, 2.2 below, puts it in 4d as its own step):
> 4. SLOPES. This decides the open half of MOVE-RULES row 9: "Walkable slopes up to about 45° to start; steeper means sliding off." Keep the limit as one tunable number. Do not build it inside 4c-2 unless it is small. In your next report say in three lines what the limit and the sliding cost in lines and tests, where they fit best (a step of 4c-2, 4d, or a small change-set after the early look) and what the test scene's roofs and ramps then do, with your recommendation. My Advisor's sum from content/maps/test-scene.json, for you to check: the two house roofs slope at about 43.7° and 41.8°, the yard's ramps at 14.0° and 26.6°, so at 45° everything in the scene stays walkable and house A's roof is 1.3° under the limit.
- walk-results.md:12 (item 5, vaulting and climbing):
> 5. VAULTING AND CLIMBING: a direction, nothing to build now. "I don't want a restrictive world: soldiers vault low things like sandbags and small ledges, climb rubble and collapsed walls, and reach roofs wherever a building allows. We tune it if the camera struggles." "Open: does vaulting happen automatically, or on a button?" If something in 4c or 4d would make this harder later, tell me.
- walk-results.md:13 (item 6, vision, "for 4d's plan"):
> 6. VISION, for 4d's plan: "An enemy counts as seen when its head or chest is visible." "Eye height 1.65 m, as in Testlines, tunable in dev settings."
- walk-results.md:14-17 (item 7, the order after 4d, with a-c):
> 7. THE ORDER AFTER 4d: "Main line from Monday: walking, then aiming with the camera, then shooting, all with the placeholder look. Don't wait for the look." "This moves shooting up: right after the soldier and sights (4c-2, 4d), ahead of Twelve, Look and Lag." So after 4d comes Shoot, cut to its smallest first: one gun, the SMG, fired at a few dummies in the grey scene, with a hit marker, health, death and respawn and a first punch (flash, tracer, kick, sound). My Advisor read the build plan like this. Confirm or correct it in five lines in the report that brings the early look, and do no work on it before:
>    a. Only one item of Shoot rests on Lag: the local player's own weapon state, predicted. It moves to Lag. The weapon's step sits where the movement's step sits, so that Lag's replay can run it later without a rewrite.
>    b. The dummies are a small piece taken forward from Twelve (walkers through the input path). Twelve's bench stays where it is.
>    c. The rifle, the other legacy weapons as data with their goldens, the tamper cases of the content bundle and the fuzz corpus for weapons follow in a second half. None of them is dropped and no pass mark changes.
- walk-results.md:18 (item 8, the second builder, the "Rules Builder", and its folder):
> 8. A SECOND BUILDER STARTS TODAY: the "Rules Builder", a chat on my university account with a branch of its own. It builds the game's rules, the economy first, as plain logic with tests, not wired into the tick. Its fence: one new folder under crates/sim/src/ and one `pub mod` line in crates/sim/src/lib.rs, in a group of its own at the end of the module list. It touches none of your files and you touch nothing in its folder. It may read your branch. One seam for later: when Shoot builds death and respawn, keep "when and where a soldier comes back" behind one function, because the Rules Builder owns that rule.
- walk-results.md:19 (item 9, recording):
> 9. RECORDING: the Rules Builder records my whole walk message of today in docs/DECISIONS.md, once, after #80 is on main. Do not record items 2 to 7 there yourself. Keep them in your card.
- walk-results.md:20 (item 10, the greys):
> 10. THE GREYS: I check the scene today. If I want the street's grey stronger or weaker, it comes to you for the soldier's pull request.

### 2.2 His answers to the six questions after the early look, Sunday 29 November (G/mustafa-2026-11-29-six-answers.md; the message of 2026-11-29T20:40:24.472Z, uuid c6da8f41, 2986 bytes; header line 3). Scratch copy, not in git.
- six-answers.md:6 (heading):
> FOR BUILDER V6. From Mustafa, Sunday 29 November (written with my Advisor). My answers to all six questions.
- six-answers.md:8 (item 1, look follow):
> 1. LOOK FOLLOW: look_follow_rate_per_s becomes 5.0 in content/camera/follow.json, as the new default. It is my word typed here, not from an Export; the other numbers stay my Export's. Write in your card that a later Export must not put 20.5 back without telling me.
- six-answers.md:9 (item 2):
> 2. FIRST: the "default" button and the aim line from the gun's tip, as you planned them, with item 1. Then the new zip.
- six-answers.md:10 (item 3, AIM-LINE-NOW: his aim line for 4d's plan):
> 3. AIM-LINE-NOW: (a). Leave it trailing until 4d. For 4d's plan, my aim line is this: it starts at the gun's tip, for every weapon; it shows only while I aim down the sights; it is drawn every frame from my own mouse, so it never trails; and it agrees with the shot, so what the line shows as free is free for the shot. If the plan cannot hold that last point, it says so, with the cheapest way that can.
- six-answers.md:11 (item 4, GO-ON: 4d's plan to the advisor agent, then Shoot's first half on top; plans only):
> 4. GO-ON: (a). After item 2: steps 6 and 6c. Steps 6b and 7 once CI's limit is raised. While you wait for that: 4d's plan to the advisor agent, then the plan for Shoot's first half (the SMG), written on top of 4d's plan. Plans only: no code of 4d or of Shoot before 4c-2's last step is pushed.
- six-answers.md:12 (item 5, CHROME-LIMIT):
> 5. CHROME-LIMIT: (a). Tuesday 20:00 stays; the CI Builder raises it as its first job. Your re-run rule holds. No test is cut or thinned to fit.
- six-answers.md:13 (item 6, SLOPE-WHERE: in 4d as its own step):
> 6. SLOPE-WHERE: (b), in 4d as its own step. One tunable number, 45 degrees to start: a steeper surface cannot be stood on and the soldier slides off it. Steps and ledges keep their own rule (step_up_m). Both house roofs stay walkable.
- six-answers.md:14 (item 7, SLOPE-SCENE):
> 7. SLOPE-SCENE: (a). One piece clearly steeper than the limit, in the yard; the houses stay as they are.
- six-answers.md:15 (item 8, AMMO-HALF):
> 8. AMMO-HALF: (a). Shoot's first half is the SMG firing without a magazine, with the weapon's state shaped for ammo and reload from the start. Ammo and reload open the second half, before the rifle.
- six-answers.md:16 (item 9, SHOOT):
> 9. SHOOT, your five lines: agreed. The weapon's step is cut in two from the start, as you describe. The kick and the sound come forward into the first half, with the dummies. Until Lag the flash, the tracer, the kick and the sound follow the server's shot event; the plan shows the time from my click to the flash in the local build as a number in the readout.
- six-answers.md:17 (item 10, recording):
> 10. RECORDING: where a decision of this message is built, its entry goes into docs/DECISIONS.md in the new form at that part's docs pass. My walk results stay the Rules Builder's to record.
- six-answers.md:19 (item 12, his messages):
> 12. Your messages to me: at most 15 lines, only what I must do and decide. The detail goes into your card.

### 2.3 His notes after his Brave check of the early look, Sunday 29 November (G/mustafa-2026-11-29-early-look.md; the user message of 2026-11-29T20:16:36.544Z, uuid 2c80a5ef, 3181 bytes; header line 3). Scratch copy, not in git. Lines 6-12 whole (the readout below them is his pasted report: soldier, aim and frame numbers, lines 14-114):
> Quick things I noticed:
> The aim line (visual) is coming from around the middle of the body, rather than from the tip of the gun (which should be the normal case for all weapons.
> Also it should only work when you ADS with the gun (which is not in the game yet, I know)
> 
> * you can climb up the roof, so the collision works.
> * I noticed a subtle lagg with the aimline, like it runs on 10 fps while the game runs at 180 (it has a weird delay to it when moving the mouse)
> * please add the default camera values as a toggleable option like classic, tactical etc. name it 'default'
- early-look.md:22 and :94 (the readout's aim row as pasted, for reference):
> aim: -32.00, 0.00, 9.77 · soldiers: 1 · blend: 0.32
> soldier.aim: -32.00, 0.00, 9.77

### 2.4 His LEAN RULES, Sunday 29 November (G/mustafa-2026-11-29-lean-rules.md; the message of 2026-11-29T11:53:20.148Z, uuid 466b12cf, 4865 bytes; header line 3). Scratch copy, not in git. Now also the rule file: CLAUDE.md:54-55 (section 1.2).
- lean-rules.md:10 (part 1, item 2):
> REVIEW: one pass on the final diff, by the reviewers of what the change touches, at most three. Never a second round.
- lean-rules.md:12 (part 1, item 3):
> [MEDIUM] FIXES: one fix pass, for Critical and High. In the Rust core, the netcode and security a Medium that is a real defect rides along. The fix of a High gets one look by the reviewer who found it, on that fix only. Other Mediums: one line each in STATUS. Lows and wording: no push and no new review.
- lean-rules.md:14 (part 1, item 4: plants and the verifier once, at the end of Walk (4d)):
> THE CLOSE of a change-set: CI green on the exact commit, the advisor agent's look at the final head, and a summary of 10 to 15 lines in your card (what changed, how it is tested, what I check in Brave, open findings). No verifier, no plants, no dated report, no report skill and no docs-keeper pass at a routine close. The plants and the verifier run once, at the end of Walk (4d).
- lean-rules.md:22 (part 1, item 8):
> UNCHANGED: the plan the advisor agent approves before edits, the gate after every step, every test and mark of 4c (the sweeps check on every shape, the open marks in STATUS), my prompt for rule files, and that only my Advisor opens and merges your pull requests. Nothing already done is redone.
- lean-rules.md:33 (part 2, item 2: no plant runs before the end of Walk; the card names tests without a plant so 4d adds them):
> NO PLANT RUNS BEFORE THE END OF WALK (4d). Step 6 of your resume list runs the whole plant set: leave that run out, at this commit and at every commit and close before 4d. The tests, the local checks, the gate and CI stay exactly as they are. Keep the plant script and the plants already written. A new test needs no new plant now: keep one line in the card that names the tests without a plant, so that 4d's run adds them.
- lean-rules.md:43 (part 2, answer 13, HEADROOM-FEET; bears on roofs and slopes):
> HEADROOM-FEET: (a). The game never counts a top at or below my soldier's feet as a wall. No invisible walls under upper floors. Flip the switch to (a) and keep both ways tested.

### 2.5 Take main in once, Sunday 29 November (G/mustafa-2026-11-29-take-main.md; the message of 2026-11-29T17:50:56.952Z, uuid 1b180d97; header line 3). Scratch copy, not in git.
- take-main.md:11 (item 4, the new form of a DECISIONS entry):
> 4. FROM THEN ON work by CLAUDE.md and .claude/CHECKPOINTS.md as they now stand. A new entry in docs/DECISIONS.md has the new form: the date, a code, my deciding words quoted in one line, and what it changes in one or two lines.

### 2.6 His earlier words that bind 4d (tracked files; copied by sed)
- **MOVE-RULES with rows 6 and 7 "confirmed again at 4d" and row 9 (slopes) left open**, 28 November, 12:10 Amsterdam (the message of 2026-11-28T11:43:45.498Z, uuid e5c77df2; DA:194-203). DA:201 then DA:203:
> FOR BUILDER V6. From Mustafa, 28 November, 12:10 Amsterdam (written with my Advisor). My answers to your 13 questions. I am away until Sunday 29 November, 12:00. Build on without me.
> 1. MOVE-RULES: (a), all rows, as the game's starting rules. Each one stays mine to change after I have played. Rows 6 and 7 are confirmed again at 4d. Row 9 (he walks any slope, the roofs included): as my sandbox for now, recorded as open and not as decided. I decide a slope limit after I have walked the roofs in the early look. Build nothing that depends on roofs being walkable or not.
  The same item in the tracked saved copy, .checkpoints/cs4-walk/mustafa-2026-11-28-answers.md:8, and its item 16 (:30):
> 1. MOVE-RULES: (a), all rows, as the game's starting rules. Each one stays mine to change after I have played. Rows 6 and 7 are confirmed again at 4d. Row 9 (he walks any slope, the roofs included): as my sandbox for now, recorded as open and not as decided. I decide a slope limit after I have walked the roofs in the early look. Build nothing that depends on roofs being walkable or not.
> 16. "No aim yet" for a new soldier: fine. I look at it in the early look.
  (my summary) Rows 6 and 7 of MOVE-RULES are WP:620-622 and question-2026-11-28-before-4c.md:25-27 (section 1.3): row 6 "Q aims too", row 7 "The sights camera" tips toward the point the cursor marks in the resting view. Row 9 is question-2026-11-28-before-4c.md:176-182 ("MOVE-RULES, a new row 9: steep slopes"); its open half is decided by walk-results.md:11 (2.1) and placed in 4d by six-answers.md:13 (2.2).
- **SLICE-FEEL**, "My words of 2026-11-19, 12:00 (Amsterdam time)" (DA:2656; entry header DA:2636-2639, taken 2026-11-19, 13:36:37 UTC). DA:2664-2668, then DA:2672 (lane 2's W1 and W4):
> 1. SLICE-FEEL: aiming down sights and the sprint-to-fire delay are game rules of Slice 1. I tune both in my Shamble Testlines sandbox (github.com/Mergincanli/Shamble-Testlines; look at it, copy no code), and the real game must not feel different from it.
> - Aiming down sights: I hold a key to aim. Start from the old game's rules as Testlines has them: the soldier walks at 0.55 of his speed and cannot sprint, each gun's spread rests at its sights value, and the camera reacts (the sights mode that change-set 4 already ports).
> - Coming out of a sprint, firing and aiming down sights each wait a short delay, set per gun. It is a value I tune; it may end up subtle, and it must be there.
> - The starting values come from my Testlines export.
> - Price and place both in change-set 4's plan: the input, the rule, the fields, what lands in change-set 8, and the lines they add. I accept that change-sets 4 and 8 grow by this; I see the cost with that plan.
> 3. Lane 2's first list of needs stands on the "Lane requests" issue, #59 (the comment of 2026-11-18, 23:24:14 UTC). Answer it in change-set 4's plan, row by row, as it asks. With point 1, its wishes W1 (an aiming-down-sights flag) and W4 (how far the sprint-to-fire swing has got) are needs. A comment there is never my word.
- **Testlines for change-set 4's plan** (his takeover block "My words of 2026-11-25" (DA:1291), entry DA:1277, taken 2026-11-25, 15:51:21 UTC). DA:1307-1312 (point 8; 8e: no sandbox rule that differs from the old game enters without his word in that change-set's plan):
> 8. Testlines, for change-set 4's plan (my SLICE-FEEL of 19 November stands as written):
>    a. My sandbox is the public repository Mergincanli/Shamble-Testlines, on its branch claude/sleepy-edison-ygmwfe (commit 3c07269 when my Advisor read it; its main holds only a README). Read its README and src/params.ts for what each value means. Look at it, copy no code.
>    b. The values come from my Export and from nothing else. I paste the Export's JSON when you ask for it. Save it by script, whole, with its byte count and sha256, as a file in the repository. No value is retyped by hand and none is read off a screenshot.
>    c. One table: each value Slice 1 uses, its name in the Export, its name in the game's content, its unit, and the change-set that uses it. Compare the Export's section old_game_terms by script with docs/legacy-tuning.json and list every difference. Those are my tunings, and I confirm the list before it becomes the starting table.
>    d. A script with a --check mode, like the vector generators, fails when the game's content differs from the saved Export through that table.
>    e. Not taken, each listed by name with one line: the Hornet, the explosion picture, the metrics room, the grid, and every sandbox rule that differs from the old game. None enters a change-set without my word in that change-set's plan.
- **VISION-RULE, version 2**, "26 November, 16:50 Amsterdam" (entry DA:632, taken 2026-11-26, 15:51:38 UTC). DA:657-672 here; DA:673-679 (items 4a-c and 5 to 8; item 5 at DA:676: not part of Slice 1, the sight check with Slice 2's bots) are in Appendix A at the end of this file:
> FOR BUILDER V4. From Mustafa, 26 November, 16:50 Amsterdam (written with my Advisor). A game rule to record: VISION-RULE, version 2. If you already have my block of 16:35 on this, this one replaces it. No code for it now, and 4b-1 does not stop for it.
>
> 1. VISION-RULE, my decision: a player sees an enemy only when their own soldier has a clear line of sight to that enemy. It ends the third-person camera trick of standing behind a wall and still watching enemies. It answers the open design questions R2-INT-OQ1 and R4-LOS-OQ2 in docs/adr/README.md (what a player may see: the camera's view or the character's sight). My answer: the character's sight.
> 2. The rule:
>    a. Each soldier has a vision cone that starts at the soldier and points where the soldier looks. It is drawn on screen as a white cone.
>    b. Its width starts at 190 degrees. That is a bit generous on purpose, like seeing from the corner of your eye, and an enemy must still be able to sneak up behind another player. The final value is tuned later.
>    c. An enemy is drawn for me only while some part of their body is inside my cone with nothing solid in between. Otherwise that enemy is not drawn at all. That holds in the open behind my back too.
>    d. No maximum reach. As far as the screen shows, I see an enemy if nothing blocks the line.
>    e. My own eyes only. What a teammate or squad mate sees is not shown to me.
>    f. What blocks sight: walls, buildings, static objects, vehicles, hedges and smoke. Soldiers do not block sight. While I sit inside a vehicle, my own vehicle does not block my view.
>    g. An enemy that leaves my sight is gone at once. No fade and no last-seen mark.
>    h. Projectiles are always drawn. Bullets and their traces are never filtered or hidden by this rule, whoever fired them and from wherever, also from outside my cone. If someone shoots towards me I must be able to see the traces, even as a last-second glimpse.
>    i. Sounds are not hidden either: gunfire and footsteps of a hidden enemy reach me.
>    j. The ground, walls and buildings always stay visible. Only enemy players are hidden.
> 3. Not decided yet, so record it as open: the cone's final width; how the cone is drawn (a look decision); whether fences block sight; whether shots are blocked by the same things as sight.
> 4. What to do, at 4b-1's docs pass and not before:
- **VISION-RULE, the addition**, "27 November, 14:45 Amsterdam" (entry DA:445, taken 2026-11-27, 13:57:21 UTC). DA:481-486 (its two open points, eye height and body points, are answered by walk-results.md:13, 2.1):
> 9. VISION-RULE, an addition to record at your docs pass. No code now. It sharpens point 2c of version 2:
>    a. My soldier's sight starts at the soldier's eyes, at the height of the face. Not at the feet, not at the gun and not at the camera.
>    b. I see an enemy only when a straight line from my soldier's eyes to that enemy's body is free. Height counts at both ends of that line: cover lower than the line does not hide the enemy, cover that reaches above it does.
>    c. So what I see follows where my soldier's eyes are at that moment. When my soldier jumps and the eyes rise above a hedge, an enemy behind it is seen for as long as the eyes have a free line over it, and is gone again when they drop. Higher and lower ground work the same way.
>    d. It mimics real life: you see someone only when your own eyes have a free line to them.
>    e. I tried it in Testlines (step F, the value "Eyes above the feet") and it works as I want. Open: the exact eye height, which reaches the game through my Export, and which points of an enemy's body the line is tested against.
- **AIM-LINE and LOOK-FOLLOW in the new register** (docs/DECISIONS.md:13-14; his words in the first quotes, the rest the builder chat's):
- **2026-11-29 · AIM-LINE** · "The aim line (visual) is coming from around the middle of the body, rather than from the tip of the gun (which should be the normal case for all weapons." "Also it should only work when you ADS with the gun (which is not in the game yet, I know)" · The sights' line starts at the tip of the gun for every weapon and shows only while the sights are up: both come with the sights (change-set 4d). How this is applied now, in the builder chat's words and not his: the development aim line, which is no part of the game, starts at the tip of the stand-in's gun from change-set 4c-2 on (his notes on the early look built from 5eb83c764).
- **2026-11-29 · LOOK-FOLLOW** · "LOOK FOLLOW: look_follow_rate_per_s becomes 5.0 in content/camera/follow.json, as the new default. It is my word typed here, not from an Export; the other numbers stay my Export's. Write in your card that a later Export must not put 20.5 back without telling me." · In the game's camera file `look_follow_rate_per_s` is 5: his typed word, not a value of an Export, and the other camera numbers stay his Export's. A later Export does not put 20.5 back without telling him: the Testlines tool refuses an Export whose value for it is any other than 20.5 (`CAMERA_HIS_WORD`). Built in change-set 4c-2.
- **VISION-RULE's follow-up line in STATUS** (docs/STATUS.md:49, his words in quotes):
- **VISION-RULE** (his point 4c, `docs/archive/DECISIONS-to-2026-11-28.md`, 2026-11-26, 15:51:38 UTC; no ADR text rewritten now), his words: "for the next edit of ADR 0001 (part 9 (c) and its table Q14: hiding enemies by line of sight is now asked for, so R2-INT-OQ5's cost measurement at 48 players becomes due; part 9 (f): shots and their traces reach every player who can have them on screen, hidden shooter or not), of ADR 0004 part 13 and of ADR 0003's cutaway rule." His addition (`docs/archive/DECISIONS-to-2026-11-28.md`, 2026-11-27, 13:57:21 UTC, item 9; it sharpens version 2's point 2c; no code now) leaves open, his words: "the exact eye height, which reaches the game through my Export, and which points of an enemy's body the line is tested against".

## 3. Items put off to 4d, by id (source; one line of what it asks; "(my summary)" unless quoted)

| Id / name | Source | What it asks of 4d (my summary unless quoted) |
|---|---|---|
| MOVE-RULES rows 6 and 7 | DA:203 ("Rows 6 and 7 are confirmed again at 4d."); WP:620-622; question-2026-11-28-before-4c.md:25-27; reread-sheet.md:712-713 | Ask him again at 4d: row 6 Q aims beside the right button; row 7 the sights camera tips toward the resting view's cursor point and never so far that his feet leave the screen. |
| MOVE-RULES row 9, slopes (SLOPE-WHERE (b), SLOPE-SCENE (a)) | walk-results.md:11; six-answers.md:13-14; question-2026-11-28-before-4c.md:176-182; card .checkpoints/cs4c-soldier.md:30-31, :41 | 4d's own step: one tunable limit, 45 degrees to start; steeper cannot be stood on and he slides off; steps and ledges keep `step_up_m`; both house roofs stay walkable; one piece in the yard clearly steeper than the limit. Check the Advisor's roof and ramp angles (43.7, 41.8, 14.0, 26.6 degrees) against content/maps/test-scene.json. |
| SPRINT-DELAY-4 | WP:661-672, WP:856 ("4. Before 4d: a letter for SPRINT-DELAY-4."); docs/STATUS.md:27 ("Still open from 4a's report: SPRINT-DELAY-4") | His letter is needed before 4d: after a sprint, does aiming wait (b) or only the gun (a, recommended; c). No answer found anywhere (section 6). |
| W1, the aiming flag (lane 2's list) | WP:445; WP:314; DA:2672; engine-architect-read.md:428 ("bit 4 aiming joins in 4d"); reread-sheet.md:283; crates/client-endpoint/src/layout.rs:101-103 | The aiming flag in the simulation, the snapshot and the block (soldier row `flags`, today bits 0 to 3 used, "the other four are 0"). |
| W4, `ready` | WP:379-381, WP:446; crates/client-endpoint/src/layout.rs:103 | `ready` stays "gun up" until change-set 8 unless SPRINT-DELAY-4 is (b), which puts a first part of the wait in 4d. |
| 3B-BLUR-TEST's button half | engine-architect-read.md:469 ("3B-BLUR-TEST holds W in 4c and gains the button in 4d"); reread-sheet.md:296 | The let-go-on-blur test gains the right mouse button. |
| AIM-LINE (his early-look note) and AIM-LINE-NOW (a) | docs/DECISIONS.md:13; early-look.md:7-11; six-answers.md:10; card :25-29; packages/client/src/app/boot.ts:220-225 | The sights' line: from the gun's tip for every weapon, only while aiming down the sights, drawn every frame from his own mouse (never trails), and agreeing with the shot ("what the line shows as free is free for the shot"); if the plan cannot hold the last point it says so with the cheapest way that can. Until 4d the development line trails (his (a)). |
| AIM CLOSE | walk-results.md:9; card :37; .checkpoints/cs4c-soldier/make-zip-4c2.py:178-179 ("Close to his body nothing special happens yet: your close-aim distance" / "comes with the sights too.") | 0.3 m, from his sandbox export, tunable. (my reading, not his word: the Export's `constants.shot_geometry.aim_dead_zone_m` 0.3, content/source/testlines-export.json:412, with its note :413 "an aim point closer than the dead zone (on the ground) keeps the aim the soldier had".) |
| VISION, for 4d's plan | walk-results.md:13; card :37-38; DA:657-679 (VISION-RULE v2); DA:481-486 (addition) | "An enemy counts as seen when its head or chest is visible." Eye height 1.65 m, tunable in dev settings. What 4d builds of it is not said (section 6). |
| The recordings made anew (`walk` with aimed stretches, `lane-walk`) | WP:314; netcode-architect-read.md:361 ("No sights stretch (4d makes `walk` anew with them, plan 7, step 1)"), :364, :406, :423; card :51 ("4d's `walk` adds a roof and the steeper piece") | The movement recording gains aimed stretches (and now a roof and the steeper piece); it and the lane recording are made anew on frozen content copies (WP:295-297) and their four runs and marks run again. |
| PM-0004-21's plant half | card :50-51 ("**No" / "plant runs: PM-0004-21's plant half is open until 4d**") | The three planted divergences on movement (netcode-architect-read.md:404: at T = 600 on `walk`) run at 4d. |
| Tests without a plant yet | card :58-59 ("**Tests without a plant yet (4d adds them):** steps 1 to 3's (this card at 0f8ec67f), every test of steps 4, 5 and 6" / "and of the early look's fixes."); lean-rules.md:33 | 4d's plant run adds plants for every 4c-2 test listed there. |
| Plants and the verifier at the end of Walk | lean-rules.md:14, :33; CLAUDE.md:54-55; docs/ROADMAP.md:11 | One plant run and one verifier run, at 4d. |
| 4B-OLD-TIMERS | docs/archive/STATUS_ARCHIVE.md:2235-2238 (and :329-330); docs/archive/reports/2026-11-26-cs4b1-content.md:361 | The old game's timers typed into its functions (lunge cooldown 2.5 s, fire locks 0.1 to 0.2 s) are in no table; "4d's import and change-set 8 meet them". |
| PM-0005-14, the old tuning's import report | WP:315, WP:348; BP:737 | The import walked over every leaf, with its report. Not built today (no import tool under crates/devtools/src/bin/: content_bundle.rs, make_recordings.rs, replay.rs, time_report.rs). |
| PM-0005-10 and PM-0002-31, development reload | WP:315, WP:348; docs/archive/reports/2026-11-25-cs4a-recording.md:52 ("5. Of his examples, the reload is already after the early look: it is in 4d.") | A saved content file reaches the Worker within a second in development. Not built today (grep: no reload in packages/client/src or packages/sim-worker/src but a comment in worker-link.test.ts:235). |
| PM-0003-42 with OQ-0003-10, the frame cap | WP:316, WP:746 | The frame-cap setting and a smoothness reading per option on the lane recording through 4c's paced replay (step 6b, not yet built: card :51-52 "After the limit: 6b and 7"); readings go to him as a decision. |
| PM-0004-25, the SIMD reading | WP:316, WP:317-319, WP:841 | A reading that cannot fail; SIMD stays off; never moves out of Walk. |
| The aiming camera's numbers | WP:369-371; WP:557-559; content/source/testlines-export.json:177-186; make-zip-4c2.py:197 ("The old game's two sights values join in 4d."); BP:857 | The sights mode and its numbers in the camera's data and panel. Today content/camera/follow.json has none of `aim_down_sights.*` (its keys: lines 2-23, presets 24-60, turn_deg 61, version 62). |
| The sights speed | crates/sim/src/rules.rs:33-36, :228; rust-reviewer-read.md:1240 ("It is a `pub` field with no reader until 4d ... 4d's rules (ADS while sprinting, the old game's banzai and shield factors) stay 4d's.") | 0.55 of walk, carried in `Rules::ads` with no reader. |
| The floor crossing "for 4d's shots" | rust-reviewer-read.md:697; engine-architect-read.md:635, :747; netcode-architect-read.md:869 | Whether `cast_ray` stops on the map's floor, "now or with 4d's shots" (see section 6: shots are not in 4d by the plan). |
| Vaulting and climbing (a direction) | walk-results.md:12 | Build nothing now; "If something in 4c or 4d would make this harder later, tell me." Open: automatic or on a button. |
| GO-ON: plans only | six-answers.md:11; card :23-24 | 4d's plan to the advisor agent, then the plan of Shoot's first half written on top of it; no code of 4d or Shoot before 4c-2's last step is pushed. |
| CHROME-LIMIT | six-answers.md:12; card :13-15 | CI's Chromium run uses 4.1 to 4.8 of its 5 minutes; no browser test is added before the limit is raised (Tuesday 1 December, 20:00); no test is cut. Bears on 4d's browser tests. |
| Records | six-answers.md:17; walk-results.md:19; take-main.md:11 | Each decision of the six answers goes into docs/DECISIONS.md (new form) at the docs pass of the part that builds it; the walk results are the Rules Builder's to record. |

## 4. Pass marks to be met, planted or read at 4d or at the end of Walk

| Mark | What it asks (source) | Where 4d's share is named |
|---|---|---|
| PM-0004-19 | Wasm and native agree tick by tick (docs/adr/0004-simulation-core.md:1140) | WP:314, WP:348 ("again"); BP:494, BP:625 ("3, then every recording from 4 on"); BP:538 |
| PM-0004-21 | the suite catches a divergence at its tick, with a field diff, 3 of 3 (ADR 0004:1142) | WP:314, WP:348; BP:627 ("4 (the three planted divergences)"); card :50-51 (plant half open until 4d); netcode-architect-read.md:404 |
| The recordings line, "a recording per change-set that changes the simulation" | BP:484 | WP:314 (4d changes the simulation, so the recordings are made anew) |
| ADR 0001 :1785, a recorded replay gives the same per-tick hash on two runs | BP:485 | netcode-architect-read.md:406 ("`walk` and `lane-walk` are 4c's recordings, 4d makes them anew") |
| PM-0005-10 | development reload (ADR 0005:2306) | WP:315, WP:348; BP:733 |
| PM-0002-31 | how content files reach the Worker in development (ADR 0002:1304) | WP:315, WP:348; BP:599 |
| PM-0005-14 | the legacy tuning imported once, every value accounted for (ADR 0005:2310) | WP:315, WP:348; BP:737 |
| PM-0003-42 (OQ-0003-10) | frame pacing for the frame-rate cap, reported, no pass number (ADR 0003:1217) | WP:316, WP:348, WP:746; BP:714, BP:768 |
| PM-0004-25 | whether Wasm `simd128` may be turned on: a decision row (ADR 0004:1146) | WP:316, WP:348; BP:631, BP:1288 |
| PM-0004-54 | "The point the player clicks is the point the server tests" (ADR 0004:1175) | BP:649 places it at 4 (the yard has ramps); WP:347 at 4c. Not named for 4d, but it bears on his aim line "agrees with the shot" (six-answers.md:10). (my reading) |
| Plants for every 4c-2 test without one; the verifier | lean-rules.md:14, :33; CLAUDE.md:54-55; card :58-59 | at 4d, once |
| PM-0005-7 and PM-0005-8 (schema half) | WP:168-170 (4b's ladder would have moved them to 4d) | Did not move: docs/REPO_MAP.md:99 names `packages/types/src/content-schema.test.mjs` as "change-set 4b-2's step 11; PM-0005-7's schema half". PM-0005-8 not checked here. |
| PM-0004-39 (far corner) | WP:247-248, WP:319 (4c's ladder could move it to 4d) | Did not move: built in 4c-2's step 6c (docs/STATUS.md:58; `crates/sim/tests/far_corner.rs` exists in the worktree but is uncommitted, `git status`: `?? crates/sim/tests/far_corner.rs`). |
| Open marks NOT for 4d | docs/STATUS.md:52 (PM-0004-60's nightly 10 million; PM-0004-20's 48-soldier run) | No change-set named; not 4d's. |

## 5. Pointers into today's code and content (worktree as it stands, HEAD 265c532d plus uncommitted far_corner.rs; one line each, my summary)

### content/
- content/movement/soldier.json:2 `ads_speed_multiplier` 0.55 (read, carried; no reader until 4d). :4 `body_height_m` 1.8; :29 `step_up_m` 0.55 (his "Steps and ledges keep their own rule"); :22 `snap_down_m` 0.2; :31 version 2. No slope-limit field yet.
- content/source/testlines-table.json:109-113 the ADS row (export `aim_down_sights.ads_speed_multiplier`, old game `T.adsMoveMult`, "walking speed while aiming"); :165-168 the snap row ("a drop he walks down instead of falling, plus the slope under his foot").
- content/source/testlines-export.json:177-186 the Export's `aim_down_sights` group: `ads_button` "hold", `sight_line` true, `ads_speed_multiplier` 0.55, `ads_camera` "pitch", `ads_flatten_floor_deg` 36, `ads_slide_reach_m` 9.8, `ads_dead_zone_scale` 0.45, `ads_camera_ease_per_s` 7. :41-45 `soldier.gun` "shotgun", `shots_aim_at` "point". :79, :98, :114 each gun's `spread_rest_ads_rad`. :407-413 `shot_geometry`: `gun_height_m` 1.36, hit cylinder 0.3 / 1.8, `level_shot_height_grace_m` 0.6, `aim_dead_zone_m` 0.3 with its note. :553 `T.adsMoveMult` 0.55. **No eye height and no slope limit in the saved Export** (grep "eye", "1.65", "slope": only `stair_slope` text at :373). Manifest: content/source/testlines-export.manifest.txt:1-5 (15,508 bytes, sha256 a9d47785...c4ab, his 30-step Export of 2026-11-26).
- content/camera/follow.json: :20 `look_follow_rate_per_s` 5 (his typed word, LOOK-FOLLOW); :22 `look_height_m` 1.2 (the sandbox's, "not your eye height": make-zip-4c2.py:173); :24-60 the five old presets; :61 `turn_deg` 64. No sights-camera keys yet.
- content/maps/test-scene.json: the roofs are four ramps, :106-118 `street_house_a_roof_north` (min y 2.6, max y 4.7, z -8 to -5.8), :121-133 its south half, :150-162 and :165-177 house B's (2.6 to 4.3 over 1.9 m); the yard ramps :278-290 `yard_ramp_gentle` (0 to 1 m over 4 m in x) and :307-319 `yard_ramp_steep` (0 to 1.5 m over 3 m). (my arithmetic from those min/max, rise over the whole span: 43.67, 41.82, 14.04 and 26.57 degrees, which matches the Advisor's sum in walk-results.md:11.) The readout counts "17 boxes · 6 ramps · 6 regions" (early-look.md:20).

### crates/
- crates/sim/src/rules.rs:33-36 `Rules::ads` ("aiming down the sights (the walk times its multiplier: 4d's, carried until then)"); :228 derived from walk times the multiplier; :389 its tuning row.
- crates/content/src/movement.rs:37 the field's range `Range::above(0.0, 1.0)`; :72 the member. crates/content/src/schema.rs:54 its schema text. crates/content/src/camera.rs:6 and :54 `look_height_m`; :84 `pub struct Camera` (no sights fields).
- crates/sim/src/aim.rs:9-11 `AimCm` (whole centimetres); :27 the aim reach constant; :31-33 `AimFrom`; :60-76 `aim_point` (the first shape a cursor ray meets within reach, else the ground).
- crates/sim/src/soldiers.rs:49 `aim_cm` on the soldier; crates/sim/src/world.rs:109 the command's `aim`, :341 the row takes it, :256-258 hashed.
- crates/sim/src/collision.rs:336 `floor_y`; :434 `cast_ray` (shape-only; rust-reviewer-read.md:697 puts the floor crossing in one function beside it).
- crates/sim/src/body.rs:29-33 the slope-head rule's two numbers; :258-263 `at_slope_head`; :287-300 the wall test (`walkable = top <= feet + rules.step_up + rules.step_allowance`); :842-851 `steepest_under_foot` (the grade under his foot circle). crates/sim/src/movement.rs:303 the snap down uses that grade. No slope limit or slide today: he walks any slope a tick's step allows (question-2026-11-28-before-4c.md:177).
- crates/client-endpoint/src/layout.rs:99-104 the soldier row's `flags` (bits 0 to 3 used, "the other four are 0") and `ready` ("0 until the change-set that brings the wait between a sprint and the sights writes it"); :144 `flags` at 36, :146 `ready` at 38. crates/client-endpoint/src/block.rs:85-87 `ROW_FLAG_BITS` and `own_flags` ("his sprint is locked; he holds an aim").
- crates/client-endpoint/src/endpoint.rs:25 uses `aim_point`; :96 and :270 the command's aim cast from the post's ray.
- crates/protocol/src/messages.rs:112-129 `Command` with `buttons: u16` ("the buttons enter with the systems that read them") and `aim`; :134-151 `AimPoint` and `AimPoint::NONE`. crates/room/src/lib.rs:38-42 "No aim yet" has one form.
- crates/sim-wasm/src/lib.rs:207 `Sim::input` (13 plain numbers, docs/STATUS.md:52).

### packages/
- packages/client/src/input/keyboard.ts:20 `BUTTON_NAMES` = W A S D Space Shift (no mouse button, no Q).
- packages/client/src/input/pointer.ts:3 "No mouse button is a game button yet: the first one comes with the sights."
- packages/client/src/app/boot.ts:117-120 the canvas's `contextmenu` is stopped ("the right button, which becomes a game button with the sights"); :156 and :220-235 the development aim line, from the stand-in's gun tip (this frame's blended pose) to the server's aim (`ownAim`), "the sights' own line comes with the sights (4d)"; :272 drawn each frame.
- packages/client/src/soldier/stand-in.ts:17-18 `GUN_TIP`; :21-35 `gunTip(pose, heightM, out)`.
- packages/client/src/soldier/rows.ts:25 own flag bits; :86 `ownPose`; :97-104 `ownAim` (the server's aim point from the block).
- packages/client/src/render/ray.ts:4 the cursor ray the endpoint casts.
- packages/client/src/camera/follow.ts:41 `FollowCamera`; :84-91 the look point (look-ahead, `look_height_m`); :100-113 the angle override. packages/client/src/camera/settings.ts:126 the "default" preset; packages/client/src/camera/panel.ts:94-101 the preset buttons.
- The camera's mouse turn is not built: make-zip-4c2.py:167-168 ("The mouse does not turn the camera yet. Two numbers of your Export wait for that and are not in the" / "game: camera_turn_rad_per_px {turn_px:g} and turn_follow_rate_per_s {turn_follow:g}.").
- tools: the Testlines check refuses an Export that would put 20.5 back (`CAMERA_HIS_WORD` in `testlines.mjs`, card :18-19; path not re-read here).

## 6. Contradictions, gaps and things not found

1. **SPRINT-DELAY-4 is unanswered.** WP:856 asks his letter "Before 4d"; docs/STATUS.md:27 lists it as still open. No answer in DA, docs/DECISIONS.md or the four scratch files (grep "SPRINT-DELAY"). His six-answers.md:16 (Shoot's weapon step cut in two) does not answer it. 4d's plan has to ask it (WP recommends (a)).
2. **MOVE-RULES rows 6 and 7 need his confirmation at 4d** (DA:203). Not yet asked.
3. **The aim line "agrees with the shot", but 4d has no shot.** six-answers.md:10 asks for it in 4d's plan; WP:371-372 and WP:752 (SIGHT-LINE-8E) put the sight line in change-set 8, and Shoot comes after 4d (walk-results.md:14). Pieces that exist: the Export's `sight_line` true and `shot_geometry` (gun height 1.36 m, :407-413), PM-0004-54 (ADR 0004:1175, "the point the player clicks is the point the server tests"), ADR 0004 part 13 (:424-433, one query set for cursor ray and shot). How the line is drawn every frame from the mouse while the aim reaches the server once a tick (make-zip-4c2.py:174-178, card :25) is the plan's question. "For every weapon": the game has no weapon today; the stand-in's gun bar tip is the only tip (stand-in.ts:17-35).
4. **"Aim close" is not explained in his words beyond the number.** walk-results.md:9 gives 0.3 m "from my sandbox export"; the zip calls it "your close-aim distance" (make-zip-4c2.py:178-179). That it is `shot_geometry.aim_dead_zone_m` (testlines-export.json:412) is my reading only; the Export's note there describes a shot rule ("keeps the aim the soldier had").
5. **Vision: what 4d builds is not said, and two sources point two ways.** walk-results.md:13 says "VISION, for 4d's plan"; VISION-RULE v2 item 5 (DA:676) says "No code for this rule, and it is not part of Slice 1 ... the sight check with Slice 2's bots, the hiding over the network in Slice 3". The eye height 1.65 m is "as in Testlines, tunable in dev settings" (walk-results.md:13), while DA:486 said the eye height "reaches the game through my Export"; the saved Export holds no eye height (section 5). "head or chest" (two points) differs from ADR 0004 part 13's "three [sample points] for a soldier" (ADR 0004:425). SIGHT-FLAG (a) (DA:586; docs/archive/STATUS_ARCHIVE.md:2271-2276) puts the "blocks sight" mark in Slice 2's plan. And the camera "decides what you can see" (walk-results.md:10) sits beside a rule that the character's sight decides (DA:659).
6. **Slopes: the old "build nothing that depends on roofs" rule is now overtaken.** reread-sheet.md:713-720 and DA:203 ("Build nothing that depends on roofs being walkable or not") are superseded by six-answers.md:13 ("Both house roofs stay walkable") and walk-results.md:11; the walk recording's route kept off the roofs (netcode-architect-read.md:355) and card :51 says 4d's `walk` adds a roof and the steeper piece. The slope limit is his typed number (45), not an Export value: NO-SOURCE (b) (DA:204) covers sandbox numbers "not from his Export"; whether a typed number follows the LOOK-FOLLOW pattern (docs/DECISIONS.md:14) is not said. The steeper yard piece changes content/maps/test-scene.json, which the frozen recording bundles copy (WP:295-297). Roof A at 43.67 degrees is 1.33 degrees under 45 (my arithmetic, section 5).
7. **The order after 4d is not in ROADMAP yet.** docs/ROADMAP.md:12-13 still read link simulator, then 5 Twelve ... 8 Shoot; walk-results.md:14 puts Shoot right after 4d "ahead of Twelve, Look and Lag", and six-answers.md:11 asks Shoot's first-half plan on top of 4d's. Where the link simulator (WP:34, :336-337, "merged before change-set 7") sits against Shoot is not said by him.
8. **WP's 4d is out of date in size, steps and reviewers.** WP:317 (1,210 / 2,200 / 2,750) predates the slope step, the aim line, aim close, vision and the steeper piece; 4a's report already expected 4d "near 2,900 against 2,750" (docs/archive/reports/2026-11-25-cs4a-recording.md:44). WP:795-798 names seven reviewers in rounds plus docs-keeper; CLAUDE.md:56-62 (lean rules) allows one pass by at most three, no docs pass.
9. **"4d's shots" in the 4c notes** (engine-architect-read.md:635, :747; netcode-architect-read.md:869; rust-reviewer-read.md:697) conflicts with WP (shots in change-set 8, now Shoot): read as "the shots that come after", not a 4d item (my reading).
10. **Ladder rungs that did not fire**: 4b's (schema writer to 4d, WP:168-170) and 4c's (far corner to 4d, WP:247-248). Evidence: docs/REPO_MAP.md:99; docs/STATUS.md:58. `crates/sim/tests/far_corner.rs` is uncommitted in this worktree (in flight), so PM-0004-39's evidence is not on the branch yet.
11. **The aiming camera.** SLICE-FEEL (DA:2665) "the camera reacts (the sights mode that change-set 4 already ports)"; WP:369-371; MOVE-RULES row 7. The Export's eight `aim_down_sights` values (testlines-export.json:177-186) include `ads_slide_reach_m` 9.8 and `ads_camera` "pitch", which WP:557-559 does not list (it lists three as "used by Walk"; WP:487 says "the aiming camera's four"). "Camera and aim come second, as one package" (walk-results.md:10) and his order "walking, then aiming with the camera, then shooting" (walk-results.md:14): whether the camera's mouse turn (make-zip-4c2.py:167-168) belongs to 4d is not said.
12. **Vaulting**: no rule to build; only "tell me" if 4d makes it harder (walk-results.md:12); the open question (automatic or a button) stands.
13. **Not found**: any text that names Q as decided (it rides MOVE-RULES row 6, recorded as a starting rule by DA:203 "all rows", to be confirmed at 4d); the 4d check list in Brave beyond WP:788-790; a home in DECISIONS for the walk results (the Rules Builder's, walk-results.md:19) — `docs/DECISIONS.md` has AIM-LINE and LOOK-FOLLOW only (:13-14).
14. **Scratch copies are outside git** (G/, `.gate/` is ignored): the six-answers, walk-results, early-look, lean-rules and take-main files can be lost with the container; their transcript ids and sha256 are in each file's line 3.

## Appendix A (belongs to 2.6): VISION-RULE version 2, DA:673-679 (the rest of the message, copied by sed; items 5 and 6 bear on 4d)
>    a. Save this message by script and enter it in docs/DECISIONS.md with the question it answers.
>    b. In docs/adr/README.md mark R2-INT-OQ1 and R4-LOS-OQ2 answered with a pointer to that entry. For R4-LOS-OQ1 and R4-LOS-OQ4 note what point 2f answers for sight and what stays open.
>    c. Rewrite no ADR text now. Add one follow-up line in STATUS for the next edit of ADR 0001 (part 9 (c) and its table Q14: hiding enemies by line of sight is now asked for, so R2-INT-OQ5's cost measurement at 48 players becomes due; part 9 (f): shots and their traces reach every player who can have them on screen, hidden shooter or not), of ADR 0004 part 13 and of ADR 0003's cutaway rule.
> 5. No code for this rule, and it is not part of Slice 1. It lands where the plans already put it: the sight check with Slice 2's bots, the hiding over the network in Slice 3. I try the cone in Testlines first, and its values reach the game only through my Export, as before.
> 6. One question, answered in two lines when your current step is done: should anything in part 4b (the map kind, the collision world) already carry a "blocks sight" flag per object, as ADR 0004 part 13 describes, so that this rule needs no rework later? Do not build it without my word.
> 7. The second guard fix (#73) and the CI Builder's #74 are on main (3b949c1a9f9c99d6d54570a0f2805c3d65661d8b). When your current step is done, bring your chat's main folder up to main by a fast-forward, as your rules allow, so the new guard loads.
> 8. Rule unchanged: git and gh always start their own command, with no other program in front of them.

## Appendix B (belongs to section 5): pointers into the design docs and the decision drafts (one line each, my summary)
- docs/VISION_V2.md:87-93, section 6 item 2, "A true 3D simulation": "floors and building interiors, ledges, and line of sight across heights" (:91) and "aiming at height" (:93). Section 6 names no sights, no aim line, no slopes, no vaulting.
- docs/LOOP_V2.md:162-163 `[OPEN]` (technical) aiming at height ("With ledges, aiming must ray-cast into the world, with gentle aim help onto bodies"); :180 the greybox map change-set "plus aiming at height if ledges are walkable". LOOP_V2 has no line on sights, slopes or vaulting (grep: "climbs" at :53 is about tech).
- docs/DESIGN_NOTES.md:18 "aim and positioning decide the actual gunfight" (the only aim line; nothing on sights, slopes, vaulting).
- docs/LOOK_V2.md: nothing on sights, aim or vision (grep aim, sight, reticle, crosshair, cursor, cone, fog). Roofs: :21 and :31 (roof styles), :37 ("ruined buildings you can enter, collapsed roofs, planks up to upper floors"), :41 (`[DEFAULT]` "Roofs fade when the player is inside, because the camera looks down from above.").
- docs/adr/0001-multiplayer-netcode.md:220-271 part 5 (the command with its quantised world aim point, press counters, the aim point's rules); :310 the snapshot's states "crouch, sprint, aiming down sights, reloading, carrying a cache" (bears on W1); :403-404 part 9 (c), the visibility pass hides by line of sight only if the game rule asks (now asked: VISION-RULE); :1955 R2-INT-OQ5 (cost measurement when sight hiding is asked).
- docs/adr/0003-rendering.md:252-259 the roof fade and the camera-player cutaway (GW17), and that what a player may see is R2-INT-OQ1.
- docs/adr/0004-simulation-core.md:415 floors as layers ("a surface is walkable only if the" ...); :424-437 part 13 "Sight and aim at height" (eye point from stance data, three sample points for a soldier, per-collider flags for movement, shots and sight; the cursor ray and the shot on the same world and query); :1006 S12; :1172 PM-0004-51 (one sight query, 20,000 eye-target pairs against legacy `hasLOS`); :1173 PM-0004-52; :1174 PM-0004-53; :1175 PM-0004-54 (the clicked point is the tested point). ADR 0004 part 10 (:362-386) is the movement on parry3d; no slope limit or slide is named in ADRs 0001-0005 (grep "slope": only ADR 0004 :434 and :699, and ADR 0001/0002's "memory slope").
- docs/adr/0005-content-abilities-assets.md: PM-0005-7, -8, -10, -14 rows at :2303, :2304, :2306, :2310 (section 4). No sights or sight lines found there.

## Appendix C (belongs to sections 3 and 5): the Walk designs that predate the cut (they say "sights", "ADS", "aiming", not "4d"; one line each, my summary)
- .checkpoints/cs4-walk/rules-cs4.md:14 and :16 (the old game's sprint and speed rules with aiming, legacy :2770, :2774); :43 D9 ("aiming ends it from change-set 4"); :49-59 aiming down sights by change-set (input, rule, fields, camera "its four numbers", "What lands in change-set 8: ... the sight line (it needs a gun)"); :60-73 the sprint-to-fire delay; :78 "Aiming and sprinting read held buttons, not presses."
- .checkpoints/cs4-walk/game-designer-cs4.md:16 F5 (old game: right mouse only, hold by default, click-to-toggle a pause-menu setting; Q not an aim key); :17 F6 (aim in the air, Space jumps while aiming, aiming ends a sprint the same frame, stamina refills); :18 F7 (the old sights camera's hard-coded numbers: ease 7/s, pitch cap 28.5, dead zone x 0.45, field of view eased toward T.fovADS); :19 F8 (spread at sights, change-set 8); :27 F16 (sandbox: Q or the right button, held or toggled; not while a grenade is in hand); :28 F17 (sandbox: only the gun waits after a sprint); :56 M2 (aiming cleared by pause, shop, focus loss, vehicle entry, reset); :90 D14 (the sights camera "Flatten"); :99-121 the ADS table by change-set, with :108 "netcode bit 2, engine bit 4: one layout to settle" and :109 the camera's five sights numbers; :145 N1 (LOOP_V2 aiming at height).
- .checkpoints/cs4-walk/netcode-architect-cs4.md:181 (the movement recording was to hold "walking while aiming down sights, the sprint-to-sights wait"); :311 and :355 (the right button = button 6 in `held`); :371, :377 (a `recovery` u16 for the sprint-to-sights wait), :415, :490 (W1 as flag bit 2); :463-475 its sights design and line counts (it makes aiming wait after a sprint: WP's option (b)); :497; :574 (Walk's second part: SLICE-FEEL, PM-0004-28 and PM-0003-42).
- .checkpoints/cs4-walk/engine-architect-cs4.md:27 N13 (the aiming pose's muzzle at (-0.12, 1.17, 1.40) "shots leave from there", from the Art brief); :193 the `ads_multiplier` row; :226-228 homes of the numbers; :344-345 `aiming` in the state; :513-514 the soldier row (pitch "from the aim point and the eye height"; flags bit 4 aiming down sights); :579, :597 (W1 = `flags` bit 4), :600 (W4 = `ready`); :667-673 the panel's sights-camera slider "matters once ADS exists"; :694 the right button "as bit 6 once ADS is built"; :699 readout rows with the aiming flag; :798-805 and :898 its own two-part cut where sights were "4b" (about 290 lines); :954-956 ADS-DELAY.
- .checkpoints/cs4-walk/testlines-cs4.md:96-100 the Export's sights rows and their homes (`ads_button` "the page's input setting", 4; `ads_camera` and the four camera numbers "the camera's data", 4; `sight_line` "the line from the gun to where the shot stops", "the page (it needs a gun)", 8); :106 the per-gun sprint-to-fire delays; :137-138 the two sandbox differences (the sight line "ends where the shot would stop"; the Flatten camera); :164-165 TUNE-HOME (b): "the aiming camera's numbers" change home to the game.
- .checkpoints/cs4-walk/rust-reviewer-cs4.md:100, :126 (speed = moveSpeed x (ADS ? 0.55 : sprint ? ... : 1); "ADS cannot sprint, so ADS wins").
- .checkpoints/cs4-walk/advisor-cs4-plan.md:20 (F1: proofs that sat in 4d), :28 (F11: 4d's reviewers), :32 and :39 (its ADS-DELAY ruling, then withdrawn: SPRINT-DELAY-4 is his).
- Today's code has no eye height anywhere (grep "eye" in crates/*/src and packages: only test locals named `eye` in crates/sim/src/aim.rs:204-347 and the camera's `look_height_m` text in crates/content/src/schema.rs:91), and no soldier `pitch` field in crates/client-endpoint/src/block.rs or layout.rs (grep "pitch": none), though engine-architect-cs4.md:513 planned one.

## Appendix D (belongs to sections 1 to 3): the passages copied whole by sed, so the builder need not open them
- BP:856-860 (his queued words landing in change-set 4: the GP5 sliders with the aim-down-sights camera mode):
- They land in **change-set 4**, the first playable build.
- Ported from GP5: the live sliders (boom, height, field of view, the pitch override, the aim-down-sights camera mode)
  and the five presets (Classic, Tactical, Iso, Iso+, Foxhole), on the backquote key as in legacy.
- Ported from CD5: the framing values the camera starts from (height 40, boom 56.6, field of view 15, yaw 45 degrees),
  the screen dead zone and the smoothing rates. CD5 records six keys that nothing reads; they are not ported.
- WP:343-355 (section 9: the marks the build plan places at Walk, by part):
| Part | Marks |
|---|---|
| 4a | The foundation's recording lines (build plan lines 470, 473) natively, in Node and in Chromium; PM-0004-17, -18, -19 and -21 on today's state; PM-0004-21's hash report and word-size vector |
| 4b | ADR 0005's foundation line (line 461); the content rules CD-1 to CD-5 shown on movement and the map; **the reader's proofs: content items 1 and 2 (lines 503-504) with PM-0005-1 to -8**; PM-0004-11 (the time unit); PM-0004-32 (the collision tree byte for byte); PM-0004-33 (our own size, before and after the library and content); PM-0002-29 (the file's weight); 3A-FMA-CHECK; PM-0004-23's "a build check fails on a std transcendental call" for every linked crate |
| 4c | **On the movement recording, before 4c merges** (his condition a): ADR 0001's replay line (line 485), the recordings of line 484, PM-0004-19 (line 494), -17, -20, -21 (three of three, on movement fields), -24, and -28 (the paced replay in the real Worker: the automated run here, his 60 Hz and 144 Hz screens in his check). On the movement itself: PM-0004-6, -15, -22 (run again: the two new routines), -30, -35, -39, -54, -59, -60; START-RULES' two rules. On the path and the page: PM-0002-14 (the aim in the post), PM-0002-26's smoothness (the blend's own test; a reading on his displays), PM-0002-34's walking steps (his checklist, with the tab hidden for 1 and for 6 minutes); 3B-ONE-PER-TICK; lane 2's rows of section 12 |
| 4d | The recording made anew with sights, with PM-0004-19 and -21 again (line 484); PM-0005-10 and PM-0002-31 (development reload); PM-0005-14 (the import's report); PM-0003-42 with OQ-0003-10's readings for his pick; PM-0004-25 (a reading that cannot fail) |
| Lane 2, after 4c merges (Part 15.2) | the two size comparisons (PM-0004-33's comparison builds; PM-0005-16's size half) |
| Not run, by his word | PM-0004-34, the comparison against a library's character controller: his COMPARE (b), "runs only if our own movement misses its marks" |
Three readings of a mark that the plan states (DEPART-4): PM-0004-15 by our own seeded generator instead of the tool
the row names; PM-0004-17's two matches differ in their public test seed and in their input stream (netcode-architect's
test), and until change-set 8 only the input stream makes them behave differently, because nothing draws a random
number before then; PM-0004-59's planted defect as the old game's order of the two sums, because the formula alone
is within the mark's 1 mm of the exact arc and cannot fail it.
- WP:373-381 (the sprint-to-fire delay, as the plan has it):
- **The sprint-to-fire delay.** His words (SLICE-FEEL): "Coming out of a sprint, firing and aiming down sights each
  wait a short delay, set per gun." What his sandbox does: only the gun waits. Aiming itself starts at once (the
  slow walk, the camera, the spread's resting value); the gun swings up over its own delay and the first shot waits
  for it; a click during the wait is kept and fires then. Walk has no gun, so by the sandbox's rule nothing waits
  in Walk; a wait on aiming itself in 4d (netcode-architect's design, on one stand-in value) would make Walk feel
  different from Testlines, against "the real game must not feel different from it". His words and his sandbox
  point two ways here, so question SPRINT-DELAY-4 asks him. Either way the simulation keeps the time since the
  sprint ended from 4c on (hashed), and the block carries `ready` (W4), filled as "gun up" until change-set 8, so
  lane 2's layout does not move again.
- WP:661-672 (SPRINT-DELAY-4, the question still open for him):
9. **SPRINT-DELAY-4: after a sprint, what waits?** It matters because SLICE-FEEL says "firing and aiming down sights
   each wait a short delay, set per gun", while his Testlines holds back only the gun (aiming slows him and moves
   the camera at once; the gun swings up over its delay and fires only then), and Walk has no gun. Needed before
   4d.
   - (a) As Testlines: aiming starts at once; only the gun waits (its swing up and its first shot, each gun's own
     delay), all of it in change-set 8. Nothing waits in Walk.
   - (b) Aiming waits too, from Walk on: after a sprint the slow walk and the camera start only after one stand-in
     delay (one gun's value from his Export), replaced by each gun's own in change-set 8. Walk then differs from
     Testlines, and the rule must also say that holding the aim button ends the sprint at once.
   - (c) As (a) in Walk; from change-set 8 aiming also waits each gun's delay (his words taken to the letter,
     beyond what Testlines does).
   - Recommended: **(a)**: it is what he has played, and a per-gun value keeps one home.
- WP:647-660 (TUNE-HOME, the question; it decides where 4d's new numbers live):
8. **TUNE-HOME: where does he tune once Walk exists?** His point 8g: one home per value. It matters because his
   Export block says "Values go one way, from this Export into the game, and from nowhere else": option (a) keeps
   that rule whole; **a yes to (b) or (c) changes it for the values they move**, which from then on are tuned in
   the game and no longer come from an Export. Needed before 4c.
   - (a) The sandbox stays the home of every value; the game's camera panel is for trying only, and what he finds
     there he sets in the sandbox and exports.
   - (b) One home per group: movement, jump, stamina, pushing and the aiming rule stay in the sandbox (he exports,
     the tool rewrites the content, the check holds them equal); the camera's values start from his Export once
     and then live in the game's camera file, tuned in the panel on the real picture, "copy values" pasted in the
     chat (the build plan's Part 5).
   - (c) Everything moves to the game at Walk.
   - Recommended: **(b)**: the camera is judged on the real picture, and his queued words name the panel as its
     tool. With it the game's camera starts from his Export's values (his Experimental profile), and the five old
     presets are ported at the old numbers, as Part 5 says.
- His answers NO-SOURCE (b) and TUNE-HOME (b), 28 November, 12:10 Amsterdam (DA:204-206; his words):
> 2. NO-SOURCE: (b). The game starts from my sandbox's numbers, each marked "not from his Export". I may make them sliders in Testlines later, and a later Export then replaces them the same way.
> 3. RESUME-FLASH: (b).
> 4. TUNE-HOME: (b).
