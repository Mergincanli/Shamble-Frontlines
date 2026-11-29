# Checkpoint: cs4c-soldier (short card by his LEAN RULES: one file, at most 60 lines; 2026-11-29 18:28 Amsterdam)
- **Goal:** change-set 4c, "The first soldier": 4c-1 (the scene) is closed; 4c-2 (the soldier, steps 1 to 7) is built.
  Worktree `/home/user/Shamble-Frontlines/.gate/cs4b-2`, local `cs/4c-soldier`, counted against 946fef73; push to
  `origin cs/4c-soldier:claude/ecstatic-wozniak-5cbdzs`. **Main is NOT taken in** until he says #80 is merged.
- **Last code commit:** this one, step 4b (the picture; he walks), on 69b70290 (4a, CI green: gate 46287360431,
  toolchain 46287360387). The long card: 34d5781e.
- **Rules:** his LEAN RULES, answers 13 to 16 and walk results of 29 November (`.gate/mustafa-2026-11-29-*.md`), his
  message of 28 November (`cs4-walk/`); one git per shell call, full paths, his words by script; board add-on active.
## Done
- **4c-1, the scene:** final head 946fef73a07550840d55e12f45932451b2dccd5c. **His Brave check of it (29 November, about
  18:05):** Brave and Firefox on WebGPU, 17 boxes, 6 ramps, 6 patches, 0 errors, every press echoed; his screen runs 180
  frames a second; Firefox shows a delivery of -1.00 ms (its coarser clock: one STATUS line). No word from him yet on
  the street's grey or his go.
- **4c-2 steps 1 to 3** (CI green): the movement 5ef65ea4; the command path 5a3a9594 to fab82c5d; the snapshot's soldier
  5df3d3e8, the block fbd348f3, the timing f06b7ab1 and 0f8ec67f (its smoothness reading rests on an ASSUMED lateness;
  its worst-value form asks no less of each frame). Rulings C1 to C6 and the 766 limit: the advisor agent.
## His walk results (29 November 17:27), kept here by his item 9 and never recorded in DECISIONS.md by this chat
- **AIM CLOSE (4d):** "0.3 m, from my sandbox export. Keep it tunable." **VISION (4d's plan):** "An enemy counts as seen
  when its head or chest is visible." "Eye height 1.65 m, as in Testlines, tunable in dev settings."
- **EARLY LOOK:** "Movement must feel right first. Camera and aim come second, as one package: the camera decides what
  you can see, and so what you can shoot." Its Brave list starts with the movement and names where he sees each number
  of his Export in the game; also the two not in the game (mouse turn 0.006 per pixel, turn follow rate 14), the one not
  from his Export (look height 1.2 m), and that at his values the look-ahead is held between 4.5 and 4.9 m.
- **SLOPES (row 9's open half, decided):** "Walkable slopes up to about 45° to start; steeper means sliding off." One
  tunable number; not built in 4c-2 unless small. Next report: three lines (cost, where it fits, what the scene does)
  and a recommendation. His Advisor's sums hold: roofs 43.67 and 41.82 degrees, ramps 14.04 and 26.57.
- **VAULT AND CLIMB:** tell him if 4c or 4d makes it harder. **AFTER 4d: Shoot:** confirm or correct his Advisor's
  reading (a, b, c) in five lines with the early look. **RULES BUILDER:** its folder under `crates/sim/src/` and its
  `pub mod` line are never mine; at Shoot, where a soldier comes back sits behind one function.
## Next: step 4, the page. Plan delta P1 to P10 and Q1 to Q6 APPROVED by the advisor agent (29 November, in no file)
- **4c-2 step 4b, the picture (this commit):** `camera/follow.ts` (his sandbox's camera, numbers only),
  `soldier/rows.ts`, `render/soldiers.ts` (the stand-in; three stays in render/), `render/ray.ts`, `readMovement` (the
  figure is `body_height_m` tall), `input/move.ts` with the shared list of pairs, and boot posts the keys' move: **he
  walks**. The overview camera is gone; the match's picture begins with the first frame his soldier is in (no cut from
  elsewhere). Render counts fell with their cause: 32 draw calls, 267 triangles, 32 geometries to 12, 147, 12.
  Allocation 118 bytes a frame, 688 a block (766). The smoothness test also runs at his 180 frames a second: 4.83 % of 5
  %. **Count:** 20,844 (the 18,700 stop line passed at 4a: two lines to him).
- **4c-2 step 4a, the camera kind (69b70290):** `shamble-camera` 1; `content/camera/follow.json` written once by
  `testlines.mjs write-camera` from his Export: 20 of his values by name (`turn_follow_rate_per_s` left out) and
  `look_height_m` 1.2 from his sandbox (`git show be608cad:src/camera.ts`, line 81; "not from his Export"; never his
  1.65 m eye height). The players' Wasm 325,275 to 330,438 bytes.
- **Left of step 4:** 4c the input (pointer.ts drafted in the scratchpad's `s4c/`, the cursor's ray, the owner's aim,
  the aim line, a short spec of its own name: mouse moving, the aim follows, W let go on blur); 4d the HUD (stamina bar,
  readout rows, RESUME-FLASH (b), 3B-CSS-PROD, renders). **T2-16 (10,000 frames) is OPEN until step 7**, whole, once
  CI's Chromium limit is raised (the advisor agent, 29 November); step 7 is not done without it. Step 5: the panel, then
  the zip. **6b:** the paced replay takes the camera from the page's own bundle.
- **Conditions left:** P4 dark from the hide until the first block of a tick after the return. P8 renders name their
  backend; allocation at today's limits; no recording re-made. The short spec fits CI's minutes at about 8 frames a
  second. Early look's Brave list: the movement first, each Export number and where he sees it; the first picture is his
  soldier with no cut; his 180 frames a second, watch for stutter; the mouse does not turn the camera.
**Carried:** 4d: pitch joins the aim's use. Change-set 5: a remote client takes `stamina_full` from its world's content.
  Early look: stutter at his screen's refresh rate. Step 6: `walk` holds a shape hit, a floor point, a point held to the
  box, a half centimetre, a miss. **The close** (LEAN 2 to 4): engine-architect C1, C5, C6, P2 to P7; netcode-architect
  C2 to C4, step 2's departures; rust-reviewer GROUND. SOURCE-GO first; libm vectors check before every push; his item
  12 a (`pm-wording-4c2.md` at 34d5781e); REPO_MAP's six-number line; PM-0002-14 "half"; STATUS lines (PM-0004-20,
  PM-0004-60, ridge flag, EASED (a), spawn, rays refused).
- **Tests without a plant yet (4d adds them):** step 1's, steps 2 and 3's (their list: this card at 0f8ec67f), the
  allocation spec's 766, step 4's as they land (4a: every camera test).
## Open questions for Mustafa
- None open. **Waiting on him:** the scene's Brave check and go; his word that #80 is merged before main is taken in.
