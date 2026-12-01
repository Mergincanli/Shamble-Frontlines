# Shoot, first half: the sources (an index for the plan; outside git)

Collected 2026-11-30 on branch cs/4c-soldier, worktree `.gate/cs4b-2`. Read-only: no code, no plan. Every owner quote
below was appended by `sed -n` from its source file (never retyped), inside a fenced block with its file:line above it.
Lines not in a fence are mine; where I summarise, I write "(my summary)". Paths are relative to the worktree root.
The three owner files under `.gate/` are scratch copies outside git, each made by script from the chat transcript
(their headers give the uuid and sha256).

## 1. What Shoot's first half is

### 1a. The owner's cut (walk results, 29 November, item 7)
Source: `.gate/mustafa-2026-11-29-walk-results.md:14-17` (his message of 2026-11-29T16:27:55Z).
```text
7. THE ORDER AFTER 4d: "Main line from Monday: walking, then aiming with the camera, then shooting, all with the placeholder look. Don't wait for the look." "This moves shooting up: right after the soldier and sights (4c-2, 4d), ahead of Twelve, Look and Lag." So after 4d comes Shoot, cut to its smallest first: one gun, the SMG, fired at a few dummies in the grey scene, with a hit marker, health, death and respawn and a first punch (flash, tracer, kick, sound). My Advisor read the build plan like this. Confirm or correct it in five lines in the report that brings the early look, and do no work on it before:
   a. Only one item of Shoot rests on Lag: the local player's own weapon state, predicted. It moves to Lag. The weapon's step sits where the movement's step sits, so that Lag's replay can run it later without a rewrite.
   b. The dummies are a small piece taken forward from Twelve (walkers through the input path). Twelve's bench stays where it is.
   c. The rifle, the other legacy weapons as data with their goldens, the tamper cases of the content bundle and the fuzz corpus for weapons follow in a second half. None of them is dropped and no pass mark changes.
```
Note (my summary): the whole item is his instruction (he pasted it; CLAUDE.md, "Whose word counts"). Within it, the cut ("So after 4d comes Shoot, ...") and items a to c are the reading he asked the builder to confirm or correct; the builder's five lines (1c) confirmed them with additions, and his six answers, item 9, agreed to those five lines.

### 1b. His answers of 29 November, items 4, 8 and 9 (the six answers)
Source: `.gate/mustafa-2026-11-29-six-answers.md:11`, `:15`, `:16` (his message of 2026-11-29T20:40:24Z).
```text
4. GO-ON: (a). After item 2: steps 6 and 6c. Steps 6b and 7 once CI's limit is raised. While you wait for that: 4d's plan to the advisor agent, then the plan for Shoot's first half (the SMG), written on top of 4d's plan. Plans only: no code of 4d or of Shoot before 4c-2's last step is pushed.
8. AMMO-HALF: (a). Shoot's first half is the SMG firing without a magazine, with the weapon's state shaped for ammo and reload from the start. Ammo and reload open the second half, before the rifle.
9. SHOOT, your five lines: agreed. The weapon's step is cut in two from the start, as you describe. The kick and the sound come forward into the first half, with the dummies. Until Lag the flash, the tracer, the kick and the sound follow the server's shot event; the plan shows the time from my click to the flash in the local build as a number in the readout.
```

### 1c. The builder's five lines (the BUILDER's words, not the owner's), copied whole
Source: `.gate/early-look/shoot-five-lines.md:1-8` (the builder's file of 2026-11-29 19:28). The owner's "SHOOT, your five lines: agreed." (six answers, item 9, `.gate/mustafa-2026-11-29-six-answers.md:16`) covers the five numbered lines 2 to 6. Line 8 ("For Shoot's own plan (kept in the card, not part of the five lines)") is the builder's own note, NOT covered by his "agreed" except where item 9 repeats it ("The weapon's step is cut in two from the start, as you describe.").
```text
Shoot, smallest first: your Advisor's reading against the build plan (docs/reports/2026-11-17-build-plan-slice-1.md). Reading only: no work on Shoot was done.
1. (a) holds, on one condition: the weapon's step is cut in two from the start, the part its owner can predict (fire timing, later ammo and reload) and the authority's part (spread, the ray, damage, events), because the spread comes from a stream only the authority holds. Only the predicted weapon state then rests on Lag, and the muzzle-flash half of mark PM-0001-43 moves there with it (the plan shows that mark at "7 (movement) and 8 (muzzle flash)"); until Lag, the flash and the tracer follow the server's shot event.
2. (b) holds. A few scripted walkers through the input path come forward; the switch to 24, 36 or 48, the bench and the three layout tests stay in Twelve (change-set 5), and the events mark at 12 soldiers (PM-0002-9) is then shown there.
3. (c) holds. The plan allows the cut in its own words ("Its own plan may cut it in two playable halves (the SMG first, then the rifle and the goldens) if the advisor agent asks."), and it now comes from your item 7. Until the second half the SMG is shown, not met, against the legacy tables and the 20,000 rays.
4. Two things the reading does not name: the ammo counter and reload are in neither of your lists (I read them into the second half), and the kick and the sound come forward from Feel (change-set 11), as the dummies do from Twelve.
5. Nothing else in Shoot rests on Twelve, Look or Lag. Lag compensation stays out until Slice 3 in either order, so a walking dummy is hit where the server has him, a little ahead of the picture.

For Shoot's own plan (kept in the card, not part of the five lines): the weapon's step is cut in two from the start, the part its owner can predict (fire timing, later ammo and reload: his own state and command only, beside the movement's step) and the authority's part (spread from the stream only the authority holds, the ray, damage, the events), so that Lag's replay runs the first without a rewrite. Shoot adds health and events to the block before Twelve's test of the block's two layouts: if Twelve picks the other layout, those sections are laid out again too. Where and when a soldier comes back sits behind one function (his item 8, for the Rules Builder).
```

### 1d. The build plan: the row and the card of change-set 8 (approved plan, revision 2; tracked file)
Source: `docs/reports/2026-11-17-build-plan-slice-1.md:254` (the row) and `:399-413` (the card). This is the plan's text, not the owner's words.
```text
| 8 | Shoot | You shoot the SMG and the rifle at the walking dummies: tracers, a hit marker when the hit is confirmed, health bars, deaths and respawns, an ammo counter and reload | 4,400 | about 23 h | yes | your go |

**8. Shoot.** Weapons as data, hitscan, events.
- `content`: the legacy import for weapons with every value accounted for (mapped, or dropped with its reason), the
  weapon tables, the hashed bundle in local play with its three tampering cases, the fuzz corpus.
- `sim`: fire timing in the integer time unit, hitscan against soldiers' hit volumes and the world, spread from the
  stream only the authority holds, the damage pipeline, health, death and respawn, the events (shots, hits, deaths),
  the local player's own weapon state, predicted.
- The page: tracers, a muzzle flash, the hit marker on confirmation, health bars, an ammo counter. Plain on purpose:
  the punch is change-set 11.
- The first legacy goldens: 20,000 rays, shot resolution and locational damage, the imported tables.
- Playable here: the SMG (LOOP_V2's reference gun) and the rifle. The other legacy weapons convert as data and are
  checked against the legacy tables per shot.
- This is the largest change-set. Its own plan may cut it in two playable halves (the SMG first, then the rifle and
  the goldens) if the advisor agent asks.
- Reviewers: rust-reviewer, netcode-architect, engine-architect; then game-designer, test-engineer, security-auditor;
  then perf-auditor, graphics-engineer.
```

### 1e. The cards of 5 "Twelve", 7 "Lag" and 11 "Feel", the lines that bear on the first half
Sources: `docs/reports/2026-11-17-build-plan-slice-1.md:360-362` (Twelve: the walkers), `:386-388` (Lag: the prediction step), `:426-430` (Feel: kick and sound). The plan's text.
```text
**5. Twelve.** The hand-off at 12 players, measured.
- The room fills 11 slots with scripted walkers (waypoint loops through the same input path a human uses; Slice 2's
  bots replace them). A switch sets 24, 36 or 48 walkers.
**7. Lag.** Prediction and reconciliation, against the local server.
- `client-endpoint`: the prediction step for the local soldier, the reset and replay on each snapshot, the fade and
  the snap of a correction, the interpolation buffer and delayed clock for the other soldiers, the clock estimate.
**11. Feel.** The feel kit's effects and voices for the slice's weapons.
- The feel kit per weapon as client data (kick, muzzle flash, tracer, impact, hit marker, sound, target flinch, kill
  confirm), tuned by saving the data file, which reloads within a second; pooled effects with no allocation per frame;
  fragments and the concussion shake for the grenade; voices on Web Audio with priorities and a cap.
- You judge sight, sound and feel together, beside legacy.
```
(my summary) Twelve: the dummies of the first half are "A few scripted walkers through the input path" (five lines, item 2); the 24/36/48 switch, the bench and the three layout tests stay in Twelve. Lag: "the prediction step for the local soldier" is where the predicted weapon state goes. Feel: the plan makes "kick" and "sound" Feel's per-weapon client data on Web Audio; his item 9 brings kick and sound forward into the first half; the rest of Feel (impact puffs, flinch, kill confirm, comic flashes, Shamble VFX) stays in 11.

### 1f. Plan 4d's lines that hand work to Shoot
Source: `.checkpoints/cs4c-soldier/plan-4d.md` (revision 3 of 2026-11-30 01:01, approved by the advisor agent on nine conditions; the builder's text, not the owner's).
- `:42` (step 3): the shot's start gets one home, `shot_geometry.gun_height_m` (1.36 m above the feet) in the movement table and "one function of the simulation, which Shoot's hitscan will call".
- `:40` (step 1): `ready` stays "gun up" unless SPRINT-DELAY-4 is (b); `:153-154`: under (a) "only the gun waits, which is Shoot's".
- `:45` and `:158-161` (step 6, VISION-4D): under (a) vision "comes with its first reader, and Shoot's plan says where"; under (b) a function "no caller until Shoot's dummies".
- `:47` and `:162-167` (BUILT-LAST): under (b) the import report, the dev reload, the frame-cap and SIMD readings move "right after Shoot's first half"; five marks stay open in STATUS (PM-0005-14, PM-0005-10, PM-0002-31, PM-0003-42, PM-0004-25).
- `:55-58`: the drawn tip today is 1.25 m up, 0.92 m ahead, 0.16 m right (`GUN_TIP`); the Export's shot leaves at 1.36 m; "the simulation has no shot start at all".
- `:62-64`: the line is drawn from `gunTip`, "which a weapon's own data replaces in Shoot"; 4d raises the stand-in's gun bar so the tip sits at 1.36 m.
- `:170-172` (AIM-LINE-4): (a) "exact standing still, whole at Lag"; (b) the owner's prediction comes forward, before Shoot.
- All eight section-8 questions of plan-4d are OPEN: the card `.checkpoints/cs4c-soldier.md:60` "Open questions for Mustafa: 4d's eight (`plan-4d.md`, section 8)". No answer in `docs/DECISIONS.md` (checked in section 2).

The requirement Shoot inherits, and what waits for Lag, verbatim (`.checkpoints/cs4c-soldier/plan-4d.md:95-107`):
```text
     folder. **A requirement Shoot's plan inherits:** a shot uses the aim carried in the same command as its click,
     never the aim the server held before, or "exact standing still" fails. Shoot's hitscan then calls the simulation's own shot
     start and cast: Shoot's plan ties the two by a test (PM-0004-54, "the point the player clicks is the point the
     server tests"; ADR 0004 part 13). Whether his sandbox's shot leaves from the body's axis or from ahead of it is
     read from Testlines before step 3 (numbers and behaviour only).
   - **While he moves: not before Lag.** The line is worked out from where he is drawn; the shot will leave from where
     the server has him, one to three ticks on in the local build (up to 0.35 m while aiming: three ticks of 0.12 m at
     0.55 of 6.3 m/s). No build before the owner's own soldier is predicted can close that, and that prediction is
     Lag's (change-set 7), as his SHOOT answer already keeps the flash and the tracer on the server's shot event until
     Lag. **The cheapest way that holds point 4 whole is Lag's prediction of his own soldier**, already planned;
     nothing cheaper exists inside ADR 0002. Until then Shoot's tracer shows the true shot beside the line.
   - **Moving targets** (the dummies, later soldiers): the line can show them as he sees them; that the server tests
     what he saw is lag compensation's promise, again Lag's.
```

## 2. The owner's words that bind it (exact, each with source and date)
Each fence is `sed -n` from the named lines. Lines starting `> ` in the archive are his words as the archive holds them
(copied there by script). Order: newest first.

### 2a. 29 November (scratch copies outside git; not yet in `docs/DECISIONS.md`)
The walk message is the Rules Builder's to record (walk results item 9, `.gate/mustafa-2026-11-29-walk-results.md:19`);
the six answers go into DECISIONS "where a decision of this message is built" (six answers item 10, `:17`). Checked:
`docs/DECISIONS.md` (15 lines) has AIM-LINE (`:13`) and GO-ON (`:15`) of 29 November, but no entry for AMMO-HALF,
SHOOT, AIM-LINE-NOW, or the walk message's items 7 and 8.

Walk results, item 8 (the second builder and the respawn seam), `.gate/mustafa-2026-11-29-walk-results.md:18`, 2026-11-29:
```text
8. A SECOND BUILDER STARTS TODAY: the "Rules Builder", a chat on my university account with a branch of its own. It builds the game's rules, the economy first, as plain logic with tests, not wired into the tick. Its fence: one new folder under crates/sim/src/ and one `pub mod` line in crates/sim/src/lib.rs, in a group of its own at the end of the module list. It touches none of your files and you touch nothing in its folder. It may read your branch. One seam for later: when Shoot builds death and respawn, keep "when and where a soldier comes back" behind one function, because the Rules Builder owns that rule.
```
Walk results, item 3 (camera and aim), `:10`, 2026-11-29:
```text
3. THE EARLY LOOK: "Movement must feel right first. Camera and aim come second, as one package: the camera decides what you can see, and so what you can shoot." "I'll compare the early look side by side with Testlines, since my export drives the soldier." So the early look's Brave list starts with the movement checks, and it names for each number of my Export where I see it in the game, so that I can hold the two side by side.
```
Walk results, item 6 (vision, which plan 4d's VISION-4D may hand to Shoot), `:13`, 2026-11-29:
```text
6. VISION, for 4d's plan: "An enemy counts as seen when its head or chest is visible." "Eye height 1.65 m, as in Testlines, tunable in dev settings."
```
Six answers, items 3 (the aim line: "it agrees with the shot") and 10 (recording), `.gate/mustafa-2026-11-29-six-answers.md:10`, `:17`, 2026-11-29 (items 4, 8, 9 are in section 1b):
```text
3. AIM-LINE-NOW: (a). Leave it trailing until 4d. For 4d's plan, my aim line is this: it starts at the gun's tip, for every weapon; it shows only while I aim down the sights; it is drawn every frame from my own mouse, so it never trails; and it agrees with the shot, so what the line shows as free is free for the shot. If the plan cannot hold that last point, it says so, with the cheapest way that can.
10. RECORDING: where a decision of this message is built, its entry goes into docs/DECISIONS.md in the new form at that part's docs pass. My walk results stay the Rules Builder's to record.
```
AIM-LINE (tracked), `docs/DECISIONS.md:13`, 2026-11-29 (the whole entry; his words are the two quoted sentences):
```text
- **2026-11-29 · AIM-LINE** · "The aim line (visual) is coming from around the middle of the body, rather than from the tip of the gun (which should be the normal case for all weapons." "Also it should only work when you ADS with the gun (which is not in the game yet, I know)" · The sights' line starts at the tip of the gun for every weapon and shows only while the sights are up: both come with the sights (change-set 4d). How this is applied now, in the builder chat's words and not his: the development aim line, which is no part of the game, starts at the tip of the stand-in's gun from change-set 4c-2 on (his notes on the early look built from 5eb83c764).
```
LEAN RULES (how Shoot is reviewed and closed), `.gate/mustafa-2026-11-29-lean-rules.md:10`, `:12`, `:14`, `:33`, 2026-11-29 11:53 UTC (now also in `CLAUDE.md`, "The loop", steps 4 to 6):
```text
REVIEW: one pass on the final diff, by the reviewers of what the change touches, at most three. Never a second round.
[MEDIUM] FIXES: one fix pass, for Critical and High. In the Rust core, the netcode and security a Medium that is a real defect rides along. The fix of a High gets one look by the reviewer who found it, on that fix only. Other Mediums: one line each in STATUS. Lows and wording: no push and no new review.
THE CLOSE of a change-set: CI green on the exact commit, the advisor agent's look at the final head, and a summary of 10 to 15 lines in your card (what changed, how it is tested, what I check in Brave, open findings). No verifier, no plants, no dated report, no report skill and no docs-keeper pass at a routine close. The plants and the verifier run once, at the end of Walk (4d).
NO PLANT RUNS BEFORE THE END OF WALK (4d). Step 6 of your resume list runs the whole plant set: leave that run out, at this commit and at every commit and close before 4d. The tests, the local checks, the gate and CI stay exactly as they are. Keep the plant script and the plants already written. A new test needs no new plant now: keep one line in the card that names the tests without a plant, so that 4d's run adds them.
```
(my summary) For Shoot: one review pass by at most three reviewers; plants and the verifier only at milestones (CLAUDE.md
"The loop" step 4: "the end of Walk (4d), the end of each slice, each netcode baseline, and before the first online
playtest"), so Shoot's first half runs none unless the plan names a milestone.

### 2b. 28 November and earlier (archived, `docs/archive/DECISIONS-to-2026-11-28.md`)
NO-SOURCE, 2026-11-28 11:43:45 UTC, `:204` (numbers the sandbox keeps in its code):
```text
> 2. NO-SOURCE: (b). The game starts from my sandbox's numbers, each marked "not from his Export". I may make them sliders in Testlines later, and a later Export then replaces them the same way.
```
SIGHT-FLAG and DUR-1 (4B-FIRE-RATE), 2026-11-26 18:16:35 UTC, `:586-587`:
```text
> 4. SIGHT-FLAG: (a). Not in 4b. Keep one follow-up line so that Slice 2's plan adds the mark. Which things carry it is still open in my rule (fences, and whether shots follow sight).
> 5. DUR-1: (C). The table value is the rate for now, and I tune it by play in Testlines. A tuned value reaches the game through my Export, as before.
```
VISION-RULE version 2, 2026-11-26 15:51:38 UTC, `:668-669` and `:671` (shots and their traces never hidden; sounds not hidden; open: whether shots are blocked by what blocks sight):
```text
>    h. Projectiles are always drawn. Bullets and their traces are never filtered or hidden by this rule, whoever fired them and from wherever, also from outside my cone. If someone shoots towards me I must be able to see the traces, even as a last-second glimpse.
>    i. Sounds are not hidden either: gunfire and footsteps of a hidden enemy reach me.
> 3. Not decided yet, so record it as open: the cone's final width; how the cone is drawn (a look decision); whether fences block sight; whether shots are blocked by the same things as sight.
```
VISION-RULE addition, 2026-11-27 (item 9), `:482-483` and `:486` (sight from the eyes, not the gun):
```text
>    a. My soldier's sight starts at the soldier's eyes, at the height of the face. Not at the feet, not at the gun and not at the camera.
>    b. I see an enemy only when a straight line from my soldier's eyes to that enemy's body is free. Height counts at both ends of that line: cover lower than the line does not hide the enemy, cover that reaches above it does.
>    e. I tried it in Testlines (step F, the value "Eyes above the feet") and it works as I want. Open: the exact eye height, which reaches the game through my Export, and which points of an enemy's body the line is tested against.
```
His takeover block, point 8 e (sandbox rules need his word in the change-set's plan; the root of SIGHT-LINE-8E), 2026-11-25 15:51:21 UTC, `:1307` and `:1312`:
```text
> 8. Testlines, for change-set 4's plan (my SLICE-FEEL of 19 November stands as written):
>    e. Not taken, each listed by name with one line: the Hornet, the explosion picture, the metrics room, the grid, and every sandbox rule that differs from the old game. None enters a change-set without my word in that change-set's plan.
```
SLICE-FEEL, 2026-11-19 13:36:37 UTC, `:2664-2668` (the spread at sights; the per-gun wait after a sprint; "what lands in change-set 8"):
```text
> 1. SLICE-FEEL: aiming down sights and the sprint-to-fire delay are game rules of Slice 1. I tune both in my Shamble Testlines sandbox (github.com/Mergincanli/Shamble-Testlines; look at it, copy no code), and the real game must not feel different from it.
> - Aiming down sights: I hold a key to aim. Start from the old game's rules as Testlines has them: the soldier walks at 0.55 of his speed and cannot sprint, each gun's spread rests at its sights value, and the camera reacts (the sights mode that change-set 4 already ports).
> - Coming out of a sprint, firing and aiming down sights each wait a short delay, set per gun. It is a value I tune; it may end up subtle, and it must be there.
> - The starting values come from my Testlines export.
> - Price and place both in change-set 4's plan: the input, the rule, the fields, what lands in change-set 8, and the lines they add. I accept that change-sets 4 and 8 grow by this; I see the cost with that plan.
```
LANE-SPLIT and VFX-MOMENTS, 2026-11-17 22:10:34 UTC (his words of 23:06 Amsterdam), `:3051-3052` and `:3064` (lane 1 draws the plain tracers and counters; the game builds camera kick and the sounds, on event names, numbers in data files):
```text
> 1. LANE-SPLIT (is the split of 15.2 to 15.4 the one the two chats work by): (a), as Part 15 has it. That is my yes to three things:
>    - the four conditions of 15.1: the client package is cut into folders by owner from its first day; build files and dependencies stay with lane 1; lane 1 draws the plain tracers and counters of Shoot and Throw; a comparison is never merged;
> 5. VFX-MOMENTS (who builds camera kick, the shake and the sounds for Slice 1): (a). The game builds them for Slice 1, as planned. They hang on the same event names as the effects and their numbers live in data files, so moving them into Shamble VFX later is a change of data. Hit-stop is in no card of the plan and I add none now.
```
THE SMG LINE DRAWING, 2026-11-17 20:39:23 UTC entry, `:3098-3099`; the SMG's design and sockets, 2026-11-17 19:10:44 UTC entry, `:3187`:
```text
> THE SMG LINE DRAWING
> It follows in a message of its own. It is needed at change-set 8, not before. Until it arrives the SMG brief's numbers stand; they win over the drawing in any case.
> - The SMG: my drawing is the chosen design, and the brief's numbers win over the drawing. Its sockets are named as in the rifle file: socket_grip, socket_support, socket_muzzle, socket_sight, and the new socket_eject.
```
FIRST-SOLDIER and SCOPE-RELOAD, 2026-11-17 19:10:44 UTC entry, `:3150` and `:3162` (both guns in change-set 8; the simple active reload joins change-set 8; the owner's AMMO-HALF of 29 November now puts reload in the second half):
```text
> 2. FIRST-SOLDIER: (a). The Conscript of the sheets; the SMG and the rifle both in change-set 8; I judge the SMG's feel first.
> 11. SCOPE-RELOAD: my words: "Yes active reload will be a part of slice 1, but a more simplified version, hitting it will make the reload end faster. The additional depth will be added later." It joins change-set 8.
```
"The muzzle is where the flash and the tracer start", as the build plan's carry quotes him (`docs/reports/2026-11-17-build-plan-slice-1.md:68`, from appendix A3; Part 15 quotes the same, `docs/archive/reports/2026-11-17-build-plan-slice-1-part-15.md:119-120`):
```text
   - "The muzzle is where the flash and the tracer start. In the simulation a shot's start is data of its own".
```
The original, whole (2026-11-17 19:10:44 UTC entry, `docs/archive/DECISIONS-to-2026-11-28.md:3186`):
```text
> - The muzzle is where the flash and the tracer start. In the simulation a shot's start is data of its own: docs/adr/0005-content-abilities-assets.md says no shot origin is ever read from a model.
```

## 3. What earlier plans and reads put into change-set 8, by id
Column "Half" is my reading of his cut (my summary throughout this column): **1st** = Shoot's first half (the SMG, no
magazine, dummies, hit marker, health, death, respawn, flash, tracer, kick, sound); **2nd** = the second half (ammo and
reload first, then the rifle, the other weapons as data with goldens, the bundle's tamper cases, the weapons fuzz
corpus: walk results 7c, AMMO-HALF); **Lag** = change-set 7 (the owner's predicted weapon state, the flash half of
PM-0001-43: five lines, item 1); **open** = needs his word or a ruling first.

### 3a. The approved Walk plan (`.checkpoints/cs4-walk/plan.md`, revision 4, his go of 2026-11-25)
| Id / item | Source | One line | Half |
|---|---|---|---|
| Spread at sights | plan.md:371-372; SLICE-FEEL `docs/archive/DECISIONS-to-2026-11-28.md:2665` | "each gun's spread resting at its sights value" while aiming (the SMG's `spread_rest_ads_rad`, section 5) | 1st (the spread is the authority's part: five lines, item 1) |
| The sight line | plan.md:371-372 | "the sight line (which has a sandbox difference of its own, for that change-set's plan)"; now built by 4d step 3 (plan-4d.md:42) | done in 4d; Shoot ties the hitscan to it (PM-0004-54) |
| The gun's wait after a sprint, and the kept click | plan.md:373-381, :383 | sandbox: only the gun waits; "the gun swings up over its own delay and the first shot waits for it; a click during the wait is kept and fires then"; the time since the sprint ended is kept and hashed from 4c on; `ready` (W4) filled "gun up" until change-set 8 | 1st (fire timing is the owner's predictable part; until Lag it runs on the authority only). Depends on SPRINT-DELAY-4 (open, plan-4d.md:152-154) |
| Lines | plan.md:382-383; netcode-architect-cs4.md:470-475 | "in change-set 8 about 175 (the gun's wait and kept click, the spread at sights)": fire gate 30 + 50 tests, spread at sights 20 + 30, per-gun waits 20 + 25 | 1st |
| D9: a held fire button ends a sprint | plan.md:385-386; rules-cs4.md:43; game-designer-cs4.md:81 | old game: firing never ends a sprint; the sandbox: a fire press during a sprint ends it ("or the shot waits for ever"); "part of the gun's wait" | 1st, but a sandbox rule: open (his point 8 e) unless SLICE-FEEL's wait already carries it |
| Lane 2's rows F8, F13, E1 to E4, E6, W2; gaps 3 and 9; W4's rule | plan.md:446; fields in engine-architect-cs4.md:584-610 | F8 `weapon` u16; F13 own `reload` u8 and `active_reload` u8 in `own`; E1 shot (shooter, weapon, tick, start, direction); E2 where it ended (point, normal, struck, surface); E3 hit confirmed (attacker, victim, weapon, damage, body part, hit point, source point, kind); E4 death (victim, killer, weapon, fall-from point = gap 3); E6 reload start/end; W2 swap = a change of `weapon`; gap 9 a `surface` tag on map shapes; W4 `ready` u8 | 1st: F8, E1, E2, E3, E4 with gap 3, W4's rule; gap 9 (open: is a surface class needed for a plain first punch?); **2nd**: F13, E6 (reload); W2 needs a second gun: 2nd |
| F7 alive, F10 respawn | engine-architect-cs4.md:583, :586; plan.md:444 | F7 "always 1 until cs8's deaths"; F10 "respawns from cs8": a new generation in `id` means place, not slide | 1st |
| Gap 7 | engine-architect-cs4.md:608 | in local play the predicted shot (E1) at once, the end and hit (E2, E3) from the authority: Slice 3 | Lag or later (his item 9: until Lag all follows the server's shot event) |
| `own` section and the aim the server tests | engine-architect-cs4.md:524-527 | `own` carries `aim_x/y/z` "the point the server tests, PM-0004-54"; "cs8 adds the own weapon state (F13) to it" | 1st (the shape for ammo and reload, AMMO-HALF), filled 2nd |
| Per-gun delays on whole steps | plan.md:488-489 | "the per-gun delays, fire intervals and reload windows land on whole steps (33 ms at 30); that change-set's plan says which" | 1st for the SMG's interval and wait; 2nd for reload windows |
| The view time in the input call | plan.md:283-285 | "the view time joins in change-set 8 with its first reader"; netcode-architect-cs4.md:459-460: remote soldiers join the cast at the post's view time | Lag or Slice 3 (lag compensation stays out until Slice 3: five lines, item 5; build plan :899). Open: does the first half carry the field unread? |
| First random draw | plan.md:351-354; netcode-architect-cs4.md:245 | "until change-set 8 only the input stream makes them behave differently, because nothing draws a random number before then" (PM-0004-17) | 1st (the spread is the first draw) |
| HOP-WATCH | plan.md:750 | a hop costs nothing; measure over several runs before anyone calls it strong; "any answer is a new rule for his word" (game-designer-cs4.md:129) | 1st (a measurement), any rule open |
| AIM-HEIGHT | plan.md:751 | "LOOP_V2 section 9's open item (shots at height, aim help) stays open; Walk's aim point only turns the facing" | open: his word (see `shots_aim_at`, section 5) |
| SIGHT-LINE-8E | plan.md:752 | "the sandbox's sight line differs from the old game's (it ends where the shot stops): his word under point 8e" | probably answered by his aim line of 29 November ("it agrees with the shot", six answers item 3) and built in 4d; Shoot's plan should say so (my reading, not ruled) |
| Not in Walk | plan.md:804-806 | "Guns, the per-gun delays and spreads, health, deaths, events (change-set 8)"; "The content bundle's hash and the tampering cases (change-set 8)" | guns, delays, spread, health, deaths, events: 1st; tamper cases: 2nd |

### 3b. Testlines reads (`.checkpoints/cs4-walk/testlines-cs4.md`), sandbox rules that need his word in Shoot's plan (his point 8 e)
| Item | Source | One line | Half |
|---|---|---|---|
| `shots_aim_at` | testlines-cs4.md:132-133 | "shots aim at the point under the cursor or fly level": "open in the game (LOOP_V2 section 9)" | 1st, open: his word |
| Sideways spread | testlines-cs4.md:134 | "spread scatters sideways only (the old game: up and down as well)" | 1st, open: his word |
| The kept click between shots | testlines-cs4.md:135 | "a click in the gap between two shots is kept if the gap has at most 0.15 s left (the old game dropped it)" | 1st, open: his word (not the same as the sprint wait's kept click, plan.md:376) |
| R press after an auto reload | testlines-cs4.md:136 | "an R press within 0.25 s of a reload that started by itself counts as the press that started it" | 2nd, open |
| The sight line ends where the shot stops | testlines-cs4.md:137 | see SIGHT-LINE-8E above | 4d (his aim line words) |
| `constants.shot_geometry` | testlines-cs4.md:148-149 | "the gun's height 1.36 m, the hit cylinder, the level shot's grace, the aim's dead zone): they belong to shooting (change-set 8) and are listed there for his word" | gun height and dead zone: 4d (plan-4d.md:42-43; dead zone by his AIM CLOSE word and the advisor agent's reading); the hit cylinder and the level grace: 1st, open: his word |

### 3c. STATUS follow-ups that name change-set 8 (`docs/STATUS.md` names the ids; texts in `docs/archive/STATUS_ARCHIVE.md`)
| Id | Source | One line | Half |
|---|---|---|---|
| 4B-FIRE-RATE | STATUS.md:50 (list); STATUS_ARCHIVE.md:2277-2280 | his DUR-1 (C), his words in section 2b; the follow-up's own text (the archive's, not his): for change-set 8 a gun's interval is its table value with the timer's leftover carried (ADR 0004 part 4), and no value is rewritten to the old game's rate at 60 frames a second | 1st (the SMG's interval) |
| 4B-OLD-TIMERS | STATUS.md:50; STATUS_ARCHIVE.md:2235-2238, :330 | old timers typed into functions, in no table ("fire locks of 0.1 to 0.2 s, among others"); "4d's import and change-set 8 meet them" (source `.checkpoints/cs4b-content/game-designer-durations.md:91-93`, not on this branch: not checked) | 1st for the SMG's fire locks; the rest 2nd |
| 4B-SIGHT-MARK | STATUS.md:50; STATUS_ARCHIVE.md:2271-2276 | Slice 2 adds the "blocks sight" mark; "Until then every shape blocks movement, shots and sight alike" | none (Slice 2); the first half's hitscan treats every shape as blocking |
| 3B-ONE-PER-TICK | STATUS.md:64 ("for 4c, 8 and 9"); STATUS_ARCHIVE.md:1729-1731 | "a system that acts on presses applies at most its own rule per tick (one action, or its cooldown's worth)", since an honest client brings up to 255 presses of one button; "each with a test" | 1st (the fire press) |
| N4 | STATUS.md:65 ("for 8 N4, C2"); STATUS_ARCHIVE.md:1946-1947 | `files.rs` and `bin/replay.rs` report the shared column's step first; once random streams join the authority's part, the whole column can differ earlier (Low, about 4 lines) | 1st (the spread brings the stream) |
| C2 | STATUS_ARCHIVE.md:1948-1949 | the random streams' key and buffered output go only through `secret`, with a test that the dumps of two worlds differing only in their seed are identical | 1st |
| E2-3 | STATUS.md:65 ("for 4c or 8"); STATUS_ARCHIVE.md:1938-1940 | a wrapper so `secret` is the only way seed bytes leave the crate (about 10 lines); "4c, or change-set 8 at the latest" | 1st, unless 4c-2 did it (not checked) |
| DUR-1's numbers | STATUS_ARCHIVE.md:313-317 | the old code carried no timer leftover, "so the Shabzon fired about 720 shots a minute at 60 frames a second where its table value of 0.072 s gives 833; it binds change-set 8" | 1st (his DUR-1 (C): the table value) |
| 3A-RNG-COPY | STATUS.md:63 (the 3a block); STATUS_ARCHIVE.md:1612-1613 | "(with PM-0004-27's cost, change-set 8)": the generator copies its cached 64-byte block to the stack on every draw (`next_u32`, `crates/sim/src/rng.rs`) | 1st (the first draws) |
| VISION-RULE's ADR edits | STATUS.md:49 | his words for the next edit of ADR 0001 part 9 (f) "shots and their traces reach every player who can have them on screen, hidden shooter or not" and of ADR 0004 part 13 | docs; Shoot's events must not filter shots by sight (his 2h) |

### 3d. Part 15 (the second lane) and the build plan's other parts
| Item | Source | One line | Half |
|---|---|---|---|
| Plain visuals are lane 1's | part-15.md:75-77 (archived) | "tracers as plain lines, the ammo counter, health bars, a plain hit marker"; pass to lane 2 when 9 merges, ammo counter and health bars stay lane 1's (:112-115) | 1st (ammo counter 2nd) |
| Dead and respawned on the stand-in | part-15.md:124-126 | "lane 1 builds into the stand-in, before its hand-over, how a dead and a respawned soldier show (change-set 8's deaths), read from a field of the block" | 1st |
| Body waits on 8's events | part-15.md:109 | "Recoil and the death fall answer to change-set 8's shot and death events" | 1st makes the events; Body is lane 2's |
| Feel's folders are lane 2's | part-15.md:110 | 11 Feel owns `fx/`, `audio/`, `content/feel/`, `packages/e2e/tests/feel/` | conflict with the kick and sound coming forward: section 7 |
| The interface file | part-15.md:117-121 | the picture gives back "the muzzle's point of a soldier's gun" and the cursor's ray | 1st (the flash and tracer start at the muzzle) |
| Shot timing in one function | build plan :909 | sub-tick time stamps (OQ-0001-7) may change: "the command codec carries a version; shot timing in one function (change-set 8)" | 1st |
| Lag compensation stays out | build plan :899 | "lag compensation (the history of hit volumes, the rewind, its cap)" stays out until Slice 3 | none |
| Dummies' colour | engine-architect-cs4.md:587; build plan :797-798 | the build plan: "the enemy dummies are the same soldier in a plain second colour, and in another faction's colours once the brief holds them" | 1st |

## 4. Pass marks named for change-set 8, and which a first half can meet
The rule that sorts them, the build plan's own (`docs/reports/2026-11-17-build-plan-slice-1.md:527-531`): "A mark keeps
all of its own clauses ... Until every clause holds, the mark is shown or read, not met." The five lines, item 3
(`.gate/early-look/shoot-five-lines.md:4`): "Until the second half the SMG is shown, not met, against the legacy tables
and the 20,000 rays." Walk results 7c: "None of them is dropped and no pass mark changes."

Columns: the mark; where the build plan places it (Part 2 or 3, file:line); what it asks in short (from its ADR row,
file:line); **First half** (my summary): **can meet** / **can show** (a clause or a reading, not the whole mark) /
**2nd** / **Lag** / **Twelve** / **later**.

| Mark | Placed (build plan) | What it asks (ADR row) | First half (my summary) |
|---|---|---|---|
| PM-0004-54 | ADR 0004 part 13 (`0004:431-433`); plan-4d.md:95-98 | "The point the player clicks is the point the server tests": a downward cursor ray onto a ramp lands within 1 cm of the slope, 1,000 of 1,000 (`0004:1175`) | can meet (plan-4d's requirement: the shot uses the aim of its own command; the hitscan calls the sim's shot start and cast; one test ties them) |
| PM-0004-9 | :615 "8 (the 13 legacy intervals)"; :543 | held fire 60 s at 30 Hz: each of the 13 legacy intervals within 1 shot of 60 / interval (`0004:1130`) | can show for the SMG; can meet only if all 13 intervals run as timers (they are data in `docs/legacy-tuning.json`, so possibly first half; the rest of the weapons are 2nd). Its duel clause at Slice 2 |
| PM-0004-11 | :617 "4, read again in 8" | the rounding report over every legacy duration; 0 intervals under one tick (`0004:1132`) | can show (read again with the SMG's 0.072 s and 0.15 s) |
| PM-0004-72 (shot counts) | 3.5, :662-663 | every legacy interval the same shot count at 30 and 60 Hz within 1 shot (`0004:1200`) | can show (a reading in a 60 Hz build; decides at Slice 6) |
| PM-0004-36 | :641 "8 (the 20,000 rays)" | 20,000 random rays equal legacy's SIM hits within tolerance; 0 of 1,200 bot shots > 1 cm above a ramp (`0004:1157`) | 2nd (five lines item 3); bot shots Slice 2 |
| PM-0004-17 | Walk plan :351-354 | two instances, different seeds, equal to their solo runs (`0004:1138`) | can show again: the spread is the first random draw, so the seeds first matter |
| PM-0004-29 | :634 "laid out from 8; shown at Slice 3" | no authority-only stream's bytes in the predicting client's state (`0004:1150`) | lay out (the spread stream authority-only, SEC-SPREAD (a)); shown at Slice 3; needs Lag's prediction step |
| PM-0004-60 | :654 "8 (every command)" | 0 panics over 10 million fuzzed commands, nightly (`0004:1181`) | can show (the fire button joins the 2,000,000 per CI run of 4c-2's 6c); stays open (his DEPART-4C 12 b) |
| PM-0001-43 | Part 2 :489 "7 (movement) and 8 (muzzle flash)" | own movement and own muzzle flash feel the same at any latency: p99 at P4 minus p99 at P0 at most 33.33 ms (`0001:1639`) | Lag (five lines item 1); the first half shows "the time from my click to the flash in the local build as a number in the readout" (six answers item 9) |
| PM-0002-9 | :582 "8, again in 12"; Part 2 :495 | 0 lost, doubled or reordered events over 10 minutes at N = 48 (`0002:1280`) | Twelve (five lines item 2: "the events mark at 12 soldiers (PM-0002-9) is then shown there"); first half lays the event section out |
| PM-0002-14 | :586 "4 (the aim in the post), 8 (shooting)" | 10,000 of 10,000 posts carry the cursor ray and the view time of the frame drawn (`0002:1285`) | can show the shooting half if the view time joins (Walk plan :284: "joins in change-set 8 with its first reader"; its reader is lag compensation, Slice 3): open |
| PM-0002-29 | :597 "4 and 8 (with content)" | the Wasm file's size, reported (`0002:1302`) | can show (a reading) |
| PM-0002-71 | Part 2 :483 | each golden bites; 20,000 of 20,000 rays; fixture byte-identical (`0002:1346`) | 2nd |
| PM-0002-70 | Part 2 :495 "8 (PM-0002-9, events)" | the boundary marks hold on the real slice at N = 12 (`0002:1345`) | Twelve, then 12 |
| PM-0003-47 | :719 "8" | the HUD touches the DOM only when a value changes; 0 mutations in a still 5 s (`0003:1221`) | can show (health and the hit marker); the ammo counter is 2nd |
| ADR 0003 feel kit, split feedback | Part 2 :498 "8 (the hit marker on confirmation), 11" | LOOP_V2 §7 (`LOOP_V2.md:117-119`) | can show the hit marker on confirmation; met at 11 |
| PM-0005-4 | :727 "8 (weapons)" | one verdict everywhere over the fuzz corpus (`0005:2300`) | 2nd (the weapons fuzz corpus, walk results 7c) |
| PM-0005-5 | :728 "8" | no file sizes an allocation past a reviewed bound (`0005:2301`) | can show if the SMG enters as a weapon kind in content (open, section 7) |
| PM-0005-7 / -8 | :730-731 "8 (weapon fields)", "8 (the import's files typed against them)" | schema and validator agree; schema and types never drift (`0005:2303-2304`) | -7: can show with the weapon kind; -8's import clause 2nd |
| PM-0005-10 | :733 "8 (with the SMG's damage, as the mark words it)" | 20 saves of a weapon's damage (the Shabzon's 8 → 9) validated within 1 s; the next match runs on it (`0005:2306`) | can show only if the dev reload exists: it is plan-4d's step 8, which BUILT-LAST (b) moves "right after Shoot's first half" (plan-4d.md:162-167; open) |
| PM-0005-21 | :743 "8 (8 damage, then 9 in the next match)" | after 8 -> 9: in the running match a hit deals 8, in the next 9, and "a Conscript (100 HP) dies on the 12th body hit instead of the 13th" (`0005:2318`) | can show with the SMG (it is the Shabzon, damage 8) on 100 HP dummies, if PM-0005-10's reload exists; "the Conscript's 12th hit at Slice 2" |
| PM-0005-12 | :735 "8 (the three tampering cases ...)" | 3 tampering cases refused; repeat visit from cache; hash vs WebCrypto (`0005:2308`) | 2nd (walk results 7c) |
| PM-0005-14 | :737 "8 (weapons)" | the legacy import, every value accounted for (`0005:2310`) | 2nd; its 4d half is in BUILT-LAST (open) |
| PM-0005-15 | :738 "8 (weapon entries), 11 (the feel kit)" | changing every client-content value leaves the state hashes identical (`0005:2311`) | can show (the SMG's kick and sound values are client content, CD-14) |
| PM-0005-18 | :741 "8 (the legacy weapons as data, with the rename test)" | no ability-specific Rust code; rename test byte-identical (`0005:2315`) | 2nd |
| PM-0005-22 | :744 "8 and 9"; Part 2 :506 ability item 2 | weapons equal the legacy tables per shot (`0005:2319`) | 2nd (the SMG "shown, not met") |
| PM-0005-23 | :745 "8 (weapons and movement)" | one table per kind, every link checked, fuzzed definitions never panic (`0005:2320`) | 2nd |
| ADR 0005 content items 2 and 6 | Part 2 :504-505 | fuzz corpus with weapons; the bundle's 3 cases | 2nd |
| ADR 0002: content enters, weapons as data | Part 2 :481 "8 (weapons)" | — | shown with the SMG; met when every weapon is data (2nd) |
| ADR 0002: event sections and owner-only | Part 2 :482 "8 (events, owner-only)" | `0002:290-303` | can show (events; the owner-only section shaped for ammo and reload, AMMO-HALF) |
| ADR 0004 S4 / S9 rows | Part 2 :490 "8 (every legacy fire rate)", :493 "8 (-36's rays)" | — | as PM-0004-9, -11, -36 above |
| Questions answered at 8 | 3.9, :772; :768 | R1-DATA-OQ9; R1-DATA-OQ2 and OQ-0005-CD2 (content's size); OQ-0005-AB13's evidence for weapons; R1-ABL-OQ7 and R1-XU-OQ7 "confirmed at 8" | the time unit's confirmation: first half; content size and AB13's weapon evidence: 2nd (my reading) |
| 3B-ONE-PER-TICK | STATUS_ARCHIVE.md:1729-1731 | at most one fire action (or its cooldown's worth) per tick, with a test | can meet (a follow-up, not a mark) |

Rows with no mark of their own in a first half (my summary): health, death and respawn have no pass mark in the ADRs
by those words; ADR 0004 part 19's events are covered by PM-0004-18 and -19 (the event list is in the state hash,
`0004:1229`). So the recordings of a first half carry their shots, hits and deaths in the hash (the determinism suite).

### 4b. The drafts' parts a first-half plan must obey (pointers; quotes copied by script from the named lines)
The drafts are Mustafa's accepted decision drafts (CLAUDE.md: "Constraints for v2 code come only from those drafts").
| Id | Source | One line |
|---|---|---|
| ADR 0004 part 4, time | `docs/adr/0004-simulation-core.md:185-201` | one `u32` tick, no clock; durations in seconds converted at load to whole sub-tick units; timers carry their remainder; every legacy interval is longer than a tick |
| ADR 0004 part 8, streams | `docs/adr/0004-simulation-core.md:309-332` | ChaCha8, one stream per purpose, seeded by the authority; weapon spread is authority-only (SEC-SPREAD (a)); tracers use a cosmetic spread on the page |
| ADR 0004 part 13, sight and aim | `docs/adr/0004-simulation-core.md:424-433` | one height-aware query; colliders carry flags for what they block; the cursor ray and the server's shot use the same world and functions (PM-0004-54) |
| ADR 0004 part 16, weapons in the step | `docs/adr/0004-simulation-core.md:476-485` | "A weapon's state machine (timer, ammo, burst count, charge, reload, the active-reload window ...) is per-soldier sim state counted in sim time units"; at most 1 ms p99 per tick in the stress scene; no allocation |
| ADR 0004 part 17, spawning | `docs/adr/0004-simulation-core.md:501-503` | spawn in one's own barracks, 3 s protection, respawn as the Recruit (`[DEFAULT]`s from LOOP_V2) |
| ADR 0004 part 19, events | `docs/adr/0004-simulation-core.md:544-552` | each tick's event list (hits, deaths and kills, cosmetic shot events ...), in the state and its hash; ADR 0002 places it in the block |
| ADR 0001 part 4, prediction scope | `docs/adr/0001-multiplayer-netcode.md:185-215` | the Worker predicts the local player's movement and "its own weapon state (ammo, fire timers, reload and active reload)" (Lag's); cues keyed by (entity, weapon, command sequence); never predicted: damage, deaths, hits on others; SEC-SPREAD (a) |
| ADR 0001 part 6, events | `docs/adr/0001-multiplayer-netcode.md:297-303` | gameplay events ride the snapshot's event section, resent until acknowledged; cosmetic events go once and never to their own shooter (section 7a, item 1) |
| ADR 0001 part 7, event timing | `docs/adr/0001-multiplayer-netcode.md:345-349` | own, predicted and owner events (the shooter's hit confirmation) go into the next block at once; remote spatial events on the entity's timeline |
| ADR 0001 part 8, the shot's ray | `docs/adr/0001-multiplayer-netcode.md:358-362` | lag-compensated hitscan (Slice 3); its ray rule binds now (below) |
| ADR 0002 part 5, the block | `docs/adr/0002-code-structure-build-toolchain.md:287-303` | the block's sections: per entity kind, one owner-only section (own weapon state), the event section; the page binds typed views, no copy |
| ADR 0002 migration, Slice 1 | `docs/adr/0002-code-structure-build-toolchain.md:1515-1519` | "the block's soldier, projectile and event sections and the owner-only section for the local player's weapon state; the first legacy goldens" |
| ADR 0005 AB-2 | `docs/adr/0005-content-abilities-assets.md:917-925` | one damage pipeline: locational multiplier, range falloff, frontal arc, target tag, owner and team rules; the spawn-protection immunity tag |
| ADR 0005 AB-3 | `docs/adr/0005-content-abilities-assets.md:931-938` | a weapon definition holds the sim fields only; the weapon's state machine is per-soldier sim state; the feel kit is a separate client definition keyed by the same id |
| ADR 0005 CD-14 | `docs/adr/0005-content-abilities-assets.md:527-530` | the feel kit (kick, muzzle flash, tracer, impact, hit marker, sound, flinch, kill confirm) is client-only content per weapon; "sockets never decide a shot" |
| ADR 0005 AP-1 | `docs/adr/0005-content-abilities-assets.md:1549-1550` | "no collider, hit shape, shot origin, navigation data or vehicle-part layout is ever read from a model" |
| ADR 0003 | `docs/adr/0003-rendering.md:54-55`; part 9 `docs/adr/0003-rendering.md:429-450` | tracers from a cosmetic spread; audio: one listener, a voice cap, synthesized recipes, "Sounds start on the page from the per-tick event section" |
| LOOP_V2 §2, §5, §7 | `docs/LOOP_V2.md:24-27`, `:77-78`, `:117-125` | spawning and protection; the Recruit respawn; the feel kit with the SMG as the Feel Lab's reference; split feedback; active reload; the per-gun sprint-to-fire delay |

ADR 0004 part 4, the remainder (`docs/adr/0004-simulation-core.md:192-194`):
```text
   count of sub-tick units in which one tick is an exact whole number, with the rounding of each value reported; timers
   carry their remainder (the next shot is due one interval after the previous scheduled shot, not after the tick it
   landed on). That is R1-TICK-REC1's "ticks with remainders carried" and R1-ABL-REC3's "integer time unit" as one
```
ADR 0004 part 8, spread and tracers (`docs/adr/0004-simulation-core.md:322-324`, `:328-330`):
```text
   stream is authority-only unless ADR 0001's prediction scope makes the client's predicting sim draw from it. Today's
   scope (R2-SYNC-REC3) draws from none, so every stream starts authority-only: match setup, weapon spread (SEC-SPREAD
   (a)), bot decisions, ability procs (shared only if ABL-PREDICT says yes and an own ability draws a proc), and the
   keeping its stream on the authority costs nothing. Presentation randomness (visual effects, sound, camera shake,
   animation variety) uses the page's own generator and is no sim stream; tracers use a cosmetic spread that the hit
   event corrects (ADR 0001, ADR 0003). Animation never moves a launch point or a hitbox. In local play the Worker is the
```
ADR 0001 part 8, the shot's ray (`docs/adr/0001-multiplayer-netcode.md:360-362`):
```text
   hull and turret transforms, alive per part) and harvesters; no animation is stored. The ray leaves the server's own
   fire origin at the command's tick toward the command's aim point, and is tested against movers at the view time and
   the static world at present. The view time is accepted if it lies within a tolerance of the server's own estimate,
```
ADR 0001 part 6, cosmetic events (`docs/adr/0001-multiplayer-netcode.md:303`):
```text
   Cosmetic events (shots, muzzle flashes, sounds) go once, and never to the client whose own shots they are (part 4).
```
LOOP_V2 §7 (`docs/LOOP_V2.md:117-119`, `:125`):
```text
- `[DECIDED]` A per-weapon **feel kit**, kept as data: kick, muzzle flash, tracer, impact, hit marker, sound, target
  flinch, kill confirm. It is tuned live in a small **Feel Lab**, with the Imperial Warrior's SMG as the reference.
- `[DECIDED]` Split feedback: the shot feels instant; hit feedback arrives when the hit is confirmed.
- `[DECIDED]` Every gun gets a short sprint-to-fire delay, longer for heavy guns. (Mustafa, 2026-11-04)
```

## 5. The SMG's numbers and the shot geometry

### 5a. His Export (`content/source/testlines-export.json`, 555 lines; exported 2026-11-26 14:59:38 UTC, sandbox build `4c34e750`, camera profile Experimental)
Its own header note, `:5` (copied):
```json
  "note": "Sandbox values, not decisions. Start values are the old game's numbers unless the sandbox says otherwise.",
```
`values.soldier`, `values.pushing` (the dummies), `values.smg`, `:41-45`, `:65-90` (copied):
```json
    "soldier": {
      "faction": "empire",
      "gun": "shotgun",
      "shots_aim_at": "point"
    },
    "pushing": {
      "dummies_walk": true,
      "push_strength_per_s": 8,
      "push_radius_m": 0.4,
      "dummy_health": 100,
      "dummy_down_time_s": 4
    },
    "smg": {
      "fire_interval_s": 0.072,
      "damage": 8,
      "magazine": 36,
      "reload_time_s": 1.9,
      "recoil_view_kick": 0,
      "spread_rest_rad": 0,
      "spread_rest_ads_rad": 0.06,
      "spread_per_shot_rad": 0,
      "spread_max_rad": 0,
      "spread_recovery_rad_per_s": 0,
      "active_reload_window_start_pct": 40,
      "active_reload_window_width_pct": 20,
      "range_m": 55,
      "sprint_to_fire_delay_s": 0.15,
      "falloff_start_m": 15,
      "falloff_end_m": 35,
      "falloff_min_share": 0.2
    },
```
`constants.shot_geometry`, whole, `:407-414` (copied):
```json
    "shot_geometry": {
      "gun_height_m": 1.36,
      "hit_cylinder_radius_m": 0.3,
      "hit_cylinder_height_m": 1.8,
      "level_shot_height_grace_m": 0.6,
      "aim_dead_zone_m": 0.3,
      "note": "Shots leave from the gun height above the feet; a dummy is hit inside the upright cylinder from its feet. Level shots still count within the grace above its head or below its feet. Aiming at the point, an aim point closer than the dead zone (on the ground) keeps the aim the soldier had."
    },
```
What he changed from the sandbox's start values for the SMG and the gun (`changed_from_start`, `:245-293`; each entry
is group, name, label, start, current; my condensed copy of the values, checked against the file):

| Field | Label (Export) | Start (= old game) | His value |
|---|---|---|---|
| `soldier.gun` | "Gun (keys 1, 2 and 3)" | "smg" | "shotgun" (a session choice, not tuning: testlines-cs4.md:129) |
| `smg.recoil_view_kick` | "Recoil (view kick)" | 0.3 | 0 |
| `smg.spread_rest_rad` | "Spread at rest" | 0.075 | 0 |
| `smg.spread_per_shot_rad` | "Spread added per shot" | 0.005 | 0 |
| `smg.spread_max_rad` | "Spread at most" | 0.16 | 0 |
| `smg.spread_recovery_rad_per_s` | "Spread recovery" | 0.7 | 0 |

The SMG's fields, one line each (values from `:72-90`; "note" is the Export's or the table's; else none):
| Field | Value | Note |
|---|---|---|
| `fire_interval_s` | 0.072 | = old `WEAPONS.shabzon.fireInterval`; 216 units, 2.16 ticks at 30 Hz (`crates/devtools/vectors/time-report.txt:27`); DUR-1 (C): the table value with the leftover carried |
| `damage` | 8 | = old; PM-0005-10/-21 use "the Shabzon's 8 → 9" |
| `magazine` | 36 | second half (AMMO-HALF) |
| `reload_time_s` | 1.9 | second half |
| `recoil_view_kick` | 0 | his change (old 0.3): the only per-gun "kick" in the Export is 0 |
| `spread_rest_rad` | 0 | his change (old `spreadHip` 0.075) |
| `spread_rest_ads_rad` | 0.06 | = old `spreadADS`; the only non-zero spread: SLICE-FEEL's "spread rests at its sights value" |
| `spread_per_shot_rad` | 0 | his change (old 0.005) |
| `spread_max_rad` | 0 | his change (old 0.16) |
| `spread_recovery_rad_per_s` | 0 | his change (old `spreadDecay` 0.7) |
| `active_reload_window_start_pct` | 40 | second half (SCOPE-RELOAD) |
| `active_reload_window_width_pct` | 20 | second half |
| `range_m` | 55 | = old `range` |
| `sprint_to_fire_delay_s` | 0.15 | no old number (Walk plan :421: "the three sprint-to-fire delays" have none); 4.5 ticks at 30 Hz (my arithmetic: not a whole tick) |
| `falloff_start_m` / `falloff_end_m` / `falloff_min_share` | 15 / 35 / 0.2 | = old `falloffStart/End/Min` |

The guns the Export holds: `smg` (`:72`), `rifle` (`:91`), `shotgun` (`:107`), `grenade` (`:127`); `hornet` (`:148`) is the sandbox's vehicle, not taken (testlines-cs4.md, his point 8 e). Other Export values that bear on the first half (pointers): `soldier.shots_aim_at` "point" (`:44`; a sandbox rule, open in the game: testlines-cs4.md:132-133); `pushing.dummy_health` 100 and `pushing.dummy_down_time_s` 4 (`:69-70`; no table row, no content home yet); `pushing.dummies_walk` true (`:66`); `old_game_terms` `UNIT_TYPES.conscript.maxHealth` 100 and `T.enemyRespawn` 4 (`:504-505`) and the 16 `WEAPONS.shabzon.*` terms (`:506-521`, with `recoil`, `spreadHip`, `spreadPerShot`, `spreadMax`, `spreadDecay` all 0: his values under the old names). The camera kick values in the Export are the grenade's (`values.grenade.camera_kick_*`, `:138-141`, = old `T.camKick*` `:549-552`) and the Hornet's (`:170-172`, `constants.hornet` `:386-387`): none is the SMG's. **No sound, tracer, flash or hit-marker value exists anywhere in the Export** (grep for sound, audio, flash, tracer, marker: none).

### 5b. The table and the game's content today
- `content/source/testlines-table.json` (220 lines, version 1): **no gun row and no `shot_geometry` row**; its rows are stamina, movement, jump, pushing (`:95`, `:102`: push strength and radius only, not `dummy_health` or `dummy_down_time_s`), `aim_down_sights.ads_speed_multiplier` (`:109`), `measured.soldier_height_m` (`:116`), and sandbox numbers by NO-SOURCE (`:122` on). 4d steps 3 and 4 add `gun_height_m` and `aim_dead_zone_m` to the movement table (plan-4d.md:42-43).
- `content/` holds `camera/follow.json`, `maps/test-scene.json`, `movement/soldier.json`: no weapon kind. `soldier.json:2` has `ads_speed_multiplier` 0.55. `test-scene.json:420-` has 8 spawns (`street_1` to `street_4`, `yard_steps`, `yard_ledges`, `yard_wall`, `yard_lane`); no dummy, health or respawn data.

### 5c. The old game's numbers (`docs/LEGACY_TUNING.md`, from `docs/legacy-tuning.json`; pointers into legacy code as that file gives them)
- `WEAPONS` (shamble-core.js:108), the `shabzon` column (`short` "SMG"), `docs/LEGACY_TUNING.md:169-201`: `auto` true; `damage` 8; `fireInterval` 0.072; `mag` 36; `reserve` 144; `pellets` 1; `range` 55; `recoil` 0.3; `reload` 1.9; `spreadADS` 0.06; `spreadDecay` 0.7; `spreadHip` 0.075; `spreadMax` 0.16; `spreadPerShot` 0.005; `tracer` 16773312; `falloffStart` 15, `falloffEnd` 35, `falloffMin` 0.2. (In the old game the SMG is the Imperial Warrior's gun, `UNIT_TYPES.warrior.wpn` 2, `:225`; the Conscript's is the AMK, `wpn` 0.)
- `T` (shamble-core.js:66): `playerHealth` 100 (`:118`), `enemyHealth` 100 (`:74`), `respawnDelay` 2 (`:128`), `enemyRespawn` 4 (`:78`), `regenDelay` 3.5 and `regenRate` 16 (`:126-127`), `headMult` 2.6, `bodyMult` 1, `legMult` 0.65 (`:97`, `:48`, `:103`), `adsMoveMult` 0.55 (`:44`); `FIRE_H` 1.9 (shamble-game.js:1419, `:32`).
- `UNIT_TYPES.conscript.maxHealth` 100 (`:218`); `PART` head 2.6 / body 1 / legs 0.65 (shamble-core.js:1483, `:459-465`); `BODY` hit shape headY 2.12, headR 0.4, torso 0.95 to 1.5 (r 0.52), legs 0.12 to 0.95 (r 0.42) (shamble-core.js:1482, `:445-457`).
- `docs/LEGACY_INVENTORY.md`: CD4 (`:86`, player health, regen, respawn 2.0 s), CD6 (`:88`, bot HP 100, respawn 4 s), CD8 (`:90`, locational multipliers), CD12 (`:94`, WEAPONS), CL11 (`:121`, the hit shape), CS3 (`:172`, `res.mult` "Nothing reads res.mult"), CS7 (`:176`, `resolveShot`), GC3 (`:243`, the cursor aim and the ADS sight line), GC4 (`:244`, weapon state, reload, spread), GC5 (`:245`, `fireOnce` "fires from a fixed chest point ahead of the body (not the animated muzzle)"), GA12 (`:229`, hit flinch), GA14 (`:231`, death fall). Netcode-architect's read of legacy: "FIRE_H 1.9, FIRE_R 0.3, FIRE_F 0.35; playerFireOrigin uses facing sin/cos" (`.checkpoints/cs4-walk/netcode-architect-cs4.md:52`).
- (my summary) The Export's 1.36 m shot height and 0.3 m x 1.8 m hit cylinder are the sandbox's, not the old game's (1.9 m chest point; head sphere plus torso and leg capsules): testlines-cs4.md:148-149 lists them "for his word" in change-set 8.

## 6. Pointers into today's code and content (branch cs/4c-soldier as on disk; one line each, no code copied)

### 6a. The simulation (`crates/sim/src/`)
- Modules (`lib.rs:18-34`): `aim`, `body`, `collision`, `fmath`, `ids`, `movement`, `movement_eased` (private), `movement_yard` (private), `rng`, `rules`, `soldiers`, `state_hash`, `time`, `vec`, `world`. No subfolder exists under `crates/sim/src/`: **the Rules Builder's folder is not on this branch** (`find crates/sim/src -type d` gives only the folder itself). A scratch folder `.gate/rules-module/` exists outside git (named only, not read). `rules.rs` is the match's movement rules worked out at match start (its header, `rules.rs:1-4`), not the Rules Builder's.
- Buttons: `world.rs:21` `BUTTONS` 16; `:25-26` `BUTTON_JUMP` 4, `BUTTON_SPRINT` 5 (keyboard order W 0, A 1, S 2, D 3, Space 4, Shift 5); 4d adds the aiming button. No fire button yet.
- The command the sim reads: `world.rs:96-110` `PlayerCommand` (buttons u16, presses [u8; 16], move, `aim: AimCm`); `:97-98` "A command's view time joins when a system reads it"; `:100-102` "A system that acts on presses applies at most what its own rule allows per tick (one jump, one shot per cooldown)".
- The step and the fold: `world.rs:318-372` `authority_step(rules, statics, counts, commands)`: the commands of a tick oldest first; each command's move and each real aim go into the player's row (`:338-344`), and the **newest** command's buttons and presses become the record (`:345-350`); then each soldier's step in slot order, the push, the tick. Only `PLAYER_SLOT` takes commands ("the one player there is so far", `:268`).
- The state: `world.rs:265-271` `World { tick, player, soldiers, seed }`; `:376` the state's authority part: "the seed, as a secret; the random streams' positions join it"; `:77` `ROW_BYTES` 60, `:81` `SHARED_STATE_BYTES`.
- The soldier table: `soldiers.rs:15` `MAX_SOLDIERS` 48; flags `:18-26` (OCCUPIED, ALIVE, GROUNDED, SPRINTING, SPRINT_LOCKED); the row `:30-51` (generation, flags, team, position, velocity, stamina, facing, held_move, aim_cm, pull). **No health field, no weapon field, no timer since the sprint ended** (the Walk plan :379-380 said that time is kept "from 4c on (hashed)": not found in the row; maybe derivable from stamina, not checked). `spawn` `:102-116` (generation +1, OCCUPIED | ALIVE), `despawn` `:122`, `spawn_points` `:202`.
- The cast: `collision.rs:434` `StaticWorld::cast_ray(origin, direction, limit) -> Option<RayHit>`; `RayHit { shape: u32, t: f32 }` `:96-99` (no normal, no surface class: E2's "normal" and gap 9's "surface" are not there); `MAX_SHAPES` 512 `:29`; `RAY_REACH` `:36`; `holds_cm` `:383` (the map's box); `solids` `:392`.
- The aim: `aim.rs:11-25` `AimCm` (x i16, y u16, z i16 cm; `NONE`); `AIM_REACH_M` 400 `:29`; `aim_point(world, origin, direction)` `:76`, called by the client endpoint for the page's cursor ray (`crates/client-endpoint/src/endpoint.rs:277`); the facing from the aim `movement.rs:313-316`.
- The random stream: `rng.rs:1-8` our own ChaCha8 (RNG-SOURCE (c)); "Nothing here picks a stream or draws for a purpose yet: each purpose joins with its first draw" (`:7-8`); `ChaCha8::new(seed, stream)` `:36`, `position`/`set_position` `:57-62`, `next_u32` `:70`, `next_u64` `:92`.
- Time: `time.rs:8` re-exports `content::time::UNITS_PER_SECOND` (3,000 a second, `crates/devtools/vectors/time-report.txt:2`); `:10` `UNITS_PER_TICK` (100 at 30 Hz). The report's SMG row: `time-report.txt:27` (`tables.WEAPONS.values[2].fireInterval`, 0.072 s: 216 units, 2.16 ticks at 30 Hz, 4.32 at 60 Hz, "exact"); `legacy-durations.txt:18`; `time-report.txt:6`, the 600-unit candidate's worst rounding is this interval.

### 6b. The room and the client endpoint
- `crates/room/src/lib.rs:2` "So far: one player's slot"; `:113-114` `CATCH_UP_CAP` 2 (at most two of one player's commands in one tick); `:291-297` what is not checked yet: "the aim's reach against a weapon (change-set 8); the view time (lag compensation); presses against cooldowns and ammunition (weapons)"; `:345-355` the queued `PlayerCommand` (the wire's view time is not carried into it); `:390-420` `step` (up to the cap, then `authority_step`).
- `crates/client-endpoint/src/press.rs:1-9` the press pacer: "The room takes at most one press per button per tick" (PRESS-PACE (a)); "How large the bound may be is a design question for when a press fires a weapon".
- `crates/client-endpoint/src/endpoint.rs:286-336` `build_input`: the command from the newest post, its presses paced, the aim, `view_time { tick: ahead.view_tick, fraction: 0 }` (`:330-333`); `:362-405` `on_datagram` (the echo, presses lost or doubled).
- The block: `crates/client-endpoint/src/layout.rs:106-147` `BLOCK_LAYOUT`: sections `header` (tick, layout_hash, soldier_count), `echo`, `link`, `own` (soldier, team, stamina, own_flags, aim_x/y/z; stride 20), `soldiers` (id, pos, vel, facing_x/z, flags, team, `ready` at 38; stride 40, 48 rows). **No event section and no weapon state yet.** `:103` "`ready` is 0 until the change-set that brings the wait between a sprint and the sights writes it"; `:80-104` the comment that documents every field. Writer: `crates/client-endpoint/src/block.rs:168` `write`, `:347` (flags, team, `ready`, spare). The generated TypeScript comes from this table (`layout_ts.rs`).
- The wire: `crates/protocol/src/messages.rs:112-131` `Command` (buttons, presses, aim, `view_time`); `:162-167` `ViewTime { tick, fraction }` ("Provisional"); `:174` `OwnState`; `:197-215` `OwnSoldier`; `:223-245` `Snapshot` (header, `own`, `soldier`: "Its other sections enter with the data they hold"). **No event list, no other soldiers' rows and no weapon state in the snapshot yet.** The block writer writes only the player's own row: `block.rs:160-167` ("the player's own soldier: his row at his slot, the header's count of rows that hold a soldier"), `:193` (`soldier_count` is 1 or 0). So no other soldier reaches the page today.

### 6c. The page (`packages/client/src/`)
- Folders: `app`, `camera`, `harness`, `hud`, `input`, `overlay`, `render`, `soldier`, plus `main.ts`, `picture.ts`, `styles.css`. **No `fx/`, `audio/` or `plain/` folder** (Part 15 names those for lanes 1 and 2).
- **No audio code**: no file under `packages/client/src` or `packages/sim-worker` matches "Audio" or "audio".
- The drawn gun tip: `soldier/stand-in.ts:9` `DRAWN_HEIGHT_M` 1.8; `:15` `GUN_BAR`; `:18` `GUN_TIP` (the bar's front middle: 1.25 m up, 0.92 m ahead, 0.16 m right, plan-4d.md:55-56); `:27-35` `gunTip(pose, heightM, out)`; 4d raises the bar to 1.36 m (plan-4d.md:63-64).
- Plain lines: `picture.ts:71-72` `PLAIN_LINES_MOST` 4: "its first user is the tools' aim line; change-set 8's tracers raise it". The development aim line: `app/boot.ts:156`, `:220-230`, `:272`.
- The readout: `overlay/overlay.ts:8-39` (text through `textContent`, a "Copy report" button); `overlay/report.ts:153` `readoutLines`, `:176` `formatReport`; it already shows `keyToTickP50/P95` (`:76-78`, `:210-211`) and frame times (`:158`): the home for "the time from my click to the flash" (his item 9).
- The HUD: `hud/stamina.ts` only (`StaminaBar` `:18`, `staminaMeter` `:47`): no health bar, no hit marker.
- Input: `input/pointer.ts:3` "No mouse button is a game button yet: the first one comes with the sights"; `input/keyboard.ts:8-19` the keys and the 16 buttons.

### 6d. Content
- `crates/content/src/`: `bundle.rs camera.rs error.rs json.rs lib.rs map.rs movement.rs number.rs read.rs schema.rs time.rs ts_export.rs write.rs`: no weapon kind. `bundle.rs:394` names a refused path `weapons/test-soldier.json` in a test (a test case, not a kind).
- `content/` files: `camera/follow.json`, `maps/test-scene.json` (8 spawns, `:420-`), `movement/soldier.json`, `source/` (the Export, its manifest, the table). See 5b.

## 7. Contradictions, gaps and things I could not find
Each with its sources; none is resolved here. "Needs" says who would settle it (my summary).

### 7a. Contradictions between sources
1. **His own shot events vs ADR 0001.** ADR 0001 part 6: "Cosmetic events (shots, muzzle flashes, sounds) go once, and never to the client whose own shots they are (part 4)" (`docs/adr/0001-multiplayer-netcode.md:303`; part 4 plays them from the prediction, `:194-197`). His item 9: "Until Lag the flash, the tracer, the kick and the sound follow the server's shot event" (`.gate/mustafa-2026-11-29-six-answers.md:16`). In a local match before Lag his page must get his own shot event from the authority. ADR 0002 part 5 releases "the local player's own, predicted and owner events at once" (`0002:301`), which fits. Needs: the plan to name it as an interim reading until Lag (a departure from ADR 0001 :303 in local play), or the advisor agent's ruling; an ADR edit would be his.
2. **The punch: change-set 11 and lane 2 vs his item 9.** The card: "Plain on purpose: the punch is change-set 11" (`build-plan:405-406`); Feel owns `fx/`, `audio/`, `content/feel/`, `packages/e2e/tests/feel/` (`docs/archive/reports/2026-11-17-build-plan-slice-1-part-15.md:110`), and LANE-SPLIT (a) makes lane 1 own only "the plain tracers and counters of Shoot and Throw" (`docs/archive/DECISIONS-to-2026-11-28.md:3052`). His item 9 brings "the kick and the sound" into Shoot's first half; VFX-MOMENTS (a) says "The game builds them for Slice 1 ... They hang on the same event names as the effects and their numbers live in data files" (`:3064`); his lean on Shamble VFX: the game "builds no effect a second time" (`build-plan:76-78`). Open: which folder and which lane hold a first-half kick and sound, and whether a plain flash is lane 1's "plain" visual. Lane 2 is still a live lane (`docs/STATUS.md:23`). Needs: a lane request (issue #59) or his word.
3. **"Kick" for the SMG is 0 in his Export.** `smg.recoil_view_kick` 0 (his change from 0.3: `content/source/testlines-export.json:77`, `:260-265`); the Export's camera kick numbers are the grenade's (`:138-141`) and the Hornet's (`:170-172`, `:386-387`). LOOP_V2 §7's feel kit lists "kick" (`docs/LOOP_V2.md:117`); CD-14 makes it client content per weapon (`docs/adr/0005-content-abilities-assets.md:528-529`). So "a first punch (... kick ...)" at his Export value is no kick for the SMG. Open: what "kick" means for the first half (view kick, the drawn gun's recoil, a camera shake) and its number. Needs: his word.
4. **The hit volume and locational damage.** His Export: "a dummy is hit inside the upright cylinder from its feet" (r 0.3 m, h 1.8 m; `testlines-export.json:407-413`), listed "for his word" in change-set 8 (`.checkpoints/cs4-walk/testlines-cs4.md:148-149`, his point 8 e `docs/archive/DECISIONS-to-2026-11-28.md:1312`). The old game: head sphere, torso and leg capsules with head 2.6 / body 1.0 / legs 0.65 (`docs/LEGACY_TUNING.md:445-465`); AB-2's first stage is "the locational multiplier" (`0005:918`); E3 carries "body part" (`engine-architect-cs4.md:593`); PM-0005-22 compares damage per body part (`0005:2319`, second half). A plain cylinder has no parts. Needs: his word on the hit shape (and on `level_shot_height_grace_m` 0.6 and `shots_aim_at` "point", testlines-cs4.md:132-133).
5. **Where the shot leaves.** Export: "Shots leave from the gun height above the feet" (1.36 m; `:413`); the old game: "a fixed chest point ahead of the body" (`docs/LEGACY_INVENTORY.md:245`; `FIRE_H` 1.9, `FIRE_F` 0.35: `netcode-architect-cs4.md:52`); his words: "In the simulation a shot's start is data of its own" (`docs/archive/DECISIONS-to-2026-11-28.md:3186`). plan-4d leaves open "Whether his sandbox's shot leaves from the body's axis or from ahead of it is read from Testlines before step 3" (`plan-4d.md:98-99`). Shoot's plan rests on 4d's answer.
6. **The aim of the click's own command vs the fold.** plan-4d's requirement (`plan-4d.md:95-96`). Today a tick may run up to two of the player's commands (`crates/room/src/lib.rs:113-114`), and the world takes the **newest** command's buttons and presses as the record, each real aim overwriting the row's (`crates/sim/src/world.rs:337-350`). A press that arrived in the older of two commands would fire with the newer one's aim. Needs: the plan to say how a fire press keeps its own command's aim (per command, inside the fold), with a test.
7. **Health and respawn numbers.** Export (sandbox): `dummy_health` 100, `dummy_down_time_s` 4 (`testlines-export.json:69-70`; no table row, so no content home and no `--check`). Old game: `playerHealth` 100, `respawnDelay` 2 for the player, `enemyRespawn` 4 and `enemyHealth` 100 for bots (`docs/LEGACY_TUNING.md:118`, `:128`, `:78`, `:74`); the Conscript 100 (`:218`). LOOP_V2: spawn in one's own barracks, 3 s spawn protection, respawn as the Recruit (`docs/LOOP_V2.md:24-25`, `:77-78`; ADR 0004 part 17 `0004:501-503`). The test scene has no barracks (8 spawn points, `content/maps/test-scene.json:420-`). His item 8 asks for one function for when and where a soldier comes back, because the Rules Builder owns that rule (my summary; his words in section 2a, `.gate/mustafa-2026-11-29-walk-results.md:18`). Open: which delay (2 s or 4 s), where a dummy comes back, whether the player himself can die in the first half (the dummies do not shoot), and NO-SOURCE's marking for sandbox numbers outside the table (`DECISIONS-to-2026-11-28.md:204`).
8. **Reviewers.** The card names eight reviewers for change-set 8 in three rounds (`build-plan:412-413`); the lean rules allow "one pass on the final diff, by the reviewers of what the change touches, at most three. Never a second round." (`.gate/mustafa-2026-11-29-lean-rules.md:10`). The lean rules stand above the old protocol (`:8`).

### 7b. Gaps in today's code a first half must fill (my summary of section 6)
- No fire button, no weapon state, no health, no death path other than `despawn`, no timer since the sprint ended (the Walk plan said it is kept from 4c on, `.checkpoints/cs4-walk/plan.md:379-380`; not found in `crates/sim/src/soldiers.rs:30-51`: a gap or kept elsewhere, not checked).
- No stream drawn yet (`rng.rs:7-8`); the stream's position is not in the state yet (`world.rs:376`); STATUS's N4, C2, E2-3 wait for it.
- One player slot only (`room/src/lib.rs:2`; `world.rs:268`): the dummies "through the input path" need commands for other slots (Twelve's walkers come forward: five lines item 2).
- **No other soldier reaches the page at all.** The snapshot carries only the receiving player's own soldier (`crates/protocol/src/messages.rs:219-245`) and the block writes only his row (`crates/client-endpoint/src/block.rs:160-167`, `:193`). The Walk plan put "Other soldiers, walkers and the hand-off's marks (change-set 5)" (`.checkpoints/cs4-walk/plan.md:803`), and, for F4 velocity, "other soldiers' worked out by the Worker from change-set 5" (`:444`). So the dummies bring forward more of Twelve than "walkers through the input path": other soldiers' rows in the snapshot (or the local world) and in the block, with their interpolation on the page.
- `RayHit` has no normal and no surface (`collision.rs:96-99`): E2 asks for both, gap 9 for a surface tag.
- No event section in the block or the snapshot (`layout.rs:106-147`; `messages.rs:223-245`); no weapon state in `own`. The five lines' note: "Shoot adds health and events to the block before Twelve's test of the block's two layouts: if Twelve picks the other layout, those sections are laid out again too" (`.gate/early-look/shoot-five-lines.md:8`).
- The view time is on the wire (`messages.rs:131`) but not in the sim's command (`world.rs:97-98`; room `:345-355`): PM-0002-14's shooting half and lag compensation (Slice 3) are its readers.
- No audio code, no HUD for health or a hit marker, `PLAIN_LINES_MOST` 4 (`picture.ts:71-72`).
- No weapon content kind (`crates/content/src/`), and the Testlines table has no gun row (`content/source/testlines-table.json`): the SMG's values have no home and no `--check` yet. Whether the first half brings the weapon kind (CD-5, PM-0005-5/-7) or holds the SMG elsewhere is not decided anywhere I found; walk results 7c moves only "the other legacy weapons as data with their goldens" to the second half.

### 7c. Open questions that the first half inherits (each needs his word or a ruling)
- **SPRINT-DELAY-4** (open, `plan-4d.md:152-154`): (a) only the gun waits, Shoot's; (c) aiming also waits from Shoot on. The SMG's `sprint_to_fire_delay_s` 0.15 is 4.5 ticks (my arithmetic): the plan says how it lands on ticks (Walk plan :488-489) or carries the remainder (ADR 0004 part 4).
- **VISION-4D** (open, `plan-4d.md:157-161`): under (a), "Shoot's plan says where" vision comes; VISION-RULE puts the sight check in Slice 2 (`plan-4d.md:157`).
- **BUILT-LAST** (open, `plan-4d.md:162-167`): under (b), the dev reload and the import report follow right after Shoot's first half, which then cannot show PM-0005-10 or -21.
- **AIM-LINE-4** (open, `plan-4d.md:170-172`): under (b) the owner's prediction comes before Shoot.
- Sandbox rules for his word (point 8 e): `shots_aim_at`, sideways-only spread, the kept click between shots (0.15 s), D9 (a fire press ends a sprint), the hit cylinder and the level grace (testlines-cs4.md:132-137, :148-149; rules-cs4.md:43).
- HOP-WATCH and AIM-HEIGHT (Walk plan :750-751); LOOP_V2 §9's "gentle aim help onto bodies" is `[OPEN]` (`docs/LOOP_V2.md:162-163`).
- Spawn protection's cover (OQ-0005-AB14, `docs/LOOP_V2.md:26-27`) if the first half spawns players at all.
- PRESS-PACE's bound "is a design question for when a press fires a weapon" (`crates/client-endpoint/src/press.rs:9`).

### 7d. Could not find or did not check
- `.checkpoints/cs4b-content/game-designer-durations.md` (4B-OLD-TIMERS's source, lines 91-93): not on this branch.
- His SMG line drawing: not in the repository (`build-plan:95`, "one image, not copied into the repository"); the SMG brief (Art lead's proposal) is in `docs/reports/2026-11-17-build-plan-slice-1-appendix.md:235-296` (A6; sockets, muzzle at d 0, length 0.80 m), corrected by A10 (`:399`). Not needed for the placeholder look ("all with the placeholder look", walk results item 7), but the muzzle socket is where flash and tracer start.
- No source gives sound, flash, tracer or hit-marker numbers for v2: the Export has none (5a); the old game synthesizes all sound (`docs/LEGACY_INVENTORY.md:317`, GP6) and colours its tracer 16773312 (`docs/LEGACY_TUNING.md:191`); ADR 0003 part 9 sets the audio design (`docs/adr/0003-rendering.md:429-450`: one listener, a voice cap, "Sounds start on the page from the per-tick event section").
- Whether E2-3 was done in 4c-2 (STATUS still lists it, `docs/STATUS.md:65`): not checked in code.
- Whether 4B-SPAWN-SLOTS (the match setup refuses a map with fewer spawns than slots) is built: not checked; it matters once dummies take slots.
- VISION_V2 §6 has no line on the SMG, health or respawn beyond "weapons ... built from data" (`docs/VISION_V2.md:94`, item 3); `docs/UNITS.md:34` (the Warrior's SMG upgrades: "high recoil, strong close, falls off at mid range") and `docs/GAME_DESIGN.md:81`, `:117`, `:125` (death, a brief respawn timer, the Shabzon's numbers) are legacy-era or later-slice text.
