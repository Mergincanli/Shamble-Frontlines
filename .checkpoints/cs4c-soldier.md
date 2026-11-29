# Checkpoint: cs4c-soldier (short card by his LEAN RULES: one file, at most 60 lines; 2026-11-29 18:02 Amsterdam)
- **Goal:** change-set 4c, "The first soldier": 4c-1 (the scene) is closed; 4c-2 (the soldier, steps 1 to 7) is built.
  Worktree `/home/user/Shamble-Frontlines/.gate/cs4b-2`, local `cs/4c-soldier`, counted against 946fef73; push to
  `origin cs/4c-soldier:claude/ecstatic-wozniak-5cbdzs`. **Main is NOT taken in** until he says #80 is merged.
- **Last code commit:** this one, step 4a (the camera kind), on 852d4fcc. Before it 0f8ec67f, CI green (gate
  46283407732, toolchain 46283407757; allocation 118 bytes a frame, 649 a block against 766). The long card: 34d5781e.
- **Rules:** his LEAN RULES, answers 13 to 16 and walk results of 29 November (`.gate/mustafa-2026-11-29-*.md`), his
  message of 28 November (`cs4-walk/`); one git per shell call, full paths, his words by script; board add-on active.
## Done
- **4c-1, the scene:** final head 946fef73a07550840d55e12f45932451b2dccd5c (CI green, advisor agent APPROVE). He checks
  it in Brave; his Advisor opens #80 at that head; a change of the street's grey comes into the soldier's pull request.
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
- **Commits left:** 4b the picture (readMovement, stand-in, rows, follow camera, cursorRay, cameraYaw, plainLines;
  drafts of follow.ts and rows.ts with tests in the scratchpad's `s4b/`, outside git); 4c the input (move.ts,
  pointer.ts, the aim line, T2-16, the blur test); 4d the HUD (stamina bar, readout rows, RESUME-FLASH (b), 3B-CSS-PROD,
  renders). Step 5: the panel, then the zip.
- **4c-2 step 4a, the camera kind (this commit):** `shamble-camera` 1 in the loader (zero or more per bundle, each
  checked whole); `content/camera/follow.json` written once by `testlines.mjs write-camera` from his Export's bytes: 20
  of his values by name (`turn_follow_rate_per_s` left out: no reader without the mouse turn) and `look_height_m` 1.2
  from his sandbox (`git show be608cad:src/camera.ts`, line 81; "not from his Export"; never his 1.65 m eye height); the
  schema, the generated `Camera`, the page's `readCamera`, one shared list of cases for both readers. The players' Wasm
  grew 325,275 to 330,438 bytes. Pins moved by the bundle's new first file only: content.spec's three positions,
  skeleton.spec's file list. No recording re-made. **Count:** 19,218, past the 18,700 stop line (two lines to him in the
  next report; build on).
- **A bundle with no camera:** the page says so in fixed words (`NO_CAMERA`); `test_bundle()` and the frozen first-loop
  content hold none. **6b:** the paced replay takes the camera from the page's own bundle. The page copies no range.
- **Conditions:** 4b's follow camera: each of the 21 fields changes the pose on the test table; at his values 42.48 m,
  35.22 and 30.73 degrees, and which fields do not act (back range always; base, gain, forward range outside a push of
  0.126 to 0.172); the ranges' corners give a finite pose. P4 dark from the hide until the first block of a tick after
  the return. P6 all 48 rows by the occupied bit, slot `id >>> 16`, no gun tilt, a new generation places. P7 one shared
  list of pairs for `clamp_move` and its twin; W = -127 at yaw 0, the diagonal (89, 89); eight directions at every
  quarter degree; the ray's direction of length 1. P8 renders name their backend; each rise in the render counts named;
  allocation at today's limits; no recording re-made.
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
