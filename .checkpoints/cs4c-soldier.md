# Checkpoint: cs4c-soldier (the handoff card, at most 60 lines; 2026-11-29 21:35 Amsterdam)
- **Goal:** change-set 4c, "The first soldier". 4c-1 (the scene) is merged; 4c-2 (the soldier, steps 1 to 7, one pull
  request, the early look inside) is being built. Worktree `/home/user/Shamble-Frontlines/.gate/cs4b-2`, local
  `cs/4c-soldier`, counted against 946fef73; push `origin cs/4c-soldier:claude/ecstatic-wozniak-5cbdzs`.
- **Last code commit:** this one, the early look's fixes from his Brave check (plan F1 to F4 approved by the advisor
  agent), on 5eb83c76 (step 5; CI green, that head APPROVED). Main 9ac49506 came in once at 74295a81.
- **Rules:** CLAUDE.md and `.claude/CHECKPOINTS.md` as main has them; his messages of 28 and 29 November; one git per
  shell call, full paths, his words by script; board add-on active.
## Done (CI green on each)
- **4c-1, the scene:** merged as #80 at 1c0ee410 on his go after his Brave check.
- **4c-2 steps 1 to 3:** the movement 5ef65ea4; the command path 5a3a9594 to fab82c5d; the snapshot's soldier 5df3d3e8,
  the block fbd348f3, the timing f06b7ab1 and 0f8ec67f (smoothness on an ASSUMED lateness).
- **Step 4, the page:** the camera kind 69b70290; the picture febde260; the input and the HUD c4b9f75b. The per-frame
  allocation limit is 322 + 8 a buffer (the ray's six numbers); CI read 283, 316 and 296 at c4b9f75b, 74295a81 and
  5eb83c76: a reading above the limit goes to the advisor agent with its cause, never a second raise.
- **Step 5, the camera panel (5eb83c76; S1 to S7 and D1 to D5 approved by the advisor agent):** presets in the camera
  kind (the old game's five by `testlines.mjs write-camera-presets`; a preset gives the old numbers, not exactly the old
  picture: the old look-ahead rested at 5.5 m, his Export's at 4.5 m); `numberLimits` in `@shamble/types`;
  `camera/canonical-text.mjs`; `camera/settings.ts`, `camera/panel.ts` (development only; backquote). **CI's Chromium
  run is at 4.5 of its 5 minutes (30 s left): no browser test is added before the limit is raised** (Tuesday 1 December,
  20:00).
- **His Brave check of the early look (21:16; scratch `.gate/mustafa-2026-11-29-early-look.md`):** WebGPU, 180 frames a
  second, 0 errors, 201 of 201 presses; he walked a roof (the one piece no probe here had seen). Built from it in this
  commit: a "default" button (the file's own four preset numbers; Reset stays all 21); the development aim line starts
  at the gun bar's tip (`soldier/stand-in.ts`, read by the picture and the app; no line while he is down); DECISIONS.md
  AIM-LINE (the sights' line from the gun's tip for every weapon, only with the sights up: 4d). **The aim line trails
  the mouse:** our reading, not measured at 180: its far end is the server's aim, 30 a second and one to three ticks
  late. For 4d's plan (engine-architect, netcode-architect): the sights' line drawn every frame from the mouse's own
  ray, the server's aim a small mark.
- **Count:** 23,161 (the 18,700 stop line passed at 4a: he was told). By his SIZE-4C (b) nothing after the early look
  starts without his word.
## His walk results (29 November 17:27), kept here by his item 9 and never recorded in DECISIONS.md by this chat
- **AIM CLOSE (4d):** "0.3 m, from my sandbox export. Keep it tunable." **VISION (4d's plan):** "An enemy counts as seen
  when its head or chest is visible." "Eye height 1.65 m, as in Testlines, tunable in dev settings."
- **EARLY LOOK:** "Movement must feel right first. Camera and aim come second, as one package: the camera decides what
  you can see, and so what you can shoot." Its Brave list starts with the movement and names where he sees each number
  of his Export in the game.
- **SLOPES (row 9's open half, decided):** "Walkable slopes up to about 45° to start; steeper means sliding off." One
  tunable number; not built in 4c-2 unless small. His Advisor's sums hold.
- **VAULT AND CLIMB:** nothing in 4c or 4d makes it harder (told). **AFTER 4d, Shoot:** five lines sent with the early
  look. **RULES BUILDER:** its folder under `crates/sim/src/` and its `pub mod` line are never mine; at Shoot, where a
  soldier comes back sits behind one function.
## Left
- **The early look is with him:** the zip of 5eb83c76 (20:30) and five lines on Shoot; a second zip of this commit
  follows its green CI (scratch `.gate/early-look/make-zip-4c2.py`, not in git). For Shoot's plan: the weapon's step in
  two parts (what its owner can predict; the authority's); Shoot adds block sections before Twelve's layout test. STOP
  for his word: steps 6, 6b, 6c and 7 wait (about 1,470 planned lines). **T2-16 (10,000 frames) is OPEN until step 7**,
  whole, once CI's limit is raised.
- **The close** (one pass on 4c-2's final diff): rust-reviewer (the core, GROUND); netcode-architect (MOVE-AXES, C2 to
  C4, step 2's departures); engine-architect (C1, C5, C6, P2 to P7, Q1 to Q6, S1 to S5, D1 to D5, F1 to F4). SOURCE-GO
  first; libm vectors check before every push; his item 12 a (`pm-wording-4c2.md` at 34d5781e); REPO_MAP's six-number
  line; PM-0002-14 "half"; STATUS lines (PM-0004-20, -60, ridge flag, EASED (a), spawn, rays refused, the ray's 30 KB a
  second at 180 frames, Firefox's -1.00 ms delivery, T2-16). The notes folders under `.checkpoints/` and this card leave
  the tree before the pull request is ready (needed scripts to `.gate/` first).
- **Carried:** 4d: pitch joins the aim's use. Change-set 5: a remote client takes `stamina_full` from its content.
- **Tests without a plant yet (4d adds them):** steps 1 to 3's (their list: this card at 0f8ec67f), every test of steps
  4 and 5 (camera-panel.spec.ts, settings.test.mjs), the allocation spec's two limits (766 a block, 322 a frame).
## Open questions for Mustafa
- SLOPE-WHERE and SLOPE-SCENE, asked 18:32 (his slope limit: recommended in 4d as its own step; one steeper piece in the
  test scene: recommended yes). AMMO-HALF (ammo and reload: read into Shoot's second half). The street's grey: no word.
