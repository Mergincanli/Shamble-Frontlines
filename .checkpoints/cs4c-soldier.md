# Checkpoint: cs4c-soldier (short card by his LEAN RULES: one file, at most 60 lines; 2026-11-29 18:53 Amsterdam)
- **Goal:** change-set 4c, "The first soldier": 4c-1 (the scene) is closed; 4c-2 (the soldier, steps 1 to 7) is built.
  Worktree `/home/user/Shamble-Frontlines/.gate/cs4b-2`, local `cs/4c-soldier`, counted against 946fef73; push to
  `origin cs/4c-soldier:claude/ecstatic-wozniak-5cbdzs`. Main (9ac49506) comes in after this commit.
- **Last code commit:** this one, step 4's input and HUD, on febde260 (4b, CI green: gate 46289662900, toolchain
  46289662934). The long card: 34d5781e.
- **Rules:** CLAUDE.md as main has it once main is in (read whole); his messages of 28 and 29 November (`cs4-walk/`,
  `.gate/mustafa-2026-11-29-*.md`); one git per shell call, full paths, his words by script; board add-on active.
## Done
- **4c-1, the scene:** final head 946fef73a07550840d55e12f45932451b2dccd5c. Merged as #80 at 1c0ee410 on his go after
  his Brave check (WebGPU in Brave and Firefox, 0 errors; his screen runs 180 frames a second).
- **4c-2 steps 1 to 3** (CI green): the movement 5ef65ea4; the command path 5a3a9594 to fab82c5d; the snapshot's soldier
  5df3d3e8, the block fbd348f3, the timing f06b7ab1 and 0f8ec67f (its smoothness reading rests on an ASSUMED lateness).
## His walk results (29 November 17:27), kept here by his item 9 and never recorded in DECISIONS.md by this chat
- **AIM CLOSE (4d):** "0.3 m, from my sandbox export. Keep it tunable." **VISION (4d's plan):** "An enemy counts as seen
  when its head or chest is visible." "Eye height 1.65 m, as in Testlines, tunable in dev settings."
- **EARLY LOOK:** "Movement must feel right first. Camera and aim come second, as one package: the camera decides what
  you can see, and so what you can shoot." Its Brave list starts with the movement and names where he sees each number
  of his Export in the game (the list's other lines: under Left).
- **SLOPES (row 9's open half, decided):** "Walkable slopes up to about 45° to start; steeper means sliding off." One
  tunable number; not built in 4c-2 unless small. His Advisor's sums hold: roofs 43.67 and 41.82 degrees, ramps 14.04
  and 26.57. Reported 18:32 (cost, where, the scene); his answer is open.
- **VAULT AND CLIMB:** told 18:32: nothing in 4c or 4d makes it harder. **AFTER 4d: Shoot:** confirm or correct his
  Advisor's reading (a, b, c) in five lines with the early look. **RULES BUILDER:** its folder under `crates/sim/src/`
  and its `pub mod` line are never mine; at Shoot, where a soldier comes back sits behind one function.
## Next: step 4, the page. Plan delta P1 to P10 and Q1 to Q6 APPROVED by the advisor agent (29 November, in no file)
- **4c-2 step 4b, the picture (febde260, CI green):** `camera/follow.ts`, `soldier/rows.ts`, `render/soldiers.ts`,
  `render/ray.ts`, `readMovement`, `input/move.ts` with the shared list of pairs: he walks. The match's picture begins
  with the first frame his soldier is in. The smoothness test also runs at his 180 frames a second: 4.83 % of 5 %.
- **4c-2 step 4a, the camera kind (69b70290, CI green):** `shamble-camera` 1; `content/camera/follow.json` from his
  Export by `testlines.mjs write-camera`: 20 of his values (`turn_follow_rate_per_s` left out) and `look_height_m` 1.2
  from his sandbox (`git show be608cad:src/camera.ts`, line 81; never his 1.65 m eye height).
- **4c-2 step 4, the input and the HUD (this commit, 4c and 4d as one):** `input/pointer.ts`; boot posts the cursor's
  ray; the readout's soldier rows through the link's `newestView`; the development aim line; `hud/stamina.ts`; the key
  diagram dark from the hide until a tick after the return (`DarkGate`: his RESUME-FLASH (b)); the tools' styles in
  `overlay/dev.css` (the production scan reads styles too); soldier.spec.ts. Render counts on the development page: 13
  draw calls, 147 triangles, 163 lines (the aim line is 1 of each count but triangles). **The per-frame allocation limit
  moved 130 to 322** (+ 8 a buffer), attributed to the ray's six numbers (192 at most; readings 247 to 293, 118 before;
  above it comes back to the advisor agent, never a second raise; CI's reading goes here). **Count:** 21,623 (the 18,700
  stop line passed at 4a: he is told).
- **Left:** step 5, the camera panel (backquote; sliders from the generated schema through `numberLimits` in
  `@shamble/types`; the five old presets as a list in the camera kind, by script from docs/legacy-tuning.json; "copy
  values" by one browser-safe copy of the canonical rule), then the early look's zip. **T2-16 (10,000 frames) is OPEN
  until step 7**, whole, once CI's Chromium limit is raised. **6b:** the camera from the page's own bundle. Early look's
  Brave list: the movement first, each Export number; the first picture is his soldier, no cut; 180 frames a second,
  watch for stutter; no mouse turn; the look-ahead held between 4.5 and 4.9 m. STATUS lines at the close: the ray's 30
  KB a second at 180 frames (one six-float array as the way to none); Firefox's -1.00 ms delivery.
**Carried:** 4d: pitch joins the aim's use. Change-set 5: a remote client takes `stamina_full` from its world's content.
  Step 6: `walk` holds a shape hit, a floor point, a point held to the box, a half centimetre, a miss. **The close**
  (one pass, at most three): engine-architect C1, C5, C6, P2 to P7; netcode-architect C2 to C4, step 2's departures;
  rust-reviewer GROUND. SOURCE-GO first; libm vectors check before every push; his item 12 a (`pm-wording-4c2.md` at
  34d5781e); REPO_MAP's six-number line; PM-0002-14 "half"; STATUS lines (PM-0004-20, -60, ridge flag, EASED (a), spawn,
  rays refused).
- **Tests without a plant yet (4d adds them):** steps 1 to 3's (their list: this card at 0f8ec67f), every test of step
  4, the allocation spec's two limits (766 a block, 322 a frame).
## Open questions for Mustafa
- SLOPE-WHERE and SLOPE-SCENE, asked 18:32 (the 45 degree limit: recommended in 4d; one steeper piece in the test scene:
  recommended yes). **His word of 18:50 (scratch `.gate/mustafa-2026-11-29-take-main.md`):** #80 is merged at 1c0ee410;
  main is 9ac49506; take main in once after this step, in the worktree; read CLAUDE.md whole; the gate, CI green, two
  lines to him.
